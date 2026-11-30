import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, X, Sparkles } from 'lucide-react';
import { apiFetch } from '../utils/api';
import ProductCard from '../components/ProductCard';
import Reveal from '../components/Reveal';

const CATEGORIES = [
  { name: 'All', icon: '✦' },
  { name: 'Necklaces', icon: '📿' },
  { name: 'Bracelets', icon: '✨' },
  { name: 'Earrings', icon: '💫' },
  { name: 'Rings', icon: '💍' },
  { name: 'Anklets', icon: '🌸' },
  { name: 'Waist Chains', icon: '👑' },
  { name: 'Watches', icon: '⌚' },
  { name: 'Festive Rakhi', icon: '🎀' },
];

export default function ShopPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const category = searchParams.get('category') || 'All';
  const search = searchParams.get('search') || '';
  const maxPrice = searchParams.get('maxPrice') || '';
  const sort = searchParams.get('sort') || 'featured';

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (category && category !== 'All') params.set('category', category);
    if (search) params.set('search', search);
    if (maxPrice) params.set('maxPrice', maxPrice);
    if (sort) params.set('sort', sort);

    apiFetch(`/products?${params.toString()}`)
      .then((res) => setProducts(res.products || []))
      .catch(() => setProducts([]))
      .finally(() => setLoading(false));
  }, [category, search, maxPrice, sort]);

  const updateParam = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (!value || value === 'All') {
      next.delete(key);
    } else {
      next.set(key, value);
    }
    setSearchParams(next);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Header */}
      <Reveal>
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-8 border-b border-gold-200">
          <div>
            <p className="text-xs uppercase tracking-[0.22em] text-gold-700 font-semibold flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-gold-500" /> Divik Tales Catalog
            </p>
            <h1 className="font-serif text-4xl sm:text-5xl font-bold text-espresso-900 mt-1">
              {category === 'All' ? 'All Anti-Tarnish Jewelry' : category}
            </h1>
            <p className="text-sm text-espresso-600 mt-1">
              Showing {products.length} {products.length === 1 ? 'piece' : 'pieces'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <select
              value={sort}
              onChange={(e) => updateParam('sort', e.target.value)}
              className="px-4 py-2.5 rounded-full bg-ivory-50 border border-gold-300 text-xs font-semibold text-espresso-900 focus:outline-none hover:border-gold-500 transition-colors cursor-pointer"
            >
              <option value="featured">Sort: Featured</option>
              <option value="newest">Sort: Newest</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating">Top Rated</option>
            </select>
          </div>
        </div>
      </Reveal>

      {/* Animated Wrapping Category Pills + Search Bar (Zero Scrollbar) */}
      <div className="py-6 space-y-4">
        <div className="flex flex-wrap items-center gap-2.5">
          {CATEGORIES.map((cat) => {
            const active = category === cat.name;
            return (
              <button
                key={cat.name}
                type="button"
                onClick={() => updateParam('category', cat.name)}
                className={`group px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-all duration-300 border inline-flex items-center gap-1.5 hover:-translate-y-0.5 ${
                  active
                    ? 'bg-gradient-to-r from-espresso-900 to-espresso-800 text-gold-200 border-gold-500 shadow-gold scale-[1.03]'
                    : 'bg-ivory-50 text-espresso-800 border-gold-200 hover:border-gold-400 hover:bg-ivory-200/70'
                }`}
              >
                <span className="transition-transform duration-300 group-hover:scale-125">
                  {cat.icon}
                </span>
                <span>{cat.name}</span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="relative flex-1 min-w-[220px] max-w-sm">
            <Search className="w-4 h-4 text-espresso-600 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => updateParam('search', e.target.value)}
              placeholder="Search by name or SKU..."
              className="w-full pl-10 pr-8 py-2.5 rounded-full bg-ivory-50 border border-gold-300 text-xs text-espresso-900 focus:outline-none focus:ring-2 focus:ring-gold-400"
            />
            {search && (
              <button
                type="button"
                onClick={() => updateParam('search', '')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-espresso-600 hover:text-espresso-900"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => updateParam('maxPrice', maxPrice === '299' ? '' : '299')}
            className={`px-4 py-2.5 rounded-full text-xs font-semibold border whitespace-nowrap inline-flex items-center gap-1.5 transition-all hover:-translate-y-0.5 ${
              maxPrice === '299'
                ? 'bg-rose-400 text-white border-rose-400 shadow-sm'
                : 'bg-ivory-50 text-espresso-800 border-gold-300 hover:border-rose-300'
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            Under ₹299
          </button>
        </div>
      </div>

      {/* Product Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="h-80 rounded-3xl bg-ivory-200 animate-pulse" />
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="text-center py-20 bg-ivory-50 rounded-3xl border border-gold-200">
          <h3 className="font-serif text-2xl font-bold text-espresso-900">No jewelry found</h3>
          <p className="text-sm text-espresso-600 mt-1">
            Try clearing your search or selecting another category.
          </p>
          <button
            type="button"
            onClick={() => setSearchParams({})}
            className="mt-5 px-6 py-2.5 rounded-full bg-espresso-900 text-ivory-100 text-xs font-semibold uppercase tracking-wider"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {products.map((product, idx) => (
            <Reveal key={product._id} delay={idx * 50}>
              <ProductCard product={product} />
            </Reveal>
          ))}
        </div>
      )}
    </div>
  );
}
