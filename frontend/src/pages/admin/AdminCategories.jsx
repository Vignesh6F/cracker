import { useEffect, useRef, useState } from 'react';
import {
  Eye,
  EyeOff,
  ImagePlus,
  Loader2,
  Pencil,
  Plus,
  Tags,
  Trash2,
  UploadCloud,
} from 'lucide-react';
import AdminPageHeader from '../../components/admin/AdminPageHeader';
import Modal from '../../components/Modal';
import EmptyState from '../../components/EmptyState';
import { RowSkeleton } from '../../components/Loaders';
import usePageMeta from '../../hooks/usePageMeta';
import categoryService from '../../services/categoryService';
import productService from '../../services/productService';
import { apiMessage, resolveImage } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { cx } from '../../utils/format';

const EMPTY = { name: '', description: '', image: '', order: 0, active: true };

export default function AdminCategories() {
  const { push } = useToast();
  const fileRef = useRef(null);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [uploading, setUploading] = useState(false);
  const [deleting, setDeleting] = useState(null);
  const [removing, setRemoving] = useState(false);

  usePageMeta({
    title: 'Categories — Agniya admin',
    description: 'Manage the storefront collections and their order.',
  });

  const load = () => {
    setLoading(true);
    setError('');
    categoryService
      .adminList()
      .then((data) => setCategories(data.categories || []))
      .catch((apiError) => setError(apiMessage(apiError, 'Could not load categories.')))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY);
    setFormError('');
    setFormOpen(true);
  };

  const openEdit = (category) => {
    setEditing(category);
    setForm({
      name: category.name || '',
      description: category.description || '',
      image: category.image || '',
      order: category.order ?? 0,
      active: category.active !== false,
    });
    setFormError('');
    setFormOpen(true);
  };

  const handleUpload = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setUploading(true);
    try {
      const data = await productService.uploadImage(file);
      setForm((current) => ({ ...current, image: data.url }));
    } catch (apiError) {
      setFormError(apiMessage(apiError, 'Could not upload the image.'));
    } finally {
      setUploading(false);
    }
  };

  const submit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setFormError('');
    const payload = {
      name: form.name.trim(),
      description: form.description.trim(),
      image: form.image.trim(),
      order: Number(form.order) || 0,
      active: form.active,
    };
    try {
      if (editing) {
        await categoryService.update(editing._id, payload);
        push('Category updated.');
      } else {
        await categoryService.create(payload);
        push('Category created.');
      }
      setFormOpen(false);
      load();
    } catch (apiError) {
      setFormError(apiMessage(apiError, 'Could not save the category.'));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setRemoving(true);
    try {
      const data = await categoryService.remove(deleting._id);
      push(data.message || 'Category deleted.');
      setDeleting(null);
      load();
    } catch (apiError) {
      push(apiMessage(apiError, 'Could not delete the category.'), 'error');
    } finally {
      setRemoving(false);
    }
  };

  return (
    <div>
      <AdminPageHeader
        eyebrow="Catalogue"
        title="Categories"
        description="Collections shape the homepage and catalogue filters. Order controls the display sequence."
        action={{ onClick: openCreate, label: 'Add category', icon: <Plus className="h-3.5 w-3.5" /> }}
      />

      {error && (
        <p className="mb-3 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
          {error}
        </p>
      )}

      {loading ? (
        <RowSkeleton count={5} />
      ) : categories.length === 0 ? (
        <EmptyState
          icon={Tags}
          title="No categories yet"
          description="Create collections to organise the catalogue. Products need a category before they can be created."
          action={
            <button type="button" onClick={openCreate} className="btn-dark btn-sm">
              <Plus className="h-3.5 w-3.5" /> Add category
            </button>
          }
        />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {categories.map((category) => (
            <article
              key={category._id}
              className={cx(
                'flex flex-col rounded-2xl border bg-white p-4 shadow-card',
                category.active === false ? 'border-ink-900/10 opacity-75' : 'border-ink-900/[0.07]'
              )}
            >
              <div className="flex items-start gap-3">
                <span className="grid h-11 w-11 shrink-0 place-items-center overflow-hidden rounded-xl bg-cream-100 text-gold-700">
                  {category.image ? (
                    <img
                      src={resolveImage(category.image)}
                      alt=""
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <Tags className="h-5 w-5" />
                  )}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="flex items-center gap-1.5 text-xs font-bold text-ink-900">
                    {category.name}
                    {category.active === false && <EyeOff className="h-3 w-3 text-ink-400" />}
                    {category.active !== false && <Eye className="h-3 w-3 text-emerald-600" />}
                  </p>
                  <p className="mt-0.5 text-[9px] uppercase tracking-wide text-ink-400">
                    /{category.slug} · order {category.order} · {category.productCount} products
                  </p>
                </div>
              </div>

              <p className="mt-2.5 line-clamp-2 flex-1 text-[10.5px] leading-relaxed text-ink-500">
                {category.description || 'No description yet.'}
              </p>

              <div className="mt-3 flex items-center gap-1.5">
                <button type="button" onClick={() => openEdit(category)} className="btn-outline btn-sm flex-1">
                  <Pencil className="h-3 w-3" /> Edit
                </button>
                <button
                  type="button"
                  onClick={() => setDeleting(category)}
                  disabled={category.productCount > 0}
                  title={
                    category.productCount > 0
                      ? 'Move or delete products in this category first'
                      : 'Delete category'
                  }
                  className="btn-ghost btn-sm text-maroon-700"
                >
                  <Trash2 className="h-3 w-3" />
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editing ? 'Edit category' : 'New category'}
        description="The URL slug is generated from the name automatically."
      >
        <form onSubmit={submit} className="space-y-3.5">
          {formError && (
            <p className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
              {formError}
            </p>
          )}
          <div>
            <label className="label" htmlFor="category-name">
              Name
            </label>
            <input
              id="category-name"
              className="input"
              value={form.name}
              onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
              required
              minLength={2}
              maxLength={80}
            />
          </div>
          <div>
            <label className="label" htmlFor="category-description">
              Description
            </label>
            <textarea
              id="category-description"
              rows={3}
              maxLength={500}
              className="input resize-none"
              value={form.description}
              onChange={(event) =>
                setForm((current) => ({ ...current, description: event.target.value }))
              }
              placeholder="A short description shown in the homepage collection grid."
            />
          </div>
          <div className="grid gap-3.5 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="category-order">
                Display order
              </label>
              <input
                id="category-order"
                type="number"
                min="0"
                max="999"
                className="input"
                value={form.order}
                onChange={(event) => setForm((current) => ({ ...current, order: event.target.value }))}
              />
            </div>
            <div>
              <label className="label" htmlFor="category-image">
                Image path
              </label>
              <div className="flex gap-1.5">
                <input
                  id="category-image"
                  className="input"
                  value={form.image}
                  onChange={(event) => setForm((current) => ({ ...current, image: event.target.value }))}
                  placeholder="/products/example.svg"
                />
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  disabled={uploading}
                  className="btn-outline btn-sm shrink-0 px-2.5"
                  aria-label="Upload category image"
                >
                  {uploading ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <UploadCloud className="h-3.5 w-3.5" />
                  )}
                </button>
              </div>
              <input ref={fileRef} type="file" accept="image/*" onChange={handleUpload} className="hidden" />
            </div>
          </div>

          {form.image && (
            <div className="flex items-center gap-2 rounded-xl bg-cream-50 p-2.5">
              <img
                src={resolveImage(form.image)}
                alt=""
                className="h-12 w-12 rounded-lg bg-cream-100 object-cover"
              />
              <p className="min-w-0 flex-1 truncate text-[10px] text-ink-500">{form.image}</p>
              <button
                type="button"
                onClick={() => setForm((current) => ({ ...current, image: '' }))}
                className="text-[9px] font-bold uppercase text-maroon-700"
              >
                Remove
              </button>
            </div>
          )}

          <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-ink-900/10 p-3">
            <input
              type="checkbox"
              checked={form.active}
              onChange={(event) => setForm((current) => ({ ...current, active: event.target.checked }))}
              className="mt-0.5 h-4 w-4 rounded border-ink-300 text-maroon-800 focus:ring-gold-500"
            />
            <span>
              <span className="block text-[11px] font-bold text-ink-900">Active in storefront</span>
              <span className="block text-[9.5px] text-ink-400">
                Inactive categories are hidden from customers.
              </span>
            </span>
          </label>

          <div className="flex flex-wrap gap-2 pt-1">
            <button type="submit" className="btn-dark btn-sm" disabled={saving}>
              {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <ImagePlus className="h-3.5 w-3.5" />}
              {editing ? 'Save changes' : 'Create category'}
            </button>
            <button type="button" onClick={() => setFormOpen(false)} className="btn-ghost btn-sm">
              Cancel
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        title="Delete this category?"
        description="Categories can only be deleted when they contain no products."
        size="sm"
        footer={
          <div className="flex flex-wrap justify-end gap-2">
            <button type="button" onClick={() => setDeleting(null)} className="btn-ghost btn-sm">
              Keep category
            </button>
            <button type="button" onClick={handleDelete} disabled={removing} className="btn-dark btn-sm">
              Delete category
            </button>
          </div>
        }
      >
        {deleting && (
          <p className="text-xs leading-relaxed text-ink-600">
            <strong className="text-ink-900">{deleting.name}</strong> has {deleting.productCount} products.
            {deleting.productCount > 0
              ? ' Move or delete them first — the server will refuse this deletion.'
              : ' This cannot be undone.'}
          </p>
        )}
      </Modal>
    </div>
  );
}
