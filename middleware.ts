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
    '/settings/:path*',
  ],
};
