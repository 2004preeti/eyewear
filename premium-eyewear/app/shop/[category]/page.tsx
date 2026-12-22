"use client";

import Link from 'next/link';
import Image from 'next/image';
import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import {
  Sparkles,
  ChevronRight,
  Filter,
  Glasses,
  CheckCircle2,
  ArrowLeft
} from 'lucide-react';

export default function CategoryPage() {
  const params = useParams<{ category: string }>();
  const category = Array.isArray(params.category)
    ? params.category[0]
    : params.category;
  const [allProducts, setAllProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchCategoryProducts() {
      try {
        const response = await fetch(
          `/api/products?limit=100&offset=0&ts=${Date.now()}`,
          { cache: 'no-store' },
        );
        if (response.ok) {
          const data = await response.json();
          if (Array.isArray(data)) {
            setAllProducts(data);
          }
        }
      } catch (error) {
        console.error('Failed to fetch category products:', error);
      } finally {
        setLoading(false);
      }
    }

    fetchCategoryProducts();
  }, []);

  const targetQuery = category.toLowerCase().trim();

  // 2. 🔍 FLEXIBLE MATCHING FOR BOTH "CATEGORY", "AUDIENCE", OR "ALL"
  const products = allProducts.filter((product: any) => {
    if (targetQuery === 'all' || targetQuery === 'shop') return true;

    const categoryValue = String(product.category || '').toLowerCase().trim();
    const audienceValue = String(product.audience || '').toLowerCase().trim();
    const categoryMatch = categoryValue.includes(targetQuery);

    if (targetQuery === 'men' || targetQuery === 'women' || targetQuery === 'kids') {
      return audienceValue === targetQuery || audienceValue === 'unisex';
    }

    return categoryMatch;
  });

  const categoriesList = [
    { label: 'All Frames', slug: 'all' },
    { label: 'Eyeglasses', slug: 'eyeglasses' },
    { label: 'Sunglasses', slug: 'sunglasses' },
    { label: 'Computer Glasses', slug: 'computer' },
    { label: 'Men', slug: 'men' },
    { label: 'Women', slug: 'women' },
    { label: 'Kids', slug: 'kids' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 via-white to-slate-50 pt-24 pb-20">
      {/* 🧭 BREADCRUMB & HEADER */}
      <div className="container mx-auto px-4 sm:px-6 max-w-7xl mb-8">
        <nav className="flex items-center gap-2 text-xs sm:text-sm font-medium text-slate-500 mb-6">
          <Link href="/" className="hover:text-slate-900 transition-colors">
            Home
          </Link>
          <ChevronRight className="w-4 h-4 text-slate-400" />
          <Link href="/shop/all" className="hover:text-slate-900 transition-colors">
            Shop
          </Link>
          <ChevronRight className="w-4 h-4 text-slate-400" />
          <span className="text-slate-900 font-semibold capitalize">
            {category}
          </span>
        </nav>

        {/* Category Hero Title Banner */}
        <div className="p-8 sm:p-12 rounded-3xl bg-gradient-to-r from-slate-950 via-slate-900 to-amber-950 text-white shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 font-bold text-xs uppercase tracking-widest border border-amber-400/30">
              <Sparkles className="w-3.5 h-3.5" />
              Eyewear Collection
            </span>
            <h1 className="text-3xl sm:text-5xl font-black capitalize tracking-tight">
              {category === 'all' ? 'All Eyewear' : `${category} Collection`}
            </h1>
            <p className="text-slate-300 text-xs sm:text-sm font-medium max-w-xl">
              Showing {products.length} hand-crafted frames with anti-glare coatings and lightweight comfort.
            </p>
          </div>

          <div className="bg-white/10 backdrop-blur-md px-6 py-4 rounded-2xl border border-white/20 text-center shrink-0">
            <span className="text-2xl sm:text-3xl font-black text-amber-400">
              {products.length}
            </span>
            <span className="block text-[11px] font-bold uppercase tracking-wider text-slate-300">
              Frames Available
            </span>
          </div>
        </div>
      </div>

      {/* 🏷️ CATEGORY FILTER PILLS */}
      <div className="container mx-auto px-4 sm:px-6 max-w-7xl mb-10">
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
          {categoriesList.map((catItem) => {
            const isActive =
              catItem.slug.toLowerCase() === category.toLowerCase();
            return (
              <Link
                key={catItem.slug}
                href={`/shop/${catItem.slug}`}
                className={`px-5 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider whitespace-nowrap transition-all duration-300 shadow-sm ${isActive
                  ? 'bg-slate-950 text-white shadow-md'
                  : 'bg-white text-slate-700 hover:bg-amber-50 hover:text-slate-950 border border-slate-200/80'
                  }`}
              >
                {catItem.label}
              </Link>
            );
          })}
        </div>
      </div>

      {/* 🛍️ PRODUCTS GRID */}
      <div className="container mx-auto px-4 sm:px-6 max-w-7xl">
        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-6">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
              <div
                key={`category-skeleton-${n}`}
                className="h-60 sm:h-72 rounded-xl sm:rounded-2xl bg-slate-200/70 animate-pulse border border-slate-200"
              />
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-3xl border border-slate-200/80 shadow-md p-8 max-w-md mx-auto space-y-4">
            <Glasses className="w-14 h-14 text-slate-400 mx-auto" />
            <h2 className="text-2xl font-black text-slate-900">
              No Products Found
            </h2>
            <p className="text-slate-500 text-sm">
              We couldn't find any frames under{' '}
              <span className="font-bold text-slate-900 capitalize">
                "{category}"
              </span>
              .
            </p>
            <div className="pt-2">
              <Link
                href="/shop/all"
                className="inline-flex items-center gap-2 bg-slate-950 text-white px-6 py-3 rounded-full font-bold text-xs uppercase tracking-wider hover:bg-amber-500 hover:text-slate-950 transition-all shadow-md"
              >
                <ArrowLeft className="w-4 h-4" />
                View All Eyewear
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-6">
            {products.map((product: any, idx: number) => {
              const imageUrl =
                product.images && product.images.length > 0
                  ? product.images[0]
                  : '/placeholder.jpg';

              const originalPrice = Math.round(Number(product.price) * 1.85);
              const uniqueKey = product.id
                ? `category-prod-${product.id}`
                : `category-prod-${product.slug || 'frame'}-${idx}`;

              return (
                <Link
                  key={uniqueKey}
                  href={`/product/${product.slug}`}
                  className="group relative bg-white border border-slate-200/80 rounded-xl sm:rounded-2xl overflow-hidden hover:shadow-xl hover:border-slate-300 transition-all duration-300 flex flex-col justify-between cursor-pointer"
                >
                  {/* Floating Audience / Category Tags */}
                  <div className="absolute top-1.5 left-1.5 sm:top-2.5 sm:left-2.5 flex flex-wrap gap-1 z-10">
                    {product.audience && (
                      <span className="bg-slate-950/90 text-amber-300 text-[7px] sm:text-[9px] font-black px-1.5 py-0.5 sm:px-2 sm:py-0.5 rounded-full uppercase tracking-wider shadow-sm">
                        {product.audience}
                      </span>
                    )}
                    {product.category && (
                      <span className="bg-white/90 text-slate-800 text-[7px] sm:text-[9px] font-bold px-1.5 py-0.5 rounded-full uppercase tracking-wider border border-slate-200/70 hidden sm:inline-block">
                        {product.category}
                      </span>
                    )}
                  </div>

                  {/* Image Showcase - Big & Clear Product Image */}
                  <div className="w-full aspect-[4/3] sm:aspect-square bg-slate-100 relative overflow-hidden flex items-center justify-center p-2.5 sm:p-5 rounded-xl sm:rounded-2xl border border-slate-200/60">
                    <img
                      src={imageUrl}
                      alt={product.name}
                      className="w-full h-full object-contain filter drop-shadow-sm group-hover:scale-105 transition-transform duration-300 ease-out"
                    />
                  </div>

                  {/* Card Content - Compact Bottom Area */}
                  <div className="p-2.5 sm:p-3 flex flex-col gap-1 bg-white">
                    <h3 className="text-xs sm:text-sm font-bold text-slate-900 group-hover:text-amber-600 transition-colors line-clamp-1">
                      {product.name}
                    </h3>

                    {/* Pricing & Inline View Button in One Compact Row */}
                    <div className="pt-1.5 flex items-center justify-between border-t border-slate-100">
                      <div>
                        <div className="flex items-baseline gap-1 sm:gap-1.5">
                          <span className="text-sm sm:text-base font-black text-slate-950">
                            ₹{product.price}
                          </span>
                          <span className="text-[10px] sm:text-xs font-semibold text-slate-400 line-through">
                            ₹{originalPrice}
                          </span>
                        </div>
                        <span className="text-[9px] font-bold text-emerald-600 block">
                          In Stock
                        </span>
                      </div>

                      {/* Sleek Compact View Button (Inline, saves card height) */}
                      <div className="bg-slate-950 group-hover:bg-amber-500 text-white group-hover:text-slate-950 px-2.5 py-1.5 rounded-lg text-[10px] sm:text-xs font-bold transition-all duration-300 shadow-sm flex items-center gap-1 shrink-0">
                        <span>View</span>
                        <ChevronRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                      </div>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
