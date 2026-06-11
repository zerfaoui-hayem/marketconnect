import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import SiteFooter from '../components/SiteFooter';

function LoginPage() {
  const [form, setForm] = useState({ phone: '', password: '' });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
  e.preventDefault();
  try {
    const API_BASE = `http://${window.location.hostname}:5000`;
    const response = await fetch(`${API_BASE}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form)
    });
    const data = await response.json();
    if (response.ok) {
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      if (data.user.role === 'admin') {
  window.location.href = '/admin';
} else if (data.user.role === 'farmer') {
  window.location.href = '/farmer-dashboard';
} else {
  window.location.href = '/buyer-dashboard';
}
    } else {
      alert(data.message);
    }
  } catch (err) {
    alert('Cannot connect to server. Make sure the backend is running.');
  }
};

  return (
    <div style={styles.page}>

      <nav style={styles.nav}>
        <Link to="/" style={styles.logoText}>Market<span style={styles.green}>Connect</span></Link>
        <Link to="/" style={styles.backLink}>← Back to Home</Link>
      </nav>

      <div style={styles.wrapper}>
        <div style={styles.card}>

          <h2 style={styles.title}>Welcome Back</h2>
          <p style={styles.subtitle}>Sign in to your MarketConnect account</p>

          <form onSubmit={handleSubmit}>
            <div style={styles.field}>
              <label style={styles.label}>Phone Number *</label>
              <input
                name="phone"
                style={styles.input}
                placeholder="+213 000 000 000"
                onChange={handleChange}
                required />
            </div>

            <div style={styles.field}>
              <label style={styles.label}>Password *</label>
              <input
                name="password"
                type="password"
                style={styles.input}
                placeholder="Your password"
                onChange={handleChange}
                required />
              <div style={styles.forgotWrap}>
                <Link to="/forgot-password" style={styles.forgotLink}>Forgot password?</Link>
              </div>
            </div>

            <button type="submit" style={styles.btnSubmit}>Sign In</button>
          </form>

          <p style={styles.registerText}>
            Don't have an account? <Link to="/register" style={styles.registerLink}>Sign up</Link>
          </p>

        </div>
      </div>

      <SiteFooter />
    </div>
  );
}

const G = '#2a7a4f';
const styles = {
  page: { fontFamily: 'Segoe UI, sans-serif', background: '#f8faf7', minHeight: '100vh' },
  green: { color: G },
  nav: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 40px', background: '#fff', borderBottom: '1px solid #e4ede8' },
  logoText: { fontSize: 20, fontWeight: 700, color: '#1a1a1a', textDecoration: 'none' },
  backLink: { textDecoration: 'none', color: '#555', fontSize: 14 },

  wrapper: { display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '64px 24px' },
  card: { background: '#fff', border: '1px solid #e4ede8', borderRadius: 16, padding: '40px 36px', width: '100%', maxWidth: 420 },

  title: { fontSize: 24, fontWeight: 700, color: '#1a1a1a', textAlign: 'center', margin: '0 0 6px' },
  subtitle: { fontSize: 14, color: '#888', textAlign: 'center', marginBottom: 28 },

  field: { marginBottom: 20 },
  label: { display: 'block', fontSize: 13, fontWeight: 600, color: '#333', marginBottom: 6 },
  input: { width: '100%', padding: '11px 14px', borderRadius: 8, border: '1.5px solid #dde', fontSize: 14, outline: 'none', boxSizing: 'border-box' },
  forgotWrap: { marginTop: 8, textAlign: 'right' },
  forgotLink: { color: G, fontSize: 12, fontWeight: 600, textDecoration: 'none' },

  btnSubmit: { width: '100%', padding: '13px', background: G, color: '#fff', border: 'none', borderRadius: 10, fontSize: 15, fontWeight: 700, cursor: 'pointer', marginTop: 4 },

  registerText: { textAlign: 'center', fontSize: 13, color: '#666', marginTop: 20 },
  registerLink: { color: G, fontWeight: 600, textDecoration: 'none' },
};

export default LoginPage;