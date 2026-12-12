"use client";

import {
  FilterButton,
  FilterSection,
} from "@/components/data-table/filter-button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

import { DEFAULT_PRODUCT_FILTERS } from "./products.constants";
import type { ProductFilters, StockLevelFilter } from "./products.types";

const STOCK_LEVEL_OPTIONS: { value: StockLevelFilter; label: string }[] = [
  { value: "any", label: "Any" },
  { value: "low", label: "Low stock" },
  { value: "out", label: "Out of stock" },
];

interface ProductFilterButtonProps {
  filters: ProductFilters;
  activeCount: number;
  onChange: (filters: ProductFilters) => void;
}

export function ProductFilterButton({
  filters,
  activeCount,
  onChange,
}: ProductFilterButtonProps) {
  return (
    <FilterButton
      activeCount={activeCount}
      onReset={() => onChange(DEFAULT_PRODUCT_FILTERS)}
    >
      <FilterSection legend="Status">
        <Label className="font-normal">
          <Checkbox
            checked={filters.isActiveShown}
            onCheckedChange={(checked) =>
              onChange({ ...filters, isActiveShown: checked === true })
            }
          />
          Active
        </Label>
        <Label className="font-normal">
          <Checkbox
            checked={filters.isInactiveShown}
            onCheckedChange={(checked) =>
              onChange({ ...filters, isInactiveShown: checked === true })
            }
          />
          Deactivated
        </Label>
      </FilterSection>

      <FilterSection legend="Stock level">
        <RadioGroup
          value={filters.stockLevel}
          onValueChange={(value) =>
            onChange({ ...filters, stockLevel: value as StockLevelFilter })
          }
        >
          {STOCK_LEVEL_OPTIONS.map((option) => (
            <Label key={option.value} className="font-normal">
              <RadioGroupItem value={option.value} />
              {option.label}
            </Label>
          ))}
        </RadioGroup>
      </FilterSection>
    </FilterButton>
  );
}
