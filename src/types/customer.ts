export interface Customer {
  id: string;
  restaurantId: string;
  name: string;
  email?: string;
  phone?: string;
  birthDate?: string;
  loyaltyPoints: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateCustomerData {
  name: string;
  email?: string;
  phone?: string;
  birthDate?: string;
}

export interface UpdateCustomerData extends Partial<CreateCustomerData> {
  loyaltyPoints?: number;
}
