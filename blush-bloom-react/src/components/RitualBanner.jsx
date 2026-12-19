import React from 'react';
import { Gift, ArrowRight } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { useToast } from '../context/ToastContext';
import { ProductArtwork } from './ProductArtwork';

export function RitualBanner({ onQuickView }) {
  const { state, formatPrice, actions } = useStore();
  const { showToast } = useToast();

  const source = state.allProducts.length ? state.allProducts : state.products;
  const coffret =
    source.find((p) => p.id === 8) ||
    source[source.length - 1];

  if (!coffret) return null;

  const handleAddCoffret = async () => {
    try {
      await actions.addToCart(coffret, coffret.editions?.[0], 1);
      showToast(`Added "${coffret.name}" to PostgreSQL bag`);
    } catch (err) {
      showToast(err.message);
    }
  };

  return (
    <section id="ritual" className="atelier-section" style={{ paddingTop: 12 }}>
      <div className="container">
        <div className="ritual-banner">
          <div>
            <div className="eyebrow-tag">
              <Gift size={13} />
              <span>Signature Gifting Coffret • Save 30%</span>
            </div>
            <h2>Le Rituel du Soir — Three Evening Icons in One Linen Box.</h2>
            <p>
              Combines our Lavender Soy Candle, Peony Rosewater Mist,
              and Velvet Scrunchie Set inside an embossed keepsake box.
              Pair with privilege code <strong className="mono">ATELIER15</strong>{' '}
              for an extra 15% collector privilege.
            </p>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn-primary"
                onClick={handleAddCoffret}
              >
                <span>Reserve Coffret — {formatPrice(coffret.price)}</span>
                <ArrowRight size={16} />
              </button>
              <button
                type="button"
                className="btn-outline"
                onClick={() => onQuickView(coffret)}
              >
                Inspect Contents
              </button>
            </div>
          </div>

          <div
            style={{ borderRadius: 22, overflow: 'hidden', cursor: 'pointer' }}
            onClick={() => onQuickView(coffret)}
          >
            <ProductArtwork type="coffret" tone="terracotta" />
          </div>
        </div>
      </div>
    </section>
  );
}
