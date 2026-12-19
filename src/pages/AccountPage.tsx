import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  User,
  Package,
  MapPin,
  Heart,
  Truck,
  Plus,
  Trash2,
  CheckCircle2,
  Clock,
  Box,
  XCircle,
  RotateCcw,
} from 'lucide-react';
import { useStore } from '../store/useStore';
import { ProductCard } from '../components/store/ProductCard';
import { PriceDisplay } from '../components/common/SaudiRiyalSymbol';
import { OrderStatus } from '../types/store';
import { formatArabicDateTime, SAUDI_CITIES } from '../utils/format';

type AccountTab = 'profile' | 'orders' | 'addresses' | 'wishlist' | 'tracking';

const STATUS_BADGE: Record<OrderStatus, string> = {
  'طلب جديد': 'bg-blue-50 text-blue-700 border-blue-200',
  'قيد التجهيز': 'bg-amber-50 text-amber-800 border-amber-200',
  'تم الشحن': 'bg-purple-50 text-purple-700 border-purple-200',
  'تم التسليم': 'bg-emerald-50 text-emerald-700 border-emerald-200',
  'ملغي': 'bg-red-50 text-red-700 border-red-200',
  'مرتجع': 'bg-gray-100 text-gray-700 border-gray-300',
};

const TIMELINE_STEPS: { status: OrderStatus; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { status: 'طلب جديد', label: 'تم استلام الطلب', icon: Clock },
  { status: 'قيد التجهيز', label: 'قيد التجهيز والتغليف', icon: Box },
  { status: 'تم الشحن', label: 'تم الشحن / جاهز للاستلام', icon: Truck },
  { status: 'تم التسليم', label: 'تم التسليم بنجاح', icon: CheckCircle2 },
];

export const AccountPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = (searchParams.get('tab') as AccountTab) || 'orders';
  const initialOrderQuery = searchParams.get('order') || '';

  const [activeTab, setActiveTab] = useState<AccountTab>(initialTab);
  const [trackingInput, setTrackingInput] = useState(initialOrderQuery);

  const profile = useStore((s) => s.customerProfile);
  const updateProfile = useStore((s) => s.updateCustomerProfile);
  const addresses = useStore((s) => s.customerAddresses);
  const addAddress = useStore((s) => s.addCustomerAddress);
  const removeAddress = useStore((s) => s.removeCustomerAddress);
  const setDefaultAddress = useStore((s) => s.setDefaultAddress);
  const wishlist = useStore((s) => s.wishlist);
  const products = useStore((s) => s.products);
  const orders = useStore((s) => s.orders);

  const [profileForm, setProfileForm] = useState(profile);
  const [showAddrForm, setShowAddrForm] = useState(false);
  const [newAddr, setNewAddr] = useState({
    label: '',
    city: 'الرياض',
    district: '',
    street: '',
    buildingNumber: '',
    phone: profile.phone,
    isDefault: false,
  });

  useEffect(() => {
    const tabParam = searchParams.get('tab') as AccountTab | null;
    if (tabParam && ['profile', 'orders', 'addresses', 'wishlist', 'tracking'].includes(tabParam)) {
      setActiveTab(tabParam);
    }
    const ord = searchParams.get('order');
    if (ord) setTrackingInput(ord);
  }, [searchParams]);

  const switchTab = (tab: AccountTab) => {
    setActiveTab(tab);
    setSearchParams({ tab });
  };

  const wishlistProducts = products.filter((p) => wishlist.includes(p.id) && p.enabled);
  const trackedOrder = trackingInput.trim()
    ? orders.find((o) => o.orderNumber.toLowerCase() === trackingInput.trim().toLowerCase())
    : orders[0];

  const getStepIndex = (status: OrderStatus) => {
    const idx = TIMELINE_STEPS.findIndex((s) => s.status === status);
    return idx;
  };

  const handleSaveAddress = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAddr.label.trim() || !newAddr.district.trim()) return;
    addAddress(newAddr);
    setShowAddrForm(false);
    setNewAddr({
      label: '',
      city: 'الرياض',
      district: '',
      street: '',
      buildingNumber: '',
      phone: profile.phone,
      isDefault: false,
    });
  };

  const tabs: { id: AccountTab; label: string; icon: React.ComponentType<{ className?: string }>; count?: number }[] = [
    { id: 'orders', label: 'طلباتي', icon: Package, count: orders.length },
    { id: 'tracking', label: 'تتبع الطلبات', icon: Truck },
    { id: 'wishlist', label: 'المفضلة', icon: Heart, count: wishlistProducts.length },
    { id: 'addresses', label: 'العناوين', icon: MapPin, count: addresses.length },
    { id: 'profile', label: 'الملف الشخصي', icon: User },
  ];

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 py-6 sm:py-8">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-6">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-[#202124]">حسابي</h1>
          <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
            أهلاً بك، {profile.fullName} (حساب عميل تجريبي)
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Sidebar / Mobile Scroll Tabs */}
        <aside className="lg:col-span-3">
          <div className="flex lg:flex-col gap-1.5 overflow-x-auto no-scrollbar pb-1 lg:bg-white lg:rounded-xl lg:border lg:border-gray-200 lg:p-2">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => switchTab(tab.id)}
                  className={`shrink-0 flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-lg text-xs sm:text-sm font-bold transition-colors ${
                    active
                      ? 'bg-[#E60000] text-white'
                      : 'bg-[#F7F7F8] lg:bg-transparent text-[#202124] hover:bg-gray-100'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <Icon className="w-4 h-4" />
                    <span>{tab.label}</span>
                  </span>
                  {tab.count !== undefined && (
                    <span
                      className={`text-[11px] px-1.5 py-0.5 rounded-full ${
                        active ? 'bg-white/20 text-white' : 'bg-gray-200 text-gray-700'
                      }`}
                    >
                      {tab.count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </aside>

        {/* Main Content Panel */}
        <div className="lg:col-span-9">
          {/* 1. MY ORDERS */}
          {activeTab === 'orders' && (
            <div className="space-y-4">
              <h2 className="text-lg font-extrabold text-[#202124]">سجل الطلبات</h2>
              {orders.map((order) => (
                <div
                  key={order.id}
                  className="bg-white rounded-xl border border-gray-200 overflow-hidden"
                >
                  <div className="bg-[#F7F7F8] px-4 py-3 border-b border-gray-200 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="font-extrabold text-[#202124]" dir="ltr">
                        {order.orderNumber}
                      </span>
                      <span className="text-gray-500">{formatArabicDateTime(order.createdAt)}</span>
                      <span className="text-gray-600">{order.customer.fullName}</span>
                    </div>
                    <span
                      className={`px-2.5 py-1 rounded-full text-xs font-bold border ${
                        STATUS_BADGE[order.status]
                      }`}
                    >
                      {order.status}
                    </span>
                  </div>

                  <div className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
                      {order.items.slice(0, 4).map((item) => (
                        <img
                          key={item.productId}
                          src={item.image}
                          alt={item.name}
                          title={item.name}
                          className="w-14 h-14 rounded-lg bg-[#F7F7F8] border border-gray-100 object-contain p-1 shrink-0"
                        />
                      ))}
                      <div className="pr-2 min-w-0">
                        <p className="text-xs sm:text-sm font-bold text-[#202124] line-clamp-1">
                          {order.items[0]?.name}
                          {order.items.length > 1 && ` و${order.items.length - 1} منتجات أخرى`}
                        </p>
                        <div className="mt-1">
                          <PriceDisplay amount={order.total} size="sm" />
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setTrackingInput(order.orderNumber);
                        switchTab('tracking');
                      }}
                      className="shrink-0 px-4 py-2 rounded-lg border border-gray-300 hover:border-[#E60000] hover:text-[#E60000] text-xs font-bold transition-colors"
                    >
                      تتبع حالة الطلب
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* 2. ORDER TRACKING */}
          {activeTab === 'tracking' && (
            <div className="bg-white rounded-xl border border-gray-200 p-5 sm:p-6 space-y-6">
              <div>
                <h2 className="text-lg font-extrabold text-[#202124] mb-1">تتبع حالة الطلب</h2>
                <p className="text-xs text-gray-500">
                  أدخل رقم الطلب أو اختر من الطلبات الأخيرة لمتابعة التحديثات الفورية.
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                <input
                  type="text"
                  dir="ltr"
                  value={trackingInput}
                  onChange={(e) => setTrackingInput(e.target.value)}
                  placeholder="TT-2026-1048"
                  className="flex-1 min-w-[200px] h-10 px-3.5 rounded-lg border border-gray-300 text-sm text-right focus:outline-none focus:border-[#E60000]"
                />
                <div className="flex flex-wrap gap-1.5">
                  {orders.slice(0, 3).map((o) => (
                    <button
                      key={o.id}
                      type="button"
                      onClick={() => setTrackingInput(o.orderNumber)}
                      className={`px-3 h-10 rounded-lg text-xs font-bold border ${
                        trackedOrder?.id === o.id
                          ? 'border-[#E60000] bg-[#E60000]/5 text-[#E60000]'
                          : 'border-gray-200 text-gray-600 hover:bg-gray-50'
                      }`}
                    >
                      {o.orderNumber}
                    </button>
                  ))}
                </div>
              </div>

              {trackedOrder ? (
                <div className="space-y-6 pt-2">
                  <div className="p-4 rounded-xl bg-[#F7F7F8] border border-gray-200 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <span className="text-xs text-gray-500 block">رقم الطلب</span>
                      <span className="font-extrabold text-base text-[#202124]" dir="ltr">
                        {trackedOrder.orderNumber}
                      </span>
                    </div>
                    <div>
                      <span className="text-xs text-gray-500 block">العميل</span>
                      <span className="font-bold text-sm text-[#202124]">
                        {trackedOrder.customer.fullName}
                      </span>
                    </div>
                    <div>
                      <span className="text-xs text-gray-500 block">الإجمالي</span>
                      <PriceDisplay amount={trackedOrder.total} size="sm" />
                    </div>
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-bold border ${
                        STATUS_BADGE[trackedOrder.status]
                      }`}
                    >
                      {trackedOrder.status}
                    </span>
                  </div>

                  {trackedOrder.status === 'ملغي' || trackedOrder.status === 'مرتجع' ? (
                    <div className="p-5 rounded-xl bg-red-50 border border-red-200 flex items-center gap-3 text-red-800">
                      {trackedOrder.status === 'ملغي' ? (
                        <XCircle className="w-6 h-6 shrink-0" />
                      ) : (
                        <RotateCcw className="w-6 h-6 shrink-0" />
                      )}
                      <div>
                        <p className="font-bold text-sm">حالة الطلب: {trackedOrder.status}</p>
                        <p className="text-xs mt-0.5">
                          للمزيد من التفاصيل يرجى التواصل مع خدمة العملاء في طرق التوفير.
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                      {TIMELINE_STEPS.map((step, idx) => {
                        const currentIdx = getStepIndex(trackedOrder.status);
                        const done = idx <= currentIdx;
                        const Icon = step.icon;
                        return (
                          <div
                            key={step.status}
                            className={`p-4 rounded-xl border-2 text-center transition-colors ${
                              done
                                ? 'border-[#E60000] bg-[#E60000]/5'
                                : 'border-gray-200 bg-white opacity-60'
                            }`}
                          >
                            <div
                              className={`w-10 h-10 rounded-full mx-auto mb-2.5 flex items-center justify-center ${
                                done ? 'bg-[#E60000] text-white' : 'bg-gray-100 text-gray-400'
                              }`}
                            >
                              <Icon className="w-5 h-5" />
                            </div>
                            <p className="text-xs font-extrabold text-[#202124]">{step.status}</p>
                            <p className="text-[11px] text-gray-500 mt-0.5">{step.label}</p>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              ) : (
                <div className="p-8 text-center text-sm text-gray-500 bg-[#F7F7F8] rounded-xl">
                  لم يتم العثور على طلب برقم "{trackingInput}"
                </div>
              )}
            </div>
          )}

          {/* 3. WISHLIST */}
          {activeTab === 'wishlist' && (
            <div className="space-y-4">
              <h2 className="text-lg font-extrabold text-[#202124]">
                المنتجات المفضلة ({wishlistProducts.length})
              </h2>
              {wishlistProducts.length > 0 ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
                  {wishlistProducts.map((p) => (
                    <ProductCard key={p.id} product={p} />
                  ))}
                </div>
              ) : (
                <div className="bg-[#F7F7F8] rounded-xl border border-gray-200 p-10 text-center">
                  <Heart className="w-9 h-9 text-gray-400 mx-auto mb-3" />
                  <p className="font-bold text-[#202124] mb-1">قائمة المفضلة فارغة</p>
                  <p className="text-xs text-gray-500 mb-4">
                    اضغط على أيقونة القلب لحفظ المنتجات التي تعجبك والعودة إليها لاحقاً.
                  </p>
                  <Link
                    to="/category/all"
                    className="inline-flex px-5 py-2.5 rounded-lg bg-[#E60000] text-white text-xs font-bold"
                  >
                    تصفح المنتجات
                  </Link>
                </div>
              )}
            </div>
          )}

          {/* 4. ADDRESSES */}
          {activeTab === 'addresses' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-extrabold text-[#202124]">العناوين المحفوظة</h2>
                <button
                  type="button"
                  onClick={() => setShowAddrForm((v) => !v)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#E60000] text-white text-xs font-bold"
                >
                  <Plus className="w-4 h-4" />
                  <span>إضافة عنوان جديد</span>
                </button>
              </div>

              {showAddrForm && (
                <form
                  onSubmit={handleSaveAddress}
                  className="bg-white rounded-xl border border-gray-200 p-4 grid grid-cols-1 sm:grid-cols-2 gap-3"
                >
                  <input
                    required
                    placeholder="تسمية العنوان (مثال: المنزل)"
                    value={newAddr.label}
                    onChange={(e) => setNewAddr({ ...newAddr, label: e.target.value })}
                    className="h-10 px-3 rounded-lg border border-gray-300 text-sm"
                  />
                  <select
                    value={newAddr.city}
                    onChange={(e) => setNewAddr({ ...newAddr, city: e.target.value })}
                    className="h-10 px-3 rounded-lg border border-gray-300 text-sm bg-white"
                  >
                    {SAUDI_CITIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                  <input
                    required
                    placeholder="الحي"
                    value={newAddr.district}
                    onChange={(e) => setNewAddr({ ...newAddr, district: e.target.value })}
                    className="h-10 px-3 rounded-lg border border-gray-300 text-sm"
                  />
                  <input
                    required
                    placeholder="الشارع"
                    value={newAddr.street}
                    onChange={(e) => setNewAddr({ ...newAddr, street: e.target.value })}
                    className="h-10 px-3 rounded-lg border border-gray-300 text-sm"
                  />
                  <input
                    required
                    placeholder="رقم المبنى"
                    value={newAddr.buildingNumber}
                    onChange={(e) => setNewAddr({ ...newAddr, buildingNumber: e.target.value })}
                    className="h-10 px-3 rounded-lg border border-gray-300 text-sm"
                  />
                  <input
                    required
                    dir="ltr"
                    placeholder="+966 5X XXX XXXX"
                    value={newAddr.phone}
                    onChange={(e) => setNewAddr({ ...newAddr, phone: e.target.value })}
                    className="h-10 px-3 rounded-lg border border-gray-300 text-sm text-right"
                  />
                  <div className="sm:col-span-2 flex items-center justify-between pt-1">
                    <label className="flex items-center gap-2 text-xs font-semibold">
                      <input
                        type="checkbox"
                        checked={newAddr.isDefault}
                        onChange={(e) => setNewAddr({ ...newAddr, isDefault: e.target.checked })}
                        className="accent-[#E60000]"
                      />
                      تعيين كعنوان افتراضي
                    </label>
                    <button
                      type="submit"
                      className="px-5 py-2 rounded-lg bg-[#202124] text-white text-xs font-bold"
                    >
                      حفظ العنوان
                    </button>
                  </div>
                </form>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {addresses.map((addr) => (
                  <div
                    key={addr.id}
                    className={`bg-white rounded-xl border-2 p-4 space-y-2 ${
                      addr.isDefault ? 'border-[#E60000]' : 'border-gray-200'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-sm text-[#202124]">{addr.label}</span>
                      {addr.isDefault && (
                        <span className="px-2 py-0.5 rounded bg-[#E60000]/10 text-[#E60000] text-[11px] font-bold">
                          افتراضي
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-gray-600">
                      {addr.city} – حي {addr.district} – {addr.street} – مبنى {addr.buildingNumber}
                    </p>
                    <p className="text-xs text-gray-500" dir="ltr">
                      {addr.phone}
                    </p>
                    <div className="pt-2 flex items-center gap-3 text-xs">
                      {!addr.isDefault && (
                        <button
                          type="button"
                          onClick={() => setDefaultAddress(addr.id)}
                          className="font-bold text-[#E60000] hover:underline"
                        >
                          تعيين كافتراضي
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => removeAddress(addr.id)}
                        className="text-gray-400 hover:text-red-600 inline-flex items-center gap-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        حذف
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 5. PROFILE */}
          {activeTab === 'profile' && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                updateProfile(profileForm);
              }}
              className="bg-white rounded-xl border border-gray-200 p-5 sm:p-6 space-y-4 max-w-xl"
            >
              <h2 className="text-lg font-extrabold text-[#202124]">الملف الشخصي</h2>
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1.5">الاسم الكامل</label>
                <input
                  type="text"
                  value={profileForm.fullName}
                  onChange={(e) => setProfileForm({ ...profileForm, fullName: e.target.value })}
                  className="w-full h-11 px-3.5 rounded-lg border border-gray-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1.5">رقم الجوال</label>
                <input
                  type="tel"
                  dir="ltr"
                  value={profileForm.phone}
                  onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                  className="w-full h-11 px-3.5 rounded-lg border border-gray-300 text-sm text-right"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1.5">
                  البريد الإلكتروني
                </label>
                <input
                  type="email"
                  dir="ltr"
                  value={profileForm.email}
                  onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                  className="w-full h-11 px-3.5 rounded-lg border border-gray-300 text-sm text-right"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1.5">المدينة</label>
                <select
                  value={profileForm.city}
                  onChange={(e) => setProfileForm({ ...profileForm, city: e.target.value })}
                  className="w-full h-11 px-3.5 rounded-lg border border-gray-300 text-sm bg-white"
                >
                  {SAUDI_CITIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <button
                type="submit"
                className="px-6 h-11 rounded-lg bg-[#E60000] hover:bg-[#C20000] text-white text-sm font-bold"
              >
                حفظ التغييرات
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
