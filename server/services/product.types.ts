import type { Product } from "@/generated/prisma/client";

export type ScanOutcome = "created" | "existing";

export interface ScanResult {
  outcome: ScanOutcome;
  product: Product;
}

/** Editable product fields. A missing value falls back to its default. */
export interface ProductDetailsInput {
  name?: string;
  quantity?: number;
  wholesalePrice?: number;
  retailPrice?: number;
  lowStockThreshold?: number;
  /** Inactive products stay in the catalogue but can't be added to new sales. */
  isActive?: boolean;
}

export type UpdateProductResult =
  | { outcome: "updated"; product: Product }
  | { outcome: "not_found" }
  /** Quantity can't be changed once the product has sales or purchases. */
  | { outcome: "quantity_locked" };
