import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { CheckCircle2, Package, MapPin, Home, Search } from 'lucide-react';
import { useStore } from '../store/useStore';
import { PriceDisplay } from '../components/common/SaudiRiyalSymbol';
import { formatArabicDateTime } from '../utils/format';

const PAYMENT_LABELS: Record<string, string> = {
  cod: 'الدفع عند الاستلام',
  mada: 'مدى (محاكاة تجريبية)',
  apple_pay: 'Apple Pay (محاكاة تجريبية)',
  card: 'البطاقة البنكية (محاكاة تجريبية)',
};

export const OrderSuccessPage: React.FC = () => {
  const { orderId } = useParams();
  const order = useStore((s) => s.orders.find((o) => o.id === orderId));

  if (!order) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center">
        <h1 className="text-xl font-extrabold text-[#202124] mb-3">لم يتم العثور على الطلب</h1>
        <Link
          to="/"
          className="inline-flex px-6 py-2.5 rounded-lg bg-[#E60000] text-white text-sm font-bold"
        >
          العودة للرئيسية
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-3 sm:px-6 py-8 sm:py-12">
      <div className="bg-white rounded-2xl border border-gray-200 shadow-xs overflow-hidden">
        {/* Top confirmation header */}
        <div className="bg-emerald-50 border-b border-emerald-100 p-6 sm:p-8 text-center">
          <div className="w-16 h-16 rounded-full bg-emerald-600 text-white mx-auto flex items-center justify-center mb-4 shadow-sm">
            <CheckCircle2 className="w-9 h-9" />
          </div>
          <span className="inline-block px-3 py-1 rounded-full bg-white text-emerald-700 text-xs font-bold mb-2 border border-emerald-200">
            طلب عرض تجريبي مؤكد
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#202124]">
            شكراً لك! تم استلام طلبك بنجاح
          </h1>
          <p className="text-sm text-gray-600 mt-2">
            رقم الطلب:{' '}
            <strong dir="ltr" className="text-[#E60000] text-base font-extrabold">
              {order.orderNumber}
            </strong>
          </p>
          <p className="text-xs text-gray-500 mt-1">{formatArabicDateTime(order.createdAt)}</p>
        </div>

        {/* Details */}
        <div className="p-6 sm:p-8 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-[#F7F7F8] border border-gray-200/70 space-y-1.5 text-sm">
              <div className="flex items-center gap-1.5 font-bold text-[#202124]">
                <MapPin className="w-4 h-4 text-[#E60000]" />
                <span>معلومات التوصيل</span>
              </div>
              <p className="text-gray-700 font-semibold">{order.customer.fullName}</p>
              <p className="text-gray-600 text-xs" dir="ltr">
                {order.customer.phone}
              </p>
              <p className="text-gray-600 text-xs">
                {order.deliveryMethod === 'branch_pickup'
                  ? 'الاستلام من الفرع: الرياض – حي ظهرة لبن – شارع الطائف'
                  : `${order.customer.city}، حي ${order.customer.district}، ${order.customer.street}، مبنى ${order.customer.buildingNumber}`}
              </p>
            </div>

            <div className="p-4 rounded-xl bg-[#F7F7F8] border border-gray-200/70 space-y-1.5 text-sm">
              <div className="flex items-center gap-1.5 font-bold text-[#202124]">
                <Package className="w-4 h-4 text-[#E60000]" />
                <span>ملخص الدفع والحالة</span>
              </div>
              <p className="text-xs text-gray-600">
                الحالة الحالية:{' '}
                <span className="font-bold text-[#E60000]">{order.status}</span>
              </p>
              <p className="text-xs text-gray-600">
                طريقة الدفع: <span className="font-semibold">{PAYMENT_LABELS[order.paymentMethod]}</span>
              </p>
              <div className="pt-1 flex items-center gap-2">
                <span className="text-xs text-gray-600">الإجمالي:</span>
                <PriceDisplay amount={order.total} size="md" />
              </div>
            </div>
          </div>

          {/* Items */}
          <div>
            <h2 className="text-sm font-extrabold text-[#202124] mb-3">المنتجات المطلوبة</h2>
            <div className="divide-y divide-gray-100 border border-gray-200 rounded-xl overflow-hidden">
              {order.items.map((item) => (
                <div key={item.productId} className="p-3.5 flex items-center gap-3 bg-white">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-14 h-14 rounded-lg bg-[#F7F7F8] border border-gray-100 object-contain p-1 shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-[#202124] truncate">{item.name}</p>
                    <p className="text-xs text-gray-500">
                      الكمية: {item.quantity} × {item.price} ر.س
                    </p>
                  </div>
                  <PriceDisplay amount={item.price * item.quantity} size="sm" />
                </div>
              ))}
            </div>
          </div>

          {/* Totals */}
          <div className="bg-[#F7F7F8] rounded-xl p-4 space-y-1.5 text-sm">
            <div className="flex justify-between text-gray-600">
              <span>المجموع الفرعي</span>
              <span>{order.subtotal.toFixed(2)} ر.س</span>
            </div>
            {order.discount > 0 && (
              <div className="flex justify-between text-emerald-700 font-semibold">
                <span>خصم الكوبون ({order.couponCode})</span>
                <span>- {order.discount.toFixed(2)} ر.س</span>
              </div>
            )}
            <div className="flex justify-between text-gray-600">
              <span>التوصيل</span>
              <span>{order.shippingFee === 0 ? 'مجاني' : `${order.shippingFee} ر.س`}</span>
            </div>
            <div className="flex justify-between pt-2 border-t border-gray-200 font-extrabold text-base text-[#202124]">
              <span>الإجمالي النهائي</span>
              <PriceDisplay amount={order.total} size="md" />
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              to={`/account?tab=tracking&order=${encodeURIComponent(order.orderNumber)}`}
              className="flex-1 min-w-[180px] h-11 rounded-lg bg-[#E60000] hover:bg-[#C20000] text-white text-sm font-bold flex items-center justify-center gap-2 transition-colors"
            >
              <Search className="w-4 h-4" />
              <span>تتبع الطلب</span>
            </Link>
            <Link
              to="/"
              className="flex-1 min-w-[180px] h-11 rounded-lg border border-gray-300 hover:bg-[#F7F7F8] text-[#202124] text-sm font-bold flex items-center justify-center gap-2 transition-colors"
            >
              <Home className="w-4 h-4" />
              <span>العودة للرئيسية</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
