"use client";

import { Download, FileText, FileUp, LoaderCircle, X } from "lucide-react";
import { useId, useRef, useState, type ChangeEvent } from "react";
import { Button, getButtonClassName } from "@/components/ui/Button";
import { formatFileSize } from "@/lib/file-size";
import { createPdfUploadAction } from "@/lib/pdf-program-actions";
import { uploadFileWithProgress } from "@/lib/upload-file";

type UploadState =
  | { status: "idle" }
  | { status: "uploading"; percentComplete: number }
  | { status: "failed"; message: string };

type PdfFileFieldProps = {
  /** The private storage key, or "" for no file. */
  value: string;
  onChange: (storageKey: string) => void;
  isUploadEnabled: boolean;
  /** The saved file, so it can be downloaded to check. Absent until the program is saved with one. */
  savedFile?: { storageKey: string; sizeInBytes: number | null; downloadHref: string };
  errorMessages?: string[];
};

/** Uploads the PDF straight into the private bucket and keeps only its storage key. */
export function PdfFileField({ value, onChange, isUploadEnabled, savedFile, errorMessages }: PdfFileFieldProps) {
  const [uploadState, setUploadState] = useState<UploadState>({ status: "idle" });
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const statusId = useId();

  if (!isUploadEnabled) {
    return (
      <div className="flex flex-col gap-2">
        <p className="text-sm font-semibold text-ink">PDF file</p>
        <p className="text-sm text-muted">
          PDF uploads aren&apos;t set up yet. Add R2_PRIVATE_BUCKET_NAME to the environment.
        </p>
      </div>
    );
  }

  async function handleFileChosen(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = ""; // Choosing the same file again should upload again.
    if (!file) return;

    setUploadState({ status: "uploading", percentComplete: 0 });
    const upload = await createPdfUploadAction({ contentType: file.type, sizeInBytes: file.size });
    if (upload.status === "rejected") {
      setUploadState({ status: "failed", message: upload.message });
      return;
    }

    try {
      await uploadFileWithProgress(upload.uploadUrl, file, { "Content-Type": file.type }, (percentComplete) =>
        setUploadState({ status: "uploading", percentComplete }),
      );
      onChange(upload.storageKey);
      setUploadedFileName(file.name);
      setUploadState({ status: "idle" });
    } catch {
      setUploadState({
        status: "failed",
        message: "The upload didn't finish. Check your connection and try again.",
      });
    }
  }

  const isUploading = uploadState.status === "uploading";
  const isSavedFile = savedFile !== undefined && value === savedFile.storageKey;

  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm font-semibold text-ink">PDF file</p>

      <div className="flex items-center gap-4 rounded-xl border border-line bg-surface p-5">
        <span className="grid size-11 shrink-0 place-items-center rounded-full bg-saffron-soft text-saffron-ink">
          <FileText size={20} aria-hidden />
        </span>
        <div className="min-w-0 text-sm">
          {!value && <p className="text-muted">No PDF yet.</p>}
          {value && isSavedFile && (
            <p className="text-ink">
              PDF attached{savedFile.sizeInBytes !== null && ` · ${formatFileSize(savedFile.sizeInBytes)}`}
            </p>
          )}
          {value && !isSavedFile && (
            <p className="truncate text-ink">
              {uploadedFileName ?? "New PDF"} uploaded. <span className="text-muted">Save to keep it.</span>
            </p>
          )}
        </div>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="application/pdf"
        onChange={handleFileChosen}
        className="sr-only"
        tabIndex={-1}
        aria-hidden="true"
      />
      <div className="flex flex-wrap gap-3">
        <Button
          variant="outline"
          onClick={() => fileInputRef.current?.click()}
          disabled={isUploading}
          aria-describedby={statusId}
        >
          {isUploading ? (
            <LoaderCircle size={18} className="animate-spin" aria-hidden />
          ) : (
            <FileUp size={18} aria-hidden />
          )}
          {value ? "Replace PDF" : "Upload PDF"}
        </Button>
        {isSavedFile && (
          <a href={savedFile.downloadHref} className={getButtonClassName("outline")}>
            <Download size={18} aria-hidden /> Download to check
          </a>
        )}
        {value && !isUploading && (
          <Button variant="outline" onClick={() => onChange("")}>
            <X size={18} aria-hidden /> Remove
          </Button>
        )}
      </div>

      <div id={statusId} aria-live="polite" className="text-sm">
        {isUploading && (
          <div className="flex items-center gap-3">
            <div className="h-1.5 w-40 overflow-hidden rounded-full bg-sand">
              <div
                className="h-full bg-saffron transition-[width]"
                style={{ width: `${uploadState.percentComplete}%` }}
              />
            </div>
            <span className="text-muted">Uploading… {uploadState.percentComplete}%</span>
          </div>
        )}
        {uploadState.status === "failed" && <p className="text-danger">{uploadState.message}</p>}
        {uploadState.status === "idle" && (
          <p className="text-faint">Private: only buyers can download it, through a link that expires in minutes. Up to 100 MB.</p>
        )}
        {Boolean(errorMessages?.length) && <p className="text-danger">{errorMessages?.join(" ")}</p>}
      </div>
    </div>
  );
}
