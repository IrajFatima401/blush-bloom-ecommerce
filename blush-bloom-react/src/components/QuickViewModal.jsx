import React, { useState, useEffect } from 'react';
import { X, Heart, ShoppingBag, Star, Minus, Plus } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { useToast } from '../context/ToastContext';
import { ProductArtwork } from './ProductArtwork';

export function QuickViewModal({ product, onClose }) {
  const { state, formatPrice, actions } = useStore();
  const { showToast } = useToast();

  const editions = product?.editions || ['Standard Edition'];
  const [selectedEdition, setSelectedEdition] = useState(editions[0]);
  const [quantity, setQuantity] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (product) {
      setSelectedEdition(product.editions?.[0] || 'Standard Edition');
      setQuantity(1);
    }
  }, [product]);

  if (!product) return null;

  const isWishlisted = state.wishlist.includes(product.id);
  const extraMatch = selectedEdition.match(/\+Rs\.\s*(\d+)/i);
  const extraPrice = extraMatch ? Number(extraMatch[1]) : 0;
  const unitPrice = product.price + extraPrice;

  const handleAddToBag = async () => {
    setIsSubmitting(true);
    try {
      await actions.addToCart(product, selectedEdition, quantity);
      showToast(`Saved ${quantity}x "${product.name}" to PostgreSQL bag`);
      onClose();
    } catch (err) {
      showToast(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="modal-overlay"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-label={product.name}
    >
      <div className="quickview-modal">
        <div className="quickview-visual">
          <ProductArtwork type={product.artwork} tone={product.tone} />
        </div>

        <div className="quickview-content">
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <span className="mono" style={{ fontSize: '0.74rem', color: 'var(--ink-muted)' }}>
              {product.sku} • {product.category}
            </span>
            <button
              type="button"
              className="icon-btn"
              onClick={onClose}
              aria-label="Close modal"
            >
              <X size={16} />
            </button>
          </div>

          <h2 style={{ fontSize: '2rem', lineHeight: 1.12 }}>{product.name}</h2>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 14,
              fontSize: '0.84rem',
              flexWrap: 'wrap',
            }}
          >
            <span className="rating-pill">
              <Star size={14} fill="currentColor" />
              {product.rating.toFixed(1)} ({product.reviewCount} reviews)
            </span>
            {product.notes && (
              <span style={{ color: 'var(--sage-primary)', fontWeight: 500 }}>
                {product.notes}
              </span>
            )}
          </div>

          <p style={{ fontSize: '0.9rem', color: 'var(--ink-secondary)' }}>
            {product.description}
          </p>

          <div>
            <div
              style={{
                fontSize: '0.73rem',
                textTransform: 'uppercase',
                letterSpacing: '0.1em',
                color: 'var(--ink-muted)',
                marginBottom: 8,
              }}
            >
              Select Edition
            </div>
            <div className="edition-pills" style={{ marginBottom: 4 }}>
              {editions.map((ed) => (
                <button
                  key={ed}
                  type="button"
                  className={`edition-chip ${selectedEdition === ed ? 'selected' : ''}`}
                  onClick={() => setSelectedEdition(ed)}
                >
                  {ed}
                </button>
              ))}
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              paddingTop: 10,
              borderTop: '1px solid var(--border-hairline)',
              marginTop: 'auto',
            }}
          >
            <div>
              <div style={{ fontSize: '0.72rem', color: 'var(--ink-muted)' }}>
                Total Valuation
              </div>
              <div className="mono" style={{ fontSize: '1.25rem', fontWeight: 700 }}>
                {formatPrice(unitPrice * quantity)}
              </div>
            </div>

            <div className="qty-stepper">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                aria-label="Decrease quantity"
              >
                <Minus size={13} />
              </button>
              <span className="mono">{quantity}</span>
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(10, q + 1))}
                aria-label="Increase quantity"
              >
                <Plus size={13} />
              </button>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 10 }}>
            <button
              type="button"
              className="btn-primary"
              style={{ flex: 1 }}
              onClick={handleAddToBag}
              disabled={isSubmitting}
            >
              <ShoppingBag size={16} />
              <span>{isSubmitting ? 'Saving...' : 'Add to Shopping Bag'}</span>
            </button>
            <button
              type="button"
              className="icon-btn"
              style={{ width: 46, height: 46 }}
              onClick={() => {
                actions.toggleWishlist(product.id);
                showToast(
                  isWishlisted ? 'Removed from wishlist' : 'Saved to wishlist',
                );
              }}
              aria-label="Save to wishlist"
            >
              <Heart
                size={17}
                fill={isWishlisted ? 'var(--accent-primary)' : 'none'}
                color={isWishlisted ? 'var(--accent-primary)' : 'currentColor'}
              />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
