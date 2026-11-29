import { PrismaAdapter } from "@auth/prisma-adapter";
import NextAuth from "next-auth";

import { ServerConfig } from "@/config/server";
import db from "@/server/db";

import { authConfig } from "./config";

export const { handlers, auth, signIn, signOut } = NextAuth({
	adapter: PrismaAdapter(db),
	secret: ServerConfig.AUTH_SECRET,
	...authConfig,
});
