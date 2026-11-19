'use client';

import { useCallback, useEffect, useState } from 'react';
import { PAGINATION } from '@/constants';
import { customerService } from '@/services/api';
import type { CustomerListItem, ListCustomersParams } from '@/types/customers';
import { ApiError, type PaginationMeta } from '@/types/api';

const EMPTY_PAGINATION: PaginationMeta = {
  page: PAGINATION.DEFAULT_PAGE,
  limit: PAGINATION.DEFAULT_LIMIT,
  total: 0,
  totalPages: 0,
};

function fallbackPagination(page?: number, limit?: number): PaginationMeta {
  return {
    ...EMPTY_PAGINATION,
    page: page ?? PAGINATION.DEFAULT_PAGE,
    limit: limit ?? PAGINATION.DEFAULT_LIMIT,
  };
}

export function useCustomers({
  page,
  limit,
  search,
  status,
  sortBy,
  sortOrder,
}: ListCustomersParams) {
  const [customers, setCustomers] = useState<CustomerListItem[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta>(EMPTY_PAGINATION);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchCustomers = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await customerService.list({
        page,
        limit,
        search,
        status,
        sortBy,
        sortOrder,
      });

      if (!response.success) {
        throw new ApiError(400, response.message || 'Unable to load customers');
      }

      setCustomers(response.data ?? []);
      setPagination(response.pagination ?? fallbackPagination(page, limit));
      setError(null);
    } catch (err) {
      setCustomers([]);
      setPagination(fallbackPagination(page, limit));
      setError(err instanceof ApiError ? err.message : 'Unable to load customers');
    } finally {
      setIsLoading(false);
    }
  }, [page, limit, search, status, sortBy, sortOrder]);

  useEffect(() => {
    let cancelled = false;

    void (async () => {
      try {
        const response = await customerService.list({
          page,
          limit,
          search,
          status,
          sortBy,
          sortOrder,
        });
        if (cancelled) return;

        if (!response.success) {
          throw new ApiError(400, response.message || 'Unable to load customers');
        }

        setCustomers(response.data ?? []);
        setPagination(response.pagination ?? fallbackPagination(page, limit));
        setError(null);
      } catch (err) {
        if (cancelled) return;
        setCustomers([]);
        setPagination(fallbackPagination(page, limit));
        setError(err instanceof ApiError ? err.message : 'Unable to load customers');
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [page, limit, search, status, sortBy, sortOrder]);

  return {
    customers,
    pagination,
    error,
    isLoading,
    refetch: fetchCustomers,
  };
}

