import { randomUUID } from "node:crypto";
import { GetObjectCommand, HeadObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { env } from "@/lib/env";

/*
 * Cloudflare R2 (S3-compatible): a public bucket for photos and marketing media,
 * and a private one for paid PDFs. Locally the same code talks to SeaweedFS
 * from compose.yaml. Course videos never come here — they belong on Bunny
 * Stream (CLAUDE.md §10).
 */

// Long enough for a slow mobile upload to start; short enough that a leaked URL is useless.
const UPLOAD_URL_LIFETIME_SECONDS = 5 * 60;
// A download link is used at once; minutes, not hours (CLAUDE.md §5).
const DOWNLOAD_URL_LIFETIME_SECONDS = 5 * 60;
// Bounds every call to storage, so a slow bucket can't hang a request.
const STORAGE_REQUEST_TIMEOUT_MILLISECONDS = 10_000;

let storageClient: S3Client | null = null;

function getStorageClient(): S3Client {
  if (!env.R2_ACCESS_KEY_ID || !env.R2_SECRET_ACCESS_KEY) {
    throw new Error("Media storage is not configured");
  }
  storageClient ??= new S3Client({
    region: "auto",
    endpoint: env.R2_ENDPOINT ?? `https://${env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
    // SeaweedFS serves buckets by path; R2 accepts both styles.
    forcePathStyle: true,
    credentials: {
      accessKeyId: env.R2_ACCESS_KEY_ID,
      secretAccessKey: env.R2_SECRET_ACCESS_KEY,
    },
    // Newer SDKs add checksum parameters to presigned URLs, which R2 rejects.
    requestChecksumCalculation: "WHEN_REQUIRED",
    responseChecksumValidation: "WHEN_REQUIRED",
  });
  return storageClient;
}

export function getPublicMediaUrl(storageKey: string): string {
  if (!env.R2_PUBLIC_URL) throw new Error("Media storage is not configured");
  return `${env.R2_PUBLIC_URL.replace(/\/$/, "")}/${storageKey}`;
}

/** A random, unguessable key, grouped by folder: "images/3f2c….webp". */
export function createMediaStorageKey(folder: string, fileExtension: string): string {
  return `${folder}/${randomUUID()}.${fileExtension}`;
}

/**
 * A short-lived URL the browser can PUT one file to. Content type and length
 * are signed, so the upload must match exactly what was validated.
 */
export async function createMediaUploadUrl(input: {
  storageKey: string;
  contentType: string;
  sizeInBytes: number;
}): Promise<string> {
  if (!env.R2_BUCKET_NAME) throw new Error("Media storage is not configured");
  return getSignedUrl(
    getStorageClient(),
    new PutObjectCommand({
      Bucket: env.R2_BUCKET_NAME,
      Key: input.storageKey,
      ContentType: input.contentType,
      ContentLength: input.sizeInBytes,
      // Uploads get a fresh random key every time, so they can be cached forever.
      CacheControl: "public, max-age=31536000, immutable",
    }),
    {
      expiresIn: UPLOAD_URL_LIFETIME_SECONDS,
      signableHeaders: new Set(["content-type", "content-length", "cache-control"]),
    },
  );
}

function getPrivateBucketName(): string {
  if (!env.R2_PRIVATE_BUCKET_NAME) throw new Error("Private file storage is not configured");
  return env.R2_PRIVATE_BUCKET_NAME;
}

/** Like createMediaUploadUrl, but into the private bucket and never cached publicly. */
export async function createPrivateFileUploadUrl(input: {
  storageKey: string;
  contentType: string;
  sizeInBytes: number;
}): Promise<string> {
  return getSignedUrl(
    getStorageClient(),
    new PutObjectCommand({
      Bucket: getPrivateBucketName(),
      Key: input.storageKey,
      ContentType: input.contentType,
      ContentLength: input.sizeInBytes,
    }),
    {
      expiresIn: UPLOAD_URL_LIFETIME_SECONDS,
      signableHeaders: new Set(["content-type", "content-length"]),
    },
  );
}

/**
 * The stored size of a private file, or null if nothing is there — so a save
 * can confirm the upload really finished instead of trusting the browser.
 */
export async function getPrivateFileSize(storageKey: string): Promise<number | null> {
  try {
    const object = await getStorageClient().send(
      new HeadObjectCommand({ Bucket: getPrivateBucketName(), Key: storageKey }),
      { abortSignal: AbortSignal.timeout(STORAGE_REQUEST_TIMEOUT_MILLISECONDS) },
    );
    return object.ContentLength ?? null;
  } catch (error) {
    if (error instanceof Error && (error.name === "NotFound" || error.name === "NoSuchKey")) return null;
    throw error;
  }
}

/**
 * A short-lived link that downloads one private file under a friendly name.
 * Call only after an entitlement check has allowed it.
 */
export async function createPrivateFileDownloadUrl(input: {
  storageKey: string;
  downloadFileName: string;
}): Promise<string> {
  return getSignedUrl(
    getStorageClient(),
    new GetObjectCommand({
      Bucket: getPrivateBucketName(),
      Key: input.storageKey,
      ResponseContentDisposition: `attachment; filename="${input.downloadFileName}"`,
      ResponseCacheControl: "private, no-store",
    }),
    { expiresIn: DOWNLOAD_URL_LIFETIME_SECONDS },
  );
}
