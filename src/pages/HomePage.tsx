import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ChevronLeft,
  ChevronRight,
  Clock,
  Flame,
  MapPin,
  Phone,
  MessageCircle,
  Navigation,
  Truck,
  Store,
  BadgePercent,
  RefreshCw,
  ArrowLeft,
  Sparkles,
} from 'lucide-react';
import { useStore } from '../store/useStore';
import { ProductCard } from '../components/store/ProductCard';

function useCountdownToMidnight() {
  const [timeLeft, setTimeLeft] = useState({ hours: 7, minutes: 42, seconds: 19 });

  useEffect(() => {
    const update = () => {
      const now = new Date();
      const end = new Date(now);
      end.setHours(23, 59, 59, 999);
      const diff = Math.max(0, Math.floor((end.getTime() - now.getTime()) / 1000));
      const hours = Math.floor(diff / 3600);
      const minutes = Math.floor((diff % 3600) / 60);
      const seconds = diff % 60;
      setTimeLeft({ hours, minutes, seconds });
    };
    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, []);

  return timeLeft;
}

export const HomePage: React.FC = () => {
  const products = useStore((s) => s.products);
  const categories = useStore((s) => s.categories);
  const banners = useStore((s) => s.banners);
  const settings = useStore((s) => s.settings);

  const activeBanners = useMemo(() => banners.filter((b) => b.active), [banners]);
  const enabledProducts = useMemo(() => products.filter((p) => p.enabled), [products]);

  const [activeSlide, setActiveSlide] = useState(0);
  const touchStartX = useRef<number | null>(null);
  const flashScrollRef = useRef<HTMLDivElement>(null);
  const countdown = useCountdownToMidnight();

  useEffect(() => {
    if (activeBanners.length <= 1) return;
    const t = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % activeBanners.length);
    }, 6000);
    return () => clearInterval(t);
  }, [activeBanners.length]);

  useEffect(() => {
    if (activeSlide >= activeBanners.length && activeBanners.length > 0) {
      setActiveSlide(0);
    }
  }, [activeBanners.length, activeSlide]);

  const flashDeals = useMemo(
    () =>
      enabledProducts
        .filter((p) => p.isFlashDeal || (p.originalPrice && p.originalPrice > p.price))
        .slice(0, 10),
    [enabledProducts]
  );

  const bestSellers = useMemo(
    () =>
      [...enabledProducts]
        .sort((a, b) => b.salesCount - a.salesCount)
        .slice(0, 8),
    [enabledProducts]
  );

  const underTen = useMemo(
    () => enabledProducts.filter((p) => p.price < 10).slice(0, 8),
    [enabledProducts]
  );

  const newArrivals = useMemo(
    () =>
      [...enabledProducts]
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        .slice(0, 8),
    [enabledProducts]
  );

  const recommended = useMemo(
    () =>
      enabledProducts
        .filter((p) => p.isFeatured || p.id.endsWith('5') || p.id.endsWith('7'))
        .slice(0, 8),
    [enabledProducts]
  );

  const scrollFlash = (dir: 'next' | 'prev') => {
    const el = flashScrollRef.current;
    if (!el) return;
    const amount = dir === 'next' ? -320 : 320;
    el.scrollBy({ left: amount, behavior: 'smooth' });
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };
  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null || activeBanners.length <= 1) return;
    const delta = e.changedTouches[0].clientX - touchStartX.current;
    if (Math.abs(delta) > 45) {
      if (delta > 0) {
        setActiveSlide((prev) => (prev + 1) % activeBanners.length);
      } else {
        setActiveSlide((prev) => (prev - 1 + activeBanners.length) % activeBanners.length);
      }
    }
    touchStartX.current = null;
  };

  const pad2 = (n: number) => String(n).padStart(2, '0');

  return (
    <div className="pb-6">
      {/* ==================== D. HERO PROMOTIONAL CAROUSEL ==================== */}
      <section className="max-w-7xl mx-auto px-3 sm:px-6 pt-3 sm:pt-5">
        <div
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          className="relative rounded-2xl overflow-hidden bg-[#F7F7F8] border border-gray-200/80 shadow-xs"
        >
          <div className="relative h-[250px] sm:h-[360px] lg:h-[420px]">
            {activeBanners.map((banner, idx) => {
              const isCurrent = idx === activeSlide;
              return (
                <div
                  key={banner.id}
                  aria-hidden={!isCurrent}
                  className={`absolute inset-0 transition-opacity duration-500 ${
                    isCurrent ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
                  }`}
                >
                  <img
                    src={banner.image}
                    alt={banner.title}
                    className="absolute inset-0 w-full h-full object-cover object-left"
                  />
                  {/* Subtle RTL right-side scrim so HTML Arabic copy stays ultra crisp */}
                  <div className="absolute inset-0 bg-gradient-to-l from-white/95 via-white/85 lg:via-white/65 to-transparent" />

                  <div className="relative z-10 h-full flex items-center px-5 sm:px-14 lg:px-16">
                    <div className="max-w-[260px] sm:max-w-[370px] lg:max-w-lg space-y-2.5 sm:space-y-4">
                      {banner.badge && (
                        <span
                          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-[11px] sm:text-xs font-extrabold ${
                            banner.accentColor === 'yellow'
                              ? 'bg-[#FFD600] text-[#202124]'
                              : banner.accentColor === 'dark'
                              ? 'bg-[#202124] text-[#FFD600]'
                              : 'bg-[#E60000] text-white'
                          }`}
                        >
                          {banner.badge}
                        </span>
                      )}
                      <h1 className="text-xl sm:text-3xl lg:text-[42px] font-extrabold text-[#202124] leading-[1.2] tracking-tight">
                        {banner.title}
                      </h1>
                      <p className="text-xs sm:text-base text-gray-700 leading-relaxed line-clamp-2 sm:line-clamp-none">
                        {banner.subtitle}
                      </p>
                      <div className="pt-1 sm:pt-2">
                        <Link
                          to={banner.buttonLink}
                          className="inline-flex items-center gap-2 px-5 sm:px-7 py-2.5 sm:py-3 rounded-lg bg-[#E60000] hover:bg-[#C20000] text-white text-xs sm:text-sm font-bold shadow-sm transition-all"
                        >
                          <span>{banner.buttonText}</span>
                          <ArrowLeft className="w-4 h-4" />
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Desktop Prev / Next Controls */}
          {activeBanners.length > 1 && (
            <>
              <button
                type="button"
                onClick={() =>
                  setActiveSlide((prev) => (prev - 1 + activeBanners.length) % activeBanners.length)
                }
                aria-label="البانر السابق"
                className="hidden sm:flex absolute right-3 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-white/90 hover:bg-white border border-gray-200 text-[#202124] items-center justify-center shadow-sm transition-colors"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() => setActiveSlide((prev) => (prev + 1) % activeBanners.length)}
                aria-label="البانر التالي"
                className="hidden sm:flex absolute left-3 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-white/90 hover:bg-white border border-gray-200 text-[#202124] items-center justify-center shadow-sm transition-colors"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>

              {/* Dots */}
              <div className="absolute bottom-3 inset-x-0 z-20 flex items-center justify-center gap-2">
                {activeBanners.map((b, i) => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => setActiveSlide(i)}
                    aria-label={`الانتقال للبانر ${i + 1}`}
                    className={`h-2 rounded-full transition-all ${
                      i === activeSlide ? 'w-7 bg-[#E60000]' : 'w-2 bg-gray-400/60 hover:bg-gray-600'
                    }`}
                  />
                ))}
              </div>
            </>
          )}
        </div>
      </section>

      {/* ==================== VALUE PROPOSITIONS STRIP ==================== */}
      <section className="max-w-7xl mx-auto px-3 sm:px-6 mt-5">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3">
          {[
            { icon: Truck, title: 'توصيل سريع', desc: 'للرياض وجميع مدن المملكة' },
            { icon: Store, title: 'استلام مجاني من الفرع', desc: 'ظهرة لبن – شارع الطائف' },
            { icon: BadgePercent, title: 'أسعار توفيرية يومية', desc: 'منتجات تبدأ من 3.50 ر.س' },
            { icon: RefreshCw, title: 'استبدال واسترجاع مرن', desc: 'تسوق بكل راحة واطمئنان' },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="flex items-center gap-3 p-3 sm:p-3.5 rounded-xl bg-[#F7F7F8] border border-gray-200/70"
              >
                <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-lg bg-white border border-gray-200 flex items-center justify-center shrink-0 text-[#E60000]">
                  <Icon className="w-4 h-4 sm:w-5 sm:h-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs sm:text-sm font-bold text-[#202124] truncate">{item.title}</p>
                  <p className="text-[11px] text-gray-500 truncate">{item.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ==================== E. SHOP BY CATEGORY (8 CARDS) ==================== */}
      <section className="max-w-7xl mx-auto px-3 sm:px-6 mt-9 sm:mt-11">
        <div className="flex items-center justify-between mb-4 sm:mb-5">
          <div>
            <h2 className="text-lg sm:text-2xl font-extrabold text-[#202124]">تسوق حسب القسم</h2>
            <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
              تشكيلة واسعة تغطي كل ركن في منزلك
            </p>
          </div>
          <Link
            to="/category/all"
            className="inline-flex items-center gap-1 text-xs sm:text-sm font-bold text-[#E60000] hover:underline"
          >
            <span>جميع الأقسام</span>
            <ChevronLeft className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5 sm:gap-3.5">
          {categories.slice(0, 8).map((cat) => (
            <Link
              key={cat.id}
              to={`/category/${cat.slug}`}
              className="group bg-white rounded-xl border border-gray-200/80 hover:border-[#E60000]/40 hover:shadow-md transition-all p-2.5 sm:p-3 flex flex-col items-center text-center"
            >
              <div className="w-full aspect-square rounded-lg bg-[#F7F7F8] p-2 mb-2.5 overflow-hidden">
                <img
                  src={cat.image}
                  alt={cat.name}
                  loading="lazy"
                  className="w-full h-full object-contain mix-blend-multiply group-hover:scale-105 transition-transform duration-300"
                />
              </div>
              <span className="text-xs sm:text-[13px] font-bold text-[#202124] group-hover:text-[#E60000] transition-colors leading-snug">
                {cat.name}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* ==================== F. FLASH DEALS (عروض اليوم) ==================== */}
      <section className="max-w-7xl mx-auto px-3 sm:px-6 mt-10 sm:mt-12">
        <div className="bg-[#F7F7F8] rounded-2xl border border-gray-200/80 p-4 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2">
                <span className="w-8 h-8 rounded-lg bg-[#E60000] text-white flex items-center justify-center">
                  <Flame className="w-5 h-5" />
                </span>
                <h2 className="text-lg sm:text-2xl font-extrabold text-[#202124]">عروض اليوم</h2>
              </div>

              {/* Functional Countdown Timer */}
              <div className="inline-flex items-center gap-1.5 bg-white border border-gray-200 px-3 py-1.5 rounded-lg">
                <Clock className="w-3.5 h-3.5 text-[#E60000]" />
                <span className="text-[11px] text-gray-500 font-medium hidden sm:inline">
                  تنتهي خلال:
                </span>
                <div dir="ltr" className="flex items-center gap-1 text-xs font-extrabold tabular-nums">
                  <span className="px-1.5 py-0.5 rounded bg-[#202124] text-white">
                    {pad2(countdown.hours)}
                  </span>
                  <span className="text-[#E60000]">:</span>
                  <span className="px-1.5 py-0.5 rounded bg-[#202124] text-white">
                    {pad2(countdown.minutes)}
                  </span>
                  <span className="text-[#E60000]">:</span>
                  <span className="px-1.5 py-0.5 rounded bg-[#E60000] text-white">
                    {pad2(countdown.seconds)}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <div className="hidden sm:flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => scrollFlash('prev')}
                  aria-label="السابق"
                  className="w-8 h-8 rounded-lg bg-white border border-gray-200 hover:border-gray-300 flex items-center justify-center text-[#202124]"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => scrollFlash('next')}
                  aria-label="التالي"
                  className="w-8 h-8 rounded-lg bg-white border border-gray-200 hover:border-gray-300 flex items-center justify-center text-[#202124]"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
              </div>
              <Link
                to="/offers"
                className="inline-flex items-center gap-1 px-3.5 py-2 rounded-lg bg-[#E60000] hover:bg-[#C20000] text-white text-xs font-bold transition-colors"
              >
                <span>عرض جميع العروض</span>
                <ChevronLeft className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          {/* Horizontal Product Carousel */}
          <div
            ref={flashScrollRef}
            className="flex gap-3 sm:gap-4 overflow-x-auto no-scrollbar pb-1 snap-x"
          >
            {flashDeals.map((product) => (
              <div
                key={product.id}
                className="w-[170px] sm:w-[225px] shrink-0 snap-start"
              >
                <ProductCard product={product} compact />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ==================== G. BEST SELLERS (الأكثر مبيعاً) ==================== */}
      <section className="max-w-7xl mx-auto px-3 sm:px-6 mt-10 sm:mt-12">
        <div className="flex items-center justify-between mb-4 sm:mb-5">
          <div>
            <h2 className="text-lg sm:text-2xl font-extrabold text-[#202124]">الأكثر مبيعاً</h2>
            <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
              المنتجات الأكثر طلباً وثقة لدى عملائنا
            </p>
          </div>
          <Link
            to="/category/all?sort=popular"
            className="inline-flex items-center gap-1 text-xs sm:text-sm font-bold text-[#E60000] hover:underline"
          >
            <span>عرض الكل</span>
            <ChevronLeft className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5 sm:gap-4">
          {bestSellers.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* ==================== H. PRODUCTS UNDER 10 SAR ==================== */}
      <section className="max-w-7xl mx-auto px-3 sm:px-6 mt-10 sm:mt-12">
        <div className="rounded-2xl border-2 border-[#FFD600] bg-[#FFFDF0] p-4 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
            <div className="flex items-center gap-2.5">
              <span className="px-3 py-1 rounded-lg bg-[#FFD600] text-[#202124] text-xs font-extrabold">
                توفير حقيقي
              </span>
              <h2 className="text-lg sm:text-2xl font-extrabold text-[#202124]">
                وفّر أكثر بأقل من 10 ريالات
              </h2>
            </div>
            <Link
              to="/category/all?maxPrice=10"
              className="inline-flex items-center gap-1 px-3.5 py-2 rounded-lg bg-[#202124] hover:bg-black text-white text-xs font-bold transition-colors"
            >
              <span>تصفح كل منتجات أقل من 10 ر.س</span>
              <ChevronLeft className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5 sm:gap-4">
            {underTen.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* ==================== I. TWO SIDE-BY-SIDE PROMOTIONAL BANNERS ==================== */}
      <section className="max-w-7xl mx-auto px-3 sm:px-6 mt-10 sm:mt-12">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Promo 1: Appliances */}
          <Link
            to="/category/appliances"
            className="group relative rounded-2xl overflow-hidden border border-gray-200 h-[190px] sm:h-[220px] flex items-center bg-[#F7F7F8]"
          >
            <img
              src="/images/banners/promo-1.jpg"
              alt="الأجهزة الكهربائية المنزلية"
              className="absolute inset-0 w-full h-full object-cover object-left group-hover:scale-[1.03] transition-transform duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-l from-white/95 via-white/80 to-transparent" />
            <div className="relative z-10 p-5 sm:p-7 max-w-[260px] space-y-2">
              <span className="inline-block px-2.5 py-0.5 rounded bg-[#E60000] text-white text-[11px] font-bold">
                الأجهزة الكهربائية
              </span>
              <h3 className="text-lg sm:text-xl font-extrabold text-[#202124] leading-snug">
                أجهزة عملية تسهل يومك في المطبخ
              </h3>
              <span className="inline-flex items-center gap-1 text-xs font-bold text-[#E60000] pt-1">
                <span>تسوق الأجهزة</span>
                <ArrowLeft className="w-3.5 h-3.5" />
              </span>
            </div>
          </Link>

          {/* Promo 2: Saudi Hospitality */}
          <Link
            to="/category/hospitality"
            className="group relative rounded-2xl overflow-hidden border border-gray-200 h-[190px] sm:h-[220px] flex items-center bg-[#F7F7F8]"
          >
            <img
              src="/images/banners/promo-2.jpg"
              alt="تشكيلة الضيافة والتقديم"
              className="absolute inset-0 w-full h-full object-cover object-left group-hover:scale-[1.03] transition-transform duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-l from-white/95 via-white/80 to-transparent" />
            <div className="relative z-10 p-5 sm:p-7 max-w-[260px] space-y-2">
              <span className="inline-block px-2.5 py-0.5 rounded bg-[#FFD600] text-[#202124] text-[11px] font-extrabold">
                الضيافة والتقديم
              </span>
              <h3 className="text-lg sm:text-xl font-extrabold text-[#202124] leading-snug">
                أناقة الضيافة السعودية بأفضل الأسعار
              </h3>
              <span className="inline-flex items-center gap-1 text-xs font-bold text-[#202124] pt-1">
                <span>اكتشف التشكيلة</span>
                <ArrowLeft className="w-3.5 h-3.5" />
              </span>
            </div>
          </Link>
        </div>
      </section>

      {/* ==================== J. NEW ARRIVALS (وصل حديثاً) ==================== */}
      <section className="max-w-7xl mx-auto px-3 sm:px-6 mt-10 sm:mt-12">
        <div className="flex items-center justify-between mb-4 sm:mb-5">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-[#E60000]" />
            <h2 className="text-lg sm:text-2xl font-extrabold text-[#202124]">وصل حديثاً</h2>
          </div>
          <Link
            to="/new-arrivals"
            className="inline-flex items-center gap-1 text-xs sm:text-sm font-bold text-[#E60000] hover:underline"
          >
            <span>عرض الكل</span>
            <ChevronLeft className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5 sm:gap-4">
          {newArrivals.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* ==================== K. RECOMMENDED PRODUCTS (اخترنا لك) ==================== */}
      <section className="max-w-7xl mx-auto px-3 sm:px-6 mt-10 sm:mt-12">
        <div className="flex items-center justify-between mb-4 sm:mb-5">
          <div>
            <h2 className="text-lg sm:text-2xl font-extrabold text-[#202124]">اخترنا لك</h2>
            <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
              منتجات منتقاة بعناية لتلبي احتياجات الأسرة اليومية
            </p>
          </div>
          <Link
            to="/category/all"
            className="inline-flex items-center gap-1 text-xs sm:text-sm font-bold text-[#E60000] hover:underline"
          >
            <span>تصفح المتجر</span>
            <ChevronLeft className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5 sm:gap-4">
          {recommended.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* ==================== L. BRANCH INFORMATION SECTION ==================== */}
      <section className="max-w-7xl mx-auto px-3 sm:px-6 mt-12">
        <div className="rounded-2xl bg-[#F7F7F8] border border-gray-200 overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-5">
            {/* Branch Details */}
            <div className="lg:col-span-3 p-6 sm:p-8 flex flex-col justify-center space-y-4">
              <div className="inline-flex items-center gap-2 text-xs font-extrabold text-[#E60000]">
                <MapPin className="w-4 h-4" />
                <span>زورونا في فرعنا الرئيسي بالرياض</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#202124]">
                {settings.storeNameAr}{' '}
                <span className="text-base font-bold text-gray-500" dir="ltr">
                  ({settings.storeNameEn})
                </span>
              </h2>
              <p className="text-sm sm:text-base text-gray-600 leading-relaxed">
                تسوق عبر الإنترنت واستفد من خدمة التوصيل السريع لباب منزلك أو اختر الاستلام المجاني
                المباشر من فرعنا في حي ظهرة لبن بمدينة الرياض.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div className="bg-white rounded-xl p-3.5 border border-gray-200/80">
                  <span className="text-xs text-gray-500 block mb-1">العنوان</span>
                  <p className="text-sm font-bold text-[#202124]">{settings.branchAddress}</p>
                </div>
                <div className="bg-white rounded-xl p-3.5 border border-gray-200/80">
                  <span className="text-xs text-gray-500 block mb-1">رقم التواصل والواتساب</span>
                  <a
                    href={`tel:${settings.phone.replace(/\s+/g, '')}`}
                    dir="ltr"
                    className="text-sm font-extrabold text-[#202124] hover:text-[#E60000] inline-block"
                  >
                    {settings.phone}
                  </a>
                </div>
              </div>

              <p className="text-xs text-gray-500 flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-gray-400 shrink-0" />
                <span>ساعات العمل: {settings.workingHours}</span>
              </p>

              <div className="flex flex-wrap gap-3 pt-2">
                <a
                  href={settings.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#E60000] hover:bg-[#C20000] text-white text-sm font-bold transition-colors"
                >
                  <Navigation className="w-4 h-4" />
                  <span>الاتجاهات عبر خرائط قوقل</span>
                </a>
                <a
                  href={`https://wa.me/${settings.whatsapp}?text=${encodeURIComponent(
                    'مرحباً طرق التوفير، لدي استفسار حول المنتجات والفرع'
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#25D366] hover:bg-[#1fb857] text-white text-sm font-bold transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>تواصل عبر واتساب</span>
                </a>
                <a
                  href={`tel:${settings.phone.replace(/\s+/g, '')}`}
                  className="inline-flex items-center gap-2 px-4 py-3 rounded-lg bg-white border border-gray-300 hover:bg-gray-50 text-[#202124] text-sm font-bold transition-colors"
                >
                  <Phone className="w-4 h-4 text-[#E60000]" />
                  <span>اتصال مباشر</span>
                </a>
              </div>
            </div>

            {/* Clean Stylized Riyadh Location Card */}
            <div className="lg:col-span-2 bg-[#202124] text-white p-6 sm:p-8 flex flex-col justify-between relative overflow-hidden min-h-[240px]">
              {/* Subtle geometric street grid background */}
              <div
                className="absolute inset-0 opacity-15"
                style={{
                  backgroundImage:
                    'linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)',
                  backgroundSize: '36px 36px',
                }}
              />
              <div className="relative z-10 flex items-center justify-between">
                <span className="px-3 py-1 rounded-md bg-[#FFD600] text-[#202124] text-xs font-extrabold">
                  الرياض — ظهرة لبن
                </span>
                <img
                  src="/images/logo.png"
                  alt="طرق التوفير"
                  className="w-11 h-11 rounded-full object-contain"
                />
              </div>

              <div className="relative z-10 my-6 flex flex-col items-center text-center">
                <div className="w-14 h-14 rounded-full bg-[#E60000] text-white flex items-center justify-center shadow-lg mb-3 ring-8 ring-[#E60000]/25">
                  <MapPin className="w-7 h-7" />
                </div>
                <p className="font-extrabold text-lg">فرع طرق التوفير</p>
                <p className="text-sm text-gray-300 mt-1">شارع الطائف — حي ظهرة لبن — الرياض</p>
              </div>

              <a
                href={settings.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="relative z-10 w-full py-2.5 rounded-lg bg-white text-[#202124] hover:bg-gray-100 text-xs font-extrabold text-center transition-colors"
              >
                فتح الموقع على Google Maps
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
