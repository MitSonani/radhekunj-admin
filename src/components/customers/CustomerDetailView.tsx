'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Badge } from '@/components/common/Badge';
import { Button } from '@/components/common/Button';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { ErrorState } from '@/components/common/ErrorState';
import { PageLoader } from '@/components/common/PageLoader';
import { Breadcrumb } from '@/components/layout/Breadcrumb';
import { APP_ROUTES } from '@/constants';
import { useCustomer } from '@/hooks/useCustomer';
import { useCustomerMutations } from '@/hooks/useCustomerMutations';
import {
  formatCurrency,
  formatDate,
  formatDateTime,
  getCustomerStatusLabel,
  getCustomerStatusVariant,
  getOrderStatusLabel,
  getOrderStatusVariant,
  getPaymentStatusVariant,
} from './customerUtils';

interface CustomerDetailViewProps {
  customerId: string;
}

export function CustomerDetailView({ customerId }: CustomerDetailViewProps) {
  const router = useRouter();
  const { customer, error, isLoading, refetch, setCustomer } = useCustomer(customerId);

  const [confirmStatusModalOpen, setConfirmStatusModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'orders' | 'addresses'>('orders');

  const { isUpdating, mutationError, setMutationError, updateStatus } = useCustomerMutations(() => {
    setConfirmStatusModalOpen(false);
    if (customer) {
      setCustomer({ ...customer, isActive: !customer.isActive });
    }
    void refetch();
  });

  if (isLoading) {
    return <PageLoader />;
  }

  if (error || !customer) {
    return (
      <div className="flex flex-col gap-6">
        <Breadcrumb
          items={[
            { label: 'Dashboard', href: APP_ROUTES.DASHBOARD },
            { label: 'Customers', href: APP_ROUTES.CUSTOMERS },
            { label: 'Customer Details' },
          ]}
        />
        <ErrorState
          title="Customer Not Found"
          message={error || 'The requested customer profile could not be loaded.'}
          onRetry={refetch}
        />
      </div>
    );
  }

  const handleToggleStatus = async () => {
    try {
      await updateStatus(customer.id, !customer.isActive);
    } catch {
      // Handled in hook
    }
  };

  const initials = customer.name
    .split(' ')
    .map((n) => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase() || 'C';

  return (
    <div className="flex flex-col gap-6">
      {/* Breadcrumb */}
      <Breadcrumb
        items={[
          { label: 'Dashboard', href: APP_ROUTES.DASHBOARD },
          { label: 'Customers', href: APP_ROUTES.CUSTOMERS },
          { label: customer.name },
        ]}
      />

      {/* Header Profile Card */}
      <div className="rounded-xl border border-border bg-surface p-6 shadow-2xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-primary-soft text-xl font-bold text-primary">
              {initials}
            </div>
            <div>
              <div className="flex items-center gap-3 flex-wrap">
                <h1 className="text-2xl font-bold text-text">{customer.name}</h1>
                <Badge variant={getCustomerStatusVariant(customer.isActive)}>
                  {getCustomerStatusLabel(customer.isActive)}
                </Badge>
              </div>
              <p className="mt-1 text-sm text-text-secondary">
                {customer.countryCode ? `${customer.countryCode} ` : ''}
                {customer.mobileNumber}
              </p>
              <p className="mt-0.5 text-xs text-text-muted">
                Customer since {formatDate(customer.createdAt)}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              onClick={() => router.push(`${APP_ROUTES.ORDERS}?search=${encodeURIComponent(customer.mobileNumber)}`)}
            >
              Search Orders
            </Button>
            <Button
              variant={customer.isActive ? 'danger' : 'primary'}
              onClick={() => {
                setMutationError(null);
                setConfirmStatusModalOpen(true);
              }}
            >
              {customer.isActive ? 'Deactivate Account' : 'Activate Account'}
            </Button>
          </div>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl border border-border bg-surface p-5 shadow-2xs">
          <p className="text-xs font-medium uppercase tracking-wider text-text-muted">Total Spending</p>
          <p className="mt-2 text-2xl font-bold text-primary">{formatCurrency(customer.totalSpending)}</p>
          <p className="mt-1 text-xs text-text-muted">Across non-cancelled orders</p>
        </div>

        <div className="rounded-xl border border-border bg-surface p-5 shadow-2xs">
          <p className="text-xs font-medium uppercase tracking-wider text-text-muted">Total Orders</p>
          <p className="mt-2 text-2xl font-bold text-text">{customer.totalOrders}</p>
          <p className="mt-1 text-xs text-text-muted">Lifetime orders placed</p>
        </div>

        <div className="rounded-xl border border-border bg-surface p-5 shadow-2xs">
          <p className="text-xs font-medium uppercase tracking-wider text-text-muted">Saved Addresses</p>
          <p className="mt-2 text-2xl font-bold text-text">{customer.addresses.length}</p>
          <p className="mt-1 text-xs text-text-muted">Delivery locations on file</p>
        </div>

        <div className="rounded-xl border border-border bg-surface p-5 shadow-2xs">
          <p className="text-xs font-medium uppercase tracking-wider text-text-muted">Account Status</p>
          <div className="mt-2">
            <Badge variant={getCustomerStatusVariant(customer.isActive)}>
              {getCustomerStatusLabel(customer.isActive)}
            </Badge>
          </div>
          <p className="mt-1 text-xs text-text-muted">
            {customer.isActive ? 'Customer can login & shop' : 'Account access is restricted'}
          </p>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="flex border-b border-border gap-4">
        <button
          type="button"
          onClick={() => setActiveTab('orders')}
          className={`pb-3 text-sm font-medium transition-colors border-b-2 -mb-px ${
            activeTab === 'orders'
              ? 'border-primary text-primary'
              : 'border-transparent text-text-secondary hover:text-text'
          }`}
        >
          Order History ({customer.orders.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('addresses')}
          className={`pb-3 text-sm font-medium transition-colors border-b-2 -mb-px ${
            activeTab === 'addresses'
              ? 'border-primary text-primary'
              : 'border-transparent text-text-secondary hover:text-text'
          }`}
        >
          Saved Addresses ({customer.addresses.length})
        </button>
      </div>

      {/* Tab Contents: Order History */}
      {activeTab === 'orders' && (
        <div className="rounded-xl border border-border bg-surface shadow-2xs overflow-hidden">
          {customer.orders.length === 0 ? (
            <div className="p-8 text-center">
              <p className="text-base font-medium text-text">No orders yet</p>
              <p className="mt-1 text-sm text-text-muted">This customer has not placed any orders yet.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-border bg-surface-muted text-xs font-semibold uppercase tracking-wider text-text-secondary">
                  <tr>
                    <th scope="col" className="px-5 py-3">Order #</th>
                    <th scope="col" className="px-5 py-3">Date</th>
                    <th scope="col" className="px-5 py-3">Items</th>
                    <th scope="col" className="px-5 py-3">Total</th>
                    <th scope="col" className="px-5 py-3">Payment</th>
                    <th scope="col" className="px-5 py-3">Status</th>
                    <th scope="col" className="px-5 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {customer.orders.map((order) => (
                    <tr key={order.id} className="hover:bg-surface-hover transition-colors">
                      <td className="px-5 py-4 font-medium text-text">
                        <Link
                          href={APP_ROUTES.orderDetail(order.id)}
                          className="text-primary hover:underline font-mono text-xs"
                        >
                          {order.orderNumber}
                        </Link>
                      </td>
                      <td className="px-5 py-4 text-xs text-text-secondary whitespace-nowrap">
                        {formatDateTime(order.createdAt)}
                      </td>
                      <td className="px-5 py-4 text-xs text-text">
                        {order.itemCount} {order.itemCount === 1 ? 'item' : 'items'}
                      </td>
                      <td className="px-5 py-4 font-medium text-text text-sm">
                        {formatCurrency(order.totalAmount)}
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex flex-col gap-1">
                          <span className="text-xs text-text-muted font-medium">
                            {order.paymentMethod || '—'}
                          </span>
                          {order.paymentStatus && (
                            <Badge variant={getPaymentStatusVariant(order.paymentStatus)} className="w-fit text-[10px]">
                              {order.paymentStatus}
                            </Badge>
                          )}
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <Badge variant={getOrderStatusVariant(order.status)}>
                          {getOrderStatusLabel(order.status)}
                        </Badge>
                      </td>
                      <td className="px-5 py-4 text-right">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => router.push(APP_ROUTES.orderDetail(order.id))}
                        >
                          View Order
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Tab Contents: Saved Addresses */}
      {activeTab === 'addresses' && (
        <div>
          {customer.addresses.length === 0 ? (
            <div className="rounded-xl border border-border bg-surface p-8 text-center shadow-2xs">
              <p className="text-base font-medium text-text">No saved addresses</p>
              <p className="mt-1 text-sm text-text-muted">This customer has not saved any shipping addresses yet.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {customer.addresses.map((address) => (
                <div
                  key={address.id}
                  className="rounded-xl border border-border bg-surface p-5 shadow-2xs flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="text-xs font-semibold uppercase tracking-wider text-text-muted">
                        {address.label || 'Address'}
                      </span>
                      {address.isDefault && (
                        <Badge variant="default" className="text-[10px]">
                          Default
                        </Badge>
                      )}
                    </div>
                    <p className="font-semibold text-text text-sm">{address.fullName}</p>
                    <p className="mt-1 text-sm text-text-secondary leading-relaxed">
                      {address.addressLine1}
                      {address.addressLine2 ? `, ${address.addressLine2}` : ''}
                      <br />
                      {address.city}, {address.state} - {address.postalCode}
                      <br />
                      {address.country}
                    </p>
                  </div>
                  <div className="mt-4 pt-3 border-t border-border text-xs text-text-muted">
                    Phone: {address.countryCode} {address.mobileNumber}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Status Toggle Confirmation Modal */}
      <ConfirmDialog
        open={confirmStatusModalOpen}
        onClose={() => setConfirmStatusModalOpen(false)}
        onConfirm={handleToggleStatus}
        title={customer.isActive ? 'Deactivate Customer Account' : 'Activate Customer Account'}
        description={
          customer.isActive
            ? `Are you sure you want to deactivate ${customer.name}'s account? The customer will no longer be able to log in or place orders.`
            : `Are you sure you want to activate ${customer.name}'s account? The customer will regain full store and order access.`
        }
        confirmLabel={customer.isActive ? 'Deactivate Account' : 'Activate Account'}
        variant={customer.isActive ? 'danger' : 'primary'}
        isConfirming={isUpdating}
      />

      {mutationError && (
        <div className="rounded-md bg-danger-soft p-3 text-sm text-danger">
          {mutationError}
        </div>
      )}
    </div>
  );
}
