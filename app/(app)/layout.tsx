import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { CSSProperties } from "react";

import { LOGIN_PATH } from "@/app/access";
import { signOutAction } from "@/app/login/actions";
import { AppSidebar } from "@/components/app-shell/app-sidebar";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { getSessionUser } from "@/server/services/auth.service";

// Figma: expanded sidebar 240px, collapsed 72px.
const SIDEBAR_SIZES = {
  "--sidebar-width": "240px",
  "--sidebar-width-icon": "72px",
} as CSSProperties;

export default async function AppLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  // The sidebar shows who is signed in. Layouts do not re-run on every navigation, so
  // each page under this layout also checks the session and role itself.
  const user = await getSessionUser();
  if (!user) {
    redirect(LOGIN_PATH);
  }

  // The sidebar stores its open/collapsed choice in a cookie; read it so the first paint matches.
  const cookieStore = await cookies();
  const isSidebarOpen = cookieStore.get("sidebar_state")?.value !== "false";

  return (
    <SidebarProvider defaultOpen={isSidebarOpen} style={SIDEBAR_SIZES}>
      <AppSidebar
        userName={user.userName}
        role={user.role}
        signOutAction={signOutAction}
      />
      <SidebarInset className="bg-canvas">{children}</SidebarInset>
    </SidebarProvider>
  );
}
