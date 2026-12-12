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
import { Switch } from "@/components/ui/switch";
import type { Product } from "@/generated/prisma/client";

import { PRODUCT_ERROR_MESSAGES } from "./products.constants";
import type { ProductActionError, UpdateProductAction } from "./products.types";

interface EditProductDialogProps {
  product: Product;
  updateProductAction: UpdateProductAction;
  onClose: () => void;
}

/** Number fields show blank for 0: leaving a field blank saves 0. */
const blankIfZero = (value: number) => (value === 0 ? "" : value);

const NUMBER_FIELDS = [
  { name: "quantity", label: "Opening quantity" },
  { name: "wholesalePrice", label: "Wholesale price (PKR)" },
  { name: "retailPrice", label: "Retail price (PKR)" },
  { name: "lowStockThreshold", label: "Low-stock threshold" },
] as const;

export function EditProductDialog({
  product,
  updateProductAction,
  onClose,
}: EditProductDialogProps) {
  const [error, submitAction, isPending] = useActionState<
    ProductActionError | null,
    FormData
  >(async (_previousError, formData) => {
    const result = await updateProductAction(formData);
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
          <DialogTitle>Product details</DialogTitle>
          <DialogDescription className="tabular-nums">
            {product.barcode}
          </DialogDescription>
        </DialogHeader>

        <form action={submitAction} className="flex flex-col gap-4">
          <input type="hidden" name="id" value={product.id} />
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="product-name" className="text-small">
              Name
            </Label>
            <Input
              id="product-name"
              name="name"
              defaultValue={product.name}
              maxLength={120}
              autoFocus
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            {NUMBER_FIELDS.map((field) => (
              <div key={field.name} className="flex flex-col gap-1.5">
                <Label htmlFor={`product-${field.name}`} className="text-small">
                  {field.label}
                </Label>
                <Input
                  id={`product-${field.name}`}
                  type="number"
                  name={field.name}
                  defaultValue={blankIfZero(product[field.name])}
                  min={0}
                  step={1}
                  inputMode="numeric"
                  placeholder="0"
                />
              </div>
            ))}
          </div>

          <Label className="flex items-center gap-3 font-normal">
            <Switch name="isActive" defaultChecked={product.isActive} />
            <span className="flex flex-col">
              <span className="font-medium">Active</span>
              <span className="text-small text-muted-foreground">
                Inactive products can&apos;t be sold.
              </span>
            </span>
          </Label>

          {error && (
            <p role="alert" className="text-small text-destructive">
              {PRODUCT_ERROR_MESSAGES[error]}
            </p>
          )}

          <DialogFooter>
            <DialogClose asChild>
              <Button type="button" variant="outline">
                Cancel
              </Button>
            </DialogClose>
            <Button type="submit" disabled={isPending}>
              {isPending ? "Saving…" : "Save"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
