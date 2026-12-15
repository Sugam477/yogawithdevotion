// The automated part of docs/testing/TEST_CASES.md: access control, payments,
// webhooks, sign-in protection and the security checks, against a running
// production build seeded by scripts/qa/seed.mjs. Every line names its test ID.
// How to run it: docs/TESTING_PLAN.md, "Automated audit". Exits 1 if anything fails.
import { createHmac } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import pg from "pg";
import { startMockGoogle } from "./mock-google.mjs";

const { QA_BASE_URL, DATABASE_URL, RAZORPAY_WEBHOOK_SECRET, CAL_WEBHOOK_SECRET } = process.env;
if (!QA_BASE_URL || !DATABASE_URL?.includes("_qa") || !RAZORPAY_WEBHOOK_SECRET || !CAL_WEBHOOK_SECRET) {
  console.error("Run `source scripts/qa/env.sh` first, in this terminal and the one running the app.");
  process.exit(1);
}

const QA_PASSWORD = "QaPass@1234";
// Features switched off in lib/features.ts must be gone everywhere; switched on, they are tested as usual.
const featuresSource = fs.readFileSync(path.join(process.cwd(), "lib/features.ts"), "utf8");
const isFeatureOn = (name) => new RegExp(`\\b${name}: true,`).test(featuresSource);
const isPdfProgramsOn = isFeatureOn("pdfPrograms");
const isStudioEssentialsOn = isFeatureOn("studioEssentials");
const { AUTH_GOOGLE_ID, AUTH_GOOGLE_SECRET, AUTH_GOOGLE_ISSUER } = process.env;
if (!AUTH_GOOGLE_ISSUER) {
  console.error("AUTH_GOOGLE_ISSUER is missing: source the current scripts/qa/env.sh, then rebuild and restart the app.");
  process.exit(1);
}
const mockGoogle = await startMockGoogle({ issuerUrl: AUTH_GOOGLE_ISSUER, clientId: AUTH_GOOGLE_ID, clientSecret: AUTH_GOOGLE_SECRET });
const db = new pg.Client({ connectionString: DATABASE_URL });
await db.connect();
const queryValue = async (text, values) => (await db.query(text, values)).rows[0]?.value;
const clearRateLimits = () => db.query("DELETE FROM rate_limit_buckets");

// The audit pays this order, so a second run on the same data would fail for the wrong reason.
if ((await queryValue("SELECT status AS value FROM checkout_orders WHERE id = 'cqaorderbopen'")) !== "CREATED") {
  console.error("The QA data was already used. Run npm run qa:seed, restart the app (its cache holds the old data), then audit again.");
  process.exit(1);
}

// ── Results ─────────────────────────────────────────────────────────────────

const results = [];
function check(testId, title, isPassed, detail = "") {
  results.push({ testId, isPassed });
  console.log(`${isPassed ? "PASS" : "FAIL"}  ${testId.padEnd(7)} ${title}${detail ? `  (${detail})` : ""}`);
}

// ── HTTP with a cookie jar per person ───────────────────────────────────────

const jars = { visitor: new Map(), admin: new Map(), studentA: new Map(), studentB: new Map() };

function cookieHeader(jar) {
  return [...jar].map(([name, value]) => `${name}=${value}`).join("; ");
}

function keepCookies(jar, response) {
  for (const cookie of response.headers.getSetCookie()) {
    const [pair] = cookie.split(";");
    const separatorIndex = pair.indexOf("=");
    jar.set(pair.slice(0, separatorIndex), pair.slice(separatorIndex + 1));
  }
}

async function request(pathname, { as = "visitor", method = "GET", headers = {}, body } = {}) {
  const jar = jars[as];
  const response = await fetch(QA_BASE_URL + pathname, {
    method,
    redirect: "manual",
    headers: { cookie: cookieHeader(jar), origin: QA_BASE_URL, ...headers },
    body,
  });
  keepCookies(jar, response);
  const text = await response.text();
  return {
    status: response.status,
    location: response.headers.get("location"),
    headers: response.headers,
    text,
    // Streamed pages answer 200 and redirect or 404 inside the stream.
    redirectedTo: response.headers.get("location") ?? text.match(/NEXT_REDIRECT;[a-z]+;([^;"\\]+)/)?.[1] ?? null,
    isNotFound: response.status === 404 || text.includes("NEXT_HTTP_ERROR_FALLBACK;404"),
  };
}

async function signIn(as, email, password = QA_PASSWORD) {
  jars[as] = new Map();
  const { text } = await request("/api/auth/csrf", { as });
  const { csrfToken } = JSON.parse(text);
  const response = await request("/api/auth/callback/credentials", {
    as,
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ csrfToken, email, password }),
  });
  return response.location ?? "";
}

/** Server Action IDs change with every build, so they are read from the build's manifest. */
const actionManifest = JSON.parse(fs.readFileSync(".next/server/server-reference-manifest.json", "utf8"));
const actionIds = Object.fromEntries(
  Object.entries(actionManifest.node).map(([actionId, entry]) => [entry.exportedName, actionId]),
);

async function callAction(as, actionName, pagePath, args) {
  const response = await request(pagePath, {
    as,
    method: "POST",
    headers: { "next-action": actionIds[actionName], accept: "text/x-component", "content-type": "text/plain;charset=UTF-8" },
    body: JSON.stringify(args),
  });
  const result = response.text.match(/^1:(.*)$/m)?.[1];
  return {
    status: response.status,
    result: result?.startsWith("{") ? JSON.parse(result) : null,
    // A thrown action (e.g. requireAdmin) comes back as "1:E{digest}", with HTTP 200 or 500 depending on the page.
    isRefused: response.status >= 400 || Boolean(result?.startsWith("E{")),
  };
}

/**
 * Submits a page's form the way a browser without JavaScript would. `pageAs`
 * reads the form as someone else, to replay an admin's form as a student.
 */
async function submitForm(as, pagePath, fields, pageAs = as) {
  const page = await request(pagePath, { as: pageAs });
  const firstFieldName = Object.keys(fields)[0];
  // Streaming can send a form twice (shell, then final); the last one is current.
  const form = [...page.text.matchAll(/<form[^>]*>([\s\S]*?)<\/form>/g)]
    .map((match) => match[1])
    .filter((formHtml) => formHtml.includes(`name="${firstFieldName}"`))
    .at(-1);
  const formData = new FormData();
  for (const [, inputTag] of form.matchAll(/(<input[^>]*type="hidden"[^>]*>)/g)) {
    const name = inputTag.match(/name="([^"]*)"/)?.[1];
    const value = inputTag.match(/value="([^"]*)"/)?.[1] ?? "";
    if (name) formData.append(name, value.replaceAll("&quot;", '"').replaceAll("&amp;", "&"));
  }
  for (const [name, value] of Object.entries(fields)) formData.set(name, value);
  return request(pagePath, { as, method: "POST", body: formData });
}

function signWebhook(secret, body) {
  return createHmac("sha256", secret).update(body).digest("hex");
}

async function sendRazorpayWebhook(body, signature = signWebhook(RAZORPAY_WEBHOOK_SECRET, body)) {
  const response = await request("/api/webhooks/razorpay", {
    method: "POST",
    headers: { "content-type": "application/json", ...(signature ? { "x-razorpay-signature": signature } : {}) },
    body,
  });
  return { status: response.status, body: response.text };
}

function refundEvent({ paymentId, refundAmount, totalRefunded = refundAmount, paymentAmount }) {
  return JSON.stringify({
    event: "refund.processed",
    payload: {
      payment: { entity: { id: paymentId, order_id: null, amount: paymentAmount, currency: "INR", status: "refunded", amount_refunded: totalRefunded } },
      refund: { entity: { id: `rfnd_${paymentId}_${totalRefunded}`, payment_id: paymentId, amount: refundAmount, status: "processed" } },
    },
  });
}

function paymentEvent({ event = "payment.captured", paymentId, orderId, amount, status = "captured" }) {
  return JSON.stringify({
    event,
    payload: { payment: { entity: { id: paymentId, order_id: orderId, amount, currency: "INR", status } } },
  });
}

async function sendCalWebhook(payload, signature) {
  const body = JSON.stringify(payload);
  const response = await request("/api/webhooks/cal", {
    method: "POST",
    headers: { "content-type": "application/json", "x-cal-signature-256": signature ?? signWebhook(CAL_WEBHOOK_SECRET, body) },
    body,
  });
  return { status: response.status, body: response.text };
}

// ── T1 Smoke & Auth ─────────────────────────────────────────────────────────

const home = await request("/");
check("QA-001", "App serves the home page", home.status === 200);
if (home.status !== 200) process.exit(1);

await clearRateLimits();
check("QA-014", "Admin signs in", !(await signIn("admin", "admin@qa.test")).includes("error"));
check("QA-013", "Student signs in", !(await signIn("studentA", "studenta@qa.test")).includes("error"));
await signIn("studentB", "studentb@qa.test");

const wrongPassword = await submitForm("visitor", "/sign-in", { email: "studentb@qa.test", password: "Wrong@123" });
const unknownEmail = await submitForm("visitor", "/sign-in", { email: "nobody@qa.test", password: "Wrong@123" });
// The message reaches the page both as HTML (apostrophe escaped) and as data (plain), so match around it.
const signInError = "That email and password don";
check(
  "QA-017",
  "Wrong password and unknown email show the same message",
  wrongPassword.text.includes(signInError) && unknownEmail.text.includes(signInError),
);

// "Continue with Google", end to end, against the stand-in Google (scripts/qa/mock-google.mjs).
async function signInWithGoogle(as, identity) {
  jars[as] = new Map();
  mockGoogle.signInAs(identity);
  const { csrfToken } = JSON.parse((await request("/api/auth/csrf", { as })).text);
  const start = await request("/api/auth/signin/google", {
    as,
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ csrfToken, callbackUrl: `${QA_BASE_URL}/my-practice` }),
  });
  const approval = await fetch(start.location, { redirect: "manual" });
  const callbackUrl = new URL(approval.headers.get("location"));
  const finish = await request(callbackUrl.pathname + callbackUrl.search, { as });
  return { authorizeUrl: new URL(start.location), callbackPath: callbackUrl.pathname + callbackUrl.search, landedOn: finish.location ?? "" };
}

const countUsersWithEmail = (email) => queryValue("SELECT count(*)::int AS value FROM users WHERE lower(email) = lower($1)", [email]);

const newGoogleUser = await signInWithGoogle("visitor", { email: "new.google@qa.test", name: "New Google", isEmailVerified: true });
check(
  "QA-019",
  "Google sign-in asks with PKCE and the account chooser",
  newGoogleUser.authorizeUrl.searchParams.get("code_challenge_method") === "S256" && newGoogleUser.authorizeUrl.searchParams.get("prompt") === "select_account",
);
const newGoogleRole = await queryValue("SELECT role::text || '/' || (password_hash IS NULL)::text AS value FROM users WHERE email = 'new.google@qa.test'");
const newGooglePractice = await request("/my-practice", { as: "visitor" });
check(
  "QA-019",
  "First Google sign-in creates a student account and signs in",
  newGoogleUser.landedOn.endsWith("/my-practice") && newGoogleRole === "STUDENT/true" && newGooglePractice.redirectedTo === null,
  `landed on ${newGoogleUser.landedOn}, account ${newGoogleRole}`,
);
await signInWithGoogle("visitor", { email: "new.google@qa.test", name: "New Google", isEmailVerified: true });
check("QA-019", "Signing in with Google again doesn't make a second account", (await countUsersWithEmail("new.google@qa.test")) === 1);

await signInWithGoogle("visitor", { email: "StudentA@QA.test", name: "Someone Else", isEmailVerified: true });
const existingPractice = await request("/my-practice", { as: "visitor" });
const existingPasswordKept = await queryValue("SELECT (password_hash IS NOT NULL AND name = 'QA Student A')::text AS value FROM users WHERE id = 'cqastudenta00'");
check(
  "QA-019",
  "Google with an existing email joins that account (no duplicate, password and name kept)",
  existingPractice.text.includes("QA Student A") && (await countUsersWithEmail("studenta@qa.test")) === 1 && existingPasswordKept === "true",
);

const unverified = await signInWithGoogle("visitor", { email: "unverified@qa.test", name: "Unverified", isEmailVerified: false });
check(
  "QA-019",
  "An unverified Google email is refused",
  unverified.landedOn.includes("/sign-in?error=AccessDenied") && (await countUsersWithEmail("unverified@qa.test")) === 0,
  `went to ${unverified.landedOn}`,
);

const replayed = await signInWithGoogle("visitor", { email: "replay@qa.test", name: "Replay", isEmailVerified: true });
jars.visitor = new Map();
const replayAttempt = await request(replayed.callbackPath, { as: "visitor" });
check("QA-019", "A used Google sign-in link can't be replayed", (replayAttempt.location ?? "").includes("/sign-in?error="), `went to ${replayAttempt.location}`);

const cancelledAtGoogle = await request("/api/auth/callback/google?error=access_denied");
check("QA-019", "A cancelled Google sign-in returns to our sign-in page", cancelledAtGoogle.location?.includes("/sign-in?error=") ?? false, `went to ${cancelledAtGoogle.location}`);
jars.visitor = new Map();

// ── T2 Access control ───────────────────────────────────────────────────────

for (const protectedPath of ["/my-practice", "/admin", "/admin/students"]) {
  const response = await request(protectedPath);
  check("QA-027", `Visitor is sent to sign in from ${protectedPath}`, response.location?.includes("/sign-in") ?? false);
}

// The account menu shows the student's own email, so only other people's emails count as a leak.
const otherPeoplesEmails = (text) =>
  [...text.matchAll(/[a-z0-9._-]+@qa\.test/g)].map((match) => match[0]).filter((email) => email !== "studentb@qa.test");

for (const adminPath of ["/admin", "/admin/students", "/admin/sales"]) {
  const response = await request(adminPath, { as: "studentB" });
  const leakedEmails = otherPeoplesEmails(response.text);
  check(
    "PT-003",
    `Student is sent away from ${adminPath}`,
    response.redirectedTo === "/my-practice" && leakedEmails.length === 0,
    leakedEmails.join(", "),
  );
}

for (const adminPath of ["/admin/blog", "/admin/blog/new"]) {
  const response = await request(adminPath, { as: "studentB" });
  check("PT-003", `Student is sent away from ${adminPath}`, response.redirectedTo === "/my-practice");
}
check("QA-001", "Public blog page loads", (await request("/blog")).status === 200);

check("PT-008", "Student can't export the students CSV", (await request("/admin/students/export", { as: "studentB" })).status === 404);

const lessonPath = (courseSlug, lessonId) => `/my-practice/courses/${courseSlug}/${lessonId}`;
const lockedMessage = "This lesson is part of the course";
const ownerLesson = await request(lessonPath("qa-course-a", "cqalessona2"), { as: "studentA" });
check("QA-029", "Buyer opens a paid lesson", !ownerLesson.isNotFound && !ownerLesson.text.includes(lockedMessage));

const nonBuyerLesson = await request(lessonPath("qa-course-a", "cqalessona2"), { as: "studentB" });
check(
  "PT-009",
  "Non-buyer sees the lock and no video ID",
  nonBuyerLesson.text.includes(lockedMessage) && !/vid-(secret|preview|draft)-/.test(nonBuyerLesson.text),
  "student B's only purchase is refunded, so this also covers PT-013",
);

const previewLesson = await request(lessonPath("qa-course-a", "cqalessona1"), { as: "studentB" });
check("QA-030", "Free preview lesson opens for a non-buyer", !previewLesson.isNotFound && !previewLesson.text.includes(lockedMessage));
check("PT-010", "Visitor is sent to sign in from a paid lesson", (await request(lessonPath("qa-course-a", "cqalessona2"))).location?.includes("/sign-in") ?? false);
check("PT-011", "Draft course's preview lesson is hidden", (await request(lessonPath("qa-draft", "cqalessond1"), { as: "studentB" })).isNotFound);
check("PT-012", "A lesson can't be opened under another course's address", (await request(lessonPath("qa-course-a", "cqalessonb1"), { as: "studentA" })).isNotFound);

const buyerDownload = await request("/api/pdf-programs/cqapdf000000/download", { as: "studentA" });
check("QA-031", "Buyer gets a short-lived PDF link", buyerDownload.status === 303 && /X-Amz-Expires=300\b/.test(buyerDownload.location ?? ""));
check("PT-015", "Non-buyer can't download the PDF", (await request("/api/pdf-programs/cqapdf000000/download", { as: "studentB" })).status === 404);
check("PT-016", "Malformed PDF id gives 404", (await request("/api/pdf-programs/..%2F..%2Fetc/download", { as: "studentA" })).status === 404);

check("PT-018", "Student can't open another student's order", (await request("/my-practice/orders/cqaorderbopen", { as: "studentA" })).isNotFound);
check("PT-019", "Student can't open another student's session", (await request("/my-practice/sessions/cqabookinga0", { as: "studentB" })).isNotFound);

const progressAttempt = await callAction("studentB", "setLessonCompletedAction", lessonPath("qa-course-a", "cqalessona2"), ["cqalessona2", true]);
check("PT-020", "Non-buyer can't mark a paid lesson complete", Boolean(progressAttempt.result?.errorMessage));

const adminActionAsStudent = await callAction("studentB", "deleteCourseAction", "/admin/courses", ["cqadraft0000"]);
const draftStillExists = await queryValue("SELECT count(*)::int AS value FROM courses WHERE id = 'cqadraft0000'");
check("PT-004", "Student calling an admin action changes nothing", adminActionAsStudent.isRefused && draftStillExists === 1);

// ── T3 Public site & SEO ────────────────────────────────────────────────────

const publicPaths = [
  "/", "/about", "/contact", "/classes", "/yoga", "/mat-pilates", "/sound-healing", "/workshops-and-retreats", "/courses", "/courses/qa-course-a",
  ...(isPdfProgramsOn ? ["/pdf-programs", "/pdf-programs/qa-pdf"] : []),
  ...(isStudioEssentialsOn ? ["/studio-essentials"] : []),
  "/privacy-policy", "/terms", "/refund-policy", "/blog", "/blog/qa-breathing-article",
];
const switchedOffPaths = [
  ...(isPdfProgramsOn ? [] : ["/pdf-programs", "/pdf-programs/qa-pdf"]),
  ...(isStudioEssentialsOn ? [] : ["/studio-essentials"]),
];
const switchedOffAdminPaths = [
  ...(isPdfProgramsOn ? [] : ["/admin/pdf-programs", "/admin/pdf-programs/new", "/admin/pdf-programs/cqapdf000000"]),
  ...(isStudioEssentialsOn ? [] : ["/admin/studio-essentials"]),
];
if (switchedOffPaths.length > 0) {
  const homeHtml = (await request("/")).text;
  const adminHomeHtml = (await request("/admin", { as: "admin" })).text;
  const sitemapXml = (await request("/sitemap.xml")).text;
  const offPathsMissing = [];
  for (const offPath of switchedOffPaths) if (!(await request(offPath)).isNotFound) offPathsMissing.push(offPath);
  for (const offPath of switchedOffAdminPaths) if (!(await request(offPath, { as: "admin" })).isNotFound) offPathsMissing.push(offPath);
  const stillLinked = switchedOffPaths.filter((offPath) => homeHtml.includes(`href="${offPath}"`) || sitemapXml.includes(offPath))
    .concat(switchedOffAdminPaths.filter((offPath) => adminHomeHtml.includes(`href="${offPath}"`)));
  check("QA-108", "Switched-off features are not found and not linked (site, admin, sitemap)", offPathsMissing.length === 0 && stillLinked.length === 0, [...offPathsMissing, ...stillLinked].join(", "));
}
if (!isPdfProgramsOn) {
  const offCheckout = await callAction("studentB", "startCheckoutAction", "/courses/qa-course-a", [{ productType: "pdf-program", productId: "cqapdf000000" }]);
  check("QA-108", "A switched-off PDF program can't be bought", offCheckout.result?.status === "unavailable");
}
for (const publicPath of publicPaths) {
  const { text } = await request(publicPath);
  const head = text.slice(0, text.indexOf("</head>"));
  const headingCount = (text.match(/<h1[\s>]/g) ?? []).length;
  const missing = [
    !/<title>[^<]+/.test(head) && "title",
    !head.includes('<meta name="description"') && "description",
    !head.includes('rel="canonical"') && "canonical",
    !head.includes('property="og:image"') && "og:image",
    headingCount !== 1 && `${headingCount} h1`,
  ].filter(Boolean);
  check("QA-047", `${publicPath} has title, description, canonical, og:image and one h1`, missing.length === 0, missing.join(", "));
}

const robots = (await request("/robots.txt")).text;
check("QA-048", "robots.txt keeps private areas out of search", ["/admin", "/my-practice", "/api/"].every((blocked) => robots.includes(`Disallow: ${blocked}`)));
check("QA-036", "Draft course is not public", (await request("/courses/qa-draft")).isNotFound);
check("QA-046", "Unknown address answers 404", (await request("/this-page-does-not-exist")).status === 404);

const notFoundPage = (await request("/this-page-does-not-exist")).text;
check("QA-046", "The 404 page says \"Page not found\"", notFoundPage.includes("Page not found"));

for (const pagePath of ["/", "/about", "/courses/qa-course-a", "/sign-in"]) {
  const { text } = await request(pagePath);
  const headingLevels = [...text.matchAll(/<h([1-6])[\s>]/g)].map((match) => Number(match[1]));
  const skippedLevel = headingLevels.find((level, index) => index > 0 && level > Math.max(...headingLevels.slice(0, index)) + 1);
  check("QA-098", `${pagePath} never skips a heading level`, skippedLevel === undefined, `h${skippedLevel} too early`);
  const skipLinkAt = text.indexOf('href="#main-content"');
  check("QA-097", `${pagePath} starts with a "Skip to content" link`, skipLinkAt !== -1 && skipLinkAt < text.indexOf("<header") && text.includes('id="main-content"'));
}

// The seed saves no contact details, so the footer has nothing to connect to.
check("QA-045", "Footer hides \"Connect\" while there are no contact details", !(await request("/about")).text.includes(">Connect</p>"));

// ── T9 Blog ─────────────────────────────────────────────────────────────────

const blogList = (await request("/blog")).text;
check("BL-001", "Blog lists published articles only", blogList.includes("QA breathing article") && !blogList.includes("QA draft article"));

const article = await request("/blog/qa-breathing-article");
const articleHead = article.text.slice(0, article.text.indexOf("</head>"));
const blogPosting = [...article.text.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)]
  .map((match) => JSON.parse(match[1]))
  .find((data) => data["@type"] === "BlogPosting");
check(
  "BL-002",
  "Article has its title, summary, canonical, og:type article and BlogPosting data",
  articleHead.includes('content="A short summary for the audit."') &&
    articleHead.includes('href="http://localhost:3100/blog/qa-breathing-article"') &&
    articleHead.includes('property="og:type" content="article"') &&
    blogPosting?.headline === "QA breathing article" && Boolean(blogPosting?.datePublished),
);
check("BL-003", "A draft article is not public", (await request("/blog/qa-draft-article")).isNotFound);
check("BL-003", "Unknown and malformed article addresses give not found", (await request("/blog/no-such-article")).isNotFound && (await request("/blog/Bad%20Slug")).isNotFound);

const formatted = article.text;
check(
  "BL-004",
  "Article formatting: heading, bold, list and an on-site link",
  /<h2[^>]*>Why breath comes first<\/h2>/.test(formatted) && /<strong[^>]*>this part<\/strong>/.test(formatted) && /<a [^>]*href="\/courses"[^>]*>my courses<\/a>/.test(formatted) && formatted.includes("Breathe out longer than in"),
);
const unsafeHrefs = ["javascript:", "/\\evil.com", "//evil.com", "http://evil.com"].filter((href) => formatted.includes(`href="${href}`));
check("BL-005", "Unsafe article links stay plain text", unsafeHrefs.length === 0, unsafeHrefs.join(", "));
check("BL-005", "Script typed into an article is shown as text", !formatted.includes("<script>alert(1)") && !formatted.includes("<img src=x onerror"));

const blogSitemap = (await request("/sitemap.xml")).text;
check("BL-006", "Sitemap lists the blog and published articles, not drafts", blogSitemap.includes("/blog</loc>") && blogSitemap.includes("/blog/qa-breathing-article") && !blogSitemap.includes("qa-draft-article"));

const navigation = (await request("/")).text;
check("BL-011", "Header and footer link to the blog", (navigation.match(/href="\/blog"/g) ?? []).length >= 2);

// Writing, publishing and deleting, as the admin.
const blogFields = { title: "QA new article", slug: "qa-new-article", excerpt: "Written by the audit.", body: "Hello.", coverImageAlternativeText: "" };
const createdArticle = await submitForm("admin", "/admin/blog/new", blogFields);
const newArticleId = createdArticle.location?.match(/\/admin\/blog\/([a-z0-9]+)/)?.[1];
check("BL-007", "Admin writes a new article (starts as a draft)", Boolean(newArticleId) && (await request("/blog/qa-new-article")).isNotFound, `went to ${createdArticle.location}`);

const duplicateSlug = await submitForm("admin", "/admin/blog/new", { ...blogFields, slug: "qa-breathing-article" });
check("BL-007", "A second article can't take the same web address", duplicateSlug.text.includes("Another article already uses this web address name"));
const badFields = await submitForm("admin", "/admin/blog/new", { ...blogFields, title: "", slug: "Not A Slug" });
check("BL-007", "Empty title and a bad web address are refused", badFields.text.includes("Enter a title.") && badFields.text.includes("Lowercase letters, numbers and hyphens only"));

if (newArticleId) {
  await callAction("admin", "setBlogPostPublishedAction", "/admin/blog", [newArticleId, true]);
  const firstPublishedAt = await queryValue("SELECT published_at::text AS value FROM blog_posts WHERE id = $1", [newArticleId]);
  const isListed = (await request("/blog")).text.includes("QA new article") && !(await request("/blog/qa-new-article")).isNotFound;
  await callAction("admin", "setBlogPostPublishedAction", "/admin/blog", [newArticleId, false]);
  const isHiddenAgain = (await request("/blog/qa-new-article")).isNotFound;
  await callAction("admin", "setBlogPostPublishedAction", "/admin/blog", [newArticleId, true]);
  const keptPublishedAt = await queryValue("SELECT published_at::text AS value FROM blog_posts WHERE id = $1", [newArticleId]);
  check("BL-008", "Publish shows it, unpublish hides it, republishing keeps the first date", isListed && isHiddenAgain && Boolean(firstPublishedAt) && firstPublishedAt === keptPublishedAt);

  const studentPublish = await callAction("studentB", "setBlogPostPublishedAction", "/admin/blog", [newArticleId, false]);
  const studentDelete = await callAction("studentB", "deleteBlogPostAction", "/admin/blog", [newArticleId]);
  const studentSave = await submitForm("studentB", "/admin/blog/new", { ...blogFields, slug: "qa-student-article" }, "admin");
  const stillPublished = await queryValue("SELECT is_published::text AS value FROM blog_posts WHERE id = $1", [newArticleId]);
  check(
    "BL-009",
    "A student can't save, publish or delete articles",
    studentPublish.isRefused && studentDelete.isRefused && studentSave.status !== 303 && stillPublished === "true" &&
      (await queryValue("SELECT count(*)::int AS value FROM blog_posts WHERE slug = 'qa-student-article'")) === 0,
    `publish refused ${studentPublish.isRefused}, delete refused ${studentDelete.isRefused}, save ${studentSave.status}, still published ${stillPublished}`,
  );

  await callAction("admin", "deleteBlogPostAction", "/admin/blog", [newArticleId]);
  check("BL-010", "Deleting an article removes it from the site", (await request("/blog/qa-new-article")).isNotFound && !(await request("/blog")).text.includes("QA new article"));
}

// Lists page by path (lib/list-pages.ts), so every list page can be cached.
for (const listPath of ["/courses", ...(isPdfProgramsOn ? ["/pdf-programs"] : []), "/blog"]) {
  const oldStyleLink = await request(`${listPath}?page=2`);
  const pageOne = await request(`${listPath}/page/1`);
  check(
    "QA-039",
    `${listPath}: old ?page=2 links and /page/1 redirect; a page past the end or not a number is not found`,
    oldStyleLink.status === 308 && new URL(oldStyleLink.location ?? "", QA_BASE_URL).pathname === `${listPath}/page/2` &&
      pageOne.status === 308 && new URL(pageOne.location ?? "", QA_BASE_URL).pathname === listPath &&
      (await request(`${listPath}/page/2`)).isNotFound && (await request(`${listPath}/page/abc`)).isNotFound,
  );
}
const reservedSlug = await submitForm("admin", "/admin/courses/new", { title: "QA page", slug: "page", description: "x", priceInr: "1", priceUsd: "1", compareAtInr: "", compareAtUsd: "", thumbnailUrl: "", thumbnailFraming: "" });
check("QA-055", "\"page\" can't be used as a web address name (it's taken by the list pages)", reservedSlug.text.includes("is taken by the list pages"));

// A public page that reads the visitor's session can no longer be served from the cache:
// every visit renders on the server (PERF-001: about 30 requests/s instead of 1,000+).
for (const publicPath of ["/", "/courses", "/courses/qa-course-a", "/blog"]) {
  const cacheControl = (await request(publicPath)).headers.get("cache-control") ?? "";
  check("PERF-001", `${publicPath} is served from the cache`, cacheControl.includes("s-maxage"), cacheControl);
}

// ── T4 Admin panel ──────────────────────────────────────────────────────────

const deleteBoughtCourse = await callAction("admin", "deleteCourseAction", "/admin/courses", ["cqacoursea00"]);
check("QA-058", "A bought course can't be deleted", Boolean(deleteBoughtCourse.result?.errorMessage));

const scriptPayload = "<script>alert(1)</script><img src=x onerror=alert(2)>";
const savedHero = await callAction("admin", "saveContentBlockAction", "/admin/content/hero", [
  "home.hero",
  { eyebrow: scriptPayload, headline: `${scriptPayload} *wellness*`, description: scriptPayload, assurances: ["a", "b", "c"], posterAlternativeText: "", videoSource: "", posterSource: "", posterFraming: "" },
]);
const homeAfterPayload = (await request("/")).text;
check("PT-021", "Script typed into content is shown as text", savedHero.result?.status === "saved" && !homeAfterPayload.includes("<script>alert(1)") && !homeAfterPayload.includes("<img src=x onerror"));

const javascriptLink = await callAction("admin", "saveContentBlockAction", "/admin/content/contact", [
  "site.contact",
  { email: "", whatsappNumber: "", location: "", instagramUrl: "javascript:alert(1)", youtubeUrl: "", facebookUrl: "", instagramFollowersLabel: "", youtubeSubscribersLabel: "", facebookFollowersLabel: "" },
]);
check("PT-021", "javascript: links are refused", javascriptLink.result?.status === "invalid");

for (const [contentType, sizeInBytes] of [["image/svg+xml", 1000], ["text/html", 1000], ["image/jpeg", 11 * 1024 * 1024]]) {
  const upload = await callAction("admin", "createMediaUploadAction", "/admin/content/hero", [{ kind: "image", contentType, sizeInBytes }]);
  check("PT-022", `Upload of ${contentType} (${sizeInBytes} bytes) is refused`, upload.result?.status === "rejected");
}

await db.query("UPDATE users SET name = '=HYPERLINK(\"http://evil\")' WHERE id = 'cqastudentb00'");
const csv = (await request("/admin/students/export", { as: "admin" })).text;
check("PT-025", "CSV export defuses formulas", csv.includes(`"'=HYPERLINK(""http://evil"")"`));

// ── T5 Payments & webhooks ──────────────────────────────────────────────────

const ownedCheckout = await callAction("studentA", "startCheckoutAction", "/courses/qa-course-a", [{ productType: "course", productId: "cqacoursea00" }]);
check("QA-079", "Buying an owned course doesn't take money twice", ownedCheckout.result?.status === "already-owned");
const draftCheckout = await callAction("studentB", "startCheckoutAction", "/courses/qa-draft", [{ productType: "course", productId: "cqadraft0000" }]);
check("PT-028", "A draft product can't be bought", draftCheckout.result?.status === "unavailable");
check("QA-078", "Signed-out visitor is asked to sign in", (await callAction("visitor", "startCheckoutAction", "/courses/qa-course-a", [{ productType: "course", productId: "cqacoursea00" }])).result?.status === "sign-in-required");

const openOrderPayment = paymentEvent({ paymentId: "pay_qa_audit", orderId: "order_qa_bopen", amount: 149900 });
check("PT-030", "Forged Razorpay signature is refused", (await sendRazorpayWebhook(openOrderPayment, "deadbeef")).status === 401);
check("PT-031", "Missing Razorpay signature is refused", (await sendRazorpayWebhook(openOrderPayment, "")).status === 401);
const lowAmount = await sendRazorpayWebhook(paymentEvent({ paymentId: "pay_qa_low", orderId: "order_qa_bopen", amount: 100 }));
check("PT-026", "A payment of the wrong amount grants nothing", lowAmount.body.includes("amount-mismatch"));
check("QA-080", "Other Razorpay events are acknowledged and ignored", (await sendRazorpayWebhook(paymentEvent({ event: "payment.failed", paymentId: "pay_qa_f", orderId: "order_qa_bopen", amount: 149900, status: "failed" }))).body.includes("ignored"));

const lockedBeforePayment = (await request(lessonPath("qa-course-b", "cqalessonb1"), { as: "studentB" })).text.includes(lockedMessage);
const deliveries = [];
for (let attempt = 0; attempt < 3; attempt += 1) deliveries.push((await sendRazorpayWebhook(openOrderPayment)).body);
const purchaseCount = await queryValue("SELECT count(*)::int AS value FROM purchases WHERE provider_payment_id = 'pay_qa_audit'");
check("PT-032", "A replayed webhook creates one purchase", deliveries[0].includes('"fulfilled"') && deliveries.slice(1).every((body) => body.includes("already-fulfilled")) && purchaseCount === 1);
const unlockedAfterPayment = !(await request(lessonPath("qa-course-b", "cqalessonb1"), { as: "studentB" })).text.includes(lockedMessage);
check("QA-074", "A paid webhook unlocks the course", lockedBeforePayment && unlockedAfterPayment, "Razorpay's own popup still needs a browser test");

const oversized = await request("/api/webhooks/razorpay", { method: "POST", headers: { "x-razorpay-signature": "x" }, body: "a".repeat(1_100_000) });
check("PT-033", "Oversized webhook body is refused", oversized.status === 413);

const calBooking = (uid, sessionBookingId) => ({
  triggerEvent: "BOOKING_CREATED",
  payload: { type: "qa-one-to-one", uid, startTime: "2030-01-10T10:00:00Z", ...(sessionBookingId ? { metadata: { sessionBookingId } } : {}) },
});
check("PT-034", "Forged Cal.com signature is refused", (await sendCalWebhook(calBooking("uid_forged"), "abc")).status === 401);
check("PT-035", "Booking without paying is treated as unpaid", (await sendCalWebhook(calBooking("uid_unpaid"))).body.includes("unpaid"));
check("QA-081", "A paid session can be booked", (await sendCalWebhook(calBooking("uid_paid_1", "cqabookinga0"))).body.includes("claimed"));
check("PT-036", "One payment can't book twice", (await sendCalWebhook(calBooking("uid_paid_2", "cqabookinga0"))).body.includes("unpaid"));

// Refunds: student B's course B (paid above as pay_qa_audit) and student A's booked session.
const isCourseBLockedForB = async () => (await request(lessonPath("qa-course-b", "cqalessonb1"), { as: "studentB" })).text.includes(lockedMessage);
const partialRefund = await sendRazorpayWebhook(refundEvent({ paymentId: "pay_qa_audit", refundAmount: 50000, paymentAmount: 149900 }));
check("QA-106", "A partial refund keeps access", partialRefund.body.includes("partial-refund") && !(await isCourseBLockedForB()));
const fullRefundDeliveries = [];
for (let attempt = 0; attempt < 2; attempt += 1) {
  fullRefundDeliveries.push((await sendRazorpayWebhook(refundEvent({ paymentId: "pay_qa_audit", refundAmount: 99900, totalRefunded: 149900, paymentAmount: 149900 }))).body);
}
const refundedStatus = await queryValue("SELECT status::text AS value FROM purchases WHERE provider_payment_id = 'pay_qa_audit'");
check("QA-105", "A full refund removes course access, once", fullRefundDeliveries[0].includes('"refunded"') && fullRefundDeliveries[1].includes("already-refunded") && refundedStatus === "REFUNDED" && (await isCourseBLockedForB()));
check("QA-105", "A refund for a payment we don't know changes nothing", (await sendRazorpayWebhook(refundEvent({ paymentId: "pay_qa_unknown", refundAmount: 100, paymentAmount: 100 }))).body.includes("unknown-payment"));
check("PT-030", "Forged refund signature is refused", (await sendRazorpayWebhook(refundEvent({ paymentId: "pay_qa_asession", refundAmount: 200000, paymentAmount: 200000 }), "deadbeef")).status === 401);
const sessionRefund = await sendRazorpayWebhook(refundEvent({ paymentId: "pay_qa_asession", refundAmount: 200000, paymentAmount: 200000 }));
const refundedSessionStatus = await queryValue("SELECT status::text AS value FROM session_bookings WHERE id = 'cqabookinga0'");
const refundedSessionPage = await request("/my-practice/sessions/cqabookinga0", { as: "studentA" });
check("QA-107", "A refunded session is marked refunded and shows no calendar", sessionRefund.body.includes('"refunded"') && refundedSessionStatus === "REFUNDED" && refundedSessionPage.text.includes("This session was refunded"));
await sendCalWebhook({ triggerEvent: "BOOKING_CANCELLED", payload: { type: "qa-one-to-one", uid: "uid_paid_1", startTime: "2030-01-10T10:00:00Z" } });
const statusAfterCalCancel = await queryValue("SELECT status::text AS value FROM session_bookings WHERE id = 'cqabookinga0'");
check("QA-107", "A refunded session can't be booked again", statusAfterCalCancel === "REFUNDED" && (await sendCalWebhook(calBooking("uid_after_refund", "cqabookinga0"))).body.includes("unpaid"));

// ── T6 Student area ─────────────────────────────────────────────────────────

const ownerProgress = await callAction("studentA", "setLessonCompletedAction", lessonPath("qa-course-a", "cqalessona2"), ["cqalessona2", true]);
check("QA-086", "Buyer marks a lesson complete", ownerProgress.status === 200 && !ownerProgress.result?.errorMessage);

// ── T7 Pentest sweep ────────────────────────────────────────────────────────

await clearRateLimits();
const redirectAttempts = ["https://evil.com", "//evil.com", "/\\evil.com", "/\\/evil.com", "/\t/evil.com", "javascript:alert(1)"];
for (const callbackUrl of redirectAttempts) {
  jars.visitor = new Map();
  const response = await submitForm("visitor", `/sign-in?callbackUrl=${encodeURIComponent(callbackUrl)}`, { email: "studentb@qa.test", password: QA_PASSWORD });
  check("PT-045", `Sign-in with callbackUrl ${JSON.stringify(callbackUrl)} stays on the site`, response.location === "/my-practice", `went to ${response.location}`);
}
jars.visitor = new Map();

await clearRateLimits();
let lastAttempt = "";
for (let attempt = 0; attempt < 11; attempt += 1) lastAttempt = await signIn("visitor", "studenta@qa.test", "Wrong@123");
const correctAfterLimit = await signIn("visitor", "studenta@qa.test");
check("PT-038", "Sign-in locks after 10 wrong passwords for one email", lastAttempt.includes("rate_limited") && correctAfterLimit.includes("rate_limited"));
await clearRateLimits();
jars.visitor = new Map();

const slowSearchStartedAt = Date.now();
const injection = await request(`/admin/students?search=${encodeURIComponent("1' AND pg_sleep(3)--")}`, { as: "admin" });
check("PT-043", "SQL injection in search is harmless", injection.status === 200 && Date.now() - slowSearchStartedAt < 2500);

const crossOrigin = await fetch(QA_BASE_URL + lessonPath("qa-course-a", "cqalessona1"), {
  method: "POST",
  headers: { cookie: cookieHeader(jars.studentA), origin: "https://evil.com", "next-action": actionIds.setLessonCompletedAction, "content-type": "text/plain" },
  body: JSON.stringify(["cqalessona1", true]),
});
const crossOriginWrites = await queryValue("SELECT count(*)::int AS value FROM lesson_progress WHERE lesson_id = 'cqalessona1' AND completed_at IS NOT NULL");
check("PT-046", "A Server Action from another site is refused", crossOrigin.status >= 400 && crossOriginWrites === 0);

const headers = home.headers;
const expectedHeaders = {
  "strict-transport-security": "max-age=",
  "x-content-type-options": "nosniff",
  "referrer-policy": "strict-origin-when-cross-origin",
  "x-frame-options": "DENY",
  "content-security-policy": "frame-ancestors 'none'",
  "permissions-policy": "camera=()",
  "cross-origin-opener-policy": "same-origin-allow-popups",
};
const missingHeaders = Object.entries(expectedHeaders).filter(([name, value]) => !headers.get(name)?.includes(value)).map(([name]) => name);
check("PT-049", "Security headers are sent", missingHeaders.length === 0 && !headers.has("x-powered-by"), missingHeaders.join(", "));

for (const exposedPath of ["/.env", "/.env.local", "/.git/config", "/prisma/schema.prisma", "/package.json"]) {
  check("PT-054", `${exposedPath} is not served`, (await request(exposedPath)).status === 404);
}

for (const internalUrl of ["http://169.254.169.254/latest", "http://localhost:5432/", "https://evil.com/x.png"]) {
  const response = await request(`/_next/image?url=${encodeURIComponent(internalUrl)}&w=64&q=75`);
  check("PT-056", `Image optimiser refuses ${internalUrl}`, response.status === 400);
}

const secretPattern = /RAZORPAY_KEY_SECRET|RAZORPAY_WEBHOOK_SECRET|AUTH_SECRET|R2_SECRET_ACCESS_KEY|DATABASE_URL|yoga_local_only|qa_razorpay_webhook/;
const leakedFiles = [];
for (const entry of fs.readdirSync(".next/static", { recursive: true, withFileTypes: true })) {
  if (entry.isFile() && secretPattern.test(fs.readFileSync(path.join(entry.parentPath, entry.name), "utf8"))) leakedFiles.push(entry.name);
}
check("PT-052", "No secrets in the browser bundle", leakedFiles.length === 0, leakedFiles.slice(0, 3).join(", "));

// ── Summary ─────────────────────────────────────────────────────────────────

await db.end();
await mockGoogle.close();
const failures = results.filter((result) => !result.isPassed);
console.log(`\n${results.length - failures.length} passed, ${failures.length} failed.`);
if (failures.length > 0) {
  console.log(`Failed: ${[...new Set(failures.map((failure) => failure.testId))].join(", ")}. Record them in docs/testing/TEST_CASES.md.`);
  process.exit(1);
}
