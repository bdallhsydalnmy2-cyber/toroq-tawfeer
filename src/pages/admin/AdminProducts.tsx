import React, { useMemo, useState } from 'react';
import {
  Plus,
  Search,
  Edit3,
  Trash2,
  Eye,
  EyeOff,
  X,
  Upload,
  Check,
} from 'lucide-react';
import { useStore } from '../../store/useStore';
import { Product } from '../../types/store';
import { arabicIncludes } from '../../utils/arabic';
import { formatNumber, getDiscountPercent } from '../../utils/format';

const PRESET_IMAGES = [
  '/images/products/p01.jpg',
  '/images/products/p02.jpg',
  '/images/products/p06.jpg',
  '/images/products/p09.jpg',
  '/images/products/p17.jpg',
  '/images/products/p29.jpg',
  '/images/products/p33.jpg',
  '/images/products/p45.jpg',
  '/images/products/p57.jpg',
];

interface ProductFormState {
  name: string;
  sku: string;
  categoryId: string;
  price: string;
  originalPrice: string;
  stock: string;
  image: string;
  description: string;
  specsText: string;
  isFlashDeal: boolean;
  isFeatured: boolean;
  isNewArrival: boolean;
  enabled: boolean;
}

const emptyForm = (defaultCatId: string): ProductFormState => ({
  name: '',
  sku: `TT-NEW-${Math.floor(100 + Math.random() * 900)}`,
  categoryId: defaultCatId,
  price: '',
  originalPrice: '',
  stock: '25',
  image: '/images/products/p01.jpg',
  description: '',
  specsText: 'الجودة: عالية\nالضمان: استبدال خلال 7 أيام',
  isFlashDeal: false,
  isFeatured: false,
  isNewArrival: true,
  enabled: true,
});

export const AdminProducts: React.FC = () => {
  const products = useStore((s) => s.products);
  const categories = useStore((s) => s.categories);
  const addProduct = useStore((s) => s.addProduct);
  const updateProduct = useStore((s) => s.updateProduct);
  const deleteProduct = useStore((s) => s.deleteProduct);
  const toggleProductEnabled = useStore((s) => s.toggleProductEnabled);

  const [query, setQuery] = useState('');
  const [catFilter, setCatFilter] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<ProductFormState>(() =>
    emptyForm(categories[0]?.id || 'homeware')
  );

  const catMap = useMemo(() => new Map(categories.map((c) => [c.id, c.name])), [categories]);

  const filtered = useMemo(() => {
    return products.filter((p) => {
      if (catFilter !== 'all' && p.categoryId !== catFilter) return false;
      if (query.trim()) {
        return (
          arabicIncludes(p.name, query) ||
          arabicIncludes(p.sku, query) ||
          arabicIncludes(catMap.get(p.categoryId) || '', query)
        );
      }
      return true;
    });
  }, [products, catFilter, query, catMap]);

  const openAddModal = () => {
    setEditingId(null);
    setForm(emptyForm(categories[0]?.id || 'homeware'));
    setModalOpen(true);
  };

  const openEditModal = (p: Product) => {
    setEditingId(p.id);
    setForm({
      name: p.name,
      sku: p.sku,
      categoryId: p.categoryId,
      price: String(p.price),
      originalPrice: p.originalPrice ? String(p.originalPrice) : '',
      stock: String(p.stock),
      image: p.image,
      description: p.description,
      specsText: Object.entries(p.specifications)
        .map(([k, v]) => `${k}: ${v}`)
        .join('\n'),
      isFlashDeal: Boolean(p.isFlashDeal),
      isFeatured: Boolean(p.isFeatured),
      isNewArrival: Boolean(p.isNewArrival),
      enabled: p.enabled,
    });
    setModalOpen(true);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        // Resize cleanly on canvas so localStorage stays fast & small
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const maxDim = 500;
          const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
          canvas.width = Math.round(img.width * scale);
          canvas.height = Math.round(img.height * scale);
          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.fillStyle = '#FFFFFF';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
            setForm((prev) => ({ ...prev, image: canvas.toDataURL('image/jpeg', 0.82) }));
          }
        };
        img.src = reader.result;
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const priceNum = Number(form.price);
    const origNum = form.originalPrice ? Number(form.originalPrice) : undefined;
    const stockNum = Math.max(0, Number(form.stock) || 0);
    if (!form.name.trim() || !Number.isFinite(priceNum) || priceNum <= 0) return;

    const specs: Record<string, string> = {};
    form.specsText
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean)
      .forEach((line) => {
        const [k, ...rest] = line.split(':');
        if (k && rest.length > 0) {
          specs[k.trim()] = rest.join(':').trim();
        }
      });

    const payload = {
      name: form.name.trim(),
      sku: form.sku.trim() || `TT-${Date.now()}`,
      categoryId: form.categoryId,
      price: priceNum,
      originalPrice: origNum && origNum > priceNum ? origNum : undefined,
      stock: stockNum,
      image: form.image || '/images/products/p01.jpg',
      description: form.description.trim() || form.name.trim(),
      specifications:
        Object.keys(specs).length > 0 ? specs : { العلامة: 'طرق التوفير', الحالة: 'جديد' },
      isFlashDeal: form.isFlashDeal,
      isFeatured: form.isFeatured,
      isNewArrival: form.isNewArrival,
      enabled: form.enabled,
    };

    if (editingId) {
      updateProduct(editingId, payload);
    } else {
      addProduct(payload);
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-extrabold text-[#202124]">إدارة المنتجات</h1>
          <p className="text-xs text-gray-500 mt-0.5">
            إجمالي المنتجات: {products.length} — أي إضافة أو تعديل ينعكس مباشرة على المتجر.
          </p>
        </div>
        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex items-center gap-2 px-4 h-10 rounded-lg bg-[#E60000] hover:bg-[#C20000] text-white text-xs sm:text-sm font-bold shadow-xs transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>إضافة منتج جديد</span>
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl border border-gray-200 p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ابحث باسم المنتج أو الرمز (SKU)..."
            className="w-full h-10 pr-3.5 pl-9 rounded-lg border border-gray-300 text-sm focus:outline-none focus:border-[#E60000]"
          />
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
        </div>
        <select
          value={catFilter}
          onChange={(e) => setCatFilter(e.target.value)}
          className="h-10 px-3 rounded-lg border border-gray-300 bg-white text-sm font-semibold"
        >
          <option value="all">جميع التصنيفات ({products.length})</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      {/* Products Table */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs sm:text-sm text-right">
            <thead className="bg-[#F7F7F8] text-gray-500 text-xs">
              <tr>
                <th className="py-3.5 px-4 font-bold">المنتج</th>
                <th className="py-3.5 px-4 font-bold">التصنيف</th>
                <th className="py-3.5 px-4 font-bold">السعر والخصم</th>
                <th className="py-3.5 px-4 font-bold">المخزون</th>
                <th className="py-3.5 px-4 font-bold">الحالة</th>
                <th className="py-3.5 px-4 font-bold">إجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.map((p) => {
                const disc = getDiscountPercent(p.price, p.originalPrice);
                return (
                  <tr key={p.id} className="hover:bg-[#F7F7F8]/60">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3 min-w-[220px]">
                        <img
                          src={p.image}
                          alt={p.name}
                          className="w-11 h-11 rounded-lg bg-[#F7F7F8] border border-gray-100 object-contain p-1 shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="font-bold text-[#202124] line-clamp-1">{p.name}</p>
                          <p className="text-[11px] text-gray-400" dir="ltr">
                            {p.sku}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-xs font-semibold text-gray-600">
                      {catMap.get(p.categoryId) || p.categoryId}
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-1.5">
                        <span className="font-extrabold text-[#202124]">
                          {formatNumber(p.price)} ر.س
                        </span>
                        {p.originalPrice && (
                          <span className="text-[11px] text-gray-400 line-through">
                            {formatNumber(p.originalPrice)}
                          </span>
                        )}
                        {disc > 0 && (
                          <span className="px-1.5 py-0.5 rounded bg-[#E60000]/10 text-[#E60000] text-[10px] font-bold">
                            -{disc}%
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`px-2 py-0.5 rounded text-xs font-bold ${
                          p.stock === 0
                            ? 'bg-red-100 text-red-700'
                            : p.stock <= 6
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-emerald-50 text-emerald-700'
                        }`}
                      >
                        {p.stock} قطعة
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <button
                        type="button"
                        onClick={() => toggleProductEnabled(p.id)}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold transition-colors ${
                          p.enabled
                            ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                            : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                        }`}
                      >
                        {p.enabled ? (
                          <>
                            <Eye className="w-3.5 h-3.5" />
                            <span>ظاهر</span>
                          </>
                        ) : (
                          <>
                            <EyeOff className="w-3.5 h-3.5" />
                            <span>مخفي</span>
                          </>
                        )}
                      </button>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEditModal(p)}
                          title="تعديل المنتج"
                          className="p-2 rounded-lg border border-gray-200 hover:bg-gray-100 text-[#202124]"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteProduct(p.id)}
                          title="حذف المنتج"
                          className="p-2 rounded-lg border border-gray-200 hover:bg-red-50 hover:text-red-600 text-gray-500"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Product Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[92vh] overflow-y-auto p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-gray-200">
              <h2 className="text-lg font-extrabold text-[#202124]">
                {editingId ? 'تعديل المنتج' : 'إضافة منتج جديد'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg hover:bg-gray-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    اسم المنتج بالعربية *
                  </label>
                  <input
                    required
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="مثال: طقم أباريق قهوة وشاي فاخر 3 قطع"
                    className="w-full h-10 px-3 rounded-lg border border-gray-300 text-sm focus:outline-none focus:border-[#E60000]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">التصنيف *</label>
                  <select
                    value={form.categoryId}
                    onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
                    className="w-full h-10 px-3 rounded-lg border border-gray-300 text-sm bg-white"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">رمز المنتج (SKU)</label>
                  <input
                    type="text"
                    dir="ltr"
                    value={form.sku}
                    onChange={(e) => setForm({ ...form, sku: e.target.value })}
                    className="w-full h-10 px-3 rounded-lg border border-gray-300 text-sm text-right"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    السعر الحالي (ر.س) *
                  </label>
                  <input
                    required
                    type="number"
                    step="0.5"
                    min="0.5"
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                    placeholder="49"
                    className="w-full h-10 px-3 rounded-lg border border-gray-300 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    السعر قبل الخصم (اختياري)
                  </label>
                  <input
                    type="number"
                    step="0.5"
                    min="0"
                    value={form.originalPrice}
                    onChange={(e) => setForm({ ...form, originalPrice: e.target.value })}
                    placeholder="69"
                    className="w-full h-10 px-3 rounded-lg border border-gray-300 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">الكمية بالمخزون</label>
                  <input
                    required
                    type="number"
                    min="0"
                    value={form.stock}
                    onChange={(e) => setForm({ ...form, stock: e.target.value })}
                    className="w-full h-10 px-3 rounded-lg border border-gray-300 text-sm"
                  />
                </div>

                {/* Image Upload */}
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">صورة المنتج</label>
                  <label className="h-10 px-3 rounded-lg border border-dashed border-gray-300 hover:border-[#E60000] flex items-center justify-center gap-2 text-xs font-bold text-gray-600 cursor-pointer">
                    <Upload className="w-4 h-4 text-[#E60000]" />
                    <span>رفع صورة من جهازك</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              {/* Preview & Quick Gallery Picker */}
              <div className="p-3 rounded-xl bg-[#F7F7F8] border border-gray-200 space-y-2">
                <div className="flex items-center gap-3">
                  <img
                    src={form.image}
                    alt="معاينة"
                    className="w-16 h-16 rounded-lg bg-white border border-gray-200 object-contain p-1"
                  />
                  <div className="flex-1">
                    <p className="text-xs font-bold text-[#202124] mb-1">
                      أو اختر صورة جاهزة من مكتبة المتجر:
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {PRESET_IMAGES.map((imgUrl) => (
                        <button
                          key={imgUrl}
                          type="button"
                          onClick={() => setForm({ ...form, image: imgUrl })}
                          className={`w-9 h-9 rounded border-2 bg-white p-0.5 ${
                            form.image === imgUrl ? 'border-[#E60000]' : 'border-gray-200'
                          }`}
                        >
                          <img src={imgUrl} alt="" className="w-full h-full object-contain" />
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">وصف المنتج</label>
                <textarea
                  rows={2}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="وصف واضح لمميزات واستخدامات المنتج..."
                  className="w-full p-3 rounded-lg border border-gray-300 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  المواصفات (سطر لكل خاصية بصيغة: الاسم: القيمة)
                </label>
                <textarea
                  rows={3}
                  value={form.specsText}
                  onChange={(e) => setForm({ ...form, specsText: e.target.value })}
                  className="w-full p-3 rounded-lg border border-gray-300 text-xs"
                />
              </div>

              {/* Flags */}
              <div className="flex flex-wrap gap-4 pt-1 text-xs font-bold text-[#202124]">
                <label className="flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.enabled}
                    onChange={(e) => setForm({ ...form, enabled: e.target.checked })}
                    className="accent-[#E60000]"
                  />
                  مفعّل في المتجر
                </label>
                <label className="flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.isFlashDeal}
                    onChange={(e) => setForm({ ...form, isFlashDeal: e.target.checked })}
                    className="accent-[#E60000]"
                  />
                  عرض ضمن "عروض اليوم"
                </label>
                <label className="flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.isNewArrival}
                    onChange={(e) => setForm({ ...form, isNewArrival: e.target.checked })}
                    className="accent-[#E60000]"
                  />
                  عرض ضمن "وصل حديثاً"
                </label>
                <label className="flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.isFeatured}
                    onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
                    className="accent-[#E60000]"
                  />
                  منتج مميز
                </label>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-gray-200">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 h-10 rounded-lg border border-gray-300 text-xs font-bold"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="px-6 h-10 rounded-lg bg-[#E60000] hover:bg-[#C20000] text-white text-xs font-bold inline-flex items-center gap-1.5"
                >
                  <Check className="w-4 h-4" />
                  <span>{editingId ? 'حفظ التعديلات' : 'إضافة المنتج للمتجر'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
