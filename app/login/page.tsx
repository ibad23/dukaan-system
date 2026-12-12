import type { Metadata } from "next";

import { LoginShowcase } from "@/components/login/login-showcase";
import { SignInForm } from "@/components/login/sign-in-form";

import { signInAction } from "./actions";

export const metadata: Metadata = {
  title: "Sign in · Dukaan",
};

export default function LoginPage() {
  return (
    <main className="grid min-h-screen flex-1 lg:grid-cols-2">
      <div className="hidden lg:block">
        <LoginShowcase />
      </div>
      <div className="relative flex flex-col items-center justify-center px-6 py-12">
        <SignInForm signIn={signInAction} />
        <p className="absolute bottom-12 text-caption text-muted-foreground">
          © 2026 Dukaan
        </p>
      </div>
    </main>
  );
}
