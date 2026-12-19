import React from 'react';
import { SlidersHorizontal, RotateCcw, X, Loader2, RefreshCw } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ProductCard } from './ProductCard';

export function CatalogSection({ onQuickView }) {
  const {
    state,
    filteredProducts,
    debouncedSearch,
    isSearchDebouncing,
    formatPrice,
    actions,
  } = useStore();

  const hasActiveFilters =
    state.activeCategory !== 'all' ||
    Boolean(state.searchQuery.trim()) ||
    state.maxPrice < 5000;

  const resetFilters = () => {
    actions.setCategory('all');
    actions.setSearch('');
    actions.setMaxPrice(5000);
    actions.setSort('featured');
  };

  return (
    <section id="collection" className="atelier-section">
      <div className="container">
        <div className="section-head">
          <div>
            <div className="section-kicker">PostgreSQL Live Catalog</div>
            <h2 className="section-title">The Botanical Collection</h2>
          </div>
          <p className="section-subtitle">
            Every category filter, search query, sort order, and price ceiling
            executes live SQL queries via NestJS &amp; TypeORM.
          </p>
        </div>

        {/* Category Tabs from GET /api/categories */}
        <div className="category-tabs">
          {state.categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              className={`category-card ${
                state.activeCategory === cat.id ? 'active' : ''
              }`}
              onClick={() => actions.setCategory(cat.id)}
            >
              <span className="cat-name">{cat.name}</span>
              <span className="cat-sub">{cat.subtitle}</span>
            </button>
          ))}
        </div>

        {/* Interactive Filter & Sort Toolbar */}
        <div className="filter-toolbar">
          <div className="toolbar-status">
            <SlidersHorizontal size={15} />
            <span>
              Showing <strong>{filteredProducts.length}</strong> object(s) from
              PostgreSQL
            </span>

            {(isSearchDebouncing || state.isProductsLoading) && (
              <span className="active-filter-chip mono">
                <Loader2 size={12} className="spin" />
                {isSearchDebouncing ? 'Debouncing...' : 'Querying /api/products...'}
              </span>
            )}

            {debouncedSearch && (
              <span className="active-filter-chip">
                Query: &ldquo;{debouncedSearch}&rdquo;
                <button
                  type="button"
                  onClick={() => actions.setSearch('')}
                  aria-label="Clear search chip"
                >
                  <X size={12} />
                </button>
              </span>
            )}

            {hasActiveFilters && (
              <button
                type="button"
                className="active-filter-chip"
                onClick={resetFilters}
              >
                <RotateCcw size={12} />
                <span>Reset Filters</span>
              </button>
            )}
          </div>

          <div className="toolbar-controls">
            <label className="price-range-control">
              <span>Max Price:</span>
              <strong className="mono">{formatPrice(state.maxPrice)}</strong>
              <input
                type="range"
                min="650"
                max="5000"
                step="50"
                value={state.maxPrice}
                onChange={(e) => actions.setMaxPrice(e.target.value)}
              />
            </label>

            <select
              className="sort-select"
              value={state.sortBy}
              onChange={(e) => actions.setSort(e.target.value)}
              aria-label="Sort products"
            >
              <option value="featured">Sort: Atelier Featured</option>
              <option value="price-asc">Price: Ascending</option>
              <option value="price-desc">Price: Descending</option>
              <option value="rating">Highest Collector Rating</option>
            </select>
          </div>
        </div>

        {/* Backend Offline Notice */}
        {state.connectionStatus === 'error' && (
          <div className="empty-catalog" style={{ marginBottom: 24 }}>
            <h3>Backend connection interrupted</h3>
            <p>{state.lastError || 'Start NestJS on port 3000 to load PostgreSQL data.'}</p>
            <button
              type="button"
              className="btn-primary"
              onClick={() => actions.reloadAll()}
            >
              <RefreshCw size={15} />
              <span>Retry Connection</span>
            </button>
          </div>
        )}

        {/* Product Grid, Loading Skeletons, or Empty State */}
        {state.isProductsLoading && filteredProducts.length === 0 ? (
          <div className="catalog-grid">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="product-card skeleton-card" />
            ))}
          </div>
        ) : filteredProducts.length > 0 ? (
          <div className="catalog-grid">
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onQuickView={onQuickView}
              />
            ))}
          </div>
        ) : (
          <div className="empty-catalog">
            <h3>No botanical objects match your current query</h3>
            <p>
              PostgreSQL returned 0 matching rows. Try broadening your search
              or increasing the maximum price ceiling.
            </p>
            <button type="button" className="btn-primary" onClick={resetFilters}>
              Restore Complete Collection
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
