export interface AnalyticsReport {
  id: string;
  restaurantId: string;
  start: string;
  end: string;
  totalOrders: number;
  totalRevenue: number;
  averageOrderValue: number;
  topProducts: Array<{
    productId: string;
    productName: string;
    quantity: number;
    revenue: number;
  }>;
  ordersByType: Record<string, number>;
  dailyRevenue: Array<{
    date: string;
    revenue: number;
    orders: number;
  }>;
  createdAt: string;
}

export interface GenerateReportData {
  start: string;
  end: string;
}
