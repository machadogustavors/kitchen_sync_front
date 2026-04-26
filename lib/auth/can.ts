import { useSession } from 'next-auth/react';

export function usePermissions() {
  const { data: session } = useSession();
  
  const hasRole = (role: string) => {
    return session?.user?.roles?.includes(role) ?? false;
  };

  const isSuperAdmin = () => hasRole('SUPER_ADMIN');
  const isRestaurantAdmin = () => hasRole('RESTAURANT_ADMIN');
  const isKitchenStaff = () => hasRole('KITCHEN_STAFF');
  const isAnalyst = () => hasRole('ANALYST');

  const canManageRestaurants = () => isSuperAdmin() || isRestaurantAdmin();
  const canManageMenu = () => isRestaurantAdmin();
  const canManageOrders = () => isRestaurantAdmin() || isKitchenStaff();
  const canViewAnalytics = () => isRestaurantAdmin() || isAnalyst();
  const canManageInventory = () => isRestaurantAdmin() || isKitchenStaff();
  const canManageCustomers = () => isRestaurantAdmin();
  const canManageUsers = () => isSuperAdmin() || isRestaurantAdmin();

  return {
    hasRole,
    isSuperAdmin,
    isRestaurantAdmin,
    isKitchenStaff,
    isAnalyst,
    canManageRestaurants,
    canManageMenu,
    canManageOrders,
    canViewAnalytics,
    canManageInventory,
    canManageCustomers,
    canManageUsers,
  };
}
