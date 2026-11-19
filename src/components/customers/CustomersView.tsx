'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Badge } from '@/components/common/Badge';
import { Button } from '@/components/common/Button';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { Input } from '@/components/common/Input';
import { Select } from '@/components/common/Select';
import { PageHeader } from '@/components/layout/PageHeader';
import { DataTable, type DataTableColumn } from '@/components/table/DataTable';
import { TableFilters } from '@/components/table/TableFilters';
import { TablePagination } from '@/components/table/TablePagination';
import { APP_ROUTES, PAGINATION } from '@/constants';
import { useCustomers } from '@/hooks/useCustomers';
import { useCustomerMutations } from '@/hooks/useCustomerMutations';
import type {
  CustomerAccountStatusFilter,
  CustomerListItem,
  CustomerSortBy,
  SortOrder,
} from '@/types/customers';
import {
  formatCurrency,
  formatDate,
  getCustomerStatusLabel,
  getCustomerStatusVariant,
} from './customerUtils';

export function CustomersView() {
  const router = useRouter();
  const [page, setPage] = useState<number>(PAGINATION.DEFAULT_PAGE);
  const [limit, setLimit] = useState<number>(PAGINATION.DEFAULT_LIMIT);
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<CustomerAccountStatusFilter>('ALL');
  const [sortBy, setSortBy] = useState<CustomerSortBy>('createdAt');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');

  // Customer selected for status change confirmation
  const [targetCustomer, setTargetCustomer] = useState<CustomerListItem | null>(null);

  // Debounced search
  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(PAGINATION.DEFAULT_PAGE);
    }, 300);

    return () => window.clearTimeout(timeout);
  }, [searchInput]);

  const listParams = useMemo(
    () => ({
      page,
      limit,
      search: search || undefined,
      status: statusFilter === 'ALL' ? undefined : statusFilter,
      sortBy,
      sortOrder,
    }),
    [page, limit, search, statusFilter, sortBy, sortOrder]
  );

  const { customers, pagination, error, isLoading, refetch } = useCustomers(listParams);

  const { isUpdating, mutationError, setMutationError, updateStatus } = useCustomerMutations(() => {
    setTargetCustomer(null);
    void refetch();
  });

  const hasFilters = Boolean(search) || statusFilter !== 'ALL' || sortBy !== 'createdAt' || sortOrder !== 'desc';

  const resetFilters = () => {
    setSearchInput('');
    setSearch('');
    setStatusFilter('ALL');
    setSortBy('createdAt');
    setSortOrder('desc');
    setPage(PAGINATION.DEFAULT_PAGE);
  };

  const handleConfirmStatusToggle = async () => {
    if (!targetCustomer) return;
    try {
      await updateStatus(targetCustomer.id, !targetCustomer.isActive);
    } catch {
      // Error handled by hook
    }
  };

  const columns: DataTableColumn<CustomerListItem>[] = [
    {
      id: 'customer',
      header: 'Customer',
      cell: (customer) => {
        const initials = customer.name
          .split(' ')
          .map((n) => n[0])
          .slice(0, 2)
          .join('')
          .toUpperCase() || 'C';

        return (
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary-soft text-xs font-semibold text-primary">
              {initials}
            </div>
            <div>
              <Link
                href={APP_ROUTES.customerDetail(customer.id)}
                className="font-medium text-text hover:text-primary transition-colors"
                onClick={(e) => e.stopPropagation()}
              >
                {customer.name}
              </Link>
              <p className="text-xs text-text-muted">
                {customer.countryCode ? `${customer.countryCode} ` : ''}
                {customer.mobileNumber}
              </p>
            </div>
          </div>
        );
      },
    },
    {
      id: 'registered',
      header: 'Registered',
      cell: (customer) => (
        <span className="text-xs text-text-secondary whitespace-nowrap">
          {formatDate(customer.createdAt)}
        </span>
      ),
    },
    {
      id: 'totalOrders',
      header: 'Orders',
      cell: (customer) => (
        <span className="inline-flex items-center rounded-md bg-surface-muted px-2 py-0.5 text-xs font-medium text-text">
          {customer.totalOrders} {customer.totalOrders === 1 ? 'order' : 'orders'}
        </span>
      ),
    },
    {
      id: 'totalSpending',
      header: 'Total Spent',
      cell: (customer) => (
        <span className="font-medium text-text text-sm whitespace-nowrap">
          {formatCurrency(customer.totalSpending)}
        </span>
      ),
    },
    {
      id: 'status',
      header: 'Status',
      cell: (customer) => (
        <Badge variant={getCustomerStatusVariant(customer.isActive)}>
          {getCustomerStatusLabel(customer.isActive)}
        </Badge>
      ),
    },
    {
      id: 'actions',
      header: '',
      className: 'text-right',
      cell: (customer) => (
        <div className="flex items-center justify-end gap-2" onClick={(e) => e.stopPropagation()}>
          <Button
            size="sm"
            variant="outline"
            onClick={() => router.push(APP_ROUTES.customerDetail(customer.id))}
          >
            View
          </Button>
          <Button
            size="sm"
            variant={customer.isActive ? 'ghost' : 'secondary'}
            onClick={() => {
              setMutationError(null);
              setTargetCustomer(customer);
            }}
          >
            {customer.isActive ? 'Deactivate' : 'Activate'}
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Customers"
        breadcrumbs={[
          { label: 'Admin', href: APP_ROUTES.DASHBOARD },
          { label: 'Customers' },
        ]}
      />

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-lg border border-border bg-surface p-4">
          <p className="text-xs font-medium uppercase tracking-wider text-text-muted">Total Customers</p>
          <p className="mt-2 text-2xl font-bold text-text">{pagination.total}</p>
        </div>
        <div className="rounded-lg border border-border bg-surface p-4">
          <p className="text-xs font-medium uppercase tracking-wider text-text-muted">Active Customers</p>
          <p className="mt-2 text-2xl font-bold text-success">
            {customers.filter((c) => c.isActive).length}
          </p>
        </div>
        <div className="rounded-lg border border-border bg-surface p-4">
          <p className="text-xs font-medium uppercase tracking-wider text-text-muted">Page Orders</p>
          <p className="mt-2 text-2xl font-bold text-text">
            {customers.reduce((acc, c) => acc + c.totalOrders, 0)}
          </p>
        </div>
        <div className="rounded-lg border border-border bg-surface p-4">
          <p className="text-xs font-medium uppercase tracking-wider text-text-muted">Page Revenue</p>
          <p className="mt-2 text-2xl font-bold text-primary">
            {formatCurrency(customers.reduce((acc, c) => acc + c.totalSpending, 0))}
          </p>
        </div>
      </div>

      {/* Filters Bar */}
      <TableFilters>
        <div className="w-full sm:w-64">
          <Input
            aria-label="Search customers"
            placeholder="Search by name or mobile..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
          />
        </div>

        <div className="w-full sm:w-40">
          <Select
            aria-label="Filter by account status"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value as CustomerAccountStatusFilter);
              setPage(PAGINATION.DEFAULT_PAGE);
            }}
            options={[
              { value: 'ALL', label: 'All Statuses' },
              { value: 'ACTIVE', label: 'Active' },
              { value: 'DISABLED', label: 'Disabled' },
            ]}
          />
        </div>

        <div className="w-full sm:w-44">
          <Select
            aria-label="Sort customers by"
            value={sortBy}
            onChange={(e) => {
              setSortBy(e.target.value as CustomerSortBy);
              setPage(PAGINATION.DEFAULT_PAGE);
            }}
            options={[
              { value: 'createdAt', label: 'Date Registered' },
              { value: 'name', label: 'Customer Name' },
              { value: 'totalOrders', label: 'Total Orders' },
              { value: 'totalSpending', label: 'Total Spending' },
            ]}
          />
        </div>

        <div className="w-full sm:w-36">
          <Select
            aria-label="Sort direction"
            value={sortOrder}
            onChange={(e) => {
              setSortOrder(e.target.value as SortOrder);
              setPage(PAGINATION.DEFAULT_PAGE);
            }}
            options={[
              { value: 'desc', label: 'Descending' },
              { value: 'asc', label: 'Ascending' },
            ]}
          />
        </div>

        {hasFilters && (
          <Button variant="ghost" size="sm" onClick={resetFilters}>
            Clear Filters
          </Button>
        )}
      </TableFilters>

      {/* Data Table */}
      <div className="rounded-lg border border-border bg-surface p-4">
        <DataTable
          columns={columns}
          data={customers}
          getRowId={(customer: CustomerListItem) => customer.id}
          isLoading={isLoading}
          error={error}
          onRetry={refetch}
          emptyTitle="No customers found"
          emptyDescription={
            hasFilters
              ? 'Try modifying your search or filter criteria.'
              : 'Registered customer profiles and statistics will appear here.'
          }
        />

        {!isLoading && !error && customers.length > 0 && (
          <div className="mt-4 border-t border-border pt-4">
            <TablePagination
              page={pagination.page}
              totalPages={pagination.totalPages}
              pageSize={pagination.limit}
              onPageChange={(nextPage) => setPage(nextPage)}
              onPageSizeChange={(nextLimit) => {
                setLimit(nextLimit);
                setPage(PAGINATION.DEFAULT_PAGE);
              }}
            />
          </div>
        )}
      </div>

      {/* Status Toggle Confirmation Modal */}
      {targetCustomer && (
        <ConfirmDialog
          open={Boolean(targetCustomer)}
          onClose={() => setTargetCustomer(null)}
          onConfirm={handleConfirmStatusToggle}
          title={targetCustomer.isActive ? 'Deactivate Customer Account' : 'Activate Customer Account'}
          description={
            targetCustomer.isActive
              ? `Are you sure you want to deactivate ${targetCustomer.name}'s account? The customer will no longer be able to log in or place orders.`
              : `Are you sure you want to activate ${targetCustomer.name}'s account? The customer will regain full store and order access.`
          }
          confirmLabel={targetCustomer.isActive ? 'Deactivate Account' : 'Activate Account'}
          variant={targetCustomer.isActive ? 'danger' : 'primary'}
          isConfirming={isUpdating}
        />
      )}

      {mutationError && (
        <div className="rounded-md bg-danger-soft p-3 text-sm text-danger">
          {mutationError}
        </div>
      )}
    </div>
  );
}
