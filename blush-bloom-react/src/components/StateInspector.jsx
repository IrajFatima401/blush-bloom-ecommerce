import React, { useState } from 'react';
import { Cpu, X, Activity, Globe } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { useTheme } from '../context/ThemeContext';

export function StateInspector() {
  const [isOpen, setIsOpen] = useState(false);
  const [tab, setTab] = useState('api'); // 'api' | 'state'
  const { state, debouncedSearch, cartSummary, formatPrice } = useStore();
  const { theme } = useTheme();

  return (
    <>
      <button
        type="button"
        className="inspector-fab mono"
        onClick={() => setIsOpen((v) => !v)}
        aria-expanded={isOpen}
      >
        <Cpu size={15} />
        <span>Live API &amp; State</span>
        <span
          style={{
            padding: '1px 7px',
            borderRadius: 99,
            background:
              state.connectionStatus === 'connected'
                ? 'var(--sage-primary)'
                : 'var(--accent-primary)',
            color: '#fff',
            fontSize: '0.68rem',
          }}
        >
          {state.apiTraffic.length}
        </span>
      </button>

      {isOpen && (
        <div
          className="inspector-panel"
          role="region"
          aria-label="Full-Stack API & State Inspector"
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: 10,
            }}
          >
            <div>
              <div
                className="mono"
                style={{
                  fontSize: '0.7rem',
                  textTransform: 'uppercase',
                  color: 'var(--accent-primary)',
                  fontWeight: 600,
                }}
              >
                Lab 12 Full-Stack Telemetry
              </div>
              <h3 style={{ fontSize: '1.35rem' }}>
                React ↔ NestJS ↔ PostgreSQL
              </h3>
            </div>
            <button
              type="button"
              className="icon-btn"
              style={{ width: 32, height: 32 }}
              onClick={() => setIsOpen(false)}
              aria-label="Close state inspector"
            >
              <X size={14} />
            </button>
          </div>

          <div className="studio-tabs" style={{ padding: 0, border: 'none', marginBottom: 12 }}>
            <button
              type="button"
              className={`studio-tab ${tab === 'api' ? 'active' : ''}`}
              onClick={() => setTab('api')}
            >
              <Globe size={13} />
              <span>HTTP API Calls ({state.apiTraffic.length})</span>
            </button>
            <button
              type="button"
              className={`studio-tab ${tab === 'state' ? 'active' : ''}`}
              onClick={() => setTab('state')}
            >
              <Activity size={13} />
              <span>React Store</span>
            </button>
          </div>

          {tab === 'api' ? (
            <div className="action-log-list mono" style={{ maxHeight: 280 }}>
              {state.apiTraffic.length === 0 ? (
                <div className="log-row">Waiting for API requests...</div>
              ) : (
                state.apiTraffic.map((req) => (
                  <div key={req.id} className="log-row">
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        color: req.ok
                          ? 'var(--sage-primary)'
                          : 'var(--accent-primary)',
                        fontWeight: 600,
                      }}
                    >
                      <span>
                        {req.method} {req.path}
                      </span>
                      <span>
                        {req.status} ({req.duration})
                      </span>
                    </div>
                    <span style={{ color: 'var(--ink-muted)' }}>
                      req-id: {req.requestId || 'n/a'} • {req.message}
                    </span>
                  </div>
                ))
              )}
            </div>
          ) : (
            <>
              <div className="inspector-grid mono">
                <div className="state-kv">
                  <span>Backend</span>
                  <strong>{state.connectionStatus}</strong>
                </div>
                <div className="state-kv">
                  <span>Theme / Currency</span>
                  <strong>
                    {theme} / {state.currency}
                  </strong>
                </div>
                <div className="state-kv">
                  <span>Category</span>
                  <strong>{state.activeCategory}</strong>
                </div>
                <div className="state-kv">
                  <span>Debounced Query</span>
                  <strong>{debouncedSearch || '""'}</strong>
                </div>
                <div className="state-kv">
                  <span>PG Bag / Wishlist</span>
                  <strong>
                    {cartSummary.itemCount} / {state.wishlist.length}
                  </strong>
                </div>
                <div className="state-kv">
                  <span>Bag Total</span>
                  <strong>{formatPrice(cartSummary.total)}</strong>
                </div>
              </div>

              <div className="action-log-list mono">
                {state.actionLog.map((entry) => (
                  <div key={entry.id} className="log-row">
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        color: 'var(--accent-primary)',
                        fontWeight: 600,
                      }}
                    >
                      <span>{entry.type}</span>
                      <span style={{ color: 'var(--ink-muted)', fontWeight: 400 }}>
                        {entry.time}
                      </span>
                    </div>
                    <span style={{ color: 'var(--ink-secondary)' }}>
                      {entry.summary}
                    </span>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      )}
    </>
  );
}
