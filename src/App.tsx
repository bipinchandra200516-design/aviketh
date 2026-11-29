import { useEffect, useRef, useState } from 'react';
import { CheckCircle2, MessageCircle } from 'lucide-react';
import { CartDrawer } from './components/CartDrawer';
import { CatalogSection } from './components/CatalogSection';
import { CeremonyPlanner } from './components/CeremonyPlanner';
import { CustomStudioSection } from './components/CustomStudioSection';
import { FlyerLightbox, FlyersSection } from './components/FlyersSection';
import { HeroSection } from './components/HeroSection';
import { InfoSections } from './components/InfoSections';
import { LogoIntro } from './components/LogoIntro';
import { Navbar } from './components/Navbar';
import { ProductModal } from './components/ProductModal';
import { BackToTopButton, CraftMarquee, ScrollProgressBar } from './components/ScrollReveal';
import { BRAND } from './data/catalog';
import { CartItem, CollectionItem, SuperCategory } from './types';

const CART_STORAGE_KEY = 'aviketh_order_bag_v1';
const WISHLIST_STORAGE_KEY = 'aviketh_wishlist_v1';

export function App() {
  const [superCategory, setSuperCategory] = useState<SuperCategory>('all');
  const [showWishlistOnly, setShowWishlistOnly] = useState(false);

  const [wishlistIds, setWishlistIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(WISHLIST_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as string[]) : [];
    } catch {
      return [];
    }
  });

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as CartItem[]) : [];
    } catch {
      return [];
    }
  });

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [modalState, setModalState] = useState<{
    item: CollectionItem | null;
    variantIdx: number;
  }>({ item: null, variantIdx: 0 });
  const [flyerItem, setFlyerItem] = useState<CollectionItem | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [showIntro, setShowIntro] = useState(true);
  const [navLogoVisible, setNavLogoVisible] = useState(false);

  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const navLogoTargetRef = useRef<HTMLAnchorElement | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // ignore storage quota errors
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlistIds));
    } catch {
      // ignore storage quota errors
    }
  }, [wishlistIds]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 2800);
  };

  const handleToggleWishlist = (id: string) => {
    setWishlistIds((prev) => {
      const exists = prev.includes(id);
      const next = exists ? prev.filter((item) => item !== id) : [...prev, id];
      showToast(exists ? 'Removed from Saved items' : 'Saved to your shortlist');
      return next;
    });
  };

  const addEntryToCart = ({
    item,
    variantIdx,
    quantity,
    customNote,
  }: {
    item: CollectionItem;
    variantIdx: number;
    quantity: number;
    customNote: string;
  }) => {
    const variant = item.variants[variantIdx] ?? item.variants[0];
    const unitPrice = item.startingPrice + (variant.priceOffset ?? 0);
    const cartId = `${item.id}::${variant.id}`;

    setCart((prev) => {
      const existing = prev.find((entry) => entry.cartId === cartId);
      if (existing) {
        return prev.map((entry) =>
          entry.cartId === cartId
            ? {
                ...entry,
                quantity: entry.quantity + quantity,
                customNote: customNote || entry.customNote,
              }
            : entry
        );
      }
      return [
        ...prev,
        {
          cartId,
          collectionId: item.id,
          title: item.title,
          variantName: variant.name,
          image: variant.image,
          unitPrice,
          priceUnit: item.priceUnit,
          quantity,
          customNote,
        },
      ];
    });
    showToast(`Added ${item.title} to Order Bag`);
  };

  const handleQuickAdd = (item: CollectionItem, variantIdx: number) => {
    addEntryToCart({
      item,
      variantIdx,
      quantity: item.minOrderQty ?? 1,
      customNote: '',
    });
  };

  const handleAddSuiteToCart = (items: CollectionItem[], paletteNote: string) => {
    items.forEach((col) => {
      addEntryToCart({
        item: col,
        variantIdx: 0,
        quantity: col.minOrderQty ?? 1,
        customNote: paletteNote,
      });
    });
    setIsCartOpen(true);
  };

  const handleFocusSearch = () => {
    document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
    setTimeout(() => {
      searchInputRef.current?.focus();
    }, 350);
  };

  const handleToggleWishlistView = () => {
    setShowWishlistOnly((prev) => !prev);
    document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col">
      <ScrollProgressBar />

      {showIntro && (
        <LogoIntro
          targetRef={navLogoTargetRef}
          onSettlingStart={() => setNavLogoVisible(true)}
          onComplete={() => {
            setNavLogoVisible(true);
            setShowIntro(false);
          }}
        />
      )}

      <Navbar
        cartCount={cart.length}
        wishlistCount={wishlistIds.length}
        onOpenCart={() => setIsCartOpen(true)}
        onToggleWishlistView={handleToggleWishlistView}
        showWishlistOnly={showWishlistOnly}
        onFocusSearch={handleFocusSearch}
        logoTargetRef={navLogoTargetRef}
        logoVisible={navLogoVisible}
      />

      <main className="flex-1">
        <HeroSection
          onSelectSuperCategory={(cat) => {
            setShowWishlistOnly(false);
            setSuperCategory(cat);
          }}
        />

        <CraftMarquee />

        <CatalogSection
          superCategory={superCategory}
          onSuperCategoryChange={setSuperCategory}
          wishlistIds={wishlistIds}
          onToggleWishlist={handleToggleWishlist}
          showWishlistOnly={showWishlistOnly}
          onToggleWishlistOnly={() => setShowWishlistOnly((v) => !v)}
          onOpenProduct={(item, idx = 0) => setModalState({ item, variantIdx: idx })}
          onQuickAdd={handleQuickAdd}
          onOpenFlyer={(item) => setFlyerItem(item)}
          searchInputRef={searchInputRef}
        />

        <CeremonyPlanner onAddSuiteToCart={handleAddSuiteToCart} />

        <CustomStudioSection />

        <FlyersSection onOpenFlyer={(item) => setFlyerItem(item)} />

        <InfoSections />
      </main>

      <BackToTopButton />

      {/* Floating WhatsApp Quick Button */}
      <a
        href={`${BRAND.whatsappBase}?text=${encodeURIComponent(
          'Hello Aviketh Collections! I am browsing your website and have an inquiry.'
        )}`}
        target="_blank"
        rel="noreferrer"
        className="fixed bottom-5 right-5 z-30 inline-flex items-center gap-2 px-4 py-3 rounded-full bg-emerald-700 hover:bg-emerald-800 text-white shadow-xl text-sm font-semibold transition-transform hover:scale-105"
        aria-label="Chat on WhatsApp"
      >
        <MessageCircle className="w-5 h-5" />
        <span className="hidden sm:inline">WhatsApp {BRAND.phoneRaw}</span>
      </a>

      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#3D0710] text-[#FDF8F0] text-xs sm:text-sm font-semibold shadow-2xl border border-[#C89B3C]/45">
          <CheckCircle2 className="w-4 h-4 text-[#F5DC8E]" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Modals & Drawers */}
      <ProductModal
        item={modalState.item}
        initialVariantIdx={modalState.variantIdx}
        onClose={() => setModalState({ item: null, variantIdx: 0 })}
        onAddToCart={addEntryToCart}
        onOpenFlyer={(item) => setFlyerItem(item)}
      />

      <FlyerLightbox item={flyerItem} onClose={() => setFlyerItem(null)} />

      <CartDrawer
        open={isCartOpen}
        items={cart}
        onClose={() => setIsCartOpen(false)}
        onUpdateQty={(cartId, quantity) =>
          setCart((prev) => prev.map((it) => (it.cartId === cartId ? { ...it, quantity } : it)))
        }
        onUpdateNote={(cartId, customNote) =>
          setCart((prev) => prev.map((it) => (it.cartId === cartId ? { ...it, customNote } : it)))
        }
        onRemoveItem={(cartId) => setCart((prev) => prev.filter((it) => it.cartId !== cartId))}
        onClearCart={() => setCart([])}
      />
    </div>
  );
}

export default App;
