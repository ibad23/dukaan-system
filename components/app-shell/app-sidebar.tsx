"use client";

import {
  ChevronsLeft,
  ChevronsRight,
  LayoutGrid,
  type LucideIcon,
  Package,
  ReceiptText,
  Truck,
  Users,
  Wallet,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { ROLE_BADGES } from "@/components/users/users.constants";
import type { Role } from "@/generated/prisma/client";

import type { SignOutAction } from "./app-shell.types";

interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
}

const NAV_ITEMS: NavItem[] = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutGrid },
  { href: "/products", label: "Products", icon: Package },
  { href: "/bills", label: "Bills", icon: ReceiptText },
  { href: "/purchases", label: "Purchases", icon: Truck },
  { href: "/finance", label: "Finance", icon: Wallet },
  { href: "/users", label: "Users", icon: Users },
];

interface AppSidebarProps {
  userName: string;
  role: Role;
  signOutAction: SignOutAction;
}

export function AppSidebar({ userName, role, signOutAction }: AppSidebarProps) {
  const pathname = usePathname();
  const { state, toggleSidebar } = useSidebar();
  const isCollapsed = state === "collapsed";
  const ToggleIcon = isCollapsed ? ChevronsRight : ChevronsLeft;

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="flex-row items-center justify-between px-4 pt-6 pb-5 group-data-[collapsible=icon]:flex-col group-data-[collapsible=icon]:gap-3">
        <div className="flex items-center gap-2.5 pl-3 group-data-[collapsible=icon]:pl-0">
          <div className="flex size-7 shrink-0 items-center justify-center rounded-md bg-primary text-body font-bold text-primary-foreground">
            D
          </div>
          <span className="text-h3 font-semibold group-data-[collapsible=icon]:hidden">
            Dukaan
          </span>
        </div>
        <button
          type="button"
          onClick={toggleSidebar}
          aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          className="mr-1 flex size-7 items-center justify-center rounded-md border group-data-[collapsible=icon]:mr-0 hover:bg-subtle"
        >
          <ToggleIcon className="size-4" />
        </button>
      </SidebarHeader>

      <SidebarContent className="px-4 group-data-[collapsible=icon]:px-4">
        <SidebarMenu className="gap-1">
          {NAV_ITEMS.map(({ href, label, icon: Icon }) => (
            <SidebarMenuItem key={href}>
              <SidebarMenuButton
                asChild
                isActive={pathname.startsWith(href)}
                tooltip={label}
                className="h-9 gap-2.5 rounded-lg px-3 text-body text-muted-foreground group-data-[collapsible=icon]:size-10! group-data-[collapsible=icon]:justify-center data-active:bg-subtle data-active:font-semibold data-active:text-foreground"
              >
                <Link href={href}>
                  <Icon />
                  <span>{label}</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarContent>

      <SidebarFooter className="px-4 pb-6 group-data-[collapsible=icon]:items-center">
        <div className="flex flex-col gap-0.5 pl-3 group-data-[collapsible=icon]:hidden">
          <span className="truncate text-small font-medium">
            {userName} · {ROLE_BADGES[role].label}
          </span>
          <form action={signOutAction}>
            <button
              type="submit"
              className="text-caption text-muted-foreground hover:text-foreground"
            >
              Log out
            </button>
          </form>
        </div>
        <div
          aria-hidden
          className="hidden size-8 items-center justify-center rounded-full bg-subtle text-small font-medium group-data-[collapsible=icon]:flex"
        >
          {userName.charAt(0).toUpperCase()}
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
