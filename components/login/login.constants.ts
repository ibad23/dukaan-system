import type { SignInError } from "./login.types";

export const SIGN_IN_ERROR_MESSAGES: Record<SignInError, string> = {
  invalid_input: "Enter your email and password.",
  not_available: "Signing in isn't switched on yet. Please try again later.",
  unexpected: "Something went wrong. Please try again.",
};
