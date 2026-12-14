import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ImagePlus,
  Loader2,
  Save,
  Sparkles,
  Trash2,
  UploadCloud,
  X,
} from 'lucide-react';
import AdminPageHeader from '../../components/admin/AdminPageHeader';
import { PageLoader } from '../../components/Loaders';
import usePageMeta from '../../hooks/usePageMeta';
import productService from '../../services/productService';
import categoryService from '../../services/categoryService';
import { apiMessage, resolveImage } from '../../services/api';
import { useToast } from '../../context/ToastContext';

const EMPTY = {
  name: '',
  category: '',
  shortDescription: '',
  description: '',
  images: [],
  mrp: '',
  price: '',
  unit: '1 pack',
  stock: '0',
  sku: '',
  tagsText: '',
  safetyNotes: '',
  featured: false,
  bestSeller: false,
  festival: false,
  rating: '0',
  reviewCount: '0',
  active: true,
};

const SAFETY_PLACEHOLDER =
  'Use outdoors on a clear, open surface away from buildings, vehicles, dry grass and flammable material. Keep children and pets at a safe distance, light one item at a time and keep water nearby. Follow all applicable local rules and the instructions printed on the pack.';

export default function AdminProductForm() {
  const { id } = useParams();
  const editing = Boolean(id);
  const navigate = useNavigate();
  const { push } = useToast();
  const fileRef = useRef(null);

  const [form, setForm] = useState(EMPTY);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(editing);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [uploading, setUploading] = useState(false);

  usePageMeta({
    title: `${editing ? 'Edit' : 'New'} product — Agniya admin`,
    description: 'Create or edit a catalogue product with pricing, imagery and inventory.',
  });

  useEffect(() => {
    let cancelled = false;
    categoryService
      .adminList()
      .then((data) => {
        if (cancelled) return;
        setCategories(data.categories || []);
        if (!editing) {
          setForm((current) =>
            current.category ? current : { ...current, category: data.categories?.[0]?._id || '' }
          );
        }
      })
      .catch(() => {});

    if (editing) {
      productService
        .adminGet(id)
        .then((data) => {
          if (cancelled) return;
          const product = data.product;
          setForm({
            name: product.name || '',
            category: product.category?._id || product.category || '',
            shortDescription: product.shortDescription || '',
            description: product.description || '',
            images: product.images || [],
            mrp: String(product.mrp ?? ''),
            price: String(product.price ?? ''),
            unit: product.unit || '1 pack',
            stock: String(product.stock ?? 0),
            sku: product.sku || '',
            tagsText: (product.tags || []).join(', '),
            safetyNotes: product.safetyNotes || '',
            featured: Boolean(product.featured),
            bestSeller: Boolean(product.bestSeller),
            festival: Boolean(product.festival),
            rating: String(product.rating ?? 0),
            reviewCount: String(product.reviewCount ?? 0),
            active: product.active !== false,
          });
        })
        .catch((apiError) => setError(apiMessage(apiError, 'Could not load this product.')))
        .finally(() => {
          if (!cancelled) setLoading(false);
        });
    }

    return () => {
      cancelled = true;
    };
  }, [editing, id]);

  const setField = (field) => (event) => {
    const value =
      event.target.type === 'checkbox' ? event.target.checked : event.target.value;
    setForm((current) => ({ ...current, [field]: value }));
  };

  const addImage = (value) => {
    const trimmed = value.trim();
    if (!trimmed) return;
    setForm((current) =>
      current.images.includes(trimmed)
        ? current
        : { ...current, images: [...current.images, trimmed].slice(0, 6) }
    );
  };

  const handleUpload = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setUploading(true);
    setError('');
    try {
      const data = await productService.uploadImage(file);
      addImage(data.url);
      push('Image uploaded.');
    } catch (apiError) {
      setError(apiMessage(apiError, 'Could not upload the image.'));
    } finally {
      setUploading(false);
    }
  };

  const removeImage = (image) =>
    setForm((current) => ({ ...current, images: current.images.filter((entry) => entry !== image) }));

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    if (!form.category) {
      setError('Choose a category for this product.');
      return;
    }
    if (Number(form.price) > Number(form.mrp)) {
      setError('Selling price cannot be greater than MRP.');
      return;
    }
    if (form.description.trim().length < 20) {
      setError('The description should be at least 20 characters.');
      return;
    }

    const payload = {
      name: form.name.trim(),
      category: form.category,
      shortDescription: form.shortDescription.trim(),
      description: form.description.trim(),
      images: form.images,
      mrp: Number(form.mrp),
      price: Number(form.price),
      unit: form.unit.trim() || '1 pack',
      stock: Number(form.stock),
      sku: form.sku.trim(),
      tags: form.tagsText
        .split(',')
        .map((tag) => tag.trim())
        .filter(Boolean)
        .slice(0, 12),
      safetyNotes: form.safetyNotes.trim(),
      featured: form.featured,
      bestSeller: form.bestSeller,
      festival: form.festival,
      rating: Number(form.rating),
      reviewCount: Number(form.reviewCount),
      active: form.active,
    };

    setSaving(true);
    try {
      if (editing) {
        await productService.update(id, payload);
        push('Product updated.');
      } else {
        await productService.create(payload);
        push('Product created.');
      }
      navigate('/admin/products');
    } catch (apiError) {
      setError(apiMessage(apiError, 'Could not save the product.'));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <PageLoader label="Loading product…" />;

  return (
    <div>
      <AdminPageHeader
        eyebrow="Catalogue"
        title={editing ? 'Edit product' : 'New product'}
        description={
          editing
            ? 'Update details, pricing, flags and inventory. Changes are reflected on the storefront immediately.'
            : 'Add a piece to the catalogue. It can stay inactive until it is ready to appear in the storefront.'
        }
        action={{ to: '/admin/products', label: 'Back to products', icon: <ArrowLeft className="h-3.5 w-3.5" /> }}
      />

      <form onSubmit={submit} className="grid gap-4 xl:grid-cols-[1fr_330px]">
        <div className="space-y-4">
          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2.5 text-xs leading-relaxed text-rose-700">
              {error}
            </div>
          )}

          <div className="rounded-2xl border border-ink-900/[0.07] bg-white p-4 shadow-card sm:p-5">
            <h2 className="text-lg">Basics</h2>
            <div className="mt-3 grid gap-3.5">
              <div>
                <label className="label" htmlFor="product-name">
                  Product name
                </label>
                <input
                  id="product-name"
                  className="input"
                  value={form.name}
                  onChange={setField('name')}
                  required
                  minLength={2}
                  maxLength={140}
                />
              </div>

              <div className="grid gap-3.5 sm:grid-cols-2">
                <div>
                  <label className="label" htmlFor="product-category">
                    Category
                  </label>
                  <select
                    id="product-category"
                    className="input"
                    value={form.category}
                    onChange={setField('category')}
                    required
                  >
                    <option value="">Choose a category</option>
                    {categories.map((category) => (
                      <option key={category._id} value={category._id}>
                        {category.name}
                        {category.active === false ? ' (inactive)' : ''}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="label" htmlFor="product-unit">
                    Unit / pack size
                  </label>
                  <input
                    id="product-unit"
                    className="input"
                    value={form.unit}
                    onChange={setField('unit')}
                    maxLength={40}
                    placeholder="1 piece, Pack of 10…"
                  />
                </div>
              </div>

              <div>
                <label className="label" htmlFor="product-short">
                  Short description
                </label>
                <input
                  id="product-short"
                  className="input"
                  value={form.shortDescription}
                  onChange={setField('shortDescription')}
                  maxLength={240}
                  placeholder="One line shown on product cards"
                />
              </div>

              <div>
                <label className="label" htmlFor="product-description">
                  Full description
                </label>
                <textarea
                  id="product-description"
                  className="input resize-none"
                  rows={5}
                  value={form.description}
                  onChange={setField('description')}
                  required
                  minLength={20}
                  maxLength={5000}
                />
                <p className="mt-1 text-[10px] text-ink-400">
                  Describe the effect, what is included and sensible expectations. Avoid unverifiable
                  claims or certifications.
                </p>
              </div>

              <div>
                <label className="label" htmlFor="product-tags">
                  Tags <span className="font-normal normal-case tracking-normal">(comma separated)</span>
                </label>
                <input
                  id="product-tags"
                  className="input"
                  value={form.tagsText}
                  onChange={setField('tagsText')}
                  placeholder="golden, classic, gift"
                />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-ink-900/[0.07] bg-white p-4 shadow-card sm:p-5">
            <h2 className="text-lg">Pricing &amp; inventory</h2>
            <div className="mt-3 grid gap-3.5 sm:grid-cols-2">
              <div>
                <label className="label" htmlFor="product-mrp">
                  MRP (₹)
                </label>
                <input
                  id="product-mrp"
                  type="number"
                  min="0"
                  step="1"
                  className="input"
                  value={form.mrp}
                  onChange={setField('mrp')}
                  required
                />
              </div>
              <div>
                <label className="label" htmlFor="product-price">
                  Selling price (₹)
                </label>
                <input
                  id="product-price"
                  type="number"
                  min="0"
                  step="1"
                  className="input"
                  value={form.price}
                  onChange={setField('price')}
                  required
                />
                {Number(form.mrp) > Number(form.price) && Number(form.price) > 0 && (
                  <p className="mt-1 text-[10px] font-semibold text-emerald-700">
                    {Math.round(((Number(form.mrp) - Number(form.price)) / Number(form.mrp)) * 100)}% off
                  </p>
                )}
              </div>
              <div>
                <label className="label" htmlFor="product-stock">
                  Stock quantity
                </label>
                <input
                  id="product-stock"
                  type="number"
                  min="0"
                  step="1"
                  className="input"
                  value={form.stock}
                  onChange={setField('stock')}
                  required
                />
              </div>
              <div>
                <label className="label" htmlFor="product-sku">
                  SKU <span className="font-normal normal-case tracking-normal">(optional)</span>
                </label>
                <input
                  id="product-sku"
                  className="input"
                  value={form.sku}
                  onChange={setField('sku')}
                  maxLength={60}
                />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-ink-900/[0.07] bg-white p-4 shadow-card sm:p-5">
            <h2 className="text-lg">Imagery</h2>
            <p className="mt-1 text-[10px] text-ink-400">
              Upload an image or add a path. Up to 6 images. Use clear, honest product imagery.
            </p>

            <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
              {form.images.map((image, index) => (
                <div
                  key={`${image}-${index}`}
                  className="group relative aspect-square overflow-hidden rounded-xl border border-ink-900/10 bg-cream-100"
                >
                  <img src={resolveImage(image)} alt="" className="h-full w-full object-cover" />
                  {index === 0 && (
                    <span className="absolute left-1.5 top-1.5 rounded-full bg-ink-950/80 px-2 py-0.5 text-[8px] font-bold uppercase tracking-wide text-cream-50">
                      Primary
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => removeImage(image)}
                    className="absolute right-1.5 top-1.5 grid h-6 w-6 place-items-center rounded-full bg-white/90 text-rose-600 shadow-sm transition hover:bg-white"
                    aria-label="Remove image"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              ))}

              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                disabled={uploading || form.images.length >= 6}
                className="flex aspect-square flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed border-ink-900/20 bg-cream-50 text-ink-500 transition hover:border-gold-500 hover:text-ink-800 disabled:opacity-50"
              >
                {uploading ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : (
                  <UploadCloud className="h-5 w-5 text-gold-600" />
                )}
                <span className="text-[10px] font-bold">{uploading ? 'Uploading…' : 'Upload image'}</span>
                <span className="text-[8px] text-ink-400">JPG, PNG or WebP</span>
              </button>
            </div>
            <input ref={fileRef} type="file" accept="image/*" onChange={handleUpload} className="hidden" />

            <div className="mt-3 flex gap-2">
              <input
                value={imageUrl}
                onChange={(event) => setImageUrl(event.target.value)}
                placeholder="/products/example.svg or https://…"
                className="input h-9 py-1.5 text-[11px]"
                aria-label="Image URL"
              />
              <button
                type="button"
                onClick={() => {
                  addImage(imageUrl);
                  setImageUrl('');
                }}
                className="btn-outline btn-sm shrink-0"
              >
                <ImagePlus className="h-3.5 w-3.5" /> Add
              </button>
            </div>
          </div>

          <div className="rounded-2xl border border-ink-900/[0.07] bg-white p-4 shadow-card sm:p-5">
            <h2 className="text-lg">Safety notes</h2>
            <p className="mt-1 text-[10px] text-ink-400">
              Shown on the product page. Keep this practical and consistent with the physical pack.
            </p>
            <textarea
              className="input mt-3 resize-none"
              rows={4}
              value={form.safetyNotes}
              onChange={setField('safetyNotes')}
              maxLength={2000}
              placeholder={SAFETY_PLACEHOLDER}
            />
            <button
              type="button"
              onClick={() => setForm((current) => ({ ...current, safetyNotes: SAFETY_PLACEHOLDER }))}
              className="mt-2 text-[10px] font-bold text-maroon-800 underline underline-offset-2"
            >
              Use the standard safety note
            </button>
          </div>
        </div>

        <div className="space-y-4 xl:sticky xl:top-24 xl:self-start">
          <div className="rounded-2xl border border-ink-900/[0.07] bg-white p-4 shadow-card sm:p-5">
            <h2 className="text-lg">Publishing</h2>
            <label className="mt-3 flex cursor-pointer items-start gap-2.5 rounded-xl border border-ink-900/10 p-3">
              <input
                type="checkbox"
                checked={form.active}
                onChange={setField('active')}
                className="mt-0.5 h-4 w-4 rounded border-ink-300 text-maroon-800 focus:ring-gold-500"
              />
              <span>
                <span className="block text-[11px] font-bold text-ink-900">Active in storefront</span>
                <span className="block text-[10px] text-ink-400">Inactive products stay hidden from customers.</span>
              </span>
            </label>

            <div className="mt-3 space-y-2">
              {[
                { key: 'featured', label: 'Featured', hint: 'Shown on the homepage featured row.' },
                { key: 'bestSeller', label: 'Best seller', hint: 'Included in best-seller sections.' },
                { key: 'festival', label: 'Festival edit', hint: 'Included in the festival collection.' },
              ].map((flag) => (
                <label key={flag.key} className="flex cursor-pointer items-start gap-2.5">
                  <input
                    type="checkbox"
                    checked={form[flag.key]}
                    onChange={setField(flag.key)}
                    className="mt-0.5 h-4 w-4 rounded border-ink-300 text-maroon-800 focus:ring-gold-500"
                  />
                  <span>
                    <span className="block text-[11px] font-bold text-ink-800">{flag.label}</span>
                    <span className="block text-[9.5px] text-ink-400">{flag.hint}</span>
                  </span>
                </label>
              ))}
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2.5 border-t border-ink-900/10 pt-3">
              <div>
                <label className="label" htmlFor="product-rating">
                  Rating
                </label>
                <input
                  id="product-rating"
                  type="number"
                  min="0"
                  max="5"
                  step="0.1"
                  className="input h-9 py-1.5 text-xs"
                  value={form.rating}
                  onChange={setField('rating')}
                />
              </div>
              <div>
                <label className="label" htmlFor="product-reviews">
                  Reviews
                </label>
                <input
                  id="product-reviews"
                  type="number"
                  min="0"
                  step="1"
                  className="input h-9 py-1.5 text-xs"
                  value={form.reviewCount}
                  onChange={setField('reviewCount')}
                />
              </div>
            </div>
            <p className="mt-1.5 text-[9px] leading-relaxed text-ink-400">
              Only enter genuine aggregate ratings. Seeded demo values should be replaced with real
              feedback.
            </p>

            <button type="submit" className="btn-dark mt-4 w-full" disabled={saving}>
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              {editing ? 'Save changes' : 'Create product'}
            </button>
            <Link to="/admin/products" className="btn-ghost btn-sm mt-1.5 w-full">
              Cancel
            </Link>
          </div>

          <div className="rounded-2xl border border-gold-300/60 bg-gold-50 p-4 text-[10px] leading-relaxed text-gold-900">
            <p className="flex items-center gap-1.5 font-bold uppercase tracking-wide">
              <Sparkles className="h-3.5 w-3.5" /> Honest catalogue
            </p>
            <p className="mt-1.5 text-gold-800/90">
              Describe effects, pack contents and limitations accurately. Do not claim certifications,
              approvals or nationwide delivery. Safety guidance must match the physical pack.
            </p>
          </div>

          {form.images.length > 0 && (
            <div className="overflow-hidden rounded-2xl border border-ink-900/[0.07] bg-white p-3 shadow-card">
              <p className="text-[9px] font-bold uppercase tracking-wide text-ink-400">Card preview</p>
              <div className="mt-2 flex items-center gap-2.5">
                <img
                  src={resolveImage(form.images[0])}
                  alt=""
                  className="h-16 w-16 rounded-lg bg-cream-100 object-cover"
                />
                <div className="min-w-0">
                  <p className="truncate text-[11px] font-bold text-ink-900">
                    {form.name || 'Product name'}
                  </p>
                  <p className="mt-0.5 line-clamp-2 text-[9px] text-ink-400">
                    {form.shortDescription || 'Short description'}
                  </p>
                  <p className="mt-0.5 text-[10px] font-extrabold text-maroon-800">
                    ₹{Number(form.price || 0).toLocaleString('en-IN')}
                  </p>
                </div>
              </div>
            </div>
          )}

          {editing && (
            <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-[10px] leading-relaxed text-rose-700">
              <p className="flex items-center gap-1.5 font-bold uppercase tracking-wide">
                <Trash2 className="h-3.5 w-3.5" /> Deleting
              </p>
              <p className="mt-1">
                Product deletion is available from the products list. Existing orders keep their item
                snapshots.
              </p>
            </div>
          )}
        </div>
      </form>
    </div>
  );
}
