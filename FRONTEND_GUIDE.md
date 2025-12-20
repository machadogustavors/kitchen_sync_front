# 🍴 Kitchen Sync - Guia Completo do Frontend

Este guia contém todas as instruções necessárias para desenvolver o frontend Next.js integrado com o backend Kitchen Sync.

---

## 📋 Índice

1. [Requisitos do Projeto](#-requisitos-do-projeto)
2. [Arquitetura Recomendada](#-arquitetura-recomendada)
3. [Setup Inicial](#-setup-inicial)
4. [Configuração do NextAuth](#-configuração-do-nextauth)
5. [API Client](#-api-client)
6. [Estrutura de Pastas](#-estrutura-de-pastas)
7. [Endpoints da API](#-endpoints-da-api)
8. [Roles e Permissões](#-roles-e-permissões)
9. [Exemplos de Componentes](#-exemplos-de-componentes)
10. [Variáveis de Ambiente](#-variáveis-de-ambiente)

---

## 🎯 Requisitos do Projeto

### Tecnologias Obrigatórias

- **Next.js 14+** (App Router)
- **NextAuth.js v4+** (Autenticação)
- **TypeScript** (Tipagem forte)
- **React 18+**

### Tecnologias Recomendadas

- **TailwindCSS** ou **Shadcn/UI** (Estilização)
- **React Hook Form** + **Zod** (Formulários e validação)
- **Tanstack Query (React Query)** (Gerenciamento de estado servidor)
- **Axios** ou **Fetch API** (Requisições HTTP)
- **date-fns** ou **dayjs** (Manipulação de datas)
- **react-hot-toast** ou **sonner** (Notificações)
- **Recharts** ou **Chart.js** (Gráficos de analytics)

### Node.js

- Node.js 18+ ou 20+

---

## 🏗️ Arquitetura Recomendada

```
frontend/
├── app/                          # App Router do Next.js
│   ├── (auth)/                   # Grupo de rotas de autenticação
│   │   ├── login/
│   │   └── register/
│   ├── (dashboard)/              # Grupo de rotas autenticadas
│   │   ├── layout.tsx            # Layout com sidebar/navbar
│   │   ├── page.tsx              # Dashboard principal
│   │   ├── restaurants/          # Gestão de restaurantes
│   │   ├── menu/                 # Gestão de cardápio
│   │   ├── orders/               # Gestão de pedidos
│   │   ├── customers/            # Gestão de clientes
│   │   ├── inventory/            # Controle de estoque
│   │   ├── analytics/            # Relatórios e analytics
│   │   └── settings/             # Configurações
│   ├── api/
│   │   └── auth/
│   │       └── [...nextauth]/
│   │           └── route.ts      # Configuração NextAuth
│   ├── layout.tsx                # Layout raiz
│   └── providers.tsx             # Providers (Session, Query, etc)
│
├── components/                   # Componentes reutilizáveis
│   ├── ui/                       # Componentes UI base
│   ├── forms/                    # Formulários
│   ├── layouts/                  # Layouts (Sidebar, Navbar, etc)
│   └── features/                 # Componentes por feature
│
├── lib/                          # Utilitários e configurações
│   ├── api/                      # Cliente API
│   │   ├── client.ts             # Axios/Fetch configurado
│   │   ├── auth.ts               # Endpoints de auth
│   │   ├── restaurants.ts        # Endpoints de restaurantes
│   │   ├── orders.ts             # Endpoints de pedidos
│   │   ├── menu.ts               # Endpoints de menu
│   │   ├── customers.ts          # Endpoints de clientes
│   │   ├── inventory.ts          # Endpoints de estoque
│   │   └── analytics.ts          # Endpoints de analytics
│   ├── auth/                     # Configuração NextAuth
│   ├── hooks/                    # Custom hooks
│   └── utils/                    # Funções utilitárias
│
├── types/                        # Tipos TypeScript
│   ├── auth.ts
│   ├── restaurant.ts
│   ├── order.ts
│   ├── menu.ts
│   ├── customer.ts
│   ├── inventory.ts
│   └── analytics.ts
│
└── middleware.ts                 # Middleware de autenticação
```

---

## 🚀 Setup Inicial

### 1. Criar projeto Next.js

```bash
npx create-next-app@latest kitchen-sync-frontend
```

Opções recomendadas:
- ✅ TypeScript
- ✅ ESLint
- ✅ Tailwind CSS
- ✅ App Router
- ✅ Turbopack (opcional)
- ❌ src/ directory (usar app/ diretamente)

### 2. Instalar dependências

```bash
cd kitchen-sync-frontend

# Autenticação
npm install next-auth

# HTTP Client e State Management
npm install axios @tanstack/react-query

# Formulários e Validação
npm install react-hook-form @hookform/resolvers zod

# UI Components (escolha um)
npm install @radix-ui/react-dialog @radix-ui/react-dropdown-menu @radix-ui/react-select
# ou
npx shadcn-ui@latest init

# Utilitários
npm install date-fns clsx tailwind-merge

# Notificações
npm install sonner

# Gráficos (para analytics)
npm install recharts

# Tipos
npm install -D @types/node
```

---

## 🔐 Configuração do NextAuth

### 1. Criar arquivo de configuração NextAuth

**`app/api/auth/[...nextauth]/route.ts`**

```typescript
import NextAuth, { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null;
        }

        try {
          const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/auth/credentials`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              email: credentials.email,
              password: credentials.password,
            }),
          });

          const user = await res.json();

          if (!user || !user.id) {
            return null;
          }

          return {
            id: user.id,
            email: user.email,
            restaurantId: user.restaurantId,
            roles: user.roles,
          };
        } catch (error) {
          console.error('Auth error:', error);
          return null;
        }
      }
    })
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.restaurantId = user.restaurantId;
        token.roles = user.roles;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.restaurantId = token.restaurantId as string | null;
        session.user.roles = token.roles as string[];
      }
      return session;
    }
  },
  pages: {
    signIn: '/login',
    error: '/login',
  },
  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60, // 30 dias
  },
  secret: process.env.NEXTAUTH_SECRET,
};

const handler = NextAuth(authOptions);
export { handler as GET, handler as POST };
```

### 2. Criar tipos NextAuth

**`types/next-auth.d.ts`**

```typescript
import { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      restaurantId: string | null;
      roles: string[];
    } & DefaultSession["user"]
  }

  interface User {
    id: string;
    restaurantId: string | null;
    roles: string[];
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string;
    restaurantId: string | null;
    roles: string[];
  }
}
```

### 3. Criar Provider

**`app/providers.tsx`**

```typescript
'use client';

import { SessionProvider } from "next-auth/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState } from "react";

export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(() => new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 60 * 1000, // 1 minuto
        refetchOnWindowFocus: false,
      },
    },
  }));

  return (
    <SessionProvider>
      <QueryClientProvider client={queryClient}>
        {children}
      </QueryClientProvider>
    </SessionProvider>
  );
}
```

### 4. Adicionar Provider ao Layout

**`app/layout.tsx`**

```typescript
import { Providers } from './providers';
import './globals.css';

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
```

### 5. Criar Middleware de Autenticação

**`middleware.ts`**

```typescript
export { default } from "next-auth/middleware";

export const config = {
  matcher: [
    '/dashboard/:path*',
    '/restaurants/:path*',
    '/menu/:path*',
    '/orders/:path*',
    '/customers/:path*',
    '/inventory/:path*',
    '/analytics/:path*',
  ],
};
```

---

## 🌐 API Client

### Configuração do Cliente HTTP

**`lib/api/client.ts`**

```typescript
import axios from 'axios';
import { getSession } from 'next-auth/react';

const apiClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor para adicionar token (se usar JWT direto em vez de NextAuth)
apiClient.interceptors.request.use(async (config) => {
  const session = await getSession();
  if (session?.user?.id) {
    // NextAuth gerencia a sessão, não precisa adicionar token
    // Mas você pode adicionar headers customizados se necessário
    config.headers['X-User-Id'] = session.user.id;
  }
  return config;
});

// Interceptor de resposta para tratar erros
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Redirecionar para login ou refresh token
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default apiClient;
```

### API Endpoints - Autenticação

**`lib/api/auth.ts`**

```typescript
import apiClient from './client';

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

export const authApi = {
  register: async (data: RegisterData) => {
    const response = await apiClient.post<UserResponse>('/api/auth/register', data);
    return response.data;
  },

  getUserById: async (id: string) => {
    const response = await apiClient.get<UserResponse>(`/api/auth/user/${id}`);
    return response.data;
  },

  changePassword: async (userId: string, newPassword: string) => {
    await apiClient.post('/api/auth/change-password', { userId, newPassword });
  },
};
```

### API Endpoints - Restaurantes

**`lib/api/restaurants.ts`**

```typescript
import apiClient from './client';

export interface Restaurant {
  id: string;
  name: string;
  address: string;
  phone: string;
  email: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateRestaurantData {
  name: string;
  address: string;
  phone: string;
  email: string;
}

export interface UpdateRestaurantData extends Partial<CreateRestaurantData> {
  isActive?: boolean;
}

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
```

### API Endpoints - Pedidos

**`lib/api/orders.ts`**

```typescript
import apiClient from './client';

export enum OrderStatus {
  PENDING = 'PENDING',
  CONFIRMED = 'CONFIRMED',
  PREPARING = 'PREPARING',
  READY = 'READY',
  IN_DELIVERY = 'IN_DELIVERY',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
}

export enum OrderType {
  DINE_IN = 'DINE_IN',
  TAKEOUT = 'TAKEOUT',
  DELIVERY = 'DELIVERY',
}

export interface OrderItem {
  menuItemId: string;
  quantity: number;
  priceAtOrder: number;
  notes?: string;
}

export interface Order {
  id: string;
  restaurantId: string;
  customerId: string | null;
  orderType: OrderType;
  status: OrderStatus;
  items: OrderItem[];
  subtotal: number;
  serviceFee: number;
  deliveryFee: number;
  discount: number;
  total: number;
  deliveryAddress?: string;
  notes?: string;
  scheduledFor?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateOrderData {
  customerId?: string | null;
  orderType: OrderType;
  items: OrderItem[];
  serviceFee?: number;
  deliveryFee?: number;
  discount?: number;
  deliveryAddress?: string;
  notes?: string;
  scheduledFor?: string;
}

export const ordersApi = {
  list: async (restaurantId: string) => {
    const response = await apiClient.get<Order[]>(`/api/restaurants/${restaurantId}/orders`);
    return response.data;
  },

  listOpen: async (restaurantId: string) => {
    const response = await apiClient.get<Order[]>(`/api/restaurants/${restaurantId}/orders/open`);
    return response.data;
  },

  getById: async (id: string) => {
    const response = await apiClient.get<Order>(`/api/restaurants/:restaurantId/orders/${id}`);
    return response.data;
  },

  create: async (restaurantId: string, data: CreateOrderData) => {
    const response = await apiClient.post<Order>(`/api/restaurants/${restaurantId}/orders`, data);
    return response.data;
  },

  updateStatus: async (id: string, status: OrderStatus) => {
    const response = await apiClient.patch<Order>(
      `/api/restaurants/:restaurantId/orders/${id}/status`,
      { status }
    );
    return response.data;
  },
};
```

### API Endpoints - Menu

**`lib/api/menu.ts`**

```typescript
import apiClient from './client';

export interface MenuItem {
  id: string;
  restaurantId: string;
  name: string;
  description: string;
  price: number;
  category: string;
  imageUrl?: string;
  isAvailable: boolean;
  preparationTime?: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateMenuItemData {
  name: string;
  description: string;
  price: number;
  category: string;
  imageUrl?: string;
  isAvailable?: boolean;
  preparationTime?: number;
}

export interface UpdateMenuItemData extends Partial<CreateMenuItemData> {}

export const menuApi = {
  list: async (restaurantId: string) => {
    const response = await apiClient.get<MenuItem[]>(`/api/restaurants/${restaurantId}/menu-items`);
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
```

### API Endpoints - Clientes

**`lib/api/customers.ts`**

```typescript
import apiClient from './client';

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

export const customersApi = {
  list: async (restaurantId: string) => {
    const response = await apiClient.get<Customer[]>(
      `/api/restaurants/${restaurantId}/customers`
    );
    return response.data;
  },

  create: async (restaurantId: string, data: CreateCustomerData) => {
    const response = await apiClient.post<Customer>(
      `/api/restaurants/${restaurantId}/customers`,
      data
    );
    return response.data;
  },

  update: async (restaurantId: string, id: string, data: UpdateCustomerData) => {
    const response = await apiClient.patch<Customer>(
      `/api/restaurants/${restaurantId}/customers/${id}`,
      data
    );
    return response.data;
  },
};
```

### API Endpoints - Estoque

**`lib/api/inventory.ts`**

```typescript
import apiClient from './client';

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

export const inventoryApi = {
  list: async (restaurantId: string) => {
    const response = await apiClient.get<InventoryItem[]>(
      `/api/restaurants/${restaurantId}/inventory`
    );
    return response.data;
  },

  register: async (restaurantId: string, data: RegisterInventoryData) => {
    const response = await apiClient.post<InventoryItem>(
      `/api/restaurants/${restaurantId}/inventory`,
      data
    );
    return response.data;
  },

  increase: async (restaurantId: string, id: string, amount: number) => {
    const response = await apiClient.post<InventoryItem>(
      `/api/restaurants/${restaurantId}/inventory/${id}/increase`,
      { amount }
    );
    return response.data;
  },

  decrease: async (restaurantId: string, id: string, amount: number) => {
    const response = await apiClient.post<InventoryItem>(
      `/api/restaurants/${restaurantId}/inventory/${id}/decrease`,
      { amount }
    );
    return response.data;
  },
};
```

### API Endpoints - Analytics

**`lib/api/analytics.ts`**

```typescript
import apiClient from './client';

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

export const analyticsApi = {
  generateReport: async (restaurantId: string, data: GenerateReportData) => {
    const response = await apiClient.post<AnalyticsReport>(
      `/api/restaurants/${restaurantId}/analytics/report`,
      data
    );
    return response.data;
  },
};
```

---

## 📁 Estrutura de Pastas

```
app/
├── (auth)/
│   ├── layout.tsx                    # Layout clean sem sidebar
│   ├── login/
│   │   └── page.tsx                  # Página de login
│   └── register/
│       └── page.tsx                  # Página de registro
│
├── (dashboard)/
│   ├── layout.tsx                    # Layout com sidebar/navbar
│   ├── page.tsx                      # Dashboard principal
│   │
│   ├── restaurants/
│   │   ├── page.tsx                  # Lista de restaurantes
│   │   ├── [id]/
│   │   │   └── page.tsx              # Detalhes do restaurante
│   │   └── new/
│   │       └── page.tsx              # Criar restaurante
│   │
│   ├── menu/
│   │   ├── page.tsx                  # Lista do cardápio
│   │   ├── [id]/
│   │   │   └── page.tsx              # Editar item
│   │   └── new/
│   │       └── page.tsx              # Adicionar item
│   │
│   ├── orders/
│   │   ├── page.tsx                  # Lista de pedidos
│   │   ├── [id]/
│   │   │   └── page.tsx              # Detalhes do pedido
│   │   └── new/
│   │       └── page.tsx              # Criar pedido
│   │
│   ├── customers/
│   │   ├── page.tsx                  # Lista de clientes
│   │   └── new/
│   │       └── page.tsx              # Adicionar cliente
│   │
│   ├── inventory/
│   │   ├── page.tsx                  # Lista de estoque
│   │   └── new/
│   │       └── page.tsx              # Adicionar item
│   │
│   ├── analytics/
│   │   └── page.tsx                  # Relatórios
│   │
│   └── settings/
│       └── page.tsx                  # Configurações
│
└── api/
    └── auth/
        └── [...nextauth]/
            └── route.ts              # NextAuth config
```

---

## 🔌 Endpoints da API

### Base URL

```
http://localhost:3000/api
```

### Autenticação

| Método | Endpoint | Descrição |
|--------|----------|-----------|
| POST | `/auth/credentials` | Validar credenciais (NextAuth) |
| POST | `/auth/register` | Registrar novo usuário |
| POST | `/auth/login` | Login JWT (opcional) |
| GET | `/auth/user/:id` | Buscar usuário por ID |
| GET | `/auth/user/email/:email` | Buscar usuário por email |
| POST | `/auth/change-password` | Alterar senha |

### Restaurantes

| Método | Endpoint | Descrição |
|--------|----------|-----------|
| GET | `/restaurants` | Listar todos restaurantes |
| GET | `/restaurants/:id` | Buscar restaurante por ID |
| POST | `/restaurants` | Criar restaurante |
| PATCH | `/restaurants/:id` | Atualizar restaurante |

### Pedidos

| Método | Endpoint | Descrição |
|--------|----------|-----------|
| GET | `/restaurants/:restaurantId/orders` | Listar pedidos |
| GET | `/restaurants/:restaurantId/orders/open` | Listar pedidos abertos |
| GET | `/restaurants/:restaurantId/orders/:id` | Buscar pedido |
| POST | `/restaurants/:restaurantId/orders` | Criar pedido |
| PATCH | `/restaurants/:restaurantId/orders/:id/status` | Atualizar status |

### Menu

| Método | Endpoint | Descrição |
|--------|----------|-----------|
| GET | `/restaurants/:restaurantId/menu-items` | Listar itens |
| POST | `/restaurants/:restaurantId/menu-items` | Criar item |
| PATCH | `/restaurants/:restaurantId/menu-items/:id` | Atualizar item |
| DELETE | `/restaurants/:restaurantId/menu-items/:id` | Deletar item |

### Clientes

| Método | Endpoint | Descrição |
|--------|----------|-----------|
| GET | `/restaurants/:restaurantId/customers` | Listar clientes |
| POST | `/restaurants/:restaurantId/customers` | Criar cliente |
| PATCH | `/restaurants/:restaurantId/customers/:id` | Atualizar cliente |

### Estoque

| Método | Endpoint | Descrição |
|--------|----------|-----------|
| GET | `/restaurants/:restaurantId/inventory` | Listar itens |
| POST | `/restaurants/:restaurantId/inventory` | Registrar item |
| POST | `/restaurants/:restaurantId/inventory/:id/increase` | Aumentar estoque |
| POST | `/restaurants/:restaurantId/inventory/:id/decrease` | Diminuir estoque |

### Analytics

| Método | Endpoint | Descrição |
|--------|----------|-----------|
| POST | `/restaurants/:restaurantId/analytics/report` | Gerar relatório |

### Health

| Método | Endpoint | Descrição |
|--------|----------|-----------|
| GET | `/health` | Health check |

---

## 👥 Roles e Permissões

```typescript
enum UserRole {
  SUPER_ADMIN = 'SUPER_ADMIN',          // Acesso total ao sistema
  RESTAURANT_ADMIN = 'RESTAURANT_ADMIN', // Gestão do restaurante
  KITCHEN_STAFF = 'KITCHEN_STAFF',       // Visualizar e atualizar pedidos
  ANALYST = 'ANALYST',                   // Apenas analytics
}
```

### Matriz de Permissões Sugerida

| Feature | SUPER_ADMIN | RESTAURANT_ADMIN | KITCHEN_STAFF | ANALYST |
|---------|-------------|------------------|---------------|---------|
| Restaurantes | ✅ Criar/Editar/Listar | ✅ Ver próprio | ❌ | ❌ |
| Menu | ✅ | ✅ | ❌ | ❌ |
| Pedidos | ✅ | ✅ Criar/Ver | ✅ Ver/Atualizar Status | ❌ |
| Clientes | ✅ | ✅ | ❌ | ❌ |
| Estoque | ✅ | ✅ | ✅ Ver | ❌ |
| Analytics | ✅ | ✅ | ❌ | ✅ |
| Usuários | ✅ | ✅ Criar para seu restaurante | ❌ | ❌ |

### Implementar Proteção de Rotas

**`lib/auth/can.ts`**

```typescript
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
  const canManageMenu = () => isSuperAdmin() || isRestaurantAdmin();
  const canManageOrders = () => isSuperAdmin() || isRestaurantAdmin() || isKitchenStaff();
  const canViewAnalytics = () => isSuperAdmin() || isRestaurantAdmin() || isAnalyst();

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
  };
}
```

---

## 🎨 Exemplos de Componentes

### Página de Login

**`app/(auth)/login/page.tsx`**

```typescript
'use client';

import { useState } from 'react';
import { signIn } from 'next-auth/react';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const result = await signIn('credentials', {
        email,
        password,
        redirect: false,
      });

      if (result?.error) {
        setError('Credenciais inválidas');
      } else {
        router.push('/dashboard');
      }
    } catch (err) {
      setError('Erro ao fazer login');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="max-w-md w-full space-y-8 p-8 bg-white rounded-lg shadow">
        <h2 className="text-3xl font-bold text-center">Kitchen Sync</h2>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <div className="bg-red-50 text-red-600 p-3 rounded">
              {error}
            </div>
          )}

          <div>
            <label htmlFor="email" className="block text-sm font-medium">
              Email
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md"
            />
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-medium">
              Senha
            </label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2 px-4 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
          >
            {loading ? 'Entrando...' : 'Entrar'}
          </button>
        </form>
      </div>
    </div>
  );
}
```

### Lista de Pedidos com React Query

**`app/(dashboard)/orders/page.tsx`**

```typescript
'use client';

import { useQuery } from '@tanstack/react-query';
import { useSession } from 'next-auth/react';
import { ordersApi, OrderStatus } from '@/lib/api/orders';

export default function OrdersPage() {
  const { data: session } = useSession();
  const restaurantId = session?.user?.restaurantId;

  const { data: orders, isLoading, error } = useQuery({
    queryKey: ['orders', restaurantId],
    queryFn: () => ordersApi.list(restaurantId!),
    enabled: !!restaurantId,
  });

  if (isLoading) return <div>Carregando...</div>;
  if (error) return <div>Erro ao carregar pedidos</div>;

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">Pedidos</h1>
      
      <div className="bg-white rounded-lg shadow">
        <table className="min-w-full">
          <thead>
            <tr className="border-b">
              <th className="px-6 py-3 text-left">ID</th>
              <th className="px-6 py-3 text-left">Status</th>
              <th className="px-6 py-3 text-left">Tipo</th>
              <th className="px-6 py-3 text-left">Total</th>
              <th className="px-6 py-3 text-left">Data</th>
            </tr>
          </thead>
          <tbody>
            {orders?.map((order) => (
              <tr key={order.id} className="border-b hover:bg-gray-50">
                <td className="px-6 py-4">{order.id.slice(0, 8)}</td>
                <td className="px-6 py-4">
                  <span className={`px-2 py-1 rounded text-sm ${
                    order.status === OrderStatus.COMPLETED ? 'bg-green-100 text-green-800' :
                    order.status === OrderStatus.CANCELLED ? 'bg-red-100 text-red-800' :
                    'bg-yellow-100 text-yellow-800'
                  }`}>
                    {order.status}
                  </span>
                </td>
                <td className="px-6 py-4">{order.orderType}</td>
                <td className="px-6 py-4">R$ {order.total.toFixed(2)}</td>
                <td className="px-6 py-4">
                  {new Date(order.createdAt).toLocaleDateString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
```

### Formulário de Menu Item com React Hook Form

**`app/(dashboard)/menu/new/page.tsx`**

```typescript
'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation } from '@tanstack/react-query';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { menuApi } from '@/lib/api/menu';

const menuItemSchema = z.object({
  name: z.string().min(3, 'Nome deve ter no mínimo 3 caracteres'),
  description: z.string().min(10, 'Descrição deve ter no mínimo 10 caracteres'),
  price: z.number().min(0, 'Preço deve ser positivo'),
  category: z.string().min(1, 'Categoria é obrigatória'),
  imageUrl: z.string().url().optional().or(z.literal('')),
  preparationTime: z.number().min(0).optional(),
  isAvailable: z.boolean().default(true),
});

type MenuItemForm = z.infer<typeof menuItemSchema>;

export default function NewMenuItemPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const restaurantId = session?.user?.restaurantId!;

  const { register, handleSubmit, formState: { errors } } = useForm<MenuItemForm>({
    resolver: zodResolver(menuItemSchema),
  });

  const createMutation = useMutation({
    mutationFn: (data: MenuItemForm) => menuApi.create(restaurantId, data),
    onSuccess: () => {
      router.push('/menu');
    },
  });

  const onSubmit = (data: MenuItemForm) => {
    createMutation.mutate(data);
  };

  return (
    <div className="p-6 max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">Adicionar Item ao Cardápio</h1>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 bg-white p-6 rounded-lg shadow">
        <div>
          <label className="block text-sm font-medium mb-1">Nome</label>
          <input
            {...register('name')}
            className="w-full px-3 py-2 border rounded-md"
          />
          {errors.name && <p className="text-red-600 text-sm">{errors.name.message}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Descrição</label>
          <textarea
            {...register('description')}
            rows={3}
            className="w-full px-3 py-2 border rounded-md"
          />
          {errors.description && <p className="text-red-600 text-sm">{errors.description.message}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Preço</label>
          <input
            {...register('price', { valueAsNumber: true })}
            type="number"
            step="0.01"
            className="w-full px-3 py-2 border rounded-md"
          />
          {errors.price && <p className="text-red-600 text-sm">{errors.price.message}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Categoria</label>
          <input
            {...register('category')}
            className="w-full px-3 py-2 border rounded-md"
          />
          {errors.category && <p className="text-red-600 text-sm">{errors.category.message}</p>}
        </div>

        <div>
          <label className="flex items-center gap-2">
            <input
              {...register('isAvailable')}
              type="checkbox"
              className="w-4 h-4"
            />
            <span className="text-sm font-medium">Disponível</span>
          </label>
        </div>

        <button
          type="submit"
          disabled={createMutation.isPending}
          className="w-full py-2 px-4 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
        >
          {createMutation.isPending ? 'Salvando...' : 'Adicionar Item'}
        </button>
      </form>
    </div>
  );
}
```

---

## 🔧 Variáveis de Ambiente

Criar arquivo **`.env.local`** na raiz do projeto:

```env
# URL da API Backend
NEXT_PUBLIC_API_URL=http://localhost:3000

# NextAuth Configuration
NEXTAUTH_URL=http://localhost:3001
NEXTAUTH_SECRET=sua-chave-secreta-aqui-use-openssl-rand-base64-32

# Opcional: Google Analytics, Sentry, etc.
# NEXT_PUBLIC_GA_ID=
```

### Gerar NEXTAUTH_SECRET

```bash
openssl rand -base64 32
```

---

## 🚀 Executar o Projeto

### 1. Backend

```bash
cd kitchen_sync_back
npm install
npm run start:dev
```

Backend rodará em: `http://localhost:3000`

### 2. Frontend

```bash
cd kitchen-sync-frontend
npm install
npm run dev
```

Frontend rodará em: `http://localhost:3001`

---

## 📦 Checklist de Features

### Autenticação
- [ ] Página de login
- [ ] Página de registro
- [ ] Logout
- [ ] Proteção de rotas
- [ ] Exibir dados do usuário logado
- [ ] Alterar senha

### Restaurantes
- [ ] Listar restaurantes
- [ ] Ver detalhes do restaurante
- [ ] Criar restaurante (SUPER_ADMIN)
- [ ] Editar restaurante

### Menu
- [ ] Listar itens do cardápio
- [ ] Adicionar item ao cardápio
- [ ] Editar item
- [ ] Deletar item
- [ ] Marcar item como disponível/indisponível
- [ ] Filtrar por categoria

### Pedidos
- [ ] Listar todos os pedidos
- [ ] Listar pedidos abertos (kitchen view)
- [ ] Ver detalhes do pedido
- [ ] Criar novo pedido
- [ ] Atualizar status do pedido
- [ ] Filtrar pedidos por status
- [ ] Pedidos em tempo real (opcional: WebSocket)

### Clientes
- [ ] Listar clientes
- [ ] Adicionar cliente
- [ ] Editar cliente
- [ ] Ver histórico de pedidos do cliente
- [ ] Sistema de pontos de fidelidade

### Estoque
- [ ] Listar itens do estoque
- [ ] Adicionar item ao estoque
- [ ] Aumentar quantidade
- [ ] Diminuir quantidade
- [ ] Alertas de estoque baixo
- [ ] Controle FIFO com lotes

### Analytics
- [ ] Dashboard com KPIs principais
- [ ] Gerar relatório por período
- [ ] Gráfico de vendas por dia
- [ ] Produtos mais vendidos
- [ ] Receita total
- [ ] Ticket médio

### UI/UX
- [ ] Layout responsivo
- [ ] Dark mode (opcional)
- [ ] Loading states
- [ ] Error handling
- [ ] Toasts/Notificações
- [ ] Paginação/Infinite scroll
- [ ] Busca/Filtros

---

## 🎯 Próximos Passos

1. **Setup do projeto**: Criar projeto Next.js e instalar dependências
2. **Configurar NextAuth**: Implementar autenticação
3. **Criar API Client**: Configurar axios e endpoints
4. **Layout base**: Criar sidebar, navbar e layout principal
5. **Páginas principais**: Implementar páginas básicas de cada módulo
6. **Formulários**: Criar formulários com validação
7. **Estados e cache**: Implementar React Query
8. **Permissões**: Adicionar controle de acesso por role
9. **Analytics**: Criar dashboard com gráficos
10. **Testes**: Adicionar testes unitários e E2E
11. **Deploy**: Preparar para produção (Vercel, etc.)

---

## 📚 Recursos Adicionais

- [Next.js Docs](https://nextjs.org/docs)
- [NextAuth.js Docs](https://next-auth.js.org)
- [TanStack Query Docs](https://tanstack.com/query/latest)
- [React Hook Form Docs](https://react-hook-form.com)
- [Tailwind CSS Docs](https://tailwindcss.com/docs)
- [Shadcn/UI](https://ui.shadcn.com)

---

## 🐛 Troubleshooting

### Erro de CORS
Verificar se a URL do frontend está configurada no backend em `FRONTEND_URL`

### Session não persiste
Verificar se `NEXTAUTH_SECRET` está configurado e é o mesmo em desenvolvimento

### Erros de autenticação
Verificar se o backend está rodando em `http://localhost:3000`

### Tipos TypeScript
Garantir que `types/next-auth.d.ts` foi criado corretamente

---

**Desenvolvido para integrar perfeitamente com Kitchen Sync Backend** 🚀
