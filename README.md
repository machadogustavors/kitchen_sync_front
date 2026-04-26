# 🍴 Kitchen Sync - Frontend

Frontend do sistema de gerenciamento de restaurantes Kitchen Sync, desenvolvido com Next.js, TypeScript e TailwindCSS.

## 🚀 Tecnologias Utilizadas

- **Next.js 15** (Pages Router)
- **TypeScript**
- **NextAuth.js** - Autenticação
- **React Query (TanStack Query)** - Gerenciamento de estado servidor
- **React Hook Form + Zod** - Formulários e validação
- **Axios** - Cliente HTTP
- **TailwindCSS** - Estilização
- **Lucide React** - Ícones
- **Sonner** - Notificações

## 📋 Pré-requisitos

- Node.js 18+ ou 20+
- Backend Kitchen Sync rodando em `http://localhost:3000`

## 🔧 Instalação

1. Clone o repositório
2. Instale as dependências:

```bash
npm install
```

3. Configure as variáveis de ambiente:

Edite o arquivo `.env.local` e configure:
- `NEXT_PUBLIC_API_URL`: URL do backend (padrão: `http://localhost:3000`)
- `NEXTAUTH_URL`: URL do frontend (padrão: `http://localhost:3001`)
- `NEXTAUTH_SECRET`: Chave secreta para NextAuth (gere com `openssl rand -base64 32`)

## 🏃‍♂️ Executando o Projeto

```bash
npm run dev
```

O projeto estará disponível em: `http://localhost:3001`

## 📁 Estrutura do Projeto

```
kitchen_sync_front/
├── components/
│   ├── layouts/
│   │   └── DashboardLayout.tsx    # Layout principal com sidebar
│   └── providers.tsx               # Providers (Session, Query, Toast)
│
├── lib/
│   ├── api/                        # Cliente API e endpoints
│   │   ├── client.ts               # Configuração Axios
│   │   ├── auth.ts                 # Endpoints de autenticação
│   │   ├── restaurants.ts          # Endpoints de restaurantes
│   │   ├── orders.ts               # Endpoints de pedidos
│   │   ├── menu.ts                 # Endpoints de cardápio
│   │   ├── customers.ts            # Endpoints de clientes
│   │   ├── inventory.ts            # Endpoints de estoque
│   │   └── analytics.ts            # Endpoints de analytics
│   │
│   └── auth/
│       └── can.ts                  # Hooks de permissões
│
├── src/
│   ├── pages/
│   │   ├── _app.tsx                # App principal
│   │   ├── login.tsx               # Login
│   │   ├── dashboard.tsx           # Dashboard principal
│   │   ├── menu/
│   │   │   └── index.tsx           # Gestão de cardápio
│   │   ├── orders/
│   │   │   └── index.tsx           # Gestão de pedidos
│   │   └── api/
│   │       └── auth/
│   │           └── [...nextauth].ts # Configuração NextAuth
│   │
│   └── styles/
│       └── globals.css             # Estilos globais
│
├── types/                          # Tipos TypeScript
│   ├── next-auth.d.ts
│   ├── auth.ts
│   ├── restaurant.ts
│   ├── order.ts
│   ├── menu.ts
│   ├── customer.ts
│   ├── inventory.ts
│   └── analytics.ts
│
└── middleware.ts                   # Middleware de autenticação
```

## 🔐 Autenticação

O sistema utiliza NextAuth.js com estratégia de credenciais. As rotas protegidas são:

- `/dashboard`
- `/restaurants`
- `/menu`
- `/orders`
- `/customers`
- `/inventory`
- `/analytics`
- `/settings`

## 👥 Roles e Permissões

- **SUPER_ADMIN**: Acesso total ao sistema
- **RESTAURANT_ADMIN**: Gestão completa do restaurante
- **KITCHEN_STAFF**: Visualizar e atualizar pedidos
- **ANALYST**: Apenas analytics e relatórios

## 📄 Páginas Implementadas

### ✅ Concluídas

- [x] **Login** - Autenticação de usuários
- [x] **Dashboard** - Visão geral com KPIs e pedidos recentes
- [x] **Pedidos** - Listagem, filtros e atualização de status
- [x] **Cardápio** - CRUD completo de itens do menu

### 🚧 A Implementar

- [ ] **Restaurantes** - Gestão de restaurantes
- [ ] **Clientes** - Gestão de clientes
- [ ] **Estoque** - Controle de inventário
- [ ] **Analytics** - Relatórios e gráficos
- [ ] **Configurações** - Configurações do usuário

## 🛠️ Scripts Disponíveis

```bash
npm run dev      # Inicia o servidor de desenvolvimento
npm run build    # Gera build de produção
npm run start    # Inicia o servidor de produção
npm run lint     # Executa o linter
```

## 📚 Recursos

- [Next.js Documentation](https://nextjs.org/docs)
- [NextAuth.js Documentation](https://next-auth.js.org)
- [TanStack Query Documentation](https://tanstack.com/query/latest)
- [FRONTEND_GUIDE.md](./FRONTEND_GUIDE.md) - Guia completo de desenvolvimento
