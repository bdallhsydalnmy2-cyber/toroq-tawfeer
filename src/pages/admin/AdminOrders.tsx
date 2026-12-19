import React, { useMemo, useState } from 'react';
import { Search, Eye, Printer, X, XCircle } from 'lucide-react';
import { useStore } from '../../store/useStore';
import { Order, OrderStatus } from '../../types/store';
import { formatArabicDateTime, formatNumber } from '../../utils/format';
import { arabicIncludes } from '../../utils/arabic';

const ALL_STATUSES: OrderStatus[] = [
  'طلب جديد',
  'قيد التجهيز',
  'تم الشحن',
  'تم التسليم',
  'ملغي',
  'مرتجع',
];

const STATUS_COLORS: Record<OrderStatus, string> = {
  'طلب جديد': 'bg-blue-50 text-blue-700 border-blue-200',
  'قيد التجهيز': 'bg-amber-50 text-amber-800 border-amber-200',
  'تم الشحن': 'bg-purple-50 text-purple-700 border-purple-200',
  'تم التسليم': 'bg-emerald-50 text-emerald-700 border-emerald-200',
  'ملغي': 'bg-red-50 text-red-700 border-red-200',
  'مرتجع': 'bg-gray-100 text-gray-700 border-gray-300',
};

const PAYMENT_AR: Record<string, string> = {
  cod: 'الدفع عند الاستلام',
  mada: 'مدى (محاكاة)',
  apple_pay: 'Apple Pay (محاكاة)',
  card: 'البطاقة البنكية (محاكاة)',
};

export const AdminOrders: React.FC = () => {
  const orders = useStore((s) => s.orders);
  const settings = useStore((s) => s.settings);
  const updateOrderStatus = useStore((s) => s.updateOrderStatus);

  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('الكل');
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [invoiceOrder, setInvoiceOrder] = useState<Order | null>(null);

  const selectedOrder = orders.find((o) => o.id === selectedOrderId) || null;

  const filtered = useMemo(() => {
    return orders.filter((o) => {
      if (statusFilter !== 'الكل' && o.status !== statusFilter) return false;
      if (query.trim()) {
        return (
          arabicIncludes(o.orderNumber, query) ||
          arabicIncludes(o.customer.fullName, query) ||
          arabicIncludes(o.customer.phone, query) ||
          arabicIncludes(o.customer.city, query)
        );
      }
      return true;
    });
  }, [orders, statusFilter, query]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-extrabold text-[#202124]">إدارة الطلبات</h1>
          <p className="text-xs text-gray-500 mt-0.5">
            إجمالي الطلبات: {orders.length} — أي تحديث لحالة الطلب يظهر فوراً في حساب العميل.
          </p>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="bg-white rounded-xl border border-gray-200 p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ابحث برقم الطلب أو اسم العميل أو رقم الجوال..."
            className="w-full h-10 pr-3.5 pl-9 rounded-lg border border-gray-300 text-sm focus:outline-none focus:border-[#E60000]"
          />
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
        </div>
        <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
          {['الكل', ...ALL_STATUSES].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`shrink-0 px-3 h-10 rounded-lg text-xs font-bold border transition-colors ${
                statusFilter === st
                  ? 'bg-[#E60000] text-white border-[#E60000]'
                  : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Orders Table */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs sm:text-sm text-right">
            <thead className="bg-[#F7F7F8] text-gray-500 text-xs">
              <tr>
                <th className="py-3.5 px-4 font-bold">رقم الطلب</th>
                <th className="py-3.5 px-4 font-bold">العميل</th>
                <th className="py-3.5 px-4 font-bold">المدينة / الاستلام</th>
                <th className="py-3.5 px-4 font-bold">الإجمالي</th>
                <th className="py-3.5 px-4 font-bold">تحديث الحالة</th>
                <th className="py-3.5 px-4 font-bold">التاريخ</th>
                <th className="py-3.5 px-4 font-bold">إجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.map((order) => (
                <tr key={order.id} className="hover:bg-[#F7F7F8]/60">
                  <td className="py-3 px-4 font-extrabold text-[#E60000]" dir="ltr">
                    {order.orderNumber}
                  </td>
                  <td className="py-3 px-4">
                    <p className="font-bold text-[#202124]">{order.customer.fullName}</p>
                    <p className="text-[11px] text-gray-500" dir="ltr">
                      {order.customer.phone}
                    </p>
                  </td>
                  <td className="py-3 px-4 text-xs text-gray-600">
                    {order.deliveryMethod === 'branch_pickup'
                      ? 'استلام من الفرع'
                      : `${order.customer.city} – ${order.customer.district}`}
                  </td>
                  <td className="py-3 px-4 font-extrabold text-[#202124]">
                    {formatNumber(order.total)} ر.س
                  </td>
                  <td className="py-3 px-4">
                    <select
                      aria-label={`حالة الطلب ${order.orderNumber}`}
                      value={order.status}
                      onChange={(e) => updateOrderStatus(order.id, e.target.value as OrderStatus)}
                      className={`px-2.5 py-1.5 rounded-lg text-xs font-bold border cursor-pointer focus:outline-none ${
                        STATUS_COLORS[order.status]
                      }`}
                    >
                      {ALL_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="py-3 px-4 text-xs text-gray-500">
                    {formatArabicDateTime(order.createdAt)}
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setSelectedOrderId(order.id)}
                        title="تفاصيل الطلب"
                        className="p-2 rounded-lg border border-gray-200 hover:bg-gray-100 text-[#202124]"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setInvoiceOrder(order)}
                        title="فاتورة قابلة للطباعة"
                        className="p-2 rounded-lg border border-gray-200 hover:bg-gray-100 text-[#202124]"
                      >
                        <Printer className="w-4 h-4" />
                      </button>
                      {order.status !== 'ملغي' && (
                        <button
                          type="button"
                          onClick={() => updateOrderStatus(order.id, 'ملغي')}
                          title="إلغاء الطلب"
                          className="p-2 rounded-lg border border-gray-200 hover:bg-red-50 hover:text-red-600 text-gray-500"
                        >
                          <XCircle className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-gray-500">
                    لا توجد طلبات مطابقة للبحث
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Order Details Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 shadow-2xl space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-gray-200">
              <div>
                <h2 className="text-lg font-extrabold text-[#202124]">
                  تفاصيل الطلب <span dir="ltr" className="text-[#E60000]">{selectedOrder.orderNumber}</span>
                </h2>
                <p className="text-xs text-gray-500">{formatArabicDateTime(selectedOrder.createdAt)}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrderId(null)}
                className="p-1.5 rounded-lg hover:bg-gray-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div className="p-4 rounded-xl bg-[#F7F7F8] space-y-1">
                <p className="font-extrabold text-[#202124] mb-1">بيانات العميل</p>
                <p>{selectedOrder.customer.fullName}</p>
                <p dir="ltr" className="text-right text-gray-600 text-xs">
                  {selectedOrder.customer.phone}
                </p>
                <p className="text-xs text-gray-600">
                  {selectedOrder.customer.city} – حي {selectedOrder.customer.district} –{' '}
                  {selectedOrder.customer.street} – مبنى {selectedOrder.customer.buildingNumber}
                </p>
                {selectedOrder.customer.notes && (
                  <p className="text-xs text-amber-800 bg-amber-50 p-2 rounded mt-2">
                    ملاحظات: {selectedOrder.customer.notes}
                  </p>
                )}
              </div>
              <div className="p-4 rounded-xl bg-[#F7F7F8] space-y-2">
                <p className="font-extrabold text-[#202124]">الحالة والدفع</p>
                <p className="text-xs text-gray-600">
                  التوصيل:{' '}
                  <strong>
                    {selectedOrder.deliveryMethod === 'branch_pickup'
                      ? 'الاستلام من الفرع'
                      : 'التوصيل للمنزل'}
                  </strong>
                </p>
                <p className="text-xs text-gray-600">
                  الدفع: <strong>{PAYMENT_AR[selectedOrder.paymentMethod]}</strong>
                </p>
                <div className="pt-1">
                  <label className="block text-[11px] font-bold text-gray-500 mb-1">
                    تغيير حالة الطلب:
                  </label>
                  <select
                    value={selectedOrder.status}
                    onChange={(e) =>
                      updateOrderStatus(selectedOrder.id, e.target.value as OrderStatus)
                    }
                    className="w-full h-9 px-3 rounded-lg border border-gray-300 bg-white text-xs font-bold"
                  >
                    {ALL_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <div className="border border-gray-200 rounded-xl divide-y divide-gray-100">
              {selectedOrder.items.map((item) => (
                <div key={item.productId} className="p-3 flex items-center gap-3">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-12 h-12 rounded bg-[#F7F7F8] object-contain p-1 shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold truncate">{item.name}</p>
                    <p className="text-xs text-gray-500">
                      {item.quantity} × {item.price} ر.س
                    </p>
                  </div>
                  <span className="font-extrabold text-sm">
                    {formatNumber(item.price * item.quantity)} ر.س
                  </span>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-gray-200">
              <div className="text-sm font-extrabold">
                الإجمالي النهائي:{' '}
                <span className="text-[#E60000] text-lg">
                  {formatNumber(selectedOrder.total)} ر.س
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setInvoiceOrder(selectedOrder);
                  setSelectedOrderId(null);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#202124] text-white text-xs font-bold"
              >
                <Printer className="w-4 h-4" />
                <span>معاينة وطباعة الفاتورة</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Printable Arabic Invoice Modal */}
      {invoiceOrder && (
        <div className="fixed inset-0 z-[60] bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[92vh] overflow-y-auto shadow-2xl">
            <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between no-print">
              <span className="font-extrabold text-sm">معاينة الفاتورة العربية</span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#E60000] text-white text-xs font-bold"
                >
                  <Printer className="w-4 h-4" />
                  <span>طباعة الفاتورة</span>
                </button>
                <button
                  type="button"
                  onClick={() => setInvoiceOrder(null)}
                  className="p-2 rounded-lg hover:bg-gray-100"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Printable Content */}
            <div id="printable-invoice" className="p-6 sm:p-8 space-y-6 bg-white">
              <div className="flex items-start justify-between border-b-2 border-[#E60000] pb-5">
                <div className="flex items-center gap-3">
                  <img
                    src="/images/logo.png"
                    alt="طرق التوفير"
                    className="w-14 h-14 rounded-full object-contain"
                  />
                  <div>
                    <h2 className="text-xl font-extrabold text-[#202124]">
                      {settings.storeNameAr}
                    </h2>
                    <p className="text-xs font-bold text-[#E60000]" dir="ltr">
                      {settings.storeNameEn}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">{settings.branchAddress}</p>
                    <p className="text-xs text-gray-500" dir="ltr">
                      {settings.phone}
                    </p>
                  </div>
                </div>
                <div className="text-left">
                  <span className="inline-block px-3 py-1 rounded bg-[#F7F7F8] text-xs font-extrabold text-[#202124] mb-1">
                    فاتورة طلب تجريبية
                  </span>
                  <p className="text-sm font-extrabold text-[#E60000]" dir="ltr">
                    {invoiceOrder.orderNumber}
                  </p>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {formatArabicDateTime(invoiceOrder.createdAt)}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 text-xs bg-[#F7F7F8] p-4 rounded-xl">
                <div className="space-y-1">
                  <p className="font-bold text-gray-500">فاتورة إلى:</p>
                  <p className="font-extrabold text-sm text-[#202124]">
                    {invoiceOrder.customer.fullName}
                  </p>
                  <p dir="ltr" className="text-right">
                    {invoiceOrder.customer.phone}
                  </p>
                  <p>
                    {invoiceOrder.customer.city} – {invoiceOrder.customer.district} –{' '}
                    {invoiceOrder.customer.street}
                  </p>
                </div>
                <div className="space-y-1">
                  <p className="font-bold text-gray-500">تفاصيل التسليم والدفع:</p>
                  <p>
                    طريقة الاستلام:{' '}
                    <strong>
                      {invoiceOrder.deliveryMethod === 'branch_pickup'
                        ? 'الاستلام من الفرع'
                        : 'التوصيل إلى المنزل'}
                    </strong>
                  </p>
                  <p>
                    طريقة الدفع: <strong>{PAYMENT_AR[invoiceOrder.paymentMethod]}</strong>
                  </p>
                  <p>
                    حالة الطلب: <strong>{invoiceOrder.status}</strong>
                  </p>
                </div>
              </div>

              <table className="w-full text-xs sm:text-sm text-right border border-gray-200">
                <thead className="bg-[#202124] text-white">
                  <tr>
                    <th className="py-2.5 px-3">المنتج</th>
                    <th className="py-2.5 px-3 text-center">الكمية</th>
                    <th className="py-2.5 px-3">السعر</th>
                    <th className="py-2.5 px-3">الإجمالي</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {invoiceOrder.items.map((item) => (
                    <tr key={item.productId}>
                      <td className="py-2.5 px-3 font-semibold">{item.name}</td>
                      <td className="py-2.5 px-3 text-center">{item.quantity}</td>
                      <td className="py-2.5 px-3">{formatNumber(item.price)} ر.س</td>
                      <td className="py-2.5 px-3 font-bold">
                        {formatNumber(item.price * item.quantity)} ر.س
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div className="flex justify-end">
                <div className="w-full sm:w-72 space-y-2 text-sm">
                  <div className="flex justify-between text-gray-600">
                    <span>المجموع الفرعي:</span>
                    <span>{formatNumber(invoiceOrder.subtotal)} ر.س</span>
                  </div>
                  {invoiceOrder.discount > 0 && (
                    <div className="flex justify-between text-emerald-700 font-semibold">
                      <span>الخصم ({invoiceOrder.couponCode}):</span>
                      <span>- {formatNumber(invoiceOrder.discount)} ر.س</span>
                    </div>
                  )}
                  <div className="flex justify-between text-gray-600">
                    <span>الشحن:</span>
                    <span>
                      {invoiceOrder.shippingFee === 0
                        ? 'مجاني'
                        : `${formatNumber(invoiceOrder.shippingFee)} ر.س`}
                    </span>
                  </div>
                  <div className="flex justify-between pt-2 border-t-2 border-[#202124] font-extrabold text-base">
                    <span>الإجمالي المستحق:</span>
                    <span className="text-[#E60000]">{formatNumber(invoiceOrder.total)} ر.س</span>
                  </div>
                </div>
              </div>

              <p className="text-center text-[11px] text-gray-400 pt-4 border-t border-gray-200">
                شكراً لتسوقكم من طرق التوفير (TOROQ TAWFEER) — هذه الفاتورة صادرة من نموذج العرض
                التجريبي.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
