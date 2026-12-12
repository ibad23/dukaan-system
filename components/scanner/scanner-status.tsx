import { cn } from "@/lib/utils";

interface ScannerStatusProps {
  isReady: boolean;
}

export function ScannerStatus({ isReady }: ScannerStatusProps) {
  return (
    <div
      role="status"
      className="flex items-center gap-2 rounded-full border bg-card px-3 py-1.5 text-small"
    >
      <span
        aria-hidden
        className={cn(
          "size-2 rounded-full",
          isReady ? "bg-primary" : "bg-text-disabled",
        )}
      />
      {isReady ? (
        <span>Scanner ready</span>
      ) : (
        <span className="text-muted-foreground">
          Scanner paused: click an empty part of the page
        </span>
      )}
    </div>
  );
}
