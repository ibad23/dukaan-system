import type { Role } from "@/generated/prisma/client";
import type { UserSummary } from "@/server/services/user.types";

export type UserActionError =
  | "invalid_input"
  | "name_taken"
  | "not_found"
  | "signed_out"
  | "forbidden"
  | "unexpected";

export type UserActionResult<T> =
  { isOk: true; data: T } | { isOk: false; error: UserActionError };

/** Form fields: userName, password, role. */
export type CreateUserAction = (
  formData: FormData,
) => Promise<UserActionResult<UserSummary>>;

/** Form fields: id, password. */
export type ResetPasswordAction = (
  formData: FormData,
) => Promise<UserActionResult<null>>;

export type RoleFilter = "any" | Role;
