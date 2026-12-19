import React, { useState, useEffect } from 'react';
import {
  ArrowUpRight,
  Sparkles,
  Leaf,
  ShieldCheck,
  PackageCheck,
  Clock,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ProductArtwork } from './ProductArtwork';

export function HeroEditorial({ onQuickView }) {
  const { state, formatPrice, actions } = useStore();
  const spotlightItems = state.products.slice(0, 4);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  // Auto-cycle hero spotlight object using useEffect timer cleanup
  useEffect(() => {
    if (isPaused || spotlightItems.length <= 1) return undefined;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % spotlightItems.length);
    }, 4200);
    return () => window.clearInterval(timer);
  }, [isPaused, spotlightItems.length]);

  const currentItem = spotlightItems[activeIndex] || state.products[0];

  return (
    <>
      <section id="top" className="hero-editorial">
        <div className="container hero-grid">
          <div>
            <div className="eyebrow-tag">
              <Sparkles size={13} />
              <span>Autumn / Winter Botanical Edition</span>
            </div>

            <h1 className="hero-headline">
              Quiet luxury objects crafted for daily <em>ritual</em> &amp; calm.
            </h1>

            <p className="hero-lead">
              Small-batch botanical skin elixirs, hand-poured apothecary soy
              candles, and tactile ceramic vessels — composed in warm mineral
              palettes and delivered across Pakistan.
            </p>

            <div className="hero-cta-row">
              <a href="#collection" className="btn-primary">
                <span>Explore the Collection</span>
                <ArrowUpRight size={17} />
              </a>
              <button
                type="button"
                className="btn-outline"
                onClick={() => {
                  actions.setCategory('gift-sets');
                  document
                    .getElementById('collection')
                    ?.scrollIntoView({ behavior: 'smooth' });
                }}
              >
                View Signature Coffrets
              </button>
            </div>

            <div className="hero-metrics">
              <div>
                <div className="metric-value">14.2k</div>
                <div className="metric-label">Atelier Collectors</div>
              </div>
              <div>
                <div className="metric-value">100%</div>
                <div className="metric-label">Cold-Pressed Botanicals</div>
              </div>
              <div>
                <div className="metric-value">4.9 ★</div>
                <div className="metric-label">Verified Satisfaction</div>
              </div>
            </div>
          </div>

          {currentItem && (
            <div
              className="hero-showcase"
              onMouseEnter={() => setIsPaused(true)}
              onMouseLeave={() => setIsPaused(false)}
            >
              <div className="showcase-frame">
                <div className="showcase-top mono">
                  <span>Atelier Spotlight 0{activeIndex + 1}</span>
                  <span>{currentItem.sku}</span>
                </div>

                <div
                  className="showcase-art-wrap"
                  onClick={() => onQuickView(currentItem)}
                  style={{ cursor: 'pointer' }}
                >
                  <ProductArtwork
                    type={currentItem.artwork}
                    tone={currentItem.tone}
                  />
                </div>

                <div className="showcase-caption">
                  <div>
                    <h3>{currentItem.name}</h3>
                    <p className="showcase-notes">{currentItem.notes}</p>
                  </div>
                  <button
                    type="button"
                    className="btn-outline mono"
                    style={{ padding: '9px 16px', fontSize: '0.8rem' }}
                    onClick={() => onQuickView(currentItem)}
                  >
                    {formatPrice(currentItem.price)} • Inspect
                  </button>
                </div>

                <div className="showcase-switcher" role="tablist">
                  {spotlightItems.map((item, idx) => (
                    <button
                      key={item.id}
                      type="button"
                      aria-label={`Spotlight ${item.name}`}
                      className={`dot-tab ${idx === activeIndex ? 'active' : ''}`}
                      onClick={() => setActiveIndex(idx)}
                    />
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      <div className="pillars-strip">
        <div className="container pillars-grid">
          <div className="pillar-item">
            <div className="pillar-icon">
              <Leaf size={17} />
            </div>
            <div>
              <div className="pillar-title">Pure Plant Formulations</div>
              <div className="pillar-sub">Paraben &amp; cruelty-free extracts</div>
            </div>
          </div>
          <div className="pillar-item">
            <div className="pillar-icon">
              <PackageCheck size={17} />
            </div>
            <div>
              <div className="pillar-title">Linen Keepsake Packaging</div>
              <div className="pillar-sub">Complimentary gift wrapping</div>
            </div>
          </div>
          <div className="pillar-item">
            <div className="pillar-icon">
              <Clock size={17} />
            </div>
            <div>
              <div className="pillar-title">48-Hour Express Dispatch</div>
              <div className="pillar-sub">Insured nationwide courier</div>
            </div>
          </div>
          <div className="pillar-item">
            <div className="pillar-icon">
              <ShieldCheck size={17} />
            </div>
            <div>
              <div className="pillar-title">7-Day Atelier Guarantee</div>
              <div className="pillar-sub">Effortless exchange &amp; care</div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
