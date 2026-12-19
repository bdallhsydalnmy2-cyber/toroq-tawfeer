import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { X, ShoppingBag, Plus, Minus, Trash2, Heart, Tag, Truck, ArrowLeft } from 'lucide-react';
import { useStore } from '../../store/useStore';
import { PriceDisplay } from '../common/SaudiRiyalSymbol';

export const CartDrawer: React.FC = () => {
  const navigate = useNavigate();
  const open = useStore((s) => s.cartDrawerOpen);
  const setOpen = useStore((s) => s.setCartDrawerOpen);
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
  const [couponMsg, setCouponMsg] = useState<{ ok: boolean; text: string } | null>(null);

  if (!open) return null;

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
  const freeShippingRemaining = Math.max(0, settings.freeShippingThreshold - afterDiscount);
  const shippingFee =
    items.length === 0 || afterDiscount >= settings.freeShippingThreshold ? 0 : settings.shippingFee;
  const total = afterDiscount + shippingFee;

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    const res = applyCoupon(couponInput);
    setCouponMsg({ ok: res.ok, text: res.message });
    if (res.ok) setCouponInput('');
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/45 transition-opacity"
        onClick={() => setOpen(false)}
      />

      {/* Drawer Panel (slides from left edge in RTL) */}
      <aside className="relative z-10 w-full max-w-md bg-white h-full shadow-2xl flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-200">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-[#E60000]" />
            <h2 className="font-bold text-base text-[#202124]">
              سلة التسوق ({items.reduce((s, i) => s + i.quantity, 0)})
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="إغلاق السلة"
            className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Free Shipping Progress */}
        {items.length > 0 && (
          <div className="px-5 py-2.5 bg-[#F7F7F8] border-b border-gray-200">
            <div className="flex items-center gap-2 text-xs font-medium text-[#202124]">
              <Truck className="w-4 h-4 text-[#E60000] shrink-0" />
              {freeShippingRemaining > 0 ? (
                <span>
                  أضف منتجات بقيمة{' '}
                  <strong className="text-[#E60000]">{freeShippingRemaining.toFixed(0)} ر.س</strong>{' '}
                  للحصول على توصيل مجاني
                </span>
              ) : (
                <span className="text-emerald-700 font-bold">
                  تهانينا! طلبك مؤهل للتوصيل المجاني
                </span>
              )}
            </div>
            <div className="mt-1.5 h-1.5 w-full bg-gray-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-[#E60000] transition-all duration-300"
                style={{
                  width: `${Math.min(100, (afterDiscount / settings.freeShippingThreshold) * 100)}%`,
                }}
              />
            </div>
          </div>
        )}

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto px-5 py-4">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <div className="w-16 h-16 rounded-full bg-[#F7F7F8] flex items-center justify-center mb-4">
                <ShoppingBag className="w-8 h-8 text-gray-400" />
              </div>
              <h3 className="font-bold text-base text-[#202124] mb-1">سلة التسوق فارغة</h3>
              <p className="text-sm text-gray-500 mb-5">
                تصفح تشكيلتنا الواسعة وأضف احتياجات منزلك بأفضل الأسعار
              </p>
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  navigate('/category/all');
                }}
                className="px-5 py-2.5 rounded-lg bg-[#E60000] text-white text-sm font-bold hover:bg-[#C20000] transition-colors"
              >
                تسوق المنتجات الآن
              </button>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {items.map(({ product, quantity, selectedVariants }) => (
                <div key={product.id} className="py-3.5 flex gap-3">
                  <Link
                    to={`/product/${product.id}`}
                    onClick={() => setOpen(false)}
                    className="w-20 h-20 rounded-lg bg-[#F7F7F8] border border-gray-100 p-1.5 shrink-0"
                  >
                    <img
                      src={product.image}
                      alt={product.name}
                      className="w-full h-full object-contain mix-blend-multiply"
                    />
                  </Link>
                  <div className="flex-1 min-w-0">
                    <Link
                      to={`/product/${product.id}`}
                      onClick={() => setOpen(false)}
                      className="text-sm font-semibold text-[#202124] hover:text-[#E60000] line-clamp-2 leading-snug"
                    >
                      {product.name}
                    </Link>
                    {selectedVariants && Object.keys(selectedVariants).length > 0 && (
                      <p className="text-[11px] text-gray-500 mt-0.5">
                        {Object.entries(selectedVariants)
                          .map(([k, v]) => `${k}: ${v}`)
                          .join(' | ')}
                      </p>
                    )}
                    <div className="mt-1.5">
                      <PriceDisplay amount={product.price * quantity} size="sm" />
                    </div>
                    <div className="mt-2 flex items-center justify-between gap-2">
                      <div className="inline-flex items-center rounded-md border border-gray-200 bg-white">
                        <button
                          type="button"
                          onClick={() => updateCartQuantity(product.id, quantity + 1)}
                          className="w-7 h-7 flex items-center justify-center hover:bg-gray-100 text-[#202124]"
                          aria-label="زيادة"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-8 text-center text-xs font-bold tabular-nums">
                          {quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateCartQuantity(product.id, quantity - 1)}
                          className="w-7 h-7 flex items-center justify-center hover:bg-gray-100 text-[#202124]"
                          aria-label="نقصان"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => moveCartItemToWishlist(product.id)}
                          title="نقل للمفضلة"
                          className="p-1.5 rounded text-gray-400 hover:text-[#E60000] hover:bg-gray-100"
                        >
                          <Heart className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeFromCart(product.id)}
                          title="حذف"
                          className="p-1.5 rounded text-gray-400 hover:text-[#E60000] hover:bg-gray-100"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer Summary */}
        {items.length > 0 && (
          <div className="border-t border-gray-200 bg-white px-5 py-4 space-y-3">
            {/* Coupon Box */}
            {activeCoupon ? (
              <div className="flex items-center justify-between px-3 py-2 rounded-lg bg-emerald-50 border border-emerald-200 text-xs">
                <span className="font-bold text-emerald-800 flex items-center gap-1.5">
                  <Tag className="w-3.5 h-3.5" />
                  كود {activeCoupon.code} ({activeCoupon.discountPercent}% خصم)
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
              <div>
                <form onSubmit={handleApplyCoupon} className="flex gap-2">
                  <input
                    type="text"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                    placeholder="كود الخصم (جرّب TAWFEER10)"
                    className="flex-1 h-9 px-3 rounded-lg border border-gray-200 text-xs focus:outline-none focus:border-[#E60000]"
                  />
                  <button
                    type="submit"
                    className="px-3.5 h-9 rounded-lg bg-[#202124] hover:bg-black text-white text-xs font-bold transition-colors"
                  >
                    تطبيق
                  </button>
                </form>
                {couponMsg && (
                  <p className={`text-[11px] mt-1 ${couponMsg.ok ? 'text-emerald-600' : 'text-[#E60000]'}`}>
                    {couponMsg.text}
                  </p>
                )}
              </div>
            )}

            {/* Totals */}
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-gray-600">
                <span>المجموع الفرعي</span>
                <PriceDisplay amount={subtotal} size="sm" />
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-emerald-700 font-semibold">
                  <span>الخصم</span>
                  <span>- {discount.toFixed(2)} ر.س</span>
                </div>
              )}
              <div className="flex justify-between text-gray-600">
                <span>التوصيل</span>
                <span className={shippingFee === 0 ? 'text-emerald-700 font-bold text-xs' : ''}>
                  {shippingFee === 0 ? 'مجاني' : `${shippingFee} ر.س`}
                </span>
              </div>
              <div className="flex justify-between pt-2 border-t border-gray-100 font-extrabold text-[#202124]">
                <span>الإجمالي</span>
                <PriceDisplay amount={total} size="md" />
              </div>
            </div>

            {/* CTAs */}
            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  navigate('/cart');
                }}
                className="h-10 rounded-lg border border-gray-300 hover:bg-[#F7F7F8] text-[#202124] text-xs font-bold transition-colors"
              >
                عرض السلة
              </button>
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  navigate('/checkout');
                }}
                className="h-10 rounded-lg bg-[#E60000] hover:bg-[#C20000] text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
              >
                <span>إتمام الطلب</span>
                <ArrowLeft className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
};
