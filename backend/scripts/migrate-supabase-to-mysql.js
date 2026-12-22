require('dotenv').config();

const { execFileSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');
const db = require('../lib/mysql');

async function migrate() {
  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseKey = process.env.SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseKey) {
    throw new Error('SUPABASE_URL or SUPABASE_ANON_KEY is missing');
  }

  const tempFile = path.join(os.tmpdir(), `eyewear-products-${process.pid}.json`);
  execFileSync(
    'curl.exe',
    [
      '--silent',
      '--show-error',
      '--header',
      `apikey: ${supabaseKey}`,
      '--header',
      `Authorization: Bearer ${supabaseKey}`,
      '--output',
      tempFile,
      '--fail',
      `${supabaseUrl}/rest/v1/products?select=*`,
    ],
    { encoding: 'utf8', windowsHide: true },
  );
  const data = JSON.parse(fs.readFileSync(tempFile, 'utf8'));
  fs.unlinkSync(tempFile);

  if (!data || data.length === 0) {
    console.log('No Supabase products found.');
    return;
  }

  const connection = await db.getConnection();

  try {
    await connection.beginTransaction();

    for (const product of data) {
      const now = new Date();
      const images =
        typeof product.images === 'string'
          ? product.images
          : JSON.stringify(product.images || []);

      await connection.execute(
        `INSERT INTO products
          (id, name, price, description, images, slug, category, audience, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE
          name = VALUES(name),
          price = VALUES(price),
          description = VALUES(description),
          images = VALUES(images),
          slug = VALUES(slug),
          category = VALUES(category),
          audience = VALUES(audience),
          updated_at = VALUES(updated_at)`,
        [
          product.id || null,
          product.name,
          Number(product.price),
          product.description || null,
          images,
          product.slug,
          product.category || null,
          product.audience || 'unisex',
          product.created_at || now,
          product.updated_at || product.created_at || now,
        ],
      );
    }

    await connection.commit();
    console.log(`Migrated ${data.length} Supabase products into MySQL.`);
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

migrate()
  .catch((error) => {
    console.error('Migration failed:', error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await db.end();
  });
