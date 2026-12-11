/**
 * The Deli 14953W (and most USB/2.4G scanners) acts as a keyboard: it types the
 * barcode very fast and then presses Enter. People type far slower, so a burst of
 * keys with short gaps, ending in Enter, is treated as a scan.
 */
export const MAX_SCAN_KEY_GAP_MS = 50;

/** Shorter bursts are ignored. EAN-13 is 13 characters, EAN-8 is 8. */
export const MIN_BARCODE_LENGTH = 4;
