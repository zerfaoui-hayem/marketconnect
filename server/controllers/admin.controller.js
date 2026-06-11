const db = require('../config/db');


exports.getStats = async (req, res) => {
  try {
    const [[users]] = await db.promise().query('SELECT COUNT(*) as total FROM users WHERE role != "admin"');
    const [[products]] = await db.promise().query('SELECT COUNT(*) as total FROM products WHERE is_deleted = 0');
    const [[orders]] = await db.promise().query('SELECT COUNT(*) as total FROM orders');
    res.json({
      totalUsers: users.total,
      totalProducts: products.total,
      totalOrders: orders.total
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

exports.getUsers = async (req, res) => {
  try {
    const [rows] = await db.promise().query(
      'SELECT id, firstname, lastname, phone, email, role, created_at FROM users WHERE role != "admin"'
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

exports.deleteUser = async (req, res) => {
  try {
    await db.promise().query('DELETE FROM users WHERE id = ?', [req.params.id]);
    res.json({ message: 'User deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

exports.getProducts = async (req, res) => {
  try {
    const [rows] = await db.promise().query(
      `SELECT products.*, users.firstname, users.lastname 
       FROM products 
       JOIN users ON products.farmer_id = users.id
       WHERE products.is_deleted = 0`
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

exports.updateProductStatus = async (req, res) => {
  try {
    const { status } = req.body;
    await db.promise().query('UPDATE products SET status = ? WHERE id = ?', [status, req.params.id]);
    res.json({ message: `Product ${status}` });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};