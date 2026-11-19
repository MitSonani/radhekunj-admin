import { apiClient } from './apiClient';
import type {
  CustomerDetailResponse,
  CustomerListResponse,
  CustomerStatusUpdateResponse,
  ListCustomersParams,
  UpdateCustomerStatusPayload,
} from '@/types/customers';

export const customerService = {
  list: (params: ListCustomersParams = {}) =>
    apiClient.get<CustomerListResponse>('/admin/customers', {
      params: {
        page: params.page,
        limit: params.limit,
        search: params.search,
        status: params.status,
        sortBy: params.sortBy,
        sortOrder: params.sortOrder,
      },
    }),

  getById: (id: string) =>
    apiClient.get<CustomerDetailResponse>(`/admin/customers/${id}`),

  updateStatus: (id: string, payload: UpdateCustomerStatusPayload) =>
    apiClient.patch<CustomerStatusUpdateResponse>(`/admin/customers/${id}/status`, payload),
};

