"use client";

import { Button } from "@/components/ui/button";
import { USER_ERROR_MESSAGES } from "@/components/users/users.constants";

export default function UsersError({
  unstable_retry,
}: {
  unstable_retry: () => void;
}) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-4 p-6">
      <p className="text-body text-destructive">
        {USER_ERROR_MESSAGES.unexpected}
      </p>
      <Button variant="outline" onClick={unstable_retry}>
        Try again
      </Button>
    </div>
  );
}
