import crypto from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import { Router } from 'express';
import { z } from 'zod';
import { config } from '../config.js';
import { validateAndPriceItems } from '../services/pricing.js';

function hydrateProducts(db: DatabaseSync, rows: Array<Record<string, unknown>>) {
  const getImgs = db.prepare(
    'SELECT id, url, alt_text as altText, is_primary as isPrimary, sort_order as sortOrder FROM product_images WHERE product_id = ? ORDER BY sort_order ASC'
  );
  const getVars = db.prepare(
    'SELECT id, sku, name, color_label as colorLabel, price_inr as priceInr, note, image_url as imageUrl, availability_status as availabilityStatus, sort_order as sortOrder FROM product_variations WHERE product_id = ? ORDER BY sort_order ASC'
  );

  return rows.map((row) => {
    const imgs = getImgs.all(String(row.id)) as Array<Record<string, unknown>>;
    const vars = getVars.all(String(row.id)) as Array<Record<string, unknown>>;
    return {
      id: row.id,
      sku: row.sku,
      slug: row.slug,
      name: row.name,
      collectionId: row.collection_id,
      collectionTitle: row.collection_title,
      collectionSlug: row.collection_slug,
      categoryId: row.category_id,
      categoryName: row.category_name,
      categorySlug: row.category_slug,
      pricingType: row.pricing_type,
      priceInr: row.price_inr,
      priceUnit: row.price_unit,
      shortDescription: row.short_description,
      fullDescription: row.full_description,
      customisationAvailable: Boolean(row.customisation_available),
      customisationNotes: row.customisation_notes,
      availabilityStatus: row.availability_status,
      leadTime: row.lead_time,
      minOrderQty: row.min_order_qty,
      isFeatured: Boolean(row.is_featured),
      isBestseller: Boolean(row.is_bestseller),
      occasions: JSON.parse(String(row.occasions_json || '[]')),
      highlights: JSON.parse(String(row.highlights_json || '[]')),
      createdAt: row.created_at,
      images: imgs.map((i) => ({
        id: i.id,
        url: i.url,
        altText: i.altText,
        isPrimary: Boolean(i.isPrimary),
      })),
      variations: vars,
    };
  });
}

export function createCatalogRouter(db: DatabaseSync): Router {
  const router = Router();

  router.get('/catalog', (_req, res) => {
    const categories = db
      .prepare('SELECT id, slug, name, description, sort_order as sortOrder FROM categories WHERE active = 1 ORDER BY sort_order ASC')
      .all();

    const collections = db
      .prepare(
        `SELECT c.*, cat.name as category_name, cat.slug as category_slug
         FROM collections c
         JOIN categories cat ON cat.id = c.category_id
         WHERE c.active = 1
         ORDER BY c.sort_order ASC`
      )
      .all() as Array<Record<string, unknown>>;

    const rawProducts = db
      .prepare(
        `SELECT p.*, col.title as collection_title, col.slug as collection_slug,
                cat.name as category_name, cat.slug as category_slug
         FROM products p
         JOIN collections col ON col.id = p.collection_id
         JOIN categories cat ON cat.id = p.category_id
         ORDER BY p.is_featured DESC, p.created_at DESC`
      )
      .all() as Array<Record<string, unknown>>;

    const testimonials = db
      .prepare('SELECT id, author, event_label as eventLabel, quote, rating FROM testimonials WHERE active = 1 ORDER BY sort_order ASC')
      .all();

    const faqs = db
      .prepare('SELECT id, question, answer, category FROM faqs WHERE active = 1 ORDER BY sort_order ASC')
      .all();

    const settingsRows = db.prepare('SELECT key, value FROM site_settings').all() as Array<{
      key: string;
      value: string;
    }>;
    const siteSettings = Object.fromEntries(settingsRows.map((s) => [s.key, s.value]));

    res.json({
      categories,
      collections: collections.map((c) => ({
        id: c.id,
        slug: c.slug,
        title: c.title,
        subtitle: c.subtitle,
        categoryId: c.category_id,
        categoryName: c.category_name,
        categorySlug: c.category_slug,
        occasions: JSON.parse(String(c.occasions_json || '[]')),
        leadTime: c.lead_time,
        flyerImage: c.flyer_image,
        heroImage: c.hero_image,
        description: c.description,
        highlights: JSON.parse(String(c.highlights_json || '[]')),
        featured: Boolean(c.featured),
      })),
      products: hydrateProducts(db, rawProducts),
      testimonials,
      faqs,
      siteSettings,
    });
  });

  router.get('/collections/:slug', (req, res) => {
    const col = db
      .prepare(
        `SELECT c.*, cat.name as category_name, cat.slug as category_slug
         FROM collections c
         JOIN categories cat ON cat.id = c.category_id
         WHERE c.slug = ? AND c.active = 1`
      )
      .get(req.params.slug) as Record<string, unknown> | undefined;

    if (!col) {
      res.status(404).json({ error: 'Collection not found.' });
      return;
    }

    const rawProducts = db
      .prepare(
        `SELECT p.*, col.title as collection_title, col.slug as collection_slug,
                cat.name as category_name, cat.slug as category_slug
         FROM products p
         JOIN collections col ON col.id = p.collection_id
         JOIN categories cat ON cat.id = p.category_id
         WHERE p.collection_id = ?
         ORDER BY p.is_featured DESC, p.created_at DESC`
      )
      .all(String(col.id)) as Array<Record<string, unknown>>;

    res.json({
      collection: {
        id: col.id,
        slug: col.slug,
        title: col.title,
        subtitle: col.subtitle,
        categoryId: col.category_id,
        categoryName: col.category_name,
        categorySlug: col.category_slug,
        occasions: JSON.parse(String(col.occasions_json || '[]')),
        leadTime: col.lead_time,
        flyerImage: col.flyer_image,
        heroImage: col.hero_image,
        description: col.description,
        highlights: JSON.parse(String(col.highlights_json || '[]')),
        featured: Boolean(col.featured),
      },
      products: hydrateProducts(db, rawProducts),
    });
  });

  router.get('/products/:slug', (req, res) => {
    const row = db
      .prepare(
        `SELECT p.*, col.title as collection_title, col.slug as collection_slug,
                cat.name as category_name, cat.slug as category_slug
         FROM products p
         JOIN collections col ON col.id = p.collection_id
         JOIN categories cat ON cat.id = p.category_id
         WHERE p.slug = ?`
      )
      .get(req.params.slug) as Record<string, unknown> | undefined;

    if (!row) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }

    const [product] = hydrateProducts(db, [row]);

    const relatedRows = db
      .prepare(
        `SELECT p.*, col.title as collection_title, col.slug as collection_slug,
                cat.name as category_name, cat.slug as category_slug
         FROM products p
         JOIN collections col ON col.id = p.collection_id
         JOIN categories cat ON cat.id = p.category_id
         WHERE p.category_id = ? AND p.id != ?
         ORDER BY p.is_featured DESC
         LIMIT 4`
      )
      .all(String(row.category_id), String(row.id)) as Array<Record<string, unknown>>;

    res.json({
      product,
      relatedProducts: hydrateProducts(db, relatedRows),
    });
  });

  const cartValidateSchema = z.object({
    items: z.array(
      z.object({
        productId: z.string().min(1),
        variationId: z.string().nullable().optional(),
        quantity: z.number().int().min(1).max(5000),
        customNote: z.string().max(500).optional(),
      })
    ),
  });

  router.post('/cart/validate', (req, res) => {
    const parsed = cartValidateSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid cart items format.' });
      return;
    }

    try {
      const calculation = validateAndPriceItems(db, parsed.data.items);
      res.json(calculation);
    } catch (err) {
      res.status(400).json({ error: err instanceof Error ? err.message : 'Unable to validate cart.' });
    }
  });

  const enquirySchema = z.object({
    enquiryType: z.enum(['general', 'product', 'customisation', 'bulk', 'quote']),
    productId: z.string().optional(),
    productSku: z.string().optional(),
    productName: z.string().optional(),
    customerName: z.string().trim().min(2).max(100),
    customerPhone: z
      .string()
      .trim()
      .regex(/^[6-9]\d{9}$/, 'Please enter a valid 10-digit Indian mobile number.'),
    customerEmail: z.string().trim().email().optional().or(z.literal('')),
    message: z.string().trim().min(5).max(1500),
  });

  router.post('/enquiries', (req, res) => {
    const parsed = enquirySchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        error: parsed.error.issues[0]?.message || 'Please check your enquiry fields.',
      });
      return;
    }

    const d = parsed.data;
    const id = crypto.randomUUID();
    const enquiryRef = `ENQ-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;

    db.prepare(
      `INSERT INTO enquiries (
        id, enquiry_ref, enquiry_type, product_id, product_sku, product_name,
        customer_name, customer_phone, customer_email, message
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      id,
      enquiryRef,
      d.enquiryType,
      d.productId || null,
      d.productSku || null,
      d.productName || null,
      d.customerName,
      d.customerPhone,
      d.customerEmail || '',
      d.message
    );

    const waText =
      `Hi,\n\nI submitted an enquiry (${enquiryRef}) on Aviketh Collections:\n` +
      `Type: ${d.enquiryType.toUpperCase()}\n` +
      (d.productName ? `Product: ${d.productName} (${d.productSku || ''})\n` : '') +
      `Name: ${d.customerName}\n` +
      `Phone: ${d.customerPhone}\n` +
      `Message: ${d.message}`;

    res.status(201).json({
      enquiryRef,
      whatsappUrl: `https://wa.me/${config.whatsappNumber}?text=${encodeURIComponent(waText)}`,
    });
  });

  return router;
}
