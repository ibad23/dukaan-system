import type { Product } from "@/generated/prisma/client";
import type { ScanResult } from "@/server/services/product.types";

export type ProductActionError =
  "invalid_input" | "not_found" | "quantity_locked" | "unexpected";

export type ProductActionResult<T> =
  { isOk: true; data: T } | { isOk: false; error: ProductActionError };

export type ScanBarcodeAction = (
  barcode: string,
) => Promise<ProductActionResult<ScanResult>>;

/**
 * Form fields: id, name, wholesalePrice, retailPrice, lowStockThreshold, and
 * openingQuantity (only for a product that was just added).
 */
export type UpdateProductAction = (
  formData: FormData,
) => Promise<ProductActionResult<Product>>;

export type ScanFeedbackTone = "success" | "info" | "error";

export interface ScanFeedback {
  tone: ScanFeedbackTone;
  message: string;
}
