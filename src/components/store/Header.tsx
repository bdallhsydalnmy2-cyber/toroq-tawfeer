import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Search,
  ShoppingCart,
  Heart,
  User,
  MapPin,
  ChevronDown,
  X,
  Tag,
  Sparkles,
  Grid,
  Check,
} from 'lucide-react';
import { useStore } from '../../store/useStore';
import { BrandLogo } from '../common/BrandLogo';
import { PriceDisplay } from '../common/SaudiRiyalSymbol';
import { arabicIncludes } from '../../utils/arabic';
import { SAUDI_CITIES } from '../../utils/format';

export const Header: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const products = useStore((s) => s.products);
  const categories = useStore((s) => s.categories);
  const cart = useStore((s) => s.cart);
  const wishlist = useStore((s) => s.wishlist);
  const deliveryCity = useStore((s) => s.deliveryCity);
  const setDeliveryCity = useStore((s) => s.setDeliveryCity);
  const setCartDrawerOpen = useStore((s) => s.setCartDrawerOpen);
  const settings = useStore((s) => s.settings);

  const [announcementIdx, setAnnouncementIdx] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [showCityModal, setShowCityModal] = useState(false);
  const [cartPulse, setCartPulse] = useState(false);

  const searchRef = useRef<HTMLDivElement>(null);
  const cartCount = useMemo(() => cart.reduce((sum, i) => sum + i.quantity, 0), [cart]);
  const prevCartCount = useRef(cartCount);

  // Rotate announcement bar messages
  useEffect(() => {
    const msgs = settings.announcementMessages;
    if (!msgs || msgs.length <= 1) return;
    const timer = setInterval(() => {
      setAnnouncementIdx((i) => (i + 1) % msgs.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [settings.announcementMessages]);

  // Animate cart badge when count increases
  useEffect(() => {
    if (cartCount > prevCartCount.current) {
      setCartPulse(true);
      const t = setTimeout(() => setCartPulse(false), 320);
      prevCartCount.current = cartCount;
      return () => clearTimeout(t);
    }
    prevCartCount.current = cartCount;
  }, [cartCount]);

  // Close search dropdown on outside click
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  // Instant normalized Arabic suggestions
  const suggestions = useMemo(() => {
    const q = searchQuery.trim();
    if (!q) return [];
    const catMap = new Map(categories.map((c) => [c.id, c.name]));
    return products
      .filter((p) => {
        if (!p.enabled) return false;
        const catName = catMap.get(p.categoryId) || '';
        return (
          arabicIncludes(p.name, q) ||
          arabicIncludes(p.description, q) ||
          arabicIncludes(catName, q) ||
          arabicIncludes(p.sku, q)
        );
      })
      .slice(0, 6);
  }, [searchQuery, products, categories]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    setShowSuggestions(false);
    if (q) {
      navigate(`/search?q=${encodeURIComponent(q)}`);
    } else {
      navigate('/category/all');
    }
  };

  const navLinks: {
    label: string;
    to: string;
    icon?: React.ComponentType<{ className?: string }>;
    highlight?: boolean;
  }[] = [
    { label: 'جميع الأقسام', to: '/category/all', icon: Grid },
    { label: 'عروض اليوم', to: '/offers', icon: Tag, highlight: true },
    ...categories.map((cat) => ({
      label: cat.name,
      to: `/category/${cat.slug}`,
      highlight: false,
    })),
    { label: 'وصل حديثاً', to: '/new-arrivals', icon: Sparkles },
  ];

  return (
    <>
      {/* Slim Red Promotional Announcement Bar */}
      <div className="bg-[#E60000] text-white text-xs sm:text-[13px] font-medium">
        <div className="max-w-7xl mx-auto px-4 h-9 flex items-center justify-between gap-3">
          <div className="flex-1 text-center sm:text-right truncate">
            <span className="inline-flex items-center gap-2">
              <span className="inline-block w-1.5 h-1.5 rounded-full bg-[#FFD600] shrink-0" />
              <span key={announcementIdx} className="truncate">
                {settings.announcementMessages[announcementIdx] ||
                  'عروض التوفير وصلت! اكتشف خصوماتنا اليوم'}
              </span>
            </span>
          </div>
          <div className="hidden md:flex items-center gap-4 text-[12px] text-white/90 shrink-0">
            <Link to="/account?tab=tracking" className="hover:text-[#FFD600] transition-colors">
              تتبع طلبك
            </Link>
            <span className="text-white/30">|</span>
            <a
              href={`tel:${settings.phone.replace(/\s+/g, '')}`}
              dir="ltr"
              className="hover:text-[#FFD600] transition-colors font-semibold"
            >
              {settings.phone}
            </a>
          </div>
        </div>
      </div>

      {/* Main Sticky Header */}
      <header className="sticky top-0 z-40 bg-white border-b border-gray-200 shadow-[0_1px_4px_rgba(0,0,0,0.04)]">
        <div className="max-w-7xl mx-auto px-3 sm:px-6">
          {/* Top Row */}
          <div className="flex items-center justify-between gap-2.5 sm:gap-5 py-2.5 sm:py-3">
            {/* Right: Official Logo */}
            <Link to="/" aria-label="الرئيسية - طرق التوفير" className="shrink-0">
              <BrandLogo size="md" />
            </Link>

            {/* Delivery Location Selector (Desktop) */}
            <button
              type="button"
              onClick={() => setShowCityModal(true)}
              className="hidden lg:flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-[#F7F7F8] border border-transparent hover:border-gray-200 transition-colors text-right shrink-0"
            >
              <MapPin className="w-4 h-4 text-[#E60000] shrink-0" />
              <div className="leading-tight">
                <span className="block text-[11px] text-gray-500">التوصيل إلى</span>
                <span className="flex items-center gap-1 text-xs font-bold text-[#202124]">
                  {deliveryCity}
                  <ChevronDown className="w-3.5 h-3.5 text-gray-500" />
                </span>
              </div>
            </button>

            {/* Center: Large Search Bar (Desktop) */}
            <div ref={searchRef} className="hidden md:block relative flex-1 max-w-2xl">
              <form onSubmit={handleSearchSubmit} className="relative flex items-center">
                <input
                  type="text"
                  value={searchQuery}
                  onFocus={() => setShowSuggestions(true)}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setShowSuggestions(true);
                  }}
                  placeholder="ابحث عن قدور، مقالي، منظمات، أجهزة كهربائية..."
                  className="w-full h-11 pr-4 pl-24 rounded-lg bg-[#F7F7F8] border border-gray-200 text-sm text-[#202124] placeholder:text-gray-400 focus:outline-none focus:bg-white focus:border-[#E60000] transition-colors"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="مسح البحث"
                    className="absolute left-14 p-1.5 text-gray-400 hover:text-gray-600"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
                <button
                  type="submit"
                  aria-label="بحث"
                  className="absolute left-1.5 h-8 px-3.5 rounded-md bg-[#E60000] hover:bg-[#C20000] text-white text-xs font-bold flex items-center gap-1.5 transition-colors"
                >
                  <Search className="w-4 h-4" />
                  <span>بحث</span>
                </button>
              </form>

              {/* Live Search Suggestions with Product Images */}
              {showSuggestions && searchQuery.trim().length > 0 && (
                <div className="absolute top-full mt-1.5 inset-x-0 bg-white rounded-xl border border-gray-200 shadow-xl overflow-hidden z-50">
                  {suggestions.length > 0 ? (
                    <>
                      <div className="divide-y divide-gray-100">
                        {suggestions.map((p) => (
                          <Link
                            key={p.id}
                            to={`/product/${p.id}`}
                            onClick={() => setShowSuggestions(false)}
                            className="flex items-center gap-3 px-4 py-2.5 hover:bg-[#F7F7F8] transition-colors"
                          >
                            <img
                              src={p.image}
                              alt={p.name}
                              className="w-11 h-11 rounded-md object-contain bg-white border border-gray-100 p-1 shrink-0"
                            />
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium text-[#202124] truncate">{p.name}</p>
                              <PriceDisplay
                                amount={p.price}
                                originalAmount={p.originalPrice}
                                size="sm"
                              />
                            </div>
                          </Link>
                        ))}
                      </div>
                      <button
                        type="button"
                        onClick={handleSearchSubmit}
                        className="w-full py-2.5 text-center text-xs font-bold text-[#E60000] bg-[#F7F7F8] hover:bg-gray-100 transition-colors"
                      >
                        عرض جميع نتائج البحث عن "{searchQuery}"
                      </button>
                    </>
                  ) : (
                    <div className="p-5 text-center text-sm text-gray-500">
                      لا توجد منتجات مطابقة لـ "{searchQuery}"
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Left Actions: Account, Favorites, Cart */}
            <div className="flex items-center gap-1 sm:gap-2 shrink-0">
              {/* Mobile Location Button */}
              <button
                type="button"
                onClick={() => setShowCityModal(true)}
                className="lg:hidden flex items-center gap-1 px-2 py-1.5 rounded-lg bg-[#F7F7F8] text-xs font-semibold text-[#202124]"
                aria-label="اختيار مدينة التوصيل"
              >
                <MapPin className="w-3.5 h-3.5 text-[#E60000]" />
                <span className="max-w-[70px] truncate">{deliveryCity}</span>
              </button>

              {/* Account */}
              <Link
                to="/account"
                className="hidden md:flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-[#F7F7F8] text-[#202124] transition-colors"
              >
                <User className="w-5 h-5 text-gray-700" />
                <span className="hidden xl:inline text-sm font-medium">حسابي</span>
              </Link>

              {/* Favorites */}
              <Link
                to="/account?tab=wishlist"
                aria-label="المفضلة"
                className="hidden md:flex relative items-center gap-1.5 px-3 py-2 rounded-lg hover:bg-[#F7F7F8] text-[#202124] transition-colors"
              >
                <Heart className="w-5 h-5 text-gray-700" />
                {wishlist.length > 0 && (
                  <span className="absolute top-1 left-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#FFD600] text-[#202124] text-[10px] font-extrabold flex items-center justify-center">
                    {wishlist.length}
                  </span>
                )}
              </Link>

              {/* Cart Drawer Trigger */}
              <button
                type="button"
                onClick={() => setCartDrawerOpen(true)}
                aria-label="سلة التسوق"
                className="relative flex items-center gap-2 px-3 py-2 rounded-lg bg-[#F7F7F8] hover:bg-gray-200/70 text-[#202124] transition-colors"
              >
                <ShoppingCart className="w-5 h-5 text-[#202124]" />
                <span className="hidden sm:inline text-sm font-bold">السلة</span>
                <span
                  className={`min-w-[22px] h-[22px] px-1.5 rounded-full bg-[#E60000] text-white text-xs font-extrabold flex items-center justify-center ${
                    cartPulse ? 'animate-badge-pop' : ''
                  }`}
                >
                  {cartCount}
                </span>
              </button>
            </div>
          </div>

          {/* Mobile Search Bar Row */}
          <div className="md:hidden pb-2.5 relative">
            <form onSubmit={handleSearchSubmit} className="relative flex items-center">
              <input
                type="text"
                value={searchQuery}
                onFocus={() => setShowSuggestions(true)}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setShowSuggestions(true);
                }}
                placeholder="ابحث في طرق التوفير..."
                className="w-full h-10 pr-3.5 pl-12 rounded-lg bg-[#F7F7F8] border border-gray-200 text-sm text-[#202124] placeholder:text-gray-400 focus:outline-none focus:bg-white focus:border-[#E60000]"
              />
              <button
                type="submit"
                aria-label="بحث"
                className="absolute left-1 h-8 w-9 rounded-md bg-[#E60000] text-white flex items-center justify-center"
              >
                <Search className="w-4 h-4" />
              </button>
            </form>

            {showSuggestions && searchQuery.trim().length > 0 && (
              <div className="absolute top-full mt-1 inset-x-0 bg-white rounded-xl border border-gray-200 shadow-xl overflow-hidden z-50">
                {suggestions.length > 0 ? (
                  <>
                    <div className="divide-y divide-gray-100 max-h-72 overflow-y-auto">
                      {suggestions.map((p) => (
                        <Link
                          key={p.id}
                          to={`/product/${p.id}`}
                          onClick={() => setShowSuggestions(false)}
                          className="flex items-center gap-3 px-3 py-2 hover:bg-[#F7F7F8]"
                        >
                          <img
                            src={p.image}
                            alt={p.name}
                            className="w-10 h-10 rounded object-contain bg-white border border-gray-100 p-0.5 shrink-0"
                          />
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-medium text-[#202124] truncate">{p.name}</p>
                            <PriceDisplay amount={p.price} size="sm" />
                          </div>
                        </Link>
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={handleSearchSubmit}
                      className="w-full py-2 text-center text-xs font-bold text-[#E60000] bg-[#F7F7F8]"
                    >
                      عرض كل النتائج ({suggestions.length}+)
                    </button>
                  </>
                ) : (
                  <div className="p-4 text-center text-xs text-gray-500">
                    لا توجد منتجات مطابقة لـ "{searchQuery}"
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Horizontal Category Navigation Menu */}
        <nav
          aria-label="الأقسام الرئيسية"
          className="border-t border-gray-100 bg-white"
        >
          <div className="max-w-7xl mx-auto px-3 sm:px-6">
            <div className="flex items-center gap-1 sm:gap-2 overflow-x-auto no-scrollbar py-2">
              {navLinks.map((item) => {
                const isActive = location.pathname === item.to;
                const Icon = item.icon;
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs sm:text-[13px] font-semibold transition-colors whitespace-nowrap ${
                      item.highlight
                        ? isActive
                          ? 'bg-[#E60000] text-white'
                          : 'bg-[#E60000]/10 text-[#E60000] hover:bg-[#E60000] hover:text-white'
                        : isActive
                        ? 'bg-[#202124] text-white'
                        : 'text-[#202124] hover:bg-[#F7F7F8] hover:text-[#E60000]'
                    }`}
                  >
                    {Icon && <Icon className="w-3.5 h-3.5" />}
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        </nav>
      </header>

      {/* Delivery City Selector Modal */}
      {showCityModal && (
        <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-5 shadow-2xl border border-gray-100">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <div className="flex items-center gap-2">
                <MapPin className="w-5 h-5 text-[#E60000]" />
                <h3 className="font-bold text-base text-[#202124]">اختر مدينة التوصيل</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowCityModal(false)}
                className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-gray-500 mt-3 mb-3">
              التوصيل السريع متاح في الرياض خلال 24 ساعة، ولباقي مدن المملكة خلال 2–4 أيام عمل.
            </p>
            <div className="grid grid-cols-2 gap-2 max-h-72 overflow-y-auto py-1">
              {SAUDI_CITIES.map((city) => {
                const selected = city === deliveryCity;
                return (
                  <button
                    key={city}
                    type="button"
                    onClick={() => {
                      setDeliveryCity(city);
                      setShowCityModal(false);
                    }}
                    className={`flex items-center justify-between px-3 py-2.5 rounded-lg border text-sm font-medium transition-colors ${
                      selected
                        ? 'border-[#E60000] bg-[#E60000]/5 text-[#E60000] font-bold'
                        : 'border-gray-200 hover:border-gray-300 text-[#202124]'
                    }`}
                  >
                    <span>{city}</span>
                    {selected && <Check className="w-4 h-4" />}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
