import React, { useState, useEffect, useCallback, useRef } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import SiteFooter from '../components/SiteFooter';

function FarmerDashboard() {
  const user = JSON.parse(localStorage.getItem('user'));
  const token = localStorage.getItem('token');
  const [products, setProducts] = useState([]);
  const [farmerOrders, setFarmerOrders] = useState([]);
  const [farmerOrdersCount, setFarmerOrdersCount] = useState(0);
  const [ratingSummary, setRatingSummary] = useState({ averageRating: null, ratingCount: 0 });
  const [showOrdersDetails, setShowOrdersDetails] = useState(false);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', category: '', price: '', unit: '', quantity: '', description: '', image: null });
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('success');
  const [selectedFileName, setSelectedFileName] = useState('No file selected');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [deletingProductId, setDeletingProductId] = useState(null);
  const [confirmingOrderId, setConfirmingOrderId] = useState(null);
  const [editingProduct, setEditingProduct] = useState(null);
  const [editForm, setEditForm] = useState({ price: '', quantity: '', description: '' });
  const fileInputRef = useRef(null);

  const fetchProducts = useCallback(async () => {
    const res = await fetch('http://localhost:5000/api/products/my-products', {
      headers: { Authorization: `Bearer ${token}` }
    });
    const data = await res.json();
    if (res.ok) setProducts(data);
  }, [token]);

  const fetchFarmerOrders = useCallback(async () => {
    try {
      setOrdersLoading(true);
      const res = await fetch('http://localhost:5000/api/orders/farmer-orders', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) {
        const rows = Array.isArray(data) ? data : [];
        setFarmerOrders(rows);
        setFarmerOrdersCount(rows.length);
      } else {
        setFarmerOrders([]);
        setFarmerOrdersCount(0);
      }
    } catch {
      setFarmerOrders([]);
      setFarmerOrdersCount(0);
    } finally {
      setOrdersLoading(false);
    }
  }, [token]);

  const fetchRatingSummary = useCallback(async () => {
    try {
      const res = await fetch('http://localhost:5000/api/ratings/summary', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) {
        setRatingSummary({
          averageRating: data.averageRating,
          ratingCount: data.ratingCount || 0,
        });
      } else {
        setRatingSummary({ averageRating: null, ratingCount: 0 });
      }
    } catch {
      setRatingSummary({ averageRating: null, ratingCount: 0 });
    }
  }, [token]);

  useEffect(() => {
    fetchProducts();
    fetchFarmerOrders();
    fetchRatingSummary();
  }, [fetchProducts, fetchFarmerOrders, fetchRatingSummary]);

  if (!user || user.role !== 'farmer') {
    window.location.href = '/login';
    return null;
  }

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/';
  };

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleFileChange = (e) => {
    const file = e.target.files && e.target.files[0] ? e.target.files[0] : null;
    setForm({ ...form, image: file });
    setSelectedFileName(file ? file.name : 'No file selected');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    setMessageType('success');

    if (!token) {
      setMessageType('error');
      setMessage('You are not logged in. Please log in again.');
      return;
    }

    const formData = new FormData();
    formData.append('name', form.name);
    formData.append('category', form.category);
    formData.append('price', form.price);
    formData.append('unit', form.unit);
    formData.append('quantity', form.quantity);
    formData.append('description', form.description);

    if (form.image) {
      formData.append('image', form.image);
    }

    try {
      setIsSubmitting(true);

      const res = await fetch('http://localhost:5000/api/products/add', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });

      const data = await res.json();

      if (res.ok) {
        setMessageType('success');
        setMessage('Product added successfully!');
        setShowForm(false);
        setForm({ name: '', category: '', price: '', unit: '', quantity: '', description: '', image: null });
        setSelectedFileName('No file selected');
        if (fileInputRef.current) {
          fileInputRef.current.value = '';
        }
        fetchProducts();
      } else {
        setMessageType('error');
        setMessage(data.message || 'Unable to add product. Please try again.');
      }
    } catch {
      setMessageType('error');
      setMessage('Unable to add product. Please make sure the server is running and try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (productId) => {
    if (!window.confirm('Delete this product?')) return;

    try {
      setDeletingProductId(productId);
      setMessage('');

      await axios.delete(`http://localhost:5000/api/products/${productId}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
      });

      setProducts((prevProducts) => prevProducts.filter((product) => product.id !== productId));
      setMessageType('success');
      setMessage('Product deleted successfully.');
    } catch {
      setMessageType('error');
      setMessage('Unable to delete product. Please try again.');
    } finally {
      setDeletingProductId(null);
    }
  };

  const handleEdit = (product) => {
  setEditingProduct(product.id);
  setEditForm({ price: product.price, quantity: product.quantity, description: product.description || '' });
};

const handleEditSubmit = async (productId) => {
  try {
    const res = await fetch(`http://localhost:5000/api/products/${productId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify(editForm)
    });
    const data = await res.json();
    if (res.ok) {
      setEditingProduct(null);
      setMessageType('success');
      setMessage('Product updated successfully.');
      fetchProducts();
    } else {
      setMessageType('error');
      setMessage(data.message || 'Unable to update product.');
    }
  } catch {
    setMessageType('error');
    setMessage('Unable to update product. Please try again.');
  }
};

  const handleConfirmOrder = async (orderId) => {
    if (!token) {
      setMessageType('error');
      setMessage('You are not logged in. Please log in again.');
      return;
    }

    try {
      setConfirmingOrderId(orderId);
      setMessage('');

      const res = await fetch(`http://localhost:5000/api/orders/${orderId}/confirm`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await res.json();

      if (!res.ok) {
        setMessageType('error');
        setMessage(data.message || 'Unable to confirm order.');
        return;
      }

      setMessageType('success');
      setMessage('Order confirmed successfully.');
      fetchFarmerOrders();
    } catch {
      setMessageType('error');
      setMessage('Unable to confirm order. Please try again.');
    } finally {
      setConfirmingOrderId(null);
    }
  };

  const handleMarkDelivered = async (orderId) => {
    try {
      const res = await fetch(`http://localhost:5000/api/orders/${orderId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ status: 'delivered' })
      });
      if (res.ok) {
        setMessageType('success');
        setMessage('Order marked as delivered.');
        fetchFarmerOrders();
      }
    } catch {
      setMessageType('error');
      setMessage('Unable to update order status.');
    }
  };

  const revenueTotal = farmerOrders
    .filter((order) => String(order.status || '').toLowerCase() === 'delivered')
    .reduce((sum, order) => sum + Number(order.total_price || 0), 0);

  const ratingValue = ratingSummary.ratingCount > 0 && ratingSummary.averageRating !== null
    ? `${ratingSummary.averageRating} / 5`
    : 'N/A';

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
          <span style={styles.navName}>{user.firstname}</span>
          <Link to="/profile" style={{ ...styles.navLink, fontSize: 13 }}>My Profile</Link>
          <button style={styles.btnLogout} onClick={handleLogout}>Logout</button>
        </div>
      </nav>

      <div style={styles.container}>
        <div style={styles.header}>
          <h1 style={styles.title}>Farmer Dashboard</h1>
          <button style={styles.btnAdd} onClick={() => setShowForm(!showForm)}>
            {showForm ? '✕ Cancel' : '+ Add Product'}
          </button>
        </div>

        {message && <div style={messageType === 'error' ? styles.errorMsg : styles.successMsg}>{message}</div>}

        {showForm && (
          <div style={styles.formCard}>
            <h2 style={styles.formTitle}>Add New Product</h2>
            <form onSubmit={handleSubmit}>
              <div style={styles.row}>
                <div style={styles.field}>
                  <label style={styles.label}>Product Name *</label>
                  <input name="name" style={styles.input} placeholder="e.g. Fresh Tomatoes" onChange={handleChange} required />
                </div>
                <div style={styles.field}>
                  <label style={styles.label}>Category *</label>
                  <select name="category" style={styles.input} onChange={handleChange} required>
                    <option value="">Select category</option>
                    <option>Vegetables</option>
                    <option>Fruits</option>
                    <option>Grains</option>
                    <option>Dairy</option>
                    <option>Herbs</option>
                    <option>Honey</option>
                    <option>Olive Oil</option>
                    <option>Meat</option>
                  </select>
                </div>
              </div>
              <div style={styles.row}>
                <div style={styles.field}>
                  <label style={styles.label}>Price (DA) *</label>
                  <input name="price" type="number" style={styles.input} placeholder="e.g. 150" onChange={handleChange} required />
                </div>
                <div style={styles.field}>
                  <label style={styles.label}>Unit *</label>
                  <select name="unit" style={styles.input} onChange={handleChange} required>
                    <option value="">Select unit</option>
                    <option>kg</option>
                    <option>g</option>
                    <option>liter</option>
                    <option>piece</option>
                    <option>dozen</option>
                    <option>box</option>
                  </select>
                </div>
                <div style={styles.field}>
                  <label style={styles.label}>Quantity *</label>
                  <input name="quantity" type="number" style={styles.input} placeholder="e.g. 100" onChange={handleChange} required />
                </div>
              </div>
              <div style={styles.field}>
                <label style={styles.label}>Description</label>
                <textarea name="description" style={styles.textarea} placeholder="Describe your product..." onChange={handleChange} />
              </div>
              <div style={styles.field}>
                <label style={styles.label}>Product Image</label>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".jpg,.jpeg,.jfif,.png,.webp,.gif,image/*"
                  multiple={false}
                  style={styles.hiddenFileInput}
                  onChange={handleFileChange}
                />
                <div style={styles.filePickerRow}>
                  <button type="button" style={styles.btnChooseFile} onClick={() => fileInputRef.current && fileInputRef.current.click()}>
                    Choose File
                  </button>
                  <span style={styles.fileName}>{selectedFileName}</span>
                </div>
              </div>
              <button type="submit" style={styles.btnSubmit} disabled={isSubmitting}>
                {isSubmitting ? 'Adding Product...' : 'Add Product'}
              </button>
            </form>
          </div>
        )}

        <div style={styles.statsGrid}>
          {[
            { label: 'Products', value: products.length, icon: 'box' },
            { label: 'Revenue', value: `${revenueTotal.toFixed(2)} DA`, icon: 'coin' },
            { label: 'Orders', value: farmerOrdersCount, icon: 'cart' },
            { label: 'Rating', value: ratingValue, icon: 'star' },
          ].map((s, i) => (
            <div
              key={i}
              style={{ ...styles.statCard, ...(s.label === 'Orders' ? styles.statCardClickable : {}) }}
              onClick={s.label === 'Orders' ? () => setShowOrdersDetails((prev) => !prev) : undefined}
              role={s.label === 'Orders' ? 'button' : undefined}
              tabIndex={s.label === 'Orders' ? 0 : undefined}
              onKeyDown={s.label === 'Orders' ? (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setShowOrdersDetails((prev) => !prev);
                }
              } : undefined}
              title={s.label === 'Orders' ? 'Click to show orders details' : undefined}
            >
              <div style={styles.statIcon}>{renderIconBadge(s.icon)}</div>
              <div style={styles.statLabel}>{s.label}</div>
              <div style={styles.statValue}>{s.value}</div>
              {s.label === 'Orders' && <div style={styles.statHint}>{showOrdersDetails ? 'Hide details' : 'Show details'}</div>}
            </div>
          ))}
        </div>

        {showOrdersDetails && (
          <div style={styles.card}>
            <h2 style={styles.cardTitle}>Orders Details</h2>
            {ordersLoading ? (
              <p style={styles.empty}>Loading orders...</p>
            ) : farmerOrders.length === 0 ? (
              <p style={styles.empty}>No orders yet.</p>
            ) : (
              <table style={styles.table}>
                <thead>
                  <tr>
                    {['Buyer', 'Product', 'Quantity', 'Total', 'Status', 'Date', 'Action'].map((h) => (
                      <th key={h} style={styles.th}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {farmerOrders.map((order) => (
                    <tr key={order.id}>
                      <td style={styles.td}>{order.buyer_firstname} {order.buyer_lastname}</td>
                      <td style={styles.td}>{order.product_name}</td>
                      <td style={styles.td}>{order.quantity} {order.unit}</td>
                      <td style={styles.td}>{Number(order.total_price || 0).toFixed(2)} DA</td>
                      <td style={styles.td}>{order.status || 'pending'}</td>
                      <td style={styles.td}>{order.created_at ? new Date(order.created_at).toLocaleDateString() : '-'}</td>
                      <td style={styles.td}>
                        {String(order.status || '').toLowerCase() === 'pending' ? (
                          <button type="button" style={styles.btnConfirmOrder}
                            onClick={() => handleConfirmOrder(order.id)}
                            disabled={confirmingOrderId === order.id}>
                            {confirmingOrderId === order.id ? 'Confirming...' : 'Confirm'}
                          </button>
                        ) : String(order.status || '').toLowerCase() === 'confirmed' ? (
                          <button type="button" style={{ ...styles.btnConfirmOrder, background: '#f4a261' }}
                            onClick={() => handleMarkDelivered(order.id)}>
                            Mark Delivered
                          </button>
                        ) : (
                          <span style={{ color: '#2a7a4f', fontWeight: 600 }}>✓ Delivered</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        <div style={styles.card}>
          <h2 style={styles.cardTitle}>My Products</h2>
          {products.length === 0 ? (
            <p style={styles.empty}>No products yet. Click "Add Product" to start.</p>
          ) : (
            <table style={styles.table}>
              <thead>
                <tr>
                  {['Name', 'Category', 'Price', 'Unit', 'Quantity', 'Status'].map(h => (
                    <th key={h} style={styles.th}>{h}</th>
                  ))}
                  <th style={styles.th}>Action</th>
                </tr>
              </thead>
              <tbody>
                {products.map(p => (
                  <tr key={p.id}>
                    <td style={styles.td}>{p.name}</td>
                    <td style={styles.td}>{p.category}</td>
                    <td style={styles.td}>{p.price} DA</td>
                    <td style={styles.td}>{p.unit}</td>
                    <td style={styles.td}>{p.quantity}</td>
                    <td style={styles.td}>
                      <span style={{ color: p.status === 'approved' ? '#2a7a4f' : p.status === 'rejected' ? '#e53e3e' : '#f4a261', fontWeight: 600, textTransform: 'capitalize' }}>
                        {p.status || 'pending'}
                      </span>
                    </td>
                    <td style={styles.td}>
  {editingProduct === p.id ? (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      <input type="number" placeholder="Price" value={editForm.price}
        onChange={e => setEditForm({ ...editForm, price: e.target.value })}
        style={{ ...styles.input, marginBottom: 4 }} />
      <input type="number" placeholder="Quantity" value={editForm.quantity}
        onChange={e => setEditForm({ ...editForm, quantity: e.target.value })}
        style={{ ...styles.input, marginBottom: 4 }} />
      <input placeholder="Description" value={editForm.description}
        onChange={e => setEditForm({ ...editForm, description: e.target.value })}
        style={{ ...styles.input, marginBottom: 4 }} />
      <div style={{ display: 'flex', gap: 6 }}>
        <button type="button" style={styles.btnSubmit} onClick={() => handleEditSubmit(p.id)}>Save</button>
        <button type="button" style={styles.btnDelete} onClick={() => setEditingProduct(null)}>Cancel</button>
      </div>
    </div>
  ) : (
    <div style={{ display: 'flex', gap: 8 }}>
      <button type="button" style={{ ...styles.btnSubmit, padding: '8px 14px', fontSize: 13 }}
        onClick={() => handleEdit(p)}>Edit</button>
      <button type="button" style={styles.btnDelete}
        onClick={() => handleDelete(p.id)}
        disabled={deletingProductId === p.id}>
        {deletingProductId === p.id ? 'Deleting...' : 'Delete'}
      </button>
    </div>
  )}
</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      <SiteFooter />
    </div>
  );
}

function renderIconBadge(icon) {
  return (
    <span style={{ width: 52, height: 52, borderRadius: '50%', background: '#dce9e2', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
      {renderGlyph(icon, 22, '#1d6c45')}
    </span>
  );
}

function renderGlyph(icon, size, color) {
  const s = { width: size, height: size };
  const base = { fill: 'none', stroke: color, strokeWidth: 1.9, strokeLinecap: 'round', strokeLinejoin: 'round' };

  switch (icon) {
    case 'box':
      return <svg viewBox="0 0 24 24" style={s}><path {...base} d="M3 8.5 12 4l9 4.5-9 4.5-9-4.5Z" /><path {...base} d="M3 8.5V16l9 4 9-4V8.5" /><path {...base} d="M12 13v7" /></svg>;
    case 'coin':
      return <svg viewBox="0 0 24 24" style={s}><circle {...base} cx="12" cy="12" r="8" /><path {...base} d="M9.2 10.1c0-1 1-1.8 2.5-1.8 1.4 0 2.3.7 2.3 1.7 0 2.2-4.8 1.1-4.8 3.6 0 1 .9 1.8 2.6 1.8 1.5 0 2.6-.8 2.6-2" /></svg>;
    case 'cart':
      return <svg viewBox="0 0 24 24" style={s}><path {...base} d="M3 4h2l2.2 10.2a2 2 0 0 0 2 1.6h7.9a2 2 0 0 0 2-1.6L22 7H7" /><circle cx="10" cy="20" r="1.3" fill={color} /><circle cx="18" cy="20" r="1.3" fill={color} /></svg>;
    case 'star':
      return <svg viewBox="0 0 24 24" style={s}><path {...base} d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3 6.4 20.2l1.1-6.2L3 9.6l6.2-.9L12 3Z" /></svg>;
    default:
      return <svg viewBox="0 0 24 24" style={s}><circle {...base} cx="12" cy="12" r="8" /></svg>;
  }
}

const G = '#2a7a4f';
const styles = {
  page: { fontFamily: 'Segoe UI, sans-serif', background: '#f8faf7', minHeight: '100vh' },
  green: { color: G },
  nav: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 40px', background: '#fff', borderBottom: '1px solid #e4ede8' },
  logoLink: { textDecoration: 'none', color: 'inherit' },
  logo: { fontSize: 18, fontWeight: 700, color: '#1a1a1a' },
  navCenter: { display: 'flex', alignItems: 'center', gap: 30, flex: 1, justifyContent: 'center' },
  navRight: { display: 'flex', alignItems: 'center', gap: 20 },
  navName: { fontSize: 14, color: '#555', fontWeight: 500 },
  navLink: { textDecoration: 'none', color: '#888', fontSize: 14, fontWeight: 500 },
  btnLogout: { background: 'transparent', color: '#e53e3e', padding: '6px 14px', borderRadius: 6, fontSize: 13, fontWeight: 600, border: '1.5px solid #e53e3e', cursor: 'pointer' },
  container: { maxWidth: 1000, margin: '0 auto', padding: '40px 24px' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 },
  title: { fontSize: 28, fontWeight: 700, color: '#1a1a1a' },
  btnAdd: { background: G, color: '#fff', padding: '10px 24px', borderRadius: 8, fontSize: 14, fontWeight: 600, border: 'none', cursor: 'pointer' },
  successMsg: { background: '#eaf6f1', color: G, padding: '12px 16px', borderRadius: 8, marginBottom: 20, fontWeight: 600 },
  errorMsg: { background: '#fdecec', color: '#b42318', padding: '12px 16px', borderRadius: 8, marginBottom: 20, fontWeight: 600 },
  formCard: { background: '#fff', border: '1px solid #e4ede8', borderRadius: 12, padding: 28, marginBottom: 28 },
  formTitle: { fontSize: 18, fontWeight: 700, color: '#1a1a1a', marginBottom: 20 },
  row: { display: 'flex', gap: 16 },
  field: { flex: 1, marginBottom: 16 },
  label: { display: 'block', fontSize: 13, fontWeight: 600, color: '#333', marginBottom: 6 },
  input: { width: '100%', padding: '10px 14px', borderRadius: 8, border: '1.5px solid #dde', fontSize: 14, boxSizing: 'border-box' },
  hiddenFileInput: { display: 'none' },
  filePickerRow: { display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' },
  btnChooseFile: { background: '#fff', color: '#333', padding: '9px 14px', borderRadius: 8, border: '1.5px solid #dde', fontSize: 14, cursor: 'pointer' },
  fileName: { fontSize: 13, color: '#666' },
  textarea: { width: '100%', padding: '10px 14px', borderRadius: 8, border: '1.5px solid #dde', fontSize: 14, boxSizing: 'border-box', height: 80 },
  btnSubmit: { background: G, color: '#fff', padding: '11px 28px', borderRadius: 8, fontSize: 14, fontWeight: 700, border: 'none', cursor: 'pointer' },
  btnDelete: { background: '#fff', color: '#e53e3e', padding: '8px 14px', borderRadius: 8, border: '1.5px solid #e53e3e', fontSize: 13, fontWeight: 600, cursor: 'pointer' },
  btnConfirmOrder: { background: G, color: '#fff', padding: '7px 12px', borderRadius: 8, border: 'none', fontSize: 12, fontWeight: 700, cursor: 'pointer' },
  noAction: { color: '#9aa6a0', fontSize: 14 },
  statsGrid: { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 28 },
  statCard: { background: '#fff', border: '1px solid #e4ede8', borderRadius: 14, padding: '22px 24px' },
  statIcon: { marginBottom: 12, display: 'inline-flex' },
  statCardClickable: { cursor: 'pointer' },
  statLabel: { fontSize: 13, color: '#888', marginBottom: 8 },
  statValue: { fontSize: 24, fontWeight: 700, color: '#1a1a1a' },
  statHint: { marginTop: 6, fontSize: 12, color: G, fontWeight: 600 },
  card: { background: '#fff', border: '1px solid #e4ede8', borderRadius: 12, padding: 24, marginBottom: 24 },
  cardTitle: { fontSize: 18, fontWeight: 700, color: '#1a1a1a', marginBottom: 16 },
  empty: { color: '#aaa', fontSize: 14, textAlign: 'center', padding: '24px 0' },
  table: { width: '100%', borderCollapse: 'collapse' },
  th: { textAlign: 'left', padding: '10px 12px', fontSize: 13, color: '#888', borderBottom: '1px solid #e4ede8' },
  td: { padding: '12px', fontSize: 14, color: '#333', borderBottom: '1px solid #f0f0f0' },
};

export default FarmerDashboard;