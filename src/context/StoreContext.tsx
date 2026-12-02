import { createContext, ReactNode, useCallback, useContext, useEffect, useState } from 'react';
import {
  CartEntry,
  Category,
  Collection,
  FaqItem,
  Product,
  ProductVariation,
  Testimonial,
} from '../types';

interface StoreContextValue {
  loading: boolean;
  error: string | null;
  categories: Category[];
  collections: Collection[];
  products: Product[];
  testimonials: Testimonial[];
  faqs: FaqItem[];
  siteSettings: Record<string, string>;
  cart: CartEntry[];
  wishlistIds: string[];
  toast: string | null;
  showToast: (msg: string) => void;
  addToCart: (params: {
    product: Product;
    variation: ProductVariation | null;
    quantity: number;
    customNote?: string;
  }) => boolean;
  updateCartQuantity: (cartKey: string, quantity: number) => void;
  updateCartVariation: (cartKey: string, variation: ProductVariation) => void;
  updateCartNote: (cartKey: string, note: string) => void;
  removeFromCart: (cartKey: string) => void;
  clearCart: () => void;
  toggleWishlist: (productId: string) => void;
  refreshCatalog: () => Promise<void>;
}

const StoreContext = createContext<StoreContextValue | null>(null);

const CART_KEY = 'aviketh_ecommerce_cart_v2';
const WISHLIST_KEY = 'aviketh_wishlist_v2';

export function StoreProvider({ children }: { children: ReactNode }) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [collections, setCollections] = useState<Collection[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [faqs, setFaqs] = useState<FaqItem[]>([]);
  const [siteSettings, setSiteSettings] = useState<Record<string, string>>({});
  const [toast, setToast] = useState<string | null>(null);

  const [cart, setCart] = useState<CartEntry[]>(() => {
    try {
      const saved = localStorage.getItem(CART_KEY);
      return saved ? (JSON.parse(saved) as CartEntry[]) : [];
    } catch {
      return [];
    }
  });

  const [wishlistIds, setWishlistIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(WISHLIST_KEY);
      return saved ? (JSON.parse(saved) as string[]) : [];
    } catch {
      return [];
    }
  });

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 3000);
  }, []);

  const refreshCatalog = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/catalog');
      if (!res.ok) throw new Error('Unable to load product catalogue.');
      const data = await res.json();
      setCategories(data.categories || []);
      setCollections(data.collections || []);
      setProducts(data.products || []);
      setTestimonials(data.testimonials || []);
      setFaqs(data.faqs || []);
      setSiteSettings(data.siteSettings || {});
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Network error loading catalogue.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshCatalog();
  }, [refreshCatalog]);

  useEffect(() => {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(cart));
    } catch {
      // ignore storage errors
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem(WISHLIST_KEY, JSON.stringify(wishlistIds));
    } catch {
      // ignore storage errors
    }
  }, [wishlistIds]);

  const addToCart: StoreContextValue['addToCart'] = ({
    product,
    variation,
    quantity,
    customNote = '',
  }) => {
    if (product.pricingType === 'quote') {
      showToast('This item requires a custom quote — please use Request a Quote.');
      return false;
    }
    if (product.availabilityStatus === 'out_of_stock') {
      showToast('This product is currently unavailable.');
      return false;
    }
    const unitPrice = variation?.priceInr ?? product.priceInr;
    if (unitPrice === null || unitPrice <= 0) {
      showToast('Pricing unavailable for checkout.');
      return false;
    }

    const safeQty = Math.max(product.minOrderQty || 1, Math.floor(quantity));
    const varId = variation?.id || null;
    const varName = variation?.name || 'Standard Edition';
    const imageUrl =
      variation?.imageUrl || product.images[0]?.url || '/products/ungarala-1.jpg';
    const cartKey = `${product.id}::${varId || 'default'}`;

    setCart((prev) => {
      const existing = prev.find((it) => it.cartKey === cartKey);
      if (existing) {
        return prev.map((it) =>
          it.cartKey === cartKey
            ? {
                ...it,
                quantity: it.quantity + safeQty,
                customNote: customNote.trim() || it.customNote,
              }
            : it
        );
      }
      return [
        ...prev,
        {
          cartKey,
          productId: product.id,
          productSlug: product.slug,
          productSku: variation?.sku || product.sku,
          productName: product.name,
          variationId: varId,
          variationName: varName,
          imageUrl,
          unitPriceInr: unitPrice,
          priceUnit: product.priceUnit,
          quantity: safeQty,
          minOrderQty: product.minOrderQty || 1,
          customNote: customNote.trim(),
        },
      ];
    });

    showToast(`Added "${product.name}" to your bag`);
    return true;
  };

  const updateCartQuantity = (cartKey: string, quantity: number) => {
    setCart((prev) =>
      prev.map((it) =>
        it.cartKey === cartKey
          ? { ...it, quantity: Math.max(it.minOrderQty || 1, Math.floor(quantity)) }
          : it
      )
    );
  };

  const updateCartVariation = (cartKey: string, variation: ProductVariation) => {
    setCart((prev) => {
      const target = prev.find((it) => it.cartKey === cartKey);
      if (!target) return prev;
      const newKey = `${target.productId}::${variation.id}`;
      const newPrice = variation.priceInr ?? target.unitPriceInr;

      // Merge if destination variation already exists in cart
      const duplicate = prev.find((it) => it.cartKey === newKey && it.cartKey !== cartKey);
      if (duplicate) {
        return prev
          .filter((it) => it.cartKey !== cartKey)
          .map((it) =>
            it.cartKey === newKey ? { ...it, quantity: it.quantity + target.quantity } : it
          );
      }

      return prev.map((it) =>
        it.cartKey === cartKey
          ? {
              ...it,
              cartKey: newKey,
              variationId: variation.id,
              variationName: variation.name,
              productSku: variation.sku,
              imageUrl: variation.imageUrl || it.imageUrl,
              unitPriceInr: newPrice,
            }
          : it
      );
    });
  };

  const updateCartNote = (cartKey: string, customNote: string) => {
    setCart((prev) =>
      prev.map((it) => (it.cartKey === cartKey ? { ...it, customNote } : it))
    );
  };

  const removeFromCart = (cartKey: string) => {
    setCart((prev) => prev.filter((it) => it.cartKey !== cartKey));
  };

  const clearCart = () => setCart([]);

  const toggleWishlist = (productId: string) => {
    setWishlistIds((prev) => {
      const exists = prev.includes(productId);
      showToast(exists ? 'Removed from Wishlist' : 'Saved to Wishlist');
      return exists ? prev.filter((id) => id !== productId) : [...prev, productId];
    });
  };

  return (
    <StoreContext.Provider
      value={{
        loading,
        error,
        categories,
        collections,
        products,
        testimonials,
        faqs,
        siteSettings,
        cart,
        wishlistIds,
        toast,
        showToast,
        addToCart,
        updateCartQuantity,
        updateCartVariation,
        updateCartNote,
        removeFromCart,
        clearCart,
        toggleWishlist,
        refreshCatalog,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used within StoreProvider');
  return ctx;
}
