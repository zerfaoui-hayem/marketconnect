import React from 'react';
import { Link, useNavigate } from 'react-router-dom';

function SiteFooter() {
  const navigate = useNavigate();

  return (
    <>
      <section style={styles.ctaBanner}>
        <h2 style={styles.ctaTitle}>Join Our Growing Community</h2>
        <p style={styles.ctaText}>
          Whether you're a farmer looking to sell or a buyer seeking fresh produce,
          MarketConnect is for you.
        </p>
        <button style={styles.btnCta} onClick={() => navigate('/register')}>Get Started</button>
      </section>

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
    </>
  );
}

const G = '#2a7a4f';
const styles = {
  green: { color: G },
  ctaBanner: { background: G, padding: '56px 40px', textAlign: 'center', marginTop: 40 },
  ctaTitle: { fontSize: 28, fontWeight: 800, color: '#fff', marginBottom: 12 },
  ctaText: { fontSize: 15, color: 'rgba(255,255,255,0.9)', maxWidth: 560, margin: '0 auto 28px' },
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

export default SiteFooter;
