import crypto from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import { Router } from 'express';
import { z } from 'zod';
import { config, isRazorpayConfigured, isRazorpayTestMode } from '../config.js';
import {
  verifyRazorpayPaymentSignature,
  verifyRazorpayWebhookSignature,
} from '../services/pricing.js';

export function createPaymentsRouter(db: DatabaseSync): Router {
  const router = Router();

  router.get('/config', (_req, res) => {
    const configured = isRazorpayConfigured();
    res.json({
      provider: 'razorpay',
      configured,
      testMode: configured ? isRazorpayTestMode() : true,
      keyId: configured ? config.razorpayKeyId : null,
      message: configured
        ? isRazorpayTestMode()
          ? 'Razorpay Test Mode active.'
          : 'Razorpay Live Mode active.'
        : 'Razorpay credentials (RAZORPAY_KEY_ID & RAZORPAY_KEY_SECRET) are not configured on the server yet.',
    });
  });

  const createRzpOrderSchema = z.object({
    orderRef: z.string().min(1),
    trackingToken: z.string().min(1),
  });

  router.post('/razorpay/create-order', async (req, res) => {
    if (!isRazorpayConfigured()) {
      res.status(503).json({
        error:
          'Razorpay payment gateway is not configured yet. Please add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in server environment variables.',
        code: 'RAZORPAY_NOT_CONFIGURED',
      });
      return;
    }

    const parsed = createRzpOrderSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid order reference or token.' });
      return;
    }

    const order = db
      .prepare('SELECT * FROM orders WHERE order_ref = ? AND tracking_token = ?')
      .get(parsed.data.orderRef, parsed.data.trackingToken) as Record<string, unknown> | undefined;

    if (!order) {
      res.status(404).json({ error: 'Order not found.' });
      return;
    }

    if (order.payment_status === 'Successful') {
      res.status(409).json({ error: 'This order has already been paid.' });
      return;
    }

    const amountPaise = Number(order.final_amount_inr) * 100;

    // Reuse an existing Pending payment row if already created for this order
    const existingPending = db
      .prepare(
        `SELECT * FROM payments WHERE order_id = ? AND status = 'Pending' AND razorpay_order_id IS NOT NULL ORDER BY created_at DESC LIMIT 1`
      )
      .get(String(order.id)) as Record<string, unknown> | undefined;

    if (existingPending && Number(existingPending.amount_paise) === amountPaise) {
      res.json({
        keyId: config.razorpayKeyId,
        razorpayOrderId: existingPending.razorpay_order_id,
        amountPaise,
        currency: 'INR',
        orderRef: order.order_ref,
        prefill: {
          name: order.customer_name,
          email: order.customer_email,
          contact: order.customer_phone,
        },
      });
      return;
    }

    const authHeader = Buffer.from(
      `${config.razorpayKeyId}:${config.razorpayKeySecret}`
    ).toString('base64');

    try {
      const rzpResponse = await fetch('https://api.razorpay.com/v1/orders', {
        method: 'POST',
        headers: {
          Authorization: `Basic ${authHeader}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          amount: amountPaise,
          currency: 'INR',
          receipt: String(order.order_ref),
          notes: {
            aviketh_order_ref: String(order.order_ref),
            customer_name: String(order.customer_name),
          },
        }),
      });

      const rzpJson = (await rzpResponse.json()) as {
        id?: string;
        amount?: number;
        currency?: string;
        error?: { description?: string };
      };

      if (!rzpResponse.ok || !rzpJson.id) {
        res.status(502).json({
          error: rzpJson.error?.description || 'Failed to create Razorpay payment order.',
        });
        return;
      }

      const paymentId = crypto.randomUUID();
      db.prepare(
        `INSERT INTO payments (id, order_id, provider, razorpay_order_id, amount_paise, currency, status)
         VALUES (?, ?, 'razorpay', ?, ?, 'INR', 'Pending')`
      ).run(paymentId, String(order.id), rzpJson.id, amountPaise);

      db.prepare(
        `INSERT INTO payment_events (id, payment_id, order_id, event_type, payload_json, signature_verified)
         VALUES (?, ?, ?, 'razorpay.order.created', ?, 1)`
      ).run(crypto.randomUUID(), paymentId, String(order.id), JSON.stringify(rzpJson));

      res.json({
        keyId: config.razorpayKeyId,
        razorpayOrderId: rzpJson.id,
        amountPaise,
        currency: 'INR',
        orderRef: order.order_ref,
        prefill: {
          name: order.customer_name,
          email: order.customer_email,
          contact: order.customer_phone,
        },
      });
    } catch {
      res.status(502).json({ error: 'Unable to reach Razorpay servers. Please try again.' });
    }
  });

  const verifySchema = z.object({
    orderRef: z.string().min(1),
    trackingToken: z.string().min(1),
    razorpay_order_id: z.string().min(1),
    razorpay_payment_id: z.string().min(1),
    razorpay_signature: z.string().min(1),
  });

  router.post('/razorpay/verify', (req, res) => {
    if (!isRazorpayConfigured()) {
      res.status(503).json({ error: 'Razorpay is not configured on the server.' });
      return;
    }

    const parsed = verifySchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Missing payment verification parameters.' });
      return;
    }

    const { orderRef, trackingToken, razorpay_order_id, razorpay_payment_id, razorpay_signature } =
      parsed.data;

    const order = db
      .prepare('SELECT * FROM orders WHERE order_ref = ? AND tracking_token = ?')
      .get(orderRef, trackingToken) as Record<string, unknown> | undefined;

    if (!order) {
      res.status(404).json({ error: 'Order not found.' });
      return;
    }

    const paymentRow = db
      .prepare('SELECT * FROM payments WHERE order_id = ? AND razorpay_order_id = ?')
      .get(String(order.id), razorpay_order_id) as Record<string, unknown> | undefined;

    if (!paymentRow) {
      res.status(404).json({ error: 'Matching payment record not found for this order.' });
      return;
    }

    // Idempotent guard: already verified with same payment id
    if (
      paymentRow.status === 'Successful' &&
      paymentRow.razorpay_payment_id === razorpay_payment_id
    ) {
      res.json({
        verified: true,
        duplicate: true,
        orderRef: order.order_ref,
        trackingToken: order.tracking_token,
      });
      return;
    }

    // Duplicate payment protection across different orders/attempts
    const duplicatePayment = db
      .prepare('SELECT id FROM payments WHERE razorpay_payment_id = ? AND id != ?')
      .get(razorpay_payment_id, String(paymentRow.id)) as { id: string } | undefined;
    if (duplicatePayment) {
      res.status(409).json({ error: 'Duplicate payment reference detected.' });
      return;
    }

    const isSignatureValid = verifyRazorpayPaymentSignature({
      razorpayOrderId: razorpay_order_id,
      razorpayPaymentId: razorpay_payment_id,
      razorpaySignature: razorpay_signature,
      secret: config.razorpayKeySecret,
    });

    db.exec('BEGIN;');
    try {
      if (!isSignatureValid) {
        db.prepare(
          `UPDATE payments SET status = 'Failed', failure_reason = 'Invalid signature' WHERE id = ?`
        ).run(String(paymentRow.id));

        db.prepare(
          `UPDATE orders SET payment_status = 'Failed', updated_at = datetime('now') WHERE id = ?`
        ).run(String(order.id));

        db.prepare(
          `INSERT INTO payment_events (id, payment_id, order_id, event_type, payload_json, signature_verified)
           VALUES (?, ?, ?, 'payment.verification.failed', ?, 0)`
        ).run(
          crypto.randomUUID(),
          String(paymentRow.id),
          String(order.id),
          JSON.stringify({ razorpay_order_id, razorpay_payment_id })
        );
        db.exec('COMMIT;');
        res.status(400).json({ error: 'Payment signature verification failed.' });
        return;
      }

      db.prepare(
        `UPDATE payments
         SET razorpay_payment_id = ?, razorpay_signature = ?, status = 'Successful',
             failure_reason = '', verified_at = datetime('now')
         WHERE id = ?`
      ).run(razorpay_payment_id, razorpay_signature, String(paymentRow.id));

      db.prepare(
        `UPDATE orders
         SET payment_status = 'Successful', order_status = 'Confirmed', updated_at = datetime('now')
         WHERE id = ?`
      ).run(String(order.id));

      db.prepare(
        `INSERT INTO payment_events (id, payment_id, order_id, event_type, payload_json, signature_verified)
         VALUES (?, ?, ?, 'payment.verified', ?, 1)`
      ).run(
        crypto.randomUUID(),
        String(paymentRow.id),
        String(order.id),
        JSON.stringify({ razorpay_order_id, razorpay_payment_id })
      );

      db.exec('COMMIT;');
    } catch (err) {
      db.exec('ROLLBACK;');
      throw err;
    }

    res.json({
      verified: true,
      orderRef: order.order_ref,
      trackingToken: order.tracking_token,
      paymentId: razorpay_payment_id,
    });
  });

  const failureSchema = z.object({
    orderRef: z.string().min(1),
    trackingToken: z.string().min(1),
    razorpayOrderId: z.string().optional(),
    reason: z.string().max(500).optional(),
  });

  router.post('/razorpay/failure', (req, res) => {
    const parsed = failureSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid failure payload.' });
      return;
    }

    const order = db
      .prepare('SELECT * FROM orders WHERE order_ref = ? AND tracking_token = ?')
      .get(parsed.data.orderRef, parsed.data.trackingToken) as Record<string, unknown> | undefined;

    if (!order || order.payment_status === 'Successful') {
      res.status(200).json({ recorded: false });
      return;
    }

    const reason = parsed.data.reason || 'Payment cancelled or failed during checkout.';

    if (parsed.data.razorpayOrderId) {
      db.prepare(
        `UPDATE payments SET status = 'Failed', failure_reason = ?
         WHERE order_id = ? AND razorpay_order_id = ? AND status = 'Pending'`
      ).run(reason, String(order.id), parsed.data.razorpayOrderId);
    }

    db.prepare(
      `UPDATE orders SET payment_status = 'Failed', updated_at = datetime('now') WHERE id = ?`
    ).run(String(order.id));

    db.prepare(
      `INSERT INTO payment_events (id, order_id, event_type, payload_json, signature_verified)
       VALUES (?, ?, 'payment.client.failed', ?, 0)`
    ).run(crypto.randomUUID(), String(order.id), JSON.stringify({ reason }));

    res.json({ recorded: true });
  });

  // Razorpay server-to-server webhook (raw body verified via X-Razorpay-Signature)
  router.post('/razorpay/webhook', (req, res) => {
    if (!config.razorpayWebhookSecret) {
      res.status(503).json({ error: 'Webhook secret not configured.' });
      return;
    }

    const signature = String(req.headers['x-razorpay-signature'] || '');
    const rawBody = (req as unknown as { rawBody?: Buffer }).rawBody;
    if (!rawBody || !verifyRazorpayWebhookSignature(rawBody, signature, config.razorpayWebhookSecret)) {
      res.status(400).json({ error: 'Invalid webhook signature.' });
      return;
    }

    const event = req.body as {
      event?: string;
      payload?: {
        payment?: {
          entity?: {
            id?: string;
            order_id?: string;
            amount?: number;
            error_description?: string;
          };
        };
      };
    };

    const entity = event.payload?.payment?.entity;
    const rzpOrderId = entity?.order_id;
    const rzpPaymentId = entity?.id;

    if (!rzpOrderId) {
      res.json({ received: true });
      return;
    }

    const paymentRow = db
      .prepare('SELECT * FROM payments WHERE razorpay_order_id = ?')
      .get(rzpOrderId) as Record<string, unknown> | undefined;

    if (!paymentRow) {
      res.json({ received: true });
      return;
    }

    if (event.event === 'payment.captured' && rzpPaymentId) {
      if (paymentRow.status !== 'Successful' && Number(entity?.amount) === Number(paymentRow.amount_paise)) {
        db.exec('BEGIN;');
        try {
          db.prepare(
            `UPDATE payments SET razorpay_payment_id = ?, status = 'Successful', verified_at = datetime('now') WHERE id = ?`
          ).run(rzpPaymentId, String(paymentRow.id));

          db.prepare(
            `UPDATE orders SET payment_status = 'Successful', order_status = 'Confirmed', updated_at = datetime('now') WHERE id = ?`
          ).run(String(paymentRow.order_id));

          db.prepare(
            `INSERT INTO payment_events (id, payment_id, order_id, event_type, payload_json, signature_verified)
             VALUES (?, ?, ?, 'webhook.payment.captured', ?, 1)`
          ).run(crypto.randomUUID(), String(paymentRow.id), String(paymentRow.order_id), JSON.stringify(event));
          db.exec('COMMIT;');
        } catch (err) {
          db.exec('ROLLBACK;');
          throw err;
        }
      }
    } else if (event.event === 'payment.failed') {
      if (paymentRow.status === 'Pending') {
        db.prepare(
          `UPDATE payments SET status = 'Failed', failure_reason = ? WHERE id = ?`
        ).run(entity?.error_description || 'Webhook reported payment failure.', String(paymentRow.id));
        db.prepare(
          `UPDATE orders SET payment_status = 'Failed', updated_at = datetime('now') WHERE id = ?`
        ).run(String(paymentRow.order_id));
      }
    }

    res.json({ received: true });
  });

  return router;
}
