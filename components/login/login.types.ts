export type SignInError = "invalid_input" | "not_available" | "unexpected";

export interface SignInState {
  error?: SignInError;
  /** Echoed back so the email field survives a failed attempt. */
  email?: string;
}

/** Form fields: email, password. */
export type SignInAction = (
  previousState: SignInState,
  formData: FormData,
) => Promise<SignInState>;
