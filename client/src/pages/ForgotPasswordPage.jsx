import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import SiteFooter from '../components/SiteFooter';

function ForgotPasswordPage() {
  const navigate = useNavigate();
  const [phone, setPhone] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const API_BASE = `http://${window.location.hostname}:5000`;

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (newPassword.length < 6) {
      setError('Password must be at least 6 characters.');
      setSuccess('');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      setSuccess('');
      return;
    }

    try {
      setSubmitting(true);
      setError('');
      setSuccess('');

      const response = await fetch(`${API_BASE}/api/auth/forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone, newPassword }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || 'Unable to reset password.');
        return;
      }

      setSuccess('Password reset successfully. Redirecting to login...');
      setTimeout(() => navigate('/login'), 1200);
    } catch {
      setError('Cannot connect to server. Make sure the backend is running.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={styles.page}>
      <nav style={styles.nav}>
        <Link to="/" style={styles.logoText}>Market<span style={styles.green}>Connect</span></Link>
        <Link to="/login" style={styles.backLink}>Back to Login</Link>
      </nav>

      <div style={styles.wrapper}>
        <div style={styles.card}>
          <h2 style={styles.title}>Forgot Password</h2>
          <p style={styles.subtitle}>Enter your phone and set a new password</p>

          <form onSubmit={handleSubmit}>
            <div style={styles.field}>
              <label style={styles.label}>Phone Number *</label>
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                style={styles.input}
                placeholder="0638952169"
                required
              />
            </div>

            <div style={styles.field}>
              <label style={styles.label}>New Password *</label>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                style={styles.input}
                placeholder="At least 6 characters"
                required
              />
            </div>

            <div style={styles.field}>
              <label style={styles.label}>Confirm Password *</label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                style={styles.input}
                placeholder="Repeat new password"
                required
              />
            </div>

            {error && <p style={styles.error}>{error}</p>}
            {success && <p style={styles.success}>{success}</p>}

            <button type="submit" style={styles.btnSubmit} disabled={submitting}>
              {submitting ? 'Updating...' : 'Reset Password'}
            </button>
          </form>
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

  field: { marginBottom: 16 },
  label: { display: 'block', fontSize: 13, fontWeight: 600, color: '#333', marginBottom: 6 },
  input: { width: '100%', padding: '11px 14px', borderRadius: 8, border: '1.5px solid #dde', fontSize: 14, outline: 'none', boxSizing: 'border-box' },

  error: { margin: '6px 0 10px', color: '#b42318', fontSize: 13 },
  success: { margin: '6px 0 10px', color: G, fontSize: 13, fontWeight: 600 },

  btnSubmit: { width: '100%', padding: '13px', background: G, color: '#fff', border: 'none', borderRadius: 10, fontSize: 15, fontWeight: 700, cursor: 'pointer', marginTop: 4 },
};

export default ForgotPasswordPage;
