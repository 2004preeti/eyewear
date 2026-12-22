require('dotenv').config();
const db = require('./lib/mysql');

async function test() {
  console.log('Testing MySQL connection...');
  try {
    const [rows] = await db.query('SELECT COUNT(*) AS count FROM products');
    console.log('Success, data count:', rows[0].count);
  } catch (err) {
    console.error('Catch Error:', err);
  } finally {
    await db.end();
  }
}
test();
