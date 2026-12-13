import type { Role } from "@/generated/prisma/client";
import {
  deleteAuthUser,
  insertAuthUser,
  updateAuthUserPassword,
} from "@/server/repositories/auth.repository";
import {
  findLiveUserById,
  findLiveUsers,
  insertUserUnlessNameExists,
} from "@/server/repositories/user.repository";

import type { CreateUserResult, UserSummary } from "./user.types";

export function listUsers(): Promise<UserSummary[]> {
  return findLiveUsers();
}

/**
 * A user lives in two places that share one id: Supabase Auth holds the password, our
 * users table holds the user name and role. The auth user is made first; if our row
 * cannot be saved, the auth user is removed again so the two never drift apart.
 */
export async function createUser({
  userName,
  password,
  role,
}: {
  userName: string;
  password: string;
  role: Role;
}): Promise<CreateUserResult> {
  const authUserId = await insertAuthUser({ userName, password });
  if (!authUserId) {
    return { outcome: "name_taken" };
  }

  try {
    const user = await insertUserUnlessNameExists({
      id: authUserId,
      userName,
      role,
    });
    if (user) {
      return { outcome: "created", user };
    }
  } catch (error) {
    await deleteAuthUser(authUserId);
    throw error;
  }

  await deleteAuthUser(authUserId);
  return { outcome: "name_taken" };
}

/** Returns false when the user no longer exists. */
export async function resetUserPassword({
  id,
  password,
}: {
  id: string;
  password: string;
}): Promise<boolean> {
  if (!(await findLiveUserById(id))) {
    return false;
  }
  await updateAuthUserPassword({ id, password });
  return true;
}
