import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  TrendingUp,
  ShoppingBag,
  Package,
  Users,
  Bell,
  AlertTriangle,
  Info,
  ChevronLeft,
} from 'lucide-react';
import { useStore } from '../../store/useStore';
import { PriceDisplay } from '../../components/common/SaudiRiyalSymbol';
import { formatArabicDate, formatNumber } from '../../utils/format';

export const AdminOverview: React.FC = () => {
  const orders = useStore((s) => s.orders);
  const products = useStore((s) => s.products);
  const categories = useStore((s) => s.categories);

  const stats = useMemo(() => {
    const validOrders = orders.filter((o) => o.status !== 'ملغي' && o.status !== 'مرتجع');
    const totalSales = validOrders.reduce((sum, o) => sum + o.total, 0);
    const newOrders = orders.filter((o) => o.status === 'طلب جديد').length;
    const lowStock = products.filter((p) => p.stock <= 6).length;
    const uniqueCustomers = new Set(orders.map((o) => o.customer.phone)).size;
    return {
      totalSales,
      totalOrders: orders.length,
      totalProducts: products.length,
      uniqueCustomers,
      newOrders,
      lowStock,
    };
  }, [orders, products]);

  // Illustrative 7-day sales chart data incorporating current live orders
  const dailyChart = useMemo(() => {
    const base = [
      { day: 'الأحد', amount: 1240 },
      { day: 'الاثنين', amount: 1680 },
      { day: 'الثلاثاء', amount: 1420 },
      { day: 'الأربعاء', amount: 1950 },
      { day: 'الخميس', amount: 2480 },
      { day: 'الجمعة', amount: 2150 },
      {
        day: 'اليوم',
        amount: Math.max(
          1350,
          Math.round(
            orders
              .filter((o) => o.status !== 'ملغي')
              .slice(0, 3)
              .reduce((s, o) => s + o.total, 0) + 920
          )
        ),
      },
    ];
    const max = Math.max(...base.map((b) => b.amount));
    return base.map((b) => ({ ...b, pct: Math.round((b.amount / max) * 100) }));
  }, [orders]);

  const bestSellers = useMemo(
    () => [...products].sort((a, b) => b.salesCount - a.salesCount).slice(0, 6),
    [products]
  );

  const lowStockProducts = useMemo(
    () => products.filter((p) => p.stock <= 6).slice(0, 5),
    [products]
  );

  const catMap = useMemo(() => new Map(categories.map((c) => [c.id, c.name])), [categories]);

  const kpis = [
    {
      label: 'إجمالي المبيعات (تجريبي)',
      value: <PriceDisplay amount={stats.totalSales} size="lg" />,
      icon: TrendingUp,
      color: 'text-[#E60000] bg-[#E60000]/10',
    },
    {
      label: 'عدد الطلبات',
      value: <span className="text-2xl font-extrabold">{stats.totalOrders}</span>,
      icon: ShoppingBag,
      color: 'text-blue-600 bg-blue-50',
    },
    {
      label: 'عدد المنتجات',
      value: <span className="text-2xl font-extrabold">{stats.totalProducts}</span>,
      icon: Package,
      color: 'text-emerald-600 bg-emerald-50',
    },
    {
      label: 'عدد العملاء',
      value: <span className="text-2xl font-extrabold">{stats.uniqueCustomers}</span>,
      icon: Users,
      color: 'text-purple-600 bg-purple-50',
    },
    {
      label: 'الطلبات الجديدة',
      value: <span className="text-2xl font-extrabold text-[#E60000]">{stats.newOrders}</span>,
      icon: Bell,
      color: 'text-[#E60000] bg-[#E60000]/10',
    },
    {
      label: 'منتجات منخفضة المخزون',
      value: <span className="text-2xl font-extrabold text-amber-600">{stats.lowStock}</span>,
      icon: AlertTriangle,
      color: 'text-amber-600 bg-amber-50',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Demo Data Notice */}
      <div className="p-3.5 rounded-xl bg-[#FFFDF0] border border-[#FFD600] flex items-center gap-2.5 text-xs sm:text-sm text-[#202124]">
        <Info className="w-5 h-5 text-[#E60000] shrink-0" />
        <span>
          <strong>ملاحظة للعرض:</strong> الإحصائيات والمبيعات الأولية الظاهرة هنا هي{' '}
          <strong>بيانات تجريبية توضيحية</strong>، وتتحدث فورياً عند إنشاء أي طلب جديد أو إضافة
          منتج أو تعديل حالة طلب.
        </span>
      </div>

      {/* 6 KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3 sm:gap-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              className="bg-white rounded-xl border border-gray-200 p-4 flex flex-col justify-between gap-3"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-gray-500">{kpi.label}</span>
                <span className={`w-8 h-8 rounded-lg flex items-center justify-center ${kpi.color}`}>
                  <Icon className="w-4 h-4" />
                </span>
              </div>
              <div className="text-[#202124]">{kpi.value}</div>
            </div>
          );
        })}
      </div>

      {/* Sales Chart & Low Stock Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Weekly Sales Bar Chart */}
        <div className="lg:col-span-8 bg-white rounded-xl border border-gray-200 p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
            <div>
              <h2 className="text-base font-extrabold text-[#202124]">
                مؤشر المبيعات الأسبوعي (بيانات تجريبية)
              </h2>
              <p className="text-xs text-gray-500 mt-0.5">إجمالي المبيعات اليومية بالريال السعودي</p>
            </div>
            <Link
              to="/admin/reports"
              className="text-xs font-bold text-[#E60000] hover:underline inline-flex items-center gap-1"
            >
              <span>التقارير التفصيلية</span>
              <ChevronLeft className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="h-56 flex items-end justify-between gap-2 sm:gap-4 pt-6">
            {dailyChart.map((bar, i) => {
              const isToday = i === dailyChart.length - 1;
              return (
                <div key={bar.day} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                  <span className="text-[10px] sm:text-xs font-bold text-gray-600 tabular-nums">
                    {formatNumber(bar.amount)}
                  </span>
                  <div className="w-full max-w-[46px] bg-gray-100 rounded-t-lg h-40 flex items-end overflow-hidden">
                    <div
                      className={`w-full rounded-t-lg transition-all duration-500 ${
                        isToday ? 'bg-[#E60000]' : 'bg-[#202124]/80 hover:bg-[#E60000]'
                      }`}
                      style={{ height: `${bar.pct}%` }}
                    />
                  </div>
                  <span className={`text-[11px] font-bold ${isToday ? 'text-[#E60000]' : 'text-gray-500'}`}>
                    {bar.day}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Low Stock Alert Card */}
        <div className="lg:col-span-4 bg-white rounded-xl border border-gray-200 p-5 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-extrabold text-[#202124]">تنبيهات المخزون المنخفض</h2>
            <Link to="/admin/inventory" className="text-xs font-bold text-[#E60000] hover:underline">
              إدارة المخزون
            </Link>
          </div>

          {lowStockProducts.length > 0 ? (
            <div className="space-y-3 flex-1">
              {lowStockProducts.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center gap-3 p-2.5 rounded-lg bg-[#F7F7F8] border border-gray-100"
                >
                  <img
                    src={p.image}
                    alt={p.name}
                    className="w-10 h-10 rounded bg-white border border-gray-100 object-contain p-1 shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold text-[#202124] truncate">{p.name}</p>
                    <p className="text-[11px] text-gray-500">{catMap.get(p.categoryId)}</p>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded text-xs font-extrabold ${
                      p.stock === 0 ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {p.stock} متبقي
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-gray-500 text-center my-auto py-8">
              جميع المنتجات بمستوى مخزون ممتاز.
            </p>
          )}
        </div>
      </div>

      {/* Recent Orders & Best Selling Products */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Recent Orders */}
        <div className="lg:col-span-7 bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
            <h2 className="text-base font-extrabold text-[#202124]">أحدث الطلبات</h2>
            <Link to="/admin/orders" className="text-xs font-bold text-[#E60000] hover:underline">
              عرض كل الطلبات
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs sm:text-sm text-right">
              <thead className="bg-[#F7F7F8] text-gray-500 text-xs">
                <tr>
                  <th className="py-3 px-4 font-bold">رقم الطلب</th>
                  <th className="py-3 px-4 font-bold">العميل</th>
                  <th className="py-3 px-4 font-bold">الإجمالي</th>
                  <th className="py-3 px-4 font-bold">الحالة</th>
                  <th className="py-3 px-4 font-bold">التاريخ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {orders.slice(0, 6).map((o) => (
                  <tr key={o.id} className="hover:bg-[#F7F7F8]/60">
                    <td className="py-3 px-4 font-bold text-[#E60000]" dir="ltr">
                      <Link to="/admin/orders" className="hover:underline">
                        {o.orderNumber}
                      </Link>
                    </td>
                    <td className="py-3 px-4 font-medium">{o.customer.fullName}</td>
                    <td className="py-3 px-4 font-bold">{formatNumber(o.total)} ر.س</td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-gray-100 text-[#202124]">
                        {o.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-gray-500 text-xs">
                      {formatArabicDate(o.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Best Selling Products */}
        <div className="lg:col-span-5 bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
            <h2 className="text-base font-extrabold text-[#202124]">المنتجات الأكثر مبيعاً</h2>
            <Link to="/admin/products" className="text-xs font-bold text-[#E60000] hover:underline">
              إدارة المنتجات
            </Link>
          </div>
          <div className="divide-y divide-gray-100">
            {bestSellers.map((p) => (
              <div key={p.id} className="px-4 py-3 flex items-center gap-3">
                <img
                  src={p.image}
                  alt={p.name}
                  className="w-10 h-10 rounded-lg bg-[#F7F7F8] border border-gray-100 object-contain p-1 shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold text-[#202124] truncate">{p.name}</p>
                  <p className="text-[11px] text-gray-500">{p.price} ر.س</p>
                </div>
                <span className="text-xs font-extrabold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-md shrink-0">
                  {p.salesCount} مبيعة
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
