const BYTES_PER_KILOBYTE = 1024;
const BYTES_PER_MEGABYTE = 1024 * 1024;

/** 2_516_582 → "2.4 MB"; 51_200 → "50 KB". */
export function formatFileSize(sizeInBytes: number): string {
  if (sizeInBytes >= BYTES_PER_MEGABYTE) return `${(sizeInBytes / BYTES_PER_MEGABYTE).toFixed(1)} MB`;
  return `${Math.max(1, Math.round(sizeInBytes / BYTES_PER_KILOBYTE))} KB`;
}
