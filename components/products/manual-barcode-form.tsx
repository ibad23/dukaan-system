"use client";

import { type FormEvent, useState } from "react";

interface ManualBarcodeFormProps {
  onSubmitBarcode: (barcode: string) => void;
  isPending: boolean;
}

/**
 * Typing a code does the same as scanning it: for products without a barcode, or
 * when no scanner is at hand. A scan while this field is focused also lands here.
 */
export function ManualBarcodeForm({
  onSubmitBarcode,
  isPending,
}: ManualBarcodeFormProps) {
  const [barcode, setBarcode] = useState("");

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = barcode.trim();
    if (!trimmed) {
      return;
    }
    onSubmitBarcode(trimmed);
    setBarcode("");
  };

  return (
    <form onSubmit={handleSubmit} className="flex items-center gap-2">
      <label htmlFor="manual-barcode" className="sr-only">
        Barcode
      </label>
      <input
        id="manual-barcode"
        value={barcode}
        onChange={(event) => setBarcode(event.target.value)}
        placeholder="Type a barcode"
        maxLength={64}
        pattern="\S+"
        title="Barcodes have no spaces"
        autoComplete="off"
        className="w-48 rounded border px-2 py-1.5 font-mono text-sm"
      />
      <button
        type="submit"
        disabled={isPending || !barcode.trim()}
        className="rounded border px-3 py-1.5 text-sm hover:bg-gray-50 disabled:opacity-50"
      >
        Add
      </button>
    </form>
  );
}
