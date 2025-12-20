export interface InventoryItem {
  id: string;
  restaurantId: string;
  name: string;
  quantity: number;
  unit: string;
  minThreshold: number;
  fifoEnabled: boolean;
  batchCode?: string;
  expiresAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface RegisterInventoryData {
  name: string;
  quantity: number;
  unit: string;
  minThreshold?: number;
  fifoEnabled?: boolean;
  batchCode?: string;
  expiresAt?: string;
}

export interface AdjustInventoryData {
  amount: number;
}
