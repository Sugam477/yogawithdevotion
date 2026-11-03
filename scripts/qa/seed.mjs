// Creates (or empties) the QA database and fills it with known test data for
// the automated audit. Run after `source scripts/qa/env.sh`: npm run qa:seed
// Refuses to run against any database whose name doesn't end in "_qa".
import { execSync } from "node:child_process";
import { randomBytes, scryptSync } from "node:crypto";
import pg from "pg";

const { DATABASE_URL, QA_ADMIN_DATABASE_URL } = process.env;
const databaseName = DATABASE_URL ? new URL(DATABASE_URL).pathname.slice(1) : "";
if (!databaseName.endsWith("_qa") || !QA_ADMIN_DATABASE_URL) {
  console.error("Run `source scripts/qa/env.sh` first: the QA seed only writes to a database ending in _qa.");
  process.exit(1);
}

// Every QA account uses this password; scripts/qa/audit.mjs signs in with it.
const QA_PASSWORD = "QaPass@1234";

// Same format as lib/password.ts, so these accounts can sign in normally.
function hashPassword(password) {
  const salt = randomBytes(16);
  const key = scryptSync(password, salt, 64, { N: 2 ** 15, r: 8, p: 1, maxmem: 64 * 1024 * 1024 });
  return ["scrypt", 2 ** 15, 8, 1, salt.toString("base64"), key.toString("base64")].join("$");
}

const adminClient = new pg.Client({ connectionString: QA_ADMIN_DATABASE_URL });
await adminClient.connect();
const { rowCount } = await adminClient.query("SELECT 1 FROM pg_database WHERE datname = $1", [databaseName]);
if (rowCount === 0) await adminClient.query(`CREATE DATABASE "${databaseName}"`);
await adminClient.end();

execSync("npx prisma migrate deploy", { stdio: "inherit", env: process.env });

const db = new pg.Client({ connectionString: DATABASE_URL });
await db.connect();
const query = (text, values) => db.query(text, values);

const tables = await query(
  "SELECT tablename FROM pg_tables WHERE schemaname = 'public' AND tablename <> '_prisma_migrations'",
);
await query(`TRUNCATE ${tables.rows.map((row) => `"${row.tablename}"`).join(", ")} CASCADE`);

// IDs are lowercase, cuid-shaped, and easy to recognise in the audit output.
const passwordHash = hashPassword(QA_PASSWORD);
const users = [
  ["cqaadmin0000", "admin@qa.test", "QA Admin", "ADMIN"],
  ["cqastudenta00", "studenta@qa.test", "QA Student A", "STUDENT"],
  ["cqastudentb00", "studentb@qa.test", "QA Student B", "STUDENT"],
];
for (const [id, email, name, role] of users) {
  await query(
    "INSERT INTO users (id, email, name, password_hash, role, updated_at) VALUES ($1, $2, $3, $4, $5, now())",
    [id, email, name, passwordHash, role],
  );
}

const courses = [
  ["cqacoursea00", "qa-course-a", "PUBLISHED", 1],
  ["cqacourseb00", "qa-course-b", "PUBLISHED", 2],
  ["cqadraft0000", "qa-draft", "DRAFT", 3],
];
for (const [id, slug, status, sortOrder] of courses) {
  await query(
    `INSERT INTO courses (id, slug, title, description, price_in_paise, price_in_cents, status, sort_order, updated_at)
     VALUES ($1, $2, $3, 'A course for the automated audit.', 149900, 1999, $4, $5, now())`,
    [id, slug, `QA ${slug}`, status, sortOrder],
  );
}

// Each video ID is unique text, so the audit can search pages for leaks.
const lessons = [
  ["cqalessona1", "cqacoursea00", "vid-preview-a1", 1, true],
  ["cqalessona2", "cqacoursea00", "vid-secret-a2", 2, false],
  ["cqalessonb1", "cqacourseb00", "vid-secret-b1", 1, false],
  ["cqalessond1", "cqadraft0000", "vid-draft-d1", 1, true],
];
for (const [id, courseId, videoId, position, isPreview] of lessons) {
  await query(
    `INSERT INTO lessons (id, course_id, title, video_id, position, is_preview, duration_seconds, updated_at)
     VALUES ($1, $2, $3, $4, $5, $6, 600, now())`,
    [id, courseId, `QA lesson ${id}`, videoId, position, isPreview],
  );
}

await query(
  `INSERT INTO pdf_programs (id, slug, title, description, price_in_paise, price_in_cents, file_storage_key, is_published, updated_at)
   VALUES ('cqapdf000000', 'qa-pdf', 'QA PDF', 'A PDF for the audit.', 49900, 999, 'pdf-programs/qa.pdf', true, now())`,
);
await query(
  `INSERT INTO session_types (id, slug, title, description, duration_minutes, price_in_paise, price_in_cents, cal_event_slug, is_published, updated_at)
   VALUES ('cqasession00', 'qa-session', 'QA 1:1', 'A session for the audit.', 60, 200000, 2500, 'qa-one-to-one', true, now())`,
);

/** A paid order and its purchase, as the Razorpay webhook would have written them. */
async function addPurchase(key, userId, productColumn, productId, amount, purchaseStatus) {
  await query(
    `INSERT INTO checkout_orders (id, user_id, ${productColumn}, amount_in_smallest_unit, currency, provider, provider_order_id, status, updated_at)
     VALUES ($1, $2, $3, $4, 'INR', 'RAZORPAY', $5, 'PAID', now())`,
    [`cqaorder${key}`, userId, productId, amount, `order_qa_${key}`],
  );
  await query(
    `INSERT INTO purchases (id, user_id, ${productColumn}, amount_in_smallest_unit, currency, provider, provider_payment_id, status, updated_at)
     VALUES ($1, $2, $3, $4, 'INR', 'RAZORPAY', $5, $6, now())`,
    [`cqapurchase${key}`, userId, productId, amount, `pay_qa_${key}`, purchaseStatus],
  );
}

// Student A owns course A, the PDF and a session. Student B's only purchase was refunded.
await addPurchase("acourse", "cqastudenta00", "course_id", "cqacoursea00", 149900, "COMPLETED");
await addPurchase("apdf", "cqastudenta00", "pdf_program_id", "cqapdf000000", 49900, "COMPLETED");
await addPurchase("asession", "cqastudenta00", "session_type_id", "cqasession00", 200000, "COMPLETED");
await query(
  `INSERT INTO session_bookings (id, user_id, session_type_id, purchase_id, checkout_order_id, updated_at)
   VALUES ('cqabookinga0', 'cqastudenta00', 'cqasession00', 'cqapurchaseasession', 'cqaorderasession', now())`,
);
await addPurchase("brefund", "cqastudentb00", "course_id", "cqacoursea00", 149900, "REFUNDED");

// An unpaid order of B's: the webhook tests pay it, the IDOR tests try to read it as A.
await query(
  `INSERT INTO checkout_orders (id, user_id, course_id, amount_in_smallest_unit, currency, provider, provider_order_id, updated_at)
   VALUES ('cqaorderbopen', 'cqastudentb00', 'cqacourseb00', 149900, 'INR', 'RAZORPAY', 'order_qa_bopen', now())`,
);

// One published article using every bit of formatting, plus the tricks the
// renderer must refuse; and one draft that must stay hidden.
const articleBody = [
  "## Why breath comes first",
  "Slow breathing calms the body. Read **this part** carefully, then see [my courses](/courses).",
  "- Sit tall\n- Breathe out longer than in",
  "Unsafe links stay plain text: [one](javascript:alert(1)) [two](/\\evil.com) [three](//evil.com) [four](http://evil.com)",
  "<script>alert(1)</script><img src=x onerror=alert(2)>",
].join("\n\n");
await query(
  `INSERT INTO blog_posts (id, slug, title, excerpt, body, is_published, published_at, updated_at)
   VALUES ('cqablogpub000', 'qa-breathing-article', 'QA breathing article', 'A short summary for the audit.', $1, true, now(), now()),
          ('cqablogdraft00', 'qa-draft-article', 'QA draft article', 'Not public yet.', 'Draft text.', false, null, now())`,
  [articleBody],
);

await db.end();
console.log(`Seeded ${databaseName}. Build and start the app with the same environment, then run npm run qa:audit.`);
