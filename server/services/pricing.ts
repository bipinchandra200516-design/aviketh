import crypto from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';

export interface RequestedLineItem {
  productId: string;
  variationId?: string | null;
  quantity: number;
  customNote?: string;
}

export interface PricedLineItem {
  productId: string;
  productSku: string;
  productSlug: string;
  productName: string;
  variationId: string | null;
  variationName: string;
  imageUrl: string;
  unitPriceInr: number;
  quantity: number;
  lineTotalInr: number;
  customNote: string;
}

export interface OrderCalculationResult {
  items: PricedLineItem[];
  subtotalInr: number;
  shippingInr: number;
  taxInr: number;
  discountInr: number;
  finalAmountInr: number;
  freeShippingThresholdInr: number;
}

export function getSettingNumber(db: DatabaseSync, key: string, fallback: number): number {
  const row = db.prepare('SELECT value FROM site_settings WHERE key = ?').get(key) as
    | { value: string }
    | undefined;
  const parsed = row ? Number(row.value) : NaN;
  return Number.isFinite(parsed) ? parsed : fallback;
}

export function validateAndPriceItems(
  db: DatabaseSync,
  requestedItems: RequestedLineItem[]
): OrderCalculationResult {
  if (!Array.isArray(requestedItems) || requestedItems.length === 0) {
    throw new Error('Your cart is empty.');
  }

  const pricedItems: PricedLineItem[] = [];

  for (const req of requestedItems) {
    const qty = Math.floor(Number(req.quantity));
    if (!Number.isFinite(qty) || qty < 1 || qty > 5000) {
      throw new Error('Invalid item quantity requested.');
    }

    const product = db
      .prepare(
        `SELECT id, sku, slug, name, pricing_type, price_inr, availability_status, min_order_qty
         FROM products WHERE id = ?`
      )
      .get(req.productId) as
      | {
          id: string;
          sku: string;
          slug: string;
          name: string;
          pricing_type: 'fixed' | 'starting' | 'quote';
          price_inr: number | null;
          availability_status: string;
          min_order_qty: number;
        }
      | undefined;

    if (!product) {
      throw new Error(`Product not found: ${req.productId}`);
    }

    if (product.pricing_type === 'quote') {
      throw new Error(
        `"${product.name}" is a custom-quote item and cannot be checked out directly. Please use Request a Quote.`
      );
    }

    if (product.availability_status === 'out_of_stock') {
      throw new Error(`"${product.name}" is currently unavailable.`);
    }

    if (qty < product.min_order_qty) {
      throw new Error(
        `"${product.name}" requires a minimum order quantity of ${product.min_order_qty}.`
      );
    }

    let unitPrice: number | null = product.price_inr;
    let variationId: string | null = null;
    let variationName = 'Standard Edition';
    let imageUrl = '';

    if (req.variationId) {
      const variation = db
        .prepare(
          `SELECT id, sku, name, price_inr, image_url, availability_status
           FROM product_variations WHERE id = ? AND product_id = ?`
        )
        .get(req.variationId, product.id) as
        | {
            id: string;
            sku: string;
            name: string;
            price_inr: number | null;
            image_url: string;
            availability_status: string;
          }
        | undefined;

      if (!variation) {
        throw new Error(`Selected variation not found for "${product.name}".`);
      }
      if (variation.availability_status === 'out_of_stock') {
        throw new Error(`Variation "${variation.name}" of "${product.name}" is currently unavailable.`);
      }

      variationId = variation.id;
      variationName = variation.name;
      imageUrl = variation.image_url;
      if (variation.price_inr !== null) {
        unitPrice = variation.price_inr;
      }
    }

    if (!imageUrl) {
      const primaryImg = db
        .prepare(
          `SELECT url FROM product_images WHERE product_id = ? ORDER BY is_primary DESC, sort_order ASC LIMIT 1`
        )
        .get(product.id) as { url: string } | undefined;
      imageUrl = primaryImg?.url || '/products/ungarala-1.jpg';
    }

    if (unitPrice === null || !Number.isFinite(unitPrice) || unitPrice <= 0) {
      throw new Error(`No purchasable price is available for "${product.name}".`);
    }

    const lineTotalInr = unitPrice * qty;
    pricedItems.push({
      productId: product.id,
      productSku: product.sku,
      productSlug: product.slug,
      productName: product.name,
      variationId,
      variationName,
      imageUrl,
      unitPriceInr: unitPrice,
      quantity: qty,
      lineTotalInr,
      customNote: String(req.customNote || '').trim().slice(0, 500),
    });
  }

  const subtotalInr = pricedItems.reduce((sum, it) => sum + it.lineTotalInr, 0);
  const freeShippingThresholdInr = getSettingNumber(db, 'free_shipping_threshold_inr', 2500);
  const standardShippingInr = getSettingNumber(db, 'standard_shipping_inr', 150);
  const shippingInr = subtotalInr >= freeShippingThresholdInr ? 0 : standardShippingInr;
  const taxInr = 0; // Listed prices are inclusive of applicable taxes
  const discountInr = 0;
  const finalAmountInr = subtotalInr + shippingInr + taxInr - discountInr;

  return {
    items: pricedItems,
    subtotalInr,
    shippingInr,
    taxInr,
    discountInr,
    finalAmountInr,
    freeShippingThresholdInr,
  };
}

export function verifyRazorpayPaymentSignature(params: {
  razorpayOrderId: string;
  razorpayPaymentId: string;
  razorpaySignature: string;
  secret: string;
}): boolean {
  if (!params.secret || !params.razorpayOrderId || !params.razorpayPaymentId || !params.razorpaySignature) {
    return false;
  }
  const expected = crypto
    .createHmac('sha256', params.secret)
    .update(`${params.razorpayOrderId}|${params.razorpayPaymentId}`)
    .digest('hex');

  const expectedBuf = Buffer.from(expected, 'utf8');
  const receivedBuf = Buffer.from(params.razorpaySignature.trim(), 'utf8');
  if (expectedBuf.length !== receivedBuf.length) return false;
  return crypto.timingSafeEqual(expectedBuf, receivedBuf);
}

export function verifyRazorpayWebhookSignature(
  rawBody: Buffer | string,
  receivedSignature: string,
  webhookSecret: string
): boolean {
  if (!webhookSecret || !receivedSignature) return false;
  const expected = crypto
    .createHmac('sha256', webhookSecret)
    .update(rawBody)
    .digest('hex');
  const expectedBuf = Buffer.from(expected, 'utf8');
  const receivedBuf = Buffer.from(receivedSignature.trim(), 'utf8');
  if (expectedBuf.length !== receivedBuf.length) return false;
  return crypto.timingSafeEqual(expectedBuf, receivedBuf);
}
