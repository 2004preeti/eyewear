// ⚠️ Top par dotenv config hona zaroori hai
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const db = require('./lib/mysql');

const app = express();

// 1. CORS Allowed (Production & Localhost Both)
app.use(cors());

// 2. Base64 Images ke liye Body Limit 50mb
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// Root Test Route
app.get('/', (req, res) => {
  res.send('Eyewear Backend API with MySQL is Running Successfully!');
});

// -------------------------------------------------------------
// GET: Sabhi products fetch karein
// -------------------------------------------------------------
app.get('/api/products', async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT id, name, price, description, images, slug, category, audience, created_at, updated_at FROM products ORDER BY id DESC',
    );
    res.json(rows);
  } catch (err) {
    console.error('Server GET Error:', err);
    res.status(500).json({ error: 'Server Internal Error' });
  }
});

// -------------------------------------------------------------
// POST: Naya product add karein (Includes 'audience' field)
// -------------------------------------------------------------
app.post('/api/products', async (req, res) => {
  try {
    const { name, price, description, images, slug, category, audience } =
      req.body;

    const [result] = await db.execute(
      'INSERT INTO products (name, price, description, images, slug, category, audience) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [name, Number(price), description, JSON.stringify(images || []), slug, category, audience || 'unisex'],
    );
    const [rows] = await db.execute(
      'SELECT id, name, price, description, images, slug, category, audience, created_at, updated_at FROM products WHERE id = ?',
      [result.insertId],
    );
    res.status(201).json(rows);
  } catch (err) {
    console.error('Server Internal Error:', err);
    res.status(500).json({ error: 'Server Internal Error' });
  }
});

// -------------------------------------------------------------
// UPDATE: Product update karein
// -------------------------------------------------------------
app.put('/api/products/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { name, price, description, images, slug, category, audience } =
      req.body;

    const queryId = !isNaN(Number(id)) ? Number(id) : id;
    let [result] = await db.execute(
      'UPDATE products SET name = ?, price = ?, description = ?, images = ?, slug = ?, category = ?, audience = ? WHERE id = ?',
      [name, Number(price), description, JSON.stringify(images || []), slug, category, audience || 'all', queryId],
    );

    if (result.affectedRows === 0 && Number.isNaN(Number(id))) {
      [result] = await db.execute(
        'UPDATE products SET name = ?, price = ?, description = ?, images = ?, slug = ?, category = ?, audience = ? WHERE slug = ?',
        [name, Number(price), description, JSON.stringify(images || []), slug, category, audience || 'all', id],
      );
    }

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Product not found' });
    }

    const [rows] = await db.execute(
      'SELECT id, name, price, description, images, slug, category, audience, created_at, updated_at FROM products WHERE id = ? OR slug = ?',
      [queryId, id],
    );
    res.status(200).json(rows);
  } catch (err) {
    console.error('Server Update Error:', err);
    res.status(500).json({ error: 'Server Error' });
  }
});

// -------------------------------------------------------------
// DELETE: Product delete karein (Multi-column Safe Matching)
// -------------------------------------------------------------
app.delete('/api/products/:id', async (req, res) => {
  try {
    const { id } = req.params;
    console.log(`[DELETE REQUEST] Received Param: ${id}`);

    const queryId = !isNaN(Number(id)) ? Number(id) : id;
    const [existing] = await db.execute(
      'SELECT id, name, price, description, images, slug, category, audience, created_at, updated_at FROM products WHERE id = ? OR slug = ? OR name = ?',
      [queryId, id, decodeURIComponent(id)],
    );

    if (existing.length === 0) {
      console.warn(`Product with Param '${id}' not found in database.`);
      return res.status(404).json({ error: 'Product not found' });
    }

    await db.execute(
      'DELETE FROM products WHERE id = ?',
      [existing[0].id],
    );

    console.log(`[DELETE SUCCESS] Product deleted:`, existing);
    res
      .status(200)
      .json({ message: 'Product deleted successfully', deleted: existing });
  } catch (err) {
    console.error('Server Delete Catch Error:', err);
    res.status(500).json({ error: 'Server Internal Error during deletion' });
  }
});

// 🚀 Render Deployment Dynamic PORT Support
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
