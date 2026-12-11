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
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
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
          setEditingProduct(product);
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
    isEnabled: editingProduct === null,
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
      <header className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold">Products</h1>
        <ScannerStatus isReady={isReady} />
      </header>

      <div className="flex flex-wrap items-center gap-4">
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
        onEdit={setEditingProduct}
      />

      {editingProduct && (
        <EditProductDialog
          key={editingProduct.id}
          product={editingProduct}
          updateProductAction={updateProductAction}
          onClose={() => setEditingProduct(null)}
        />
      )}
    </section>
  );
}
