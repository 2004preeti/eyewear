'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  ChevronRight,
  Glasses,
  Heart,
  Share2,
  ShieldCheck,
  ShoppingBag,
  Star,
  Truck,
  X,
} from 'lucide-react';

const whatsappNumber = '9815532497';

const fallbackProducts = [
  {
    id: 101,
    name: 'Ray-Ban Wayfarer',
    price: 6999,
    category: 'eyeglasses',
    audience: 'men',
    slug: 'ray-ban-wayfarer',
    images: [
      'https://images.unsplash.com/photo-1591076482161-42ce6da69f67?q=85&w=900&auto=format&fit=crop',
    ],
    description:
      'Classic rectangular acetate frame with premium UV protection.',
  },
  {
    id: 102,
    name: 'Titan Round Frames',
    price: 4999,
    category: 'eyeglasses',
    audience: 'women',
    slug: 'titan-round',
    images: [
      'https://images.unsplash.com/photo-1574258495973-f010dfbb5371?q=85&w=900&auto=format&fit=crop',
    ],
    description: 'Lightweight round metal frame for all-day comfort.',
  },
  {
    id: 103,
    name: 'Polarized Sunglasses',
    price: 2999,
    category: 'sunglasses',
    audience: 'men',
    slug: 'polarized-sunglasses',
    images: [
      'https://images.unsplash.com/photo-1508296695146-257a814070b4?q=85&w=900&auto=format&fit=crop',
    ],
    description: 'Polarized sunglasses with full UV400 protection.',
  },
  {
    id: 104,
    name: 'Vogue Rose Frames',
    price: 3999,
    category: 'sunglasses',
    audience: 'women',
    slug: 'vogue-rose',
    images: [
      'https://images.unsplash.com/photo-1511499767150-a48a237f0083?q=85&w=900&auto=format&fit=crop',
    ],
    description: 'Fashion-forward rose-tinted eyewear.',
  },
];

const categoryCards = [
  {
    title: 'Men',
    slug: 'men',
    image:
      'https://images.unsplash.com/photo-1591076482161-42ce6da69f67?q=85&w=900&auto=format&fit=crop',
  },
  {
    title: 'Women',
    slug: 'women',
    image:
      'https://images.unsplash.com/photo-1574258495973-f010dfbb5371?q=85&w=900&auto=format&fit=crop',
  },
  {
    title: 'Kids',
    slug: 'kids',
    image:
      'https://images.unsplash.com/photo-1577803645773-f96470509666?q=85&w=900&auto=format&fit=crop',
  },
  {
    title: 'Sunglasses',
    slug: 'sunglasses',
    image:
      'https://images.unsplash.com/photo-1508296695146-257a814070b4?q=85&w=900&auto=format&fit=crop',
  },
];

type Product = {
  id?: number | string;
  name: string;
  price: number | string;
  category?: string;
  audience?: string;
  slug?: string;
  images?: string[];
  description?: string;
};

function frameCode(product: Product) {
  const numericId = Number(product.id || 0);
  return `EW-${numericId ? String(numericId).padStart(3, '0') : '101'}`;
}

function specValue(description: string | undefined, label: string) {
  const match = (description || '')
    .split('\n')
    .find((line) => line.toLowerCase().startsWith(label.toLowerCase()));
  return match?.split(':').slice(1).join(':').trim();
}

function specColours(description: string | undefined) {
  const value = specValue(description, 'Available Colours');
  if (!value) return [];
  return value.split(',').map((item) => item.trim()).filter(Boolean);
}

function displayFrameCode(product: Product) {
  return specValue(product.description, 'Frame Code') || frameCode(product);
}

function whatsappUrl(product: Product) {
  const message = `Hi, I liked this eyewear. Frame: ${product.name}, Code: ${displayFrameCode(product)}, Price: ₹${product.price}. Is this available?`;
  return `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;
}

function shareProduct(product: Product) {
  const url = `${window.location.origin}/product/${product.slug || frameCode(product)}`;
  if (navigator.share) {
    navigator
      .share({
        title: product.name,
        text: `Check this eyewear: ${product.name}`,
        url,
      })
      .catch(() => {});
  } else {
    navigator.clipboard?.writeText(url);
  }
}

export default function Home() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [selected, setSelected] = useState<Product | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    async function loadProducts() {
      try {
        const response = await fetch(
          '/api/products?limit=100&offset=0&ts=' + Date.now(),
          { cache: 'no-store' },
        );
        if (response.ok) {
          const data = await response.json();
          if (Array.isArray(data) && data.length) setProducts(data);
          else setProducts(fallbackProducts);
        } else {
          setProducts(fallbackProducts);
        }
      } catch {
        setProducts(fallbackProducts);
      } finally {
        setLoading(false);
      }
    }
    loadProducts();

    const q = new URLSearchParams(window.location.search).get('search');
    if (q) setSearch(q);
  }, []);

  useEffect(() => {
    document.body.style.overflow = selected ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [selected]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((product) => {
      const categoryText =
        `${product.category || ''} ${product.audience || ''}`.toLowerCase();
      const matchesCategory =
        category === 'all' || categoryText.includes(category);
      const matchesSearch =
        !q ||
        product.name?.toLowerCase().includes(q) ||
        displayFrameCode(product).toLowerCase().includes(q);
      return matchesCategory && matchesSearch;
    });
  }, [products, search, category]);

  const copyLink = async (product: Product) => {
    const url = `${window.location.origin}/product/${product.slug || frameCode(product)}`;
    await navigator.clipboard?.writeText(url);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  return (
    <div className="overflow-x-hidden bg-[#fbf7ef] text-[#1d1a17]">
      <section className="relative min-h-[520px] overflow-hidden border-b border-[#b09a68]/20 bg-[#efe6d5]">
        <div className="absolute inset-0">
          <Image
            src="https://images.unsplash.com/photo-1509695507497-903c140c43b0?q=90&w=1800&auto=format&fit=crop"
            alt="Premium eyewear"
            fill
            priority
            sizes="100vw"
            className="object-cover object-[70%_35%]"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#f5eddf] via-[#f5eddf]/95 to-[#f5eddf]/10" />
        </div>
        <div className="relative mx-auto flex min-h-[520px] max-w-7xl items-center px-4 py-16 sm:px-6 lg:px-8">
          <div className="max-w-xl">
            <p className="mb-4 text-xs font-bold uppercase tracking-[0.28em] text-[#9b761f]">
              Premium Eyewear Collection
            </p>
            <h1 className="font-serif text-5xl leading-[0.98] sm:text-6xl lg:text-7xl">
              See the World <br />
              <em className="text-[#9b761f]">in Style</em>
            </h1>
            <p className="mt-6 max-w-md text-sm leading-7 text-[#5f584f] sm:text-base">
              Discover timeless frames, refined details and handcrafted comfort
              for every expression.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <button
                onClick={() =>
                  document
                    .getElementById('collection')
                    ?.scrollIntoView({ behavior: 'smooth' })
                }
                className="inline-flex min-h-12 items-center gap-2 rounded-full bg-[#a57c1a] px-6 text-sm font-bold text-white shadow-lg shadow-[#a57c1a]/20 transition hover:bg-[#86620f]"
              >
                Browse Collection <ArrowRight className="h-4 w-4" />
              </button>
              <a
                href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent('Hi, I would like to browse and order an eyewear frame.')}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-12 items-center gap-2 rounded-full bg-[#25D366] px-6 text-sm font-bold text-white shadow-lg shadow-[#25D366]/20"
              >
                Order on WhatsApp
              </a>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="mb-8 text-center">
          <p className="text-xs font-bold uppercase tracking-[0.24em] text-[#9b761f]">
            Find your look
          </p>
          <h2 className="mt-2 font-serif text-3xl sm:text-4xl">
            Shop by Category
          </h2>
        </div>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-5">
          {categoryCards.map((item) => (
            <button
              key={item.slug}
              onClick={() => {
                setCategory(item.slug);
                document
                  .getElementById('collection')
                  ?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="group relative aspect-[4/3] overflow-hidden rounded-2xl border border-[#b09a68]/20 bg-white text-left shadow-sm"
            >
              <Image
                src={item.image}
                alt={item.title}
                fill
                sizes="(max-width: 1024px) 50vw, 25vw"
                className="object-cover transition duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
              <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-white">
                <span className="font-serif text-lg sm:text-xl">
                  {item.title}
                </span>
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-[#1d1a17]">
                  <ChevronRight className="h-4 w-4" />
                </span>
              </div>
            </button>
          ))}
        </div>
      </section>

      <section
        id="collection"
        className="border-y border-[#b09a68]/15 bg-white/70 py-14"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.24em] text-[#9b761f]">
                Curated selection
              </p>
              <h2 className="mt-2 font-serif text-3xl sm:text-4xl">
                Trending Frames
              </h2>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search frame or code"
                className="h-12 w-full rounded-full border border-[#cfc5b4] bg-white px-5 text-sm outline-none focus:border-[#a57c1a] sm:w-64"
              />
              <div className="flex max-w-full gap-2 overflow-x-auto pb-1">
                {['all', 'men', 'women', 'kids', 'sunglasses'].map((item) => (
                  <button
                    key={item}
                    onClick={() => setCategory(item)}
                    className={`shrink-0 rounded-full px-4 py-2 text-xs font-bold capitalize ${category === item ? 'bg-[#1d1a17] text-white' : 'border border-[#d8cfbe] bg-white text-[#635b50]'}`}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {loading ? (
            <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
              {[1, 2, 3, 4].map((item) => (
                <div
                  key={item}
                  className="aspect-[4/5] animate-pulse rounded-2xl bg-[#eee8dc]"
                />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
              {filtered.map((product, index) => {
                const image =
                  product.images?.[0] &&
                  product.images[0] !== '/placeholder.jpg'
                    ? product.images[0]
                    : 'https://images.unsplash.com/photo-1574258495973-f010dfbb5371?q=85&w=900&auto=format&fit=crop';
                const mrp = Math.round(Number(product.price) * 1.18);
                const stableKey =
                  product.id !== undefined && product.id !== null
                    ? `product-${String(product.id)}-${index}`
                    : `product-${product.slug || frameCode(product)}-${index}`;
                return (
                  <article
                    key={stableKey}
                    className="group overflow-hidden rounded-2xl border border-[#ded6c7] bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-xl"
                  >
                    <button
                      onClick={() => setSelected(product)}
                      className="relative block aspect-[4/3] w-full overflow-hidden bg-[#f4f1ea]"
                    >
                      <img
                        src={image}
                        alt={product.name}
                        className="h-full w-full object-contain p-3 transition duration-500 group-hover:scale-105"
                      />
                      <span className="absolute left-3 top-3 rounded-full bg-[#a57c1a] px-2.5 py-1 text-[9px] font-bold text-white">
                        NEW
                      </span>
                    </button>
                    <div className="p-3 sm:p-4">
                      <button
                        onClick={() => setSelected(product)}
                        className="block w-full text-left"
                      >
                        <h3 className="line-clamp-1 text-sm font-bold sm:text-base">
                          {product.name}
                        </h3>
                        <p className="mt-1 text-[10px] font-semibold uppercase tracking-wider text-[#9b761f]">
                          #{displayFrameCode(product)}
                        </p>
                      </button>
                      <div className="mt-2 flex items-center gap-1 text-[11px] text-[#9b761f]">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star key={star} className="h-3 w-3 fill-[#c99a28]" />
                        ))}
                        <span className="ml-1 text-[#777]">5.0</span>
                      </div>
                      <div className="mt-2 flex items-baseline gap-2">
                        <strong className="text-base sm:text-lg">
                          ₹{Number(product.price).toLocaleString('en-IN')}
                        </strong>
                        <span className="text-xs text-[#999] line-through">
                          ₹{mrp.toLocaleString('en-IN')}
                        </span>
                      </div>
                      <div className="mt-3 grid grid-cols-[1fr_44px] gap-2">
                        <a
                          href={whatsappUrl(product)}
                          target="_blank"
                          rel="noreferrer"
                          className="flex min-h-11 items-center justify-center gap-2 rounded-lg bg-[#25D366] px-2 text-xs font-bold text-white"
                        >
                          <ShoppingBag className="h-4 w-4" /> Order
                        </a>
                        <button
                          onClick={() => shareProduct(product)}
                          aria-label={`Share ${product.name}`}
                          className="flex min-h-11 items-center justify-center rounded-lg border border-[#ddd4c4] bg-white"
                        >
                          <Share2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
          {!loading && filtered.length === 0 && (
            <div className="rounded-2xl border border-[#ddd4c4] bg-white py-16 text-center">
              <Glasses className="mx-auto h-10 w-10 text-[#b3a894]" />
              <p className="mt-3 font-serif text-xl">No frames found</p>
              <button
                onClick={() => {
                  setSearch('');
                  setCategory('all');
                }}
                className="mt-4 text-sm font-bold text-[#9b761f]"
              >
                View all frames
              </button>
            </div>
          )}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="mb-8 text-center">
          <p className="text-xs font-bold uppercase tracking-[0.24em] text-[#9b761f]">
            Simple ordering
          </p>
          <h2 className="mt-2 font-serif text-3xl">Order in 3 Easy Steps</h2>
        </div>
        <div className="grid gap-3 md:grid-cols-3">
          {[
            ['1', 'Choose Frame', 'Browse and select your favourite style'],
            ['2', 'Order on WhatsApp', 'Share the frame, code and price'],
            ['3', 'Direct Confirmation', 'Confirm availability and delivery'],
          ].map(([number, title, text]) => (
            <div
              key={number}
              className="flex items-center gap-4 rounded-2xl border border-[#d9cfbd] bg-white p-5"
            >
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#a57c1a] font-serif text-xl text-white">
                {number}
              </span>
              <div>
                <h3 className="font-bold">{title}</h3>
                <p className="mt-1 text-xs leading-5 text-[#777064]">{text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-[#1d1a17] text-white">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-px bg-white/10 md:grid-cols-4">
          {[
            [ShieldCheck, 'Premium Quality'],
            [Truck, 'Free Delivery'],
            [Heart, 'Easy Exchange'],
            [Glasses, 'Expert Fitting'],
          ].map(([Icon, text]) => (
            <div
              key={String(text)}
              className="flex min-h-28 items-center justify-center gap-3 bg-[#1d1a17] px-3 text-center text-xs font-bold sm:text-sm"
            >
              <Icon className="h-6 w-6 text-[#c79b35]" />
              {String(text)}
            </div>
          ))}
        </div>
      </section>

      {selected && (
        <div
          className="fixed inset-0 z-[80] flex items-end justify-center bg-black/55 p-0 backdrop-blur-sm sm:items-center sm:p-6"
          role="dialog"
          aria-modal="true"
        >
          <div className="relative max-h-[92vh] w-full overflow-y-auto rounded-t-3xl bg-[#fffdf8] sm:max-w-4xl sm:rounded-3xl">
            <button
              onClick={() => setSelected(null)}
              aria-label="Close"
              className="absolute right-4 top-4 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-white shadow-lg"
            >
              <X className="h-5 w-5" />
            </button>
            <div className="grid md:grid-cols-2">
              <div className="flex min-h-72 items-center justify-center bg-[#eee8dc] p-6 md:min-h-[560px]">
                <img
                  src={
                    selected.images?.[0] && selected.images[0] !== '/placeholder.jpg'
                      ? selected.images[0]
                      : 'https://images.unsplash.com/photo-1574258495973-f010dfbb5371?q=85&w=900&auto=format&fit=crop'
                  }
                  alt={selected.name}
                  className="max-h-[500px] w-full object-contain"
                />
              </div>
              <div className="p-6 sm:p-9">
                <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#a57c1a]">
                  #{displayFrameCode(selected)}
                </p>
                <h2 className="mt-2 font-serif text-3xl sm:text-4xl">
                  {selected.name}
                </h2>
                <div className="mt-3 flex items-baseline gap-3">
                  <strong className="text-2xl">
                    ₹{Number(selected.price).toLocaleString('en-IN')}
                  </strong>
                  <span className="text-sm text-[#999] line-through">
                    ₹
                    {Math.round(Number(selected.price) * 1.18).toLocaleString(
                      'en-IN',
                    )}
                  </span>
                </div>
                <p className="mt-5 text-sm leading-6 text-[#686156]">
                  {selected.description ||
                    'Premium handcrafted frame with UV protection and a comfortable, lightweight fit.'}
                </p>
                <div className="mt-6">
                  <p className="text-xs font-bold uppercase tracking-wider">
                    Available Colours
                  </p>
                  <div className="mt-3 flex gap-3">
                        {specColours(selected.description).length > 0 ? (
                          specColours(selected.description).map((colour) => (
                            <button
                              key={colour}
                              title={colour}
                              aria-label={`Colour ${colour}`}
                              className="h-8 w-8 rounded-full border-4 border-white shadow ring-1 ring-[#cfc5b4]"
                              style={{
                                backgroundColor: colour.startsWith('#') ? colour : '#a98b63',
                              }}
                            />
                          ))
                        ) : (
                          <span className="text-xs text-[#777064]">Add colours in admin</span>
                        )}
                  </div>
                </div>
                <div className="mt-6 grid grid-cols-2 gap-3 text-xs">
                  <div className="rounded-xl border border-[#dfd6c5] p-3">
                    <span className="block text-[#8a8174]">Frame</span>
                        <strong>{specValue(selected.description, 'Frame Material') || 'Premium Frame'}</strong>
                  </div>
                  <div className="rounded-xl border border-[#dfd6c5] p-3">
                    <span className="block text-[#8a8174]">Fit</span>
                        <strong>{specValue(selected.description, 'Frame Size') || 'Not specified'}</strong>
                  </div>
                </div>
                <div className="mt-7 grid grid-cols-[1fr_52px] gap-3">
                  <a
                    href={whatsappUrl(selected)}
                    target="_blank"
                    rel="noreferrer"
                    className="flex min-h-14 items-center justify-center rounded-xl bg-[#25D366] px-4 text-sm font-bold text-white"
                  >
                    Order on WhatsApp
                  </a>
                  <button
                    onClick={() => copyLink(selected)}
                    aria-label="Copy product link"
                    className="flex min-h-14 items-center justify-center rounded-xl border border-[#d7cdbb] bg-white"
                  >
                    {copied ? '✓' : <Share2 className="h-5 w-5" />}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
