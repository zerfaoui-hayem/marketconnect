import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import SiteFooter from '../components/SiteFooter';

function FarmersPage() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || 'null');
  const [farmers, setFarmers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const API_BASE = `http://${window.location.hostname}:5000`;

  useEffect(() => {
    setLoading(true);
    fetch(`${API_BASE}/api/auth/farmers`)
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.message || 'Unable to load farmers.');
        }
        return data;
      })
      .then((data) => {
        setFarmers(data);
        setError('');
      })
      .catch((err) => {
        setFarmers([]);
        setError(err.message || 'Unable to load farmers.');
      })
      .finally(() => setLoading(false));
  }, [API_BASE]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/');
  };

  return (
    <div style={styles.page}>
      <nav style={styles.nav}>
        <div style={styles.logoRow}>
          <Link to="/" style={styles.logo}>Market<span style={styles.green}>Connect</span></Link>
        </div>
        <div style={styles.navCenter}>
          <Link to="/products" style={styles.navLink}>Products</Link>
          <Link to="/farmers" style={styles.navLinkActive}>Farmers</Link>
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

      <section style={styles.hero}>
        <div style={styles.heroContent}>
          <p style={styles.kicker}>Our Farmers</p>
          <h1 style={styles.title}>Meet the people behind the produce</h1>
          <p style={styles.subtitle}>
            MarketConnect brings you closer to local farmers, their stories, their land, and the products they grow with care.
          </p>
        </div>
      </section>

      <section style={styles.section}>
        {loading ? (
          <p style={styles.empty}>Loading farmers...</p>
        ) : error ? (
          <p style={styles.error}>{error}</p>
        ) : farmers.length === 0 ? (
          <p style={styles.empty}>No farmers found yet.</p>
        ) : (
          <div style={styles.cardGrid}>
            {farmers.map((farmer) => {
              const initials = `${(farmer.firstname || '').charAt(0)}${(farmer.lastname || '').charAt(0)}`.toUpperCase();
              return (
                <article key={farmer.id} style={styles.card}>
                  <div style={styles.avatar}>{initials || 'FR'}</div>
                  <h3 style={styles.cardTitle}>{farmer.firstname} {farmer.lastname}</h3>
                  <p style={styles.cardText}>Registered local farmer on MarketConnect.</p>
                  <div style={styles.metaRow}>
                    <span style={styles.metaItem}>
                      <span style={styles.metaIcon}>{renderIconBadge('star')}</span>
                      <span style={styles.rating}>{farmer.average_rating ?? 'N/A'}</span>
                    </span>
                    <span style={styles.metaItem}>
                      <span style={styles.metaIcon}>{renderIconBadge('chart')}</span>
                      <span style={styles.sales}>{Number(farmer.sales || 0)} sales</span>
                    </span>
                  </div>
                  <button style={styles.profileBtn} onClick={() => navigate(`/products?farmerId=${farmer.id}`)}>View Products</button>
                </article>
              );
            })}
          </div>
        )}
      </section>

      <SiteFooter />
    </div>
  );
}

function renderIconBadge(icon) {
  return (
    <span style={{ width: 34, height: 34, borderRadius: '50%', background: '#dce9e2', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
      {renderGlyph(icon, 15, '#1d6c45')}
    </span>
  );
}

function renderGlyph(icon, size, color) {
  const s = { width: size, height: size };
  const base = { fill: 'none', stroke: color, strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' };

  if (icon === 'star') {
    return <svg viewBox="0 0 24 24" style={s}><path {...base} d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3 6.4 20.2l1.1-6.2L3 9.6l6.2-.9L12 3Z" /></svg>;
  }

  return <svg viewBox="0 0 24 24" style={s}><path {...base} d="M4 19V5" /><path {...base} d="M4 19h16" /><path {...base} d="m7 14 4-4 3 3 4-5" /></svg>;
}

const G = '#2a7a4f';
const styles = {
  page: { minHeight: '100vh', background: '#f8faf7', fontFamily: 'Segoe UI, sans-serif' },
  nav: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 40px', background: '#fff', borderBottom: '1px solid #e4ede8', position: 'sticky', top: 0, zIndex: 20 },
  logoRow: {},
  logo: { fontSize: 20, fontWeight: 700, color: '#1a1a1a', textDecoration: 'none' },
  green: { color: G },
  navCenter: { display: 'flex', alignItems: 'center', gap: 30, flex: 1, justifyContent: 'center' },
  navLink: { textDecoration: 'none', color: '#555', fontSize: 14, fontWeight: 500 },
  navLinkActive: { textDecoration: 'none', color: G, fontSize: 14, fontWeight: 700 },
  navRight: { display: 'flex', alignItems: 'center', gap: 14 },
  navName: { fontSize: 14, color: '#555', fontWeight: 500 },
  btnNav: { background: G, color: '#fff', padding: '8px 18px', borderRadius: 8, fontSize: 13, fontWeight: 600, border: 'none', cursor: 'pointer' },
  btnSignUp: { background: G, color: '#fff', padding: '8px 18px', borderRadius: 8, fontSize: 13, fontWeight: 600, border: 'none', cursor: 'pointer' },
  btnLogout: { background: 'transparent', color: '#e53e3e', padding: '8px 16px', borderRadius: 8, fontSize: 13, fontWeight: 600, border: '1.5px solid #e53e3e', cursor: 'pointer' },
  hero: { padding: '54px 24px 18px' },
  heroContent: { maxWidth: 960, margin: '0 auto', textAlign: 'center' },
  kicker: { fontSize: 14, fontWeight: 700, color: G, marginBottom: 8, letterSpacing: 1.1, textTransform: 'uppercase' },
  title: { fontSize: 42, lineHeight: 1.1, margin: '0 0 14px', color: '#102018' },
  subtitle: { maxWidth: 760, margin: '0 auto', fontSize: 17, lineHeight: 1.7, color: '#5c6e66' },
  section: { padding: '28px 24px 60px' },
  empty: { textAlign: 'center', color: '#7b8c84', fontSize: 15, padding: '30px 0' },
  error: { textAlign: 'center', color: '#b42318', fontSize: 15, padding: '30px 0' },
  cardGrid: { maxWidth: 1100, margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 18 },
  card: { background: '#fff', border: '1px solid #dce8e1', borderRadius: 14, padding: 24, textAlign: 'center', boxShadow: '0 10px 30px rgba(16, 32, 24, 0.04)' },
  avatar: { width: 82, height: 82, borderRadius: '50%', margin: '0 auto 18px', background: '#d8e9de', color: '#16412f', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28, fontWeight: 800 },
  cardTitle: { fontSize: 22, margin: '0 0 8px', color: '#101814' },
  cardText: { fontSize: 15, lineHeight: 1.6, color: '#50625b', minHeight: 55 },
  metaRow: { display: 'flex', justifyContent: 'center', gap: 20, alignItems: 'center', margin: '16px 0 18px', color: '#1a1a1a' },
  metaItem: { display: 'inline-flex', alignItems: 'center', gap: 8 },
  metaIcon: { display: 'inline-flex' },
  rating: { fontSize: 14, fontWeight: 700, color: '#1a1a1a' },
  sales: { fontSize: 14, color: '#607067' },
  profileBtn: { width: '100%', padding: '12px 16px', borderRadius: 10, border: '1px solid #dce8e1', background: '#fff', color: '#1a1a1a', fontSize: 15, fontWeight: 600, cursor: 'pointer' },
};

export default FarmersPage;
