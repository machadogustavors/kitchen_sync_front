import apiClient from './client';
import { AnalyticsReport, GenerateReportData } from '@/src/types/analytics';

export const analyticsApi = {
  generateReport: async (restaurantId: string, data: GenerateReportData) => {
    const response = await apiClient.post<AnalyticsReport>(
      `/api/restaurants/${restaurantId}/analytics/report`,
      data
    );
    return response.data;
  },

  getReport: async (restaurantId: string, reportId: string) => {
    const response = await apiClient.get<AnalyticsReport>(
      `/api/restaurants/${restaurantId}/analytics/report/${reportId}`
    );
    return response.data;
  },
};
