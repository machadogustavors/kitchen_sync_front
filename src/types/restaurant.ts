export interface Restaurant {
  id: string;
  name: string;
  description: string;
  address: string;
  phone: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateRestaurantData {
  name: string;
  description: string;
  address: string;
  phone: string;
}

export interface UpdateRestaurantData extends Partial<CreateRestaurantData> {
  isActive?: boolean;
}
