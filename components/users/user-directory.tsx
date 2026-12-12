"use client";

import { useState } from "react";

import { PageHeader } from "@/components/app-shell/page-header";
import {
  type AppliedFilter,
  AppliedFilters,
} from "@/components/data-table/applied-filters";
import {
  FilterButton,
  FilterSection,
} from "@/components/data-table/filter-button";
import { SearchField } from "@/components/data-table/search-field";
import {
  PAGE_SIZE_OPTIONS,
  TableFooter,
} from "@/components/data-table/table-footer";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import type { UserSummary } from "@/server/services/user.types";

import { AddUserDialog } from "./add-user-dialog";
import { ResetPasswordDialog } from "./reset-password-dialog";
import { ROLE_BADGES, ROLE_OPTIONS } from "./users.constants";
import type {
  CreateUserAction,
  ResetPasswordAction,
  RoleFilter,
} from "./users.types";
import { UsersTable } from "./users-table";

interface UserDirectoryProps {
  users: UserSummary[];
  createUserAction: CreateUserAction;
  resetPasswordAction: ResetPasswordAction;
}

export function UserDirectory({
  users,
  createUserAction,
  resetPasswordAction,
}: UserDirectoryProps) {
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [resettingUser, setResettingUser] = useState<UserSummary | null>(null);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<RoleFilter>("any");
  const [pageIndex, setPageIndex] = useState(0);
  const [pageSize, setPageSize] = useState(PAGE_SIZE_OPTIONS[0]);

  const query = search.trim().toLowerCase();
  const filteredUsers = users.filter(
    (user) =>
      (roleFilter === "any" || user.role === roleFilter) &&
      user.userName.toLowerCase().includes(query),
  );
  const lastPageIndex = Math.max(
    0,
    Math.ceil(filteredUsers.length / pageSize) - 1,
  );
  const currentPageIndex = Math.min(pageIndex, lastPageIndex);
  const pageUsers = filteredUsers.slice(
    currentPageIndex * pageSize,
    (currentPageIndex + 1) * pageSize,
  );

  const changeRoleFilter = (nextFilter: RoleFilter) => {
    setRoleFilter(nextFilter);
    setPageIndex(0);
  };

  const appliedFilters: AppliedFilter[] =
    roleFilter === "any"
      ? []
      : [
          {
            label: `Role: ${ROLE_BADGES[roleFilter].label}`,
            onRemove: () => changeRoleFilter("any"),
          },
        ];

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title="Users"
        description="Who can log in, and whether they are an admin or a salesperson"
        actions={<Button onClick={() => setIsAddOpen(true)}>Add user</Button>}
      />

      <div className="flex items-center gap-3">
        <SearchField
          aria-label="Search users"
          placeholder="Search by name"
          value={search}
          onChange={(event) => {
            setSearch(event.target.value);
            setPageIndex(0);
          }}
          className="flex-1"
        />
        <FilterButton
          activeCount={appliedFilters.length}
          onReset={() => changeRoleFilter("any")}
        >
          <FilterSection legend="Role">
            <RadioGroup
              value={roleFilter}
              onValueChange={(value) => changeRoleFilter(value as RoleFilter)}
            >
              <Label className="font-normal">
                <RadioGroupItem value="any" />
                Any
              </Label>
              {ROLE_OPTIONS.map((option) => (
                <Label key={option.value} className="font-normal">
                  <RadioGroupItem value={option.value} />
                  {option.label}
                </Label>
              ))}
            </RadioGroup>
          </FilterSection>
        </FilterButton>
      </div>

      <AppliedFilters
        filters={appliedFilters}
        onClearAll={() => changeRoleFilter("any")}
      />

      <UsersTable
        users={pageUsers}
        emptyMessage={
          users.length === 0
            ? "No users yet. Add the first one."
            : "No users match your search or filters."
        }
        onResetPassword={setResettingUser}
      />

      <TableFooter
        pageIndex={currentPageIndex}
        pageSize={pageSize}
        totalRows={filteredUsers.length}
        onPageIndexChange={setPageIndex}
        onPageSizeChange={(size) => {
          setPageSize(size);
          setPageIndex(0);
        }}
      />

      <p className="text-caption text-muted-foreground">
        No public sign-up: only an admin creates accounts. Deactivated users
        cannot log in, but their past bills keep their name.
      </p>

      {isAddOpen && (
        <AddUserDialog
          createUserAction={createUserAction}
          onClose={() => setIsAddOpen(false)}
        />
      )}
      {resettingUser && (
        <ResetPasswordDialog
          key={resettingUser.id}
          user={resettingUser}
          resetPasswordAction={resetPasswordAction}
          onClose={() => setResettingUser(null)}
        />
      )}
    </div>
  );
}
