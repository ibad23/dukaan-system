"use server";

import { z } from "zod";

import type { SignInState } from "@/components/login/login.types";

const signInSchema = z.object({
  email: z.email().max(254),
  password: z.string().min(1).max(200),
});

// Public by design: this is the sign-in endpoint, so it runs before anyone has a session.
// Server Actions must be async; the await arrives with the real credential check.
// eslint-disable-next-line require-await
export async function signInAction(
  _previousState: SignInState,
  formData: FormData,
): Promise<SignInState> {
  const rawEmail = formData.get("email");
  const email = typeof rawEmail === "string" ? rawEmail.slice(0, 254) : "";

  const parsed = signInSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { error: "invalid_input", email };
  }

  // ponytail: no auth provider chosen yet (see agents/backend.md), so valid input is refused here.
  // Replace with the real credential check and redirect once auth is picked.
  return { error: "not_available", email };
}
