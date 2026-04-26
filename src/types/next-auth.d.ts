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
