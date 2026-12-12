"use client";

import { PRODUCT_ERROR_MESSAGES } from "@/components/products/products.constants";
import { Button } from "@/components/ui/button";

export default function ProductsError({
  unstable_retry,
}: {
  unstable_retry: () => void;
}) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-4 p-6">
      <p className="text-body text-destructive">
        {PRODUCT_ERROR_MESSAGES.unexpected}
      </p>
      <Button variant="outline" onClick={unstable_retry}>
        Try again
      </Button>
    </div>
  );
}
