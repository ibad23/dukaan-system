import type { Role, User } from "@/generated/prisma/client";
import { db } from "@/server/db";

/** A user as lists see it: never the password hash. */
export type UserSummary = Pick<User, "id" | "userName" | "role" | "createdAt">;

/** Never select the password hash for listing. */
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

/**
 * Inserts the user, or does nothing if a live user already has the user name
 * (ON CONFLICT DO NOTHING on users_user_name_live_key). Returns null in that case.
 */
export async function insertUserUnlessNameExists(data: {
  userName: string;
  password: string;
  role: Role;
}): Promise<UserSummary | null> {
  const [user] = await db.user.createManyAndReturn({
    data: [data],
    skipDuplicates: true,
    select: SUMMARY_FIELDS,
  });
  return user ?? null;
}

/** Returns false when no live user has the id. */
export async function updateLiveUserPassword({
  id,
  password,
}: {
  id: string;
  password: string;
}): Promise<boolean> {
  const { count } = await db.user.updateMany({
    where: { id, deletedAt: null },
    data: { password },
  });
  return count === 1;
}
