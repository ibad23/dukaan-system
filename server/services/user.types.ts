import type { UserSummary } from "@/server/repositories/user.repository";

export type { UserSummary };

export type CreateUserResult =
  { outcome: "created"; user: UserSummary } | { outcome: "name_taken" };
