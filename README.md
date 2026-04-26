# 🍴 Kitchen Sync — Frontend

> Restaurant management dashboard built with Next.js 15, NextAuth, React Query, and TailwindCSS.

[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)]()
[![Next.js](https://img.shields.io/badge/Next.js-000000?style=for-the-badge&logo=next.js&logoColor=white)]()
[![TailwindCSS](https://img.shields.io/badge/TailwindCSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)]()
[![React Query](https://img.shields.io/badge/React_Query-FF4154?style=for-the-badge&logo=reactquery&logoColor=white)]()

---

## Overview

Frontend for the Kitchen Sync restaurant management platform. Provides a dashboard for managing menus, orders, customers, inventory, and analytics — integrated with the Kitchen Sync API backend via NextAuth session management.

---

## Tech Stack

| Tool | Purpose |
|---|---|
| Next.js 15 (Pages Router) | Framework |
| TypeScript | Type safety |
| NextAuth.js | Authentication & session management |
| TanStack React Query | Server state management |
| React Hook Form + Zod | Forms and validation |
| Axios | HTTP client |
| TailwindCSS | Styling |
| Lucide React | Icons |
| Sonner | Toast notifications |

---

## Project Structure

```
kitchen_sync_front/
├── lib/
│   ├── api/                        # API client and endpoints
│   │   ├── client.ts               # Axios config
│   │   ├── auth.ts
│   │   ├── restaurants.ts
│   │   ├── orders.ts
│   │   ├── menu.ts
│   │   ├── customers.ts
│   │   ├── inventory.ts
│   │   └── analytics.ts
│   └── auth/
│       └── can.ts                  # Permission hooks
│
├── src/
│   ├── pages/
│   │   ├── _app.tsx
│   │   ├── login.tsx
│   │   ├── dashboard.tsx
│   │   ├── menu/
│   │   ├── orders/
│   │   └── api/auth/[...nextauth].ts
│   └── styles/
│       └── globals.css
│
├── components/
│   ├── layouts/
│   │   └── DashboardLayout.tsx
│   └── providers.tsx
│
├── types/                          # Global TypeScript types
│   ├── auth.ts
│   ├── restaurant.ts
│   ├── order.ts
│   ├── menu.ts
│   ├── customer.ts
│   ├── inventory.ts
│   └── analytics.ts
│
└── middleware.ts                   # Auth middleware for protected routes
```

---

## Authentication & Roles

Protected routes are guarded via NextAuth middleware:

- `/dashboard`
- `/restaurants`
- `/menu`
- `/orders`
- `/customers`
- `/inventory`
- `/analytics`
- `/settings`

### Available roles

| Role | Access level |
|---|---|
| `SUPER_ADMIN` | Full system access |
| `RESTAURANT_ADMIN` | Full restaurant management |
| `KITCHEN_STAFF` | View and update orders only |
| `ANALYST` | Analytics and reports only |

---

## Implemented Pages

| Page | Status |
|---|---|
| Login | ✅ Done |
| Dashboard (KPIs + recent orders) | ✅ Done |
| Orders (list, filters, status update) | ✅ Done |
| Menu (full CRUD) | ✅ Done |
| Restaurants | 🚧 In progress |
| Customers | 🚧 In progress |
| Inventory | 🚧 In progress |
| Analytics | 🚧 In progress |
| Settings | 🚧 In progress |

---

## Author

**Gustavo Machado** — [LinkedIn](https://www.linkedin.com/in/gustavo-machado-416326215/) · [GitHub](https://github.com/machadogustavors)
