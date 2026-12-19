import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { ChevronLeft, Info } from 'lucide-react';
import { useStore } from '../store/useStore';

interface PolicySection {
  heading: string;
  body: string;
}

const POLICIES: Record<string, { title: string; intro: string; sections: PolicySection[] }> = {
  faq: {
    title: 'الأسئلة الشائعة',
    intro: 'إجابات سريعة على أكثر الاستفسارات شيوعاً حول التسوق من متجر طرق التوفير.',
    sections: [
      {
        heading: 'هل يمكنني الاستلام مباشرة من الفرع؟',
        body: 'نعم، نوفر خيار الاستلام المجاني المباشر من فرعنا في الرياض – حي ظهرة لبن – شارع الطائف بعد تجهيز الطلب وتأكيده.',
      },
      {
        heading: 'كم تستغرق مدة التوصيل داخل الرياض وخارجها؟',
        body: 'داخل مدينة الرياض خلال 24 ساعة عمل، ولباقي مدن المملكة العربية السعودية خلال 2 إلى 4 أيام عمل عبر شركات الشحن المعتمدة (سياسة استرشادية للعرض).',
      },
      {
        heading: 'ما هي طرق الدفع المتاحة؟',
        body: 'يتيح المتجر عند الإطلاق الرسمي خيارات مدى، Apple Pay، البطاقات البنكية، والدفع عند الاستلام. في هذا النموذج التجريبي تتم محاكاة الدفع فقط بدون أي رسوم حقيقية.',
      },
      {
        heading: 'كيف يمكنني استخدام كود الخصم؟',
        body: 'يمكنك إدخال كود الخصم في صفحة سلة التسوق أو صفحة إتمام الطلب قبل تأكيد الطلب، مثل الكود التجريبي TAWFEER10 للحصول على خصم 10%.',
      },
    ],
  },
  shipping: {
    title: 'معلومات الشحن والتوصيل',
    intro: 'توضح هذه الصفحة المسودة الاسترشادية لسياسة الشحن والتوصيل لمتجر طرق التوفير.',
    sections: [
      {
        heading: 'رسوم التوصيل والتوصيل المجاني',
        body: 'رسوم التوصيل القياسية 19 ريالاً سعودياً، ويكون التوصيل مجانياً للطلبات التي تبلغ قيمتها 199 ريالاً فأكثر، كما أن الاستلام من الفرع مجاني بالكامل لأي طلب.',
      },
      {
        heading: 'مناطق التغطية',
        body: 'تغطية شاملة لجميع أحياء مدينة الرياض عبر التوصيل السريع، بالإضافة إلى الشحن لجميع مناطق ومدن المملكة العربية السعودية.',
      },
      {
        heading: 'تتبع الشحنة',
        body: 'يمكن للعميل متابعة حالة طلبه لحظة بلحظة من خلال قسم "تتبع الطلبات" في حسابه باستخدام رقم الطلب.',
      },
    ],
  },
  returns: {
    title: 'سياسة الاستبدال والاسترجاع',
    intro: 'مسودة استرشادية لسياسة الاستبدال والاسترجاع قابلة للتخصيص وفق سياسة المتجر الرسمية.',
    sections: [
      {
        heading: 'المدة الزمنية للاسترجاع والاستبدال',
        body: 'يحق للعميل طلب الاستبدال أو الاسترجاع خلال 7 أيام من تاريخ استلام الطلب بشرط بقاء المنتج بحالته الأصلية وفي عبوته غير المفتوحة.',
      },
      {
        heading: 'المنتجات المتضررة أو غير المطابقة',
        body: 'في حال وصول منتج تالف أو مختلف عن الطلب، يتكفل المتجر بكامل تكاليف الاستبدال أو استرداد المبلغ.',
      },
      {
        heading: 'آلية الاسترجاع عبر الفرع',
        body: 'يمكن إرجاع أو استبدال المنتجات مباشرة في فرع طرق التوفير بحي ظهرة لبن عند إبراز رقم الفاتورة.',
      },
    ],
  },
  privacy: {
    title: 'سياسة الخصوصية',
    intro: 'توضح هذه السياسة المبدئية كيفية حماية بيانات العملاء في متجر طرق التوفير.',
    sections: [
      {
        heading: 'استخدام البيانات الشخصية',
        body: 'تُستخدم بيانات الاسم ورقم الجوال وعنوان التوصيل حصراً لمعالجة الطلبات وتوصيلها والتواصل مع العميل بشأن طلبه.',
      },
      {
        heading: 'أمان النموذج التجريبي',
        body: 'في هذا النموذج العرضي تُحفظ البيانات محلياً في متصفحك (LocalStorage) فقط لغرض التجربة ولا يتم إرسالها لأي خادم خارجي.',
      },
    ],
  },
  terms: {
    title: 'الشروط والأحكام',
    intro: 'شروط وأحكام استرشادية مؤقتة لاستخدام المتجر الإلكتروني.',
    sections: [
      {
        heading: 'طبيعة النموذج المعروض',
        body: 'هذا المتجر نموذج عرض تجريبي صُمم لإظهار تجربة التسوق الإلكتروني الكاملة لمتجر طرق التوفير، والأسعار والمخزون والعروض المعروضة استرشادية قابلة للتعديل قبل الإطلاق التجاري.',
      },
      {
        heading: 'الأسعار والضرائب',
        body: 'تُعرض الأسعار بالريال السعودي (SAR) ويمكن تحديثها بسهولة وفورياً عبر لوحة تحكم المتجر.',
      },
    ],
  },
};

export const PolicyPage: React.FC = () => {
  const { type = 'faq' } = useParams();
  const settings = useStore((s) => s.settings);
  const policy = POLICIES[type] || POLICIES.faq;

  return (
    <div className="max-w-4xl mx-auto px-3 sm:px-6 py-6 sm:py-10">
      <nav className="flex items-center gap-1.5 text-xs text-gray-500 mb-5">
        <Link to="/" className="hover:text-[#E60000]">
          الرئيسية
        </Link>
        <ChevronLeft className="w-3.5 h-3.5" />
        <span className="text-[#202124] font-semibold">{policy.title}</span>
      </nav>

      <div className="bg-white rounded-2xl border border-gray-200 p-6 sm:p-8 space-y-6">
        <div className="pb-5 border-b border-gray-100">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-[#FFFDF0] border border-[#FFD600] text-xs font-bold text-[#202124] mb-3">
            <Info className="w-3.5 h-3.5 text-[#E60000]" />
            <span>سياسة مؤقتة واسترشادية لأغراض العرض التجريبي</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#202124]">{policy.title}</h1>
          <p className="text-sm text-gray-600 mt-2">{policy.intro}</p>
        </div>

        <div className="space-y-5">
          {policy.sections.map((sec) => (
            <div key={sec.heading} className="space-y-1.5">
              <h2 className="text-base font-extrabold text-[#202124]">{sec.heading}</h2>
              <p className="text-sm text-gray-600 leading-relaxed">{sec.body}</p>
            </div>
          ))}
        </div>

        <div className="pt-5 border-t border-gray-100 text-xs text-gray-500 flex flex-wrap items-center justify-between gap-2">
          <span>{settings.storeNameAr} — {settings.branchAddress}</span>
          <a href={`tel:${settings.phone.replace(/\s+/g, '')}`} dir="ltr" className="font-bold text-[#E60000]">
            {settings.phone}
          </a>
        </div>
      </div>
    </div>
  );
};
