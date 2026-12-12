"use client";

import { Funnel } from "lucide-react";
import type { ReactNode } from "react";

import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

interface FilterButtonProps {
  activeCount: number;
  onReset: () => void;
  /** The filter fields; each screen supplies its own. */
  children: ReactNode;
}

/** Figma "FilterButton" and its panel. Changes apply straight away. */
export function FilterButton({
  activeCount,
  onReset,
  children,
}: FilterButtonProps) {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline" className="gap-2 px-3">
          <Funnel />
          Filter
          {activeCount > 0 && (
            <span className="rounded-full bg-primary px-1.5 text-caption text-primary-foreground">
              {activeCount}
            </span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="flex w-72 flex-col gap-4 p-5">
        <div className="flex items-center justify-between">
          <span className="text-h3 font-semibold">Filters</span>
          <button
            type="button"
            onClick={onReset}
            className="text-small font-medium text-muted-foreground hover:text-foreground"
          >
            Reset
          </button>
        </div>
        {children}
      </PopoverContent>
    </Popover>
  );
}

interface FilterSectionProps {
  legend: string;
  children: ReactNode;
}

/** One labelled group of fields inside the filter panel. */
export function FilterSection({ legend, children }: FilterSectionProps) {
  return (
    <fieldset className="flex flex-col gap-2.5">
      <legend className="mb-2.5 text-small font-medium text-muted-foreground">
        {legend}
      </legend>
      {children}
    </fieldset>
  );
}
