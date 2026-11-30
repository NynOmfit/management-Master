-- AlterTable
ALTER TABLE "Task" ADD COLUMN "titleEn" TEXT,
ADD COLUMN "descriptionEn" TEXT,
ADD COLUMN "titleMr" TEXT,
ADD COLUMN "descriptionMr" TEXT,
ADD COLUMN "titleHi" TEXT,
ADD COLUMN "descriptionHi" TEXT;

-- CreateIndex
CREATE INDEX "Task_assignedUserId_targetDate_createdAt_idx" ON "Task"("assignedUserId", "targetDate", "createdAt");

-- CreateIndex
CREATE INDEX "Task_status_idx" ON "Task"("status");

-- CreateIndex
CREATE INDEX "MoneyTransaction_date_time_createdAt_idx" ON "MoneyTransaction"("date", "time", "createdAt");

-- CreateIndex
CREATE INDEX "Leave_leaveDate_status_idx" ON "Leave"("leaveDate", "status");

-- CreateIndex
CREATE INDEX "Overtime_date_startTime_idx" ON "Overtime"("date", "startTime");

