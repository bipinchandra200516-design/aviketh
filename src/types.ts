export type SuperCategory =
  | 'all'
  | 'wedding-rituals'
  | 'candles-resin'
  | 'gift-hampers'
  | 'return-gifts';

export type OccasionTag =
  | 'Wedding & Kanya Dhanam'
  | 'Engagement & Baby Shower'
  | 'House Warming & Poojas'
  | 'Birthdays & Anniversaries'
  | 'Corporate & Festive';

export interface ProductVariant {
  id: string;
  name: string;
  image: string;
  note: string;
  priceOffset?: number;
}

export interface CollectionItem {
  id: string;
  slug: string;
  title: string;
  subtitle?: string;
  superCategory: Exclude<SuperCategory, 'all'>;
  occasions: OccasionTag[];
  startingPrice: number;
  priceUnit: string;
  priceLabel: string;
  badge?: string;
  customizable: boolean;
  leadTime: string;
  minOrderQty?: number;
  shortDescription: string;
  fullDescription: string;
  highlights: string[];
  flyerImage: string;
  variants: ProductVariant[];
}

export interface CartItem {
  cartId: string;
  collectionId: string;
  title: string;
  variantName: string;
  image: string;
  unitPrice: number;
  priceUnit: string;
  quantity: number;
  customNote: string;
}

export interface CeremonyPackage {
  id: string;
  name: string;
  occasion: string;
  tagline: string;
  description: string;
  recommendedCollectionIds: string[];
}
