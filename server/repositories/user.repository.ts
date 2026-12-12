import type { Role, User } from "@/generated/prisma/client";
import { db } from "@/server/db";

/** A user as the app sees it. Passwords live in Supabase Auth, never in this table. */
export type UserSummary = Pick<User, "id" | "userName" | "role" | "createdAt">;

const SUMMARY_FIELDS = {
  id: true,
  userName: true,
  role: true,
  createdAt: true,
} as const;

export function findLiveUsers(): Promise<UserSummary[]> {
  return db.user.findMany({
    where: { deletedAt: null },
    select: SUMMARY_FIELDS,
    orderBy: { createdAt: "asc" },
  });
}

export function findLiveUserById(id: string): Promise<UserSummary | null> {
  return db.user.findFirst({
    where: { id, deletedAt: null },
    select: SUMMARY_FIELDS,
  });
}

/**
 * Inserts the user, or does nothing if a live user already has the user name
 * (ON CONFLICT DO NOTHING on users_user_name_live_key). Returns null in that case.
 * `id` is the id of the user's Supabase Auth account.
 */
export async function insertUserUnlessNameExists(data: {
  id: string;
  userName: string;
  role: Role;
}): Promise<UserSummary | null> {
  const [user] = await db.user.createManyAndReturn({
    data: [data],
    skipDuplicates: true,
    select: SUMMARY_FIELDS,
  });
  return user ?? null;
}
