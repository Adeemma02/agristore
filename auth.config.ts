import type { NextAuthConfig } from "next-auth";

export const authConfig: NextAuthConfig = {
  pages: {
    signIn: "/login",
  },
  callbacks: {
    jwt: async ({ token, user }) => {
      if (user) {
        token.role = (user as any).role;
      }
      return token;
    },
    session: async ({ session, token }) => {
      if (session.user) {
        session.user.role = token.role as string;
      }
      return session;
    },
    authorized({ auth, request }) {
      const isAdminRoute = request.nextUrl.pathname.startsWith("/admin");
      const isLoggedIn = !!auth;
      const role = auth?.user?.role;

      if (isAdminRoute) {
        if (!isLoggedIn) return false;
        if (role !== "ADMIN") return false;
      }
      return true;
    },
  },
  providers: [], // real providers go in auth.ts only
};