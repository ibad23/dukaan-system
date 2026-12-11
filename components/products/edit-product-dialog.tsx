"use client";

import { useActionState, useEffect, useRef } from "react";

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

export function EditProductDialog({
  product,
  updateProductAction,
  onClose,
}: EditProductDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const nameInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    dialogRef.current?.showModal();
    nameInputRef.current?.focus();
  }, []);

  /** Fires the dialog's close event, which calls onClose. */
  const closeDialog = () => dialogRef.current?.close();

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
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 id="edit-product-title" className="text-lg font-semibold">
            Product details
          </h2>
          <p className="mt-1 font-mono text-sm text-gray-600">
            {product.barcode}
          </p>
        </div>
        <button
          type="button"
          aria-label="Close"
          onClick={closeDialog}
          className="-m-1 rounded p-1 text-gray-500 hover:bg-gray-100 hover:text-gray-900"
        >
          <svg
            aria-hidden
            viewBox="0 0 20 20"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
            className="size-5"
          >
            <path d="M5 5l10 10M15 5L5 15" />
          </svg>
        </button>
      </div>

      <form action={submitAction} className="mt-4 flex flex-col gap-3">
        <input type="hidden" name="id" value={product.id} />
        <Field label="Name">
          <input
            name="name"
            defaultValue={product.name}
            ref={nameInputRef}
            maxLength={120}
            className="rounded border px-2 py-1.5"
          />
        </Field>
        <Field label="Opening quantity">
          <WholeNumberInput
            name="quantity"
            defaultValue={blankIfZero(product.quantity)}
          />
        </Field>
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

        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            name="isActive"
            defaultChecked={product.isActive}
            className="size-4"
          />
          <span className="font-medium">Active</span>
          <span className="text-gray-600">
            (inactive products can&apos;t be sold)
          </span>
        </label>

        {error && (
          <p role="alert" className="text-sm text-red-600">
            {PRODUCT_ERROR_MESSAGES[error]}
          </p>
        )}

        <div className="mt-2 flex justify-end gap-2">
          <button
            type="button"
            onClick={closeDialog}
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
