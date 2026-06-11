import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

function AdminDashboard() {
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [products, setProducts] = useState([]);
  const [activeTab, setActiveTab] = useState('stats');
  const API_BASE = `http://${window.location.hostname}:5000`;

  let user = null;
  try { user = JSON.parse(localStorage.getItem('user') || 'null'); } catch { user = null; }

  const getHeaders = () => {
    const token = localStorage.getItem('token');
    return { Authorization: `Bearer ${token}` };
  };

  useEffect(() => {
    if (!user || user.role !== 'admin') {
      navigate('/login');
    }
  }, []);

  useEffect(() => {
    const headers = getHeaders();

    fetch(`${API_BASE}/api/admin/stats`, { headers })
      .then(r => r.json()).then(setStats);
    fetch(`${API_BASE}/api/admin/users`, { headers })
      .then(r => r.json()).then(setUsers);
    fetch(`${API_BASE}/api/admin/products`, { headers })
      .then(r => r.json()).then(setProducts);
  }, []);

  const handleDeleteUser = async (id) => {
    if (!window.confirm('Delete this user?')) return;
    await fetch(`${API_BASE}/api/admin/users/${id}`, { method: 'DELETE', headers: getHeaders() });
    setUsers(users.filter(u => u.id !== id));
  };

  const handleProductStatus = async (id, status) => {
    await fetch(`${API_BASE}/api/admin/products/${id}/status`, {
      method: 'PATCH',
      headers: { ...getHeaders(), 'Content-Type': 'application/json' },
      body: JSON.stringify({ status })
    });
    setProducts(products.map(p => p.id === id ? { ...p, status } : p));
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/');
  };

  return (
    <div style={{ fontFamily: 'sans-serif', minHeight: '100vh', background: '#f5f5f5' }}>
      <nav style={{ background: '#2d6a4f', padding: '1rem 2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ color: 'white', fontWeight: 'bold', fontSize: '1.2rem' }}>MarketConnect Admin</span>
        <button onClick={handleLogout} style={{ background: 'white', color: '#2d6a4f', border: 'none', padding: '0.4rem 1rem', borderRadius: '4px', cursor: 'pointer' }}>Logout</button>
      </nav>

      <div style={{ padding: '2rem' }}>
        <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem' }}>
          {['stats', 'users', 'products'].map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab)}
              style={{ padding: '0.5rem 1.5rem', background: activeTab === tab ? '#2d6a4f' : 'white', color: activeTab === tab ? 'white' : '#2d6a4f', border: '1px solid #2d6a4f', borderRadius: '4px', cursor: 'pointer', textTransform: 'capitalize' }}>
              {tab}
            </button>
          ))}
        </div>

        {activeTab === 'stats' && stats && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem' }}>
            {[['Total Users', stats.totalUsers], ['Total Products', stats.totalProducts], ['Total Orders', stats.totalOrders]].map(([label, value]) => (
              <div key={label} style={{ background: 'white', padding: '2rem', borderRadius: '8px', textAlign: 'center', boxShadow: '0 1px 4px rgba(0,0,0,0.1)' }}>
                <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#2d6a4f' }}>{value}</div>
                <div style={{ color: '#666', marginTop: '0.5rem' }}>{label}</div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'users' && (
          <div style={{ background: 'white', borderRadius: '8px', overflow: 'hidden', boxShadow: '0 1px 4px rgba(0,0,0,0.1)' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead style={{ background: '#2d6a4f', color: 'white' }}>
                <tr>{['Name', 'Phone', 'Email', 'Role', 'Action'].map(h => <th key={h} style={{ padding: '1rem', textAlign: 'left' }}>{h}</th>)}</tr>
              </thead>
              <tbody>
                {users.map(u => (
                  <tr key={u.id} style={{ borderBottom: '1px solid #eee' }}>
                    <td style={{ padding: '0.8rem 1rem' }}>{u.firstname} {u.lastname}</td>
                    <td style={{ padding: '0.8rem 1rem' }}>{u.phone}</td>
                    <td style={{ padding: '0.8rem 1rem' }}>{u.email || '-'}</td>
                    <td style={{ padding: '0.8rem 1rem', textTransform: 'capitalize' }}>{u.role}</td>
                    <td style={{ padding: '0.8rem 1rem' }}>
                      <button onClick={() => handleDeleteUser(u.id)}
                        style={{ background: '#e63946', color: 'white', border: 'none', padding: '0.3rem 0.8rem', borderRadius: '4px', cursor: 'pointer' }}>
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'products' && (
          <div style={{ background: 'white', borderRadius: '8px', overflow: 'hidden', boxShadow: '0 1px 4px rgba(0,0,0,0.1)' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead style={{ background: '#2d6a4f', color: 'white' }}>
                <tr>{['Product', 'Farmer', 'Price', 'Category', 'Status', 'Action'].map(h => <th key={h} style={{ padding: '1rem', textAlign: 'left' }}>{h}</th>)}</tr>
              </thead>
              <tbody>
                {products.map(p => (
                  <tr key={p.id} style={{ borderBottom: '1px solid #eee' }}>
                    <td style={{ padding: '0.8rem 1rem' }}>{p.name}</td>
                    <td style={{ padding: '0.8rem 1rem' }}>{p.firstname} {p.lastname}</td>
                    <td style={{ padding: '0.8rem 1rem' }}>{p.price} DA</td>
                    <td style={{ padding: '0.8rem 1rem' }}>{p.category}</td>
                    <td style={{ padding: '0.8rem 1rem', textTransform: 'capitalize', color: p.status === 'approved' ? '#2d6a4f' : p.status === 'rejected' ? '#e63946' : '#f4a261' }}>{p.status || 'approved'}</td>
                    <td style={{ padding: '0.8rem 1rem', display: 'flex', gap: '0.5rem' }}>
                      <button onClick={() => handleProductStatus(p.id, 'approved')}
                        style={{ background: '#2d6a4f', color: 'white', border: 'none', padding: '0.3rem 0.8rem', borderRadius: '4px', cursor: 'pointer' }}>
                        Approve
                      </button>
                      <button onClick={() => handleProductStatus(p.id, 'rejected')}
                        style={{ background: '#e63946', color: 'white', border: 'none', padding: '0.3rem 0.8rem', borderRadius: '4px', cursor: 'pointer' }}>
                        Reject
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default AdminDashboard;