import crypto from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import { Router } from 'express';
import { z } from 'zod';
import { validateAndPriceItems } from '../services/pricing.js';

const createOrderSchema = z.object({
  idempotencyKey: z.string().trim().min(8).max(100),
  customer: z.object({
    fullName: z.string().trim().min(2, 'Full name is required').max(120),
    email: z.string().trim().email('Valid email address is required').max(160),
    phone: z
      .string()
      .trim()
      .regex(/^[6-9]\d{9}$/, 'Enter a valid 10-digit Indian mobile number.'),
  }),
  address: z.object({
    houseNo: z.string().trim().min(1, 'House/Flat number is required').max(120),
    street: z.string().trim().min(3, 'Street/Area is required').max(240),
    landmark: z.string().trim().max(160).optional().default(''),
    city: z.string().trim().min(2, 'City is required').max(100),
    state: z.string().trim().min(2, 'State is required').max(100),
    pinCode: z
      .string()
      .trim()
      .regex(/^[1-9][0-9]{5}$/, 'Enter a valid 6-digit Indian PIN code.'),
    country: z.string().trim().min(2).max(80).default('India'),
  }),
  items: z
    .array(
      z.object({
        productId: z.string().min(1),
        variationId: z.string().nullable().optional(),
        quantity: z.number().int().min(1).max(5000),
        customNote: z.string().max(500).optional(),
      })
    )
    .min(1, 'Select at least one product.'),
  notes: z.string().trim().max(1000).optional().default(''),
});

function formatOrderResponse(db: DatabaseSync, orderRow: Record<string, unknown>) {
  const items = db
    .prepare(
      `SELECT id, product_id as productId, product_sku as productSku, product_name as productName,
              variation_id as variationId, variation_name as variationName, image_url as imageUrl,
              unit_price_inr as unitPriceInr, quantity, line_total_inr as lineTotalInr, custom_note as customNote
       FROM order_items WHERE order_id = ?`
    )
    .all(String(orderRow.id));

  const latestPayment = db
    .prepare(
      `SELECT id, provider, razorpay_order_id as razorpayOrderId, razorpay_payment_id as razorpayPaymentId,
              amount_paise as amountPaise, currency, status, failure_reason as failureReason,
              verified_at as verifiedAt, created_at as createdAt
       FROM payments WHERE order_id = ? ORDER BY created_at DESC LIMIT 1`
    )
    .get(String(orderRow.id));

  return {
    id: orderRow.id,
    orderRef: orderRow.order_ref,
    trackingToken: orderRow.tracking_token,
    customerName: orderRow.customer_name,
    customerEmail: orderRow.customer_email,
    customerPhone: orderRow.customer_phone,
    deliveryAddress: JSON.parse(String(orderRow.delivery_address_json)),
    subtotalInr: orderRow.subtotal_inr,
    shippingInr: orderRow.shipping_inr,
    taxInr: orderRow.tax_inr,
    discountInr: orderRow.discount_inr,
    finalAmountInr: orderRow.final_amount_inr,
    paymentMethod: orderRow.payment_method,
    paymentStatus: orderRow.payment_status,
    orderStatus: orderRow.order_status,
    notes: orderRow.notes,
    createdAt: orderRow.created_at,
    updatedAt: orderRow.updated_at,
    items,
    payment: latestPayment || null,
  };
}

export function createOrdersRouter(db: DatabaseSync): Router {
  const router = Router();

  router.post('/', (req, res) => {
    const parsed = createOrderSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        error: parsed.error.issues[0]?.message || 'Invalid checkout information.',
        issues: parsed.error.issues,
      });
      return;
    }

    const { idempotencyKey, customer, address, items, notes } = parsed.data;

    // Idempotent check: return existing order if same idempotencyKey already committed
    const existing = db
      .prepare('SELECT * FROM orders WHERE idempotency_key = ?')
      .get(idempotencyKey) as Record<string, unknown> | undefined;
    if (existing) {
      res.status(200).json({ order: formatOrderResponse(db, existing), duplicate: true });
      return;
    }

    let calc;
    try {
      calc = validateAndPriceItems(db, items);
    } catch (err) {
      res.status(400).json({ error: err instanceof Error ? err.message : 'Invalid cart items.' });
      return;
    }

    const orderId = crypto.randomUUID();
    const customerId = crypto.randomUUID();
    const addressId = crypto.randomUUID();
    const orderRef = `AVK-${new Date().getFullYear()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
    const trackingToken = crypto.randomBytes(16).toString('hex');

    db.exec('BEGIN;');
    try {
      db.prepare(
        `INSERT INTO customers (id, full_name, email, phone) VALUES (?, ?, ?, ?)`
      ).run(customerId, customer.fullName, customer.email.toLowerCase(), customer.phone);

      db.prepare(
        `INSERT INTO addresses (id, customer_id, house_no, street, landmark, city, state, pin_code, country)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
      ).run(
        addressId,
        customerId,
        address.houseNo,
        address.street,
        address.landmark,
        address.city,
        address.state,
        address.pinCode,
        address.country
      );

      db.prepare(
        `INSERT INTO orders (
          id, order_ref, idempotency_key, tracking_token, customer_id,
          customer_name, customer_email, customer_phone, delivery_address_json,
          subtotal_inr, shipping_inr, tax_inr, discount_inr, final_amount_inr,
          payment_method, payment_status, order_status, notes
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'razorpay', 'Pending', 'Pending Payment', ?)`
      ).run(
        orderId,
        orderRef,
        idempotencyKey,
        trackingToken,
        customerId,
        customer.fullName,
        customer.email.toLowerCase(),
        customer.phone,
        JSON.stringify(address),
        calc.subtotalInr,
        calc.shippingInr,
        calc.taxInr,
        calc.discountInr,
        calc.finalAmountInr,
        notes
      );

      const insertItem = db.prepare(
        `INSERT INTO order_items (
          id, order_id, product_id, product_sku, product_name, variation_id,
          variation_name, image_url, unit_price_inr, quantity, line_total_inr, custom_note
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      );

      for (const item of calc.items) {
        insertItem.run(
          crypto.randomUUID(),
          orderId,
          item.productId,
          item.productSku,
          item.productName,
          item.variationId,
          item.variationName,
          item.imageUrl,
          item.unitPriceInr,
          item.quantity,
          item.lineTotalInr,
          item.customNote
        );
      }

      db.exec('COMMIT;');
    } catch (err) {
      db.exec('ROLLBACK;');
      throw err;
    }

    const created = db.prepare('SELECT * FROM orders WHERE id = ?').get(orderId) as Record<
      string,
      unknown
    >;
    res.status(201).json({ order: formatOrderResponse(db, created), duplicate: false });
  });

  // Secure tracking endpoint: requires BOTH non-sequential orderRef AND matching email or phone
  router.get('/track', (req, res) => {
    const orderRef = String(req.query.orderRef || '').trim().toUpperCase();
    const verification = String(req.query.verification || '').trim().toLowerCase();

    if (!orderRef || !verification) {
      res.status(400).json({
        error: 'Both Order Reference and your registered Email or Mobile Number are required.',
      });
      return;
    }

    const orderRow = db
      .prepare('SELECT * FROM orders WHERE UPPER(order_ref) = ?')
      .get(orderRef) as Record<string, unknown> | undefined;

    if (!orderRow) {
      res.status(404).json({ error: 'No matching order found. Please double-check your details.' });
      return;
    }

    const storedEmail = String(orderRow.customer_email || '').toLowerCase();
    const storedPhone = String(orderRow.customer_phone || '');
    const normalizedPhoneInput = verification.replace(/\D/g, '');

    const matchesEmail = storedEmail === verification;
    const matchesPhone =
      normalizedPhoneInput.length >= 10 && storedPhone === normalizedPhoneInput.slice(-10);

    if (!matchesEmail && !matchesPhone) {
      res.status(403).json({
        error: 'Verification failed. Email or mobile number does not match this order.',
      });
      return;
    }

    res.json({ order: formatOrderResponse(db, orderRow) });
  });

  // Token-gated order fetch for /order-success/:id?token=...
  router.get('/:orderRef', (req, res) => {
    const token = String(req.query.token || '').trim();
    if (!token) {
      res.status(401).json({ error: 'Order access token is required.' });
      return;
    }

    const orderRow = db
      .prepare('SELECT * FROM orders WHERE order_ref = ? AND tracking_token = ?')
      .get(req.params.orderRef, token) as Record<string, unknown> | undefined;

    if (!orderRow) {
      res.status(404).json({ error: 'Order not found or invalid access token.' });
      return;
    }

    res.json({ order: formatOrderResponse(db, orderRow) });
  });

  return router;
}
