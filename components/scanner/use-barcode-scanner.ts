import { useEffect, useEffectEvent, useSyncExternalStore } from "react";

import { MAX_SCAN_KEY_GAP_MS, MIN_BARCODE_LENGTH } from "./scanner.constants";

interface UseBarcodeScannerOptions {
  onScan: (barcode: string) => void;
  /** Turn off while, for example, a modal is open. */
  isEnabled: boolean;
}

interface BarcodeScannerState {
  /** True when a scan would reach the page right now. */
  isReady: boolean;
}

/**
 * Listens for a keyboard-wedge scanner anywhere on the page. Keys typed into a text
 * field are left alone, so forms keep working.
 *
 * A browser cannot see whether a keyboard-like scanner is plugged in, so "ready"
 * means the page has focus and no text field is focused.
 */
export function useBarcodeScanner({
  onScan,
  isEnabled,
}: UseBarcodeScannerOptions): BarcodeScannerState {
  const canReceiveKeys = useSyncExternalStore(
    subscribeToFocusChanges,
    getCanReceiveKeys,
    getServerCanReceiveKeys,
  );
  const emitScan = useEffectEvent(onScan);

  useEffect(() => {
    if (!isEnabled) {
      return;
    }

    let buffer = "";
    let lastKeyAt = 0;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (isTextEntryElement(event.target)) {
        buffer = "";
        return;
      }

      const isWithinBurst = event.timeStamp - lastKeyAt <= MAX_SCAN_KEY_GAP_MS;

      if (event.key === "Enter") {
        if (isWithinBurst && buffer.length >= MIN_BARCODE_LENGTH) {
          // Stop the scanner's Enter from also clicking a focused button.
          event.preventDefault();
          emitScan(buffer);
        }
        buffer = "";
        return;
      }

      const isPrintableKey =
        event.key.length === 1 &&
        !event.ctrlKey &&
        !event.metaKey &&
        !event.altKey;
      if (!isPrintableKey) {
        return;
      }

      buffer = isWithinBurst ? buffer + event.key : event.key;
      lastKeyAt = event.timeStamp;
    };

    window.addEventListener("keydown", handleKeyDown, { capture: true });
    return () =>
      window.removeEventListener("keydown", handleKeyDown, { capture: true });
  }, [isEnabled]);

  return { isReady: isEnabled && canReceiveKeys };
}

function isTextEntryElement(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) {
    return false;
  }
  return (
    target.isContentEditable ||
    target instanceof HTMLInputElement ||
    target instanceof HTMLTextAreaElement ||
    target instanceof HTMLSelectElement
  );
}

function subscribeToFocusChanges(onChange: () => void): () => void {
  window.addEventListener("focus", onChange);
  window.addEventListener("blur", onChange);
  document.addEventListener("focusin", onChange);
  document.addEventListener("focusout", onChange);
  return () => {
    window.removeEventListener("focus", onChange);
    window.removeEventListener("blur", onChange);
    document.removeEventListener("focusin", onChange);
    document.removeEventListener("focusout", onChange);
  };
}

function getCanReceiveKeys(): boolean {
  return document.hasFocus() && !isTextEntryElement(document.activeElement);
}

function getServerCanReceiveKeys(): boolean {
  return false;
}
