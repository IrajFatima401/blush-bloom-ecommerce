import React, { useState, useRef, useCallback } from 'react';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './context/ToastContext';
import { StoreProvider } from './context/StoreContext';
import { useKeyboardShortcut } from './hooks/useKeyboardShortcut';
import { Navbar } from './components/Navbar';
import { HeroEditorial } from './components/HeroEditorial';
import { CatalogSection } from './components/CatalogSection';
import { RitualBanner } from './components/RitualBanner';
import { ReviewsSection } from './components/ReviewsSection';
import { QuickViewModal } from './components/QuickViewModal';
import { BagDrawer } from './components/BagDrawer';
import { WishlistDrawer } from './components/WishlistDrawer';
import { OrdersAdminDrawer } from './components/OrdersAdminDrawer';
import { StateInspector } from './components/StateInspector';
import { Footer } from './components/Footer';
import { ToastStack } from './components/ToastStack';

function AtelierShell() {
  const [isBagOpen, setIsBagOpen] = useState(false);
  const [isWishlistOpen, setIsWishlistOpen] = useState(false);
  const [studioOpen, setStudioOpen] = useState(false);
  const [studioTab, setStudioTab] = useState('orders');
  const [highlightOrderId, setHighlightOrderId] = useState(null);
  const [quickViewProduct, setQuickViewProduct] = useState(null);
  const searchInputRef = useRef(null);

  const handleEscape = useCallback(() => {
    setQuickViewProduct(null);
    setIsBagOpen(false);
    setIsWishlistOpen(false);
    setStudioOpen(false);
  }, []);

  const handleCommandK = useCallback(() => {
    searchInputRef.current?.focus();
  }, []);

  useKeyboardShortcut({
    onEscape: handleEscape,
    onCommandK: handleCommandK,
  });

  const openStudio = (tab = 'orders', orderId = null) => {
    setStudioTab(tab);
    setHighlightOrderId(orderId);
    setStudioOpen(true);
  };

  return (
    <>
      <Navbar
        searchInputRef={searchInputRef}
        onOpenBag={() => setIsBagOpen(true)}
        onOpenWishlist={() => setIsWishlistOpen(true)}
        onOpenStudio={(tab) => openStudio(tab)}
      />

      <main>
        <HeroEditorial onQuickView={setQuickViewProduct} />
        <CatalogSection onQuickView={setQuickViewProduct} />
        <RitualBanner onQuickView={setQuickViewProduct} />
        <ReviewsSection />
      </main>

      <Footer />

      <QuickViewModal
        product={quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
      />

      <BagDrawer
        isOpen={isBagOpen}
        onClose={() => setIsBagOpen(false)}
        onOrderCreated={(orderId) => openStudio('orders', orderId)}
      />

      <WishlistDrawer
        isOpen={isWishlistOpen}
        onClose={() => setIsWishlistOpen(false)}
        onOpenBag={() => setIsBagOpen(true)}
      />

      <OrdersAdminDrawer
        isOpen={studioOpen}
        initialTab={studioTab}
        highlightOrderId={highlightOrderId}
        onClose={() => setStudioOpen(false)}
      />

      <StateInspector />
      <ToastStack />
    </>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <StoreProvider>
          <AtelierShell />
        </StoreProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}
