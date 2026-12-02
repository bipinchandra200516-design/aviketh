import { DatabaseSync } from 'node:sqlite';
import {
  SEED_CATEGORIES,
  SEED_COLLECTIONS,
  SEED_FAQS,
  SEED_PRODUCTS,
  SEED_SETTINGS,
  SEED_TESTIMONIALS,
} from './seedData.js';

export function seedDatabase(db: DatabaseSync): void {
  const existingCount = db.prepare('SELECT COUNT(*) as cnt FROM products').get() as { cnt: number };
  if (existingCount.cnt > 0) return;

  db.exec('BEGIN;');
  try {
    const insertCat = db.prepare(`
      INSERT INTO categories (id, slug, name, description, sort_order, active)
      VALUES (?, ?, ?, ?, ?, 1)
    `);
    for (const c of SEED_CATEGORIES) {
      insertCat.run(c.id, c.slug, c.name, c.description, c.sortOrder);
    }

    const insertCol = db.prepare(`
      INSERT INTO collections (
        id, slug, title, subtitle, category_id, occasions_json, lead_time,
        flyer_image, hero_image, description, highlights_json, featured, sort_order, active
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
    `);
    for (const col of SEED_COLLECTIONS) {
      insertCol.run(
        col.id,
        col.slug,
        col.title,
        col.subtitle,
        col.categoryId,
        JSON.stringify(col.occasions),
        col.leadTime,
        col.flyerImage,
        col.heroImage,
        col.description,
        JSON.stringify(col.highlights),
        col.featured ? 1 : 0,
        col.sortOrder
      );
    }

    const insertProd = db.prepare(`
      INSERT INTO products (
        id, sku, slug, name, collection_id, category_id, pricing_type, price_inr, price_unit,
        short_description, full_description, customisation_available, customisation_notes,
        availability_status, lead_time, min_order_qty, is_featured, is_bestseller,
        occasions_json, highlights_json, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const insertImg = db.prepare(`
      INSERT INTO product_images (id, product_id, url, alt_text, is_primary, sort_order)
      VALUES (?, ?, ?, ?, ?, ?)
    `);

    const insertVar = db.prepare(`
      INSERT INTO product_variations (
        id, product_id, sku, name, color_label, price_inr, note, image_url, availability_status, sort_order
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    for (const p of SEED_PRODUCTS) {
      insertProd.run(
        p.id,
        p.sku,
        p.slug,
        p.name,
        p.collectionId,
        p.categoryId,
        p.pricingType,
        p.priceInr,
        p.priceUnit,
        p.shortDescription,
        p.fullDescription,
        p.customisationAvailable ? 1 : 0,
        p.customisationNotes,
        p.availabilityStatus,
        p.leadTime,
        p.minOrderQty,
        p.isFeatured ? 1 : 0,
        p.isBestseller ? 1 : 0,
        JSON.stringify(p.occasions),
        JSON.stringify(p.highlights),
        p.createdAt,
        p.createdAt
      );

      p.images.forEach((img, idx) => {
        insertImg.run(
          `${p.id}-img-${idx + 1}`,
          p.id,
          img.url,
          img.altText,
          img.isPrimary ? 1 : 0,
          idx + 1
        );
      });

      p.variations.forEach((v, idx) => {
        insertVar.run(
          v.id,
          p.id,
          v.sku,
          v.name,
          v.colorLabel,
          v.priceInr,
          v.note,
          v.imageUrl,
          v.availabilityStatus,
          idx + 1
        );
      });
    }

    const insertTest = db.prepare(`
      INSERT INTO testimonials (id, author, event_label, quote, rating, sort_order, active)
      VALUES (?, ?, ?, ?, ?, ?, 1)
    `);
    for (const t of SEED_TESTIMONIALS) {
      insertTest.run(t.id, t.author, t.eventLabel, t.quote, t.rating, t.sortOrder);
    }

    const insertFaq = db.prepare(`
      INSERT INTO faqs (id, question, answer, category, sort_order, active)
      VALUES (?, ?, ?, ?, ?, 1)
    `);
    for (const f of SEED_FAQS) {
      insertFaq.run(f.id, f.question, f.answer, f.category, f.sortOrder);
    }

    const insertSetting = db.prepare(`
      INSERT INTO site_settings (key, value) VALUES (?, ?)
    `);
    for (const [k, v] of Object.entries(SEED_SETTINGS)) {
      insertSetting.run(k, v);
    }

    db.exec('COMMIT;');
  } catch (err) {
    db.exec('ROLLBACK;');
    throw err;
  }
}
