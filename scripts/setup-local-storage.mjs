// Creates the local media bucket and lets the browser upload to it.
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

const { R2_ENDPOINT, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET_NAME, NEXT_PUBLIC_SITE_URL } =
  process.env;

if (!R2_ENDPOINT || !R2_ACCESS_KEY_ID || !R2_SECRET_ACCESS_KEY || !R2_BUCKET_NAME) {
  console.error("Set R2_ENDPOINT, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY and R2_BUCKET_NAME in .env.local first.");
  process.exit(1);
}

const client = new S3Client({
  region: "auto",
  endpoint: R2_ENDPOINT,
  forcePathStyle: true,
  credentials: { accessKeyId: R2_ACCESS_KEY_ID, secretAccessKey: R2_SECRET_ACCESS_KEY },
});

try {
  await client.send(new CreateBucketCommand({ Bucket: R2_BUCKET_NAME }));
  console.log(`Created bucket "${R2_BUCKET_NAME}".`);
} catch (error) {
  if (error.name !== "BucketAlreadyOwnedByYou" && error.name !== "BucketAlreadyExists") throw error;
  console.log(`Bucket "${R2_BUCKET_NAME}" already exists.`);
}

await client.send(
  new PutBucketCorsCommand({
    Bucket: R2_BUCKET_NAME,
    CORSConfiguration: {
      CORSRules: [
        {
          AllowedOrigins: [NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"],
          AllowedMethods: ["PUT", "GET"],
          AllowedHeaders: ["content-type", "cache-control"],
          MaxAgeSeconds: 3600,
        },
      ],
    },
  }),
);
console.log(`Browser uploads allowed from ${NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"}.`);
