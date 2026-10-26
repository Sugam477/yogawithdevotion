-- CreateEnum
CREATE TYPE "CheckoutOrderStatus" AS ENUM ('CREATED', 'PAID');

-- AlterTable
ALTER TABLE "purchases" ADD COLUMN     "pdf_program_id" TEXT,
ALTER COLUMN "course_id" DROP NOT NULL;

-- CreateTable
CREATE TABLE "checkout_orders" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "course_id" TEXT,
    "pdf_program_id" TEXT,
    "amount_in_smallest_unit" INTEGER NOT NULL,
    "currency" "Currency" NOT NULL,
    "provider" "PaymentProvider" NOT NULL,
    "provider_order_id" TEXT NOT NULL,
    "status" "CheckoutOrderStatus" NOT NULL DEFAULT 'CREATED',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "checkout_orders_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "checkout_orders_provider_order_id_key" ON "checkout_orders"("provider_order_id");

-- CreateIndex
CREATE INDEX "checkout_orders_user_id_created_at_idx" ON "checkout_orders"("user_id", "created_at");

-- CreateIndex
CREATE INDEX "checkout_orders_course_id_idx" ON "checkout_orders"("course_id");

-- CreateIndex
CREATE INDEX "checkout_orders_pdf_program_id_idx" ON "checkout_orders"("pdf_program_id");

-- CreateIndex
CREATE INDEX "purchases_user_id_pdf_program_id_status_idx" ON "purchases"("user_id", "pdf_program_id", "status");

-- CreateIndex
CREATE INDEX "purchases_pdf_program_id_idx" ON "purchases"("pdf_program_id");

-- AddForeignKey
ALTER TABLE "purchases" ADD CONSTRAINT "purchases_pdf_program_id_fkey" FOREIGN KEY ("pdf_program_id") REFERENCES "pdf_programs"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "checkout_orders" ADD CONSTRAINT "checkout_orders_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "checkout_orders" ADD CONSTRAINT "checkout_orders_course_id_fkey" FOREIGN KEY ("course_id") REFERENCES "courses"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "checkout_orders" ADD CONSTRAINT "checkout_orders_pdf_program_id_fkey" FOREIGN KEY ("pdf_program_id") REFERENCES "pdf_programs"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Hand-written: each row is for exactly one product, a course or a PDF program.
ALTER TABLE "purchases" ADD CONSTRAINT "purchases_exactly_one_product"
  CHECK (num_nonnulls("course_id", "pdf_program_id") = 1);
ALTER TABLE "checkout_orders" ADD CONSTRAINT "checkout_orders_exactly_one_product"
  CHECK (num_nonnulls("course_id", "pdf_program_id") = 1);
