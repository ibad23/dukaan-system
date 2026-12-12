import type { SignInError } from "./login.types";

export const SIGN_IN_ERROR_MESSAGES: Record<SignInError, string> = {
  invalid_input: "Enter your user name and password.",
  invalid_credentials: "Wrong user name or password.",
  too_many_attempts: "Too many attempts. Wait a minute, then try again.",
  unexpected: "Something went wrong. Please try again.",
};
