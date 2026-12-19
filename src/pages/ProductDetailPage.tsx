import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ChevronLeft,
  Heart,
  Share2,
  MessageCircle,
  ShoppingCart,
  Zap,
  Plus,
  Minus,
  CheckCircle2,
  Truck,
  Store,
  ZoomIn,
  X,
} from 'lucide-react';
import { useStore } from '../store/useStore';
import { PriceDisplay } from '../components/common/SaudiRiyalSymbol';
import { ProductCard } from '../components/store/ProductCard';
import { getDiscountPercent } from '../utils/format';

export const ProductDetailPage: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const products = useStore((s) => s.products);
  const categories = useStore((s) => s.categories);
  const wishlist = useStore((s) => s.wishlist);
  const recentlyViewed = useStore((s) => s.recentlyViewed);
  const settings = useStore((s) => s.settings);
  const addToCart = useStore((s) => s.addToCart);
  const toggleWishlist = useStore((s) => s.toggleWishlist);
  const addRecentlyViewed = useStore((s) => s.addRecentlyViewed);
  const showToast = useStore((s) => s.showToast);

  const product = products.find((p) => p.id === id);

  const [quantity, setQuantity] = useState(1);
  const [selectedVariants, setSelectedVariants] = useState<Record<string, string>>({});
  const [activeImage, setActiveImage] = useState<string>('');
  const [zoomOpen, setZoomOpen] = useState(false);

  useEffect(() => {
    if (!product) return;
    setActiveImage(product.image);
    setQuantity(1);
    const defaults: Record<string, string> = {};
    product.variants?.forEach((v) => {
      if (v.options.length > 0) defaults[v.label] = v.options[0];
    });
    setSelectedVariants(defaults);
    addRecentlyViewed(product.id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [product?.id]);

  const category = useMemo(
    () => categories.find((c) => c.id === product?.categoryId),
    [categories, product?.categoryId]
  );

  const gallery = useMemo(() => {
    if (!product) return [];
    const imgs = [product.image, ...(product.gallery || [])];
    return Array.from(new Set(imgs));
  }, [product]);

  const relatedProducts = useMemo(() => {
    if (!product) return [];
    const byIds = (product.relatedIds || [])
      .map((rid) => products.find((p) => p.id === rid && p.enabled))
      .filter((x): x is NonNullable<typeof x> => Boolean(x));
    if (byIds.length >= 4) return byIds.slice(0, 4);
    const sameCat = products.filter(
      (p) => p.enabled && p.id !== product.id && p.categoryId === product.categoryId && !byIds.some((b) => b.id === p.id)
    );
    return [...byIds, ...sameCat].slice(0, 4);
  }, [product, products]);

  const recentProducts = useMemo(() => {
    if (!product) return [];
    return recentlyViewed
      .filter((rid) => rid !== product.id)
      .map((rid) => products.find((p) => p.id === rid && p.enabled))
      .filter((x): x is NonNullable<typeof x> => Boolean(x))
      .slice(0, 4);
  }, [recentlyViewed, product, products]);

  if (!product) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <h1 className="text-2xl font-extrabold text-[#202124] mb-2">المنتج غير موجود</h1>
        <p className="text-sm text-gray-500 mb-6">ربما تم حذف هذا المنتج أو تغيير رابطه.</p>
        <Link
          to="/category/all"
          className="inline-flex px-6 py-2.5 rounded-lg bg-[#E60000] text-white text-sm font-bold"
        >
          تصفح جميع المنتجات
        </Link>
      </div>
    );
  }

  const isWishlisted = wishlist.includes(product.id);
  const discount = getDiscountPercent(product.price, product.originalPrice);
  const outOfStock = product.stock <= 0;

  const handleAddToCart = () => {
    addToCart(product.id, quantity, selectedVariants);
  };

  const handleBuyNow = () => {
    addToCart(product.id, quantity, selectedVariants);
    navigate('/checkout');
  };

  const handleShare = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title: product.name, url });
        return;
      } catch {
        // fallback to clipboard
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      showToast('تم نسخ رابط المنتج لمشاركته', 'info');
    } catch {
      showToast('يمكنك نسخ الرابط من شريط العنوان', 'info');
    }
  };

  const whatsappInquiryUrl = `https://wa.me/${settings.whatsapp}?text=${encodeURIComponent(
    `مرحباً طرق التوفير، أرغب بالاستفسار عن المنتج:\n${product.name}\nالرمز: ${product.sku}\nالسعر: ${product.price} ر.س`
  )}`;

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 py-5 sm:py-7 pb-24 md:pb-10">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-1.5 text-xs text-gray-500 mb-5 overflow-x-auto no-scrollbar whitespace-nowrap">
        <Link to="/" className="hover:text-[#E60000]">
          الرئيسية
        </Link>
        <ChevronLeft className="w-3.5 h-3.5 shrink-0" />
        {category && (
          <>
            <Link to={`/category/${category.slug}`} className="hover:text-[#E60000]">
              {category.name}
            </Link>
            <ChevronLeft className="w-3.5 h-3.5 shrink-0" />
          </>
        )}
        <span className="text-[#202124] font-semibold truncate">{product.name}</span>
      </nav>

      {/* Main Product Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10">
        {/* Gallery Column */}
        <div className="lg:col-span-5">
          <div className="sticky top-28 space-y-3">
            <div
              onClick={() => setZoomOpen(true)}
              className="group relative aspect-square rounded-2xl bg-[#F9F9FA] border border-gray-200 overflow-hidden cursor-zoom-in p-5 sm:p-8 flex items-center justify-center"
            >
              <img
                src={activeImage || product.image}
                alt={product.name}
                className="w-full h-full object-contain mix-blend-multiply group-hover:scale-105 transition-transform duration-300"
              />
              {discount > 0 && (
                <span className="absolute top-3 right-3 px-3 py-1 rounded-md bg-[#E60000] text-white text-xs font-extrabold">
                  خصم {discount}%
                </span>
              )}
              <button
                type="button"
                aria-label="تكبير الصورة"
                className="absolute bottom-3 left-3 w-9 h-9 rounded-lg bg-white/90 border border-gray-200 flex items-center justify-center text-gray-600 hover:text-[#202124]"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
            </div>

            {gallery.length > 1 && (
              <div className="flex gap-2 overflow-x-auto no-scrollbar">
                {gallery.map((img, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setActiveImage(img)}
                    className={`w-18 h-18 rounded-lg border-2 p-1.5 bg-[#F9F9FA] shrink-0 ${
                      activeImage === img ? 'border-[#E60000]' : 'border-gray-200'
                    }`}
                  >
                    <img src={img} alt="" className="w-full h-full object-contain" />
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Info & Purchase Column */}
        <div className="lg:col-span-7 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            {category && (
              <Link
                to={`/category/${category.slug}`}
                className="text-xs font-bold text-[#E60000] bg-[#E60000]/10 px-2.5 py-1 rounded-md"
              >
                {category.name}
              </Link>
            )}
            <span className="text-xs text-gray-400 font-medium" dir="ltr">
              SKU: {product.sku}
            </span>
          </div>

          <h1 className="text-xl sm:text-3xl font-extrabold text-[#202124] leading-snug">
            {product.name}
          </h1>

          {/* Pricing Block */}
          <div className="p-4 rounded-xl bg-[#F7F7F8] border border-gray-200/80 flex flex-wrap items-center justify-between gap-3">
            <div>
              <PriceDisplay
                amount={product.price}
                originalAmount={product.originalPrice}
                size="xl"
              />
              <p className="text-[11px] text-gray-500 mt-1">{settings.taxIncludedNote}</p>
            </div>
            <div>
              {outOfStock ? (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-red-50 text-red-700 text-xs font-bold">
                  نفد المخزون
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-emerald-50 text-emerald-700 text-xs font-bold">
                  <CheckCircle2 className="w-4 h-4" />
                  متوفر ({product.stock} قطعة)
                </span>
              )}
            </div>
          </div>

          {/* Description */}
          <p className="text-sm sm:text-[15px] text-gray-700 leading-relaxed">
            {product.description}
          </p>

          {/* Variant Selector */}
          {product.variants && product.variants.length > 0 && (
            <div className="space-y-3 pt-1">
              {product.variants.map((variant) => (
                <div key={variant.label}>
                  <span className="block text-xs font-bold text-[#202124] mb-2">
                    {variant.label}:{' '}
                    <span className="text-[#E60000]">{selectedVariants[variant.label]}</span>
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {variant.options.map((opt) => {
                      const active = selectedVariants[variant.label] === opt;
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() =>
                            setSelectedVariants((prev) => ({ ...prev, [variant.label]: opt }))
                          }
                          className={`px-3.5 py-2 rounded-lg text-xs font-bold border transition-colors ${
                            active
                              ? 'border-[#E60000] bg-[#E60000]/5 text-[#E60000]'
                              : 'border-gray-200 hover:border-gray-300 text-[#202124]'
                          }`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Quantity + Main Action Buttons */}
          <div className="pt-2 space-y-3">
            <div className="flex flex-wrap items-center gap-3">
              <div className="inline-flex items-center h-11 rounded-lg border border-gray-300 bg-white">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(product.stock || 1, q + 1))}
                  disabled={outOfStock || quantity >= product.stock}
                  className="w-10 h-full flex items-center justify-center hover:bg-gray-100 disabled:opacity-40"
                  aria-label="زيادة الكمية"
                >
                  <Plus className="w-4 h-4" />
                </button>
                <span className="w-12 text-center font-extrabold text-sm tabular-nums">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  disabled={outOfStock || quantity <= 1}
                  className="w-10 h-full flex items-center justify-center hover:bg-gray-100 disabled:opacity-40"
                  aria-label="تقليل الكمية"
                >
                  <Minus className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                disabled={outOfStock}
                onClick={handleAddToCart}
                className="flex-1 min-w-[160px] h-11 px-5 rounded-lg bg-[#E60000] hover:bg-[#C20000] disabled:bg-gray-300 text-white text-sm font-bold flex items-center justify-center gap-2 transition-colors"
              >
                <ShoppingCart className="w-4 h-4" />
                <span>أضف إلى السلة</span>
              </button>

              <button
                type="button"
                disabled={outOfStock}
                onClick={handleBuyNow}
                className="h-11 px-5 rounded-lg bg-[#202124] hover:bg-black disabled:bg-gray-300 text-white text-sm font-bold flex items-center justify-center gap-1.5 transition-colors"
              >
                <Zap className="w-4 h-4 text-[#FFD600]" />
                <span>اشترِ الآن</span>
              </button>
            </div>

            {/* Secondary actions: Wishlist, Share, WhatsApp Inquiry */}
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => toggleWishlist(product.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border text-xs font-bold transition-colors ${
                  isWishlisted
                    ? 'border-[#E60000] bg-[#E60000]/5 text-[#E60000]'
                    : 'border-gray-200 hover:bg-[#F7F7F8] text-[#202124]'
                }`}
              >
                <Heart className="w-4 h-4" fill={isWishlisted ? 'currentColor' : 'none'} />
                <span>{isWishlisted ? 'في المفضلة' : 'أضف للمفضلة'}</span>
              </button>

              <button
                type="button"
                onClick={handleShare}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-gray-200 hover:bg-[#F7F7F8] text-xs font-bold text-[#202124]"
              >
                <Share2 className="w-4 h-4" />
                <span>مشاركة المنتج</span>
              </button>

              <a
                href={whatsappInquiryUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#25D366]/10 border border-[#25D366]/30 hover:bg-[#25D366]/20 text-xs font-bold text-[#128C7E]"
              >
                <MessageCircle className="w-4 h-4" />
                <span>استفسر عبر واتساب</span>
              </a>
            </div>
          </div>

          {/* Delivery Highlights */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <div className="flex items-start gap-3 p-3.5 rounded-xl bg-[#F7F7F8] border border-gray-200/70">
              <Truck className="w-5 h-5 text-[#E60000] shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-bold text-[#202124]">توصيل سريع للمنزل</p>
                <p className="text-[11px] text-gray-500 mt-0.5">
                  مجاني للطلبات فوق {settings.freeShippingThreshold} ر.س، وإلا {settings.shippingFee} ر.س
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3 p-3.5 rounded-xl bg-[#F7F7F8] border border-gray-200/70">
              <Store className="w-5 h-5 text-[#E60000] shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-bold text-[#202124]">استلام مجاني من الفرع</p>
                <p className="text-[11px] text-gray-500 mt-0.5">{settings.branchAddress}</p>
              </div>
            </div>
          </div>

          {/* Specifications Table */}
          <div className="pt-3">
            <h2 className="text-base font-extrabold text-[#202124] mb-3">مواصفات المنتج</h2>
            <div className="rounded-xl border border-gray-200 overflow-hidden divide-y divide-gray-100">
              {Object.entries(product.specifications).map(([key, val], idx) => (
                <div
                  key={key}
                  className={`grid grid-cols-3 gap-3 px-4 py-2.5 text-xs sm:text-sm ${
                    idx % 2 === 0 ? 'bg-[#F7F7F8]/70' : 'bg-white'
                  }`}
                >
                  <span className="font-bold text-gray-600">{key}</span>
                  <span className="col-span-2 text-[#202124] font-medium">{val}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="mt-12 pt-8 border-t border-gray-200">
          <h2 className="text-lg sm:text-xl font-extrabold text-[#202124] mb-4">منتجات مشابهة</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5 sm:gap-4">
            {relatedProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* Recently Viewed Products */}
      {recentProducts.length > 0 && (
        <section className="mt-10 pt-8 border-t border-gray-200">
          <h2 className="text-lg sm:text-xl font-extrabold text-[#202124] mb-4">شاهدتها مؤخراً</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5 sm:gap-4">
            {recentProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* Mobile Sticky Add-to-Cart Bar */}
      <div className="md:hidden fixed bottom-[calc(3.5rem+env(safe-area-inset-bottom))] inset-x-0 z-40 bg-white border-t border-gray-200 px-3 py-2.5 shadow-[0_-4px_12px_rgba(0,0,0,0.06)] flex items-center justify-between gap-3">
        <div>
          <span className="block text-[10px] text-gray-500">السعر</span>
          <PriceDisplay amount={product.price * quantity} size="md" />
        </div>
        <button
          type="button"
          disabled={outOfStock}
          onClick={handleAddToCart}
          className="flex-1 max-w-[220px] h-10 rounded-lg bg-[#E60000] text-white text-xs font-bold flex items-center justify-center gap-1.5 disabled:bg-gray-300"
        >
          <ShoppingCart className="w-4 h-4" />
          <span>{outOfStock ? 'غير متوفر' : 'أضف إلى السلة'}</span>
        </button>
      </div>

      {/* Fullscreen Image Zoom Modal */}
      {zoomOpen && (
        <div
          className="fixed inset-0 z-[80] bg-black/80 flex items-center justify-center p-4"
          onClick={() => setZoomOpen(false)}
        >
          <button
            type="button"
            onClick={() => setZoomOpen(false)}
            aria-label="إغلاق التكبير"
            className="absolute top-4 left-4 w-10 h-10 rounded-full bg-white text-[#202124] flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>
          <img
            src={activeImage || product.image}
            alt={product.name}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[85vh] max-w-[92vw] bg-white rounded-2xl p-6 object-contain"
          />
        </div>
      )}
    </div>
  );
};
