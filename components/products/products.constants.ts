import type { ProductActionError } from "./products.types";

export const PRODUCT_ERROR_MESSAGES: Record<ProductActionError, string> = {
  invalid_input:
    "Some values are not valid. Prices and threshold must be whole numbers of 0 or more.",
  not_found: "This product no longer exists. Refresh the page.",
  quantity_locked:
    "Opening quantity can't be changed after the product has sales or purchases.",
  unexpected: "Something went wrong. Please try again.",
};

export const SCAN_MESSAGES = {
  created: (barcode: string) => `Added ${barcode}. Fill in its details.`,
  existing: (barcode: string) => `${barcode} is already in the catalogue.`,
  invalid: "That scan was not a valid barcode. Please scan again.",
} as const;
