const db = require('../config/db');

console.log('Adding status column to orders table...');

const sql = `
  ALTER TABLE orders 
  ADD COLUMN status VARCHAR(50) DEFAULT 'pending' 
  AFTER total_price
`;

db.query(sql, (err) => {
  if (err) {
    if (err.message.includes('Duplicate column')) {
      console.log('✓ Status column already exists');
    } else {
      console.error('Error:', err.message);
    }
  } else {
    console.log('✓ Status column added successfully');
  }
  process.exit(0);
});
