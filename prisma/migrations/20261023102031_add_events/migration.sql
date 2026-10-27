-- CreateEnum
CREATE TYPE "EventKind" AS ENUM ('WORKSHOP', 'RETREAT', 'LIVE_CLASS');

-- CreateTable
CREATE TABLE "events" (
    "id" TEXT NOT NULL,
    "kind" "EventKind" NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "starts_at" TIMESTAMP(3) NOT NULL,
    "ends_at" TIMESTAMP(3) NOT NULL,
    "is_online" BOOLEAN NOT NULL DEFAULT false,
    "location" TEXT NOT NULL,
    "price_in_paise" INTEGER,
    "price_in_cents" INTEGER,
    "registration_url" TEXT,
    "image_url" TEXT,
    "is_published" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "events_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "events_is_published_ends_at_idx" ON "events"("is_published", "ends_at");

-- CreateIndex
CREATE INDEX "events_starts_at_idx" ON "events"("starts_at");
