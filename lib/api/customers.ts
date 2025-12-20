import apiClient from './client';
import { Customer, CreateCustomerData, UpdateCustomerData } from '@/src/types/customer';

export const customersApi = {
  list: async (restaurantId: string) => {
    const response = await apiClient.get<Customer[]>(
      `/api/restaurants/${restaurantId}/customers`
    );
    return response.data;
  },

  getById: async (restaurantId: string, id: string) => {
    const response = await apiClient.get<Customer>(
      `/api/restaurants/${restaurantId}/customers/${id}`
    );
    return response.data;
  },

  create: async (restaurantId: string, data: CreateCustomerData) => {
    const response = await apiClient.post<Customer>(
      `/api/restaurants/${restaurantId}/customers`,
      data
    );
    return response.data;
  },

  update: async (restaurantId: string, id: string, data: UpdateCustomerData) => {
    const response = await apiClient.patch<Customer>(
      `/api/restaurants/${restaurantId}/customers/${id}`,
      data
    );
    return response.data;
  },
};
