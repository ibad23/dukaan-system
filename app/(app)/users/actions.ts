"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { MIN_PASSWORD_LENGTH } from "@/components/users/users.constants";
import type { UserActionResult } from "@/components/users/users.types";
import { createUser, resetUserPassword } from "@/server/services/user.service";
import type { UserSummary } from "@/server/services/user.types";

// ponytail: no auth provider yet (agents/backend.md), so these are callable by anyone who can
// reach the app. Add the admin-session check here first thing once auth lands (FR-1.2).

const USERS_PATH = "/users";

const passwordSchema = z.string().min(MIN_PASSWORD_LENGTH).max(200);

const createUserSchema = z.object({
  userName: z.string().trim().min(1).max(120),
  password: passwordSchema,
  role: z.enum(["admin", "salesperson"]),
});

const resetPasswordSchema = z.object({
  id: z.uuid(),
  password: passwordSchema,
});

export async function createUserAction(
  formData: FormData,
): Promise<UserActionResult<UserSummary>> {
  const parsed = createUserSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { isOk: false, error: "invalid_input" };
  }

  try {
    const result = await createUser(parsed.data);
    if (result.outcome === "name_taken") {
      return { isOk: false, error: "name_taken" };
    }
    revalidatePath(USERS_PATH);
    return { isOk: true, data: result.user };
  } catch (error) {
    console.error("createUserAction failed", error);
    return { isOk: false, error: "unexpected" };
  }
}

export async function resetPasswordAction(
  formData: FormData,
): Promise<UserActionResult<null>> {
  const parsed = resetPasswordSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { isOk: false, error: "invalid_input" };
  }

  try {
    const isReset = await resetUserPassword(parsed.data);
    return isReset
      ? { isOk: true, data: null }
      : { isOk: false, error: "not_found" };
  } catch (error) {
    console.error("resetPasswordAction failed", error);
    return { isOk: false, error: "unexpected" };
  }
}
