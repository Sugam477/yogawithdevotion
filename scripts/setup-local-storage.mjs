// Creates the local media bucket and the private files bucket (paid PDFs), and
// lets the browser upload to both.
// Run once after `npm run db:up`: npm run storage:setup
// Production R2: create the bucket and set the same CORS rule in the Cloudflare
// dashboard instead (see docs/CONVENTIONS.md §15).
import { config as loadEnvFile } from "dotenv";
import {
  CreateBucketCommand,
  PutBucketCorsCommand,
  S3Client,
} from "@aws-sdk/client-s3";

loadEnvFile({ path: ".env.local", quiet: true });

const {
  R2_ENDPOINT,
  R2_ACCESS_KEY_ID,
  R2_SECRET_ACCESS_KEY,
  R2_BUCKET_NAME,
  R2_PRIVATE_BUCKET_NAME,
  NEXT_PUBLIC_SITE_URL,
} = process.env;

if (!R2_ENDPOINT || !R2_ACCESS_KEY_ID || !R2_SECRET_ACCESS_KEY || !R2_BUCKET_NAME || !R2_PRIVATE_BUCKET_NAME) {
  console.error(
    "Set R2_ENDPOINT, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET_NAME and R2_PRIVATE_BUCKET_NAME in .env.local first.",
  );
  process.exit(1);
}

const client = new S3Client({
  region: "auto",
  endpoint: R2_ENDPOINT,
  forcePathStyle: true,
  credentials: { accessKeyId: R2_ACCESS_KEY_ID, secretAccessKey: R2_SECRET_ACCESS_KEY },
});

const allowedOrigin = NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

for (const bucketName of [R2_BUCKET_NAME, R2_PRIVATE_BUCKET_NAME]) {
  try {
    await client.send(new CreateBucketCommand({ Bucket: bucketName }));
    console.log(`Created bucket "${bucketName}".`);
  } catch (error) {
    if (error.name !== "BucketAlreadyOwnedByYou" && error.name !== "BucketAlreadyExists") throw error;
    console.log(`Bucket "${bucketName}" already exists.`);
  }

  await client.send(
    new PutBucketCorsCommand({
      Bucket: bucketName,
      CORSConfiguration: {
        CORSRules: [
          {
            AllowedOrigins: [allowedOrigin],
            AllowedMethods: ["PUT", "GET"],
            AllowedHeaders: ["content-type", "cache-control"],
            MaxAgeSeconds: 3600,
          },
        ],
      },
    }),
  );
}
console.log(`Browser uploads allowed from ${allowedOrigin}.`);
// Only the media bucket is publicly readable: docker/seaweedfs/s3.json grants
// anonymous "Read:media" and nothing else.
