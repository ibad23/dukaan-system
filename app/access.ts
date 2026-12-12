import { redirect } from "next/navigation";

import type { Role } from "@/generated/prisma/client";
import { checkAccess } from "@/server/services/auth.service";
import type { SessionUser } from "@/server/services/auth.types";

export const LOGIN_PATH = "/login";
/** Where a signed-in user lands; app/page.tsx sends each role on from there. */
export const HOME_PATH = "/";

export const ADMIN_ONLY: readonly Role[] = ["admin"];

/**
 * For pages and layouts. Sends a signed-out visitor to the login page and a user whose
 * role is not allowed back to their home page; otherwise returns the user.
 */
export async function requirePageAccess(
  allowedRoles: readonly Role[],
): Promise<SessionUser> {
  const access = await checkAccess(allowedRoles);
  if (access.outcome === "signed_out") {
    redirect(LOGIN_PATH);
  }
  if (access.outcome === "forbidden") {
    redirect(HOME_PATH);
  }
  return access.user;
}

/**
 * For Server Actions: the first thing each one calls. Returns the error code to send
 * back, or null when the caller may go ahead.
 */
export async function findActionAccessError(
  allowedRoles: readonly Role[],
): Promise<"signed_out" | "forbidden" | "unexpected" | null> {
  try {
    const access = await checkAccess(allowedRoles);
    return access.outcome === "allowed" ? null : access.outcome;
  } catch (error) {
    console.error("Access check failed", error);
    return "unexpected";
  }
}
