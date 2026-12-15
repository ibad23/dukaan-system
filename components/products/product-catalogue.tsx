"use client";

import { useEffect, useState, useTransition } from "react";

import { PageHeader } from "@/components/app-shell/page-header";
import {
  type AppliedFilter,
  AppliedFilters,
} from "@/components/data-table/applied-filters";
import { SearchField } from "@/components/data-table/search-field";
import {
  PAGE_SIZE_OPTIONS,
  TableFooter,
} from "@/components/data-table/table-footer";
import { ScannerStatus } from "@/components/scanner/scanner-status";
import { useBarcodeScanner } from "@/components/scanner/use-barcode-scanner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { Product } from "@/generated/prisma/client";

import { EditProductDialog } from "./edit-product-dialog";
import { ManualBarcodeForm } from "./manual-barcode-form";
import { ProductFilterButton } from "./product-filter-button";
import { getStockStatus } from "./product-format";
import {
  DEFAULT_PRODUCT_FILTERS,
  PRODUCT_ERROR_MESSAGES,
  SCAN_MESSAGES,
  STOCK_LEVEL_CHIP_LABELS,
} from "./products.constants";
import type {
  ProductFilters,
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
  success: "text-success",
  info: "text-muted-foreground",
  error: "text-destructive",
};

const SHOW_ALL_FILTERS: ProductFilters = {
  isActiveShown: true,
  isInactiveShown: true,
  stockLevel: "any",
};

const countFormat = new Intl.NumberFormat("en-PK");

function matchesFilters(
  product: Product,
  filters: ProductFilters,
  query: string,
): boolean {
  const status = getStockStatus(product);
  const isShownByStatus = product.isActive
    ? filters.isActiveShown
    : filters.isInactiveShown;
  // Ticking neither status box means no status filter, not an empty list.
  const hasStatusFilter = filters.isActiveShown || filters.isInactiveShown;
  if (hasStatusFilter && !isShownByStatus) {
    return false;
  }
  if (filters.stockLevel === "low" && status !== "low") {
    return false;
  }
  if (filters.stockLevel === "out" && status !== "out") {
    return false;
  }
  return (
    query === "" ||
    product.name.toLowerCase().includes(query) ||
    (product.barcode ?? "").toLowerCase().includes(query)
  );
}

export function ProductCatalogue({
  products,
  scanBarcodeAction,
  updateProductAction,
}: ProductCatalogueProps) {
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [highlightedProductId, setHighlightedProductId] = useState<
    string | null
  >(null);
  const [feedback, setFeedback] = useState<ScanFeedback | null>(null);
  const [isScanPending, startScanTransition] = useTransition();
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState(DEFAULT_PRODUCT_FILTERS);
  const [pageIndex, setPageIndex] = useState(0);
  const [pageSize, setPageSize] = useState(PAGE_SIZE_OPTIONS[0]);

  /** Scanned and typed barcodes go through the same path. */
  const submitBarcode = (barcode: string) => {
    setIsAddOpen(false);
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
        // Show the scanned product wherever it sits in the list.
        setSearch(barcode);
        setPageIndex(0);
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
    isEnabled: editingProduct === null && !isAddOpen,
  });

  useEffect(() => {
    if (highlightedProductId) {
      document
        .getElementById(productRowId(highlightedProductId))
        ?.scrollIntoView({ block: "nearest" });
    }
  }, [highlightedProductId, products]);

  const query = search.trim().toLowerCase();
  const filteredProducts = products.filter((product) =>
    matchesFilters(product, filters, query),
  );
  const lastPageIndex = Math.max(
    0,
    Math.ceil(filteredProducts.length / pageSize) - 1,
  );
  const currentPageIndex = Math.min(pageIndex, lastPageIndex);
  const pageProducts = filteredProducts.slice(
    currentPageIndex * pageSize,
    (currentPageIndex + 1) * pageSize,
  );
  const lowStockCount = products.filter(
    (product) =>
      getStockStatus(product) === "low" || getStockStatus(product) === "out",
  ).length;

  const changeFilters = (nextFilters: ProductFilters) => {
    setFilters(nextFilters);
    setPageIndex(0);
  };

  const appliedFilters: AppliedFilter[] = [];
  if (filters.isActiveShown !== filters.isInactiveShown) {
    appliedFilters.push({
      label: filters.isActiveShown ? "Status: Active" : "Status: Deactivated",
      onRemove: () =>
        changeFilters({
          ...filters,
          isActiveShown: true,
          isInactiveShown: true,
        }),
    });
  }
  if (filters.stockLevel !== "any") {
    appliedFilters.push({
      label: STOCK_LEVEL_CHIP_LABELS[filters.stockLevel],
      onRemove: () => changeFilters({ ...filters, stockLevel: "any" }),
    });
  }

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title="Products"
        description={`${countFormat.format(products.length)} products · ${countFormat.format(lowStockCount)} low on stock`}
        actions={
          <>
            <ScannerStatus isReady={isReady} />
            <Button onClick={() => setIsAddOpen(true)}>Add product</Button>
          </>
        }
      />

      <div className="flex items-center gap-3">
        <SearchField
          aria-label="Search products"
          placeholder="Search by name or barcode"
          value={search}
          onChange={(event) => {
            setSearch(event.target.value);
            setPageIndex(0);
          }}
          className="flex-1"
        />
        <ProductFilterButton
          filters={filters}
          activeCount={appliedFilters.length}
          onChange={changeFilters}
        />
      </div>

      <AppliedFilters
        filters={appliedFilters}
        onClearAll={() => changeFilters(SHOW_ALL_FILTERS)}
      />

      <p aria-live="polite" className="text-small empty:hidden">
        {isScanPending ? (
          <span className="text-muted-foreground">Saving…</span>
        ) : (
          feedback && (
            <span className={FEEDBACK_TONE_CLASSES[feedback.tone]}>
              {feedback.message}
            </span>
          )
        )}
      </p>

      <ProductsTable
        products={pageProducts}
        highlightedProductId={highlightedProductId}
        emptyMessage={
          products.length === 0
            ? "No products yet. Scan a barcode to add one."
            : "No products match your search or filters."
        }
        onEdit={setEditingProduct}
      />

      <TableFooter
        pageIndex={currentPageIndex}
        pageSize={pageSize}
        totalRows={filteredProducts.length}
        onPageIndexChange={setPageIndex}
        onPageSizeChange={(size) => {
          setPageSize(size);
          setPageIndex(0);
        }}
      />

      <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add product</DialogTitle>
            <DialogDescription>
              Scan the barcode, or type it. You fill in the rest next.
            </DialogDescription>
          </DialogHeader>
          <ManualBarcodeForm
            onSubmitBarcode={submitBarcode}
            isPending={isScanPending}
          />
        </DialogContent>
      </Dialog>

      {editingProduct && (
        <EditProductDialog
          key={editingProduct.id}
          product={editingProduct}
          updateProductAction={updateProductAction}
          onClose={() => setEditingProduct(null)}
        />
      )}
    </div>
  );
}
