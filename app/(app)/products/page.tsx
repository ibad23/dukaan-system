import type { Metadata } from "next";

import { ADMIN_ONLY, requirePageAccess } from "@/app/access";
import { ProductCatalogue } from "@/components/products/product-catalogue";
import { listProducts } from "@/server/services/product.service";

import { scanBarcodeAction, updateProductAction } from "./actions";

export const metadata: Metadata = {
  title: "Products · Dukaan",
};

export default async function ProductsPage() {
  // The session check also makes this render per request, never at build time.
  await requirePageAccess(ADMIN_ONLY);
  const products = await listProducts();

  return (
    <div className="px-8 py-7">
      <ProductCatalogue
        products={products}
        scanBarcodeAction={scanBarcodeAction}
        updateProductAction={updateProductAction}
      />
    </div>
  );
}
