const db = require('../config/db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

if (!process.env.JWT_SECRET) {
  console.error('Missing JWT_SECRET in environment.');
}

const register = (req, res) => {
  const { firstname, lastname, phone, email, password, role } = req.body;

  if (!process.env.JWT_SECRET) {
    return res.status(500).json({ message: 'Server configuration error.' });
  }

  if (!firstname || !lastname || !phone || !password || !role) {
    return res.status(400).json({ message: 'Please fill all required fields.' });
  }

  if (password.length < 6) {
    return res.status(400).json({ message: 'Password must be at least 6 characters.' });
  }

  const checkPhone = 'SELECT * FROM users WHERE phone = ?';
  db.query(checkPhone, [phone], (err, results) => {
    if (err) {
      console.error('DB error (checkPhone):', err);
      return res.status(500).json({ message: 'Server error.' });
    }
    if (results.length > 0) {
      return res.status(400).json({ message: 'Phone number already registered.' });
    }

    bcrypt.hash(password, 10, (err, hashedPassword) => {
      if (err) {
        console.error('DB error (register insert):', err);
        return res.status(500).json({ message: 'Server error.' });
      }

      const sql = 'INSERT INTO users (firstname, lastname, phone, email, password, role) VALUES (?, ?, ?, ?, ?, ?)';
      db.query(sql, [firstname, lastname, phone, email, hashedPassword, role], (err, result) => {
        if (err) return res.status(500).json({ message: 'Server error.' });

        const token = jwt.sign(
          { id: result.insertId, role },
          process.env.JWT_SECRET,
          { expiresIn: '7d' }
        );

        res.status(201).json({
          message: 'Account created successfully.',
          token,
          user: { id: result.insertId, firstname, lastname, phone, role }
        });
      });
    });
  });
};

const login = (req, res) => {
  const { phone, password } = req.body;

  if (!process.env.JWT_SECRET) {
    return res.status(500).json({ message: 'Server configuration error.' });
  }

  if (!phone || !password) {
    return res.status(400).json({ message: 'Please enter phone and password.' });
  }

  const sql = 'SELECT * FROM users WHERE phone = ?';
  db.query(sql, [phone], (err, results) => {
    if (err) {
      console.error('DB error (login select):', err);
      return res.status(500).json({ message: 'Server error.' });
    }
    if (results.length === 0) {
      return res.status(400).json({ message: 'Phone number not found.' });
    }

    const user = results[0];

    bcrypt.compare(password, user.password, (err, isMatch) => {
      if (err) {
        console.error('bcrypt error (compare):', err);
        return res.status(500).json({ message: 'Server error.' });
      }
      if (!isMatch) {
        return res.status(400).json({ message: 'Incorrect password.' });
      }

      const token = jwt.sign(
        { id: user.id, role: user.role },
        process.env.JWT_SECRET,
        { expiresIn: '7d' }
      );

      res.status(200).json({
        message: 'Login successful.',
        token,
        user: { id: user.id, firstname: user.firstname, lastname: user.lastname, phone: user.phone, role: user.role }
      });
    });
  });
};

const forgotPassword = (req, res) => {
  const { phone, newPassword } = req.body;

  if (!phone || !newPassword) {
    return res.status(400).json({ message: 'Phone and new password are required.' });
  }

  if (String(newPassword).length < 6) {
    return res.status(400).json({ message: 'Password must be at least 6 characters.' });
  }

  bcrypt.hash(newPassword, 10, (hashErr, hashedPassword) => {
    if (hashErr) {
      console.error('bcrypt error (hash):', hashErr);
      return res.status(500).json({ message: 'Server error.' });
    }

    const sql = 'UPDATE users SET password = ? WHERE phone = ?';
    db.query(sql, [hashedPassword, phone], (err, result) => {
      if (err) {
        console.error('DB error (forgotPassword update):', err);
        return res.status(500).json({ message: 'Server error.' });
      }
      if (!result || result.affectedRows === 0) {
        return res.status(404).json({ message: 'Phone number not found.' });
      }

      return res.status(200).json({ message: 'Password updated successfully.' });
    });
  });
};

const getFarmers = (req, res) => {
  const sql = `
    SELECT u.id, u.firstname, u.lastname, u.created_at,
           COUNT(DISTINCT o.id) as sales,
           AVG(r.rating) as average_rating
    FROM users u
    LEFT JOIN orders o ON u.id = o.farmer_id
    LEFT JOIN ratings r ON u.id = r.farmer_id
    WHERE u.role = 'farmer'
    GROUP BY u.id
    ORDER BY u.created_at DESC
  `;
  
  db.query(sql, (err, results) => {
    if (err) return res.status(500).json({ message: 'Server error.' });
    res.status(200).json(results);
  });
};

const updateProfile = async (req, res) => {
  const { firstname, lastname, phone, password } = req.body;
  const userId = req.user.id;

  try {
    let sql, params;

    if (password) {
      const hashed = await bcrypt.hash(password, 10);
      sql = 'UPDATE users SET firstname = ?, lastname = ?, phone = ?, password = ? WHERE id = ?';
      params = [firstname, lastname, phone, hashed, userId];
    } else {
      sql = 'UPDATE users SET firstname = ?, lastname = ?, phone = ? WHERE id = ?';
      params = [firstname, lastname, phone, userId];
    }

    await db.promise().query(sql, params);

    // Update localStorage data by returning updated user
    const [rows] = await db.promise().query(
      'SELECT id, firstname, lastname, phone, email, role FROM users WHERE id = ?',
      [userId]
    );
    res.json({ message: 'Profile updated successfully.', user: rows[0] });
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
};

module.exports = { register, login, forgotPassword, getFarmers, updateProfile };