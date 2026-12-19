import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Truck,
  Store,
  CreditCard,
  Banknote,
  Smartphone,
  ShieldAlert,
  CheckCircle2,
  MapPin,
  ArrowRight,
  Tag,
} from 'lucide-react';
import { useStore } from '../store/useStore';
import { DeliveryMethod, PaymentMethod } from '../types/store';
import { PriceDisplay } from '../components/common/SaudiRiyalSymbol';
import {
  RIYADH_DISTRICTS,
  SAUDI_CITIES,
  formatSaudiMobileDisplay,
  isValidSaudiMobile,
} from '../utils/format';

export const CheckoutPage: React.FC = () => {
  const navigate = useNavigate();
  const cart = useStore((s) => s.cart);
  const products = useStore((s) => s.products);
  const coupons = useStore((s) => s.coupons);
  const appliedCouponCode = useStore((s) => s.appliedCouponCode);
  const settings = useStore((s) => s.settings);
  const customerProfile = useStore((s) => s.customerProfile);
  const customerAddresses = useStore((s) => s.customerAddresses);
  const placeOrder = useStore((s) => s.placeOrder);
  const applyCoupon = useStore((s) => s.applyCoupon);
  const removeCoupon = useStore((s) => s.removeCoupon);

  const defaultAddr = customerAddresses.find((a) => a.isDefault) || customerAddresses[0];

  const [fullName, setFullName] = useState(customerProfile.fullName || '');
  const [phone, setPhone] = useState(customerProfile.phone || '');
  const [city, setCity] = useState(defaultAddr?.city || 'الرياض');
  const [district, setDistrict] = useState(defaultAddr?.district || 'ظهرة لبن');
  const [street, setStreet] = useState(defaultAddr?.street || '');
  const [buildingNumber, setBuildingNumber] = useState(defaultAddr?.buildingNumber || '');
  const [notes, setNotes] = useState('');

  const [deliveryMethod, setDeliveryMethod] = useState<DeliveryMethod>('home_delivery');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cod');
  const [couponInput, setCouponInput] = useState('');
  const [couponError, setCouponError] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const items = cart
    .map((ci) => {
      const p = products.find((x) => x.id === ci.productId);
      return p ? { ...ci, product: p } : null;
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);

  if (items.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <h1 className="text-xl font-extrabold text-[#202124] mb-2">لا توجد منتجات في السلة</h1>
        <p className="text-sm text-gray-500 mb-6">أضف منتجات إلى سلتك أولاً لإتمام الطلب.</p>
        <Link
          to="/category/all"
          className="inline-flex px-6 py-2.5 rounded-lg bg-[#E60000] text-white text-sm font-bold"
        >
          العودة للتسوق
        </Link>
      </div>
    );
  }

  const subtotal = items.reduce((sum, i) => sum + i.product.price * i.quantity, 0);
  const activeCoupon = appliedCouponCode
    ? coupons.find((c) => c.code.toUpperCase() === appliedCouponCode.toUpperCase() && c.active)
    : undefined;
  const discount =
    activeCoupon && subtotal >= activeCoupon.minOrderAmount
      ? Number(((subtotal * activeCoupon.discountPercent) / 100).toFixed(2))
      : 0;
  const afterDiscount = Math.max(0, subtotal - discount);
  const shippingFee =
    deliveryMethod === 'branch_pickup'
      ? 0
      : afterDiscount >= settings.freeShippingThreshold
      ? 0
      : settings.shippingFee;
  const total = afterDiscount + shippingFee;

  const validate = () => {
    const nextErrors: Record<string, string> = {};
    if (fullName.trim().length < 3) nextErrors.fullName = 'يرجى إدخال الاسم الكامل';
    if (!isValidSaudiMobile(phone)) {
      nextErrors.phone = 'يرجى إدخال رقم جوال سعودي صحيح (مثال: 0501234567)';
    }
    if (deliveryMethod === 'home_delivery') {
      if (!city.trim()) nextErrors.city = 'يرجى اختيار المدينة';
      if (!district.trim()) nextErrors.district = 'يرجى إدخال الحي';
      if (!street.trim()) nextErrors.street = 'يرجى إدخال اسم الشارع';
      if (!buildingNumber.trim()) nextErrors.buildingNumber = 'يرجى إدخال رقم المبنى';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    const order = placeOrder({
      customer: {
        fullName: fullName.trim(),
        phone: formatSaudiMobileDisplay(phone),
        city: deliveryMethod === 'branch_pickup' ? 'الرياض' : city,
        district: deliveryMethod === 'branch_pickup' ? 'ظهرة لبن (استلام من الفرع)' : district.trim(),
        street: deliveryMethod === 'branch_pickup' ? 'شارع الطائف' : street.trim(),
        buildingNumber: deliveryMethod === 'branch_pickup' ? 'فرع طرق التوفير' : buildingNumber.trim(),
        notes: notes.trim() || undefined,
      },
      deliveryMethod,
      paymentMethod,
    });

    if (order) {
      navigate(`/order-success/${order.id}`);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 py-6 sm:py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl sm:text-2xl font-extrabold text-[#202124]">إتمام الطلب</h1>
        <Link
          to="/cart"
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-gray-600 hover:text-[#E60000]"
        >
          <ArrowRight className="w-4 h-4" />
          <span>العودة للسلة</span>
        </Link>
      </div>

      {/* Clear Demo Simulation Notice */}
      <div className="mb-6 p-3.5 rounded-xl bg-[#FFFDF0] border border-[#FFD600] flex items-start gap-2.5 text-xs sm:text-sm text-[#202124]">
        <ShieldAlert className="w-5 h-5 text-[#E60000] shrink-0 mt-0.5" />
        <div>
          <strong>بيئة عرض تجريبية:</strong> جميع خيارات الدفع الإلكتروني هي محاكاة للعرض فقط، ولا
          يتم تحصيل أي مبالغ حقيقية أو طلب بيانات بطاقة بنكية. سيتم حفظ الطلب محلياً ليظهر فوراً في
          حسابك وفي لوحة الإدارة.
        </div>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left/Main Form */}
        <div className="lg:col-span-8 space-y-5">
          {/* 1. Delivery Method */}
          <section className="bg-white rounded-xl border border-gray-200 p-5">
            <h2 className="text-base font-extrabold text-[#202124] mb-4">1. طريقة الاستلام والتوصيل</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setDeliveryMethod('home_delivery')}
                className={`p-4 rounded-xl border-2 text-right flex items-start gap-3 transition-all ${
                  deliveryMethod === 'home_delivery'
                    ? 'border-[#E60000] bg-[#E60000]/5'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <Truck
                  className={`w-5 h-5 shrink-0 mt-0.5 ${
                    deliveryMethod === 'home_delivery' ? 'text-[#E60000]' : 'text-gray-500'
                  }`}
                />
                <div>
                  <p className="text-sm font-bold text-[#202124]">التوصيل إلى المنزل</p>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {afterDiscount >= settings.freeShippingThreshold
                      ? 'توصيل مجاني لطلبك!'
                      : `${settings.shippingFee} ر.س (مجاني فوق ${settings.freeShippingThreshold} ر.س)`}
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setDeliveryMethod('branch_pickup')}
                className={`p-4 rounded-xl border-2 text-right flex items-start gap-3 transition-all ${
                  deliveryMethod === 'branch_pickup'
                    ? 'border-[#E60000] bg-[#E60000]/5'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <Store
                  className={`w-5 h-5 shrink-0 mt-0.5 ${
                    deliveryMethod === 'branch_pickup' ? 'text-[#E60000]' : 'text-gray-500'
                  }`}
                />
                <div>
                  <p className="text-sm font-bold text-[#202124]">الاستلام من الفرع (مجاني)</p>
                  <p className="text-xs text-gray-500 mt-0.5">{settings.branchAddress}</p>
                </div>
              </button>
            </div>
          </section>

          {/* 2. Customer Information */}
          <section className="bg-white rounded-xl border border-gray-200 p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-extrabold text-[#202124]">2. بيانات العميل والعنوان</h2>
              {deliveryMethod === 'home_delivery' && customerAddresses.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {customerAddresses.map((addr) => (
                    <button
                      key={addr.id}
                      type="button"
                      onClick={() => {
                        setCity(addr.city);
                        setDistrict(addr.district);
                        setStreet(addr.street);
                        setBuildingNumber(addr.buildingNumber);
                        setPhone(addr.phone);
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#F7F7F8] hover:bg-gray-200 text-[11px] font-bold text-[#202124]"
                    >
                      <MapPin className="w-3 h-3 text-[#E60000]" />
                      {addr.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1.5">
                  الاسم الكامل <span className="text-[#E60000]">*</span>
                </label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="مثال: عبدالعزيز محمد السبيعي"
                  className="w-full h-11 px-3.5 rounded-lg border border-gray-300 text-sm focus:outline-none focus:border-[#E60000]"
                />
                {errors.fullName && (
                  <p className="text-xs text-[#E60000] mt-1">{errors.fullName}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1.5">
                  رقم الجوال <span className="text-[#E60000]">*</span>
                </label>
                <input
                  type="tel"
                  dir="ltr"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="05XXXXXXXX"
                  className="w-full h-11 px-3.5 rounded-lg border border-gray-300 text-sm text-right focus:outline-none focus:border-[#E60000]"
                />
                {errors.phone && <p className="text-xs text-[#E60000] mt-1">{errors.phone}</p>}
              </div>
            </div>

            {deliveryMethod === 'home_delivery' ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1.5">
                    المدينة <span className="text-[#E60000]">*</span>
                  </label>
                  <select
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-lg border border-gray-300 text-sm bg-white focus:outline-none focus:border-[#E60000]"
                  >
                    {SAUDI_CITIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1.5">
                    الحي <span className="text-[#E60000]">*</span>
                  </label>
                  <input
                    type="text"
                    list="riyadh-districts"
                    value={district}
                    onChange={(e) => setDistrict(e.target.value)}
                    placeholder="مثال: ظهرة لبن"
                    className="w-full h-11 px-3.5 rounded-lg border border-gray-300 text-sm focus:outline-none focus:border-[#E60000]"
                  />
                  <datalist id="riyadh-districts">
                    {RIYADH_DISTRICTS.map((d) => (
                      <option key={d} value={d} />
                    ))}
                  </datalist>
                  {errors.district && (
                    <p className="text-xs text-[#E60000] mt-1">{errors.district}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1.5">
                    الشارع <span className="text-[#E60000]">*</span>
                  </label>
                  <input
                    type="text"
                    value={street}
                    onChange={(e) => setStreet(e.target.value)}
                    placeholder="مثال: شارع الطائف"
                    className="w-full h-11 px-3.5 rounded-lg border border-gray-300 text-sm focus:outline-none focus:border-[#E60000]"
                  />
                  {errors.street && <p className="text-xs text-[#E60000] mt-1">{errors.street}</p>}
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1.5">
                    رقم المبنى <span className="text-[#E60000]">*</span>
                  </label>
                  <input
                    type="text"
                    value={buildingNumber}
                    onChange={(e) => setBuildingNumber(e.target.value)}
                    placeholder="مثال: 4218"
                    className="w-full h-11 px-3.5 rounded-lg border border-gray-300 text-sm focus:outline-none focus:border-[#E60000]"
                  />
                  {errors.buildingNumber && (
                    <p className="text-xs text-[#E60000] mt-1">{errors.buildingNumber}</p>
                  )}
                </div>
              </div>
            ) : (
              <div className="p-4 rounded-xl bg-[#F7F7F8] border border-gray-200 text-sm">
                <p className="font-bold text-[#202124] mb-1">موقع الاستلام من الفرع:</p>
                <p className="text-gray-600">{settings.branchAddress}</p>
                <p className="text-xs text-gray-500 mt-1">ساعات العمل: {settings.workingHours}</p>
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1.5">
                ملاحظات إضافية (اختياري)
              </label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="مثال: الاتصال قبل الوصول، أو وقت التوصيل المفضل..."
                className="w-full p-3 rounded-lg border border-gray-300 text-sm focus:outline-none focus:border-[#E60000]"
              />
            </div>
          </section>

          {/* 3. Payment Method (Simulated) */}
          <section className="bg-white rounded-xl border border-gray-200 p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-extrabold text-[#202124]">3. طريقة الدفع</h2>
              <span className="text-[11px] font-bold px-2.5 py-0.5 rounded bg-gray-100 text-gray-600">
                دفع تجريبي محاكي
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                {
                  id: 'cod' as PaymentMethod,
                  label: 'الدفع عند الاستلام',
                  desc: 'ادفع نقداً أو بالشبكة عند استلام الطلب',
                  icon: Banknote,
                },
                {
                  id: 'mada' as PaymentMethod,
                  label: 'بطاقة مدى',
                  desc: 'محاكاة الدفع الفوري عبر شبكة مدى',
                  icon: CreditCard,
                },
                {
                  id: 'apple_pay' as PaymentMethod,
                  label: 'Apple Pay',
                  desc: 'محاكاة الدفع السريع عبر Apple Pay',
                  icon: Smartphone,
                },
                {
                  id: 'card' as PaymentMethod,
                  label: 'البطاقة البنكية',
                  desc: 'محاكاة فيزا / ماستركارد بدون إدخال بيانات',
                  icon: CreditCard,
                },
              ].map((pm) => {
                const Icon = pm.icon;
                const selected = paymentMethod === pm.id;
                return (
                  <button
                    key={pm.id}
                    type="button"
                    onClick={() => setPaymentMethod(pm.id)}
                    className={`p-3.5 rounded-xl border-2 text-right flex items-start gap-3 transition-all ${
                      selected
                        ? 'border-[#E60000] bg-[#E60000]/5'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <Icon
                      className={`w-5 h-5 shrink-0 mt-0.5 ${
                        selected ? 'text-[#E60000]' : 'text-gray-500'
                      }`}
                    />
                    <div>
                      <p className="text-sm font-bold text-[#202124]">{pm.label}</p>
                      <p className="text-[11px] text-gray-500 mt-0.5">{pm.desc}</p>
                    </div>
                  </button>
                );
              })}
            </div>

            {paymentMethod !== 'cod' && (
              <p className="mt-3 text-xs text-gray-500 bg-[#F7F7F8] p-3 rounded-lg">
                ملاحظة: لأغراض العرض التجريبي الآمن، لا يُطلب منك إدخال أي أرقام بطاقات أو بيانات
                مالية حقيقية — سيتم تأكيد الطلب التجريبي مباشرةً عند النقر على "تأكيد الطلب".
              </p>
            )}
          </section>
        </div>

        {/* Right/Summary Column */}
        <aside className="lg:col-span-4">
          <div className="sticky top-28 bg-white rounded-xl border border-gray-200 p-5 space-y-4">
            <h2 className="text-base font-extrabold text-[#202124] pb-3 border-b border-gray-100">
              ملخص الطلب ({items.reduce((s, i) => s + i.quantity, 0)} منتج)
            </h2>

            <div className="space-y-3 max-h-64 overflow-y-auto pl-1">
              {items.map(({ product, quantity }) => (
                <div key={product.id} className="flex items-center gap-3">
                  <img
                    src={product.image}
                    alt={product.name}
                    className="w-12 h-12 rounded-md bg-[#F7F7F8] border border-gray-100 object-contain p-1 shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold text-[#202124] truncate">{product.name}</p>
                    <p className="text-[11px] text-gray-500">الكمية: {quantity}</p>
                  </div>
                  <PriceDisplay amount={product.price * quantity} size="sm" />
                </div>
              ))}
            </div>

            {/* Quick Coupon inside checkout */}
            <div className="pt-3 border-t border-gray-100">
              {activeCoupon ? (
                <div className="flex items-center justify-between px-3 py-2 rounded-lg bg-emerald-50 border border-emerald-200 text-xs">
                  <span className="font-bold text-emerald-800 flex items-center gap-1.5">
                    <Tag className="w-3.5 h-3.5" />
                    {activeCoupon.code} ({activeCoupon.discountPercent}%)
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
                <div className="space-y-1">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value)}
                      placeholder="كود الخصم (TAWFEER10)"
                      className="flex-1 h-9 px-3 rounded-lg border border-gray-200 text-xs focus:outline-none focus:border-[#E60000]"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const res = applyCoupon(couponInput);
                        if (!res.ok) setCouponError(res.message);
                        else {
                          setCouponError('');
                          setCouponInput('');
                        }
                      }}
                      className="px-3.5 h-9 rounded-lg bg-[#202124] text-white text-xs font-bold"
                    >
                      تطبيق
                    </button>
                  </div>
                  {couponError && <p className="text-[11px] text-[#E60000]">{couponError}</p>}
                </div>
              )}
            </div>

            <div className="space-y-2 text-sm pt-3 border-t border-gray-100">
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
                <span>الشحن والتوصيل</span>
                <span className={shippingFee === 0 ? 'text-emerald-700 font-bold' : ''}>
                  {shippingFee === 0 ? 'مجاني' : `${shippingFee} ر.س`}
                </span>
              </div>
              <div className="flex justify-between pt-3 border-t border-gray-200 font-extrabold text-base text-[#202124]">
                <span>الإجمالي النهائي</span>
                <PriceDisplay amount={total} size="lg" />
              </div>
            </div>

            <button
              type="submit"
              className="w-full h-12 rounded-lg bg-[#E60000] hover:bg-[#C20000] text-white text-sm font-bold flex items-center justify-center gap-2 shadow-sm transition-colors"
            >
              <CheckCircle2 className="w-5 h-5" />
              <span>تأكيد الطلب التجريبي</span>
            </button>
          </div>
        </aside>
      </form>
    </div>
  );
};
