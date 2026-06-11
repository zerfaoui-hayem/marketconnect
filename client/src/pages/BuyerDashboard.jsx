import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import SiteFooter from '../components/SiteFooter';

function BuyerDashboard() {
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updatingOrderId, setUpdatingOrderId] = useState(null);
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);
  const [isClearingCart, setIsClearingCart] = useState(false);
  const [showPlaceOrderConfirm, setShowPlaceOrderConfirm] = useState(false);
  const [showClearCartConfirm, setShowClearCartConfirm] = useState(false);
  const [confirmedOrders, setConfirmedOrders] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [ratingOrder, setRatingOrder] = useState(null);
  const [ratingValue, setRatingValue] = useState(5);
  const [ratingComment, setRatingComment] = useState('');
  const [ratingMessage, setRatingMessage] = useState('');
  const [submittingRating, setSubmittingRating] = useState(false);
  const [ratedOrderIds, setRatedOrderIds] = useState({});
  const API_BASE = `http://${window.location.hostname}:5000`;
  let user = null;

  try {
    user = JSON.parse(localStorage.getItem('user') || 'null');
  } catch {
    user = null;
  }

  const isBuyer = Boolean(user && user.role === 'buyer');

  const loadOrders = useCallback(() => {
    const token = localStorage.getItem('token');

    if (!token) {
      setError('Please log in again.');
      setLoading(false);
      return;
    }

    setLoading(true);

    fetch(`${API_BASE}/api/orders/my-orders?status=cart`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.message || 'Unable to load orders.');
        }
        return data;
      })
      .then((data) => {
        setOrders(Array.isArray(data) ? data : []);
        setError('');
      })
      .catch((err) => {
        setOrders([]);
        setError(err.message || 'Unable to load orders.');
      })
      .finally(() => setLoading(false));
  }, [API_BASE]);

  const loadOrderHistory = useCallback(() => {
    const token = localStorage.getItem('token');

    if (!token) {
      setLoadingHistory(false);
      return;
    }

    setLoadingHistory(true);

    Promise.all([
      fetch(`${API_BASE}/api/orders/my-orders?status=pending`, {
        headers: { Authorization: `Bearer ${token}` },
      }),
      fetch(`${API_BASE}/api/orders/my-orders?status=confirmed`, {
        headers: { Authorization: `Bearer ${token}` },
      }),
      fetch(`${API_BASE}/api/orders/my-orders?status=delivered`, {
        headers: { Authorization: `Bearer ${token}` },
      }),
    ])
      .then(async ([pendingRes, confirmedRes, deliveredRes]) => {
        const pendingData = await pendingRes.json();
        const confirmedData = await confirmedRes.json();
        const deliveredData = await deliveredRes.json();

        if (!pendingRes.ok) {
          throw new Error(pendingData.message || 'Unable to load order history.');
        }

        if (!confirmedRes.ok) {
          throw new Error(confirmedData.message || 'Unable to load order history.');
        }

        const merged = [
          ...(Array.isArray(pendingData) ? pendingData : []),
          ...(Array.isArray(confirmedData) ? confirmedData : []),
          ...(Array.isArray(deliveredData) ? deliveredData : []),
        ];

        merged.sort((left, right) => {
          const leftTime = new Date(left.created_at || 0).getTime();
          const rightTime = new Date(right.created_at || 0).getTime();
          return rightTime - leftTime;
        });

        const nextRated = {};
        merged.forEach((row) => {
          if (Number(row.has_rating)) {
            nextRated[row.id] = true;
          }
        });

        setRatedOrderIds((prev) => ({ ...prev, ...nextRated }));

        setConfirmedOrders(merged);
      })
      .catch(() => {
        setConfirmedOrders([]);
      })
      .finally(() => setLoadingHistory(false));
  }, [API_BASE]);

  useEffect(() => {
    if (!isBuyer) {
      setLoading(false);
      return;
    }

    loadOrders();
    loadOrderHistory();
  }, [isBuyer, loadOrders, loadOrderHistory]);

  const totalOrders = orders.length;
  const totalSpent = useMemo(() => {
    return orders.reduce((sum, order) => sum + Number(order.total_price || 0), 0);
  }, [orders]);

  if (!isBuyer) {
    return <Navigate to="/login" replace />;
  }

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/');
  };

  const handleUpdateQuantity = async (order, nextQuantity) => {
    if (nextQuantity < 1) return;

    const token = localStorage.getItem('token');
    if (!token) {
      setError('Please log in again.');
      return;
    }

    try {
      setUpdatingOrderId(order.id);
      setError('');

      const res = await fetch(`${API_BASE}/api/orders/${order.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ quantity: nextQuantity }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.message || 'Unable to update order.');
        return;
      }

      loadOrders();
    } catch {
      setError('Unable to update order. Please try again.');
    } finally {
      setUpdatingOrderId(null);
    }
  };

  const handleRemoveOrder = async (orderId) => {
    const token = localStorage.getItem('token');
    if (!token) {
      setError('Please log in again.');
      return;
    }

    try {
      setUpdatingOrderId(orderId);
      setError('');

      const res = await fetch(`${API_BASE}/api/orders/${orderId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.message || 'Unable to remove order.');
        return;
      }

      loadOrders();
    } catch {
      setError('Unable to remove order. Please try again.');
    } finally {
      setUpdatingOrderId(null);
    }
  };

  const handleClearCart = () => {
    if (orders.length === 0) return;
    setShowClearCartConfirm(true);
  };

  const confirmClearCart = async () => {
    setShowClearCartConfirm(false);

    const token = localStorage.getItem('token');
    if (!token) {
      setError('Please log in again.');
      return;
    }

    try {
      setIsClearingCart(true);
      setError('');

      const deletePromises = orders.map((order) =>
        fetch(`${API_BASE}/api/orders/${order.id}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${token}` },
        }).catch(() => null)
      );

      await Promise.all(deletePromises);
      loadOrders();
    } catch {
      setError('Unable to clear cart. Please try again.');
    } finally {
      setIsClearingCart(false);
    }
  };

  const handlePlaceOrder = async () => {
    if (orders.length === 0) {
      setError('Your cart is empty.');
      return;
    }

    setShowPlaceOrderConfirm(true);
  };

  const confirmPlaceOrder = async () => {
    setShowPlaceOrderConfirm(false);

    const token = localStorage.getItem('token');
    if (!token) {
      setError('Please log in again.');
      return;
    }

    try {
      setIsPlacingOrder(true);
      setError('');

      const res = await fetch(`${API_BASE}/api/orders/confirm`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({}),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.message || 'Unable to place order.');
        return;
      }

      setOrders([]);
      setError('');
      alert('Order placed! Waiting for farmer confirmation.');
      navigate('/buyer-dashboard');
      loadOrders();
      loadOrderHistory();
    } catch {
      setError('Unable to place order. Please try again.');
    } finally {
      setIsPlacingOrder(false);
    }
  };

  const openRatingModal = (order) => {
    setRatingOrder(order);
    setRatingValue(5);
    setRatingComment('');
    setRatingMessage('');
  };

  const submitRating = async () => {
    if (!ratingOrder) return;

    const token = localStorage.getItem('token');
    if (!token) {
      setRatingMessage('Please log in again.');
      return;
    }

    try {
      setSubmittingRating(true);
      setRatingMessage('');

      const res = await fetch(`${API_BASE}/api/ratings`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          order_id: ratingOrder.id,
          rating: ratingValue,
          comment: ratingComment,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setRatingMessage(data.message || 'Unable to save rating.');
        return;
      }

      setRatingMessage('Rating saved successfully.');
      setRatedOrderIds((prev) => ({ ...prev, [ratingOrder.id]: true }));
      setRatingOrder(null);
      loadOrderHistory();
    } catch {
      setRatingMessage('Unable to save rating. Please try again.');
    } finally {
      setSubmittingRating(false);
    }
  };

  return (
    <div style={styles.page}>
      <nav style={styles.nav}>
        <Link to="/" style={styles.logoLink}>
          <span style={styles.logo}>Market<span style={styles.green}>Connect</span></span>
        </Link>
        <div style={styles.navCenter}>
          <Link to="/products" style={styles.navLink}>Products</Link>
          <Link to="/farmers" style={styles.navLink}>Farmers</Link>
          <Link to="/about" style={styles.navLink}>About</Link>
        </div>
        <div style={styles.navRight}>
          <span style={styles.navName}>{user.firstname}</span>
          <Link to="/profile" style={{ ...styles.navLink, fontSize: 13 }}>My Profile</Link>
          <button style={styles.btnLogout} onClick={handleLogout}>Logout</button>
        </div>
      </nav>

      <div style={styles.container}>
        <h1 style={styles.title}>My Dashboard</h1>

        <div style={styles.statsGrid}>
          {[
            { label: 'Total Orders', value: String(totalOrders), icon: 'cart' },
            { label: 'Total Spent', value: `${totalSpent.toFixed(2)} DA`, icon: 'coin' },
          ].map((s, i) => (
            <div key={i} style={styles.statCard}>
              <div style={styles.statIcon}>{renderIconBadge(s.icon)}</div>
              <div style={styles.statLabel}>{s.label}</div>
              <div style={styles.statValue}>{s.value}</div>
            </div>
          ))}
        </div>

        <div style={styles.cartWrapper}>
          <div style={styles.cartSection}>
            <h2 style={styles.cardTitle}>Shopping Cart</h2>
            {loading ? (
              <p style={styles.empty}>Loading orders...</p>
            ) : error ? (
              <p style={styles.error}>{error}</p>
            ) : orders.length === 0 ? (
              <p style={styles.empty}>No orders yet.</p>
            ) : (
              <div style={styles.cartList}>
                {orders.map((order) => (
                  <div key={order.id} style={styles.cartItem}>
                    <div style={styles.cartImageWrap}>
                      {order.image_url ? (
                        <img
                          src={getImageSrc(order.image_url, API_BASE)}
                          alt={order.product_name}
                          style={styles.cartImage}
                        />
                      ) : (
                        <div style={styles.cartImageFallback}>{renderGlyph('box', 26, '#1d6c45')}</div>
                      )}
                    </div>

                    <div style={styles.cartInfo}>
                      <div style={styles.cartName}>{order.product_name}</div>
                      <div style={styles.cartFarmer}>{order.farmer_firstname} {order.farmer_lastname}</div>
                      <div style={styles.cartUnitPrice}>
                        {(Number(order.total_price || 0) / Math.max(Number(order.quantity || 1), 1)).toFixed(2)} DA/{order.unit}
                      </div>
                    </div>

                    <div style={styles.qtyControl}>
                      <button
                        style={styles.qtyButton}
                        onClick={() => handleUpdateQuantity(order, Number(order.quantity) - 1)}
                        disabled={updatingOrderId === order.id || Number(order.quantity) <= 1}
                      >
                        -
                      </button>
                      <span style={styles.qtyValue}>{order.quantity}</span>
                      <button
                        style={styles.qtyButton}
                        onClick={() => handleUpdateQuantity(order, Number(order.quantity) + 1)}
                        disabled={updatingOrderId === order.id}
                      >
                        +
                      </button>
                    </div>

                    <div style={styles.cartTotal}>{Number(order.total_price || 0).toFixed(2)} DA</div>

                    <button
                      style={styles.removeIconButton}
                      onClick={() => handleRemoveOrder(order.id)}
                      disabled={updatingOrderId === order.id}
                      title="Remove order"
                    >
                      {renderGlyph('trash', 18, '#ef4444')}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div style={styles.summaryPanel}>
            <h2 style={styles.summaryTitle}>Order Summary</h2>
            <div style={styles.summaryRow}>
              <span>Subtotal</span>
              <span>{totalSpent.toFixed(2)} DA</span>
            </div>
            <div style={styles.summaryRow}>
              <span>Delivery</span>
              <span style={styles.free}>Free</span>
            </div>
            <div style={styles.summaryTotal}>
              <span>Total</span>
              <span>{totalSpent.toFixed(2)} DA</span>
            </div>
            <button
              style={styles.placeOrderBtn}
              onClick={handlePlaceOrder}
              disabled={orders.length === 0 || isPlacingOrder}
            >
              {isPlacingOrder ? 'Placing Order...' : 'Place Order'}
            </button>
            <button
              style={styles.clearCartBtn}
              onClick={handleClearCart}
              disabled={orders.length === 0 || isClearingCart}
            >
              {isClearingCart ? 'Clearing...' : 'Clear Cart'}
            </button>
          </div>
        </div>

        <div style={styles.card}>
          <h2 style={styles.cardTitle}>Order History</h2>
          {loadingHistory ? (
            <p style={styles.empty}>Loading order history...</p>
          ) : confirmedOrders.length === 0 ? (
            <p style={styles.empty}>No order history yet.</p>
          ) : (
            <table style={styles.table}>
              <thead>
                <tr>
                  {['Farmer', 'Product', 'Total', 'Status', 'Action'].map((h) => (
                    <th key={h} style={styles.th}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {confirmedOrders.map((order) => (
                  <tr key={order.id}>
                    <td style={styles.td}>{order.farmer_firstname} {order.farmer_lastname}</td>
                    <td style={styles.td}>{order.product_name}</td>
                    <td style={styles.td}>{Number(order.total_price || 0).toFixed(2)} DA</td>
                    <td style={styles.td}>
                      <span style={{ ...styles.statusBadge, ...(String(order.status || '').toLowerCase() === 'confirmed' ? styles.statusConfirmed : String(order.status || '').toLowerCase() === 'delivered' ? styles.statusDelivered : styles.statusPending) }}>
                        {String(order.status || 'pending').toUpperCase()}
                      </span>
                    </td>
                    <td style={styles.td}>
                      {String(order.status || '').toLowerCase() === 'confirmed' && !(Number(order.has_rating) || ratedOrderIds[order.id]) ? (
                        <button type="button" style={styles.rateBtn} onClick={() => openRatingModal(order)}>
                          Rate Farmer
                        </button>
                      ) : (Number(order.has_rating) || ratedOrderIds[order.id]) ? (
                        <span style={styles.ratedTag}>Rated</span>
                      ) : (
                        <span style={styles.noAction}>-</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {showPlaceOrderConfirm && (
        <div style={styles.modalOverlay}>
          <div style={styles.modalCard}>
            <h3 style={styles.modalTitle}>Confirm Order</h3>
            <p style={styles.modalText}>This will place your pending cart order(s). Continue?</p>
            <div style={styles.modalActions}>
              <button
                style={styles.modalCancelBtn}
                onClick={() => setShowPlaceOrderConfirm(false)}
                disabled={isPlacingOrder}
              >
                Cancel
              </button>
              <button
                style={styles.modalConfirmBtn}
                onClick={confirmPlaceOrder}
                disabled={isPlacingOrder}
              >
                {isPlacingOrder ? 'Placing...' : 'Yes, Place Order'}
              </button>
            </div>
          </div>
        </div>
      )}

      {showClearCartConfirm && (
        <div style={styles.modalOverlay}>
          <div style={styles.modalCard}>
            <h3 style={styles.modalTitle}>Clear Cart</h3>
            <p style={styles.modalText}>This will remove all pending items from your cart. Continue?</p>
            <div style={styles.modalActions}>
              <button
                style={styles.modalCancelBtn}
                onClick={() => setShowClearCartConfirm(false)}
                disabled={isClearingCart}
              >
                Cancel
              </button>
              <button
                style={styles.modalDangerBtn}
                onClick={confirmClearCart}
                disabled={isClearingCart}
              >
                {isClearingCart ? 'Clearing...' : 'Yes, Clear Cart'}
              </button>
            </div>
          </div>
        </div>
      )}

      {ratingOrder && (
        <div style={styles.modalOverlay}>
          <div style={styles.modalCard}>
            <h3 style={styles.modalTitle}>Rate Farmer</h3>
            <p style={styles.modalText}>How was your order from {ratingOrder.farmer_firstname} {ratingOrder.farmer_lastname}?</p>
            <div style={styles.starRow}>
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  style={{ ...styles.starBtn, ...(star <= ratingValue ? styles.starBtnActive : {}) }}
                  onClick={() => setRatingValue(star)}
                  disabled={submittingRating}
                >
                  ★
                </button>
              ))}
            </div>
            <textarea
              style={styles.ratingTextarea}
              placeholder="Write a short comment (optional)"
              value={ratingComment}
              onChange={(e) => setRatingComment(e.target.value)}
              disabled={submittingRating}
            />
            {ratingMessage && <div style={styles.ratingMessage}>{ratingMessage}</div>}
            <div style={styles.modalActions}>
              <button
                style={styles.modalCancelBtn}
                onClick={() => setRatingOrder(null)}
                disabled={submittingRating}
              >
                Cancel
              </button>
              <button
                style={styles.modalConfirmBtn}
                onClick={submitRating}
                disabled={submittingRating}
              >
                {submittingRating ? 'Saving...' : 'Save Rating'}
              </button>
            </div>
          </div>
        </div>
      )}

      <SiteFooter />
    </div>
  );
}

function renderIconBadge(icon) {
  return (
    <span style={{ width: 52, height: 52, borderRadius: '50%', background: '#dce9e2', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
      {renderGlyph(icon, 22, '#1d6c45')}
    </span>
  );
}

function renderGlyph(icon, size, color) {
  const s = { width: size, height: size };
  const base = { fill: 'none', stroke: color, strokeWidth: 1.9, strokeLinecap: 'round', strokeLinejoin: 'round' };

  switch (icon) {
    case 'cart':
      return <svg viewBox="0 0 24 24" style={s}><path {...base} d="M3 4h2l2.2 10.2a2 2 0 0 0 2 1.6h7.9a2 2 0 0 0 2-1.6L22 7H7" /><circle cx="10" cy="20" r="1.3" fill={color} /><circle cx="18" cy="20" r="1.3" fill={color} /></svg>;
    case 'coin':
      return <svg viewBox="0 0 24 24" style={s}><circle {...base} cx="12" cy="12" r="8" /><path {...base} d="M9.2 10.1c0-1 1-1.8 2.5-1.8 1.4 0 2.3.7 2.3 1.7 0 2.2-4.8 1.1-4.8 3.6 0 1 .9 1.8 2.6 1.8 1.5 0 2.6-.8 2.6-2" /></svg>;
    case 'box':
      return <svg viewBox="0 0 24 24" style={s}><path {...base} d="M3 8.5 12 4l9 4.5-9 4.5-9-4.5Z" /><path {...base} d="M3 8.5V16l9 4 9-4V8.5" /><path {...base} d="M12 13v7" /></svg>;
    case 'trash':
      return <svg viewBox="0 0 24 24" style={s}><path {...base} d="M4 7h16" /><path {...base} d="M9 7V5h6v2" /><path {...base} d="M7 7l1 12h8l1-12" /><path {...base} d="M10 11v6" /><path {...base} d="M14 11v6" /></svg>;
    default:
      return <svg viewBox="0 0 24 24" style={s}><circle {...base} cx="12" cy="12" r="8" /></svg>;
  }
}

function getImageSrc(imageUrl, apiBase) {
  if (!imageUrl) return '';
  if (/^https?:\/\//i.test(imageUrl)) return imageUrl;
  return `${apiBase}${imageUrl.startsWith('/') ? imageUrl : `/${imageUrl}`}`;
}

const G = '#2a7a4f';
const styles = {
  page: { fontFamily: 'Segoe UI, sans-serif', background: '#f8faf7', minHeight: '100vh' },
  green: { color: G },
  nav: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 40px', background: '#fff', borderBottom: '1px solid #e4ede8' },
  logoLink: { textDecoration: 'none', color: 'inherit' },
  logo: { fontSize: 18, fontWeight: 700, color: '#1a1a1a' },
  navCenter: { display: 'flex', alignItems: 'center', gap: 30, flex: 1, justifyContent: 'center' },
  navRight: { display: 'flex', alignItems: 'center', gap: 20 },
  navName: { fontSize: 14, color: '#555', fontWeight: 500 },
  navLink: { textDecoration: 'none', color: '#888', fontSize: 14, fontWeight: 500, transition: 'color 0.2s' },
  btnLogout: { background: 'transparent', color: '#e53e3e', padding: '6px 14px', borderRadius: 6, fontSize: 13, fontWeight: 600, border: '1.5px solid #e53e3e', cursor: 'pointer' },

  container: { maxWidth: 1200, margin: '0 auto', padding: '40px 24px' },
  title: { fontSize: 28, fontWeight: 700, color: '#1a1a1a', marginBottom: 32 },

  statsGrid: { display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 16, marginBottom: 32 },
  statCard: { background: '#fff', border: '1px solid #e4ede8', borderRadius: 14, padding: '22px 24px' },
  statIcon: { marginBottom: 12, display: 'inline-flex' },
  statLabel: { fontSize: 13, color: '#888', marginBottom: 8 },
  statValue: { fontSize: 24, fontWeight: 700, color: '#1a1a1a' },

  cartWrapper: { display: 'grid', gridTemplateColumns: '1fr 350px', gap: 20 },
  cartSection: { background: '#fff', border: '1px solid #e4ede8', borderRadius: 12, padding: '24px' },
  cardTitle: { fontSize: 18, fontWeight: 700, color: '#1a1a1a', marginBottom: 16 },
  empty: { color: '#aaa', fontSize: 14, textAlign: 'center', padding: '24px 0' },
  error: { color: '#b42318', fontSize: 14, textAlign: 'center', padding: '24px 0' },
  cartList: { display: 'flex', flexDirection: 'column', gap: 14 },
  cartItem: { display: 'grid', gridTemplateColumns: '80px 1fr auto auto auto', alignItems: 'center', gap: 14, border: '1px solid #e4ede8', borderRadius: 12, padding: 14 },
  cartImageWrap: { width: 80, height: 80, borderRadius: 10, overflow: 'hidden', background: '#f0f7f3', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  cartImage: { width: '100%', height: '100%', objectFit: 'cover' },
  cartImageFallback: { display: 'inline-flex' },
  cartInfo: { minWidth: 0 },
  cartName: { fontSize: 20, fontWeight: 700, color: '#1a1a1a' },
  cartFarmer: { fontSize: 16, color: '#556' },
  cartUnitPrice: { fontSize: 34, fontWeight: 700, color: G, marginTop: 4 },
  qtyControl: { display: 'inline-flex', alignItems: 'center', gap: 10 },
  qtyButton: { width: 30, height: 30, borderRadius: 8, border: '1px solid #d9e2dd', background: '#fff', cursor: 'pointer', fontSize: 18, lineHeight: 1 },
  qtyValue: { minWidth: 20, textAlign: 'center', fontWeight: 700 },
  cartTotal: { fontSize: 32, fontWeight: 700, color: '#1a1a1a', whiteSpace: 'nowrap' },
  removeIconButton: { border: 'none', background: 'transparent', cursor: 'pointer', color: '#ef4444', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' },

  summaryPanel: { background: '#fff', border: '1px solid #e4ede8', borderRadius: 12, padding: '24px', height: 'fit-content', position: 'sticky', top: 20 },
  summaryTitle: { fontSize: 16, fontWeight: 700, color: '#1a1a1a', marginBottom: 20 },
  summaryRow: { display: 'flex', justifyContent: 'space-between', fontSize: 14, color: '#666', marginBottom: 12 },
  free: { color: G, fontWeight: 600 },
  summaryTotal: { display: 'flex', justifyContent: 'space-between', fontSize: 18, fontWeight: 700, color: '#1a1a1a', paddingTop: 12, borderTop: '1px solid #e4ede8', marginBottom: 20 },
  placeOrderBtn: { width: '100%', padding: '12px 16px', background: G, color: '#fff', border: 'none', borderRadius: 8, fontSize: 14, fontWeight: 700, cursor: 'pointer', marginBottom: 10 },
  clearCartBtn: { width: '100%', padding: '12px 16px', background: '#f8faf7', color: '#1a1a1a', border: '1.5px solid #e4ede8', borderRadius: 8, fontSize: 14, fontWeight: 700, cursor: 'pointer' },
  rateBtn: { background: G, color: '#fff', border: 'none', borderRadius: 8, padding: '8px 12px', fontSize: 13, fontWeight: 700, cursor: 'pointer' },
  ratedTag: { display: 'inline-flex', alignItems: 'center', justifyContent: 'center', padding: '6px 10px', borderRadius: 999, fontSize: 12, fontWeight: 700, background: '#eef3f1', color: '#4e6258' },
  noAction: { color: '#9aa6a0', fontSize: 14 },
  statusBadge: { display: 'inline-flex', alignItems: 'center', justifyContent: 'center', minWidth: 88, padding: '6px 10px', borderRadius: 999, fontSize: 12, fontWeight: 800, letterSpacing: 0.4 },
  statusPending: { background: '#fff7e6', color: '#b7791f' },
  statusConfirmed: { background: '#eaf6f1', color: G },
  statusDelivered: { background: '#eaf6f1', color: '#1d6c45' },

  modalOverlay: { position: 'fixed', inset: 0, background: 'rgba(0, 0, 0, 0.35)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999 },
  modalCard: { width: '92%', maxWidth: 420, background: '#fff', borderRadius: 12, border: '1px solid #e4ede8', padding: 20, boxShadow: '0 10px 30px rgba(0, 0, 0, 0.12)' },
  modalTitle: { margin: 0, fontSize: 20, color: '#1a1a1a' },
  modalText: { margin: '10px 0 0', color: '#555', fontSize: 14 },
  modalActions: { marginTop: 18, display: 'flex', justifyContent: 'flex-end', gap: 10 },
  modalCancelBtn: { background: '#fff', color: '#1a1a1a', border: '1px solid #d9e2dd', borderRadius: 8, padding: '10px 14px', fontSize: 14, fontWeight: 600, cursor: 'pointer' },
  modalConfirmBtn: { background: G, color: '#fff', border: 'none', borderRadius: 8, padding: '10px 14px', fontSize: 14, fontWeight: 700, cursor: 'pointer' },
  modalDangerBtn: { background: '#e53e3e', color: '#fff', border: 'none', borderRadius: 8, padding: '10px 14px', fontSize: 14, fontWeight: 700, cursor: 'pointer' },
  starRow: { display: 'flex', gap: 8, marginTop: 14 },
  starBtn: { border: '1px solid #d9e2dd', background: '#fff', color: '#aaa', borderRadius: 8, width: 40, height: 40, fontSize: 18, cursor: 'pointer' },
  starBtnActive: { background: '#fff3d6', color: '#f59e0b', borderColor: '#f59e0b' },
  ratingTextarea: { width: '100%', minHeight: 90, marginTop: 14, borderRadius: 8, border: '1px solid #d9e2dd', padding: 12, fontSize: 14, boxSizing: 'border-box' },
  ratingMessage: { marginTop: 10, fontSize: 13, color: '#b42318' },
};

export default BuyerDashboard;