"use client";

import { useActionState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import { SIGN_IN_ERROR_MESSAGES } from "./login.constants";
import type { SignInAction, SignInState } from "./login.types";

const INITIAL_STATE: SignInState = {};

interface SignInFormProps {
  signIn: SignInAction;
}

export function SignInForm({ signIn }: SignInFormProps) {
  const [state, formAction, isPending] = useActionState(signIn, INITIAL_STATE);
  const isCredentialError =
    state.error === "invalid_input" || state.error === "invalid_credentials";

  return (
    <form
      action={formAction}
      className="flex w-full max-w-[380px] flex-col gap-5"
    >
      <div className="flex flex-col gap-2">
        <h1 className="text-display font-semibold">Welcome back</h1>
        <p className="text-body text-muted-foreground">
          Sign in with the account your shop admin made for you.
        </p>
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="user-name" className="text-small">
          User name
        </Label>
        <Input
          id="user-name"
          name="userName"
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          defaultValue={state.userName}
          required
          aria-invalid={isCredentialError || undefined}
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="password" className="text-small">
          Password
        </Label>
        <Input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          aria-invalid={isCredentialError || undefined}
        />
      </div>

      {state.error && (
        <p role="alert" className="text-small text-destructive">
          {SIGN_IN_ERROR_MESSAGES[state.error]}
        </p>
      )}

      <Button type="submit" className="w-full" disabled={isPending}>
        {isPending ? "Signing in…" : "Sign in"}
      </Button>

      <p className="text-center text-caption text-muted-foreground">
        Forgot your password? Ask the admin to reset it.
      </p>
    </form>
  );
}
