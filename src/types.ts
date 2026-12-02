export type PricingType = 'fixed' | 'starting' | 'quote';
export type AvailabilityStatus = 'in_stock' | 'made_to_order' | 'out_of_stock';

export interface Category {
  id: string;
  slug: string;
  name: string;
  description: string;
  sortOrder: number;
}

export interface Collection {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  categoryId: string;
  categoryName: string;
  categorySlug: string;
  occasions: string[];
  leadTime: string;
  flyerImage: string;
  heroImage: string;
  description: string;
  highlights: string[];
  featured: boolean;
}

export interface ProductImage {
  id: string;
  url: string;
  altText: string;
  isPrimary: boolean;
}

export interface ProductVariation {
  id: string;
  sku: string;
  name: string;
  colorLabel: string;
  priceInr: number | null;
  note: string;
  imageUrl: string;
  availabilityStatus: AvailabilityStatus;
}

export interface Product {
  id: string;
  sku: string;
  slug: string;
  name: string;
  collectionId: string;
  collectionTitle: string;
  collectionSlug: string;
  categoryId: string;
  categoryName: string;
  categorySlug: string;
  pricingType: PricingType;
  priceInr: number | null;
  priceUnit: string;
  shortDescription: string;
  fullDescription: string;
  customisationAvailable: boolean;
  customisationNotes: string;
  availabilityStatus: AvailabilityStatus;
  leadTime: string;
  minOrderQty: number;
  isFeatured: boolean;
  isBestseller: boolean;
  occasions: string[];
  highlights: string[];
  createdAt: string;
  images: ProductImage[];
  variations: ProductVariation[];
}

export interface Testimonial {
  id: string;
  author: string;
  eventLabel: string;
  quote: string;
  rating: number;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  category: string;
}

export interface CartEntry {
  cartKey: string;
  productId: string;
  productSlug: string;
  productSku: string;
  productName: string;
  variationId: string | null;
  variationName: string;
  imageUrl: string;
  unitPriceInr: number;
  priceUnit: string;
  quantity: number;
  minOrderQty: number;
  customNote: string;
}

export interface OrderItemRecord {
  id: string;
  productId: string;
  productSku: string;
  productName: string;
  variationId: string | null;
  variationName: string;
  imageUrl: string;
  unitPriceInr: number;
  quantity: number;
  lineTotalInr: number;
  customNote: string;
}

export interface OrderRecord {
  id: string;
  orderRef: string;
  trackingToken: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  deliveryAddress: {
    houseNo: string;
    street: string;
    landmark?: string;
    city: string;
    state: string;
    pinCode: string;
    country: string;
  };
  subtotalInr: number;
  shippingInr: number;
  taxInr: number;
  discountInr: number;
  finalAmountInr: number;
  paymentMethod: string;
  paymentStatus: 'Pending' | 'Successful' | 'Failed' | 'Refund Pending' | 'Refunded';
  orderStatus: string;
  notes: string;
  createdAt: string;
  updatedAt: string;
  items: OrderItemRecord[];
  payment: {
    id: string;
    provider: string;
    razorpayOrderId: string | null;
    razorpayPaymentId: string | null;
    amountPaise: number;
    currency: string;
    status: string;
    failureReason: string;
    verifiedAt: string | null;
  } | null;
}
