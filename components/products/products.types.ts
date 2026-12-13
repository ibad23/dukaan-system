import type { Product } from "@/generated/prisma/client";
import type { ScanResult } from "@/server/services/product.types";

export type ProductActionError =
  | "invalid_input"
  | "not_found"
  | "quantity_locked"
  | "signed_out"
  | "forbidden"
  | "unexpected";

export type ProductActionResult<T> =
  { isOk: true; data: T } | { isOk: false; error: ProductActionError };

export type ScanBarcodeAction = (
  barcode: string,
) => Promise<ProductActionResult<ScanResult>>;

/**
 * Form fields: id, name, quantity, wholesalePrice, retailPrice, lowStockThreshold,
 * isActive (checkbox).
 */
export type UpdateProductAction = (
  formData: FormData,
) => Promise<ProductActionResult<Product>>;

export type ScanFeedbackTone = "success" | "info" | "error";

export interface ScanFeedback {
  tone: ScanFeedbackTone;
  message: string;
}

export type StockStatus = "active" | "low" | "out" | "inactive";

export type StockLevelFilter = "any" | "low" | "out";

export interface ProductFilters {
  isActiveShown: boolean;
  isInactiveShown: boolean;
  stockLevel: StockLevelFilter;
}
