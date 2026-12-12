"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { ADMIN_ONLY, findActionAccessError } from "@/app/access";
import {
  MAX_USER_NAME_LENGTH,
  MIN_PASSWORD_LENGTH,
  USER_NAME_PATTERN,
} from "@/components/users/users.constants";
import type { UserActionResult } from "@/components/users/users.types";
import { Role } from "@/generated/prisma/enums";
import { createUser, resetUserPassword } from "@/server/services/user.service";
import type { UserSummary } from "@/server/services/user.types";

const USERS_PATH = "/users";

const passwordSchema = z.string().min(MIN_PASSWORD_LENGTH).max(200);

const createUserSchema = z.object({
  userName: z
    .string()
    .trim()
    .toLowerCase()
    .max(MAX_USER_NAME_LENGTH)
    .regex(USER_NAME_PATTERN),
  password: passwordSchema,
  role: z.enum(Role),
});

const resetPasswordSchema = z.object({
  id: z.uuid(),
  password: passwordSchema,
});

export async function createUserAction(
  formData: FormData,
): Promise<UserActionResult<UserSummary>> {
  const accessError = await findActionAccessError(ADMIN_ONLY);
  if (accessError) {
    return { isOk: false, error: accessError };
  }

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
  const accessError = await findActionAccessError(ADMIN_ONLY);
  if (accessError) {
    return { isOk: false, error: accessError };
  }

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
