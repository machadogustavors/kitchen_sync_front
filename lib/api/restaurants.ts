import apiClient from './client';
import { Restaurant, CreateRestaurantData, UpdateRestaurantData } from '@/src/types/restaurant';

export const restaurantsApi = {
  list: async () => {
    const response = await apiClient.get<Restaurant[]>('/api/restaurants');
    return response.data;
  },

  getById: async (id: string) => {
    const response = await apiClient.get<Restaurant>(`/api/restaurants/${id}`);
    return response.data;
  },

  create: async (data: CreateRestaurantData) => {
    const response = await apiClient.post<Restaurant>('/api/restaurants', data);
    return response.data;
  },

  update: async (id: string, data: UpdateRestaurantData) => {
    const response = await apiClient.patch<Restaurant>(`/api/restaurants/${id}`, data);
    return response.data;
  },
};
