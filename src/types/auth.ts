export interface RegisterData {
  email: string;
  password: string;
  restaurantId?: string | null;
  roles: string[];
}

export interface UserResponse {
  id: string;
  email: string;
  restaurantId: string | null;
  roles: string[];
  status: string;
  createdAt: string;
  updatedAt: string;
}

export enum UserRole {
  SUPER_ADMIN = 'SUPER_ADMIN',
  RESTAURANT_ADMIN = 'RESTAURANT_ADMIN',
  KITCHEN_STAFF = 'KITCHEN_STAFF',
  ANALYST = 'ANALYST',
}
