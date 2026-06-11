const db = require('../config/db');

const addOrUpdateRating = (req, res) => {
  const buyer_id = req.user.id;
  if (req.user.role !== 'buyer') {
    return res.status(403).json({ message: 'Only buyers can rate farmers.' });
  }
  const order_id = Number(req.body.order_id);
  const rating = Number(req.body.rating);
  const comment = String(req.body.comment || '').trim();

  if (!Number.isInteger(order_id) || !Number.isInteger(rating) || rating < 1 || rating > 5) {
    return res.status(400).json({ message: 'Invalid rating data.' });
  }

  const getOrderSql = `
    SELECT o.id, o.farmer_id, o.status, p.name as product_name
    FROM orders o
    JOIN products p ON o.product_id = p.id
    WHERE o.id = ? AND o.buyer_id = ?
  `;

  db.query(getOrderSql, [order_id, buyer_id], (err, rows) => {
    if (err) return res.status(500).json({ message: 'Server error.' });
    if (rows.length === 0) return res.status(404).json({ message: 'Order not found.' });

    const order = rows[0];
    if (String(order.status || '').toLowerCase() !== 'confirmed') {
      return res.status(400).json({ message: 'You can only rate confirmed orders.' });
    }

    const saveSql = `
      INSERT INTO ratings (order_id, buyer_id, farmer_id, rating, comment)
      VALUES (?, ?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE rating = VALUES(rating), comment = VALUES(comment)
    `;

    db.query(saveSql, [order.id, buyer_id, order.farmer_id, rating, comment], (saveErr) => {
      if (saveErr) return res.status(500).json({ message: 'Server error.' });
      return res.status(200).json({ message: 'Rating saved successfully.' });
    });
  });
};

const getFarmerRatingSummary = (req, res) => {
  const farmer_id = req.user.id;
  if (req.user.role !== 'farmer') {
    return res.status(403).json({ message: 'Access denied.' });
  }

  const sql = `
    SELECT
      COUNT(*) AS rating_count,
      ROUND(AVG(rating), 1) AS average_rating
    FROM ratings
    WHERE farmer_id = ?
  `;

  db.query(sql, [farmer_id], (err, rows) => {
    if (err) return res.status(500).json({ message: 'Server error.' });

    const summary = rows[0] || { rating_count: 0, average_rating: null };
    res.status(200).json({
      ratingCount: Number(summary.rating_count || 0),
      averageRating: summary.average_rating === null ? null : Number(summary.average_rating),
    });
  });
};

module.exports = { addOrUpdateRating, getFarmerRatingSummary };