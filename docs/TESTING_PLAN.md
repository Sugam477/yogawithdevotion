# Testing Plan — QA and Penetration Testing

How to test YogaWithDevotion before launch: manual QA (positive and negative
cases) plus a penetration test of the parts that protect paid content and money.

- **Tracker:** [`docs/testing/TEST_CASES.md`](testing/TEST_CASES.md) — all 161 cases
  as a checklist, plus a "Bugs found" table.
- **IDs:** `QA-###` = functional QA, `PT-###` = penetration test.
- **Priority:** **P0** = blocker, must pass before launch · **P1** = must fix before launch · **P2** = fix when possible.
- **Status values:** `Not run` · `Pass` · `Fail` · `Blocked` (feature or account not ready yet) · `Retest`.

---

## How to work through it

1. Open `TEST_CASES.md`, start at the phase you're on, P0 cases first.
2. For each case: run the steps, compare with **Expected**, fill **Result:**.
   Pass → tick the box `- [x]`.
3. On a **Fail**: write `FAIL — what happened` in **Result:**, add a row to the
   **Bugs found** table at the bottom, fix it, then write `Retest` and run it again.
4. A phase is **done** when every P0 and P1 case in it is ticked (or `Blocked`
   with a reason). P2 failures can carry over as known issues. Update the
   **Passed** column in the Summary table as you go.
5. Do **not** tick anything in `ROADMAP.md` because of a test here unless it
   also meets the roadmap's "verified" rule.

> **Rule for every pentest row:** only test your own local machine, or
> staging/production you own. Never point scanners at Razorpay, Cal.com,
> Bunny, Neon or any other provider — their terms forbid it.

---

## Set-up (once, before T1)

| What | How |
|---|---|
| Local app | `npm run db:up`, `npx prisma migrate dev`, `npm run build && npm start` (test against the production build, not `dev`) |
| Test accounts | **admin** (role `ADMIN` set in DB), **student A** (owns one course + one PDF + one paid session), **student B** (owns nothing), **visitor** (private window) |
| Test data | 1 published course with 3 lessons (1 preview), 1 draft course with a preview lesson, 1 published PDF program, 1 paid session type |
| DB viewer | `npx prisma studio` — to check rows were (or weren't) created |
| Browsers | One normal window + one private window, so you can be two people at once |
| Pentest tools (free) | Browser DevTools · **Burp Suite Community** or **OWASP ZAP** (intercept and replay requests) · `curl` · `npm audit` |
| Payments | Razorpay **test** keys + a tunnel (`cloudflared tunnel --url localhost:3000`) so the webhook can reach you |

---

## Phases

Ordered so that each phase builds on the last, and the riskiest things (who can
see paid content, who can take money) are tested earliest.

| Phase | Focus | Cases | Can run now? | Est. time |
|---|---|---|---|---|
| **T1** Smoke & Auth | Build, sign-up, sign-in, sign-out, forgot/reset password | 28 | ✅ Yes | ½ day |
| **T2** Access control | Admin vs student vs visitor, paid lessons, PDFs, IDOR | 24 | ✅ Yes (seed a purchase in DB) | 1 day |
| **T3** Public site & SEO | Pages, content from DB, 404s, metadata, sitemap | 20 | ✅ Yes | ½ day |
| **T4** Admin panel | Courses, lessons, prices, content, uploads, students, sales | 26 | ✅ Yes | 1 day |
| **T5** Payments & webhooks | Razorpay checkout, webhook signature/replay, Cal.com | 20 | 🟡 Needs Razorpay test keys + tunnel | 1 day |
| **T6** Student area | Dashboard, player, progress, account | 10 | ✅ Yes | ½ day |
| **T7** Pentest sweep | Rate limits, injection, redirects, headers, secrets, scans | 22 | ✅ Mostly (cookie flags need HTTPS) | 1 day |
| **T8** Non-functional & launch | 390px, dark mode, devices, Lighthouse, a11y, production re-run | 11 | 🟡 Some wait for Phase 6 deploy | 1 day |

### T1 — Smoke & Auth
**Goal:** the app builds and the front door works.
**Exit:** all P0/P1 pass. If T1 fails, stop — nothing else is meaningful.
Key checks: wrong password and unknown email give the *same* message
(no account enumeration); reset links are one-time and expire.

### T2 — Access control ⚠️ most important
**Goal:** prove CLAUDE.md §5 — paid content is only reachable by the right people.
**How:** for each paid URL, try it as visitor, student B and student A. Then:
- Open DevTools → Network and **search the page HTML and RSC responses for the
  video ID / video URL** while locked. It must not appear anywhere.
- In Burp/DevTools, copy a Server Action request made as admin and replay it
  with student B's cookie (PT-004). It must fail.
- Change IDs in URLs (orders, sessions, lessons from another course).

**Exit:** every P0 passes. A single failure here is a launch blocker.

### T3 — Public site & SEO
**Goal:** what visitors and Google see is correct and comes from the database.
Use "View page source", `/sitemap.xml`, `/robots.txt`, and Google's Rich
Results Test.

### T4 — Admin panel
**Goal:** the teacher can run the site without you. Includes the admin-side
pentest rows: stored XSS in content (PT-021), file-type tricks on upload
(PT-022/023), private PDF bucket (PT-024), CSV formula injection (PT-025).

### T5 — Payments & webhooks
**Goal:** money in → access granted exactly once; anything else → nothing granted.
**How to test webhooks without Razorpay:** send your own requests with `curl`
— one with a wrong signature (expect 401), one correctly signed with
`RAZORPAY_WEBHOOK_SECRET` (expect 200), then resend the same signed body
(expect still one Purchase). Stripe rows stay `Blocked` until Stripe is built.

### T6 — Student area
**Goal:** a buyer can use what they bought; progress and account changes stick.

### T7 — Pentest sweep
**Goal:** a structured attack pass over the whole app, OWASP Top 10 style.
Suggested order:
1. `npm audit --omit=dev` (PT-057)
2. Secrets in bundle: `grep -r "RAZORPAY_KEY_SECRET\|DATABASE_URL\|AUTH_SECRET" .next/static` (PT-052)
3. Headers: `curl -I http://localhost:3000/` (PT-049)
4. Rate limits with a small script or Burp Intruder (PT-038…042)
5. Injection, XSS, open redirect payloads from the test cases (PT-043…045)
6. OWASP ZAP baseline scan (PT-058):
   `docker run --network host -t ghcr.io/zaproxy/zaproxy:stable zap-baseline.py -t http://localhost:3000`

**Exit:** no High findings open; Mediums logged with a decision.

### T8 — Non-functional & launch
**Goal:** it works for a student on a phone, in both themes, and the production
deploy behaves exactly like local. The two `Production` rows run in roadmap
Phase 6, after deploy — repeat every P0 from T2 and T5 against the real domain.

---

## Automated audit — run this after every change

`scripts/qa/audit.mjs` runs 101 checks from `TEST_CASES.md` in about a minute:
access control, IDOR, payments and webhooks, sign-in protection, open redirects,
XSS, uploads, CSV export, SEO tags, security headers and "Continue with Google"
(against a stand-in Google that the audit starts itself — no real account needed). Each line names its test
ID. It works on its own database (`yogawithdevotion_qa`), so your development
data is never touched.

```bash
# Terminal 1 — fresh test data, a production build, the app on port 3100
source scripts/qa/env.sh
npm run qa:seed
npm run build && npx next start -p 3100

# Terminal 2 — the audit
source scripts/qa/env.sh
npm run qa:audit
```

- **All PASS** → tick those IDs in `TEST_CASES.md` with the date.
- **Any FAIL** → it exits with code 1 and lists the failed IDs. Log them under
  *Bugs found*, fix them, then run the audit again.
- **Run it again:** `npm run qa:seed`, restart the app (it caches the old data),
  then audit. The audit refuses to run on data a previous run already used.
- **Afterwards:** run `npm run build` again before using `npm start` normally.
  The QA build has test settings baked in.
- **Add a check** to `audit.mjs` whenever you add a feature or fix a bug, so it
  can never quietly come back.

What it can't do (still by hand, in a browser): the Razorpay popup, the 390px and
dark-mode look, real phones, Lighthouse, screen readers, and production.

---

## When to re-test

| After you change… | Re-run |
|---|---|
| `lib/entitlements.ts`, `proxy.ts`, any `(student)`/`(admin)` layout | All of **T2** |
| Auth, password or rate-limit code | **T1** + T7 rate-limit rows |
| Checkout, webhooks, `lib/money.ts` | All of **T5** |
| Upload or storage code | T4 media/PDF rows + PT-024 |
| `next.config.ts` headers or image settings | PT-049, PT-050, PT-056 |
| Dependencies upgraded | `npm audit` (PT-057) + T1 smoke |
| Any code change | `npm run qa:audit` (above) |
| Before every production deploy | `npm run qa:audit` + all **P0** rows |

---

## Later: automate the boring parts (optional, recommended)

Manual first is right for now — it finds the real problems. Once the checklist is
green, turn the P0 rows into automated tests so they never silently break:

1. **Playwright** (end-to-end): sign-in, access control matrix (T2), buy flow
   with a mocked webhook. Run in GitHub Actions on every push.
2. **Vitest** (unit): `lib/money.ts`, Zod schemas in `lib/validations/`,
   webhook signature checks, `decideCalBooking`.
3. **ZAP baseline** in CI against a preview deploy, weekly.

Only add these when the manual pass is done — automating a flow that still
changes every week costs more than it saves.
