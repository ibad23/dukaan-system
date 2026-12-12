import type { UserSummary } from "@/server/repositories/user.repository";

/** The logged-in user, as controllers and the UI see them. */
export type SessionUser = Pick<UserSummary, "id" | "userName" | "role">;

export type SignInOutcome =
  "signed_in" | "invalid_credentials" | "rate_limited";

export type AccessResult =
  | { outcome: "allowed"; user: SessionUser }
  | { outcome: "signed_out" }
  | { outcome: "forbidden" };
