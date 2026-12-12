import { cache } from "react";

import type { Role } from "@/generated/prisma/client";
import {
  endSession,
  findSessionAuthUserId,
  startSession,
} from "@/server/repositories/auth.repository";
import { findLiveUserById } from "@/server/repositories/user.repository";

import type { AccessResult, SessionUser, SignInOutcome } from "./auth.types";

/**
 * The logged-in user, or null. Read from our users table on every request (once per
 * request), so a removed user or a changed role takes effect at once, whatever their
 * session cookie says.
 */
export const getSessionUser = cache(async (): Promise<SessionUser | null> => {
  const authUserId = await findSessionAuthUserId();
  if (!authUserId) {
    return null;
  }
  const user = await findLiveUserById(authUserId);
  return user && { id: user.id, userName: user.userName, role: user.role };
});

/** The session and role check every page, route and Server Action runs first. */
export async function checkAccess(
  allowedRoles: readonly Role[],
): Promise<AccessResult> {
  const user = await getSessionUser();
  if (!user) {
    return { outcome: "signed_out" };
  }
  return allowedRoles.includes(user.role)
    ? { outcome: "allowed", user }
    : { outcome: "forbidden" };
}

/** A removed user is told the same as a wrong password: "invalid_credentials". */
export async function signIn({
  userName,
  password,
}: {
  userName: string;
  password: string;
}): Promise<SignInOutcome> {
  const session = await startSession({ userName, password });
  if (session.outcome !== "started") {
    return session.outcome;
  }
  if (!(await findLiveUserById(session.authUserId))) {
    await endSession();
    return "invalid_credentials";
  }
  return "signed_in";
}

export function signOut(): Promise<void> {
  return endSession();
}
