import apiClient from './client';
import { RegisterData, UserResponse } from '@/src/types/auth';

export const authApi = {
  register: async (data: RegisterData) => {
    const response = await apiClient.post<UserResponse>('/api/auth/register', data);
    return response.data;
  },

  getUserById: async (id: string) => {
    const response = await apiClient.get<UserResponse>(`/api/auth/user/${id}`);
    return response.data;
  },

  getUserByEmail: async (email: string) => {
    const response = await apiClient.get<UserResponse>(`/api/auth/user/email/${email}`);
    return response.data;
  },

  changePassword: async (userId: string, newPassword: string) => {
    await apiClient.post('/api/auth/change-password', { userId, newPassword });
  },
};
