import { X } from "lucide-react";

export interface AppliedFilter {
  label: string;
  onRemove: () => void;
}

interface AppliedFiltersProps {
  filters: AppliedFilter[];
  onClearAll: () => void;
}

/** Figma "Applied filters": a chip per filter, then "Clear all". Hidden when empty. */
export function AppliedFilters({ filters, onClearAll }: AppliedFiltersProps) {
  if (filters.length === 0) {
    return null;
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      {filters.map((filter) => (
        <button
          key={filter.label}
          type="button"
          onClick={filter.onRemove}
          aria-label={`Remove filter ${filter.label}`}
          className="flex items-center gap-1.5 rounded-full border bg-subtle px-2.5 py-1 text-small hover:bg-border"
        >
          {filter.label}
          <X aria-hidden className="size-3 text-muted-foreground" />
        </button>
      ))}
      <button
        type="button"
        onClick={onClearAll}
        className="text-small font-medium text-muted-foreground hover:text-foreground"
      >
        Clear all
      </button>
    </div>
  );
}
