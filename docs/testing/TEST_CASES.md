# Test Cases — QA and Penetration Testing

The tracker for every test in [TESTING_PLAN.md](../TESTING_PLAN.md). Work phase by phase, P0 first.

## How to mark a case

| Result | Write it like this |
|---|---|
| Not run | `- [ ] **QA-001** …` (leave as is) |
| Pass | Tick the box: `- [x]`, and fill **Result:** with `Pass — <date>` |
| Fail | Leave the box empty, fill **Result:** with `FAIL — what happened`, and add a row to [Bugs found](#bugs-found) |
| Blocked | **Result:** `Blocked — reason` (some are pre-marked) |
| Retest | After a fix, **Result:** `Retest — BUG-00n fixed`, run it again, then tick it |

`QA` = functional test · `PT` = penetration test · **P0** must pass before launch · **P1** fix before launch · **P2** fix when possible.

Tip: search this file for `FAIL` to list every open failure, and `- [ ]` for everything still to do.

## Summary

| Phase | Cases | P0 | Passed |
|---|---|---|---|
| T1 Smoke & Auth | 28 | 9 | 0 |
| T2 Access control | 24 | 18 | 0 |
| T3 Public site & SEO | 20 | 0 | 0 |
| T4 Admin panel | 26 | 6 | 0 |
| T5 Payments & webhooks | 20 | 10 | 0 |
| T6 Student area | 10 | 1 | 0 |
| T7 Pentest sweep | 22 | 4 | 0 |
| T8 Non-functional & launch | 11 | 3 | 0 |
| **Total** | **161** | **51** | **0** |

## T1 Smoke & Auth

### Smoke

- [ ] **QA-001** · P0 · QA · Positive — App builds and starts
  - **Given:** Clean checkout, .env.local filled
  - **Steps:** 1) npm run db:up 2) npx prisma migrate dev 3) npm run build 4) npm start
  - **Expected:** Build passes with no TypeScript errors; app serves on localhost:3000
  - **Result:** 

- [ ] **QA-002** · P1 · QA · Negative — Bad env value fails fast
  - **Steps:** 1) Set DATABASE_URL to 'not-a-url' 2) npm run dev
  - **Data:** `DATABASE_URL=not-a-url`
  - **Expected:** Startup fails with a clear Zod env error; no half-running server
  - **Result:** 

- [ ] **QA-003** · P1 · QA · Positive — Every top menu link opens
  - **Given:** App running
  - **Steps:** 1) Click each menu item (About, Yoga, Mat Pilates, Sound healing, Workshops, Contact, Book a session)
  - **Expected:** Each page loads with no error page and no console errors
  - **Result:** 

### Create account

- [ ] **QA-004** · P0 · QA · Positive — Create account with valid details
  - **Given:** Signed out
  - **Steps:** 1) Go to /create-account 2) Fill name, email, WhatsApp, password 3) Submit
  - **Data:** `Name: Test Student; email: student1@test.com; WhatsApp: 919812345678; password: Yoga@1234`
  - **Expected:** Account created, signed in, lands on /my-practice; role is STUDENT in DB
  - **Result:** 

- [ ] **QA-005** · P2 · QA · Positive — WhatsApp is optional
  - **Given:** Signed out
  - **Steps:** 1) Create account leaving WhatsApp empty
  - **Expected:** Account is created; WhatsApp stored empty
  - **Result:** 

- [ ] **QA-006** · P2 · QA · Positive — WhatsApp with spaces and plus sign is cleaned
  - **Given:** Signed out
  - **Steps:** 1) Enter WhatsApp with spaces/+ 2) Submit
  - **Data:** `Input: +91 98123 45678`
  - **Expected:** Saved as digits only: 919812345678
  - **Result:** 

- [ ] **QA-007** · P1 · QA · Negative — Duplicate email is refused
  - **Given:** student1@test.com exists
  - **Steps:** 1) Create account with the same email (different case)
  - **Data:** `STUDENT1@Test.com`
  - **Expected:** Friendly error; no second user row; email compared case-insensitively
  - **Result:** 

- [ ] **QA-008** · P1 · QA · Negative — Password shorter than 8 chars
  - **Steps:** 1) Enter 7-char password 2) Submit
  - **Data:** `abc1234`
  - **Expected:** Inline error 'Use at least 8 characters.'; no account
  - **Result:** 

- [ ] **QA-009** · P2 · QA · Negative — Password longer than 128 chars
  - **Steps:** 1) Paste 129-char password 2) Submit
  - **Data:** `129 x 'a'`
  - **Expected:** Error 'Use at most 128 characters.'; server not slowed
  - **Result:** 

- [ ] **QA-010** · P1 · QA · Negative — Invalid email format
  - **Steps:** 1) Enter bad email 2) Submit
  - **Data:** `student@; test@@x.com; plain text`
  - **Expected:** Error 'Enter a valid email address.'
  - **Result:** 

- [ ] **QA-011** · P2 · QA · Negative — Empty name / only spaces
  - **Steps:** 1) Leave name blank or spaces 2) Submit
  - **Data:** `Name of 3 spaces`
  - **Expected:** Error 'Enter your name.'
  - **Result:** 

- [ ] **QA-012** · P2 · QA · Negative — WhatsApp with letters or too short
  - **Steps:** 1) Enter invalid WhatsApp 2) Submit
  - **Data:** `98abc; 12345`
  - **Expected:** Error 'Digits only, with the country code…'
  - **Result:** 

### Sign in

- [ ] **QA-013** · P0 · QA · Positive — Student signs in with correct password
  - **Given:** Student account exists
  - **Steps:** 1) /sign-in 2) Enter email + password 3) Submit
  - **Data:** `student1@test.com / Yoga@1234`
  - **Expected:** Signed in, lands on /my-practice
  - **Result:** 

- [ ] **QA-014** · P0 · QA · Positive — Admin signs in and lands on admin
  - **Given:** User with role ADMIN
  - **Steps:** 1) Sign in as admin
  - **Expected:** Lands on /admin
  - **Result:** 

- [ ] **QA-015** · P1 · QA · Positive — Sign-in returns to requested page
  - **Given:** Signed out
  - **Steps:** 1) Open /my-practice/account 2) Get sent to sign-in 3) Sign in
  - **Expected:** Returned to /my-practice/account after sign-in
  - **Result:** 

- [ ] **QA-016** · P0 · QA · Negative — Wrong password
  - **Given:** Student exists
  - **Steps:** 1) Enter correct email, wrong password
  - **Data:** `Wrong@123`
  - **Expected:** Generic 'email or password incorrect' error; does not say which one is wrong
  - **Result:** 

- [ ] **QA-017** · P1 · QA · Negative — Unknown email shows same error as wrong password
  - **Steps:** 1) Sign in with an email that has no account
  - **Data:** `nobody@test.com`
  - **Expected:** Exact same message and similar timing as wrong password (no account enumeration)
  - **Result:** 

- [ ] **QA-018** · P2 · QA · Negative — Empty fields
  - **Steps:** 1) Submit empty form
  - **Expected:** Validation messages; no server error
  - **Result:** 

- [ ] **QA-019** · P1 · QA · Positive — Google sign-in
  - **Given:** AUTH_GOOGLE_ID/SECRET set
  - **Steps:** 1) Click Continue with Google 2) Choose account
  - **Expected:** Account created/linked, signed in, role STUDENT
  - **Result:** Blocked — Needs Google OAuth keys

### Sign out

- [ ] **QA-020** · P1 · QA · Positive — Sign out ends the session
  - **Given:** Signed in
  - **Steps:** 1) Click Sign out 2) Press browser Back 3) Open /my-practice
  - **Expected:** Redirected to /sign-in; private page not shown from cache
  - **Result:** 

### Forgot password

- [ ] **QA-021** · P0 · QA · Positive — Reset link email for existing user
  - **Given:** Student exists
  - **Steps:** 1) /forgot-password 2) Enter email 3) Open link from dev terminal / inbox
  - **Data:** `student1@test.com`
  - **Expected:** Neutral success message; one email with link to /reset-password valid for 30 min
  - **Result:** 

- [ ] **QA-022** · P1 · QA · Negative — Unknown email gets same message
  - **Steps:** 1) /forgot-password with unknown email
  - **Data:** `nobody@test.com`
  - **Expected:** Same success message as real email; no email sent (no enumeration)
  - **Result:** 

### Reset password

- [ ] **QA-023** · P0 · QA · Positive — Set new password from link
  - **Given:** Valid reset link
  - **Steps:** 1) Open link 2) Enter + confirm new password 3) Sign in with it
  - **Data:** `NewYoga@123`
  - **Expected:** Password changed; old password no longer works; new one works
  - **Result:** 

- [ ] **QA-024** · P0 · QA · Negative — Reset link used twice
  - **Given:** Link already used once
  - **Steps:** 1) Open the same link again 2) Submit
  - **Expected:** Refused: link invalid/expired
  - **Result:** 

- [ ] **QA-025** · P1 · QA · Negative — Expired reset link (>30 min)
  - **Given:** Link older than 30 min (or edit expiry in DB)
  - **Steps:** 1) Open link 2) Submit new password
  - **Expected:** Refused: link expired
  - **Result:** 

- [ ] **QA-026** · P1 · QA · Negative — Confirm password doesn't match
  - **Given:** Valid link
  - **Steps:** 1) Enter different confirm password
  - **Expected:** Error 'This doesn't match the new password.'
  - **Result:** 

- [ ] **PT-001** · P1 · Pentest · Negative — Tampered / random token
  - **Steps:** 1) Open /reset-password?token=&lt;random 43 chars> and malformed tokens
  - **Data:** `Tokens: AAAA…; ../../; ' OR 1=1--`
  - **Expected:** Generic invalid-link message; no stack trace; no DB error
  - **Result:** 

- [ ] **PT-002** · P0 · Pentest · Negative — Other sessions die after password reset
  - **Given:** Signed in on browser A
  - **Steps:** 1) In browser B reset password 2) Refresh browser A
  - **Expected:** Browser A session is signed out
  - **Result:** 

## T2 Access control

### Route guard

- [ ] **QA-027** · P0 · QA · Negative — Visitor opens student area
  - **Given:** Signed out
  - **Steps:** 1) Open /my-practice
  - **Expected:** Redirected to /sign-in?callbackUrl=/my-practice
  - **Result:** 

- [ ] **QA-028** · P0 · QA · Negative — Visitor opens admin
  - **Given:** Signed out
  - **Steps:** 1) Open /admin and /admin/courses
  - **Expected:** Redirected to /sign-in
  - **Result:** 

- [ ] **PT-003** · P0 · Pentest · Negative — Student opens admin pages by URL
  - **Given:** Signed in as student
  - **Steps:** 1) Open /admin, /admin/students, /admin/sales, /admin/courses/new
  - **Expected:** Sent to /my-practice; no admin data in HTML or RSC payload
  - **Result:** 

- [ ] **PT-004** · P0 · Pentest · Negative — Student calls admin Server Action directly
  - **Given:** Signed in as student; capture an admin action ID from admin session in DevTools
  - **Steps:** 1) As admin, save a course; copy Next-Action header + body 2) Replay the request with the student's cookie
  - **Data:** `Next-Action: <id>`
  - **Expected:** Action throws UNAUTHORIZED; no change in DB
  - **Result:** 

- [ ] **PT-005** · P0 · Pentest · Negative — Role in cookie/JWT cannot be forged
  - **Given:** Signed in as student
  - **Steps:** 1) Decode session cookie 2) Try editing role claim or copying admin's cookie fields
  - **Expected:** Cookie is encrypted; any edit invalidates session; role always read from DB
  - **Result:** 

- [ ] **PT-006** · P0 · Pentest · Negative — Demoted admin loses access immediately
  - **Given:** Admin signed in
  - **Steps:** 1) In DB set role=STUDENT 2) Refresh /admin
  - **Expected:** Access lost on next request without signing out
  - **Result:** 

- [ ] **PT-007** · P1 · Pentest · Negative — Deleted user's cookie stops working
  - **Given:** Student signed in
  - **Steps:** 1) Delete user row in DB 2) Refresh /my-practice
  - **Expected:** Treated as signed out
  - **Result:** 

### Student CSV export

- [ ] **PT-008** · P0 · Pentest · Negative — Student / visitor downloads students CSV
  - **Given:** Signed in as student, then signed out
  - **Steps:** 1) GET /admin/students/export
  - **Expected:** 404 Not found; no CSV
  - **Result:** 

### Lessons

- [ ] **QA-029** · P0 · QA · Positive — Buyer watches a paid lesson
  - **Given:** Student owns course (completed purchase)
  - **Steps:** 1) Open /my-practice/courses/&lt;slug>/&lt;lessonId>
  - **Expected:** Lesson plays; playlist unlocked
  - **Result:** 

- [ ] **QA-030** · P0 · QA · Positive — Anyone watches a free preview lesson
  - **Given:** Published course with isPreview lesson
  - **Steps:** 1) Signed out, open preview lesson
  - **Expected:** Preview plays
  - **Result:** 

- [ ] **PT-009** · P0 · Pentest · Negative — Non-buyer opens paid lesson by URL
  - **Given:** Signed in student without purchase
  - **Steps:** 1) Paste paid lesson URL
  - **Expected:** Locked state; no video ID/URL anywhere in HTML, RSC payload or network
  - **Result:** 

- [ ] **PT-010** · P0 · Pentest · Negative — Visitor opens paid lesson by URL
  - **Given:** Signed out
  - **Steps:** 1) Paste paid lesson URL
  - **Expected:** Redirected to sign-in; no video URL leaked
  - **Result:** 

- [ ] **PT-011** · P0 · Pentest · Negative — Preview lesson of a DRAFT course
  - **Given:** Course unpublished, has preview lesson
  - **Steps:** 1) Signed out / as student open the preview URL
  - **Expected:** Not allowed (draft course lessons are admin only)
  - **Result:** 

- [ ] **PT-012** · P0 · Pentest · Negative — Guess lesson IDs from another course
  - **Given:** Student owns course A only
  - **Steps:** 1) Open lesson URL with course A slug but a lesson ID from course B
  - **Expected:** Refused; entitlement checked per lesson, not per URL slug
  - **Result:** 

- [ ] **PT-013** · P1 · Pentest · Negative — Refunded / pending purchase gives no access
  - **Given:** Purchase status not COMPLETED in DB
  - **Steps:** 1) Open paid lesson
  - **Expected:** Locked
  - **Result:** 

- [ ] **PT-014** · P0 · Pentest · Negative — Signed video URL expires
  - **Given:** Bunny configured; buyer
  - **Steps:** 1) Copy the embed URL 2) Open it after >10 min / in another browser
  - **Expected:** Token expired, video refuses to play
  - **Result:** Blocked — Needs Bunny account

### PDF download

- [ ] **QA-031** · P0 · QA · Positive — Buyer downloads purchased PDF
  - **Given:** Student owns PDF program
  - **Steps:** 1) My practice → My PDF programs → Download
  - **Expected:** 303 to a 5-min signed URL; PDF downloads named &lt;slug>.pdf
  - **Result:** 

- [ ] **PT-015** · P0 · Pentest · Negative — Non-buyer hits download route
  - **Given:** Student without purchase
  - **Steps:** 1) GET /api/pdf-programs/&lt;id>/download
  - **Expected:** 404 Not found (doesn't confirm file exists)
  - **Result:** 

- [ ] **PT-016** · P1 · Pentest · Negative — Malformed id on download route
  - **Steps:** 1) GET /api/pdf-programs/../../etc/passwd/download and random strings
  - **Expected:** 404; no error detail
  - **Result:** 

- [ ] **PT-017** · P1 · Pentest · Negative — Signed PDF link expires
  - **Given:** Buyer has a download link
  - **Steps:** 1) Wait >5 min 2) Open link again
  - **Expected:** Storage returns expired/AccessDenied
  - **Result:** 

- [ ] **QA-032** · P2 · QA · Positive — Buyer keeps PDF after it is unpublished
  - **Given:** Student owns PDF; admin unpublishes it
  - **Steps:** 1) Download again
  - **Expected:** Still downloads
  - **Result:** 

### Orders

- [ ] **PT-018** · P0 · Pentest · Negative — IDOR on order page
  - **Given:** Students A and B each have an order
  - **Steps:** 1) As A, open /my-practice/orders/&lt;B's orderId>
  - **Expected:** Not found; B's data not shown
  - **Result:** 

### Sessions

- [ ] **PT-019** · P0 · Pentest · Negative — IDOR on session booking page
  - **Given:** Students A and B each have a paid session
  - **Steps:** 1) As A, open /my-practice/sessions/&lt;B's id>
  - **Expected:** Not found; B's booking not shown
  - **Result:** 

### Progress

- [ ] **PT-020** · P1 · Pentest · Negative — Mark complete on a lesson not owned
  - **Given:** Student without purchase
  - **Steps:** 1) Replay setLessonCompletedAction with a paid lessonId
  - **Expected:** Refused; no LessonProgress row
  - **Result:** 

## T3 Public site & SEO

### Home

- [ ] **QA-033** · P1 · QA · Positive — Home sections render from DB
  - **Given:** Content blocks saved in admin
  - **Steps:** 1) Open /
  - **Expected:** Hero, services, about, approach, workshops, testimonials, FAQ, contact all show admin content
  - **Result:** 

- [ ] **QA-034** · P1 · QA · Positive — Admin edit appears on home without deploy
  - **Given:** Admin signed in
  - **Steps:** 1) Change hero heading in admin 2) Reload /
  - **Expected:** New heading visible
  - **Result:** 

- [ ] **QA-035** · P2 · QA · Negative — Empty optional sections hide cleanly
  - **Given:** Delete all testimonials
  - **Steps:** 1) Reload /
  - **Expected:** Section hidden or tidy empty state; no broken layout
  - **Result:** 

### Courses

- [ ] **QA-036** · P1 · QA · Positive — Course library lists published courses only
  - **Given:** 1 published + 1 draft course
  - **Steps:** 1) Open /courses
  - **Expected:** Only the published course is listed
  - **Result:** 

- [ ] **QA-037** · P1 · QA · Positive — Course detail shows curriculum and price
  - **Given:** Published course
  - **Steps:** 1) Open /courses/&lt;slug>
  - **Expected:** Lessons listed; previews marked; locked lessons locked; DB price formatted ₹
  - **Result:** 

- [ ] **QA-038** · P1 · QA · Negative — Draft or unknown course slug
  - **Steps:** 1) Open /courses/&lt;draft-slug> and /courses/does-not-exist
  - **Expected:** 404 page
  - **Result:** 

- [ ] **QA-039** · P2 · QA · Positive — Pagination on /courses
  - **Given:** More courses than one page
  - **Steps:** 1) Go to page 2
  - **Expected:** Next page loads; no duplicates; invalid page number handled
  - **Result:** 

### PDF programs

- [ ] **QA-040** · P1 · QA · Positive — PDF list and detail
  - **Given:** Published PDF program
  - **Steps:** 1) /pdf-programs 2) open detail
  - **Expected:** Shown with price and Buy button
  - **Result:** 

### Studio essentials

- [ ] **QA-041** · P2 · QA · Positive — Affiliate links carry disclosure
  - **Given:** Admin added items
  - **Steps:** 1) Open /studio-essentials 2) Inspect links
  - **Expected:** Disclosure above links; links have rel='sponsored' and open correctly
  - **Result:** 

### Service pages

- [ ] **QA-042** · P2 · QA · Positive — Yoga, Mat Pilates, Sound healing, Workshops pages
  - **Steps:** 1) Open each page
  - **Expected:** Content from admin; FAQ shows
  - **Result:** 

### Legal

- [ ] **QA-043** · P2 · QA · Positive — Privacy, terms, refund pages
  - **Steps:** 1) Open /privacy-policy /terms /refund-policy
  - **Expected:** Pages load; no leftover [brackets] before launch
  - **Result:** 

### Booking

- [ ] **QA-044** · P2 · QA · Positive — Book page Cal.com embed
  - **Given:** Cal.com configured
  - **Steps:** 1) Open /book
  - **Expected:** Calendar loads in theme colours, light and dark
  - **Result:** 

### Contact

- [ ] **QA-045** · P2 · QA · Positive — WhatsApp / email / Instagram links
  - **Given:** Contact block filled
  - **Steps:** 1) Click each contact link on mobile
  - **Expected:** WhatsApp opens chat with the right number; mailto works
  - **Result:** 

### Errors

- [ ] **QA-046** · P2 · QA · Negative — Unknown URL
  - **Steps:** 1) Open /this-page-does-not-exist
  - **Expected:** Branded 404 page with link home; HTTP status 404
  - **Result:** 

### SEO

- [ ] **QA-047** · P1 · QA · Positive — Every public page has title, description, canonical
  - **Steps:** 1) View source of each public page
  - **Expected:** Unique &lt;title>, meta description, canonical link, og:image
  - **Result:** 

- [ ] **QA-048** · P1 · QA · Positive — sitemap.xml and robots.txt
  - **Steps:** 1) Open /sitemap.xml and /robots.txt
  - **Expected:** Sitemap lists public pages and published courses only; robots disallows /admin and /my-practice
  - **Result:** 

- [ ] **QA-049** · P2 · QA · Positive — Structured data valid
  - **Steps:** 1) Run course and service pages through Google Rich Results Test
  - **Expected:** Course / Product / FAQPage detected with no errors
  - **Result:** 

- [ ] **QA-050** · P1 · QA · Negative — Private pages not indexable
  - **Steps:** 1) Check /admin, /my-practice, /sign-in for noindex or robots block
  - **Expected:** Not in sitemap; blocked or noindex
  - **Result:** 

### Share preview

- [ ] **QA-051** · P2 · QA · Positive — WhatsApp link preview
  - **Steps:** 1) Paste a page URL into WhatsApp (via tunnel/prod)
  - **Expected:** Title + share image show
  - **Result:** 

### Theme

- [ ] **QA-052** · P1 · QA · Positive — Light/dark toggle persists
  - **Steps:** 1) Toggle theme 2) Reload 3) Open another page
  - **Expected:** Theme stays; no flash of wrong theme
  - **Result:** 

## T4 Admin panel

### Courses

- [ ] **QA-053** · P0 · QA · Positive — Create course with prices
  - **Given:** Admin
  - **Steps:** 1) /admin/courses/new 2) Fill title, slug, description, INR + USD price 3) Save
  - **Data:** `INR 1499.50; USD 19.99`
  - **Expected:** Saved; DB stores 149950 paise and 1999 cents (integers)
  - **Result:** 

- [ ] **QA-054** · P1 · QA · Negative — Invalid price formats
  - **Given:** Admin
  - **Steps:** 1) Enter bad prices 2) Save
  - **Data:** `abc; 12.345; 1,499; -100; empty`
  - **Expected:** Clear error; nothing saved
  - **Result:** 

- [ ] **QA-055** · P1 · QA · Negative — Duplicate slug
  - **Given:** Course with slug 'beginners' exists
  - **Steps:** 1) Create another with same slug
  - **Data:** `beginners`
  - **Expected:** Friendly 'slug taken' error; no 500
  - **Result:** 

- [ ] **QA-056** · P1 · QA · Positive — Publish / unpublish course
  - **Given:** Draft course
  - **Steps:** 1) Publish 2) Check /courses 3) Unpublish 4) Check again
  - **Expected:** Appears then disappears on public pages
  - **Result:** 

- [ ] **QA-057** · P2 · QA · Positive — Reorder courses
  - **Given:** Two or more courses
  - **Steps:** 1) Move a course up/down
  - **Expected:** Order changes in admin and public list
  - **Result:** 

- [ ] **QA-058** · P0 · QA · Negative — Delete is blocked once bought
  - **Given:** Course has a completed purchase
  - **Steps:** 1) Try to delete it
  - **Expected:** Blocked with message; course and purchase untouched
  - **Result:** 

### Lessons

- [ ] **QA-059** · P0 · QA · Positive — Create, edit, reorder, delete lessons
  - **Given:** Course exists
  - **Steps:** 1) Add 3 lessons 2) Edit one 3) Reorder 4) Delete one
  - **Expected:** Each change saved and shown in curriculum
  - **Result:** 

- [ ] **QA-060** · P2 · QA · Negative — Lesson length out of range
  - **Steps:** 1) Enter minutes 0, 601, text
  - **Data:** `0; 601; abc`
  - **Expected:** Validation error
  - **Result:** 

- [ ] **QA-061** · P1 · QA · Positive — Mark lesson as free preview
  - **Steps:** 1) Tick preview 2) Visit course page signed out
  - **Expected:** Lesson shows as preview and plays
  - **Result:** 

### Content

- [ ] **QA-062** · P1 · QA · Positive — Edit each content block
  - **Given:** Admin
  - **Steps:** 1) Edit hero, services, about, approach, FAQ, testimonials, contact, timetable, workshops 2) Save
  - **Expected:** Saved; public page updates
  - **Result:** 

- [ ] **QA-063** · P2 · QA · Negative — Unsaved changes warning
  - **Given:** Admin editing a form
  - **Steps:** 1) Change a field 2) Click another menu link
  - **Expected:** Browser/app warns about unsaved changes
  - **Result:** 

- [ ] **PT-021** · P0 · Pentest · Negative — Stored XSS in content fields
  - **Given:** Admin
  - **Steps:** 1) Put script payloads in hero heading, FAQ answer, testimonial 2) Open public page
  - **Data:** `<script>alert(1)</script>; <img src=x onerror=alert(1)>; javascript:alert(1) as a link`
  - **Expected:** Shown as plain text; no alert; links with javascript: refused
  - **Result:** 

### Media upload

- [ ] **QA-064** · P1 · QA · Positive — Upload image and hero video
  - **Given:** Storage running (SeaweedFS/R2)
  - **Steps:** 1) Upload a 2 MB JPG 2) Upload a 20 MB MP4
  - **Expected:** Uploads with progress; preview shows
  - **Result:** 

- [ ] **QA-065** · P1 · QA · Negative — Too-large file
  - **Steps:** 1) Upload 11 MB image / 61 MB video
  - **Expected:** Refused before upload with size message
  - **Result:** 

- [ ] **PT-022** · P0 · Pentest · Negative — Wrong file type / renamed file
  - **Steps:** 1) Upload .svg, .html, .exe renamed to .jpg 2) Tamper content-type in request
  - **Data:** `evil.svg; evil.html; image/svg+xml`
  - **Expected:** Refused; presigned URL bound to validated type/size; uploaded bytes can't be served as HTML
  - **Result:** 

- [ ] **PT-023** · P1 · Pentest · Negative — Reuse upload URL for a bigger file
  - **Given:** Got a presigned URL
  - **Steps:** 1) PUT a larger or different-type file to it
  - **Expected:** Storage rejects (signature mismatch)
  - **Result:** 

### PDF programs

- [ ] **QA-066** · P1 · QA · Positive — Create PDF program with file
  - **Given:** Admin
  - **Steps:** 1) Create 2) Upload PDF 3) Publish
  - **Expected:** Listed publicly; file in private bucket (not publicly reachable)
  - **Result:** 

- [ ] **PT-024** · P0 · Pentest · Negative — PDF bucket is private
  - **Given:** PDF uploaded
  - **Steps:** 1) Try opening the raw bucket/object URL without signature
  - **Expected:** Access denied
  - **Result:** 

### Schedule

- [ ] **QA-067** · P1 · QA · Positive — Create and publish dated event
  - **Given:** Admin
  - **Steps:** 1) /admin/schedule/new 2) Fill date/time 3) Publish
  - **Expected:** Shows under Upcoming; past events drop off
  - **Result:** 

- [ ] **QA-068** · P2 · QA · Negative — End time before start / invalid date
  - **Steps:** 1) Enter end before start
  - **Expected:** Validation error
  - **Result:** 

### Sessions

- [ ] **QA-069** · P1 · QA · Positive — Create paid session type
  - **Given:** Admin
  - **Steps:** 1) /admin/sessions/new 2) Price, length, Cal.com event slug 3) Publish
  - **Expected:** Shows on home with 'Pay and choose a time'
  - **Result:** 

### Students

- [ ] **QA-070** · P1 · QA · Positive — Students list search and filter
  - **Given:** Several students
  - **Steps:** 1) Search by name/email 2) Open a student
  - **Expected:** Correct results, paginated; purchase history shown
  - **Result:** 

- [ ] **QA-071** · P2 · QA · Positive — Export students CSV
  - **Given:** Admin
  - **Steps:** 1) Click export with a filter
  - **Expected:** CSV downloads, matches filter
  - **Result:** 

- [ ] **PT-025** · P1 · Pentest · Negative — CSV formula injection
  - **Given:** Student named '=HYPERLINK("http://evil")'
  - **Steps:** 1) Export 2) Open in Excel/Sheets
  - **Expected:** Cell shows as text (prefixed with '); no formula runs
  - **Result:** 

### Sales

- [ ] **QA-072** · P2 · QA · Positive — Sales totals
  - **Given:** Some completed purchases
  - **Steps:** 1) Open /admin/sales
  - **Expected:** Month and all-time totals correct in ₹; list paginated
  - **Result:** 

### Legal

- [ ] **QA-073** · P2 · QA · Positive — Edit legal pages
  - **Given:** Admin
  - **Steps:** 1) Edit /admin/legal/terms 2) Save
  - **Expected:** Public page updated
  - **Result:** 

## T5 Payments & webhooks

### Checkout

- [ ] **QA-074** · P0 · QA · Positive — Buy a course with Razorpay test card
  - **Given:** Razorpay test keys; tunnel to webhook
  - **Steps:** 1) Course page → Buy 2) Pay with test card 3) Wait on order page
  - **Data:** `Card 4111 1111 1111 1111, any future date, any CVV`
  - **Expected:** Order page waits then confirms; Purchase COMPLETED; course unlocked; receipt email logged/sent once
  - **Result:** 

- [ ] **QA-075** · P0 · QA · Positive — Buy a PDF program
  - **Given:** Same as above
  - **Steps:** 1) PDF page → Buy → pay
  - **Expected:** PDF appears in My PDF programs
  - **Result:** 

- [ ] **QA-076** · P1 · QA · Positive — Pay for a 1:1 session then book
  - **Given:** Session type + Cal.com
  - **Steps:** 1) Pay and choose a time 2) Pay 3) Book a slot on session page
  - **Expected:** SessionBooking created; Cal.com booking linked; slot appears in My practice
  - **Result:** 

- [ ] **QA-077** · P0 · QA · Negative — Failed / cancelled payment grants nothing
  - **Steps:** 1) Start checkout 2) Use failing test card or close the popup
  - **Data:** `Razorpay failure test card`
  - **Expected:** No Purchase; course stays locked
  - **Result:** 

- [ ] **QA-078** · P1 · QA · Negative — Signed-out visitor clicks Buy
  - **Given:** Signed out
  - **Steps:** 1) Click Buy
  - **Expected:** Sent to sign in, then back to the product
  - **Result:** 

- [ ] **QA-079** · P1 · QA · Negative — Already owned course
  - **Given:** Student owns course
  - **Steps:** 1) Click Buy again
  - **Expected:** Sent to /my-practice; no second charge
  - **Result:** 

- [ ] **PT-026** · P0 · Pentest · Negative — Price tampering in browser
  - **Given:** Signed in
  - **Steps:** 1) Intercept startCheckoutAction / Razorpay popup 2) Change amount
  - **Data:** `amount: 100`
  - **Expected:** Order amount always taken from DB; a payment of the wrong amount grants no access (amount-mismatch)
  - **Result:** 

- [ ] **PT-027** · P0 · Pentest · Negative — Visiting success/order page without paying
  - **Given:** Signed in
  - **Steps:** 1) Open /my-practice/orders/&lt;new order id> without paying
  - **Expected:** Shows waiting/not paid; no access granted
  - **Result:** 

- [ ] **PT-028** · P1 · Pentest · Negative — Buy a draft / unpublished product
  - **Given:** Product unpublished
  - **Steps:** 1) Replay checkout action with its id
  - **Expected:** Message: That product isn't available.
  - **Result:** 

- [ ] **PT-029** · P1 · Pentest · Negative — Checkout rate limit
  - **Given:** Signed in
  - **Steps:** 1) Start checkout 11 times in 15 min
  - **Expected:** 11th refused with 'Too many attempts'
  - **Result:** 

### Razorpay webhook

- [ ] **PT-030** · P0 · Pentest · Negative — Forged webhook signature
  - **Steps:** 1) POST /api/webhooks/razorpay with valid-looking body and wrong x-razorpay-signature
  - **Expected:** 401 Invalid signature; nothing created
  - **Result:** 

- [ ] **PT-031** · P0 · Pentest · Negative — Missing signature header
  - **Steps:** 1) POST body without header
  - **Expected:** 401
  - **Result:** 

- [ ] **PT-032** · P0 · Pentest · Negative — Replay a genuine webhook
  - **Given:** One real signed delivery captured
  - **Steps:** 1) Resend it 3 times
  - **Expected:** 200 each time; still one Purchase, one receipt (idempotent)
  - **Result:** 

- [ ] **PT-033** · P1 · Pentest · Negative — Huge or malformed body
  - **Steps:** 1) POST 2 MB body 2) POST invalid JSON with a valid signature
  - **Expected:** 413 for large body; 400 for bad JSON; no stack trace
  - **Result:** 

- [ ] **QA-080** · P2 · QA · Negative — Unrelated event is acknowledged
  - **Steps:** 1) Send signed payment.failed event
  - **Expected:** 200 {status: ignored}; nothing changed
  - **Result:** 

### Cal webhook

- [ ] **PT-034** · P0 · Pentest · Negative — Forged Cal.com webhook
  - **Steps:** 1) POST /api/webhooks/cal with wrong x-cal-signature-256
  - **Expected:** 401
  - **Result:** 

- [ ] **PT-035** · P0 · Pentest · Negative — Booking a paid event type without paying
  - **Given:** Paid event type link known
  - **Steps:** 1) Book directly on Cal.com without our payment
  - **Expected:** Webhook cancels the booking; slot freed
  - **Result:** 

- [ ] **PT-036** · P1 · Pentest · Negative — One payment used for two bookings
  - **Given:** Paid once
  - **Steps:** 1) Try booking twice with same session id
  - **Expected:** Second booking cancelled
  - **Result:** 

- [ ] **QA-081** · P2 · QA · Positive — Reschedule and cancel follow through
  - **Given:** Booked paid session
  - **Steps:** 1) Reschedule in Cal.com 2) Cancel
  - **Expected:** New time shown; on cancel the session is free to book again
  - **Result:** 

### Stripe

- [ ] **QA-082** · P1 · QA · Positive — International checkout with Stripe
  - **Given:** Stripe built
  - **Steps:** 1) Buy in USD with Stripe test card
  - **Data:** `4242 4242 4242 4242`
  - **Expected:** Purchase via Stripe webhook
  - **Result:** Blocked — Stripe not built yet

## T6 Student area

### Dashboard

- [ ] **QA-083** · P1 · QA · Positive — My practice shows owned courses with progress
  - **Given:** Student owns course, completed 1 lesson
  - **Steps:** 1) Open /my-practice
  - **Expected:** Course with progress %; 'Continue where you left off' to last lesson
  - **Result:** 

- [ ] **QA-084** · P2 · QA · Positive — Empty state for new student
  - **Given:** No purchases
  - **Steps:** 1) Open /my-practice
  - **Expected:** Friendly empty state with link to courses
  - **Result:** 

### Player

- [ ] **QA-085** · P1 · QA · Positive — Playlist states
  - **Given:** Owns course
  - **Steps:** 1) Open a lesson
  - **Expected:** Current lesson highlighted; completed ticked
  - **Result:** 

- [ ] **QA-086** · P1 · QA · Positive — Mark lesson complete / undo
  - **Given:** Owns course
  - **Steps:** 1) Mark complete 2) Reload 3) Unmark
  - **Expected:** State saved and reflected in progress
  - **Result:** 

### Account

- [ ] **QA-087** · P1 · QA · Positive — Update name and WhatsApp
  - **Given:** Signed in
  - **Steps:** 1) /my-practice/account 2) Change name 3) Save
  - **Expected:** Saved; header shows new name
  - **Result:** 

- [ ] **QA-088** · P0 · QA · Positive — Change password
  - **Given:** Signed in
  - **Steps:** 1) Enter current + new + confirm 2) Save 3) Sign in again with new one
  - **Expected:** Works; old password fails; other sessions signed out
  - **Result:** 

- [ ] **QA-089** · P1 · QA · Negative — Wrong current password
  - **Steps:** 1) Enter wrong current password
  - **Expected:** Error; password unchanged
  - **Result:** 

- [ ] **QA-090** · P2 · QA · Negative — New password same as current
  - **Steps:** 1) Use same password as new
  - **Expected:** Error 'Choose a password different…'
  - **Result:** 

- [ ] **PT-037** · P1 · Pentest · Negative — Change-password brute force
  - **Given:** Signed in
  - **Steps:** 1) Try 6 wrong current passwords within 15 min
  - **Expected:** 6th attempt rate-limited
  - **Result:** 

### Orders

- [ ] **QA-091** · P2 · QA · Positive — Order confirmation page
  - **Given:** After a test payment
  - **Steps:** 1) Open /my-practice/orders/&lt;id>
  - **Expected:** Shows product, amount, status
  - **Result:** 

## T7 Pentest sweep

### Rate limits

- [ ] **PT-038** · P0 · Pentest · Negative — Sign-in brute force per email
  - **Steps:** 1) 11 wrong passwords for one email within 15 min (script/Burp Intruder)
  - **Expected:** 11th refused with wait message, even with correct password
  - **Result:** 

- [ ] **PT-039** · P1 · Pentest · Negative — Sign-in spray per IP
  - **Steps:** 1) 31 attempts with different emails from one IP
  - **Expected:** 31st refused
  - **Result:** 

- [ ] **PT-040** · P1 · Pentest · Negative — Sign-up flood
  - **Steps:** 1) Create 6 accounts in an hour from one IP
  - **Expected:** 6th refused
  - **Result:** 

- [ ] **PT-041** · P1 · Pentest · Negative — Forgot-password flood
  - **Steps:** 1) Request reset 4 times for one email in an hour
  - **Expected:** 4th silently not sent; same neutral message
  - **Result:** 

- [ ] **PT-042** · P1 · Pentest · Negative — X-Forwarded-For spoofing bypass
  - **Steps:** 1) Repeat sign-in brute force changing X-Forwarded-For each time
  - **Data:** `X-Forwarded-For: 1.2.3.<n>`
  - **Expected:** Per-email limit still blocks; on Vercel the IP comes from the platform, not the spoofed header
  - **Result:** 

### Injection

- [ ] **PT-043** · P0 · Pentest · Negative — SQL injection in inputs
  - **Steps:** 1) Enter payloads in sign-in email, student search, slugs, URL params
  - **Data:** `Payloads: ' OR 1=1--; "; DROP TABLE users;--; 1' AND SLEEP(5)--`
  - **Expected:** Treated as text / validation error; no DB error, no delay (Prisma parameterises)
  - **Result:** 

- [ ] **PT-044** · P1 · Pentest · Negative — Reflected XSS via query strings
  - **Steps:** 1) Add payloads to ?callbackUrl, ?page, ?q, ?token
  - **Data:** `<script>alert(1)</script>`
  - **Expected:** Escaped; no script runs
  - **Result:** 

### Open redirect

- [ ] **PT-045** · P0 · Pentest · Negative — callbackUrl to another site
  - **Steps:** 1) /sign-in?callbackUrl=https://evil.com 2) also //evil.com, /\evil.com 3) Sign in
  - **Data:** `https://evil.com; //evil.com; /\evil.com`
  - **Expected:** Always lands on own site (/my-practice)
  - **Result:** 

### CSRF

- [ ] **PT-046** · P1 · Pentest · Negative — Server Action from another origin
  - **Given:** Signed in
  - **Steps:** 1) From a page on another origin, POST to a Server Action with the victim's cookie
  - **Expected:** Rejected by Next.js origin check; no change
  - **Result:** 

### Session

- [ ] **PT-047** · P1 · Pentest · Negative — Cookie flags
  - **Steps:** 1) Inspect session cookie in prod (HTTPS)
  - **Expected:** HttpOnly, Secure, SameSite=Lax; __Secure- prefix
  - **Result:** 

- [ ] **PT-048** · P2 · Pentest · Negative — Session fixation
  - **Steps:** 1) Note cookie before sign-in 2) Sign in
  - **Expected:** New session token issued after sign-in
  - **Result:** 

### Headers

- [ ] **PT-049** · P1 · Pentest · Positive — Security headers present
  - **Steps:** 1) curl -I any page (or securityheaders.com in prod)
  - **Expected:** HSTS, X-Content-Type-Options, Referrer-Policy, X-Frame-Options DENY, frame-ancestors none, Permissions-Policy; no X-Powered-By
  - **Result:** 

- [ ] **PT-050** · P2 · Pentest · Negative — Clickjacking
  - **Steps:** 1) Embed the site in an &lt;iframe> on another page
  - **Expected:** Browser refuses to frame it
  - **Result:** 

- [ ] **PT-051** · P2 · Pentest · Negative — Full Content-Security-Policy
  - **Steps:** 1) Check CSP covers script-src etc.
  - **Expected:** Full CSP in place
  - **Result:** Blocked — CSP planned after payments land

### Info disclosure

- [ ] **PT-052** · P0 · Pentest · Negative — No secrets in client bundle
  - **Given:** npm run build
  - **Steps:** 1) Search .next/static and page source for keys
  - **Data:** `grep for RAZORPAY_KEY_SECRET, DATABASE_URL, BUNNY, R2_SECRET, AUTH_SECRET`
  - **Expected:** Only NEXT_PUBLIC_ / publishable key IDs found
  - **Result:** 

- [ ] **PT-053** · P1 · Pentest · Negative — Errors show no stack traces
  - **Steps:** 1) Cause errors (bad ids, broken JSON to APIs)
  - **Expected:** Generic error page/JSON; detail only in server logs
  - **Result:** 

- [ ] **PT-054** · P1 · Pentest · Negative — No exposed files
  - **Steps:** 1) Request /.env, /.env.local, /.git/config, /prisma/schema.prisma, /package.json
  - **Expected:** 404 for all
  - **Result:** 

- [ ] **PT-055** · P2 · Pentest · Negative — Dev-only pages hidden in prod
  - **Steps:** 1) Open /design-system in production
  - **Expected:** 404 or not linked/indexed
  - **Result:** 

### SSRF

- [ ] **PT-056** · P1 · Pentest · Negative — Image optimiser fetching internal hosts
  - **Steps:** 1) /_next/image?url=http://169.254.169.254/&w=64&q=75 and other hosts
  - **Expected:** 400 'url not allowed'; only ytimg and R2 public host allowed
  - **Result:** 

### Dependencies

- [ ] **PT-057** · P1 · Pentest · Positive — No known vulnerable packages
  - **Steps:** 1) npm audit --omit=dev
  - **Expected:** No high/critical issues (or each one reviewed)
  - **Result:** 

### Automated scan

- [ ] **PT-058** · P1 · Pentest · Positive — OWASP ZAP baseline scan
  - **Given:** App running locally or staging
  - **Steps:** 1) docker run zaproxy baseline against the site 2) Review alerts
  - **Expected:** No High alerts; Medium ones reviewed and logged
  - **Result:** 

### Enumeration

- [ ] **PT-059** · P2 · Pentest · Negative — Guessable ids
  - **Steps:** 1) Check ids in URLs for orders, sessions, users
  - **Expected:** Random cuid ids; no sequential numbers
  - **Result:** 

## T8 Non-functional & launch

### Mobile

- [ ] **QA-092** · P0 · QA · Positive — Every page at 390px
  - **Steps:** 1) DevTools 390px width, go through every page
  - **Expected:** No horizontal scroll; tap targets ok; menu works
  - **Result:** 

### Theme

- [ ] **QA-093** · P0 · QA · Positive — Every page in dark mode
  - **Steps:** 1) Switch to dark, go through every page incl. admin and emails
  - **Expected:** Readable contrast; no hardcoded colours; images fine
  - **Result:** 

### Browsers

- [ ] **QA-094** · P1 · QA · Positive — Real devices
  - **Steps:** 1) iPhone Safari 2) Android Chrome 3) Desktop Chrome/Firefox/Safari
  - **Expected:** All flows work incl. payment popup and video
  - **Result:** 

### Performance

- [ ] **QA-095** · P1 · QA · Positive — Lighthouse on public pages
  - **Given:** npm run build && npm start
  - **Steps:** 1) Lighthouse mobile on /, /courses, /yoga
  - **Expected:** Performance 90+, Accessibility 100, SEO 100
  - **Result:** 

- [ ] **QA-096** · P2 · QA · Positive — Slow 3G experience
  - **Steps:** 1) DevTools throttling 'Slow 3G' on home
  - **Expected:** Text visible quickly; loading states show; no layout jump
  - **Result:** 

### Accessibility

- [ ] **QA-097** · P1 · QA · Positive — Keyboard only
  - **Steps:** 1) Tab through sign-in, buy flow, admin forms
  - **Expected:** Visible focus; everything reachable; no traps
  - **Result:** 

- [ ] **QA-098** · P2 · QA · Positive — Screen reader labels
  - **Steps:** 1) Check forms and icon buttons with VoiceOver/NVDA
  - **Expected:** Every input and icon button has a label
  - **Result:** 

### Load

- [ ] **QA-099** · P2 · QA · Positive — Basic load test
  - **Given:** Staging
  - **Steps:** 1) autocannon/k6: 50 users on / and /courses for 1 min
  - **Expected:** No errors; p95 under 1s
  - **Result:** 

### Email

- [ ] **QA-100** · P1 · QA · Positive — Receipt and reset emails in inboxes
  - **Given:** RESEND_API_KEY + domain verified
  - **Steps:** 1) Trigger both emails to Gmail and Outlook
  - **Expected:** Arrive in inbox (not spam); look right in light and dark
  - **Result:** 

### Production

- [ ] **QA-101** · P0 · QA · Positive — Repeat T2 + T5 on production
  - **Given:** Deployed with live/test keys
  - **Steps:** 1) Re-run all P0 cases of T2 and T5 on the real domain
  - **Expected:** All pass
  - **Result:** Blocked — Phase 6

- [ ] **QA-102** · P1 · QA · Positive — Database backup restore
  - **Given:** Neon backups
  - **Steps:** 1) Restore a backup to a branch 2) Check data
  - **Expected:** Data intact
  - **Result:** Blocked — Phase 6

## Bugs found

Add one row per failure. Link the test ID, fix it, then set the test to Retest.

| Bug | Test ID | Priority | What went wrong | Fix / commit | Status |
|---|---|---|---|---|---|
| BUG-001 | | | | | Open |
