import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { HOME_PATH } from "@/app/access";
import { LoginShowcase } from "@/components/login/login-showcase";
import { SignInForm } from "@/components/login/sign-in-form";
import { getSessionUser } from "@/server/services/auth.service";

import { signInAction } from "./actions";

export const metadata: Metadata = {
  title: "Sign in · Dukaan",
};

export default async function LoginPage() {
  // Public by design. Someone already signed in goes straight to their home page.
  if (await getSessionUser()) {
    redirect(HOME_PATH);
  }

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
