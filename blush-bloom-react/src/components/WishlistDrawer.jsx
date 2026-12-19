import React, { useState } from 'react';
import { X, Heart, ShoppingBag, Trash2 } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { useToast } from '../context/ToastContext';
import { ProductArtwork } from './ProductArtwork';

export function WishlistDrawer({ isOpen, onClose, onOpenBag }) {
  const { wishlistProducts, formatPrice, actions } = useStore();
  const { showToast } = useToast();
  const [movingId, setMovingId] = useState(null);

  if (!isOpen) return null;

  const moveToBag = async (product) => {
    setMovingId(product.id);
    try {
      await actions.addToCart(product, product.editions?.[0], 1);
      actions.toggleWishlist(product.id);
      showToast(`Moved "${product.name}" to PostgreSQL bag`);
    } catch (err) {
      showToast(err.message);
    } finally {
      setMovingId(null);
    }
  };

  return (
    <div
      className="backdrop-overlay"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-label="Saved Wishlist"
    >
      <aside className="slide-drawer">
        <div className="drawer-header">
          <div>
            <h3>Saved Wishlist</h3>
            <span style={{ fontSize: '0.78rem', color: 'var(--ink-muted)' }}>
              {wishlistProducts.length} saved atelier object(s)
            </span>
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label="Close wishlist"
          >
            <X size={16} />
          </button>
        </div>

        <div className="drawer-body">
          {wishlistProducts.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '56px 16px' }}>
              <Heart
                size={36}
                color="var(--ink-muted)"
                style={{ marginBottom: 12 }}
              />
              <h3 style={{ fontSize: '1.5rem', marginBottom: 6 }}>
                No saved objects yet
              </h3>
              <p style={{ fontSize: '0.85rem', color: 'var(--ink-secondary)' }}>
                Tap the heart icon on any object card to curate your personal
                shortlist.
              </p>
            </div>
          ) : (
            wishlistProducts.map((product) => (
              <div key={product.id} className="bag-item">
                <div className="bag-thumb">
                  <ProductArtwork type={product.artwork} tone={product.tone} />
                </div>

                <div>
                  <div className="bag-item-title">{product.name}</div>
                  <div className="bag-item-edition mono">
                    {formatPrice(product.price)}
                  </div>
                  <button
                    type="button"
                    className="edition-chip selected"
                    disabled={movingId === product.id}
                    onClick={() => moveToBag(product)}
                    style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}
                  >
                    <ShoppingBag size={11} />
                    <span>{movingId === product.id ? 'Moving...' : 'Move to Bag'}</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => actions.toggleWishlist(product.id)}
                  style={{ color: 'var(--ink-muted)' }}
                  aria-label="Remove from wishlist"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            ))
          )}
        </div>

        {wishlistProducts.length > 0 && (
          <div className="drawer-footer">
            <button
              type="button"
              className="btn-outline"
              style={{ width: '100%' }}
              onClick={() => {
                onClose();
                onOpenBag();
              }}
            >
              View Shopping Bag
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
