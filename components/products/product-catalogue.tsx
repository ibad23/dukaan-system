"use client";

import { useEffect, useState, useTransition } from "react";

import { ScannerStatus } from "@/components/scanner/scanner-status";
import { useBarcodeScanner } from "@/components/scanner/use-barcode-scanner";
import type { Product } from "@/generated/prisma/client";

import { EditProductDialog } from "./edit-product-dialog";
import { ManualBarcodeForm } from "./manual-barcode-form";
import { PRODUCT_ERROR_MESSAGES, SCAN_MESSAGES } from "./products.constants";
import type {
  ScanBarcodeAction,
  ScanFeedback,
  ScanFeedbackTone,
  UpdateProductAction,
} from "./products.types";
import { productRowId, ProductsTable } from "./products-table";

interface ProductCatalogueProps {
  products: Product[];
  scanBarcodeAction: ScanBarcodeAction;
  updateProductAction: UpdateProductAction;
}

interface EditingProduct {
  product: Product;
  isNewProduct: boolean;
}

const FEEDBACK_TONE_CLASSES: Record<ScanFeedbackTone, string> = {
  success: "text-green-700",
  info: "text-gray-700",
  error: "text-red-600",
};

export function ProductCatalogue({
  products,
  scanBarcodeAction,
  updateProductAction,
}: ProductCatalogueProps) {
  const [editing, setEditing] = useState<EditingProduct | null>(null);
  const [highlightedProductId, setHighlightedProductId] = useState<
    string | null
  >(null);
  const [feedback, setFeedback] = useState<ScanFeedback | null>(null);
  const [isScanPending, startScanTransition] = useTransition();

  /** Scanned and typed barcodes go through the same path. */
  const submitBarcode = (barcode: string) => {
    startScanTransition(async () => {
      const result = await scanBarcodeAction(barcode);
      startScanTransition(() => {
        if (!result.isOk) {
          setFeedback({
            tone: "error",
            message:
              result.error === "invalid_input"
                ? SCAN_MESSAGES.invalid
                : PRODUCT_ERROR_MESSAGES[result.error],
          });
          return;
        }

        const { outcome, product } = result.data;
        setHighlightedProductId(product.id);
        if (outcome === "created") {
          setFeedback({
            tone: "success",
            message: SCAN_MESSAGES.created(barcode),
          });
          setEditing({ product, isNewProduct: true });
        } else {
          setFeedback({
            tone: "info",
            message: SCAN_MESSAGES.existing(barcode),
          });
        }
      });
    });
  };

  const { isReady } = useBarcodeScanner({
    onScan: submitBarcode,
    isEnabled: editing === null,
  });

  useEffect(() => {
    if (highlightedProductId) {
      document
        .getElementById(productRowId(highlightedProductId))
        ?.scrollIntoView({ block: "nearest" });
    }
  }, [highlightedProductId, products]);

  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-4">
        <ScannerStatus isReady={isReady} />
        <ManualBarcodeForm
          onSubmitBarcode={submitBarcode}
          isPending={isScanPending}
        />
        <p aria-live="polite" className="text-sm">
          {isScanPending ? (
            <span className="text-gray-600">Saving…</span>
          ) : (
            feedback && (
              <span className={FEEDBACK_TONE_CLASSES[feedback.tone]}>
                {feedback.message}
              </span>
            )
          )}
        </p>
      </div>

      <ProductsTable
        products={products}
        highlightedProductId={highlightedProductId}
        onEdit={(product) => setEditing({ product, isNewProduct: false })}
      />

      {editing && (
        <EditProductDialog
          key={editing.product.id}
          product={editing.product}
          isNewProduct={editing.isNewProduct}
          updateProductAction={updateProductAction}
          onClose={() => setEditing(null)}
        />
      )}
    </section>
  );
}
