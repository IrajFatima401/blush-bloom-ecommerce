import React, { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { useToast } from '../context/ToastContext';

export function Footer() {
  const { actions } = useStore();
  const { showToast } = useToast();
  const [email, setEmail] = useState('');
  const [isSubscribing, setIsSubscribing] = useState(false);

  const handleSubscribe = async (e) => {
    e.preventDefault();
    setIsSubscribing(true);
    try {
      const res = await actions.subscribeNewsletter(email.trim());
      setEmail('');
      showToast(res.message || 'Subscribed to Bloom Club!');
    } catch (err) {
      showToast(err.message);
    } finally {
      setIsSubscribing(false);
    }
  };

  const jumpToCategory = (catId) => {
    actions.setCategory(catId);
    document.getElementById('collection')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <footer className="atelier-footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-col">
            <div className="brand-mark" style={{ marginBottom: 14 }}>
              <span className="brand-eyebrow">Maison Botanique</span>
              <span className="brand-title">Blush &amp; Bloom</span>
            </div>
            <p style={{ fontSize: '0.86rem', color: 'var(--ink-secondary)', maxWidth: 310 }}>
              Full-stack NestJS + TypeORM + PostgreSQL + React Botanical Atelier.
              All catalog, cart, order, review, and newsletter actions persist in PostgreSQL.
            </p>
          </div>

          <div className="footer-col">
            <h4>Departments</h4>
            <ul>
              <li>
                <button type="button" onClick={() => jumpToCategory('beauty')}>
                  Botanical Skin
                </button>
              </li>
              <li>
                <button type="button" onClick={() => jumpToCategory('home-decor')}>
                  Home Sanctuary
                </button>
              </li>
              <li>
                <button type="button" onClick={() => jumpToCategory('accessories')}>
                  Silk &amp; Pearl
                </button>
              </li>
              <li>
                <button type="button" onClick={() => jumpToCategory('gift-sets')}>
                  Signature Coffrets
                </button>
              </li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>Full-Stack Stack</h4>
            <ul>
              <li>React 18 + Vite Frontend</li>
              <li>NestJS 10 REST Pipeline</li>
              <li>TypeORM Repositories &amp; ACID Tx</li>
              <li>PostgreSQL Relational DB</li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>Private Atelier Dispatch</h4>
            <p style={{ fontSize: '0.84rem', color: 'var(--ink-secondary)' }}>
              Submits to <code>POST /api/newsletter/subscribe</code> with DTO
              validation &amp; unique PostgreSQL persistence.
            </p>
            <form className="newsletter-inline" onSubmit={handleSubscribe} noValidate>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="collector@atelier.pk"
                aria-label="Email for newsletter"
              />
              <button
                type="submit"
                disabled={isSubscribing}
                className="icon-btn"
                style={{
                  background: 'var(--ink-primary)',
                  color: 'var(--ink-inverse)',
                  flexShrink: 0,
                }}
                aria-label="Subscribe"
              >
                <ArrowRight size={16} />
              </button>
            </form>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© 2026 Maison Blush &amp; Bloom • Lab 12 Full-Stack Submission</span>
          <span className="mono">
            React ↔ NestJS ↔ TypeORM ↔ PostgreSQL
          </span>
        </div>
      </div>
    </footer>
  );
}
