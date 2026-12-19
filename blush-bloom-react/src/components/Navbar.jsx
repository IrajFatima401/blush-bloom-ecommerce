import React from 'react';
import {
  Search,
  ShoppingBag,
  Heart,
  Sun,
  Moon,
  X,
  Package,
  Shield,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';

export function Navbar({
  searchInputRef,
  onOpenBag,
  onOpenWishlist,
  onOpenStudio,
}) {
  const { state, cartSummary, actions } = useStore();
  const { isDark, toggleTheme } = useTheme();
  const { showToast } = useToast();

  const handleQuickApplyPromo = async (code) => {
    try {
      await actions.applyPromo(code);
      showToast(`Privilege code ${code} synced to PostgreSQL cart`);
    } catch (err) {
      showToast(err.message);
    }
  };

  const handleCurrencyToggle = () => {
    const next = state.currency === 'PKR' ? 'USD' : 'PKR';
    actions.setCurrency(next);
    showToast(`Display currency switched to ${next}`);
  };

  const isConnected = state.connectionStatus === 'connected';
  const isError = state.connectionStatus === 'error';

  return (
    <>
      <div className="announcement-bar">
        <div className="container announcement-inner">
          <div className="announcement-promo">
            <span>Complimentary courier above Rs. 3,000</span>
            <span>•</span>
            <span>
              Tap to apply:{' '}
              <button
                type="button"
                className="code-chip mono"
                onClick={() => handleQuickApplyPromo('BLOOM10')}
              >
                BLOOM10
              </button>{' '}
              <button
                type="button"
                className="code-chip mono"
                onClick={() => handleQuickApplyPromo('ATELIER15')}
              >
                ATELIER15
              </button>
            </span>
          </div>
          <div className="sync-indicator mono">
            <span
              className={`sync-dot ${isConnected ? 'connected' : isError ? 'error' : ''}`}
            />
            {isConnected
              ? 'NestJS + PostgreSQL Connected'
              : isError
                ? 'Backend Offline (Check :3000)'
                : 'Connecting to NestJS API...'}
          </div>
        </div>
      </div>

      <header className="atelier-header">
        <div className="container navbar-inner">
          <a href="#top" className="brand-mark">
            <span className="brand-eyebrow">Maison Botanique</span>
            <span className="brand-title">Blush &amp; Bloom</span>
          </a>

          <nav className="nav-links" aria-label="Primary">
            <a href="#collection">Collection</a>
            <a href="#ritual">Signature Coffret</a>
            <a href="#journal">Collector Notes</a>
          </nav>

          <div className="nav-controls">
            <div className="search-box">
              <Search size={15} strokeWidth={1.8} />
              <input
                ref={searchInputRef}
                type="text"
                value={state.searchQuery}
                onChange={(e) => actions.setSearch(e.target.value)}
                placeholder="Search PostgreSQL catalog..."
                aria-label="Search atelier objects"
              />
              {state.searchQuery ? (
                <button
                  type="button"
                  onClick={() => actions.setSearch('')}
                  aria-label="Clear search"
                >
                  <X size={14} />
                </button>
              ) : (
                <span className="kbd-hint mono">Ctrl K</span>
              )}
            </div>

            <button
              type="button"
              className="currency-pill mono"
              onClick={handleCurrencyToggle}
              title="Toggle display currency"
            >
              {state.currency}
            </button>

            <button
              type="button"
              className="icon-btn"
              onClick={() => onOpenStudio('orders')}
              aria-label="Track orders"
              title="Order Tracker"
            >
              <Package size={17} />
              {state.recentOrders.length > 0 && (
                <span className="count-dot">{state.recentOrders.length}</span>
              )}
            </button>

            <button
              type="button"
              className="icon-btn"
              onClick={() => onOpenStudio('admin')}
              aria-label="Open Admin Studio"
              title="Admin Studio (x-role: admin)"
            >
              <Shield size={17} />
            </button>

            <button
              type="button"
              className="icon-btn"
              onClick={toggleTheme}
              aria-label="Toggle editorial color theme"
              title={isDark ? 'Switch to Alabaster Light' : 'Switch to Obsidian Dark'}
            >
              {isDark ? <Sun size={17} /> : <Moon size={17} />}
            </button>

            <button
              type="button"
              className="icon-btn"
              onClick={onOpenWishlist}
              aria-label="Open saved wishlist"
              title="Saved Wishlist"
            >
              <Heart size={17} />
              {state.wishlist.length > 0 && (
                <span className="count-dot">{state.wishlist.length}</span>
              )}
            </button>

            <button type="button" className="bag-btn" onClick={onOpenBag}>
              <ShoppingBag size={16} />
              <span>Bag</span>
              <span className="mono">({cartSummary.itemCount})</span>
            </button>
          </div>
        </div>
      </header>
    </>
  );
}
