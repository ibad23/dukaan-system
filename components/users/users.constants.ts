import type { Role } from "@/generated/prisma/client";

import type { UserActionError } from "./users.types";

export const MIN_PASSWORD_LENGTH = 8;
export const MAX_USER_NAME_LENGTH = 64;

/**
 * Lower-case letters and digits, with single dots, dashes or underscores between them
 * ("fakeha.faisal"). User names are lower-cased before they are checked or saved.
 */
export const USER_NAME_PATTERN = /^[a-z0-9]+(?:[._-][a-z0-9]+)*$/;

export const USER_NAME_HINT =
  "Letters, numbers, dots, dashes and underscores. No spaces.";

export const USER_ERROR_MESSAGES: Record<UserActionError, string> = {
  invalid_input: `Enter a user name (letters, numbers, dots, dashes and underscores, no spaces) and a password of at least ${MIN_PASSWORD_LENGTH} characters.`,
  name_taken: "Someone already has this user name. Pick another.",
  not_found: "This user no longer exists. Refresh the page.",
  signed_out: "You have been logged out. Log in again.",
  forbidden: "Only an admin can do this.",
  unexpected: "Something went wrong. Please try again.",
};

export const ROLE_BADGES: Record<
  Role,
  { label: string; variant: "success" | "secondary" }
> = {
  admin: { label: "Admin", variant: "success" },
  salesperson: { label: "Salesperson", variant: "secondary" },
  warehouse: { label: "Warehouse", variant: "secondary" },
};

export const ROLE_OPTIONS: { value: Role; label: string }[] = [
  { value: "salesperson", label: "Salesperson" },
  { value: "warehouse", label: "Warehouse" },
  { value: "admin", label: "Admin" },
];
