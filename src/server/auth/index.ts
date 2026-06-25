import { PrismaAdapter } from "@auth/prisma-adapter";
import { db } from "@server/db";
import NextAuth from "next-auth";

import { authConfig } from "./config";

export const { handlers, auth, signIn, signOut } = NextAuth({
	...authConfig,
	adapter: PrismaAdapter(db),
});
