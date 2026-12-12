import { type CookieMethodsServer, createServerClient } from "@supabase/ssr";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

// The Supabase clients for the app, used for Supabase Auth only (all table access goes
// through Prisma in server/db.ts). Only server/repositories/ and proxy.ts may import these.

/**
 * How the session client reads and writes the request's cookies. `setAll` also receives
 * no-cache headers that must go on any response carrying the cookies; responses built
 * with `next/headers` are already uncached, so only proxy.ts uses them.
 */
export type SessionCookieStore = Required<
  Pick<CookieMethodsServer, "getAll" | "setAll">
>;

function readEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`${name} is not set. See .env.example.`);
  }
  return value;
}

/**
 * Acts as the person making the request: their session lives in cookies. Create one per
 * request, never share it. No browser code reads these cookies, so they are httpOnly.
 */
export function createSessionClient(
  cookies: SessionCookieStore,
): SupabaseClient {
  return createServerClient(
    readEnv("SUPABASE_URL"),
    readEnv("SUPABASE_PUBLISHABLE_KEY"),
    {
      cookies,
      cookieOptions: {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
      },
    },
  );
}

/** Uses the secret key: can create, change and delete any auth user. Server only. */
export function createAdminClient(): SupabaseClient {
  return createClient(readEnv("SUPABASE_URL"), readEnv("SUPABASE_SECRET_KEY"), {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
