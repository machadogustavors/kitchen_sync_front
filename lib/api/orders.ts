import apiClient from './client';
import { Order, CreateOrderData, OrderStatus } from '@/src/types/order';

export const ordersApi = {
  list: async (restaurantId: string) => {
    const response = await apiClient.get<Order[]>(`/api/restaurants/${restaurantId}/orders`);
    return response.data;
  },

  listOpen: async (restaurantId: string) => {
    const response = await apiClient.get<Order[]>(`/api/restaurants/${restaurantId}/orders/open`);
    return response.data;
  },

  getById: async (restaurantId: string, id: string) => {
    const response = await apiClient.get<Order>(`/api/restaurants/${restaurantId}/orders/${id}`);
    return response.data;
  },

  create: async (restaurantId: string, data: CreateOrderData) => {
    const response = await apiClient.post<Order>(`/api/restaurants/${restaurantId}/orders`, data);
    return response.data;
  },

  updateStatus: async (restaurantId: string, id: string, status: OrderStatus) => {
    const response = await apiClient.patch<Order>(
      `/api/restaurants/${restaurantId}/orders/${id}/status`,
      { status }
    );
    return response.data;
  },
};
