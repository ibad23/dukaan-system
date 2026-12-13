import type {
  ProductActionError,
  ProductFilters,
  StockStatus,
} from "./products.types";

export const PRODUCT_ERROR_MESSAGES: Record<ProductActionError, string> = {
  invalid_input:
    "Some values are not valid. Prices and threshold must be whole numbers of 0 or more.",
  not_found: "This product no longer exists. Refresh the page.",
  quantity_locked:
    "Quantity can't be changed after the product has sales or purchases.",
  signed_out: "You have been logged out. Log in again.",
  forbidden: "Only an admin can do this.",
  unexpected: "Something went wrong. Please try again.",
};

export const SCAN_MESSAGES = {
  created: (barcode: string) => `Added ${barcode}. Fill in its details.`,
  existing: (barcode: string) => `${barcode} is already in the catalogue.`,
  invalid: "That is not a valid barcode. Please try again.",
} as const;

/** The list opens on active products only, as in the Figma design. */
export const DEFAULT_PRODUCT_FILTERS: ProductFilters = {
  isActiveShown: true,
  isInactiveShown: false,
  stockLevel: "any",
};

export const STOCK_STATUS_BADGES: Record<
  StockStatus,
  { label: string; variant: "success" | "warning" | "danger" | "secondary" }
> = {
  active: { label: "Active", variant: "success" },
  low: { label: "Low", variant: "warning" },
  out: { label: "Out", variant: "danger" },
  inactive: { label: "Deactivated", variant: "secondary" },
};

export const STOCK_LEVEL_CHIP_LABELS = {
  low: "Stock: Low",
  out: "Stock: Out",
} as const;
