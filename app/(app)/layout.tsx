import { cookies } from "next/headers";
import type { CSSProperties } from "react";

import { AppSidebar } from "@/components/app-shell/app-sidebar";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";

// Figma: expanded sidebar 240px, collapsed 72px.
const SIDEBAR_SIZES = {
  "--sidebar-width": "240px",
  "--sidebar-width-icon": "72px",
} as CSSProperties;

export default async function AppLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  // The sidebar stores its open/collapsed choice in a cookie; read it so the first paint matches.
  const cookieStore = await cookies();
  const isSidebarOpen = cookieStore.get("sidebar_state")?.value !== "false";

  return (
    <SidebarProvider defaultOpen={isSidebarOpen} style={SIDEBAR_SIZES}>
      <AppSidebar />
      <SidebarInset className="bg-canvas">{children}</SidebarInset>
    </SidebarProvider>
  );
}
