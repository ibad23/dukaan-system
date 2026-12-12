"use client";

import { type FormEvent, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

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
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="manual-barcode" className="text-small">
          Barcode
        </Label>
        <Input
          id="manual-barcode"
          value={barcode}
          onChange={(event) => setBarcode(event.target.value)}
          placeholder="Scan now or type the barcode"
          maxLength={64}
          pattern="\S+"
          title="Barcodes have no spaces"
          autoComplete="off"
          autoFocus
          className="tabular-nums"
        />
      </div>
      <Button
        type="submit"
        disabled={isPending || !barcode.trim()}
        className="self-end"
      >
        Add product
      </Button>
    </form>
  );
}
