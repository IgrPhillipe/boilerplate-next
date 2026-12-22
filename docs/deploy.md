# Deploy

- **Build:** `pnpm build` needs no secrets, only `NEXT_PUBLIC_API_URL` when it isn't `/api`. The `NEXT_PUBLIC_*` values are written into the bundle, so changing one means building again.
- **Start:** `pnpm start` refuses to start without the required variables, and names them. `pnpm test:start` tests this behavior after a build.
- **Database:** `pnpm db:migrate:deploy` applies the migrations without creating one.
- **`BETTER_AUTH_SECRET`:** signs the session cookies. At least 32 characters, and production refuses a placeholder such as `your-secret-here`. Generate one with `openssl rand -base64 32`, and never reuse one from an example or another project.
- **`BETTER_AUTH_URL`:** the public URL of the app. Better Auth builds the OAuth callback from it and trusts requests only from its origin.
- **GitHub sign-in:** the OAuth app needs the callback URL `<BETTER_AUTH_URL>/api/auth/callback/github`. The first sign-in creates the account.
- **Mocks:** a production build never mocks, whatever `NEXT_PUBLIC_API_MOCKING` says.
