import type { Product } from "@/generated/prisma/client";

import type { StockStatus } from "./products.types";

const rupeeFormat = new Intl.NumberFormat("en-PK");

export function formatRupees(amount: number): string {
  return `PKR ${rupeeFormat.format(amount)}`;
}

/** Margin per item and as a share of the retail price, e.g. "PKR 18 · 30%". */
export function formatMargin({
  wholesalePrice,
  retailPrice,
}: Pick<Product, "wholesalePrice" | "retailPrice">): string {
  if (retailPrice === 0) {
    return "—";
  }
  const margin = retailPrice - wholesalePrice;
  const percent = Math.round((margin / retailPrice) * 100);
  return `${formatRupees(margin)} · ${percent}%`;
}

/** Inactive wins over stock; otherwise out at 0, low at or below the threshold. */
export function getStockStatus(
  product: Pick<Product, "isActive" | "quantity" | "lowStockThreshold">,
): StockStatus {
  if (!product.isActive) {
    return "inactive";
  }
  if (product.quantity === 0) {
    return "out";
  }
  if (product.quantity <= product.lowStockThreshold) {
    return "low";
  }
  return "active";
}
