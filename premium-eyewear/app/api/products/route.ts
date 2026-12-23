import { NextResponse } from 'next/server';
import db from '@/lib/mysql';
import { supabase } from '@/lib/supabase';
import bundledCatalogue from '../../../public/products.json';

const compactCatalogCache = new Map<string, { expiresAt: number; data: any[] }>();

function getCompactCatalog() {
  const cached = compactCatalogCache.get('all');
  if (cached && cached.expiresAt > Date.now()) return cached.data;
  const fallbackImage =
    'https://images.unsplash.com/photo-1574258495973-f010dfbb5371?q=85&w=900&auto=format&fit=crop';
  const data = (bundledCatalogue as any[]).map((product) => ({
    ...product,
    images: Array.isArray(product.images) && product.images[0] && product.images[0] !== '/placeholder.jpg'
      ? product.images
      : [fallbackImage],
  }));
  compactCatalogCache.set('all', {
    expiresAt: Date.now() + 60 * 1000,
    data,
  });
  return data;
}

const catalogCache = new Map<string, { expiresAt: number; data: any[] }>();

function getCachedCatalog(key: string) {
  const cached = catalogCache.get(key);
  if (cached && cached.expiresAt > Date.now()) return cached.data;
  if (cached) catalogCache.delete(key);
  return null;
}

async function getSupabaseProducts(limit = 100, offset = 0) {
  const safeLimit = Math.min(Math.max(limit, 1), 12);
  const cacheKey = `${offset}:${safeLimit}`;
  const cached = getCachedCatalog(cacheKey);
  if (cached) return cached;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 7000);

  let data: any[] | null = null;
  let error: any = null;
  try {
    const response = await supabase
    .from('products')
    .select('id,name,price,images,slug,category,audience')
    .range(offset, offset + safeLimit - 1)
    .abortSignal(controller.signal);
    data = response.data;
    error = response.error;
  } finally {
    clearTimeout(timeout);
  }

  if (error) {
    throw error;
  }

  const products = (data || []).map((product: any) => ({
    ...product,
    images: Array.isArray(product.images)
    ? product.images.slice(0, 1)
    : product.images
      ? [product.images]
      : [],
  }));

  catalogCache.set(cacheKey, {
    expiresAt: Date.now() + 5 * 60 * 1000,
    data: products,
  });

  return products;
}

async function getSupabaseProduct(slug: string) {
  const cacheKey = `slug:${slug}`;
  const cached = getCachedCatalog(cacheKey);
  if (cached) return cached[0] || null;

  let timeout: ReturnType<typeof setTimeout>;
  const query = supabase
      .from('products')
      .select('*')
      .eq('slug', slug)
      .maybeSingle();

  try {
    const { data, error } = await Promise.race([
      query,
      new Promise<never>((_, reject) => {
        timeout = setTimeout(() => reject(new Error('Supabase product request timed out')), 7000);
      }),
    ]);

    if (error) throw error;
    if (!data) return null;

    catalogCache.set(cacheKey, {
      expiresAt: Date.now() + 5 * 60 * 1000,
      data: [data],
    });
    return data;
  } finally {
    clearTimeout(timeout!);
  }
}

// Fallback curated products if Supabase is sleeping/paused or empty
const fallbackProducts = [
  {
    id: 1,
    name: 'Aura Matte Black Titanium',
    price: 2499,
    description: 'Ultra-lightweight aerospace grade Japanese titanium frame designed for everyday comfort.\nFrame Width: 138mm | Bridge: 18mm | Temple: 145mm\nAnti-Glare & UV400 Protection Coating included.',
    images: [
      'https://images.unsplash.com/photo-1591076482161-42ce6da69f67?q=80&w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1574258495973-f010dfbb5371?q=80&w=800&auto=format&fit=crop'
    ],
    slug: 'aura-matte-black-titanium',
    category: 'eyeglasses',
    audience: 'unisex'
  },
  {
    id: 2,
    name: 'Aviator Gold Polarized Shades',
    price: 2999,
    description: 'Iconic teardrop metal frame with polarized green-tinted UV400 sun lenses.\nLens Width: 58mm | Bridge: 14mm | Temple: 140mm\n100% Glare Reduction for driving & outdoors.',
    images: [
      'https://images.unsplash.com/photo-1508296695146-257a814070b4?q=80&w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1511499767150-a48a237f0083?q=80&w=800&auto=format&fit=crop'
    ],
    slug: 'aviator-gold-polarized-shades',
    category: 'sunglasses',
    audience: 'men'
  },
  {
    id: 3,
    name: 'ProShield BlueCut Screen Optics',
    price: 1899,
    description: 'Ergonomic polycarbonate frame with advanced blue-light filtering technology.\nLens Width: 52mm | Bridge: 17mm | Temple: 142mm\nBlocks 99% harmful screen blue light without distortion.',
    images: [
      'https://images.unsplash.com/photo-1574258495973-f010dfbb5371?q=80&w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1591076482161-42ce6da69f67?q=80&w=800&auto=format&fit=crop'
    ],
    slug: 'proshield-bluecut-screen-optics',
    category: 'computer',
    audience: 'unisex'
  },
  {
    id: 4,
    name: 'Vogue Crystal Tortoise Acetate',
    price: 2799,
    description: 'Hand-polished Italian acetate in warm honey-tortoise pattern with flexible spring hinges.\nFrame Width: 135mm | Bridge: 19mm | Temple: 140mm\nElegant cat-eye silhouette for women.',
    images: [
      'https://images.unsplash.com/photo-1517445312882-bc9910d016b7?q=80&w=800&auto=format&fit=crop'
    ],
    slug: 'vogue-crystal-tortoise-acetate',
    category: 'eyeglasses',
    audience: 'women'
  },
  {
    id: 5,
    name: 'Urban Hexagonal Gunmetal Frame',
    price: 2299,
    description: 'Modern geometric hexagonal wire frame with ultra-slim temple arms.\nFrame Width: 136mm | Bridge: 20mm | Temple: 145mm\nHigh tensile steel construction.',
    images: [
      'https://images.unsplash.com/photo-1508296695146-257a814070b4?q=80&w=800&auto=format&fit=crop'
    ],
    slug: 'urban-hexagonal-gunmetal-frame',
    category: 'eyeglasses',
    audience: 'men'
  },
  {
    id: 6,
    name: 'Noir Bold Square Acetate',
    price: 2599,
    description: 'Bold chunky square acetate silhouette inspired by modern European fashion houses.\nLens Width: 54mm | Bridge: 18mm | Temple: 145mm\nMaximum style and durability.',
    images: [
      'https://images.unsplash.com/photo-1591076482161-42ce6da69f67?q=80&w=800&auto=format&fit=crop'
    ],
    slug: 'noir-bold-square-acetate',
    category: 'sunglasses',
    audience: 'unisex'
  }
];

// GET products (supports ?slug= for single product, and CDN caching)
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const slug = searchParams.get('slug');
  const limit = Math.min(Number(searchParams.get('limit') || 100), 100);
  const offset = Math.max(Number(searchParams.get('offset') || 0), 0);

  try {
    const catalogue = getCompactCatalog();

    // Fast Single Product Query
    if (slug) {
      const product = catalogue.find((item: any) => item.slug === slug);

      if (product) {
        return NextResponse.json(product, {
          status: 200,
          headers: {
            'Cache-Control': 'public, s-maxage=30, stale-while-revalidate=120',
          },
        });
      }

      // Check fallback products for slug
      const fallbackItem = fallbackProducts.find((p) => p.slug === slug);
      if (fallbackItem) {
        return NextResponse.json(fallbackItem, {
          status: 200,
          headers: { 'Cache-Control': 'no-store, max-age=0' },
        });
      }

      return NextResponse.json(
        { error: 'Product not found' },
        { status: 404, headers: { 'Cache-Control': 'no-store, max-age=0' } },
      );
    }

    // Full catalog query with CDN caching
    const products = catalogue.slice(offset, offset + limit);

    if (products.length === 0) {
      return NextResponse.json(fallbackProducts, {
        status: 200,
        headers: { 'Cache-Control': 'no-store, max-age=0' },
      });
    }

    return NextResponse.json(products, {
      status: 200,
      headers: {
        'Cache-Control': 'no-store, max-age=0',
        'X-Total-Count': String(products.length),
      },
    });
  } catch (error: any) {
    console.error('Supabase catalog unavailable:', error?.message || error);
    return NextResponse.json(fallbackProducts, {
      status: 200,
      headers: { 'Cache-Control': 'no-store, max-age=0' },
    });
  }
}

// POST a new product
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { name, price, description, images, slug, category, audience } = body;

    if (!name || !price || !slug) {
      return NextResponse.json(
        { error: 'Required fields missing (name, price, slug)' },
        { status: 400 }
      );
    }

    try {
      const { data: supabaseData, error: supabaseError } = await supabase
        .from('products')
        .insert([{
          name,
          price: Number(price),
          description,
          images,
          slug,
          category,
          audience: audience || 'unisex',
        }])
        .select();

      if (!supabaseError && supabaseData) {
        return NextResponse.json(supabaseData, { status: 201 });
      }

      const [result] = await db.execute(
        'INSERT INTO products (name, price, description, images, slug, category, audience) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [name, Number(price), description, JSON.stringify(images || []), slug, category, audience || 'unisex'],
      );
      const insertResult = result as any;
      const [rows] = await db.execute(
        'SELECT id, name, price, description, images, slug, category, audience FROM products WHERE id = ?',
        [insertResult.insertId],
      );
      return NextResponse.json(rows, { status: 201 });
    } catch (error: any) {
      console.error('MySQL POST Error:', error);
      if (
        error.code === 'ER_DUP_ENTRY'
      ) {
        return NextResponse.json(
          {
            error: `Product with name "${name}" already exists! Please use a unique product name.`,
          },
          { status: 409 }
        );
      }
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
  } catch (error: any) {
    console.error('Server POST Error:', error);
    return NextResponse.json(
      { error: 'Server Internal Error' },
      { status: 500 }
    );
  }
}
