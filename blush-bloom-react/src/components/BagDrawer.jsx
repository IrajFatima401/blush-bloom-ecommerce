import React, { useState } from 'react';
import {
  X,
  Trash2,
  Tag,
  CheckCircle2,
  ShoppingBag,
  ArrowLeft,
  ShieldCheck,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { useToast } from '../context/ToastContext';
import { ProductArtwork } from './ProductArtwork';

export function BagDrawer({ isOpen, onClose, onOrderCreated }) {
  const { state, cartSummary, formatPrice, actions } = useStore();
  const { showToast } = useToast();
  const [promoInput, setPromoInput] = useState('');
  const [step, setStep] = useState('bag'); // 'bag' | 'checkout' | 'confirmed'
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [shippingAddress, setShippingAddress] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState(null);
  const [checkoutError, setCheckoutError] = useState('');

  if (!isOpen) return null;

  const handleClose = () => {
    setStep('bag');
    setCheckoutError('');
    onClose();
  };

  const handleApplyPromo = async (e) => {
    e.preventDefault();
    if (!promoInput.trim()) return;
    try {
      const updated = await actions.applyPromo(promoInput);
      setPromoInput('');
      showToast(
        `Applied ${updated.promoCode} (${updated.discountPercent}% off) in PostgreSQL`,
      );
    } catch (err) {
      showToast(err.message);
    }
  };

  const handleUpdateQty = async (itemId, nextQty) => {
    try {
      await actions.updateCartQty(itemId, nextQty);
    } catch (err) {
      showToast(err.message);
    }
  };

  const handleRemoveItem = async (itemId) => {
    try {
      await actions.removeFromCart(itemId);
      showToast('Removed item from PostgreSQL cart');
    } catch (err) {
      showToast(err.message);
    }
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setCheckoutError('');
    try {
      const order = await actions.checkoutOrder({
        customerName,
        customerEmail,
        shippingAddress,
      });
      setConfirmedOrder(order);
      setStep('confirmed');
      setCustomerName('');
      setCustomerEmail('');
      setShippingAddress('');
      showToast(`Order #${order.id} saved to PostgreSQL!`);
    } catch (err) {
      setCheckoutError(err.message);
      showToast(err.message);
    }
  };

  return (
    <div
      className="backdrop-overlay"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Bag"
    >
      <aside className="slide-drawer">
        <div className="drawer-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            {step === 'checkout' && (
              <button
                type="button"
                className="icon-btn"
                style={{ width: 34, height: 34 }}
                onClick={() => setStep('bag')}
                aria-label="Back to bag"
              >
                <ArrowLeft size={15} />
              </button>
            )}
            <div>
              <h3>
                {step === 'checkout'
                  ? 'Atelier Checkout'
                  : step === 'confirmed'
                    ? 'Order Confirmed'
                    : 'Shopping Bag'}
              </h3>
              <span style={{ fontSize: '0.78rem', color: 'var(--ink-muted)' }}>
                {step === 'checkout'
                  ? 'Transactional PostgreSQL Order (POST /api/orders)'
                  : `${cartSummary.itemCount} object(s) synced with PostgreSQL`}
              </span>
            </div>
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={handleClose}
            aria-label="Close bag"
          >
            <X size={16} />
          </button>
        </div>

        {step === 'bag' && (
          <div className="shipping-meter">
            {cartSummary.freeDeliveryRemaining > 0 ? (
              <span>
                Add{' '}
                <strong className="mono">
                  {formatPrice(cartSummary.freeDeliveryRemaining)}
                </strong>{' '}
                more for complimentary insured courier
              </span>
            ) : (
              <span style={{ color: 'var(--sage-primary)', fontWeight: 600 }}>
                ✓ Complimentary insured courier unlocked
              </span>
            )}
            <div className="meter-track">
              <div
                className="meter-fill"
                style={{ width: `${cartSummary.freeDeliveryProgress}%` }}
              />
            </div>
          </div>
        )}

        <div className="drawer-body">
          {step === 'confirmed' && confirmedOrder ? (
            <div style={{ padding: '24px 8px' }}>
              <div style={{ textAlign: 'center', marginBottom: 22 }}>
                <CheckCircle2
                  size={44}
                  color="var(--sage-primary)"
                  style={{ marginBottom: 10 }}
                />
                <h3 style={{ fontSize: '1.75rem', marginBottom: 4 }}>
                  Order #{confirmedOrder.id} Confirmed
                </h3>
                <p style={{ fontSize: '0.84rem', color: 'var(--ink-secondary)' }}>
                  Saved atomically in PostgreSQL <code>orders</code> &amp;{' '}
                  <code>order_items</code> tables and cleared your cart.
                </p>
              </div>

              <div className="receipt-card">
                <div className="summary-line">
                  <span>Customer</span>
                  <strong>{confirmedOrder.customerName}</strong>
                </div>
                <div className="summary-line">
                  <span>Email</span>
                  <span className="mono">{confirmedOrder.customerEmail}</span>
                </div>
                <div className="summary-line">
                  <span>Status</span>
                  <span className="status-pill">{confirmedOrder.status}</span>
                </div>
                <div className="summary-line total">
                  <span>Total Charged</span>
                  <span className="mono">{formatPrice(confirmedOrder.total)}</span>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 18 }}>
                <button
                  type="button"
                  className="btn-primary"
                  style={{ width: '100%' }}
                  onClick={() => {
                    handleClose();
                    if (onOrderCreated) onOrderCreated(confirmedOrder.id);
                  }}
                >
                  Track Order #{confirmedOrder.id}
                </button>
                <button
                  type="button"
                  className="btn-outline"
                  style={{ width: '100%' }}
                  onClick={handleClose}
                >
                  Continue Shopping
                </button>
              </div>
            </div>
          ) : step === 'checkout' ? (
            <form id="checkout-form" onSubmit={handlePlaceOrder} noValidate>
              {checkoutError && (
                <div className="error-banner" role="alert">
                  {checkoutError}
                </div>
              )}

              <div className="form-field">
                <label htmlFor="chk-name">Full Name</label>
                <input
                  id="chk-name"
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Ayesha Khan"
                />
              </div>

              <div className="form-field">
                <label htmlFor="chk-email">Email Address</label>
                <input
                  id="chk-email"
                  type="email"
                  required
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  placeholder="ayesha@bloom.pk"
                />
              </div>

              <div className="form-field">
                <label htmlFor="chk-address">Shipping Address</label>
                <textarea
                  id="chk-address"
                  rows={3}
                  required
                  value={shippingAddress}
                  onChange={(e) => setShippingAddress(e.target.value)}
                  placeholder="House 12, Street 4, Gulberg III, Lahore"
                />
              </div>

              <div className="receipt-card" style={{ marginTop: 8 }}>
                <div className="summary-line">
                  <span>Items ({cartSummary.itemCount})</span>
                  <span className="mono">{formatPrice(cartSummary.subtotal)}</span>
                </div>
                {cartSummary.discount > 0 && (
                  <div className="summary-line" style={{ color: 'var(--sage-primary)' }}>
                    <span>Promo ({cartSummary.promoCode})</span>
                    <span className="mono">− {formatPrice(cartSummary.discount)}</span>
                  </div>
                )}
                <div className="summary-line">
                  <span>Insured Courier</span>
                  <span className="mono">
                    {cartSummary.deliveryFee === 0
                      ? 'Complimentary'
                      : formatPrice(cartSummary.deliveryFee)}
                  </span>
                </div>
                <div className="summary-line total" style={{ marginBottom: 0 }}>
                  <span>Order Total</span>
                  <span className="mono">{formatPrice(cartSummary.total)}</span>
                </div>
              </div>
            </form>
          ) : cartSummary.items.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '56px 16px' }}>
              <ShoppingBag
                size={36}
                color="var(--ink-muted)"
                style={{ marginBottom: 12 }}
              />
              <h3 style={{ fontSize: '1.5rem', marginBottom: 6 }}>
                Your bag is currently empty
              </h3>
              <p style={{ fontSize: '0.85rem', color: 'var(--ink-secondary)' }}>
                Explore the botanical collection to add serums, candles, or
                signature coffrets directly to PostgreSQL.
              </p>
            </div>
          ) : (
            cartSummary.items.map((item) => (
              <div key={item.id} className="bag-item">
                <div className="bag-thumb">
                  <ProductArtwork
                    type={item.artwork}
                    tone={item.tone}
                  />
                </div>

                <div>
                  <div className="bag-item-title">{item.name}</div>
                  <div className="bag-item-edition">{item.edition}</div>
                  <div className="qty-stepper">
                    <button
                      type="button"
                      disabled={state.isCartBusy}
                      onClick={() => handleUpdateQty(item.id, item.quantity - 1)}
                      aria-label="Decrease quantity"
                    >
                      −
                    </button>
                    <span className="mono">{item.quantity}</span>
                    <button
                      type="button"
                      disabled={state.isCartBusy || item.quantity >= 10}
                      onClick={() => handleUpdateQty(item.id, item.quantity + 1)}
                      aria-label="Increase quantity"
                    >
                      +
                    </button>
                  </div>
                </div>

                <div style={{ textAlign: 'right' }}>
                  <div
                    className="mono"
                    style={{ fontWeight: 600, fontSize: '0.88rem', marginBottom: 8 }}
                  >
                    {formatPrice(item.lineTotal)}
                  </div>
                  <button
                    type="button"
                    disabled={state.isCartBusy}
                    onClick={() => handleRemoveItem(item.id)}
                    style={{ color: 'var(--ink-muted)', fontSize: '0.75rem' }}
                    title="Remove item"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {step === 'checkout' && (
          <div className="drawer-footer">
            <button
              type="submit"
              form="checkout-form"
              className="btn-primary"
              style={{ width: '100%' }}
              disabled={state.isCartBusy}
            >
              <ShieldCheck size={16} />
              <span>
                {state.isCartBusy
                  ? 'Committing Transaction...'
                  : `Place Order (${formatPrice(cartSummary.total)})`}
              </span>
            </button>
          </div>
        )}

        {step === 'bag' && cartSummary.items.length > 0 && (
          <div className="drawer-footer">
            {cartSummary.promoCode ? (
              <div className="promo-active-pill">
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <Tag size={13} />
                  {cartSummary.promoCode} ({cartSummary.discountPercent}% off)
                </span>
                <button
                  type="button"
                  disabled={state.isCartBusy}
                  onClick={() => actions.removePromo()}
                  style={{ fontSize: '0.75rem', textDecoration: 'underline' }}
                >
                  Remove
                </button>
              </div>
            ) : (
              <form className="promo-row" onSubmit={handleApplyPromo}>
                <input
                  type="text"
                  value={promoInput}
                  onChange={(e) => setPromoInput(e.target.value)}
                  placeholder="Privilege code (BLOOM10 / ATELIER15)"
                />
                <button
                  type="submit"
                  className="btn-outline"
                  disabled={state.isCartBusy}
                  style={{ padding: '8px 16px', fontSize: '0.8rem' }}
                >
                  Apply
                </button>
              </form>
            )}

            <div className="summary-line">
              <span>Subtotal</span>
              <span className="mono">{formatPrice(cartSummary.subtotal)}</span>
            </div>
            {cartSummary.discount > 0 && (
              <div
                className="summary-line"
                style={{ color: 'var(--sage-primary)', fontWeight: 600 }}
              >
                <span>Privilege Discount</span>
                <span className="mono">− {formatPrice(cartSummary.discount)}</span>
              </div>
            )}
            <div className="summary-line">
              <span>Insured Courier</span>
              <span className="mono">
                {cartSummary.deliveryFee === 0
                  ? 'Complimentary'
                  : formatPrice(cartSummary.deliveryFee)}
              </span>
            </div>
            <div className="summary-line total">
              <span>Estimated Total</span>
              <span className="mono">{formatPrice(cartSummary.total)}</span>
            </div>

            <button
              type="button"
              className="btn-primary"
              style={{ width: '100%', marginBottom: 8 }}
              disabled={state.isCartBusy}
              onClick={() => setStep('checkout')}
            >
              Proceed to Checkout
            </button>
            <button
              type="button"
              disabled={state.isCartBusy}
              onClick={() => actions.clearCart()}
              style={{
                width: '100%',
                fontSize: '0.76rem',
                color: 'var(--ink-muted)',
                padding: '4px 0',
              }}
            >
              Clear Shopping Bag
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
