# Settings for the automated audit (docs/TESTING_PLAN.md, "Automated audit").
# Source this before building, starting and auditing:  source scripts/qa/env.sh
# These override .env.local for this shell only. The values are for the throwaway
# QA database and fake webhooks — never real secrets.

# A separate database, so the audit never touches your development data.
export DATABASE_URL="postgresql://yoga:yoga_local_only@localhost:5432/yogawithdevotion_qa?schema=public"
export QA_ADMIN_DATABASE_URL="postgresql://yoga:yoga_local_only@localhost:5432/yogawithdevotion"
export NEXT_PUBLIC_SITE_URL="http://localhost:3100"
export QA_BASE_URL="http://localhost:3100"

# Known secrets, so the audit can sign its own webhook calls.
export RAZORPAY_WEBHOOK_SECRET="qa_razorpay_webhook_secret_123"
export CAL_WEBHOOK_SECRET="qa_cal_webhook_secret_1234567"

# Never cancel real Cal.com bookings or send real emails from the audit.
export CAL_API_KEY=""
export RESEND_API_KEY=""
export EMAIL_FROM=""

# "Continue with Google" talks to a stand-in Google that the audit starts
# (scripts/qa/mock-google.mjs), never to the real one. Not real keys.
export AUTH_GOOGLE_ID="qa-client.apps.googleusercontent.com"
export AUTH_GOOGLE_SECRET="qa-google-secret"
export AUTH_GOOGLE_ISSUER="http://127.0.0.1:3201"
