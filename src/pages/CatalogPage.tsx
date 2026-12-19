import React, { useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import {
  SlidersHorizontal,
  Search,
  X,
  RotateCcw,
  Tag,
  Sparkles,
  ChevronLeft,
} from 'lucide-react';
import { useStore } from '../store/useStore';
import { ProductCard } from '../components/store/ProductCard';
import { arabicIncludes } from '../utils/arabic';

interface CatalogPageProps {
  mode?: 'category' | 'offers' | 'new' | 'search';
}

export const CatalogPage: React.FC<CatalogPageProps> = ({ mode = 'category' }) => {
  const { slug } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();

  const products = useStore((s) => s.products);
  const categories = useStore((s) => s.categories);

  const initialQuery = searchParams.get('q') || '';
  const initialMaxPrice = searchParams.get('maxPrice') ? Number(searchParams.get('maxPrice')) : 300;
  const initialSort = searchParams.get('sort') || (mode === 'new' ? 'newest' : 'popular');

  const [localSearch, setLocalSearch] = useState(initialQuery);
  const [selectedCategory, setSelectedCategory] = useState<string>(
    mode === 'category' && slug && slug !== 'all' ? slug : 'all'
  );
  const [minPrice, setMinPrice] = useState<number>(0);
  const [maxPrice, setMaxPrice] = useState<number>(initialMaxPrice);
  const [onlyDiscounted, setOnlyDiscounted] = useState<boolean>(mode === 'offers');
  const [onlyAvailable, setOnlyAvailable] = useState<boolean>(false);
  const [sortBy, setSortBy] = useState<string>(initialSort);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  // Keep category synced with URL route changes
  React.useEffect(() => {
    if (mode === 'category') {
      setSelectedCategory(slug && slug !== 'all' ? slug : 'all');
      setOnlyDiscounted(false);
    } else if (mode === 'offers') {
      setSelectedCategory('all');
      setOnlyDiscounted(true);
    } else if (mode === 'new') {
      setSelectedCategory('all');
      setOnlyDiscounted(false);
      setSortBy('newest');
    } else if (mode === 'search') {
      setLocalSearch(searchParams.get('q') || '');
    }
    const mp = searchParams.get('maxPrice');
    if (mp) setMaxPrice(Number(mp));
    else if (mode !== 'search') setMaxPrice(300);
  }, [slug, mode, searchParams]);

  const currentCat = categories.find((c) => c.slug === selectedCategory || c.id === selectedCategory);
  const catMap = useMemo(() => new Map(categories.map((c) => [c.id, c.name])), [categories]);

  const filteredProducts = useMemo(() => {
    return products
      .filter((p) => {
        if (!p.enabled) return false;
        if (selectedCategory !== 'all' && p.categoryId !== selectedCategory) return false;
        if (p.price < minPrice || p.price > maxPrice) return false;
        if (onlyDiscounted && !(p.originalPrice && p.originalPrice > p.price)) return false;
        if (onlyAvailable && p.stock <= 0) return false;
        if (localSearch.trim()) {
          const catName = catMap.get(p.categoryId) || '';
          const match =
            arabicIncludes(p.name, localSearch) ||
            arabicIncludes(p.description, localSearch) ||
            arabicIncludes(catName, localSearch) ||
            arabicIncludes(p.sku, localSearch);
          if (!match) return false;
        }
        return true;
      })
      .sort((a, b) => {
        switch (sortBy) {
          case 'price-asc':
            return a.price - b.price;
          case 'price-desc':
            return b.price - a.price;
          case 'newest':
            return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
          case 'popular':
          default:
            return b.salesCount - a.salesCount;
        }
      });
  }, [
    products,
    selectedCategory,
    minPrice,
    maxPrice,
    onlyDiscounted,
    onlyAvailable,
    localSearch,
    sortBy,
    catMap,
  ]);

  const resetFilters = () => {
    setLocalSearch('');
    setSelectedCategory('all');
    setMinPrice(0);
    setMaxPrice(300);
    setOnlyDiscounted(false);
    setOnlyAvailable(false);
    setSortBy('popular');
    setSearchParams({});
  };

  const pageTitle =
    mode === 'offers'
      ? 'عروض اليوم والخصومات'
      : mode === 'new'
      ? 'وصل حديثاً'
      : mode === 'search' && localSearch
      ? `نتائج البحث عن "${localSearch}"`
      : maxPrice === 10
      ? 'منتجات بأقل من 10 ريالات'
      : currentCat
      ? currentCat.name
      : 'جميع المنتجات';

  const FilterControls = () => (
    <div className="space-y-5">
      {/* Search inside filters */}
      <div>
        <label className="block text-xs font-bold text-[#202124] mb-2">بحث بالكلمات</label>
        <div className="relative">
          <input
            type="text"
            value={localSearch}
            onChange={(e) => setLocalSearch(e.target.value)}
            placeholder="اسم المنتج أو الوصف..."
            className="w-full h-9 pr-3 pl-8 rounded-lg border border-gray-200 text-xs focus:outline-none focus:border-[#E60000]"
          />
          <Search className="w-3.5 h-3.5 text-gray-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
        </div>
      </div>

      {/* Categories */}
      <div>
        <h3 className="text-xs font-bold text-[#202124] mb-2.5">الأقسام</h3>
        <div className="space-y-1">
          <button
            type="button"
            onClick={() => setSelectedCategory('all')}
            className={`w-full text-right px-2.5 py-2 rounded-lg text-xs font-semibold transition-colors ${
              selectedCategory === 'all'
                ? 'bg-[#E60000]/10 text-[#E60000]'
                : 'text-gray-700 hover:bg-[#F7F7F8]'
            }`}
          >
            جميع الأقسام
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.id)}
              className={`w-full text-right px-2.5 py-2 rounded-lg text-xs font-semibold transition-colors flex items-center justify-between ${
                selectedCategory === cat.id
                  ? 'bg-[#E60000]/10 text-[#E60000]'
                  : 'text-gray-700 hover:bg-[#F7F7F8]'
              }`}
            >
              <span>{cat.name}</span>
              <span className="text-[11px] text-gray-400">
                {products.filter((p) => p.enabled && p.categoryId === cat.id).length}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Price Range */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-xs font-bold text-[#202124]">نطاق السعر (ر.س)</h3>
          <span className="text-xs font-bold text-[#E60000]" dir="ltr">
            {minPrice} – {maxPrice}
          </span>
        </div>
        <input
          type="range"
          min={5}
          max={300}
          step={5}
          value={maxPrice}
          onChange={(e) => setMaxPrice(Number(e.target.value))}
          className="w-full accent-[#E60000] cursor-pointer"
        />
        <div className="flex flex-wrap gap-1.5 mt-2">
          {[
            { label: 'أقل من 10', min: 0, max: 10 },
            { label: 'أقل من 50', min: 0, max: 50 },
            { label: '50 - 150', min: 50, max: 150 },
            { label: 'الكل', min: 0, max: 300 },
          ].map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => {
                setMinPrice(preset.min);
                setMaxPrice(preset.max);
              }}
              className={`px-2 py-1 rounded text-[11px] font-semibold border transition-colors ${
                minPrice === preset.min && maxPrice === preset.max
                  ? 'border-[#E60000] bg-[#E60000]/10 text-[#E60000]'
                  : 'border-gray-200 text-gray-600 hover:bg-gray-50'
              }`}
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {/* Toggles */}
      <div className="space-y-2.5 pt-2 border-t border-gray-100">
        <label className="flex items-center justify-between cursor-pointer text-xs font-semibold text-[#202124]">
          <span className="flex items-center gap-1.5">
            <Tag className="w-3.5 h-3.5 text-[#E60000]" />
            المنتجات المخفضة فقط
          </span>
          <input
            type="checkbox"
            checked={onlyDiscounted}
            onChange={(e) => setOnlyDiscounted(e.target.checked)}
            className="w-4 h-4 accent-[#E60000] rounded"
          />
        </label>
        <label className="flex items-center justify-between cursor-pointer text-xs font-semibold text-[#202124]">
          <span className="flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
            المتوفر في المخزون فقط
          </span>
          <input
            type="checkbox"
            checked={onlyAvailable}
            onChange={(e) => setOnlyAvailable(e.target.checked)}
            className="w-4 h-4 accent-[#E60000] rounded"
          />
        </label>
      </div>

      {/* Reset */}
      <button
        type="button"
        onClick={resetFilters}
        className="w-full py-2 rounded-lg border border-gray-200 hover:bg-[#F7F7F8] text-xs font-bold text-gray-600 flex items-center justify-center gap-1.5 transition-colors"
      >
        <RotateCcw className="w-3.5 h-3.5" />
        <span>إعادة تعيين الفلاتر</span>
      </button>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 py-5 sm:py-7">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-1.5 text-xs text-gray-500 mb-4">
        <Link to="/" className="hover:text-[#E60000]">
          الرئيسية
        </Link>
        <ChevronLeft className="w-3.5 h-3.5" />
        <span className="text-[#202124] font-semibold">{pageTitle}</span>
      </nav>

      {/* Header & Sort Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-5 border-b border-gray-200">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-[#202124]">{pageTitle}</h1>
          <p className="text-xs text-gray-500 mt-1">
            عرض <strong className="text-[#202124]">{filteredProducts.length}</strong> منتج
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setMobileFilterOpen(true)}
            className="lg:hidden inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg border border-gray-300 bg-white text-xs font-bold text-[#202124]"
          >
            <SlidersHorizontal className="w-3.5 h-3.5 text-[#E60000]" />
            <span>تصفية</span>
          </button>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            aria-label="ترتيب المنتجات"
            className="h-9 px-3 rounded-lg border border-gray-300 bg-white text-xs font-semibold text-[#202124] focus:outline-none focus:border-[#E60000]"
          >
            <option value="popular">الأكثر مبيعاً</option>
            <option value="newest">الأحدث وصولاً</option>
            <option value="price-asc">السعر: من الأقل للأعلى</option>
            <option value="price-desc">السعر: من الأعلى للأقل</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Desktop Sidebar Filters */}
        <aside className="hidden lg:block lg:col-span-1">
          <div className="sticky top-32 bg-white rounded-xl border border-gray-200 p-4">
            <FilterControls />
          </div>
        </aside>

        {/* Product Grid */}
        <div className="lg:col-span-3">
          {filteredProducts.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 sm:gap-4">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="bg-[#F7F7F8] rounded-2xl border border-gray-200 p-10 text-center">
              <div className="w-14 h-14 rounded-full bg-white border border-gray-200 mx-auto flex items-center justify-center mb-3">
                <Search className="w-6 h-6 text-gray-400" />
              </div>
              <h2 className="text-lg font-extrabold text-[#202124] mb-1">
                لم نعثر على منتجات مطابقة
              </h2>
              <p className="text-sm text-gray-500 max-w-md mx-auto mb-5">
                جرّب البحث بكلمات أبسط مثل "قدور" أو "مقلاة" أو "منظم" أو قم بتوسيع نطاق السعر.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="px-5 py-2.5 rounded-lg bg-[#E60000] hover:bg-[#C20000] text-white text-sm font-bold transition-colors"
              >
                عرض جميع المنتجات
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Mobile Filters Modal */}
      {mobileFilterOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex justify-end">
          <div
            className="fixed inset-0 bg-black/45"
            onClick={() => setMobileFilterOpen(false)}
          />
          <div className="relative z-10 w-80 max-w-[85vw] bg-white h-full p-5 overflow-y-auto shadow-2xl">
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-gray-200">
              <h2 className="font-bold text-base text-[#202124]">تصفية النتائج</h2>
              <button
                type="button"
                onClick={() => setMobileFilterOpen(false)}
                className="p-1.5 rounded-lg hover:bg-gray-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <FilterControls />
            <button
              type="button"
              onClick={() => setMobileFilterOpen(false)}
              className="mt-5 w-full h-10 rounded-lg bg-[#E60000] text-white text-sm font-bold"
            >
              عرض {filteredProducts.length} منتج
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
