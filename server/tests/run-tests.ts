import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { config } from '../config.js';
import { getDb } from '../db/schema.js';
import { seedDatabase } from '../db/seed.js';
import {
  validateAndPriceItems,
  verifyRazorpayPaymentSignature,
  verifyRazorpayWebhookSignature,
} from '../services/pricing.js';
import { createApp } from '../index.js';

async function runTests() {
  console.log('Running Aviketh Collections backend verification suite...');

  // 1. In-memory DB schema + seed test
  const db = getDb(':memory:');
  seedDatabase(db);

  const cats = db.prepare('SELECT COUNT(*) as c FROM categories').get() as { c: number };
  const cols = db.prepare('SELECT COUNT(*) as c FROM collections').get() as { c: number };
  const prods = db.prepare('SELECT COUNT(*) as c FROM products').get() as { c: number };
  assert.equal(cats.c, 4, 'Expected 4 categories');
  assert.equal(cols.c, 15, 'Expected 15 collections');
  assert.ok(prods.c >= 17, 'Expected 17+ seeded products including quote items');

  // 2. Pricing engine validation: shipping & quote rejection
  const underThreshold = validateAndPriceItems(db, [
    { productId: 'prod-ungarala-bindi', variationId: 'var-ub-pearl', quantity: 1 },
  ]);
  assert.equal(underThreshold.subtotalInr, 1500);
  assert.equal(underThreshold.shippingInr, 150);
  assert.equal(underThreshold.finalAmountInr, 1650);

  const freeShipping = validateAndPriceItems(db, [
    { productId: 'prod-saare-pette', variationId: 'var-sp-crimson', quantity: 1 },
    { productId: 'prod-sanapeeta', variationId: 'var-sn-crimson', quantity: 1 },
  ]);
  assert.equal(freeShipping.subtotalInr, 2500);
  assert.equal(freeShipping.shippingInr, 0);
  assert.equal(freeShipping.finalAmountInr, 2500);

  assert.throws(
    () => validateAndPriceItems(db, [{ productId: 'prod-resin-bespoke-quote', quantity: 1 }]),
    /custom-quote item/
  );

  assert.throws(
    () =>
      validateAndPriceItems(db, [
        { productId: 'prod-return-gifts', variationId: 'var-rg-pichwai', quantity: 5 },
      ]),
    /minimum order quantity of 15/
  );

  // 3. Razorpay HMAC signature verification (test secret)
  const testSecret = 'rzp_test_secret_unit_check';
  const rzpOrderId = 'order_Test123456';
  const rzpPaymentId = 'pay_Test987654';
  const validSig = crypto
    .createHmac('sha256', testSecret)
    .update(`${rzpOrderId}|${rzpPaymentId}`)
    .digest('hex');

  assert.equal(
    verifyRazorpayPaymentSignature({
      razorpayOrderId: rzpOrderId,
      razorpayPaymentId: rzpPaymentId,
      razorpaySignature: validSig,
      secret: testSecret,
    }),
    true,
    'Valid Razorpay payment signature should verify'
  );

  assert.equal(
    verifyRazorpayPaymentSignature({
      razorpayOrderId: rzpOrderId,
      razorpayPaymentId: rzpPaymentId,
      razorpaySignature: '0'.repeat(64),
      secret: testSecret,
    }),
    false,
    'Tampered signature must fail verification'
  );

  const webhookPayload = JSON.stringify({ event: 'payment.captured' });
  const webhookSig = crypto
    .createHmac('sha256', 'whsec_test')
    .update(webhookPayload)
    .digest('hex');
  assert.equal(verifyRazorpayWebhookSignature(webhookPayload, webhookSig, 'whsec_test'), true);
  assert.equal(verifyRazorpayWebhookSignature(webhookPayload, 'bad', 'whsec_test'), false);

  // 4. Full HTTP integration tests on ephemeral server
  const { app, db: appDb } = createApp(':memory:');
  const server = app.listen(0, '127.0.0.1');
  await new Promise<void>((resolve) => server.once('listening', () => resolve()));
  const addr = server.address();
  assert.ok(addr && typeof addr === 'object');
  const baseUrl = `http://127.0.0.1:${addr.port}`;

  try {
    const healthRes = await fetch(`${baseUrl}/api/health`);
    assert.equal(healthRes.status, 200);
    const health = (await healthRes.json()) as { status: string; productsSeeded: number };
    assert.equal(health.status, 'ok');
    assert.ok(health.productsSeeded >= 17);

    // Idempotent order creation
    const idemKey = `idem-${crypto.randomUUID()}`;
    const orderPayload = {
      idempotencyKey: idemKey,
      customer: {
        fullName: 'Ananya Rao',
        email: 'ananya@example.com',
        phone: '9876543210',
      },
      address: {
        houseNo: 'Flat 402, Jubilee Residency',
        street: 'Road No 12, Banjara Hills',
        landmark: 'Near Lotus Pond',
        city: 'Hyderabad',
        state: 'Telangana',
        pinCode: '500034',
        country: 'India',
      },
      items: [
        {
          productId: 'prod-ungarala-bindi',
          variationId: 'var-ub-crimson',
          quantity: 1,
          customNote: 'Match maroon saree',
        },
        {
          productId: 'prod-handmade-candles',
          variationId: 'var-hc-jar',
          quantity: 5,
        },
      ],
      notes: 'Deliver 3 days before muhurtham',
    };

    const createRes1 = await fetch(`${baseUrl}/api/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(orderPayload),
    });
    assert.equal(createRes1.status, 201);
    const created1 = (await createRes1.json()) as {
      order: {
        orderRef: string;
        trackingToken: string;
        subtotalInr: number;
        shippingInr: number;
        finalAmountInr: number;
        orderStatus: string;
      };
      duplicate: boolean;
    };
    assert.equal(created1.duplicate, false);
    // 1750 + (180 * 5) = 2650 -> free shipping >= 2500 -> final 2650
    assert.equal(created1.order.subtotalInr, 2650);
    assert.equal(created1.order.shippingInr, 0);
    assert.equal(created1.order.finalAmountInr, 2650);
    assert.equal(created1.order.orderStatus, 'Pending Payment');

    // Repeat with same idempotencyKey -> must return duplicate: true without creating a second order
    const createRes2 = await fetch(`${baseUrl}/api/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(orderPayload),
    });
    assert.equal(createRes2.status, 200);
    const created2 = (await createRes2.json()) as {
      order: { orderRef: string };
      duplicate: boolean;
    };
    assert.equal(created2.duplicate, true);
    assert.equal(created2.order.orderRef, created1.order.orderRef);

    // Secure order tracking: wrong verification rejected (403), right phone accepted (200)
    const badTrack = await fetch(
      `${baseUrl}/api/orders/track?orderRef=${created1.order.orderRef}&verification=wrong@example.com`
    );
    assert.equal(badTrack.status, 403);

    const goodTrack = await fetch(
      `${baseUrl}/api/orders/track?orderRef=${created1.order.orderRef}&verification=9876543210`
    );
    assert.equal(goodTrack.status, 200);
    const tracked = (await goodTrack.json()) as { order: { orderRef: string } };
    assert.equal(tracked.order.orderRef, created1.order.orderRef);

    // Enquiry endpoint
    const enqRes = await fetch(`${baseUrl}/api/enquiries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        enquiryType: 'quote',
        productId: 'prod-resin-bespoke-quote',
        productSku: 'AVK-RES-Q01',
        productName: 'Bespoke Varamaala Clock',
        customerName: 'Divya',
        customerPhone: '9988776655',
        customerEmail: 'divya@example.com',
        message: 'Need a 16-inch circular Varamaala clock preservation.',
      }),
    });
    assert.equal(enqRes.status, 201);
    const enqData = (await enqRes.json()) as { enquiryRef: string; whatsappUrl: string };
    assert.ok(enqData.enquiryRef.startsWith('ENQ-'));
    assert.ok(enqData.whatsappUrl.includes('wa.me/919959815132'));

    // End-to-end Payment Verification & Failure Handling test (with local test secret)
    const prevKey = config.razorpayKeyId;
    const prevSec = config.razorpayKeySecret;
    config.razorpayKeyId = 'rzp_test_local_suite';
    config.razorpayKeySecret = 'local_suite_secret_123';
    try {
      const orderRow = appDb
        .prepare('SELECT id, tracking_token, final_amount_inr FROM orders WHERE order_ref = ?')
        .get(created1.order.orderRef) as {
        id: string;
        tracking_token: string;
        final_amount_inr: number;
      };
      const fakeRzpOrderId = 'order_SuiteTest001';
      appDb
        .prepare(
          `INSERT INTO payments (id, order_id, provider, razorpay_order_id, amount_paise, currency, status)
           VALUES (?, ?, 'razorpay', ?, ?, 'INR', 'Pending')`
        )
        .run(crypto.randomUUID(), orderRow.id, fakeRzpOrderId, orderRow.final_amount_inr * 100);

      // Bad signature must fail with 400 and mark payment Failed
      const badVerify = await fetch(`${baseUrl}/api/payments/razorpay/verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderRef: created1.order.orderRef,
          trackingToken: orderRow.tracking_token,
          razorpay_order_id: fakeRzpOrderId,
          razorpay_payment_id: 'pay_Bad001',
          razorpay_signature: 'a'.repeat(64),
        }),
      });
      assert.equal(badVerify.status, 400);

      // Valid HMAC signature must confirm order & return verified: true
      const goodPayId = 'pay_SuiteValid001';
      const goodSig = crypto
        .createHmac('sha256', config.razorpayKeySecret)
        .update(`${fakeRzpOrderId}|${goodPayId}`)
        .digest('hex');

      const goodVerify = await fetch(`${baseUrl}/api/payments/razorpay/verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderRef: created1.order.orderRef,
          trackingToken: orderRow.tracking_token,
          razorpay_order_id: fakeRzpOrderId,
          razorpay_payment_id: goodPayId,
          razorpay_signature: goodSig,
        }),
      });
      assert.equal(goodVerify.status, 200);
      const verifiedJson = (await goodVerify.json()) as { verified: boolean };
      assert.equal(verifiedJson.verified, true);

      // Verify order status promoted to Confirmed
      const confirmFetch = await fetch(
        `${baseUrl}/api/orders/${created1.order.orderRef}?token=${orderRow.tracking_token}`
      );
      assert.equal(confirmFetch.status, 200);
      const confirmData = (await confirmFetch.json()) as {
        order: { paymentStatus: string; orderStatus: string };
      };
      assert.equal(confirmData.order.paymentStatus, 'Successful');
      assert.equal(confirmData.order.orderStatus, 'Confirmed');
    } finally {
      config.razorpayKeyId = prevKey;
      config.razorpayKeySecret = prevSec;
    }

    // Sitemap & Robots check
    const sitemapRes = await fetch(`${baseUrl}/sitemap.xml`);
    assert.equal(sitemapRes.status, 200);
    const sitemapXml = await sitemapRes.text();
    assert.ok(sitemapXml.includes('/collections/saare-pette'));
    assert.ok(sitemapXml.includes('/products/ungarala-bindi-decor-pot'));

    console.log('ALL BACKEND TESTS PASSED!');
  } finally {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  }
}

runTests().catch((err) => {
  console.error('TEST FAILED:', err);
  process.exit(1);
});
