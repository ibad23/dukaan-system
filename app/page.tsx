import { redirect } from "next/navigation";

import { LOGIN_PATH } from "@/app/access";
import { signOutAction } from "@/app/login/actions";
import { Button } from "@/components/ui/button";
import { ROLE_BADGES } from "@/components/users/users.constants";
import { WelcomeMessage } from "@/components/welcome-message";
import { getSessionUser } from "@/server/services/auth.service";

const ADMIN_HOME_PATH = "/products";

/** Where everyone lands after logging in. Sends each role on to its first screen. */
export default async function Home() {
  const user = await getSessionUser();
  if (!user) {
    redirect(LOGIN_PATH);
  }
  if (user.role === "admin") {
    redirect(ADMIN_HOME_PATH);
  }

  // ponytail: no screens exist yet for the other roles (sales and warehouse come later),
  // so they stay here. Redirect them to their first screen once it is built.
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4">
      <WelcomeMessage />
      <p className="text-body text-muted-foreground">
        Signed in as {user.userName} ({ROLE_BADGES[user.role].label}). There are
        no screens for your role yet.
      </p>
      <form action={signOutAction}>
        <Button type="submit" variant="outline">
          Log out
        </Button>
      </form>
    </main>
  );
}
