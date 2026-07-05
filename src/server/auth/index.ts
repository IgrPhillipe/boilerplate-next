import { PrismaAdapter } from "@auth/prisma-adapter";
import NextAuth from "next-auth";

import { serverEnv } from "@config";
import db from "@/server/db";

import { authConfig } from "./config";

export const { handlers, auth, signIn, signOut } = NextAuth({
	adapter: PrismaAdapter(db),
	secret: serverEnv.AUTH_SECRET,
	...authConfig,
});
