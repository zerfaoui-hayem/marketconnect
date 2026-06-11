import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import SiteFooter from '../components/SiteFooter';

function RegisterPage() {
  const initialRole = new URLSearchParams(window.location.search).get('role') === 'farmer' ? 'farmer' : 'buyer';
  const [role, setRole] = useState(initialRole);
  const [form, setForm] = useState({ firstname: '', lastname: '', phone: '', email: '', password: '' });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
  e.preventDefault();
  try {
    const response = await fetch('http://localhost:5000/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...form, role })
    });
    const data = await response.json();
    if (response.ok) {
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      alert('Account created! Welcome ' + data.user.firstname);
if (data.user.role === 'farmer') {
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

          <h2 style={styles.title}>Create Account</h2>
          <p style={styles.subtitle}>Join MarketConnect today</p>

          {/* ROLE SELECTOR */}
          <div style={styles.roleRow}>
            <button
              style={role === 'buyer' ? styles.roleActive : styles.roleInactive}
              onClick={() => setRole('buyer')}>
              🛒 I am a Buyer
            </button>
            <button
              style={role === 'farmer' ? styles.roleActive : styles.roleInactive}
              onClick={() => setRole('farmer')}>
              🌾 I am a Farmer
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            <div style={styles.row}>
              <div style={styles.field}>
                <label style={styles.label}>First Name *</label>
                <input name="firstname" style={styles.input} placeholder="Your first name" onChange={handleChange} required />
              </div>
              <div style={styles.field}>
                <label style={styles.label}>Last Name *</label>
                <input name="lastname" style={styles.input} placeholder="Your last name" onChange={handleChange} required />
              </div>
            </div>

            <div style={styles.field}>
              <label style={styles.label}>Phone Number *</label>
              <input name="phone" style={styles.input} placeholder="+213 000 000 000" onChange={handleChange} required />
            </div>

            <div style={styles.field}>
              <label style={styles.label}>Email (optional)</label>
              <input name="email" type="email" style={styles.input} placeholder="your@email.com" onChange={handleChange} />
            </div>

            <div style={styles.field}>
              <label style={styles.label}>Password *</label>
              <input name="password" type="password" style={styles.input} placeholder="At least 6 characters" onChange={handleChange} required />
              <span style={styles.hint}>Password must be at least 6 characters.</span>
            </div>

            <button type="submit" style={styles.btnSubmit}>Create Account</button>
          </form>

          <p style={styles.loginText}>
            Already have an account? <Link to="/login" style={styles.loginLink}>Sign in</Link>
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

  wrapper: { display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '48px 24px' },
  card: { background: '#fff', border: '1px solid #e4ede8', borderRadius: 16, padding: '40px 36px', width: '100%', maxWidth: 480 },

  title: { fontSize: 24, fontWeight: 700, color: '#1a1a1a', textAlign: 'center', margin: '0 0 6px' },
  subtitle: { fontSize: 14, color: '#888', textAlign: 'center', marginBottom: 24 },

  roleRow: { display: 'flex', gap: 12, marginBottom: 24 },
  roleActive: { flex: 1, padding: '12px', borderRadius: 10, border: `2px solid ${G}`, background: '#eaf6f1', color: G, fontWeight: 700, fontSize: 14, cursor: 'pointer' },
  roleInactive: { flex: 1, padding: '12px', borderRadius: 10, border: '1.5px solid #ddd', background: '#fff', color: '#666', fontWeight: 500, fontSize: 14, cursor: 'pointer' },

  row: { display: 'flex', gap: 12 },
  field: { flex: 1, marginBottom: 18 },
  label: { display: 'block', fontSize: 13, fontWeight: 600, color: '#333', marginBottom: 6 },
  input: { width: '100%', padding: '10px 14px', borderRadius: 8, border: '1.5px solid #dde', fontSize: 14, outline: 'none', boxSizing: 'border-box' },
  hint: { fontSize: 12, color: '#999', marginTop: 4, display: 'block' },

  btnSubmit: { width: '100%', padding: '13px', background: G, color: '#fff', border: 'none', borderRadius: 10, fontSize: 15, fontWeight: 700, cursor: 'pointer', marginTop: 8 },

  loginText: { textAlign: 'center', fontSize: 13, color: '#666', marginTop: 20 },
  loginLink: { color: G, fontWeight: 600, textDecoration: 'none' },
};

export default RegisterPage;