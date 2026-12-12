import type { Role } from "@/generated/prisma/client";

import type { UserActionError } from "./users.types";

export const MIN_PASSWORD_LENGTH = 8;

export const USER_ERROR_MESSAGES: Record<UserActionError, string> = {
  invalid_input: `Enter a user name and a password of at least ${MIN_PASSWORD_LENGTH} characters.`,
  name_taken: "Someone already has this user name. Pick another.",
  not_found: "This user no longer exists. Refresh the page.",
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
  { value: "admin", label: "Admin" },
];
