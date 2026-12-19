import React, { useState } from 'react';
import { Heart, Eye, Plus, Star } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { useToast } from '../context/ToastContext';
import { ProductArtwork } from './ProductArtwork';

export function ProductCard({ product, onQuickView }) {
  const { state, formatPrice, actions } = useStore();
  const { showToast } = useToast();

  const editions = product.editions || ['Standard Edition'];
  const [selectedEdition, setSelectedEdition] = useState(editions[0]);
  const [isAdding, setIsAdding] = useState(false);

  const isWishlisted = state.wishlist.includes(product.id);

  const extraMatch = selectedEdition.match(/\+Rs\.\s*(\d+)/i);
  const extraPrice = extraMatch ? Number(extraMatch[1]) : 0;
  const effectivePrice = product.price + extraPrice;

  const handleAdd = async () => {
    setIsAdding(true);
    try {
      await actions.addToCart(product, selectedEdition, 1);
      showToast(`Saved "${product.name}" (${selectedEdition}) to PostgreSQL bag`);
    } catch (err) {
      showToast(err.message);
    } finally {
      setIsAdding(false);
    }
  };

  const handleWishlist = () => {
    actions.toggleWishlist(product.id);
    showToast(
      isWishlisted
        ? `Removed "${product.name}" from saved items`
        : `Saved "${product.name}" to wishlist`,
    );
  };

  return (
    <article className="product-card">
      <div className="card-media">
        {product.badge && <span className="card-badge">{product.badge}</span>}

        <div className="card-floating-actions">
          <button
            type="button"
            className={`mini-action-btn ${isWishlisted ? 'wishlisted' : ''}`}
            onClick={handleWishlist}
            aria-label="Toggle wishlist"
            title={isWishlisted ? 'Remove from Wishlist' : 'Save to Wishlist'}
          >
            <Heart size={15} fill={isWishlisted ? 'currentColor' : 'none'} />
          </button>
          <button
            type="button"
            className="mini-action-btn"
            onClick={() => onQuickView(product)}
            aria-label="Quick inspect object"
            title="Quick Inspect"
          >
            <Eye size={15} />
          </button>
        </div>

        <div onClick={() => onQuickView(product)} style={{ cursor: 'pointer' }}>
          <ProductArtwork type={product.artwork} tone={product.tone} />
        </div>
      </div>

      <div className="card-body">
        <div className="card-meta-row">
          <span>{product.category}</span>
          <span className="rating-pill">
            <Star size={12} fill="currentColor" />
            {product.rating.toFixed(1)} ({product.reviewCount})
          </span>
        </div>

        <h3 className="card-title" onClick={() => onQuickView(product)}>
          {product.name}
        </h3>

        {product.notes && <p className="card-notes">{product.notes}</p>}

        <p className="card-desc">{product.description}</p>

        {editions.length > 1 && (
          <div className="edition-pills">
            {editions.map((ed) => (
              <button
                key={ed}
                type="button"
                className={`edition-chip ${selectedEdition === ed ? 'selected' : ''}`}
                onClick={() => setSelectedEdition(ed)}
              >
                {ed.replace(/\s*\(\+Rs\..*\)/i, '')}
              </button>
            ))}
          </div>
        )}

        <div className="card-footer">
          <div className="price-block mono">
            <span className="price-current">{formatPrice(effectivePrice)}</span>
            {product.oldPrice && extraPrice === 0 && (
              <span className="price-old">{formatPrice(product.oldPrice)}</span>
            )}
          </div>

          <button
            type="button"
            className="add-bag-btn"
            onClick={handleAdd}
            disabled={isAdding}
          >
            <Plus size={14} />
            <span>{isAdding ? 'Saving...' : 'Add to Bag'}</span>
          </button>
        </div>
      </div>
    </article>
  );
}
