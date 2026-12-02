export const WHATSAPP_NUMBER = '919959815132';
export const PHONE_DISPLAY = '+91 99598 15132';

export function buildWhatsAppUrl(message: string, phoneNumber = WHATSAPP_NUMBER): string {
  const cleanPhone = phoneNumber.replace(/\D/g, '') || WHATSAPP_NUMBER;
  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
}

export function buildProductEnquiryUrl(params: {
  name: string;
  sku: string;
  slug: string;
  pricingText: string;
  variationName?: string;
}): string {
  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  const productUrl = `${origin}/products/${params.slug}`;
  const msg = [
    'Hi,',
    '',
    "I'm interested in the following product:",
    '',
    `Product Name: ${params.name}${params.variationName ? ` (${params.variationName})` : ''}`,
    `Product ID: ${params.sku}`,
    `Product URL: ${productUrl}`,
    `Pricing: ${params.pricingText}`,
    '',
    'Please share more details, availability and customisation options.',
  ].join('\n');

  return buildWhatsAppUrl(msg);
}

export function buildGeneralEnquiryUrl(topic = 'general'): string {
  if (topic === 'customisation') {
    return buildWhatsAppUrl(
      'Hi Aviketh Collections, I would like to discuss a customisation enquiry (colors, names, monogram, or Varamaala preservation).'
    );
  }
  if (topic === 'bulk') {
    return buildWhatsAppUrl(
      'Hi Aviketh Collections, I would like to enquire about a bulk order (Return Gifts / Corporate Hampers / Ceremony Plates).'
    );
  }
  return buildWhatsAppUrl(
    'Hi Aviketh Collections, I am exploring your website and would like to make an enquiry.'
  );
}

export function buildOrderSupportUrl(orderRef: string): string {
  return buildWhatsAppUrl(
    `Hi Aviketh Collections,\n\nI need support regarding my order:\nOrder Reference: ${orderRef}\n\nPlease assist with status / updates.`
  );
}
