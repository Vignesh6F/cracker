import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Pencil,
  Plus,
  Search,
  Star,
  Trash2,
  Eye,
  EyeOff,
  PackageSearch,
} from 'lucide-react';
import AdminPageHeader from '../../components/admin/AdminPageHeader';
import Modal from '../../components/Modal';
import Pagination from '../../components/Pagination';
import EmptyState from '../../components/EmptyState';
import { RowSkeleton } from '../../components/Loaders';
import usePageMeta from '../../hooks/usePageMeta';
import productService from '../../services/productService';
import categoryService from '../../services/categoryService';
import { apiMessage, resolveImage } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { cx, formatINR } from '../../utils/format';

export default function AdminProducts() {
  const { push } = useToast();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [filters, setFilters] = useState({ q: '', category: '' });
  const [searchTerm, setSearchTerm] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ page: 1, pages: 0, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleting, setDeleting] = useState(null);
  const [removing, setRemoving] = useState(false);

  usePageMeta({
    title: 'Products — Agniya admin',
    description: 'Manage the product catalogue, pricing and inventory.',
  });

  useEffect(() => {
    categoryService.adminList().then((data) => setCategories(data.categories || [])).catch(() => {});
  }, []);

  const load = () => {
    setLoading(true);
    setError('');
    productService
      .adminList({ page, limit: 12, sort: 'newest', ...filters })
      .then((data) => {
        setProducts(data.products || []);
        setPagination(data.pagination || { page: 1, pages: data.pages || 0, total: data.total || 0 });
      })
      .catch((apiError) => setError(apiMessage(apiError, 'Could not load products.')))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, filters]);

  const submitSearch = (event) => {
    event.preventDefault();
    setPage(1);
    setFilters((current) => ({ ...current, q: searchTerm.trim() }));
  };

  const applyCategory = (event) => {
    setPage(1);
    setFilters((current) => ({ ...current, category: event.target.value }));
  };

  const handleDelete = async () => {
    setRemoving(true);
    try {
      const data = await productService.remove(deleting._id);
      push(data.message || 'Product deleted.');
      setDeleting(null);
      load();
    } catch (apiError) {
      push(apiMessage(apiError, 'Could not delete the product.'), 'error');
    } finally {
      setRemoving(false);
    }
  };

  return (
    <div>
      <AdminPageHeader
        eyebrow="Catalogue"
        title="Products"
        description="Manage names, pricing, discounts, imagery and inventory. Inactive products stay out of the storefront."
        action={{ to: '/admin/products/new', label: 'Add product', icon: <Plus className="h-3.5 w-3.5" /> }}
      />

      <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center">
        <form onSubmit={submitSearch} className="relative flex-1 sm:max-w-sm">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
          <input
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            placeholder="Search products…"
            aria-label="Search products"
            className="input h-10 pl-10 text-xs"
          />
        </form>
        <select
          value={filters.category}
          onChange={applyCategory}
          aria-label="Filter by category"
          className="h-10 rounded-xl border border-ink-900/10 bg-white px-3 text-xs font-semibold text-ink-600 focus:border-gold-500 focus:outline-none"
        >
          <option value="">All categories</option>
          {categories.map((category) => (
            <option key={category._id} value={category.slug}>
              {category.name}
            </option>
          ))}
        </select>
        <p className="text-[10px] text-ink-400 sm:ml-auto">
          {pagination.total} products · page {pagination.page} of {Math.max(1, pagination.pages)}
        </p>
      </div>

      {error && (
        <p className="mb-3 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">{error}</p>
      )}

      <div className="overflow-hidden rounded-2xl border border-ink-900/[0.07] bg-white shadow-card">
        {loading ? (
          <div className="p-4">
            <RowSkeleton count={6} />
          </div>
        ) : products.length === 0 ? (
          <div className="p-4">
            <EmptyState
              icon={PackageSearch}
              title="No products found"
              description="Adjust your search or add a new product to the catalogue."
              action={
                <Link to="/admin/products/new" className="btn-dark btn-sm">
                  <Plus className="h-3.5 w-3.5" /> Add product
                </Link>
              }
            />
          </div>
        ) : (
          <>
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full min-w-[720px] text-left text-xs">
                <thead>
                  <tr className="border-b border-ink-900/10 bg-cream-50 text-[9px] uppercase tracking-wide text-ink-400">
                    <th className="px-4 py-2.5 font-bold">Product</th>
                    <th className="px-3 py-2.5 font-bold">Category</th>
                    <th className="px-3 py-2.5 font-bold">Price</th>
                    <th className="px-3 py-2.5 font-bold">Stock</th>
                    <th className="px-3 py-2.5 font-bold">Flags</th>
                    <th className="px-3 py-2.5 font-bold">Status</th>
                    <th className="px-4 py-2.5 text-right font-bold">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ink-900/[0.06]">
                  {products.map((product) => (
                    <tr key={product._id} className="hover:bg-cream-50/70">
                      <td className="px-4 py-2.5">
                        <div className="flex items-center gap-2.5">
                          <img
                            src={resolveImage(product.images?.[0])}
                            alt=""
                            className="h-10 w-10 rounded-lg bg-cream-100 object-cover"
                          />
                          <div className="min-w-0">
                            <p className="max-w-[220px] truncate text-[11px] font-bold text-ink-900">
                              {product.name}
                            </p>
                            <p className="text-[9px] text-ink-400">/{product.slug}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-2.5 text-[10.5px] text-ink-500">
                        {product.category?.name || '—'}
                      </td>
                      <td className="px-3 py-2.5">
                        <p className="text-[11px] font-bold text-ink-900">{formatINR(product.price)}</p>
                        <p className="text-[9px] text-ink-400 line-through">{formatINR(product.mrp)}</p>
                      </td>
                      <td className="px-3 py-2.5">
                        <span
                          className={cx(
                            'rounded-full px-2 py-0.5 text-[9px] font-bold',
                            product.stock === 0
                              ? 'bg-rose-50 text-rose-700'
                              : product.stock <= 5
                                ? 'bg-gold-50 text-gold-800'
                                : 'bg-emerald-50 text-emerald-700'
                          )}
                        >
                          {product.stock}
                        </span>
                      </td>
                      <td className="px-3 py-2.5">
                        <div className="flex flex-wrap gap-1">
                          {product.featured && <span className="chip px-1.5 py-0.5 text-[8px]">Featured</span>}
                          {product.bestSeller && <span className="chip px-1.5 py-0.5 text-[8px]">Best</span>}
                          {product.festival && <span className="chip px-1.5 py-0.5 text-[8px]">Festival</span>}
                          {!product.featured && !product.bestSeller && !product.festival && (
                            <span className="text-[9px] text-ink-300">—</span>
                          )}
                        </div>
                      </td>
                      <td className="px-3 py-2.5">
                        <span
                          className={cx(
                            'inline-flex items-center gap-1 text-[9px] font-bold uppercase tracking-wide',
                            product.active ? 'text-emerald-700' : 'text-ink-400'
                          )}
                        >
                          {product.active ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
                          {product.active ? 'Active' : 'Draft'}
                        </span>
                      </td>
                      <td className="px-4 py-2.5">
                        <div className="flex justify-end gap-0.5">
                          <Link
                            to={`/product/${product.slug}`}
                            className="rounded-full p-2 text-ink-400 hover:bg-cream-100 hover:text-ink-800"
                            aria-label={`View ${product.name}`}
                          >
                            <Star className="h-3.5 w-3.5" />
                          </Link>
                          <Link
                            to={`/admin/products/${product._id}/edit`}
                            className="rounded-full p-2 text-ink-400 hover:bg-cream-100 hover:text-ink-800"
                            aria-label={`Edit ${product.name}`}
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </Link>
                          <button
                            type="button"
                            onClick={() => setDeleting(product)}
                            className="rounded-full p-2 text-ink-400 hover:bg-rose-50 hover:text-rose-600"
                            aria-label={`Delete ${product.name}`}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="divide-y divide-ink-900/[0.06] md:hidden">
              {products.map((product) => (
                <div key={product._id} className="p-4">
                  <div className="flex items-start gap-3">
                    <img
                      src={resolveImage(product.images?.[0])}
                      alt=""
                      className="h-14 w-14 shrink-0 rounded-xl bg-cream-100 object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold text-ink-900">{product.name}</p>
                      <p className="mt-0.5 text-[10px] text-ink-400">
                        {product.category?.name} · {formatINR(product.price)} · stock {product.stock}
                      </p>
                      <div className="mt-2 flex gap-2">
                        <Link to={`/admin/products/${product._id}/edit`} className="btn-outline btn-sm">
                          <Pencil className="h-3 w-3" /> Edit
                        </Link>
                        <button
                          type="button"
                          onClick={() => setDeleting(product)}
                          className="btn-ghost btn-sm text-maroon-700"
                        >
                          <Trash2 className="h-3 w-3" /> Delete
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      {pagination.pages > 1 && (
        <Pagination page={pagination.page} pages={pagination.pages} onChange={setPage} />
      )}

      <Modal
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        title="Delete this product?"
        description="This removes the product permanently. Existing orders keep their item snapshots."
        size="sm"
        footer={
          <div className="flex flex-wrap justify-end gap-2">
            <button type="button" onClick={() => setDeleting(null)} className="btn-ghost btn-sm">
              Keep product
            </button>
            <button type="button" onClick={handleDelete} disabled={removing} className="btn-dark btn-sm">
              Delete permanently
            </button>
          </div>
        }
      >
        {deleting && (
          <p className="text-xs leading-relaxed text-ink-600">
            <strong className="text-ink-900">{deleting.name}</strong> will be removed from the catalogue.
          </p>
        )}
      </Modal>
    </div>
  );
}
