"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export const PAGE_SIZE_OPTIONS = [10, 25, 50, 100];

interface TableFooterProps {
  /** Zero-based. */
  pageIndex: number;
  pageSize: number;
  totalRows: number;
  onPageIndexChange: (pageIndex: number) => void;
  onPageSizeChange: (pageSize: number) => void;
}

const countFormat = new Intl.NumberFormat("en-PK");

/** Figma "Table footer": rows per page, range, previous/next. Sits under every table. */
export function TableFooter({
  pageIndex,
  pageSize,
  totalRows,
  onPageIndexChange,
  onPageSizeChange,
}: TableFooterProps) {
  const firstRow = totalRows === 0 ? 0 : pageIndex * pageSize + 1;
  const lastRow = Math.min(totalRows, (pageIndex + 1) * pageSize);
  const hasPrevious = pageIndex > 0;
  const hasNext = lastRow < totalRows;

  return (
    <div className="flex items-center justify-end gap-3 text-small text-muted-foreground">
      <span id="rows-per-page">Rows per page</span>
      <Select
        value={String(pageSize)}
        onValueChange={(value) => onPageSizeChange(Number(value))}
      >
        <SelectTrigger
          aria-labelledby="rows-per-page"
          size="sm"
          className="gap-1.5 rounded-md pr-2 pl-2.5 text-small font-medium text-foreground"
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {PAGE_SIZE_OPTIONS.map((size) => (
            <SelectItem key={size} value={String(size)}>
              {size}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <span aria-live="polite">
        {countFormat.format(firstRow)}–{countFormat.format(lastRow)} of{" "}
        {countFormat.format(totalRows)}
      </span>
      <div className="flex gap-1">
        <Button
          variant="outline"
          size="icon"
          className="size-8 rounded-md"
          disabled={!hasPrevious}
          onClick={() => onPageIndexChange(pageIndex - 1)}
          aria-label="Previous page"
        >
          <ChevronLeft />
        </Button>
        <Button
          variant="outline"
          size="icon"
          className="size-8 rounded-md"
          disabled={!hasNext}
          onClick={() => onPageIndexChange(pageIndex + 1)}
          aria-label="Next page"
        >
          <ChevronRight />
        </Button>
      </div>
    </div>
  );
}
