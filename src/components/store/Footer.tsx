import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Phone, Clock, MessageCircle } from 'lucide-react';
import { BrandLogo } from '../common/BrandLogo';
import { useStore } from '../../store/useStore';

export const Footer: React.FC = () => {
  const categories = useStore((s) => s.categories);
  const settings = useStore((s) => s.settings);

  return (
    <footer className="bg-[#18191C] text-gray-300 mt-14 border-t border-gray-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-12 pb-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 pb-10 border-b border-gray-800">
          {/* Brand column */}
          <div className="space-y-4">
            <BrandLogo size="lg" darkText={false} />
            <p className="text-sm text-gray-400 leading-relaxed">
              طرق التوفير وجهتك المتكاملة لمستلزمات المنزل والمطبخ والتنظيم والضيافة والأجهزة الكهربائية
              بأسعار توفيرية تناسب كل بيت في المملكة العربية السعودية.
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              <a
                href={`https://wa.me/${settings.whatsapp}?text=${encodeURIComponent(
                  'مرحباً طرق التوفير، أرغب بالاستفسار عن المنتجات'
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#25D366] text-white text-xs font-bold hover:bg-[#1fb857] transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                تواصل عبر واتساب
              </a>
              <a
                href={settings.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white/10 text-white text-xs font-semibold hover:bg-white/20 transition-colors"
              >
                <MapPin className="w-4 h-4 text-[#FFD600]" />
                موقع الفرع
              </a>
            </div>
          </div>

          {/* Categories */}
          <div>
            <h3 className="text-white font-bold text-base mb-4">أقسام المتجر</h3>
            <ul className="space-y-2.5 text-sm">
              {categories.slice(0, 8).map((cat) => (
                <li key={cat.id}>
                  <Link
                    to={`/category/${cat.slug}`}
                    className="text-gray-400 hover:text-white transition-colors"
                  >
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Customer service & provisional policies */}
          <div>
            <h3 className="text-white font-bold text-base mb-4">خدمة العملاء والسياسات</h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/account?tab=tracking" className="text-gray-400 hover:text-white transition-colors">
                  تتبع طلبك
                </Link>
              </li>
              <li>
                <Link to="/policy/faq" className="text-gray-400 hover:text-white transition-colors">
                  الأسئلة الشائعة
                </Link>
              </li>
              <li>
                <Link to="/policy/shipping" className="text-gray-400 hover:text-white transition-colors">
                  معلومات الشحن والتوصيل
                </Link>
              </li>
              <li>
                <Link to="/policy/returns" className="text-gray-400 hover:text-white transition-colors">
                  سياسة الاستبدال والاسترجاع
                </Link>
              </li>
              <li>
                <Link to="/policy/privacy" className="text-gray-400 hover:text-white transition-colors">
                  سياسة الخصوصية
                </Link>
              </li>
              <li>
                <Link to="/policy/terms" className="text-gray-400 hover:text-white transition-colors">
                  الشروط والأحكام
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact & Branch info */}
          <div>
            <h3 className="text-white font-bold text-base mb-4">معلومات الفرع والتواصل</h3>
            <ul className="space-y-3 text-sm text-gray-400">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#E60000] shrink-0 mt-1" />
                <span>{settings.branchAddress}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#FFD600] shrink-0" />
                <a
                  href={`tel:${settings.phone.replace(/\s+/g, '')}`}
                  dir="ltr"
                  className="hover:text-white transition-colors font-medium"
                >
                  {settings.phone}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <Clock className="w-4 h-4 text-gray-400 shrink-0 mt-1" />
                <span>{settings.workingHours}</span>
              </li>
            </ul>

            <div className="mt-5 pt-4 border-t border-gray-800">
              <p className="text-xs text-gray-500 mb-2">خيارات الدفع المتاحة (محاكاة عرض):</p>
              <div className="flex flex-wrap gap-1.5 text-[11px] font-semibold">
                <span className="px-2.5 py-1 rounded bg-white/10 text-gray-200">مدى</span>
                <span className="px-2.5 py-1 rounded bg-white/10 text-gray-200">Apple Pay</span>
                <span className="px-2.5 py-1 rounded bg-white/10 text-gray-200">البطاقة البنكية</span>
                <span className="px-2.5 py-1 rounded bg-white/10 text-gray-200">الدفع عند الاستلام</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom bar + discreet demonstration notice */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-gray-500">
          <p>
            © {new Date().getFullYear()} طرق التوفير (TOROQ TAWFEER). جميع الحقوق محفوظة.
          </p>
          <p className="text-center sm:text-left text-gray-500">
            ملاحظة: هذا الموقع نموذج عرض تجريبي، والمنتجات والأسعار والعروض والسياسات المعروضة استرشادية قابلة للتعديل عند الإطلاق الرسمي.
          </p>
        </div>
      </div>
    </footer>
  );
};
