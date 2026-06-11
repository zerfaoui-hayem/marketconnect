import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import SiteFooter from '../components/SiteFooter';

function AboutPage() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || 'null');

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
          <Link to="/farmers" style={styles.navLink}>Farmers</Link>
          <Link to="/about" style={styles.navLinkActive}>About</Link>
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
        <div style={styles.heroIcon}>
          <svg viewBox="0 0 24 24" width="36" height="36" fill="none" stroke="#1d6c45" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
            <path d="M20 4C12 4 6 8.5 6 15c0 3 2.3 5 5 5 6.5 0 9-6 9-14Z" />
            <path d="M6 15c2.5 0 4.8-1.6 7-4" />
          </svg>
        </div>
        <h1 style={styles.title}>About MarketConnect</h1>
        <p style={styles.subtitle}>
          MarketConnect is a digital marketplace connecting local farmers directly with buyers, restaurants, and retailers.
          We remove unnecessary middlemen, support fair pricing, and make fresh produce easier to access.
        </p>
      </section>

      <section style={styles.section}>
        <div style={styles.grid2}>
          <article style={styles.infoCard}>
            <h2 style={styles.cardTitle}>Our Mission</h2>
            <p style={styles.cardText}>
              Build a transparent marketplace where farmers can sell directly and earn more while buyers get fresh products at fair prices.
            </p>
          </article>
          <article style={styles.infoCard}>
            <h2 style={styles.cardTitle}>Our Vision</h2>
            <p style={styles.cardText}>
              A sustainable food system where every farmer has equal access to markets and every household can buy trusted local produce.
            </p>
          </article>
        </div>
      </section>

      <section style={styles.sectionAlt}>
        <h2 style={styles.sectionTitle}>How It Works</h2>
        <div style={styles.stepsGrid}>
          {[
            { n: '1', title: 'Farmers List Products', text: 'Farmers create profiles and upload products with photos, prices, and quantities.' },
            { n: '2', title: 'Buyers Browse & Order', text: 'Buyers search the catalog, add products to cart, and place orders directly.' },
            { n: '3', title: 'Direct Delivery', text: 'Orders are processed without middlemen for faster, fairer delivery.' },
          ].map((step) => (
            <article key={step.n} style={styles.stepCard}>
              <div style={styles.stepNumber}>{step.n}</div>
              <h3 style={styles.stepTitle}>{step.title}</h3>
              <p style={styles.stepText}>{step.text}</p>
            </article>
          ))}
        </div>
      </section>

      <SiteFooter />
    </div>
  );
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
  hero: { maxWidth: 1000, margin: '0 auto', textAlign: 'center', padding: '64px 24px 28px' },
  heroIcon: { width: 74, height: 74, borderRadius: '50%', margin: '0 auto 16px', background: '#dce9e2', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 42, lineHeight: 1.1, margin: '0 0 14px', color: '#102018' },
  subtitle: { fontSize: 18, lineHeight: 1.7, color: '#5c6e66', maxWidth: 920, margin: '0 auto' },
  section: { padding: '20px 24px 10px' },
  grid2: { maxWidth: 1100, margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 18 },
  infoCard: { background: '#fff', border: '1px solid #dce8e1', borderRadius: 16, padding: 28, boxShadow: '0 10px 30px rgba(16, 32, 24, 0.04)' },
  cardTitle: { fontSize: 24, margin: '0 0 10px', color: '#101814' },
  cardText: { fontSize: 16, color: '#50625b', lineHeight: 1.7, margin: 0 },
  sectionAlt: { padding: '40px 24px 64px' },
  sectionTitle: { fontSize: 30, fontWeight: 800, textAlign: 'center', marginBottom: 24, color: '#102018' },
  stepsGrid: { maxWidth: 1100, margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 18 },
  stepCard: { background: '#fff', border: '1px solid #dce8e1', borderRadius: 16, padding: 28, textAlign: 'center', boxShadow: '0 10px 30px rgba(16, 32, 24, 0.04)' },
  stepNumber: { width: 52, height: 52, borderRadius: '50%', background: G, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px', fontSize: 24, fontWeight: 800 },
  stepTitle: { fontSize: 18, margin: '0 0 10px', color: '#101814' },
  stepText: { fontSize: 15, color: '#50625b', lineHeight: 1.6, margin: 0 },
};

export default AboutPage;
