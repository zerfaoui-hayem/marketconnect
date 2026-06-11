const db = require('../config/db');

const placeOrder = (req, res) => {
  const buyer_id = req.user.id;
  const product_id = Number(req.body.product_id);
  const quantity = Number(req.body.quantity);

  if (!Number.isInteger(product_id) || !Number.isInteger(quantity) || quantity < 1) {
    return res.status(400).json({ message: 'Missing product or quantity.' });
  }

  const getProduct = 'SELECT * FROM products WHERE id = ?';
  db.query(getProduct, [product_id], (err, results) => {
    if (err) return res.status(500).json({ message: 'Server error.' });
    if (results.length === 0) return res.status(404).json({ message: 'Product not found.' });

    const product = results[0];

    if (quantity > product.quantity) {
      return res.status(400).json({ message: `Only ${product.quantity} units available.` });
    }

    const total_price = Number(product.price) * quantity;
    const farmer_id = product.farmer_id;

    const getExistingOrdersSql = "SELECT id, quantity FROM orders WHERE buyer_id = ? AND farmer_id = ? AND product_id = ? AND status = 'cart' ORDER BY id ASC";
    db.query(getExistingOrdersSql, [buyer_id, farmer_id, product_id], (existingErr, existingRows) => {
      if (existingErr) return res.status(500).json({ message: 'Server error.' });

      db.beginTransaction((txErr) => {
        if (txErr) return res.status(500).json({ message: 'Server error.' });

        const rollbackWithError = () => {
          db.rollback(() => res.status(500).json({ message: 'Server error.' }));
        };

        const updateStockSql = 'UPDATE products SET quantity = quantity - ? WHERE id = ?';
        db.query(updateStockSql, [quantity, product_id], (stockErr) => {
          if (stockErr) return rollbackWithError();

          if (existingRows.length === 0) {
            const insertOrder = 'INSERT INTO orders (buyer_id, farmer_id, product_id, quantity, total_price, status) VALUES (?, ?, ?, ?, ?, ?)';
            db.query(insertOrder, [buyer_id, farmer_id, product_id, quantity, total_price, 'cart'], (insertErr, result) => {
              if (insertErr) return rollbackWithError();

              db.commit((commitErr) => {
                if (commitErr) return rollbackWithError();
                return res.status(201).json({ message: 'Order placed successfully.', orderId: result.insertId, total_price });
              });
            });
            return;
          }

          const keeperId = existingRows[0].id;
          const existingTotalQty = existingRows.reduce((sum, row) => sum + Number(row.quantity || 0), 0);
          const newQty = existingTotalQty + quantity;
          const newTotalPrice = Number(product.price) * newQty;

          const updateOrderSql = 'UPDATE orders SET quantity = ?, total_price = ? WHERE id = ?';
          db.query(updateOrderSql, [newQty, newTotalPrice, keeperId], (updateErr) => {
            if (updateErr) return rollbackWithError();

            const extraIds = existingRows.slice(1).map((row) => row.id);
            if (extraIds.length === 0) {
              db.commit((commitErr) => {
                if (commitErr) return rollbackWithError();
                return res.status(201).json({ message: 'Order placed successfully.', orderId: keeperId, total_price: newTotalPrice });
              });
              return;
            }

            const deleteExtrasSql = `DELETE FROM orders WHERE id IN (${extraIds.map(() => '?').join(',')})`;
            db.query(deleteExtrasSql, extraIds, (deleteErr) => {
              if (deleteErr) return rollbackWithError();

              db.commit((commitErr) => {
                if (commitErr) return rollbackWithError();
                return res.status(201).json({ message: 'Order placed successfully.', orderId: keeperId, total_price: newTotalPrice });
              });
            });
          });
        });
      });
    });
  });
};

const getBuyerOrders = (req, res) => {
  const buyer_id = req.user.id;
  const status = typeof req.query.status === 'string' ? req.query.status.trim() : '';
  let sql = `
    SELECT MIN(orders.id) as id,
      orders.product_id,
      orders.farmer_id,
      orders.status,
      MAX(orders.created_at) as created_at,
      MAX(CASE WHEN ratings.id IS NOT NULL THEN 1 ELSE 0 END) as has_rating,
      SUM(orders.quantity) as quantity,
      SUM(orders.total_price) as total_price,
      products.name as product_name,
      products.unit,
      products.image_url,
           users.firstname as farmer_firstname, users.lastname as farmer_lastname
    FROM orders
    JOIN products ON orders.product_id = products.id
    JOIN users ON orders.farmer_id = users.id
    LEFT JOIN ratings ON ratings.order_id = orders.id
    WHERE orders.buyer_id = ?
  `;
  const params = [buyer_id];

  if (status) {
    sql += ' AND orders.status = ?';
    params.push(status);
  }

  sql += `
    GROUP BY orders.product_id, orders.farmer_id, orders.status, products.name, products.unit, products.image_url, users.firstname, users.lastname
    ORDER BY MAX(orders.created_at) DESC
  `;

  db.query(sql, params, (err, results) => {
    if (err) return res.status(500).json({ message: 'Server error.' });
    res.status(200).json(results);
  });
};

const getFarmerOrders = (req, res) => {
  const farmer_id = req.user.id;
  const sql = `
    SELECT orders.*, products.name as product_name, products.unit,
           users.firstname as buyer_firstname, users.lastname as buyer_lastname
    FROM orders
    JOIN products ON orders.product_id = products.id
    JOIN users ON orders.buyer_id = users.id
    WHERE orders.farmer_id = ?
    ORDER BY orders.created_at DESC
  `;
  db.query(sql, [farmer_id], (err, results) => {
    if (err) return res.status(500).json({ message: 'Server error.' });
    res.status(200).json(results);
  });
};

const updateBuyerOrder = (req, res) => {
  const buyer_id = req.user.id;
  const orderId = Number(req.params.orderId);
  const newQuantity = Number(req.body.quantity);

  if (!Number.isInteger(orderId) || !Number.isInteger(newQuantity) || newQuantity < 1) {
    return res.status(400).json({ message: 'Invalid order or quantity.' });
  }

  const getOrderSql = `
    SELECT o.id, o.product_id, o.farmer_id, p.quantity AS product_stock, p.price
    FROM orders o
    JOIN products p ON o.product_id = p.id
    WHERE o.id = ? AND o.buyer_id = ? AND o.status = 'cart'
  `;

  db.query(getOrderSql, [orderId, buyer_id], (err, results) => {
    if (err) return res.status(500).json({ message: 'Server error.' });
    if (results.length === 0) return res.status(404).json({ message: 'Order not found.' });

    const order = results[0];

    const getGroupSql = "SELECT id, quantity FROM orders WHERE buyer_id = ? AND farmer_id = ? AND product_id = ? AND status = 'cart' ORDER BY id ASC";
    db.query(getGroupSql, [buyer_id, order.farmer_id, order.product_id], (groupErr, groupRows) => {
      if (groupErr) return res.status(500).json({ message: 'Server error.' });
      if (groupRows.length === 0) return res.status(404).json({ message: 'Order not found.' });

      const oldTotalQty = groupRows.reduce((sum, row) => sum + Number(row.quantity || 0), 0);
      const available = Number(order.product_stock) + oldTotalQty;

      if (newQuantity > available) {
        return res.status(400).json({ message: `Only ${available} units available.` });
      }

      const delta = newQuantity - oldTotalQty;
      const total_price = Number(order.price) * newQuantity;
      const keeperId = groupRows[0].id;
      const extraIds = groupRows.slice(1).map((row) => row.id);

      db.beginTransaction((txErr) => {
        if (txErr) return res.status(500).json({ message: 'Server error.' });

        const rollbackWithError = () => {
          db.rollback(() => res.status(500).json({ message: 'Server error.' }));
        };

        const updateOrderSql = 'UPDATE orders SET quantity = ?, total_price = ? WHERE id = ?';
        db.query(updateOrderSql, [newQuantity, total_price, keeperId], (updateOrderErr) => {
          if (updateOrderErr) return rollbackWithError();

          const continueAfterDelete = () => {
            const updateStockSql = 'UPDATE products SET quantity = quantity - ? WHERE id = ?';
            db.query(updateStockSql, [delta, order.product_id], (updateStockErr) => {
              if (updateStockErr) return rollbackWithError();

              db.commit((commitErr) => {
                if (commitErr) return rollbackWithError();
                return res.status(200).json({
                  message: 'Order updated successfully.',
                  order: { id: keeperId, quantity: newQuantity, total_price },
                });
              });
            });
          };

          if (extraIds.length === 0) {
            continueAfterDelete();
            return;
          }

          const deleteExtrasSql = `DELETE FROM orders WHERE id IN (${extraIds.map(() => '?').join(',')})`;
          db.query(deleteExtrasSql, extraIds, (deleteErr) => {
            if (deleteErr) return rollbackWithError();
            continueAfterDelete();
          });
        });
      });
    });
  });
};

const deleteBuyerOrder = (req, res) => {
  const buyer_id = req.user.id;
  const orderId = Number(req.params.orderId);

  if (!Number.isInteger(orderId)) {
    return res.status(400).json({ message: 'Invalid order id.' });
  }

  const getOrderSql = "SELECT id, product_id, farmer_id FROM orders WHERE id = ? AND buyer_id = ? AND status = 'cart'";
  db.query(getOrderSql, [orderId, buyer_id], (err, results) => {
    if (err) return res.status(500).json({ message: 'Server error.' });
    if (results.length === 0) return res.status(404).json({ message: 'Order not found.' });

    const order = results[0];

    const getGroupSql = "SELECT id, quantity FROM orders WHERE buyer_id = ? AND farmer_id = ? AND product_id = ? AND status = 'cart'";
    db.query(getGroupSql, [buyer_id, order.farmer_id, order.product_id], (groupErr, groupRows) => {
      if (groupErr) return res.status(500).json({ message: 'Server error.' });
      if (groupRows.length === 0) return res.status(404).json({ message: 'Order not found.' });

      const groupIds = groupRows.map((row) => row.id);
      const totalGroupQty = groupRows.reduce((sum, row) => sum + Number(row.quantity || 0), 0);

      db.beginTransaction((txErr) => {
        if (txErr) return res.status(500).json({ message: 'Server error.' });

        const rollbackWithError = () => {
          db.rollback(() => res.status(500).json({ message: 'Server error.' }));
        };

        const deleteOrderSql = `DELETE FROM orders WHERE id IN (${groupIds.map(() => '?').join(',')})`;
        db.query(deleteOrderSql, groupIds, (deleteErr) => {
          if (deleteErr) return rollbackWithError();

          const restoreStockSql = 'UPDATE products SET quantity = quantity + ? WHERE id = ?';
          db.query(restoreStockSql, [totalGroupQty, order.product_id], (restoreErr) => {
            if (restoreErr) return rollbackWithError();

            db.commit((commitErr) => {
              if (commitErr) return rollbackWithError();
              return res.status(200).json({ message: 'Order removed successfully.' });
            });
          });
        });
      });
    });
  });
};

const confirmOrders = (req, res) => {
  const buyer_id = req.user.id;

  const sql = `UPDATE orders SET status = 'pending' WHERE buyer_id = ? AND status = 'cart'`;

  db.query(sql, [buyer_id], (err, result) => {
    if (err) return res.status(500).json({ message: 'Server error.' });
    if (result.affectedRows === 0) {
      return res.status(400).json({ message: 'No cart items to place.' });
    }
    res.status(200).json({ message: 'Order submitted successfully.' });
  });
};

const confirmFarmerOrder = (req, res) => {
  const farmer_id = req.user.id;
  const orderId = Number(req.params.orderId);

  if (!Number.isInteger(orderId)) {
    return res.status(400).json({ message: 'Invalid order id.' });
  }

  const sql = "UPDATE orders SET status = 'confirmed' WHERE id = ? AND farmer_id = ? AND status = 'pending'";

  db.query(sql, [orderId, farmer_id], (err, result) => {
    if (err) return res.status(500).json({ message: 'Server error.' });
    if (!result || result.affectedRows === 0) {
      return res.status(404).json({ message: 'Pending order not found.' });
    }
    return res.status(200).json({ message: 'Order confirmed successfully.' });
  });
};

const updateOrderStatus = async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  try {
    await db.promise().query(
      'UPDATE orders SET status = ? WHERE id = ? AND farmer_id = ?',
      [status, id, req.user.id]
    );
    res.json({ message: 'Order status updated.' });
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
};

module.exports = { placeOrder, getBuyerOrders, getFarmerOrders, updateBuyerOrder, deleteBuyerOrder, confirmOrders, confirmFarmerOrder, updateOrderStatus };
