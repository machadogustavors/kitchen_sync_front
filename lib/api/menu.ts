import apiClient from './client';
import { MenuItem, CreateMenuItemData, UpdateMenuItemData } from '@/src/types/menu';

export const menuApi = {
  list: async (restaurantId: string) => {
    const response = await apiClient.get<MenuItem[]>(`/api/restaurants/${restaurantId}/menu-items`);
    return response.data;
  },

  getById: async (restaurantId: string, id: string) => {
    const response = await apiClient.get<MenuItem>(`/api/restaurants/${restaurantId}/menu-items/${id}`);
    return response.data;
  },

  create: async (restaurantId: string, data: CreateMenuItemData) => {
    const response = await apiClient.post<MenuItem>(
      `/api/restaurants/${restaurantId}/menu-items`,
      data
    );
    return response.data;
  },

  update: async (restaurantId: string, id: string, data: UpdateMenuItemData) => {
    const response = await apiClient.patch<MenuItem>(
      `/api/restaurants/${restaurantId}/menu-items/${id}`,
      data
    );
    return response.data;
  },

  delete: async (restaurantId: string, id: string) => {
    await apiClient.delete(`/api/restaurants/${restaurantId}/menu-items/${id}`);
  },
};
