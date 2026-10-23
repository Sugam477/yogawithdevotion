-- CreateTable
CREATE TABLE "pdf_programs" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "price_in_paise" INTEGER NOT NULL,
    "price_in_cents" INTEGER NOT NULL,
    "compare_at_in_paise" INTEGER,
    "compare_at_in_cents" INTEGER,
    "cover_image_url" TEXT,
    "file_storage_key" TEXT,
    "file_size_in_bytes" INTEGER,
    "is_published" BOOLEAN NOT NULL DEFAULT false,
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "pdf_programs_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "pdf_programs_slug_key" ON "pdf_programs"("slug");

-- CreateIndex
CREATE INDEX "pdf_programs_is_published_sort_order_idx" ON "pdf_programs"("is_published", "sort_order");
