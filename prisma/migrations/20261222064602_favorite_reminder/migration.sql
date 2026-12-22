-- AlterTable
ALTER TABLE "push_subscription" ADD COLUMN     "favorites" TEXT[] DEFAULT ARRAY[]::TEXT[];

-- CreateTable
CREATE TABLE "push_reminder" (
    "subscription_id" UUID NOT NULL,
    "notice_id" TEXT NOT NULL,
    "on_date" TEXT NOT NULL,
    "slot" TEXT NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "push_reminder_pkey" PRIMARY KEY ("subscription_id","notice_id","on_date","slot")
);

-- AddForeignKey
ALTER TABLE "push_reminder" ADD CONSTRAINT "push_reminder_subscription_id_fkey" FOREIGN KEY ("subscription_id") REFERENCES "push_subscription"("id") ON DELETE CASCADE ON UPDATE CASCADE;
