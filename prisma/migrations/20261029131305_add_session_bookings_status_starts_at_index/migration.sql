-- CreateIndex
CREATE INDEX "session_bookings_status_starts_at_idx" ON "session_bookings"("status", "starts_at");
