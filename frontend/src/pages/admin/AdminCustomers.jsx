import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Search, Users } from 'lucide-react';
import AdminPageHeader from '../../components/admin/AdminPageHeader';
import Pagination from '../../components/Pagination';
import EmptyState from '../../components/EmptyState';
import { RowSkeleton } from '../../components/Loaders';
import usePageMeta from '../../hooks/usePageMeta';
import adminService from '../../services/adminService';
import { apiMessage } from '../../services/api';
import { formatDate, formatINR } from '../../utils/format';

export default function AdminCustomers() {
  const [customers, setCustomers] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ page: 1, pages: 0, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  usePageMeta({
    title: 'Customers — Agniya admin',
    description: 'View customer accounts, order history and spend.',
  });

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');
    adminService
      .customers({ page, limit: 15, ...(q ? { q } : {}) })
      .then((data) => {
        if (cancelled) return;
        setCustomers(data.customers || []);
        setPagination(data.pagination || { page: 1, pages: 0, total: 0 });
      })
      .catch((apiError) => {
        if (!cancelled) setError(apiMessage(apiError, 'Could not load customers.'));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [page, q]);

  const submitSearch = (event) => {
    event.preventDefault();
    setPage(1);
    setQ(searchTerm.trim());
  };

  return (
    <div>
      <AdminPageHeader
        eyebrow="People"
        title="Customers"
        description="Registered customer accounts and their order activity. Admin accounts are managed separately and are not listed here."
      />

      <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center">
        <form onSubmit={submitSearch} className="relative flex-1 sm:max-w-sm">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
          <input
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            placeholder="Search name, email or phone…"
            aria-label="Search customers"
            className="input h-10 pl-10 text-xs"
          />
        </form>
        <p className="text-[10px] text-ink-400 sm:ml-auto">
          {pagination.total} customers · page {pagination.page} of {Math.max(1, pagination.pages)}
        </p>
      </div>

      {error && (
        <p className="mb-3 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
          {error}
        </p>
      )}

      <div className="overflow-hidden rounded-2xl border border-ink-900/[0.07] bg-white shadow-card">
        {loading ? (
          <div className="p-4">
            <RowSkeleton count={6} />
          </div>
        ) : customers.length === 0 ? (
          <div className="p-4">
            <EmptyState
              icon={Users}
              title="No customers found"
              description={
                q
                  ? 'Try a different name, email or phone number.'
                  : 'Customer accounts will appear here after registration.'
              }
              action={
                q ? (
                  <button
                    type="button"
                    onClick={() => {
                      setQ('');
                      setSearchTerm('');
                      setPage(1);
                    }}
                    className="btn-dark btn-sm"
                  >
                    Clear search
                  </button>
                ) : null
              }
            />
          </div>
        ) : (
          <>
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full min-w-[700px] text-left text-xs">
                <thead>
                  <tr className="border-b border-ink-900/10 bg-cream-50 text-[9px] uppercase tracking-wide text-ink-400">
                    <th className="px-4 py-2.5 font-bold">Customer</th>
                    <th className="px-3 py-2.5 font-bold">Contact</th>
                    <th className="px-3 py-2.5 font-bold">Orders</th>
                    <th className="px-3 py-2.5 font-bold">Total spent</th>
                    <th className="px-3 py-2.5 font-bold">Last order</th>
                    <th className="px-3 py-2.5 font-bold">Joined</th>
                    <th className="px-4 py-2.5 text-right font-bold">Open</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ink-900/[0.06]">
                  {customers.map((customer) => (
                    <tr key={customer._id} className="hover:bg-cream-50/70">
                      <td className="px-4 py-2.5">
                        <Link
                          to={`/admin/customers/${customer._id}`}
                          className="text-[11px] font-bold text-ink-900 hover:text-maroon-800"
                        >
                          {customer.name}
                        </Link>
                      </td>
                      <td className="px-3 py-2.5">
                        <p className="text-[10px] text-ink-600">{customer.email}</p>
                        <p className="text-[9px] text-ink-400">{customer.phone || 'No phone'}</p>
                      </td>
                      <td className="px-3 py-2.5 font-semibold tabular-nums text-ink-700">
                        {customer.orderCount || 0}
                      </td>
                      <td className="px-3 py-2.5 font-semibold tabular-nums text-ink-800">
                        {formatINR(customer.totalSpent || 0)}
                      </td>
                      <td className="px-3 py-2.5 text-[9.5px] text-ink-400">
                        {customer.lastOrderAt ? formatDate(customer.lastOrderAt) : '—'}
                      </td>
                      <td className="px-3 py-2.5 text-[9.5px] text-ink-400">
                        {formatDate(customer.createdAt)}
                      </td>
                      <td className="px-4 py-2.5 text-right">
                        <Link
                          to={`/admin/customers/${customer._id}`}
                          className="inline-grid h-8 w-8 place-items-center rounded-full text-ink-400 transition hover:bg-cream-100 hover:text-ink-900"
                          aria-label={`Open ${customer.name}`}
                        >
                          <ChevronRight className="h-3.5 w-3.5" />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="divide-y divide-ink-900/[0.06] md:hidden">
              {customers.map((customer) => (
                <Link
                  key={customer._id}
                  to={`/admin/customers/${customer._id}`}
                  className="flex items-center justify-between gap-3 p-4 hover:bg-cream-50"
                >
                  <div className="min-w-0">
                    <p className="truncate text-[11px] font-bold text-ink-900">{customer.name}</p>
                    <p className="truncate text-[10px] text-ink-500">{customer.email}</p>
                    <p className="text-[9px] text-ink-400">
                      {customer.orderCount || 0} orders · {formatINR(customer.totalSpent || 0)}
                    </p>
                  </div>
                  <ChevronRight className="h-4 w-4 shrink-0 text-ink-300" />
                </Link>
              ))}
            </div>
          </>
        )}
      </div>

      {pagination.pages > 1 && (
        <Pagination page={pagination.page} pages={pagination.pages} onChange={setPage} />
      )}
    </div>
  );
}
