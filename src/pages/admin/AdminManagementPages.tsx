import React, { useMemo, useState } from 'react';
import {
  Plus,
  Trash2,
  Check,
  RotateCcw,
  AlertTriangle,
  TicketPercent,
  Save,
  Info,
} from 'lucide-react';
import { useStore } from '../../store/useStore';
import { formatArabicDate, formatNumber } from '../../utils/format';

/* ==================== 1. INVENTORY MANAGEMENT ==================== */
export const AdminInventory: React.FC = () => {
  const products = useStore((s) => s.products);
  const categories = useStore((s) => s.categories);
  const updateProduct = useStore((s) => s.updateProduct);
  const [filter, setFilter] = useState<'all' | 'low' | 'out'>('all');

  const catMap = useMemo(() => new Map(categories.map((c) => [c.id, c.name])), [categories]);
  const list = useMemo(() => {
    return products
      .filter((p) => {
        if (filter === 'low') return p.stock > 0 && p.stock <= 10;
        if (filter === 'out') return p.stock === 0;
        return true;
      })
      .sort((a, b) => a.stock - b.stock);
  }, [products, filter]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-extrabold text-[#202124]">إدارة المخزون</h1>
          <p className="text-xs text-gray-500 mt-0.5">
            تعديل الكميات المتوفرة بشكل فوري ومتابعة المنتجات منخفضة المخزون.
          </p>
        </div>
        <div className="flex gap-2">
          {[
            { id: 'all', label: `الكل (${products.length})` },
            {
              id: 'low',
              label: `منخفض (${products.filter((p) => p.stock > 0 && p.stock <= 10).length})`,
            },
            { id: 'out', label: `نافد (${products.filter((p) => p.stock === 0).length})` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id as 'all' | 'low' | 'out')}
              className={`px-3.5 py-2 rounded-lg text-xs font-bold border ${
                filter === tab.id
                  ? 'bg-[#E60000] text-white border-[#E60000]'
                  : 'bg-white text-gray-700 border-gray-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs sm:text-sm text-right">
            <thead className="bg-[#F7F7F8] text-gray-500 text-xs">
              <tr>
                <th className="py-3 px-4 font-bold">المنتج</th>
                <th className="py-3 px-4 font-bold">القسم</th>
                <th className="py-3 px-4 font-bold">الكمية الحالية</th>
                <th className="py-3 px-4 font-bold">تعديل سريع</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {list.map((p) => (
                <tr key={p.id}>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-3">
                      <img
                        src={p.image}
                        alt={p.name}
                        className="w-10 h-10 rounded bg-[#F7F7F8] object-contain p-1 shrink-0"
                      />
                      <span className="font-bold text-[#202124]">{p.name}</span>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-xs text-gray-500">{catMap.get(p.categoryId)}</td>
                  <td className="py-3 px-4">
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded text-xs font-extrabold ${
                        p.stock === 0
                          ? 'bg-red-100 text-red-700'
                          : p.stock <= 6
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-emerald-50 text-emerald-700'
                      }`}
                    >
                      {p.stock <= 6 && <AlertTriangle className="w-3.5 h-3.5" />}
                      {p.stock} قطعة
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => updateProduct(p.id, { stock: Math.max(0, p.stock - 1) })}
                        className="px-2.5 py-1 rounded border border-gray-300 hover:bg-gray-100 font-bold"
                      >
                        -1
                      </button>
                      <button
                        type="button"
                        onClick={() => updateProduct(p.id, { stock: p.stock + 5 })}
                        className="px-2.5 py-1 rounded border border-gray-300 hover:bg-gray-100 font-bold text-emerald-700"
                      >
                        +5
                      </button>
                      <button
                        type="button"
                        onClick={() => updateProduct(p.id, { stock: p.stock + 20 })}
                        className="px-2.5 py-1 rounded bg-[#202124] text-white font-bold text-xs"
                      >
                        +20 توريد
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

/* ==================== 2. CATEGORIES MANAGEMENT ==================== */
export const AdminCategories: React.FC = () => {
  const categories = useStore((s) => s.categories);
  const products = useStore((s) => s.products);
  const addCategory = useStore((s) => s.addCategory);
  const deleteCategory = useStore((s) => s.deleteCategory);

  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [desc, setDesc] = useState('');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    addCategory({
      name: name.trim(),
      slug: slug.trim() || `cat-${Date.now()}`,
      description: desc.trim() || `منتجات قسم ${name.trim()}`,
      image: '/images/categories/homeware.jpg',
      featured: true,
    });
    setName('');
    setSlug('');
    setDesc('');
  };

  return (
    <div className="space-y-5">
      <h1 className="text-xl font-extrabold text-[#202124]">إدارة التصنيفات</h1>

      <form
        onSubmit={handleAdd}
        className="bg-white rounded-xl border border-gray-200 p-4 grid grid-cols-1 sm:grid-cols-4 gap-3"
      >
        <input
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="اسم التصنيف الجديد (مثال: مستلزمات الرحلات)"
          className="h-10 px-3 rounded-lg border border-gray-300 text-sm"
        />
        <input
          value={slug}
          onChange={(e) => setSlug(e.target.value)}
          dir="ltr"
          placeholder="slug-english (اختياري)"
          className="h-10 px-3 rounded-lg border border-gray-300 text-sm text-right"
        />
        <input
          value={desc}
          onChange={(e) => setDesc(e.target.value)}
          placeholder="وصف مختصر للتصنيف"
          className="h-10 px-3 rounded-lg border border-gray-300 text-sm"
        />
        <button
          type="submit"
          className="h-10 rounded-lg bg-[#E60000] hover:bg-[#C20000] text-white text-xs font-bold flex items-center justify-center gap-1.5"
        >
          <Plus className="w-4 h-4" />
          <span>إضافة تصنيف</span>
        </button>
      </form>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {categories.map((cat) => {
          const count = products.filter((p) => p.categoryId === cat.id).length;
          return (
            <div
              key={cat.id}
              className="bg-white rounded-xl border border-gray-200 p-4 flex flex-col justify-between gap-3"
            >
              <div className="flex items-center gap-3">
                <img
                  src={cat.image}
                  alt={cat.name}
                  className="w-12 h-12 rounded-lg bg-[#F7F7F8] object-contain p-1 shrink-0"
                />
                <div className="min-w-0">
                  <p className="font-extrabold text-sm text-[#202124] truncate">{cat.name}</p>
                  <p className="text-xs text-gray-500">{count} منتج</p>
                </div>
              </div>
              <p className="text-xs text-gray-500 line-clamp-2">{cat.description}</p>
              <div className="flex items-center justify-between pt-2 border-t border-gray-100 text-xs">
                <span className="text-gray-400" dir="ltr">
                  /{cat.slug}
                </span>
                {count === 0 && (
                  <button
                    type="button"
                    onClick={() => deleteCategory(cat.id)}
                    className="text-red-600 hover:underline inline-flex items-center gap-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    حذف
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* ==================== 3. CUSTOMERS MANAGEMENT ==================== */
export const AdminCustomers: React.FC = () => {
  const orders = useStore((s) => s.orders);

  const customers = useMemo(() => {
    const map = new Map<
      string,
      { name: string; phone: string; city: string; ordersCount: number; totalSpent: number; lastDate: string }
    >();
    orders.forEach((o) => {
      const key = o.customer.phone;
      const prev = map.get(key);
      if (prev) {
        prev.ordersCount += 1;
        if (o.status !== 'ملغي') prev.totalSpent += o.total;
        if (o.createdAt > prev.lastDate) prev.lastDate = o.createdAt;
      } else {
        map.set(key, {
          name: o.customer.fullName,
          phone: o.customer.phone,
          city: o.customer.city,
          ordersCount: 1,
          totalSpent: o.status !== 'ملغي' ? o.total : 0,
          lastDate: o.createdAt,
        });
      }
    });
    return Array.from(map.values()).sort((a, b) => b.totalSpent - a.totalSpent);
  }, [orders]);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-extrabold text-[#202124]">إدارة العملاء</h1>
        <p className="text-xs text-gray-500 mt-0.5">
          بيانات عملاء تجريبية افتراضية مستخلصة تلقائياً من سجل الطلبات.
        </p>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs sm:text-sm text-right">
            <thead className="bg-[#F7F7F8] text-gray-500 text-xs">
              <tr>
                <th className="py-3.5 px-4 font-bold">اسم العميل</th>
                <th className="py-3.5 px-4 font-bold">رقم الجوال</th>
                <th className="py-3.5 px-4 font-bold">المدينة</th>
                <th className="py-3.5 px-4 font-bold">عدد الطلبات</th>
                <th className="py-3.5 px-4 font-bold">إجمالي المشتريات</th>
                <th className="py-3.5 px-4 font-bold">آخر طلب</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {customers.map((c) => (
                <tr key={c.phone} className="hover:bg-[#F7F7F8]/60">
                  <td className="py-3 px-4 font-bold text-[#202124]">{c.name}</td>
                  <td className="py-3 px-4 text-xs text-gray-600" dir="ltr">
                    {c.phone}
                  </td>
                  <td className="py-3 px-4 text-xs">{c.city}</td>
                  <td className="py-3 px-4 font-bold">{c.ordersCount}</td>
                  <td className="py-3 px-4 font-extrabold text-[#E60000]">
                    {formatNumber(c.totalSpent)} ر.س
                  </td>
                  <td className="py-3 px-4 text-xs text-gray-500">
                    {formatArabicDate(c.lastDate)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

/* ==================== 4. COUPONS MANAGEMENT ==================== */
export const AdminCoupons: React.FC = () => {
  const coupons = useStore((s) => s.coupons);
  const addCoupon = useStore((s) => s.addCoupon);
  const updateCoupon = useStore((s) => s.updateCoupon);
  const deleteCoupon = useStore((s) => s.deleteCoupon);

  const [code, setCode] = useState('');
  const [percent, setPercent] = useState('10');
  const [minOrder, setMinOrder] = useState('0');
  const [desc, setDesc] = useState('');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim()) return;
    addCoupon({
      code: code.trim().toUpperCase(),
      discountPercent: Math.min(80, Math.max(1, Number(percent) || 10)),
      minOrderAmount: Math.max(0, Number(minOrder) || 0),
      active: true,
      description: desc.trim() || `خصم ${percent}% على الطلب`,
    });
    setCode('');
    setDesc('');
  };

  return (
    <div className="space-y-5">
      <h1 className="text-xl font-extrabold text-[#202124]">إدارة كوبونات الخصم</h1>

      <form
        onSubmit={handleAdd}
        className="bg-white rounded-xl border border-gray-200 p-4 grid grid-cols-1 sm:grid-cols-5 gap-3"
      >
        <input
          required
          value={code}
          onChange={(e) => setCode(e.target.value)}
          dir="ltr"
          placeholder="SAVE20"
          className="h-10 px-3 rounded-lg border border-gray-300 text-sm uppercase font-bold text-right"
        />
        <input
          required
          type="number"
          min="1"
          max="80"
          value={percent}
          onChange={(e) => setPercent(e.target.value)}
          placeholder="نسبة الخصم %"
          className="h-10 px-3 rounded-lg border border-gray-300 text-sm"
        />
        <input
          type="number"
          min="0"
          value={minOrder}
          onChange={(e) => setMinOrder(e.target.value)}
          placeholder="الحد الأدنى (ر.س)"
          className="h-10 px-3 rounded-lg border border-gray-300 text-sm"
        />
        <input
          value={desc}
          onChange={(e) => setDesc(e.target.value)}
          placeholder="وصف الكوبون"
          className="h-10 px-3 rounded-lg border border-gray-300 text-sm"
        />
        <button
          type="submit"
          className="h-10 rounded-lg bg-[#E60000] hover:bg-[#C20000] text-white text-xs font-bold flex items-center justify-center gap-1.5"
        >
          <Plus className="w-4 h-4" />
          <span>إنشاء كوبون</span>
        </button>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {coupons.map((c) => (
          <div key={c.id} className="bg-white rounded-xl border border-gray-200 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#FFFDF0] border border-[#FFD600] font-extrabold text-sm text-[#202124]">
                <TicketPercent className="w-4 h-4 text-[#E60000]" />
                {c.code}
              </span>
              <span className="text-lg font-extrabold text-[#E60000]">{c.discountPercent}%</span>
            </div>
            <p className="text-xs text-gray-600">{c.description}</p>
            <div className="text-[11px] text-gray-500 flex justify-between">
              <span>الحد الأدنى: {c.minOrderAmount} ر.س</span>
              <span>مرات الاستخدام: {c.usageCount}</span>
            </div>
            <div className="flex items-center justify-between pt-2 border-t border-gray-100">
              <button
                type="button"
                onClick={() => updateCoupon(c.id, { active: !c.active })}
                className={`px-3 py-1 rounded-full text-xs font-bold ${
                  c.active ? 'bg-emerald-50 text-emerald-700' : 'bg-gray-100 text-gray-500'
                }`}
              >
                {c.active ? 'مفعّل' : 'متوقف'}
              </button>
              <button
                type="button"
                onClick={() => deleteCoupon(c.id)}
                className="text-gray-400 hover:text-red-600 p-1"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

/* ==================== 5. BANNERS & OFFERS MANAGEMENT ==================== */
export const AdminBanners: React.FC = () => {
  const banners = useStore((s) => s.banners);
  const updateBanner = useStore((s) => s.updateBanner);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-extrabold text-[#202124]">إدارة العروض والبانرات الرئيسية</h1>
        <p className="text-xs text-gray-500 mt-0.5">
          عدّل نصوص وأزرار البانرات الإعلانية وتنعكس مباشرة في الصفحة الرئيسية للمتجر.
        </p>
      </div>

      <div className="space-y-4">
        {banners.map((b) => (
          <div
            key={b.id}
            className="bg-white rounded-xl border border-gray-200 p-4 grid grid-cols-1 lg:grid-cols-12 gap-4 items-center"
          >
            <img
              src={b.image}
              alt={b.title}
              className="lg:col-span-4 w-full h-36 rounded-lg object-cover border border-gray-100"
            />
            <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="sm:col-span-2">
                <label className="block text-[11px] font-bold text-gray-500 mb-1">العنوان الرئيسي</label>
                <input
                  value={b.title}
                  onChange={(e) => updateBanner(b.id, { title: e.target.value })}
                  className="w-full h-9 px-3 rounded-lg border border-gray-300 text-sm font-bold"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-[11px] font-bold text-gray-500 mb-1">النص الفرعي</label>
                <input
                  value={b.subtitle}
                  onChange={(e) => updateBanner(b.id, { subtitle: e.target.value })}
                  className="w-full h-9 px-3 rounded-lg border border-gray-300 text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-gray-500 mb-1">نص الزر</label>
                <input
                  value={b.buttonText}
                  onChange={(e) => updateBanner(b.id, { buttonText: e.target.value })}
                  className="w-full h-9 px-3 rounded-lg border border-gray-300 text-xs font-bold"
                />
              </div>
              <div className="flex items-end justify-between gap-2">
                <label className="flex items-center gap-2 text-xs font-bold cursor-pointer h-9">
                  <input
                    type="checkbox"
                    checked={b.active}
                    onChange={(e) => updateBanner(b.id, { active: e.target.checked })}
                    className="accent-[#E60000]"
                  />
                  ظاهر في الرئيسية
                </label>
                <span className="text-[11px] text-emerald-600 font-bold flex items-center gap-1">
                  <Check className="w-3.5 h-3.5" />
                  حفظ تلقائي
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

/* ==================== 6. REPORTS & ANALYTICS ==================== */
export const AdminReports: React.FC = () => {
  const orders = useStore((s) => s.orders);
  const products = useStore((s) => s.products);
  const categories = useStore((s) => s.categories);

  const catBreakdown = useMemo(() => {
    const totals = categories.map((cat) => {
      const catProducts = products.filter((p) => p.categoryId === cat.id);
      const revenue = catProducts.reduce((sum, p) => sum + p.price * p.salesCount, 0);
      const units = catProducts.reduce((sum, p) => sum + p.salesCount, 0);
      return { name: cat.name, revenue, units };
    });
    const maxRev = Math.max(1, ...totals.map((t) => t.revenue));
    return totals
      .sort((a, b) => b.revenue - a.revenue)
      .map((t) => ({ ...t, pct: Math.round((t.revenue / maxRev) * 100) }));
  }, [categories, products]);

  const statusCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    orders.forEach((o) => {
      counts[o.status] = (counts[o.status] || 0) + 1;
    });
    return Object.entries(counts);
  }, [orders]);

  return (
    <div className="space-y-5">
      <h1 className="text-xl font-extrabold text-[#202124]">التقارير والإحصائيات</h1>

      <div className="p-3.5 rounded-xl bg-[#FFFDF0] border border-[#FFD600] flex items-center gap-2 text-xs text-[#202124]">
        <Info className="w-4 h-4 text-[#E60000] shrink-0" />
        <span>جميع الأرقام المعروضة في التقارير مبنية على بيانات العرض التجريبية ولا تمثل مبيعات فعلية.</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-8 bg-white rounded-xl border border-gray-200 p-5 space-y-4">
          <h2 className="text-base font-extrabold text-[#202124]">توزيع المبيعات التقديرية حسب القسم</h2>
          <div className="space-y-3">
            {catBreakdown.map((c) => (
              <div key={c.name} className="space-y-1">
                <div className="flex justify-between text-xs font-bold">
                  <span>{c.name}</span>
                  <span className="text-[#E60000]">
                    {formatNumber(c.revenue)} ر.س ({c.units} قطعة)
                  </span>
                </div>
                <div className="h-2.5 bg-gray-100 rounded-full overflow-hidden">
                  <div className="h-full bg-[#E60000] rounded-full" style={{ width: `${c.pct}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-4 bg-white rounded-xl border border-gray-200 p-5 space-y-4">
          <h2 className="text-base font-extrabold text-[#202124]">توزيع حالات الطلبات</h2>
          <div className="space-y-2.5">
            {statusCounts.map(([status, count]) => (
              <div
                key={status}
                className="flex items-center justify-between p-3 rounded-lg bg-[#F7F7F8] text-sm"
              >
                <span className="font-bold text-[#202124]">{status}</span>
                <span className="px-2.5 py-0.5 rounded-full bg-[#202124] text-white text-xs font-extrabold">
                  {count}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

/* ==================== 7. STORE SETTINGS ==================== */
export const AdminSettings: React.FC = () => {
  const settings = useStore((s) => s.settings);
  const updateSettings = useStore((s) => s.updateSettings);
  const resetDemoData = useStore((s) => s.resetDemoData);

  const [form, setForm] = useState(settings);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings(form);
  };

  return (
    <div className="space-y-5 max-w-3xl">
      <h1 className="text-xl font-extrabold text-[#202124]">إعدادات المتجر</h1>

      <form onSubmit={handleSave} className="bg-white rounded-xl border border-gray-200 p-5 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">اسم المتجر (عربي)</label>
            <input
              value={form.storeNameAr}
              onChange={(e) => setForm({ ...form, storeNameAr: e.target.value })}
              className="w-full h-10 px-3 rounded-lg border border-gray-300 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">اسم المتجر (إنجليزي)</label>
            <input
              dir="ltr"
              value={form.storeNameEn}
              onChange={(e) => setForm({ ...form, storeNameEn: e.target.value })}
              className="w-full h-10 px-3 rounded-lg border border-gray-300 text-sm text-right"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">رقم الجوال</label>
            <input
              dir="ltr"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="w-full h-10 px-3 rounded-lg border border-gray-300 text-sm text-right"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">رقم الواتساب (دولي)</label>
            <input
              dir="ltr"
              value={form.whatsapp}
              onChange={(e) => setForm({ ...form, whatsapp: e.target.value })}
              className="w-full h-10 px-3 rounded-lg border border-gray-300 text-sm text-right"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-bold text-gray-700 mb-1">عنوان الفرع</label>
            <input
              value={form.branchAddress}
              onChange={(e) => setForm({ ...form, branchAddress: e.target.value })}
              className="w-full h-10 px-3 rounded-lg border border-gray-300 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">رسوم التوصيل (ر.س)</label>
            <input
              type="number"
              value={form.shippingFee}
              onChange={(e) => setForm({ ...form, shippingFee: Number(e.target.value) || 0 })}
              className="w-full h-10 px-3 rounded-lg border border-gray-300 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">
              الحد الأدنى للتوصيل المجاني (ر.س)
            </label>
            <input
              type="number"
              value={form.freeShippingThreshold}
              onChange={(e) =>
                setForm({ ...form, freeShippingThreshold: Number(e.target.value) || 0 })
              }
              className="w-full h-10 px-3 rounded-lg border border-gray-300 text-sm"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-gray-200">
          <button
            type="submit"
            className="px-6 h-10 rounded-lg bg-[#E60000] hover:bg-[#C20000] text-white text-sm font-bold inline-flex items-center gap-2"
          >
            <Save className="w-4 h-4" />
            <span>حفظ الإعدادات</span>
          </button>

          <button
            type="button"
            onClick={resetDemoData}
            className="px-4 h-10 rounded-lg border border-gray-300 hover:bg-gray-100 text-xs font-bold text-gray-700 inline-flex items-center gap-1.5"
          >
            <RotateCcw className="w-4 h-4" />
            <span>إعادة تعيين البيانات التجريبية</span>
          </button>
        </div>
      </form>
    </div>
  );
};
