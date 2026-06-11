import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import heroBg from '../hero.png.png';

function HomePage() {
    const user = JSON.parse(localStorage.getItem('user'));
  const navigate = useNavigate();
  const [categoryCards, setCategoryCards] = useState([]);
  const API_BASE = `http://${window.location.hostname}:5000`;

  useEffect(() => {
    fetch(`${API_BASE}/api/products`)
      .then((res) => res.json())
      .then((data) => {
        const rows = data;
        const counts = rows.reduce((acc, product) => {
          const key = String(product.category || '').trim();
          if (!key || key === 'Meat') return acc;
          acc[key] = (acc[key] || 0) + 1;
          return acc;
        }, {});

        const iconMap = {
          Vegetables: 'leaf',
          Fruits: 'apple',
          Grains: 'grain',
          Dairy: 'bottle',
          Herbs: 'sprout',
          Honey: 'drop',
          'Olive Oil': 'olive',
        };

        const ordered = ['Vegetables', 'Fruits', 'Grains', 'Dairy', 'Herbs', 'Honey', 'Olive Oil']
          .filter((name) => counts[name] > 0)
          .map((name) => ({
            icon: iconMap[name] || 'leaf',
            name,
            count: `${counts[name]} products`,
          }));

        setCategoryCards(ordered);
      })
      .catch(() => setCategoryCards([]));
  }, [API_BASE]);

const handleLogout = () => {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  window.location.href = '/';
};
  return (
    <div style={styles.container}>

      {/* NAVBAR */}
      <nav style={styles.nav}>
  <div style={styles.logoRow}>
    <Link to="/" style={styles.logoText}>
      Market<span style={styles.green}>Connect</span>
    </Link>
  </div>
  <div style={styles.navLinks}>
    <Link to="/products" style={styles.navLink}>Products</Link>
    <Link to="/farmers" style={styles.navLink}>Farmers</Link>
    <Link to="/about" style={styles.navLink}>About</Link>
  </div>
  <div style={styles.navRight}>
    {user ? (
      <>
        <span style={styles.navLink}>Hi, {user.firstname}</span>
        <button style={styles.btnNav} onClick={() => window.location.href = user.role === 'farmer' ? '/farmer-dashboard' : '/buyer-dashboard'}>
          My Dashboard
        </button>
        <button style={styles.btnLogout} onClick={handleLogout}>Logout</button>
      </>
    ) : (
      <>
        <a href="/login" style={styles.loginLink}>Login</a>
        <button style={styles.btnNav} onClick={() => window.location.href='/register'}>Sign Up</button>
      </>
    )}
  </div>
</nav>

      {/* HERO */}
      <div style={styles.hero}>
        <div style={styles.heroOverlay}>
          <h1 style={styles.heroTitle}>Farm Fresh,<br />Delivered Direct</h1>
          <p style={styles.heroSub}>Connect directly with local farmers. Buy fresh produce at fair prices while supporting sustainable agriculture.</p>
          <div style={styles.heroButtons}>
            <button style={styles.btnHeroPrimary} onClick={() => navigate('/products')}>Browse Products →</button>
            <button
              style={styles.btnHeroSecondary}
              onClick={() => navigate(user && user.role === 'farmer' ? '/farmer-dashboard' : '/register?role=farmer')}
            >
              Start Selling
            </button>
          </div>
        </div>
      </div>

      {/* STATS BAR */}
      <div style={styles.statsBar}>
        {[
          { icon: 'leaf', label: 'Direct Farm Access' },
          { icon: 'handshake', label: 'No Middlemen' },
          { icon: 'coin', label: 'Fair Pricing' },
          { icon: 'box', label: 'Fresh Delivery' },
        ].map((s, i) => (
          <div key={i} style={styles.statItem}>
            <div style={styles.statNumber}>{renderIconBadge(s.icon, 52, 22, 'rgba(255,255,255,0.22)', '#ffffff')}</div>
            <div style={styles.statLabel}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* CATEGORIES */}
      <div style={styles.section}>
        <h2 style={styles.sectionTitle}>Shop by Category</h2>
        <div style={styles.categoryGrid}>
          {categoryCards.map((cat, i) => (
            <button
              key={i}
              type="button"
              style={styles.categoryCard}
              onClick={() => navigate(`/products?category=${encodeURIComponent(cat.name)}`)}
            >
              <div style={styles.catIcon}>{renderIconBadge(cat.icon, 52, 22, '#dce9e2', '#1d6c45')}</div>
              <div style={styles.catName}>{cat.name}</div>
              <div style={styles.catCount}>{cat.count}</div>
            </button>
          ))}
        </div>
      </div>

      {/* WHY US */}
      <div style={styles.whySection}>
        <h2 style={styles.sectionTitle}>Why Choose MarketConnect?</h2>
        <div style={styles.whyGrid}>
          {[
            { icon: 'sprout', title: 'Fresh & Organic', text: 'Direct from farm to your table. No middlemen, no long storage.' },
            { icon: 'chart', title: 'Fair Prices', text: 'Farmers earn more, buyers pay less. Transparent pricing for all.' },
            { icon: 'shield', title: 'Verified Farmers', text: 'All farmers are verified. Quality guaranteed with reviews & ratings.' },
          ].map((w, i) => (
            <div key={i} style={styles.whyCard}>
              <div style={styles.whyIcon}>{renderIconBadge(w.icon, 52, 22, '#dce9e2', '#1d6c45')}</div>
              <h3 style={styles.whyTitle}>{w.title}</h3>
              <p style={styles.whyText}>{w.text}</p>
            </div>
          ))}
        </div>
      </div>

      {/* CTA BANNER */}
      <div style={styles.ctaBanner}>
        <h2 style={styles.ctaTitle}>Join Our Growing Community</h2>
        <p style={styles.ctaText}>Whether you're a farmer looking to sell or a buyer seeking fresh produce, MarketConnect is for you.</p>
        <button style={styles.btnCta} onClick={() => navigate('/register')}>Get Started</button>
      </div>

      {/* FOOTER */}
      <footer style={styles.footer}>
        <div style={styles.footerGrid}>
          <div>
            <div style={styles.footerLogo}>Market<span style={styles.green}>Connect</span></div>
            <p style={styles.footerDesc}>Connecting local farmers directly with buyers. Fresh, fair, and sustainable.</p>
          </div>
          <div>
            <div style={styles.footerHead}>Quick Links</div>
            <div style={styles.footerLinksColumn}>
              <Link to="/products" style={styles.footerLink}>Products</Link>
              <Link to="/farmers" style={styles.footerLink}>Farmers</Link>
              <Link to="/about" style={styles.footerLink}>About Us</Link>
            </div>
          </div>
          <div>
            <div style={styles.footerHead}>For Farmers</div>
            <div style={styles.footerLinksColumn}>
              <Link to="/register?role=farmer" style={styles.footerLink}>Start Selling</Link>
              <Link to="/about" style={styles.footerLink}>How It Works</Link>
            </div>
          </div>
          <div>
            <div style={styles.footerHead}>Contact</div>
            <div style={styles.footerLinksColumn}>
              <a href="mailto:support@marketconnect.dz" style={styles.footerLink}>support@marketconnect.dz</a>
              <a href="https://www.google.com/maps?q=Annaba,+Algeria" target="_blank" rel="noreferrer" style={styles.footerLink}>Annaba, Algeria</a>
            </div>
          </div>
        </div>
        <div style={styles.footerBottom}>© 2026 MarketConnect. All rights reserved.</div>
      </footer>

    </div>
  );
}

function renderIconBadge(icon, size, glyphSize, bg, color) {
  return (
    <span style={{ width: size, height: size, borderRadius: '50%', background: bg, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
      {renderGlyph(icon, glyphSize, color)}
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
    case 'handshake':
      return <svg viewBox="0 0 24 24" style={s}><path {...base} d="M7 13l3 3c.6.6 1.6.6 2.2 0l1.8-1.8" /><path {...base} d="M3 10l4-3c1-.8 2.5-.8 3.4.1l2 2" /><path {...base} d="M21 10l-4-3c-1-.8-2.5-.8-3.4.1l-2 2" /><path {...base} d="M14 14l1.6 1.6c.6.6 1.6.6 2.2 0l3.2-3.2" /></svg>;
    case 'coin':
      return <svg viewBox="0 0 24 24" style={s}><circle {...base} cx="12" cy="12" r="8" /><path {...base} d="M9.3 10.2c0-1.1 1-1.9 2.6-1.9 1.4 0 2.4.7 2.4 1.7 0 2.3-5 1.2-5 3.8 0 1.1 1 1.9 2.7 1.9 1.5 0 2.6-.8 2.6-2" /></svg>;
    case 'box':
      return <svg viewBox="0 0 24 24" style={s}><path {...base} d="M3 8.5 12 4l9 4.5-9 4.5-9-4.5Z" /><path {...base} d="M3 8.5V16l9 4 9-4V8.5" /><path {...base} d="M12 13v7" /></svg>;
    case 'chart':
      return <svg viewBox="0 0 24 24" style={s}><path {...base} d="M4 19V5" /><path {...base} d="M4 19h16" /><path {...base} d="m7 14 4-4 3 3 4-5" /></svg>;
    case 'shield':
      return <svg viewBox="0 0 24 24" style={s}><path {...base} d="M12 3 5.5 6v5.5c0 4.7 2.6 7.7 6.5 9.5 3.9-1.8 6.5-4.8 6.5-9.5V6L12 3Z" /></svg>;
    default:
      return <svg viewBox="0 0 24 24" style={s}><path {...base} d="M20 4C12 4 6 8.5 6 15c0 3 2.3 5 5 5 6.5 0 9-6 9-14Z" /><path {...base} d="M6 15c2.5 0 4.8-1.6 7-4" /></svg>;
  }
}

const G = '#2a7a4f';
const styles = {
  container: { fontFamily: 'Segoe UI, sans-serif', background: '#f8faf7', minHeight: '100vh' },
  green: { color: G },

  nav: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 40px', background: '#fff', borderBottom: '1px solid #e4ede8', position: 'sticky', top: 0, zIndex: 100 },
  logoRow: {},
  logoText: { fontSize: 20, fontWeight: 700, color: '#1a1a1a', textDecoration: 'none' },
  navLinks: { display: 'flex', gap: 32 },
  navLink: { background: 'transparent', border: 'none', color: '#555', fontSize: 14, padding: 0, cursor: 'pointer' },
  navRight: { display: 'flex', alignItems: 'center', gap: 16 },
  loginLink: { background: 'transparent', border: 'none', color: '#333', fontSize: 14, padding: 0, cursor: 'pointer' },
  btnNav: { background: G, color: '#fff', padding: '8px 20px', borderRadius: 8, fontSize: 14, fontWeight: 600, border: 'none', cursor: 'pointer' },
  btnLogout: { background: 'transparent', color: '#e53e3e', padding: '8px 16px', borderRadius: 8, fontSize: 14, fontWeight: 600, border: '1.5px solid #e53e3e', cursor: 'pointer' },

  hero: { backgroundImage: `linear-gradient(rgba(0,0,0,0.35),rgba(0,0,0,0.35)), url(${heroBg})`, backgroundSize: 'cover', backgroundPosition: 'center', minHeight: 420, display: 'flex', alignItems: 'center' },
  heroOverlay: { padding: '60px 60px' },
  heroTitle: { fontSize: 44, fontWeight: 800, color: '#fff', margin: '0 0 16px', lineHeight: 1.2 },
  heroSub: { fontSize: 16, color: 'rgba(255,255,255,0.9)', maxWidth: 480, lineHeight: 1.6, margin: '0 0 28px' },
  heroButtons: { display: 'flex', gap: 14, flexWrap: 'wrap' },
  btnHeroPrimary: { background: G, color: '#fff', padding: '13px 28px', borderRadius: 8, fontSize: 15, fontWeight: 600, border: 'none', cursor: 'pointer' },
  btnHeroSecondary: { background: 'rgba(255,255,255,0.15)', color: '#fff', padding: '13px 28px', borderRadius: 8, fontSize: 15, fontWeight: 600, border: '1.5px solid rgba(255,255,255,0.6)', cursor: 'pointer' },

  statsBar: { background: G, display: 'flex', justifyContent: 'space-around', padding: '28px 40px' },
  statItem: { textAlign: 'center' },
  statNumber: { display: 'inline-flex', marginBottom: 8 },
  statLabel: { fontSize: 13, color: 'rgba(255,255,255,0.85)', marginTop: 4 },

  section: { padding: '56px 40px', maxWidth: 1100, margin: '0 auto' },
  sectionTitle: { fontSize: 26, fontWeight: 700, textAlign: 'center', marginBottom: 32, color: '#1a1a1a' },
  categoryGrid: { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16 },
  categoryCard: { background: '#fff', border: '1px solid #e4ede8', borderRadius: 14, padding: '24px 16px', textAlign: 'center', cursor: 'pointer', width: '100%' },
  catIcon: { marginBottom: 12, display: 'inline-flex' },
  catName: { fontSize: 15, fontWeight: 600, color: '#1a1a1a', marginBottom: 4 },
  catCount: { fontSize: 13, color: '#888' },

  whySection: { background: '#fff', padding: '56px 40px' },
  whyGrid: { display: 'flex', gap: 24, maxWidth: 1000, margin: '0 auto', flexWrap: 'wrap' },
  whyCard: { flex: 1, minWidth: 220, border: '1px solid #e4ede8', borderRadius: 14, padding: 28, textAlign: 'center' },
  whyIcon: { marginBottom: 12, display: 'inline-flex' },
  whyTitle: { fontSize: 16, fontWeight: 700, marginBottom: 10, color: '#1a1a1a' },
  whyText: { fontSize: 14, color: '#666', lineHeight: 1.6 },

  ctaBanner: { background: G, padding: '56px 40px', textAlign: 'center' },
  ctaTitle: { fontSize: 28, fontWeight: 800, color: '#fff', marginBottom: 12 },
  ctaText: { fontSize: 15, color: 'rgba(255,255,255,0.9)', marginBottom: 28, maxWidth: 500, margin: '0 auto 28px' },
  btnCta: { background: '#f0a500', color: '#1a1a1a', padding: '14px 36px', borderRadius: 30, fontSize: 16, fontWeight: 700, border: 'none', cursor: 'pointer' },

  footer: { background: '#f1f5f2', padding: '48px 40px 0' },
  footerGrid: { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 32, maxWidth: 1100, margin: '0 auto', paddingBottom: 40 },
  footerLogo: { fontSize: 18, fontWeight: 700, color: '#1a1a1a', marginBottom: 10 },
  footerDesc: { fontSize: 13, color: '#666', lineHeight: 1.6 },
  footerHead: { fontSize: 14, fontWeight: 700, color: '#1a1a1a', marginBottom: 12 },
  footerLinksColumn: { display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 8 },
  footerLink: { fontSize: 13, color: '#666', cursor: 'pointer', textDecoration: 'none' },
  footerBottom: { borderTop: '1px solid #dde8e0', textAlign: 'center', padding: '20px 0', fontSize: 13, color: '#999' },
};

export default HomePage;