import type { Product } from "@/generated/prisma/client";

import { formatDateTime, formatRupees } from "./product-format";

interface ProductsTableProps {
  products: Product[];
  highlightedProductId: string | null;
  onEdit: (product: Product) => void;
}

const COLUMNS = [
  "Name",
  "Barcode",
  "Quantity",
  "Wholesale price",
  "Retail price",
  "Low-stock threshold",
  "Active",
  "Created",
  "Updated",
] as const;

export function productRowId(productId: string): string {
  return `product-${productId}`;
}

export function ProductsTable({
  products,
  highlightedProductId,
  onEdit,
}: ProductsTableProps) {
  if (products.length === 0) {
    return (
      <p className="rounded border border-dashed p-8 text-center text-gray-600">
        No products yet. Scan a barcode to add one.
      </p>
    );
  }

  return (
    <div className="overflow-x-auto rounded border">
      <table className="w-full text-left text-sm">
        <thead className="bg-gray-50 text-gray-700">
          <tr>
            {COLUMNS.map((column) => (
              <th key={column} scope="col" className="px-3 py-2 font-medium">
                {column}
              </th>
            ))}
            <th scope="col" className="px-3 py-2">
              <span className="sr-only">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {products.map((product) => (
            <tr
              key={product.id}
              id={productRowId(product.id)}
              className={`border-t ${product.id === highlightedProductId ? "bg-yellow-100" : ""}`}
            >
              <td className="px-3 py-2">{product.name}</td>
              <td className="px-3 py-2 font-mono">{product.barcode}</td>
              <td className="px-3 py-2 tabular-nums">{product.quantity}</td>
              <td className="px-3 py-2 tabular-nums">
                {formatRupees(product.wholesalePrice)}
              </td>
              <td className="px-3 py-2 tabular-nums">
                {formatRupees(product.retailPrice)}
              </td>
              <td className="px-3 py-2 tabular-nums">
                {product.lowStockThreshold}
              </td>
              <td className="px-3 py-2">{product.isActive ? "Yes" : "No"}</td>
              <td className="px-3 py-2 whitespace-nowrap">
                {formatDateTime(product.createdAt)}
              </td>
              <td className="px-3 py-2 whitespace-nowrap">
                {formatDateTime(product.updatedAt)}
              </td>
              <td className="px-3 py-2 text-right">
                <button
                  type="button"
                  onClick={() => onEdit(product)}
                  className="rounded border px-2 py-1 hover:bg-gray-50"
                >
                  Edit
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
