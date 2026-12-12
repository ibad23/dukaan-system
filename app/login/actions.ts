"use server";

import { redirect } from "next/navigation";
import { z } from "zod";

import { HOME_PATH, LOGIN_PATH } from "@/app/access";
import type { SignInState } from "@/components/login/login.types";
import {
  MAX_USER_NAME_LENGTH,
  USER_NAME_PATTERN,
} from "@/components/users/users.constants";
import { signIn, signOut } from "@/server/services/auth.service";

const signInSchema = z.object({
  userName: z.string().trim().toLowerCase().min(1).max(MAX_USER_NAME_LENGTH),
  password: z.string().min(1).max(200),
});

// Public by design: this is the sign-in endpoint, so it runs before anyone has a session.
export async function signInAction(
  _previousState: SignInState,
  formData: FormData,
): Promise<SignInState> {
  const rawUserName = formData.get("userName");
  const userName =
    typeof rawUserName === "string"
      ? rawUserName.slice(0, MAX_USER_NAME_LENGTH)
      : "";

  const parsed = signInSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { error: "invalid_input", userName };
  }
  // No account can have a user name outside the pattern, so it is simply a wrong one.
  if (!USER_NAME_PATTERN.test(parsed.data.userName)) {
    return { error: "invalid_credentials", userName };
  }

  try {
    const outcome = await signIn(parsed.data);
    if (outcome === "invalid_credentials") {
      return { error: "invalid_credentials", userName };
    }
    if (outcome === "rate_limited") {
      return { error: "too_many_attempts", userName };
    }
  } catch (error) {
    console.error("signInAction failed", error);
    return { error: "unexpected", userName };
  }

  redirect(HOME_PATH);
}

// Public by design: signing out without a session does nothing.
export async function signOutAction(): Promise<void> {
  try {
    await signOut();
  } catch (error) {
    console.error("signOutAction failed", error);
  }
  redirect(LOGIN_PATH);
}
