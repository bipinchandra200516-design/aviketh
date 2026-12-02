import { AvailabilityStatus, PricingType } from '../types';

export function formatInr(amount: number): string {
  return `₹${amount.toLocaleString('en-IN')}`;
}

export function formatProductPrice(
  pricingType: PricingType,
  priceInr: number | null,
  priceUnit?: string
): string {
  if (pricingType === 'quote' || priceInr === null) {
    return 'Request a Quote';
  }
  const formatted = formatInr(priceInr);
  if (pricingType === 'starting') {
    return `Starting from ${formatted}`;
  }
  return priceUnit ? `${formatted} ${priceUnit}` : formatted;
}

export function formatAvailability(status: AvailabilityStatus): {
  label: string;
  toneClass: string;
} {
  if (status === 'in_stock') {
    return {
      label: 'Ready to Craft / In Stock',
      toneClass: 'bg-emerald-50 text-emerald-900 border-emerald-200',
    };
  }
  if (status === 'out_of_stock') {
    return {
      label: 'Currently Unavailable',
      toneClass: 'bg-stone-100 text-stone-700 border-stone-300',
    };
  }
  return {
    label: 'Made to Order',
    toneClass: 'bg-[#F3E5CF] text-[#593B22] border-[#C6A15A]/45',
  };
}
