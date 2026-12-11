interface ScannerStatusProps {
  isReady: boolean;
}

export function ScannerStatus({ isReady }: ScannerStatusProps) {
  return (
    <div
      role="status"
      className="flex items-center gap-2 rounded-full border px-3 py-1 text-sm"
    >
      <span
        aria-hidden
        className={`size-2.5 rounded-full ${isReady ? "bg-green-500" : "bg-gray-400"}`}
      />
      {isReady ? (
        <span>Scanner ready</span>
      ) : (
        <span className="text-gray-600">
          Scanner not ready: click an empty part of the page
        </span>
      )}
    </div>
  );
}
