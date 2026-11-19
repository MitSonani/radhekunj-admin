'use client';

import { useCallback, useEffect, useState } from 'react';
import { customerService } from '@/services/api';
import type { CustomerDetail } from '@/types/customers';
import { ApiError } from '@/types/api';

export function useCustomer(customerId: string) {
  const [customer, setCustomer] = useState<CustomerDetail | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchCustomer = useCallback(async () => {
    if (!customerId) return;
    setIsLoading(true);
    setError(null);
    try {
      const response = await customerService.getById(customerId);
      if (!response.success || !response.data) {
        throw new ApiError(404, response.message || 'Customer not found');
      }
      setCustomer(response.data);
    } catch (err) {
      setCustomer(null);
      setError(err instanceof ApiError ? err.message : 'Unable to load customer');
    } finally {
      setIsLoading(false);
    }
  }, [customerId]);

  useEffect(() => {
    let cancelled = false;

    void (async () => {
      if (!customerId) return;
      try {
        const response = await customerService.getById(customerId);
        if (cancelled) return;
        if (!response.success || !response.data) {
          throw new ApiError(404, response.message || 'Customer not found');
        }
        setCustomer(response.data);
        setError(null);
      } catch (err) {
        if (cancelled) return;
        setCustomer(null);
        setError(err instanceof ApiError ? err.message : 'Unable to load customer');
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [customerId]);

  return { customer, error, isLoading, refetch: fetchCustomer, setCustomer };
}

