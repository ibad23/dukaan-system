"use client";

import { useActionState } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { UserSummary } from "@/server/services/user.types";

import { MIN_PASSWORD_LENGTH, USER_ERROR_MESSAGES } from "./users.constants";
import type { ResetPasswordAction, UserActionError } from "./users.types";

interface ResetPasswordDialogProps {
  user: UserSummary;
  resetPasswordAction: ResetPasswordAction;
  onClose: () => void;
}

export function ResetPasswordDialog({
  user,
  resetPasswordAction,
  onClose,
}: ResetPasswordDialogProps) {
  const [error, submitAction, isPending] = useActionState<
    UserActionError | null,
    FormData
  >(async (_previousError, formData) => {
    const result = await resetPasswordAction(formData);
    if (!result.isOk) {
      return result.error;
    }
    onClose();
    return null;
  }, null);

  return (
    <Dialog open onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Reset password</DialogTitle>
          <DialogDescription>
            Set a new password for {user.userName}. Their old password stops
            working straight away.
          </DialogDescription>
        </DialogHeader>

        <form action={submitAction} className="flex flex-col gap-4">
          <input type="hidden" name="id" value={user.id} />
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="new-password" className="text-small">
              New password
            </Label>
            <Input
              id="new-password"
              name="password"
              type="password"
              minLength={MIN_PASSWORD_LENGTH}
              maxLength={200}
              autoComplete="new-password"
              required
              autoFocus
            />
          </div>

          {error && (
            <p role="alert" className="text-small text-destructive">
              {USER_ERROR_MESSAGES[error]}
            </p>
          )}

          <DialogFooter>
            <DialogClose asChild>
              <Button type="button" variant="outline">
                Cancel
              </Button>
            </DialogClose>
            <Button type="submit" disabled={isPending}>
              {isPending ? "Saving…" : "Reset password"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
