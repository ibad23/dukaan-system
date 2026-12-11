import type { Metadata } from "next";
import { connection } from "next/server";

import { ProductCatalogue } from "@/components/products/product-catalogue";
import { listProducts } from "@/server/services/product.service";

import { scanBarcodeAction, updateProductAction } from "./actions";

export const metadata: Metadata = {
  title: "Products · Dukaan",
};

export default async function ProductsPage() {
  // Products change on every scan: render per request, never at build time.
  await connection();
  const products = await listProducts();

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 p-6">
      <h1 className="text-2xl font-semibold">Products</h1>
      <ProductCatalogue
        products={products}
        scanBarcodeAction={scanBarcodeAction}
        updateProductAction={updateProductAction}
      />
    </main>
  );
}
