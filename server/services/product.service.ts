import type { Product } from "@/generated/prisma/client";
import {
  findLiveProductByBarcode,
  findLiveProducts,
  hasStockHistory,
  insertProductUnlessBarcodeExists,
  updateLiveProduct,
} from "@/server/repositories/product.repository";

import type {
  ProductDetailsInput,
  ScanResult,
  UpdateProductResult,
} from "./product.types";

const DEFAULT_PRODUCT_NAME = "Unnamed product";

export function listProducts(): Promise<Product[]> {
  return findLiveProducts();
}

/**
 * A scanned barcode creates a product with default details, or returns the existing
 * one unchanged. Quantity is never changed here: it moves only through sales,
 * purchases and stock adjustments (PRD FR-2.4).
 */
export async function registerScannedBarcode(
  barcode: string,
): Promise<ScanResult> {
  const created = await insertProductUnlessBarcodeExists({
    barcode,
    ...withDefaults({}),
  });
  if (created) {
    return { outcome: "created", product: created };
  }

  const existing = await findLiveProductByBarcode(barcode);
  if (!existing) {
    throw new Error(`Barcode ${barcode} conflicted but no live product has it`);
  }
  return { outcome: "existing", product: existing };
}

/**
 * Saves the product's details. An opening quantity may be set only while the
 * product has no sales or purchases; after that, quantity moves only through them
 * (PRD FR-2.4). Leaving it out keeps the current quantity.
 */
export async function updateProductDetails({
  id,
  details,
  openingQuantity,
}: {
  id: string;
  details: ProductDetailsInput;
  openingQuantity?: number;
}): Promise<UpdateProductResult> {
  if (openingQuantity !== undefined && (await hasStockHistory(id))) {
    return { outcome: "quantity_locked" };
  }

  const product = await updateLiveProduct({
    id,
    data: { ...withDefaults(details), quantity: openingQuantity },
  });
  return product ? { outcome: "updated", product } : { outcome: "not_found" };
}

function withDefaults(
  details: ProductDetailsInput,
): Required<ProductDetailsInput> {
  return {
    name: details.name || DEFAULT_PRODUCT_NAME,
    wholesalePrice: details.wholesalePrice ?? 0,
    retailPrice: details.retailPrice ?? 0,
    lowStockThreshold: details.lowStockThreshold ?? 0,
  };
}
