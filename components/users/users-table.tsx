"use client";

import { EllipsisVertical } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { UserSummary } from "@/server/services/user.types";

import { ROLE_BADGES } from "./users.constants";

interface UsersTableProps {
  users: UserSummary[];
  emptyMessage: string;
  onResetPassword: (user: UserSummary) => void;
}

// Column widths follow the Figma table; Name takes the rest.
export function UsersTable({
  users,
  emptyMessage,
  onResetPassword,
}: UsersTableProps) {
  return (
    <Table className="table-fixed">
      <TableHeader>
        <TableRow>
          <TableHead>Name</TableHead>
          <TableHead className="w-56">Email</TableHead>
          <TableHead className="w-32">Role</TableHead>
          <TableHead className="w-32">Status</TableHead>
          <TableHead className="w-16">
            <span className="sr-only">Actions</span>
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {users.length === 0 ? (
          <TableRow className="hover:bg-transparent">
            <TableCell
              colSpan={5}
              className="h-24 text-center text-muted-foreground"
            >
              {emptyMessage}
            </TableCell>
          </TableRow>
        ) : (
          users.map((user) => {
            const role = ROLE_BADGES[user.role];
            return (
              <TableRow key={user.id}>
                <TableCell className="truncate font-medium">
                  {user.userName}
                </TableCell>
                {/* ponytail: the users table has no email column yet; shows a dash until it does. */}
                <TableCell className="text-muted-foreground">—</TableCell>
                <TableCell>
                  <Badge variant={role.variant}>{role.label}</Badge>
                </TableCell>
                <TableCell>
                  {/* ponytail: no active flag in the schema yet, so every live user is Active. */}
                  <Badge variant="success">Active</Badge>
                </TableCell>
                <TableCell className="text-right">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="size-8 rounded-md data-[state=open]:bg-subtle"
                        aria-label={`Actions for ${user.userName}`}
                      >
                        <EllipsisVertical />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-44">
                      <DropdownMenuItem onSelect={() => onResetPassword(user)}>
                        Reset password
                      </DropdownMenuItem>
                      <DropdownMenuItem disabled>Deactivate</DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            );
          })
        )}
      </TableBody>
    </Table>
  );
}
