"use client";

import { ImageUp, X } from "lucide-react";
import Image from "next/image";
import { useId, useRef, useState, type ChangeEvent } from "react";
import { ImageFramingEditor, type FramingPreview } from "@/components/admin/ImageFramingEditor";
import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/TextField";
import { createMediaUploadAction } from "@/lib/media-actions";
import { uploadFileWithProgress } from "@/lib/upload-file";
import type { MediaKind } from "@/lib/validations/media";

const acceptedFileTypes: Record<MediaKind, string> = {
  image: "image/jpeg,image/png,image/webp,image/avif",
  video: "video/mp4,video/webm",
};

// Must match what lib/storage.ts signs into the upload URL.
const UPLOAD_CACHE_CONTROL = "public, max-age=31536000, immutable";

type UploadState =
  | { status: "idle" }
  | { status: "uploading"; percentComplete: number }
  | { status: "failed"; message: string };

type MediaFieldProps = {
  label: string;
  name: string;
  kind: MediaKind;
  value: string;
  onChange: (value: string) => void;
  isUploadEnabled: boolean;
  hint?: string;
  errorMessages?: string[];
  /** Shown under a video preview that is taller than it is wide (a phone clip). */
  verticalVideoNotice?: string;
  /**
   * Lets her choose how a photo fits its frame on the site, with previews in
   * those shapes. The framing resets when a new photo is uploaded.
   */
  framing?: { value: string; onChange: (value: string) => void; previews: FramingPreview[]; canShowWhole?: boolean };
};

/**
 * Upload a photo or video straight to storage and keep its public URL. Without
 * storage configured, falls back to a plain path field.
 */
export function MediaField({
  label,
  name,
  kind,
  value,
  onChange,
  isUploadEnabled,
  hint,
  errorMessages,
  verticalVideoNotice,
  framing,
}: MediaFieldProps) {
  const [uploadState, setUploadState] = useState<UploadState>({ status: "idle" });
  // Read from the preview itself once it loads, so no shape needs to be stored or chosen.
  const [isVerticalVideo, setIsVerticalVideo] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const fieldId = useId();

  if (!isUploadEnabled) {
    return (
      <TextField
        label={label}
        name={name}
        hint={hint ?? "Uploads aren't set up yet. Use a path to a file in the public folder, e.g. /hero.jpg."}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        errorMessages={errorMessages}
      />
    );
  }

  async function handleFileChosen(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = ""; // Choosing the same file again should upload again.
    if (!file) return;

    setUploadState({ status: "uploading", percentComplete: 0 });
    const upload = await createMediaUploadAction({
      kind,
      contentType: file.type,
      sizeInBytes: file.size,
    });
    if (upload.status === "rejected") {
      setUploadState({ status: "failed", message: upload.message });
      return;
    }

    try {
      await uploadFileWithProgress(
        upload.uploadUrl,
        file,
        { "Content-Type": file.type, "Cache-Control": UPLOAD_CACHE_CONTROL },
        (percentComplete) => setUploadState({ status: "uploading", percentComplete }),
      );
      onChange(upload.publicUrl);
      framing?.onChange("");
      setUploadState({ status: "idle" });
    } catch {
      setUploadState({
        status: "failed",
        message: "The upload didn't finish. Check your connection and try again.",
      });
    }
  }

  const isUploading = uploadState.status === "uploading";
  const statusId = `${fieldId}-status`;

  return (
    <div className="flex flex-col gap-3">
      <p id={`${fieldId}-label`} className="text-sm font-semibold text-ink">
        {label}
      </p>

      {value && kind === "image" && framing ? (
        <ImageFramingEditor
          src={value}
          value={framing.value}
          onChange={framing.onChange}
          previews={framing.previews}
          canShowWhole={framing.canShowWhole}
        />
      ) : value ? (
        <div className="relative overflow-hidden rounded-xl border border-line bg-sand">
          {kind === "image" ? (
            <div className="relative aspect-video">
              <Image src={value} alt="" fill sizes="(min-width: 1024px) 50vw, 100vw" className="object-contain" />
            </div>
          ) : (
            <video
              src={value}
              className="aspect-video w-full bg-cinema"
              muted
              loop
              playsInline
              controls
              onLoadedMetadata={(event) =>
                setIsVerticalVideo(event.currentTarget.videoHeight > event.currentTarget.videoWidth)
              }
            />
          )}
        </div>
      ) : (
        <div className="grid aspect-video place-items-center rounded-xl border border-dashed border-line text-faint">
          <span className="text-sm">No {kind} yet</span>
        </div>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept={acceptedFileTypes[kind]}
        onChange={handleFileChosen}
        className="sr-only"
        tabIndex={-1}
        aria-hidden="true"
      />
      <div className="flex flex-wrap gap-3">
        <Button
          variant="outline"
          onClick={() => fileInputRef.current?.click()}
          isLoading={isUploading}
          aria-describedby={statusId}
        >
          {!isUploading && <ImageUp size={18} aria-hidden />}
          {value ? `Replace ${kind}` : `Upload ${kind}`}
        </Button>
        {value && !isUploading && (
          <Button variant="outline" onClick={() => onChange("")}>
            <X size={18} aria-hidden /> Remove
          </Button>
        )}
      </div>

      {kind === "video" && value && isVerticalVideo && verticalVideoNotice && (
        <p className="rounded-lg border border-saffron-line bg-saffron-soft px-4 py-3 text-sm text-saffron-ink">
          {verticalVideoNotice}
        </p>
      )}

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
        {hint && uploadState.status === "idle" && <p className="text-faint">{hint}</p>}
        {Boolean(errorMessages?.length) && (
          <p className="text-danger">{errorMessages?.join(" ")}</p>
        )}
      </div>
    </div>
  );
}
