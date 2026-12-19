import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ShoppingBag,
  Plus,
  Minus,
  Trash2,
  Heart,
  Tag,
  ArrowLeft,
  ArrowRight,
  Truck,
} from 'lucide-react';
import { useStore } from '../store/useStore';
import { PriceDisplay } from '../components/common/SaudiRiyalSymbol';

export const CartPage: React.FC = () => {
  const navigate = useNavigate();
  const cart = useStore((s) => s.cart);
  const products = useStore((s) => s.products);
  const coupons = useStore((s) => s.coupons);
  const appliedCouponCode = useStore((s) => s.appliedCouponCode);
  const settings = useStore((s) => s.settings);
  const updateCartQuantity = useStore((s) => s.updateCartQuantity);
  const removeFromCart = useStore((s) => s.removeFromCart);
  const moveCartItemToWishlist = useStore((s) => s.moveCartItemToWishlist);
  const applyCoupon = useStore((s) => s.applyCoupon);
  const removeCoupon = useStore((s) => s.removeCoupon);

  const [couponInput, setCouponInput] = useState('');
  const [couponFeedback, setCouponFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const items = cart
    .map((ci) => {
      const product = products.find((p) => p.id === ci.productId);
      return product ? { ...ci, product } : null;
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);

  const subtotal = items.reduce((sum, i) => sum + i.product.price * i.quantity, 0);
  const activeCoupon = appliedCouponCode
    ? coupons.find((c) => c.code.toUpperCase() === appliedCouponCode.toUpperCase() && c.active)
    : undefined;
  const discount =
    activeCoupon && subtotal >= activeCoupon.minOrderAmount
      ? Number(((subtotal * activeCoupon.discountPercent) / 100).toFixed(2))
      : 0;
  const afterDiscount = Math.max(0, subtotal - discount);
  const freeRemaining = Math.max(0, settings.freeShippingThreshold - afterDiscount);
  const shippingFee =
    items.length === 0 || afterDiscount >= settings.freeShippingThreshold ? 0 : settings.shippingFee;
  const total = afterDiscount + shippingFee;

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    const res = applyCoupon(couponInput);
    setCouponFeedback({ ok: res.ok, text: res.message });
    if (res.ok) setCouponInput('');
  };

  if (items.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <div className="w-20 h-20 rounded-full bg-[#F7F7F8] border border-gray-200 mx-auto flex items-center justify-center mb-4">
          <ShoppingBag className="w-9 h-9 text-gray-400" />
        </div>
        <h1 className="text-2xl font-extrabold text-[#202124] mb-2">سلة التسوق فارغة حالياً</h1>
        <p className="text-sm text-gray-500 mb-6">
          تصفح منتجات طرق التوفير وأضف احتياجات منزلك إلى السلة لتستفيد من عروضنا اليومية.
        </p>
        <Link
          to="/category/all"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#E60000] hover:bg-[#C20000] text-white text-sm font-bold transition-colors"
        >
          <span>مواصلة التسوق</span>
          <ArrowLeft className="w-4 h-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 py-6 sm:py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl sm:text-2xl font-extrabold text-[#202124]">
          سلة التسوق ({items.reduce((s, i) => s + i.quantity, 0)} منتج)
        </h1>
        <Link
          to="/category/all"
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#E60000] hover:underline"
        >
          <ArrowRight className="w-4 h-4" />
          <span>مواصلة التسوق</span>
        </Link>
      </div>

      {/* Free Shipping Bar */}
      <div className="mb-6 p-3.5 rounded-xl bg-[#F7F7F8] border border-gray-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#202124]">
          <Truck className="w-4 h-4 text-[#E60000] shrink-0" />
          {freeRemaining > 0 ? (
            <span>
              أضف منتجات بقيمة{' '}
              <strong className="text-[#E60000]">{freeRemaining.toFixed(2)} ر.س</strong> للحصول على
              توصيل مجاني (أو اختر الاستلام المجاني من الفرع عند إتمام الطلب).
            </span>
          ) : (
            <span className="text-emerald-700 font-bold">
              ممتاز! طلبك مؤهل للتوصيل المجاني داخل المملكة.
            </span>
          )}
        </div>
        <div className="w-full sm:w-44 h-2 rounded-full bg-gray-200 overflow-hidden shrink-0">
          <div
            className="h-full bg-[#E60000]"
            style={{
              width: `${Math.min(100, (afterDiscount / settings.freeShippingThreshold) * 100)}%`,
            }}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Cart Items List */}
        <div className="lg:col-span-8 space-y-3">
          {items.map(({ product, quantity, selectedVariants }) => (
            <div
              key={product.id}
              className="bg-white rounded-xl border border-gray-200 p-3.5 sm:p-4 flex gap-3.5 sm:gap-4"
            >
              <Link
                to={`/product/${product.id}`}
                className="w-22 h-22 sm:w-28 sm:h-28 rounded-lg bg-[#F7F7F8] border border-gray-100 p-2 shrink-0"
              >
                <img
                  src={product.image}
                  alt={product.name}
                  className="w-full h-full object-contain mix-blend-multiply"
                />
              </Link>

              <div className="flex-1 min-w-0 flex flex-col justify-between">
                <div>
                  <Link
                    to={`/product/${product.id}`}
                    className="text-sm sm:text-base font-bold text-[#202124] hover:text-[#E60000] line-clamp-2"
                  >
                    {product.name}
                  </Link>
                  {selectedVariants && Object.keys(selectedVariants).length > 0 && (
                    <p className="text-xs text-gray-500 mt-1">
                      {Object.entries(selectedVariants)
                        .map(([k, v]) => `${k}: ${v}`)
                        .join(' — ')}
                    </p>
                  )}
                  <div className="mt-1.5 flex items-center gap-3">
                    <PriceDisplay
                      amount={product.price}
                      originalAmount={product.originalPrice}
                      size="md"
                    />
                  </div>
                </div>

                <div className="mt-3 pt-3 border-t border-gray-100 flex flex-wrap items-center justify-between gap-2">
                  <div className="inline-flex items-center rounded-lg border border-gray-300 bg-white">
                    <button
                      type="button"
                      onClick={() => updateCartQuantity(product.id, quantity + 1)}
                      disabled={quantity >= product.stock}
                      className="w-8 h-8 flex items-center justify-center hover:bg-gray-100 disabled:opacity-40"
                      aria-label="زيادة الكمية"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                    <span className="w-10 text-center text-sm font-extrabold tabular-nums">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateCartQuantity(product.id, quantity - 1)}
                      className="w-8 h-8 flex items-center justify-center hover:bg-gray-100"
                      aria-label="تقليل الكمية"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => moveCartItemToWishlist(product.id)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-gray-500 hover:text-[#E60000]"
                    >
                      <Heart className="w-3.5 h-3.5" />
                      <span>نقل للمفضلة</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => removeFromCart(product.id)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-gray-500 hover:text-[#E60000]"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>حذف</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Order Summary Column */}
        <aside className="lg:col-span-4">
          <div className="sticky top-28 bg-white rounded-xl border border-gray-200 p-5 space-y-4">
            <h2 className="text-base font-extrabold text-[#202124] pb-3 border-b border-gray-100">
              ملخص الطلب
            </h2>

            {/* Coupon Code */}
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1.5">كود الخصم</label>
              {activeCoupon ? (
                <div className="flex items-center justify-between px-3 py-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-xs">
                  <span className="font-bold text-emerald-800 flex items-center gap-1.5">
                    <Tag className="w-3.5 h-3.5" />
                    {activeCoupon.code} (خصم {activeCoupon.discountPercent}%)
                  </span>
                  <button
                    type="button"
                    onClick={removeCoupon}
                    className="text-red-600 font-bold hover:underline"
                  >
                    إزالة
                  </button>
                </div>
              ) : (
                <>
                  <form onSubmit={handleApplyCoupon} className="flex gap-2">
                    <input
                      type="text"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value)}
                      placeholder="أدخل كود الخصم (TAWFEER10)"
                      className="flex-1 h-10 px-3 rounded-lg border border-gray-200 text-xs focus:outline-none focus:border-[#E60000]"
                    />
                    <button
                      type="submit"
                      className="px-4 h-10 rounded-lg bg-[#202124] hover:bg-black text-white text-xs font-bold"
                    >
                      تطبيق
                    </button>
                  </form>
                  {couponFeedback && (
                    <p
                      className={`text-xs mt-1.5 font-medium ${
                        couponFeedback.ok ? 'text-emerald-600' : 'text-[#E60000]'
                      }`}
                    >
                      {couponFeedback.text}
                    </p>
                  )}
                  <p className="text-[11px] text-gray-400 mt-1.5">
                    كود تجريبي متاح: <strong className="text-[#202124]">TAWFEER10</strong> لخصم 10%
                  </p>
                </>
              )}
            </div>

            {/* Totals Breakdown */}
            <div className="space-y-2.5 text-sm pt-2 border-t border-gray-100">
              <div className="flex justify-between text-gray-600">
                <span>المجموع الفرعي</span>
                <PriceDisplay amount={subtotal} size="sm" />
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-emerald-700 font-semibold">
                  <span>خصم الكوبون</span>
                  <span>- {discount.toFixed(2)} ر.س</span>
                </div>
              )}
              <div className="flex justify-between text-gray-600">
                <span>رسوم التوصيل التقديرية</span>
                <span className={shippingFee === 0 ? 'text-emerald-700 font-bold' : ''}>
                  {shippingFee === 0 ? 'مجاني' : `${shippingFee} ر.س`}
                </span>
              </div>
              <div className="flex justify-between pt-3 border-t border-gray-200 text-base font-extrabold text-[#202124]">
                <span>الإجمالي النهائي</span>
                <PriceDisplay amount={total} size="lg" />
              </div>
            </div>

            <button
              type="button"
              onClick={() => navigate('/checkout')}
              className="w-full h-12 rounded-lg bg-[#E60000] hover:bg-[#C20000] text-white text-sm font-bold flex items-center justify-center gap-2 transition-colors"
            >
              <span>متابعة لإتمام الطلب</span>
              <ArrowLeft className="w-4 h-4" />
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
};
