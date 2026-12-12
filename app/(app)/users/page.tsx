import type { Metadata } from "next";

import { ADMIN_ONLY, requirePageAccess } from "@/app/access";
import { UserDirectory } from "@/components/users/user-directory";
import { listUsers } from "@/server/services/user.service";

import { createUserAction, resetPasswordAction } from "./actions";

export const metadata: Metadata = {
  title: "Users · Dukaan",
};

export default async function UsersPage() {
  await requirePageAccess(ADMIN_ONLY);
  const users = await listUsers();

  return (
    <div className="px-8 py-7">
      <UserDirectory
        users={users}
        createUserAction={createUserAction}
        resetPasswordAction={resetPasswordAction}
      />
    </div>
  );
}
