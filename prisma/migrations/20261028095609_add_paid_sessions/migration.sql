-- CreateEnum
CREATE TYPE "SessionBookingStatus" AS ENUM ('AWAITING_SCHEDULE', 'SCHEDULED');

-- AlterTable
ALTER TABLE "checkout_orders" ADD COLUMN     "session_type_id" TEXT;

-- AlterTable
ALTER TABLE "purchases" ADD COLUMN     "session_type_id" TEXT;

-- CreateTable
CREATE TABLE "session_types" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "duration_minutes" INTEGER NOT NULL,
    "price_in_paise" INTEGER NOT NULL,
    "price_in_cents" INTEGER NOT NULL,
    "cal_event_slug" TEXT NOT NULL,
    "is_published" BOOLEAN NOT NULL DEFAULT false,
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "session_types_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "session_bookings" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "session_type_id" TEXT NOT NULL,
    "purchase_id" TEXT NOT NULL,
    "checkout_order_id" TEXT NOT NULL,
    "status" "SessionBookingStatus" NOT NULL DEFAULT 'AWAITING_SCHEDULE',
    "cal_booking_uid" TEXT,
    "starts_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "session_bookings_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "session_types_slug_key" ON "session_types"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "session_types_cal_event_slug_key" ON "session_types"("cal_event_slug");

-- CreateIndex
CREATE INDEX "session_types_is_published_sort_order_idx" ON "session_types"("is_published", "sort_order");

-- CreateIndex
CREATE UNIQUE INDEX "session_bookings_purchase_id_key" ON "session_bookings"("purchase_id");

-- CreateIndex
CREATE UNIQUE INDEX "session_bookings_checkout_order_id_key" ON "session_bookings"("checkout_order_id");

-- CreateIndex
CREATE UNIQUE INDEX "session_bookings_cal_booking_uid_key" ON "session_bookings"("cal_booking_uid");

-- CreateIndex
CREATE INDEX "session_bookings_user_id_status_idx" ON "session_bookings"("user_id", "status");

-- CreateIndex
CREATE INDEX "session_bookings_session_type_id_idx" ON "session_bookings"("session_type_id");

-- CreateIndex
CREATE INDEX "session_bookings_created_at_idx" ON "session_bookings"("created_at");

-- CreateIndex
CREATE INDEX "checkout_orders_session_type_id_idx" ON "checkout_orders"("session_type_id");

-- CreateIndex
CREATE INDEX "purchases_session_type_id_idx" ON "purchases"("session_type_id");

-- AddForeignKey
ALTER TABLE "purchases" ADD CONSTRAINT "purchases_session_type_id_fkey" FOREIGN KEY ("session_type_id") REFERENCES "session_types"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "checkout_orders" ADD CONSTRAINT "checkout_orders_session_type_id_fkey" FOREIGN KEY ("session_type_id") REFERENCES "session_types"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "session_bookings" ADD CONSTRAINT "session_bookings_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "session_bookings" ADD CONSTRAINT "session_bookings_session_type_id_fkey" FOREIGN KEY ("session_type_id") REFERENCES "session_types"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "session_bookings" ADD CONSTRAINT "session_bookings_purchase_id_fkey" FOREIGN KEY ("purchase_id") REFERENCES "purchases"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "session_bookings" ADD CONSTRAINT "session_bookings_checkout_order_id_fkey" FOREIGN KEY ("checkout_order_id") REFERENCES "checkout_orders"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- Hand-written: each row is still for exactly one product, now including a paid session.
ALTER TABLE "purchases" DROP CONSTRAINT "purchases_exactly_one_product";
ALTER TABLE "purchases" ADD CONSTRAINT "purchases_exactly_one_product"
  CHECK (num_nonnulls("course_id", "pdf_program_id", "session_type_id") = 1);
ALTER TABLE "checkout_orders" DROP CONSTRAINT "checkout_orders_exactly_one_product";
ALTER TABLE "checkout_orders" ADD CONSTRAINT "checkout_orders_exactly_one_product"
  CHECK (num_nonnulls("course_id", "pdf_program_id", "session_type_id") = 1);
-- A scheduled session always knows which Cal.com booking and time it is.
ALTER TABLE "session_bookings" ADD CONSTRAINT "session_bookings_scheduled_has_booking"
  CHECK ("status" <> 'SCHEDULED' OR ("cal_booking_uid" IS NOT NULL AND "starts_at" IS NOT NULL));
