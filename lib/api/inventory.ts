import apiClient from './client';
import { InventoryItem, RegisterInventoryData } from '@/src/types/inventory';

export const inventoryApi = {
  list: async (restaurantId: string) => {
    const response = await apiClient.get<InventoryItem[]>(
      `/api/restaurants/${restaurantId}/inventory`
    );
    return response.data;
  },

  getById: async (restaurantId: string, id: string) => {
    const response = await apiClient.get<InventoryItem>(
      `/api/restaurants/${restaurantId}/inventory/${id}`
    );
    return response.data;
  },

  register: async (restaurantId: string, data: RegisterInventoryData) => {
    const response = await apiClient.post<InventoryItem>(
      `/api/restaurants/${restaurantId}/inventory`,
      data
    );
    return response.data;
  },

  increase: async (restaurantId: string, id: string, amount: number) => {
    const response = await apiClient.post<InventoryItem>(
      `/api/restaurants/${restaurantId}/inventory/${id}/increase`,
      { amount }
    );
    return response.data;
  },

  decrease: async (restaurantId: string, id: string, amount: number) => {
    const response = await apiClient.post<InventoryItem>(
      `/api/restaurants/${restaurantId}/inventory/${id}/decrease`,
      { amount }
    );
    return response.data;
  },
};
