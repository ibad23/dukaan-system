import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { Product } from "@/generated/prisma/client";

import { formatMargin, formatRupees, getStockStatus } from "./product-format";
import { STOCK_STATUS_BADGES } from "./products.constants";

interface ProductsTableProps {
  products: Product[];
  highlightedProductId: string | null;
  emptyMessage: string;
  onEdit: (product: Product) => void;
}

export function productRowId(productId: string): string {
  return `product-${productId}`;
}

// Column widths follow the Figma table; Product takes the rest.
export function ProductsTable({
  products,
  highlightedProductId,
  emptyMessage,
  onEdit,
}: ProductsTableProps) {
  return (
    <Table className="table-fixed">
      <TableHeader>
        <TableRow>
          <TableHead>Product</TableHead>
          <TableHead className="w-40">Barcode</TableHead>
          <TableHead className="w-24 text-right">In stock</TableHead>
          <TableHead className="w-28 text-right">Wholesale</TableHead>
          <TableHead className="w-28 text-right">Retail</TableHead>
          <TableHead className="w-36 text-right">Margin</TableHead>
          <TableHead className="w-32">Status</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {products.length === 0 ? (
          <TableRow className="hover:bg-transparent">
            <TableCell
              colSpan={7}
              className="h-24 text-center text-muted-foreground"
            >
              {emptyMessage}
            </TableCell>
          </TableRow>
        ) : (
          products.map((product) => {
            const badge = STOCK_STATUS_BADGES[getStockStatus(product)];
            return (
              <TableRow
                key={product.id}
                id={productRowId(product.id)}
                onClick={() => onEdit(product)}
                data-state={
                  product.id === highlightedProductId ? "selected" : undefined
                }
                className="cursor-pointer"
              >
                <TableCell className="truncate font-medium">
                  {/* The row is clickable; this button makes it reachable by keyboard. */}
                  <button
                    type="button"
                    onClick={(event) => {
                      event.stopPropagation();
                      onEdit(product);
                    }}
                    className="truncate text-left hover:underline"
                  >
                    {product.name}
                  </button>
                </TableCell>
                <TableCell className="text-muted-foreground tabular-nums">
                  {product.barcode}
                </TableCell>
                <TableCell className="text-right tabular-nums">
                  {product.quantity}
                </TableCell>
                <TableCell className="text-right tabular-nums">
                  {formatRupees(product.wholesalePrice)}
                </TableCell>
                <TableCell className="text-right tabular-nums">
                  {formatRupees(product.retailPrice)}
                </TableCell>
                <TableCell className="text-right tabular-nums">
                  {formatMargin(product)}
                </TableCell>
                <TableCell>
                  <Badge variant={badge.variant}>{badge.label}</Badge>
                </TableCell>
              </TableRow>
            );
          })
        )}
      </TableBody>
    </Table>
  );
}
