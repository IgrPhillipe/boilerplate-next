import type { NextAuthConfig } from "next-auth";
import GitHub from "next-auth/providers/github";

import { ServerConfig } from "@/config/config";

export const authConfig = {
  providers: [
    GitHub({
      clientId: ServerConfig.AUTH_GITHUB_ID,
      clientSecret: ServerConfig.AUTH_GITHUB_SECRET,
    }),
  ],
  session: { strategy: "jwt" },
  callbacks: {
    session: ({ session, token }) => ({
      ...session,
      user: { ...session.user, id: token.sub as string },
    }),
  },
} satisfies NextAuthConfig;
