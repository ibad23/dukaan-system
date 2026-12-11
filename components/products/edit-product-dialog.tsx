"use client";

import { useActionState, useEffect, useRef } from "react";

import type { Product } from "@/generated/prisma/client";

import { PRODUCT_ERROR_MESSAGES } from "./products.constants";
import type { ProductActionError, UpdateProductAction } from "./products.types";

interface EditProductDialogProps {
  product: Product;
  /** A just-added product also gets its opening quantity. */
  isNewProduct: boolean;
  updateProductAction: UpdateProductAction;
  onClose: () => void;
}

/** Number fields show blank for 0: leaving a field blank saves 0. */
const blankIfZero = (value: number) => (value === 0 ? "" : value);

export function EditProductDialog({
  product,
  isNewProduct,
  updateProductAction,
  onClose,
}: EditProductDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    dialogRef.current?.showModal();
  }, []);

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
    <dialog
      ref={dialogRef}
      onClose={onClose}
      aria-labelledby="edit-product-title"
      className="m-auto w-full max-w-md rounded-lg p-6 shadow-xl backdrop:bg-black/40"
    >
      <h2 id="edit-product-title" className="text-lg font-semibold">
        Product details
      </h2>
      <p className="mt-1 font-mono text-sm text-gray-600">{product.barcode}</p>

      <form action={submitAction} className="mt-4 flex flex-col gap-3">
        <input type="hidden" name="id" value={product.id} />
        <Field label="Name">
          <input
            name="name"
            defaultValue={product.name}
            maxLength={120}
            className="rounded border px-2 py-1.5"
          />
        </Field>
        {isNewProduct && (
          <Field label="Opening quantity">
            <WholeNumberInput
              name="openingQuantity"
              defaultValue={blankIfZero(product.quantity)}
            />
          </Field>
        )}
        <Field label="Wholesale price (Rs)">
          <WholeNumberInput
            name="wholesalePrice"
            defaultValue={blankIfZero(product.wholesalePrice)}
          />
        </Field>
        <Field label="Retail price (Rs)">
          <WholeNumberInput
            name="retailPrice"
            defaultValue={blankIfZero(product.retailPrice)}
          />
        </Field>
        <Field label="Low-stock threshold">
          <WholeNumberInput
            name="lowStockThreshold"
            defaultValue={blankIfZero(product.lowStockThreshold)}
          />
        </Field>

        {error && (
          <p role="alert" className="text-sm text-red-600">
            {PRODUCT_ERROR_MESSAGES[error]}
          </p>
        )}

        <div className="mt-2 flex justify-end gap-2">
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            className="rounded border px-3 py-1.5 hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isPending}
            className="rounded bg-black px-3 py-1.5 text-white disabled:opacity-50"
          >
            {isPending ? "Saving…" : "Save"}
          </button>
        </div>
      </form>
    </dialog>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="flex flex-col gap-1 text-sm">
      <span className="font-medium">{label}</span>
      {children}
    </label>
  );
}

function WholeNumberInput({
  name,
  defaultValue,
}: {
  name: string;
  defaultValue: number | string;
}) {
  return (
    <input
      type="number"
      name={name}
      defaultValue={defaultValue}
      min={0}
      step={1}
      inputMode="numeric"
      placeholder="0"
      className="rounded border px-2 py-1.5"
    />
  );
}
