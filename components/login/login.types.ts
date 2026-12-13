export type SignInError =
  "invalid_input" | "invalid_credentials" | "too_many_attempts" | "unexpected";

export interface SignInState {
  error?: SignInError;
  /** Echoed back so the user name field survives a failed attempt. */
  userName?: string;
}

/** Form fields: userName, password. */
export type SignInAction = (
  previousState: SignInState,
  formData: FormData,
) => Promise<SignInState>;
