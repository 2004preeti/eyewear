import { NextResponse } from 'next/server';
import db from '@/lib/mysql';

// PUT: Update a product by ID
export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await req.json();
    const { name, price, description, images, slug, category, audience } = body;

    const queryId = !isNaN(Number(id)) ? Number(id) : id;
    let [result] = await db.execute(
      'UPDATE products SET name = ?, price = ?, description = ?, images = ?, slug = ?, category = ?, audience = ? WHERE id = ?',
      [name, Number(price), description, JSON.stringify(images || []), slug, category, audience || 'all', queryId],
    );
    let updateResult = result as any;

    if (updateResult.affectedRows === 0 && Number.isNaN(Number(id))) {
      [result] = await db.execute(
        'UPDATE products SET name = ?, price = ?, description = ?, images = ?, slug = ?, category = ?, audience = ? WHERE slug = ?',
        [name, Number(price), description, JSON.stringify(images || []), slug, category, audience || 'all', id],
      );
      updateResult = result as any;
    }

    if (updateResult.affectedRows === 0 && Number.isNaN(Number(id))) {
      [result] = await db.execute(
        'UPDATE products SET name = ?, price = ?, description = ?, images = ?, slug = ?, category = ?, audience = ? WHERE name = ?',
        [name, Number(price), description, JSON.stringify(images || []), slug, category, audience || 'all', decodeURIComponent(id)],
      );
      updateResult = result as any;
    }

    if (updateResult.affectedRows === 0) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }
    const [rows] = await db.execute(
      'SELECT id, name, price, description, images, slug, category, audience FROM products WHERE id = ? OR slug = ? OR name = ?',
      [queryId, id, decodeURIComponent(id)],
    );
    return NextResponse.json(rows, { status: 200 });
  } catch (error: any) {
    console.error('Server Update Error:', error);
    return NextResponse.json({ error: 'Server Error' }, { status: 500 });
  }
}

// DELETE: Delete a product by ID
export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const queryId = !isNaN(Number(id)) ? Number(id) : id;
    const [rows] = await db.execute(
      'SELECT id, name, price, description, images, slug, category, audience FROM products WHERE id = ? OR slug = ? OR name = ?',
      [queryId, id, decodeURIComponent(id)],
    );
    const existing = rows as any[];
    if (existing.length === 0) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }
    await db.execute('DELETE FROM products WHERE id = ?', [existing[0].id]);

    return NextResponse.json(
      { message: 'Product deleted successfully', deleted: existing },
      { status: 200 }
    );
  } catch (error: any) {
    console.error('Server Delete Error:', error);
    return NextResponse.json(
      { error: 'Server Internal Error during deletion' },
      { status: 500 }
    );
  }
}
