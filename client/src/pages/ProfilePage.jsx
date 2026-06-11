import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';

function ProfilePage() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || 'null');
  const token = localStorage.getItem('token');

  const [form, setForm] = useState({
    firstname: user?.firstname || '',
    lastname: user?.lastname || '',
    phone: user?.phone || '',
    password: '',
    confirmPassword: ''
  });
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('success');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!user) {
    navigate('/login');
    return null;
  }

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');

    if (form.password && form.password !== form.confirmPassword) {
      setMessageType('error');
      setMessage('Passwords do not match.');
      return;
    }

    try {
      setIsSubmitting(true);
      const body = {
        firstname: form.firstname,
        lastname: form.lastname,
        phone: form.phone,
      };
      if (form.password) body.password = form.password;

      const res = await fetch('http://localhost:5000/api/auth/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(body)
      });

      const data = await res.json();
      if (res.ok) {
        localStorage.setItem('user', JSON.stringify(data.user));
        setMessageType('success');
        setMessage('Profile updated successfully.');
        setForm({ ...form, password: '', confirmPassword: '' });
      } else {
        setMessageType('error');
        setMessage(data.message || 'Unable to update profile.');
      }
    } catch {
      setMessageType('error');
      setMessage('Unable to connect to server.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const dashboard = user.role === 'farmer' ? '/farmer-dashboard' : '/buyer-dashboard';

  return (
    <div style={styles.page}>
      <nav style={styles.nav}>
        <Link to="/" style={styles.logoText}>Market<span style={styles.green}>Connect</span></Link>
        <Link to={dashboard} style={styles.backLink}>← Back to Dashboard</Link>
      </nav>

      <div style={styles.wrapper}>
        <div style={styles.card}>
          <h2 style={styles.title}>Manage Profile</h2>
          <p style={styles.subtitle}>Update your account information</p>

          {message && (
            <div style={messageType === 'error' ? styles.errorMsg : styles.successMsg}>
              {message}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div style={styles.row}>
              <div style={styles.field}>
                <label style={styles.label}>First Name *</label>
                <input name="firstname" style={styles.input} value={form.firstname} onChange={handleChange} required />
              </div>
              <div style={styles.field}>
                <label style={styles.label}>Last Name *</label>
                <input name="lastname" style={styles.input} value={form.lastname} onChange={handleChange} required />
              </div>
            </div>

            <div style={styles.field}>
              <label style={styles.label}>Phone *</label>
              <input name="phone" style={styles.input} value={form.phone} onChange={handleChange} required />
            </div>

            <div style={styles.divider} />
            <p style={styles.passwordNote}>Leave password blank to keep your current password</p>

            <div style={styles.field}>
              <label style={styles.label}>New Password</label>
              <input name="password" type="password" style={styles.input} value={form.password} onChange={handleChange} placeholder="New password" />
            </div>

            <div style={styles.field}>
              <label style={styles.label}>Confirm New Password</label>
              <input name="confirmPassword" type="password" style={styles.input} value={form.confirmPassword} onChange={handleChange} placeholder="Confirm new password" />
            </div>

            <button type="submit" style={styles.btnSubmit} disabled={isSubmitting}>
              {isSubmitting ? 'Saving...' : 'Save Changes'}
            </button>
          </form>
        </div>
      </div>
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
  wrapper: { display: 'flex', justifyContent: 'center', padding: '64px 24px' },
  card: { background: '#fff', border: '1px solid #e4ede8', borderRadius: 16, padding: '40px 36px', width: '100%', maxWidth: 480 },
  title: { fontSize: 24, fontWeight: 700, color: '#1a1a1a', marginBottom: 6 },
  subtitle: { fontSize: 14, color: '#888', marginBottom: 28 },
  successMsg: { background: '#eaf6f1', color: G, padding: '12px 16px', borderRadius: 8, marginBottom: 20, fontWeight: 600 },
  errorMsg: { background: '#fdecec', color: '#b42318', padding: '12px 16px', borderRadius: 8, marginBottom: 20, fontWeight: 600 },
  row: { display: 'flex', gap: 16 },
  field: { flex: 1, marginBottom: 16 },
  label: { display: 'block', fontSize: 13, fontWeight: 600, color: '#333', marginBottom: 6 },
  input: { width: '100%', padding: '10px 14px', borderRadius: 8, border: '1.5px solid #dde', fontSize: 14, boxSizing: 'border-box' },
  divider: { borderTop: '1px solid #e4ede8', margin: '20px 0' },
  passwordNote: { fontSize: 12, color: '#999', marginBottom: 16 },
  btnSubmit: { width: '100%', padding: '13px', background: G, color: '#fff', border: 'none', borderRadius: 10, fontSize: 15, fontWeight: 700, cursor: 'pointer', marginTop: 4 },
};

export default ProfilePage;