import type { Prisma, Product } from "@/generated/prisma/client";
import { db } from "@/server/db";

export function findLiveProducts(): Promise<Product[]> {
  return db.product.findMany({
    where: { deletedAt: null },
    orderBy: { createdAt: "desc" },
  });
}

export function findLiveProductById(id: string): Promise<Product | null> {
  return db.product.findFirst({ where: { id, deletedAt: null } });
}

export function findLiveProductByBarcode(
  barcode: string,
): Promise<Product | null> {
  return db.product.findFirst({ where: { barcode, deletedAt: null } });
}

/**
 * Inserts the product, or does nothing if a live product already has its barcode
 * (ON CONFLICT DO NOTHING on products_barcode_live_key). Returns null in that case.
 */
export async function insertProductUnlessBarcodeExists(
  data: Prisma.ProductCreateManyInput,
): Promise<Product | null> {
  const [product] = await db.product.createManyAndReturn({
    data: [data],
    skipDuplicates: true,
  });
  return product ?? null;
}

/** True once any sale or purchase line points at the product. */
export async function hasStockHistory(productId: string): Promise<boolean> {
  const product = await db.product.findFirst({
    where: {
      id: productId,
      OR: [{ saleItems: { some: {} } }, { purchaseItems: { some: {} } }],
    },
    select: { id: true },
  });
  return product !== null;
}

/** Returns null when no live product has this id. */
export async function updateLiveProduct({
  id,
  data,
}: {
  id: string;
  data: Prisma.ProductUpdateManyMutationInput;
}): Promise<Product | null> {
  const [product] = await db.product.updateManyAndReturn({
    where: { id, deletedAt: null },
    data,
  });
  return product ?? null;
}
