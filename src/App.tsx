import { useEffect, useRef, useState } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import { Footer } from './components/Footer';
import { LogoIntro } from './components/LogoIntro';
import { Navbar } from './components/Navbar';
import { BackToTopButton, ScrollProgressBar } from './components/ScrollEffects';
import { StoreProvider, useStore } from './context/StoreContext';
import { CartPage } from './pages/CartPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { CollectionDetailPage } from './pages/CollectionDetailPage';
import { CollectionsPage } from './pages/CollectionsPage';
import { HomePage } from './pages/HomePage';
import { AboutPage, ContactPage, FaqsPage, PolicyPage } from './pages/InfoPages';
import { OrderSuccessPage } from './pages/OrderSuccessPage';
import { OrderTrackingPage } from './pages/OrderTrackingPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { ProductsPage } from './pages/ProductsPage';

function ScrollToTopOnNavigate() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [pathname]);
  return null;
}

function AppShell() {
  const { toast } = useStore();
  const [showIntro, setShowIntro] = useState(() => {
    try {
      return !sessionStorage.getItem('aviketh_intro_seen');
    } catch {
      return false;
    }
  });
  const [navLogoVisible, setNavLogoVisible] = useState(!showIntro);
  const navLogoTargetRef = useRef<HTMLAnchorElement | null>(null);

  const handleIntroComplete = () => {
    try {
      sessionStorage.setItem('aviketh_intro_seen', '1');
    } catch {
      // ignore
    }
    setNavLogoVisible(true);
    setShowIntro(false);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FBF5EA]">
      <ScrollProgressBar />
      <ScrollToTopOnNavigate />

      {showIntro && (
        <LogoIntro
          targetRef={navLogoTargetRef}
          onSettlingStart={() => setNavLogoVisible(true)}
          onComplete={handleIntroComplete}
        />
      )}

      <Navbar logoTargetRef={navLogoTargetRef} logoVisible={navLogoVisible} />

      <main className="flex-1">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/collections" element={<CollectionsPage />} />
          <Route path="/collections/:slug" element={<CollectionDetailPage />} />
          <Route path="/products" element={<ProductsPage />} />
          <Route path="/products/:slug" element={<ProductDetailPage />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/order-success/:id" element={<OrderSuccessPage />} />
          <Route path="/order-tracking" element={<OrderTrackingPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/faqs" element={<FaqsPage />} />
          <Route path="/privacy-policy" element={<PolicyPage kind="privacy" />} />
          <Route path="/terms-and-conditions" element={<PolicyPage kind="terms" />} />
          <Route path="/shipping-policy" element={<PolicyPage kind="shipping" />} />
          <Route path="/cancellation-refund-policy" element={<PolicyPage kind="refunds" />} />
          <Route path="*" element={<HomePage />} />
        </Routes>
      </main>

      <Footer />

      <BackToTopButton />

      {toast && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#302116] text-[#FBF5EA] text-xs sm:text-sm font-semibold shadow-2xl border border-[#C6A15A]/55">
          <CheckCircle2 className="w-4 h-4 text-[#C6A15A]" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}

export function App() {
  return (
    <BrowserRouter>
      <StoreProvider>
        <AppShell />
      </StoreProvider>
    </BrowserRouter>
  );
}

export default App;
