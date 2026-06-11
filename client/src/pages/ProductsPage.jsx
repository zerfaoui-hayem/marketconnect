import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import SiteFooter from '../components/SiteFooter';

function ProductsPage() {
  const [orderModal, setOrderModal] = useState(null);
  const [orderQty, setOrderQty] = useState(1);
  const [orderMsg, setOrderMsg] = useState('');
  const [isOrdering, setIsOrdering] = useState(false);
  const [products, setProducts] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [brokenImages, setBrokenImages] = useState({});
  const [fetchError, setFetchError] = useState('');
  const [selectedFarmerName, setSelectedFarmerName] = useState('');
  const navigate = useNavigate();
  const location = useLocation();
  const API_BASE = `http://${window.location.hostname}:5000`;
  let user = null;

  try {
    user = JSON.parse(localStorage.getItem('user') || 'null');
  } catch {
    user = null;
  }

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/');
  };

  useEffect(() => {
    fetch(`${API_BASE}/api/products`)
      .then(res => res.json())
      .then(data => {
        const rows = Array.isArray(data) ? data : Array.isArray(data?.products) ? data.products : [];
        setProducts(rows);
        setFiltered(rows);
        setFetchError('');
      })
      .catch(() => {
        setProducts([]);
        setFiltered([]);
        setFetchError('Unable to load products. Please make sure backend server is running.');
      });
  }, [API_BASE]);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const categoryParam = params.get('category');

    if (categoryParam) {
      setCategory(categoryParam);
    } else {
      setCategory('All');
    }
  }, [location.search]);

  useEffect(() => {
    let result = Array.isArray(products) ? products : [];
    const farmerIdParam = new URLSearchParams(location.search).get('farmerId');
    const farmerId = farmerIdParam ? Number(farmerIdParam) : null;

    if (farmerId) {
      result = result.filter((p) => Number(p.farmer_id) === farmerId);
      const found = result[0];
      setSelectedFarmerName(found ? `${found.firstname} ${found.lastname}` : 'Selected Farmer');
    } else {
      setSelectedFarmerName('');
    }

    if (category !== 'All') result = result.filter(p => p.category === category);
    if (search) result = result.filter(p => p.name.toLowerCase().includes(search.toLowerCase()));
    setFiltered(result);
  }, [search, category, products, location.search]);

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
          {user ? (
            <>
              <span style={styles.navName}>{user.firstname}</span>
              <button style={styles.btnNav} onClick={() => navigate(user.role === 'farmer' ? '/farmer-dashboard' : '/buyer-dashboard')}>
                My Dashboard
              </button>
              <button style={styles.btnLogout} onClick={handleLogout}>Logout</button>
            </>
          ) : (
            <>
              <button style={styles.btnNav} onClick={() => navigate('/login')}>Login</button>
              <button style={styles.btnSignUp} onClick={() => navigate('/register')}>Sign Up</button>
            </>
          )}
        </div>
      </nav>

      <div style={styles.container}>
        <h1 style={styles.title}>{selectedFarmerName ? `Products by ${selectedFarmerName}` : 'All Products'}</h1>

        {fetchError && <div style={styles.errorMsg}>{fetchError}</div>}

        <div style={styles.filterRow}>
          <input
            style={styles.searchInput}
            placeholder="🔍  Search products..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
          <select style={styles.select} value={category} onChange={e => setCategory(e.target.value)}>
            {['All', 'Vegetables', 'Fruits', 'Grains', 'Dairy', 'Herbs', 'Honey', 'Olive Oil', 'Meat'].map(c => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </div>

        {filtered.length === 0 ? (
          <p style={styles.empty}>No products found.</p>
        ) : (
          <div style={styles.grid}>
            {filtered.map(p => (
              <div key={p.id} style={styles.card}>
                <div style={styles.cardImg}>
                    {p.image_url && !brokenImages[p.id] ? (
                    <img 
                    src={getImageSrc(p.image_url, API_BASE)}
                    alt={p.name} 
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    onError={() => setBrokenImages((prev) => ({ ...prev, [p.id]: true }))}
                    />
                    ) : (
                    getCategoryIcon(p.category)
                     )}
                </div>
                <div style={styles.cardBody}>
                  <div style={styles.categoryBadge}>{p.category}</div>
                  <h3 style={styles.productName}>{p.name}</h3>
                  <p style={styles.farmerName}>by {p.firstname} {p.lastname}</p>
                  {p.description && <p style={styles.description}>{p.description}</p>}
                  <div style={styles.cardFooter}>
                    <span style={styles.price}>{p.price} DA/{p.unit}</span>
                    <span style={styles.quantity}>Stock: {p.quantity}</span>
                  </div>
                  <button style={styles.btnOrder} onClick={() => {
                    if (!user) { window.location.href = '/login'; return; }
                    if (user.role === 'farmer') { alert('Farmers cannot place orders.'); return; }
                    setOrderModal(p);
                    setOrderQty(1);
                    setOrderMsg('');
                  }}>
                    Order Now
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      {orderModal && (
  <div style={styles.modalOverlay}>
    <div style={styles.modal}>
      <h2 style={styles.modalTitle}>Place Order</h2>
      <p style={styles.modalProduct}>{orderModal.name}</p>
      <p style={styles.modalPrice}>{orderModal.price} DA/{orderModal.unit}</p>

      <div style={styles.field}>
        <label style={styles.label}>Quantity ({orderModal.unit})</label>
        <input
          type="number"
          min="1"
          max={orderModal.quantity}
          value={orderQty}
          onChange={e => setOrderQty(e.target.value)}
          style={styles.input}
        />
      </div>

      <div style={styles.totalRow}>
        <span>Total:</span>
        <span style={styles.totalPrice}>{(orderModal.price * orderQty).toFixed(2)} DA</span>
      </div>

      {orderMsg && <div style={styles.orderMsg}>{orderMsg}</div>}

      <div style={styles.modalButtons}>
        <button style={styles.btnCancel} onClick={() => setOrderModal(null)}>Cancel</button>
        <button style={styles.btnConfirm} disabled={isOrdering} onClick={async () => {
          try {
            setIsOrdering(true);
            setOrderMsg('');

            const token = localStorage.getItem('token');
            if (!token) {
              setOrderMsg('Please log in again.');
              return;
            }

            const res = await fetch(`${API_BASE}/api/orders/place`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
              body: JSON.stringify({ product_id: orderModal.id, quantity: parseInt(orderQty, 10) })
            });

            const data = await res.json();

            if (res.ok) {
              setOrderMsg('✓ Order placed successfully!');
              setTimeout(() => {
                setOrderModal(null);
                setOrderMsg('');
                fetch(`${API_BASE}/api/products`)
                  .then(res => res.json())
                  .then(data => {
                    const rows = Array.isArray(data) ? data : Array.isArray(data?.products) ? data.products : [];
                    setProducts(rows);
                    setFiltered(rows);
                    setFetchError('');
                  })
                  .catch(() => {
                    setFetchError('Unable to refresh products after ordering.');
                  });
              }, 1200);
            } else {
              setOrderMsg(data.message || 'Unable to place order.');
            }
          } catch {
            setOrderMsg('Unable to place order. Please check the server and try again.');
          } finally {
            setIsOrdering(false);
          }
        }}>{isOrdering ? 'Confirming...' : 'Confirm Order'}</button>
      </div>
    </div>
  </div>
)}
      <SiteFooter />
    </div>
  );
}

function getCategoryIcon(category) {
  const typeMap = {
    Vegetables: 'leaf',
    Fruits: 'apple',
    Grains: 'grain',
    Dairy: 'bottle',
    Herbs: 'sprout',
    Honey: 'drop',
    'Olive Oil': 'olive',
    Meat: 'shield',
  };

  return (
    <span style={{ width: 64, height: 64, borderRadius: '50%', background: '#dce9e2', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
      {renderGlyph(typeMap[category] || 'leaf', 28, '#1d6c45')}
    </span>
  );
}

function renderGlyph(icon, size, color) {
  const s = { width: size, height: size };
  const base = { fill: 'none', stroke: color, strokeWidth: 1.9, strokeLinecap: 'round', strokeLinejoin: 'round' };

  switch (icon) {
    case 'leaf':
      return <svg viewBox="0 0 24 24" style={s}><path {...base} d="M20 4C12 4 6 8.5 6 15c0 3 2.3 5 5 5 6.5 0 9-6 9-14Z" /><path {...base} d="M6 15c2.5 0 4.8-1.6 7-4" /></svg>;
    case 'sprout':
      return <svg viewBox="0 0 24 24" style={s}><path {...base} d="M12 20v-7" /><path {...base} d="M12 13c0-4 3-6 7-6 0 4-3 7-7 7Z" /><path {...base} d="M12 13c0-3-2-5-5-5 0 3 2 5 5 5Z" /></svg>;
    case 'apple':
      return <svg viewBox="0 0 24 24" style={s}><path {...base} d="M13 6c1.2-1.5 1.1-3 .8-4-1.7.2-3 1.4-3.5 3" /><path {...base} d="M9.5 8C7 8 5 10.2 5 13.2 5 17 7.6 21 11 21c1 0 1.8-.4 2.6-.4.8 0 1.5.4 2.4.4 3.4 0 4.9-4.2 4.9-7.2 0-3-1.8-5.8-4.6-5.8-1.3 0-2.3.6-3.2.6-.9 0-2-.6-3.1-.6Z" /></svg>;
    case 'grain':
      return <svg viewBox="0 0 24 24" style={s}><path {...base} d="M12 20V4" /><path {...base} d="M12 7c-2 0-3 1.4-3 3" /><path {...base} d="M12 10c2 0 3 1.4 3 3" /><path {...base} d="M12 13c-2 0-3 1.4-3 3" /><path {...base} d="M12 16c2 0 3 1.4 3 3" /></svg>;
    case 'bottle':
      return <svg viewBox="0 0 24 24" style={s}><path {...base} d="M10 3h4" /><path {...base} d="M11 3v4l-3 4v7c0 1.1.9 2 2 2h4c1.1 0 2-.9 2-2v-7l-3-4V3" /></svg>;
    case 'drop':
      return <svg viewBox="0 0 24 24" style={s}><path {...base} d="M12 3c3.5 4 6 7.2 6 10a6 6 0 0 1-12 0c0-2.8 2.5-6 6-10Z" /></svg>;
    case 'olive':
      return <svg viewBox="0 0 24 24" style={s}><ellipse {...base} cx="12" cy="14" rx="4.2" ry="6" /><path {...base} d="M11 7c1-1.8 2.7-2.7 5-2.7" /><path {...base} d="M8 10c-1.6 0-2.8-.9-3.4-2.4" /></svg>;
    case 'shield':
      return <svg viewBox="0 0 24 24" style={s}><path {...base} d="M12 3 5.5 6v5.5c0 4.7 2.6 7.7 6.5 9.5 3.9-1.8 6.5-4.8 6.5-9.5V6L12 3Z" /></svg>;
    default:
      return <svg viewBox="0 0 24 24" style={s}><path {...base} d="M20 4C12 4 6 8.5 6 15c0 3 2.3 5 5 5 6.5 0 9-6 9-14Z" /><path {...base} d="M6 15c2.5 0 4.8-1.6 7-4" /></svg>;
  }
}

function getImageSrc(imageUrl, apiBase) {
  if (!imageUrl) {
    return '';
  }

  if (/^https?:\/\//i.test(imageUrl)) {
    return imageUrl;
  }

  return `${apiBase}${imageUrl.startsWith('/') ? imageUrl : `/${imageUrl}`}`;
}

const G = '#2a7a4f';
const styles = {
  page: { fontFamily: 'Segoe UI, sans-serif', background: '#f8faf7', minHeight: '100vh' },
  green: { color: G },
  nav: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 40px', background: '#fff', borderBottom: '1px solid #e4ede8', position: 'sticky', top: 0, zIndex: 100 },
  logoLink: { textDecoration: 'none', color: 'inherit' },
  logo: { fontSize: 18, fontWeight: 700, color: '#1a1a1a' },
  navCenter: { display: 'flex', alignItems: 'center', gap: 30, flex: 1, justifyContent: 'center' },
  navLink: { textDecoration: 'none', color: '#888', fontSize: 14, fontWeight: 500 },
  navName: { fontSize: 14, color: '#555', fontWeight: 500 },
  navRight: { display: 'flex', alignItems: 'center', gap: 12 },
  btnNav: { background: 'transparent', color: '#555', padding: '6px 12px', borderRadius: 6, fontSize: 13, fontWeight: 600, border: '1px solid #ddd', cursor: 'pointer' },
  btnSignUp: { background: G, color: '#fff', padding: '6px 12px', borderRadius: 6, fontSize: 13, fontWeight: 600, border: 'none', cursor: 'pointer' },
  btnLogout: { background: 'transparent', color: '#e53e3e', padding: '6px 14px', borderRadius: 6, fontSize: 13, fontWeight: 600, border: '1.5px solid #e53e3e', cursor: 'pointer' },

  modalOverlay: { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 },
modal: { background: '#fff', borderRadius: 16, padding: 32, width: '100%', maxWidth: 400 },
modalTitle: { fontSize: 20, fontWeight: 700, color: '#1a1a1a', marginBottom: 8 },
modalProduct: { fontSize: 16, fontWeight: 600, color: '#333', marginBottom: 4 },
modalPrice: { fontSize: 14, color: '#888', marginBottom: 20 },
totalRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: '16px 0', fontSize: 15 },
totalPrice: { fontSize: 20, fontWeight: 700, color: G },
orderMsg: { background: '#eaf6f1', color: G, padding: '10px 14px', borderRadius: 8, marginBottom: 12, fontWeight: 600 },
modalButtons: { display: 'flex', gap: 12, marginTop: 16 },
btnCancel: { flex: 1, padding: '11px', borderRadius: 8, border: '1.5px solid #dde', background: '#fff', fontSize: 14, fontWeight: 600, cursor: 'pointer' },
btnConfirm: { flex: 1, padding: '11px', borderRadius: 8, border: 'none', background: G, color: '#fff', fontSize: 14, fontWeight: 600, cursor: 'pointer' },
field: { marginBottom: 16 },
label: { display: 'block', fontSize: 13, fontWeight: 600, color: '#333', marginBottom: 6 },
input: { width: '100%', padding: '10px 14px', borderRadius: 8, border: '1.5px solid #dde', fontSize: 14, boxSizing: 'border-box' },

  container: { maxWidth: 1100, margin: '0 auto', padding: '40px 24px' },
  title: { fontSize: 28, fontWeight: 700, color: '#1a1a1a', marginBottom: 24 },
  errorMsg: { background: '#fdecec', color: '#b42318', padding: '12px 14px', borderRadius: 8, marginBottom: 18, fontWeight: 600 },

  filterRow: { display: 'flex', gap: 16, marginBottom: 32, flexWrap: 'wrap' },
  searchInput: { flex: 1, minWidth: 200, padding: '10px 16px', borderRadius: 8, border: '1.5px solid #dde', fontSize: 14 },
  select: { padding: '10px 16px', borderRadius: 8, border: '1.5px solid #dde', fontSize: 14, background: '#fff' },

  empty: { textAlign: 'center', color: '#aaa', padding: '60px 0', fontSize: 16 },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 24 },

  card: { background: '#fff', border: '1px solid #e4ede8', borderRadius: 14, overflow: 'hidden' },
  cardImg: { background: '#f0f7f3', display: 'flex', alignItems: 'center', justifyContent: 'center', height: 140 },
  cardBody: { padding: '16px 20px' },
  categoryBadge: { display: 'inline-block', background: '#eaf6f1', color: G, fontSize: 11, fontWeight: 700, padding: '3px 10px', borderRadius: 20, marginBottom: 8 },
  productName: { fontSize: 16, fontWeight: 700, color: '#1a1a1a', margin: '0 0 4px' },
  farmerName: { fontSize: 12, color: '#888', margin: '0 0 8px' },
  description: { fontSize: 13, color: '#666', lineHeight: 1.5, margin: '0 0 12px' },
  cardFooter: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  price: { fontSize: 16, fontWeight: 700, color: G },
  quantity: { fontSize: 12, color: '#aaa' },
  btnOrder: { width: '100%', padding: '10px', background: G, color: '#fff', border: 'none', borderRadius: 8, fontSize: 14, fontWeight: 600, cursor: 'pointer' },
};

export default ProductsPage;