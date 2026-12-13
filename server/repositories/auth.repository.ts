import { cookies } from "next/headers";

import { createAdminClient, createSessionClient } from "@/server/supabase";

/**
 * Supabase Auth identifies people by email, but ours log in with a user name. Each auth
 * user is stored as "<user name>@<this domain>". The domain is made up: nobody owns it
 * and no email is ever sent to it.
 */
const AUTH_EMAIL_DOMAIN = "dukaan.local";

const toAuthEmail = (userName: string) => `${userName}@${AUTH_EMAIL_DOMAIN}`;

async function createRequestSessionClient() {
  const cookieStore = await cookies();
  return createSessionClient({
    getAll: () => cookieStore.getAll(),
    setAll: (cookiesToSet) => {
      try {
        cookiesToSet.forEach(({ name, value, options }) =>
          cookieStore.set(name, value, options),
        );
      } catch {
        // Server Components cannot set cookies. proxy.ts refreshes the session cookies
        // before every render, so there is nothing to write here in that case.
      }
    },
  });
}

export type StartSessionResult =
  | { outcome: "started"; authUserId: string }
  | { outcome: "invalid_credentials" }
  | { outcome: "rate_limited" };

/** Checks the password with Supabase Auth and, if right, starts a session in the request's cookies. */
export async function startSession({
  userName,
  password,
}: {
  userName: string;
  password: string;
}): Promise<StartSessionResult> {
  const supabase = await createRequestSessionClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: toAuthEmail(userName),
    password,
  });
  if (error) {
    if (error.code === "invalid_credentials") {
      return { outcome: "invalid_credentials" };
    }
    if (error.status === 429) {
      return { outcome: "rate_limited" };
    }
    throw error;
  }
  return { outcome: "started", authUserId: data.user.id };
}

/** Ends the request's session and clears its cookies. */
export async function endSession(): Promise<void> {
  const supabase = await createRequestSessionClient();
  const { error } = await supabase.auth.signOut({ scope: "local" });
  if (error) {
    throw error;
  }
}

/** The auth user id of the request's session, or null when there is no valid session. */
export async function findSessionAuthUserId(): Promise<string | null> {
  const supabase = await createRequestSessionClient();
  const { data } = await supabase.auth.getClaims();
  return data?.claims.sub ?? null;
}

/** Creates a confirmed auth user (no email is sent). Returns its id, or null when the user name is taken. */
export async function insertAuthUser({
  userName,
  password,
}: {
  userName: string;
  password: string;
}): Promise<string | null> {
  const { data, error } = await createAdminClient().auth.admin.createUser({
    email: toAuthEmail(userName),
    password,
    email_confirm: true,
  });
  if (error) {
    if (error.code === "email_exists" || error.code === "user_already_exists") {
      return null;
    }
    throw error;
  }
  return data.user.id;
}

export async function updateAuthUserPassword({
  id,
  password,
}: {
  id: string;
  password: string;
}): Promise<void> {
  const { error } = await createAdminClient().auth.admin.updateUserById(id, {
    password,
  });
  if (error) {
    throw error;
  }
}

export async function deleteAuthUser(id: string): Promise<void> {
  const { error } = await createAdminClient().auth.admin.deleteUser(id);
  if (error) {
    throw error;
  }
}
