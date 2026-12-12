"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { ADMIN_ONLY, findActionAccessError } from "@/app/access";
import type { ProductActionResult } from "@/components/products/products.types";
import type { Product } from "@/generated/prisma/client";
import {
  registerScannedBarcode,
  updateProductDetails,
} from "@/server/services/product.service";
import type { ScanResult } from "@/server/services/product.types";

const PRODUCTS_PATH = "/products";
const MAX_MONEY = 10_000_000;
const MAX_THRESHOLD = 100_000;
const MAX_QUANTITY = 1_000_000;

const barcodeSchema = z
  .string()
  .trim()
  .min(1)
  .max(64)
  .regex(/^\S+$/, "Barcodes have no spaces");

/** A blank form field means "use the default", so it parses as undefined. */
const blankAsUndefined = <T extends z.ZodType>(schema: T) =>
  z.preprocess(
    (value) =>
      typeof value === "string" && value.trim() === "" ? undefined : value,
    schema.optional(),
  );

const wholeNumber = (max: number) => z.coerce.number().int().min(0).max(max);

const updateProductSchema = z.object({
  id: z.uuid(),
  name: blankAsUndefined(z.string().trim().max(120)),
  wholesalePrice: blankAsUndefined(wholeNumber(MAX_MONEY)),
  retailPrice: blankAsUndefined(wholeNumber(MAX_MONEY)),
  lowStockThreshold: blankAsUndefined(wholeNumber(MAX_THRESHOLD)),
  quantity: blankAsUndefined(wholeNumber(MAX_QUANTITY)),
  // A checkbox sends "on" when ticked and nothing when not.
  isActive: z.preprocess((value) => value === "on", z.boolean()),
});

export async function scanBarcodeAction(
  barcode: string,
): Promise<ProductActionResult<ScanResult>> {
  const accessError = await findActionAccessError(ADMIN_ONLY);
  if (accessError) {
    return { isOk: false, error: accessError };
  }

  const parsed = barcodeSchema.safeParse(barcode);
  if (!parsed.success) {
    return { isOk: false, error: "invalid_input" };
  }

  try {
    const result = await registerScannedBarcode(parsed.data);
    if (result.outcome === "created") {
      revalidatePath(PRODUCTS_PATH);
    }
    return { isOk: true, data: result };
  } catch (error) {
    console.error("scanBarcodeAction failed", error);
    return { isOk: false, error: "unexpected" };
  }
}

export async function updateProductAction(
  formData: FormData,
): Promise<ProductActionResult<Product>> {
  const accessError = await findActionAccessError(ADMIN_ONLY);
  if (accessError) {
    return { isOk: false, error: accessError };
  }

  const parsed = updateProductSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { isOk: false, error: "invalid_input" };
  }

  const { id, ...details } = parsed.data;
  try {
    const result = await updateProductDetails({ id, details });
    if (result.outcome !== "updated") {
      return { isOk: false, error: result.outcome };
    }
    revalidatePath(PRODUCTS_PATH);
    return { isOk: true, data: result.product };
  } catch (error) {
    console.error("updateProductAction failed", error);
    return { isOk: false, error: "unexpected" };
  }
}
