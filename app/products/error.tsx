"use client";

import { PRODUCT_ERROR_MESSAGES } from "@/components/products/products.constants";

export default function ProductsError({
  unstable_retry,
}: {
  unstable_retry: () => void;
}) {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 p-6">
      <p className="text-red-600">{PRODUCT_ERROR_MESSAGES.unexpected}</p>
      <button
        type="button"
        onClick={unstable_retry}
        className="rounded border px-3 py-1.5 hover:bg-gray-50"
      >
        Try again
      </button>
    </main>
  );
}
