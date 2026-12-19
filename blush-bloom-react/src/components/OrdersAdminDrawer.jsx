import React, { useState, useEffect, useCallback } from 'react';
import {
  X,
  Package,
  Shield,
  Search,
  Plus,
  Trash2,
  RefreshCw,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { useToast } from '../context/ToastContext';
import { api } from '../api/client';

export function OrdersAdminDrawer({
  isOpen,
  initialTab = 'orders',
  highlightOrderId = null,
  onClose,
}) {
  const { state, formatPrice, actions } = useStore();
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState(initialTab);
  const [lookupId, setLookupId] = useState('');
  const [trackedOrder, setTrackedOrder] = useState(null);
  const [isTracking, setIsTracking] = useState(false);

  // Admin Studio state
  const [isAdminAuthorized, setIsAdminAuthorized] = useState(true);
  const [adminOrders, setAdminOrders] = useState([]);
  const [adminSubscribers, setAdminSubscribers] = useState([]);
  const [adminError, setAdminError] = useState('');
  const [isLoadingAdmin, setIsLoadingAdmin] = useState(false);

  // Create Product Admin form
  const [prodName, setProdName] = useState('');
  const [prodDesc, setProdDesc] = useState('');
  const [prodCategory, setProdCategory] = useState('beauty');
  const [prodPrice, setProdPrice] = useState('1650');
  const [prodColor, setProdColor] = useState('pink');
  const [prodBadge, setProdBadge] = useState('Atelier');

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab, isOpen]);

  useEffect(() => {
    if (highlightOrderId) {
      setLookupId(String(highlightOrderId));
      actions
        .trackOrder(highlightOrderId)
        .then((order) => setTrackedOrder(order))
        .catch(() => {});
    }
  }, [highlightOrderId, actions]);

  const loadAdminData = useCallback(async () => {
    setIsLoadingAdmin(true);
    setAdminError('');
    try {
      const [ordersList, subsList] = await Promise.all([
        api.getAllOrders(isAdminAuthorized),
        api.getSubscribers(isAdminAuthorized),
      ]);
      setAdminOrders(ordersList);
      setAdminSubscribers(subsList);
    } catch (err) {
      setAdminError(`${err.statusCode || ''} ${err.error || 'Error'}: ${err.message}`);
      setAdminOrders([]);
      setAdminSubscribers([]);
    } finally {
      setIsLoadingAdmin(false);
    }
  }, [isAdminAuthorized]);

  useEffect(() => {
    if (isOpen && activeTab === 'admin') {
      loadAdminData();
    }
  }, [isOpen, activeTab, loadAdminData]);

  if (!isOpen) return null;

  const handleTrackOrder = async (e) => {
    e.preventDefault();
    const id = Number(lookupId);
    if (!id || id < 1) {
      showToast('Enter a valid positive order ID (e.g. 1)');
      return;
    }
    setIsTracking(true);
    try {
      const order = await actions.trackOrder(id);
      setTrackedOrder(order);
    } catch (err) {
      setTrackedOrder(null);
      showToast(err.message);
    } finally {
      setIsTracking(false);
    }
  };

  const handleCreateProduct = async (e) => {
    e.preventDefault();
    setAdminError('');
    try {
      const created = await actions.createProductAdmin(
        {
          name: prodName.trim(),
          description: prodDesc.trim(),
          categoryId: prodCategory,
          price: Number(prodPrice),
          badge: prodBadge.trim() || undefined,
          emoji: '🌸',
          color: prodColor,
        },
        isAdminAuthorized,
      );
      setProdName('');
      setProdDesc('');
      showToast(`Created "${created.name}" (#${created.id}) in PostgreSQL!`);
    } catch (err) {
      setAdminError(`${err.statusCode || ''} ${err.error || 'Error'}: ${err.message}`);
      showToast(err.message);
    }
  };

  const handleDeleteProduct = async (id, name) => {
    setAdminError('');
    try {
      await actions.deleteProductAdmin(id, isAdminAuthorized);
      showToast(`Removed "${name}" from PostgreSQL`);
    } catch (err) {
      setAdminError(`${err.statusCode || ''} ${err.error || 'Error'}: ${err.message}`);
      showToast(err.message);
    }
  };

  const handleStatusChange = async (orderId, nextStatus) => {
    setAdminError('');
    try {
      await api.updateOrderStatus(orderId, nextStatus, isAdminAuthorized);
      showToast(`Order #${orderId} status updated to "${nextStatus}"`);
      await loadAdminData();
    } catch (err) {
      setAdminError(`${err.statusCode || ''} ${err.error || 'Error'}: ${err.message}`);
      showToast(err.message);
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
      aria-label="Orders and Admin Studio"
    >
      <aside className="slide-drawer" style={{ width: 'min(520px, 100%)' }}>
        <div className="drawer-header">
          <div>
            <h3>Orders &amp; Admin Studio</h3>
            <span style={{ fontSize: '0.78rem', color: 'var(--ink-muted)' }}>
              Live PostgreSQL Order Tracking &amp; Protected Admin CRUD
            </span>
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label="Close studio"
          >
            <X size={16} />
          </button>
        </div>

        <div className="studio-tabs">
          <button
            type="button"
            className={`studio-tab ${activeTab === 'orders' ? 'active' : ''}`}
            onClick={() => setActiveTab('orders')}
          >
            <Package size={14} />
            <span>Order Tracker</span>
          </button>
          <button
            type="button"
            className={`studio-tab ${activeTab === 'admin' ? 'active' : ''}`}
            onClick={() => setActiveTab('admin')}
          >
            <Shield size={14} />
            <span>Admin Studio</span>
          </button>
        </div>

        <div className="drawer-body">
          {activeTab === 'orders' ? (
            <>
              <form className="promo-row" onSubmit={handleTrackOrder}>
                <input
                  type="number"
                  min="1"
                  value={lookupId}
                  onChange={(e) => setLookupId(e.target.value)}
                  placeholder="Lookup Order ID (e.g. 1)"
                />
                <button
                  type="submit"
                  className="btn-primary"
                  style={{ padding: '9px 16px', fontSize: '0.8rem' }}
                  disabled={isTracking}
                >
                  <Search size={14} />
                  <span>{isTracking ? 'Loading...' : 'Track'}</span>
                </button>
              </form>

              {trackedOrder && (
                <div className="receipt-card">
                  <div className="summary-line">
                    <strong>Order #{trackedOrder.id}</strong>
                    <span className="status-pill">{trackedOrder.status}</span>
                  </div>
                  <div className="summary-line">
                    <span>Recipient</span>
                    <span>{trackedOrder.customerName}</span>
                  </div>
                  <div className="summary-line">
                    <span>Address</span>
                    <span style={{ textAlign: 'right', maxWidth: 240 }}>
                      {trackedOrder.shippingAddress}
                    </span>
                  </div>
                  <div
                    style={{
                      margin: '10px 0',
                      padding: '10px 0',
                      borderTop: '1px solid var(--border-hairline)',
                      borderBottom: '1px solid var(--border-hairline)',
                    }}
                  >
                    {(trackedOrder.items || []).map((item) => (
                      <div key={item.id} className="summary-line">
                        <span>
                          {item.quantity}x {item.productName}{' '}
                          <em style={{ opacity: 0.7 }}>({item.edition})</em>
                        </span>
                        <span className="mono">{formatPrice(item.lineTotal)}</span>
                      </div>
                    ))}
                  </div>
                  <div className="summary-line total" style={{ marginBottom: 0 }}>
                    <span>Total Paid</span>
                    <span className="mono">{formatPrice(trackedOrder.total)}</span>
                  </div>
                </div>
              )}

              <div>
                <div
                  className="mono"
                  style={{
                    fontSize: '0.72rem',
                    textTransform: 'uppercase',
                    color: 'var(--ink-muted)',
                    marginBottom: 10,
                  }}
                >
                  Recent Orders Placed ({state.recentOrders.length})
                </div>
                {state.recentOrders.length === 0 ? (
                  <p style={{ fontSize: '0.84rem', color: 'var(--ink-secondary)' }}>
                    Place an order from your Shopping Bag or enter an existing
                    PostgreSQL Order ID above (e.g. <code>1</code>).
                  </p>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    {state.recentOrders.map((order) => (
                      <div
                        key={order.id}
                        className="receipt-card"
                        style={{ cursor: 'pointer' }}
                        onClick={() => setTrackedOrder(order)}
                      >
                        <div className="summary-line">
                          <strong>Order #{order.id}</strong>
                          <span className="status-pill">{order.status}</span>
                        </div>
                        <div className="summary-line" style={{ marginBottom: 0 }}>
                          <span>
                            {order.customerName} • {(order.items || []).length} item(s)
                          </span>
                          <span className="mono">{formatPrice(order.total)}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              {/* RolesGuard Header Switch */}
              <div className="receipt-card">
                <div className="summary-line" style={{ marginBottom: 6 }}>
                  <div>
                    <strong style={{ display: 'block' }}>
                      NestJS RolesGuard Header
                    </strong>
                    <span style={{ fontSize: '0.75rem', color: 'var(--ink-muted)' }}>
                      Toggle off to test 401 Unauthorized rejection
                    </span>
                  </div>
                  <button
                    type="button"
                    className={`edition-chip ${isAdminAuthorized ? 'selected' : ''}`}
                    onClick={() => setIsAdminAuthorized((v) => !v)}
                  >
                    {isAdminAuthorized ? 'x-role: admin (ON)' : 'No Role Header (OFF)'}
                  </button>
                </div>
                <button
                  type="button"
                  className="btn-outline"
                  style={{ width: '100%', padding: '7px 12px', fontSize: '0.78rem' }}
                  onClick={loadAdminData}
                  disabled={isLoadingAdmin}
                >
                  <RefreshCw size={13} />
                  <span>{isLoadingAdmin ? 'Refreshing...' : 'Refresh Admin Data'}</span>
                </button>
              </div>

              {adminError && (
                <div className="error-banner" role="alert">
                  {adminError}
                </div>
              )}

              {/* Create Product Form (POST /api/products) */}
              <form className="receipt-card" onSubmit={handleCreateProduct}>
                <h4 style={{ marginBottom: 10, fontSize: '1.1rem' }}>
                  Add Product to PostgreSQL (<code>POST /api/products</code>)
                </h4>
                <div className="form-field">
                  <label htmlFor="adm-name">Product Name</label>
                  <input
                    id="adm-name"
                    type="text"
                    required
                    value={prodName}
                    onChange={(e) => setProdName(e.target.value)}
                    placeholder="e.g. Jasmine Night Oil"
                  />
                </div>
                <div className="form-field">
                  <label htmlFor="adm-desc">Description</label>
                  <input
                    id="adm-desc"
                    type="text"
                    required
                    value={prodDesc}
                    onChange={(e) => setProdDesc(e.target.value)}
                    placeholder="Cold-pressed nocturnal botanical oil..."
                  />
                </div>
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr',
                    gap: 10,
                  }}
                >
                  <div className="form-field">
                    <label htmlFor="adm-cat">Category</label>
                    <select
                      id="adm-cat"
                      value={prodCategory}
                      onChange={(e) => setProdCategory(e.target.value)}
                    >
                      <option value="beauty">beauty</option>
                      <option value="home-decor">home-decor</option>
                      <option value="bags">bags</option>
                      <option value="accessories">accessories</option>
                      <option value="gift-sets">gift-sets</option>
                    </select>
                  </div>
                  <div className="form-field">
                    <label htmlFor="adm-price">Price (PKR)</label>
                    <input
                      id="adm-price"
                      type="number"
                      min="1"
                      required
                      value={prodPrice}
                      onChange={(e) => setProdPrice(e.target.value)}
                    />
                  </div>
                </div>
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr',
                    gap: 10,
                  }}
                >
                  <div className="form-field">
                    <label htmlFor="adm-color">Tone</label>
                    <select
                      id="adm-color"
                      value={prodColor}
                      onChange={(e) => setProdColor(e.target.value)}
                    >
                      <option value="pink">pink</option>
                      <option value="lilac">lilac</option>
                      <option value="peach">peach</option>
                    </select>
                  </div>
                  <div className="form-field">
                    <label htmlFor="adm-badge">Badge</label>
                    <input
                      id="adm-badge"
                      type="text"
                      value={prodBadge}
                      onChange={(e) => setProdBadge(e.target.value)}
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  className="btn-primary"
                  style={{ width: '100%', padding: '10px 18px' }}
                >
                  <Plus size={15} />
                  <span>Create Product in Database</span>
                </button>
              </form>

              {/* Manage Existing Products */}
              <div className="receipt-card">
                <h4 style={{ marginBottom: 10, fontSize: '1.05rem' }}>
                  Manage Catalog ({state.products.length})
                </h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {state.products.map((p) => (
                    <div
                      key={p.id}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        fontSize: '0.82rem',
                        paddingBottom: 6,
                        borderBottom: '1px solid var(--border-hairline)',
                      }}
                    >
                      <span>
                        <strong className="mono">#{p.id}</strong> {p.name}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleDeleteProduct(p.id, p.name)}
                        style={{ color: 'var(--accent-primary)' }}
                        title="Delete from PostgreSQL"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* All PostgreSQL Orders */}
              <div className="receipt-card">
                <h4 style={{ marginBottom: 10, fontSize: '1.05rem' }}>
                  PostgreSQL Orders ({adminOrders.length})
                </h4>
                {adminOrders.length === 0 ? (
                  <p style={{ fontSize: '0.8rem', color: 'var(--ink-muted)' }}>
                    No orders loaded.
                  </p>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    {adminOrders.map((order) => (
                      <div
                        key={order.id}
                        style={{
                          paddingBottom: 10,
                          borderBottom: '1px solid var(--border-hairline)',
                          fontSize: '0.8rem',
                        }}
                      >
                        <div className="summary-line">
                          <strong>
                            #{order.id} — {order.customerName}
                          </strong>
                          <span className="mono">{formatPrice(order.total)}</span>
                        </div>
                        <div
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            gap: 8,
                          }}
                        >
                          <span style={{ color: 'var(--ink-muted)' }}>
                            {order.customerEmail}
                          </span>
                          <select
                            className="sort-select"
                            style={{ padding: '4px 10px', fontSize: '0.75rem' }}
                            value={order.status}
                            onChange={(e) =>
                              handleStatusChange(order.id, e.target.value)
                            }
                          >
                            <option value="pending">pending</option>
                            <option value="confirmed">confirmed</option>
                            <option value="shipped">shipped</option>
                            <option value="delivered">delivered</option>
                            <option value="cancelled">cancelled</option>
                          </select>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Subscribers */}
              <div className="receipt-card">
                <h4 style={{ marginBottom: 8, fontSize: '1.05rem' }}>
                  Newsletter Subscribers ({adminSubscribers.length})
                </h4>
                {adminSubscribers.length === 0 ? (
                  <p style={{ fontSize: '0.8rem', color: 'var(--ink-muted)' }}>
                    No subscribers loaded.
                  </p>
                ) : (
                  <div className="mono" style={{ fontSize: '0.76rem' }}>
                    {adminSubscribers.map((sub) => (
                      <div key={sub.id}>{sub.email}</div>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </aside>
    </div>
  );
}
