'use client';

import { useState } from 'react';
import { customerService } from '@/services/api';
import { ApiError } from '@/types/api';

export function useCustomerMutations(onSuccess?: () => void) {
  const [isUpdating, setIsUpdating] = useState(false);
  const [mutationError, setMutationError] = useState<string | null>(null);

  const updateStatus = async (customerId: string, isActive: boolean) => {
    setIsUpdating(true);
    setMutationError(null);
    try {
      const response = await customerService.updateStatus(customerId, { isActive });
      if (!response.success) {
        throw new ApiError(400, response.message || 'Failed to update customer status');
      }
      onSuccess?.();
      return response.data;
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : 'Failed to update customer status';
      setMutationError(msg);
      throw err;
    } finally {
      setIsUpdating(false);
    }
  };

  return {
    isUpdating,
    mutationError,
    setMutationError,
    updateStatus,
  };
}

