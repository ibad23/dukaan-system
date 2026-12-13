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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import {
  MAX_USER_NAME_LENGTH,
  MIN_PASSWORD_LENGTH,
  ROLE_OPTIONS,
  USER_ERROR_MESSAGES,
  USER_NAME_HINT,
} from "./users.constants";
import type { CreateUserAction, UserActionError } from "./users.types";

interface AddUserDialogProps {
  createUserAction: CreateUserAction;
  onClose: () => void;
}

export function AddUserDialog({
  createUserAction,
  onClose,
}: AddUserDialogProps) {
  const [error, submitAction, isPending] = useActionState<
    UserActionError | null,
    FormData
  >(async (_previousError, formData) => {
    const result = await createUserAction(formData);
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
          <DialogTitle>Add user</DialogTitle>
          <DialogDescription>
            They log in with this user name and password. Share the password
            with them in person.
          </DialogDescription>
        </DialogHeader>

        <form action={submitAction} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="user-name" className="text-small">
              User name
            </Label>
            <Input
              id="user-name"
              name="userName"
              maxLength={MAX_USER_NAME_LENGTH}
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
              aria-describedby="user-name-hint"
              required
              autoFocus
            />
            <p
              id="user-name-hint"
              className="text-caption text-muted-foreground"
            >
              {USER_NAME_HINT}
            </p>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="user-password" className="text-small">
                Password
              </Label>
              <Input
                id="user-password"
                name="password"
                type="password"
                minLength={MIN_PASSWORD_LENGTH}
                maxLength={200}
                autoComplete="new-password"
                required
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="user-role" className="text-small">
                Role
              </Label>
              <Select name="role" defaultValue="salesperson">
                <SelectTrigger id="user-role" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {ROLE_OPTIONS.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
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
              {isPending ? "Adding…" : "Add user"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
