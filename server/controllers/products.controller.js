const db = require('../config/db');

const addProduct = (req, res) => {
  const { name, category, price, unit, quantity, description } = req.body || {};
  const farmer_id = req.user.id;
  const image_url = req.file ? `/uploads/${req.file.filename}` : null;

  if (!name || !category || !price || !unit || !quantity) {
    return res.status(400).json({ message: 'Please fill all required fields.' });
  }

  const sql = 'INSERT INTO products (farmer_id, name, category, price, unit, quantity, description, image_url) VALUES (?, ?, ?, ?, ?, ?, ?, ?)';
  db.query(sql, [farmer_id, name, category, price, unit, quantity, description, image_url], (err, result) => {
    if (err) return res.status(500).json({ message: 'Server error.' });
    res.status(201).json({ message: 'Product added successfully.', productId: result.insertId });
  });
};

const getProducts = (req, res) => {
  const sql = `
    SELECT products.*, users.firstname, users.lastname 
    FROM products 
    JOIN users ON products.farmer_id = users.id
    WHERE products.is_deleted = 0 AND products.status = 'approved'
    ORDER BY products.created_at DESC
  `;
  db.query(sql, (err, results) => {
    if (err) return res.status(500).json({ message: 'Server error.' });
    res.status(200).json(results);
  });
};

const getFarmerProducts = (req, res) => {
  const farmer_id = req.user.id;
  const sql = 'SELECT * FROM products WHERE farmer_id = ? AND is_deleted = 0 ORDER BY created_at DESC';
  db.query(sql, [farmer_id], (err, results) => {
    if (err) return res.status(500).json({ message: 'Server error.' });
    res.status(200).json(results);
  });
};

const deleteProduct = (req, res) => {
  const { id } = req.params;

  db.query('UPDATE products SET is_deleted = 1 WHERE id = ?', [id], (err) => {
    if (err) return res.status(500).json({ message: 'Server error.' });
    res.json({ message: 'Product deleted' });
  });
};

const updateProduct = async (req, res) => {
  const { price, quantity, description } = req.body;
  const { id } = req.params;
  try {
    await db.promise().query(
      'UPDATE products SET price = ?, quantity = ?, description = ? WHERE id = ? AND farmer_id = ?',
      [price, quantity, description, id, req.user.id]
    );
    res.json({ message: 'Product updated successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { addProduct, getProducts, getFarmerProducts, deleteProduct, updateProduct };