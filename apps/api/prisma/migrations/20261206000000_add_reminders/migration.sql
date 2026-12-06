ALTER TABLE "User" ADD COLUMN "lastReminderOn" DATE,
ADD COLUMN "remindersEnabled" BOOLEAN NOT NULL DEFAULT true;
