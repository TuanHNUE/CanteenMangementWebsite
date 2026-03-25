/*
  Warnings:

  - You are about to alter the column `score` on the `driver_ratings` table. The data in that column could be lost. The data in that column will be cast from `Integer` to `Decimal(2,1)`.
  - Added the required column `attitude_score` to the `driver_ratings` table without a default value. This is not possible if the table is not empty.
  - Added the required column `comfort_score` to the `driver_ratings` table without a default value. This is not possible if the table is not empty.
  - Added the required column `vehicle_quality_score` to the `driver_ratings` table without a default value. This is not possible if the table is not empty.
  - Added the required column `wait_time_score` to the `driver_ratings` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "MeetingStatus" AS ENUM ('PENDING', 'APPROVED', 'CONFIRMED', 'REJECTED', 'CANCELLED', 'COMPLETED');

-- AlterTable
ALTER TABLE "driver_ratings" ADD COLUMN     "attitude_score" INTEGER NOT NULL,
ADD COLUMN     "comfort_score" INTEGER NOT NULL,
ADD COLUMN     "vehicle_quality_score" INTEGER NOT NULL,
ADD COLUMN     "wait_time_score" INTEGER NOT NULL,
ALTER COLUMN "score" SET DATA TYPE DECIMAL(2,1);

-- CreateTable
CREATE TABLE "meeting_rooms" (
    "id" SERIAL NOT NULL,
    "org_id" INTEGER NOT NULL,
    "name" VARCHAR(100) NOT NULL,
    "capacity" INTEGER NOT NULL DEFAULT 10,
    "location" VARCHAR(255),
    "is_active" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "meeting_rooms_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "meeting_bookings" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "code" VARCHAR(20) NOT NULL,
    "title" VARCHAR(255) NOT NULL,
    "description" TEXT,
    "start_time" TIMESTAMP(6) NOT NULL,
    "end_time" TIMESTAMP(6) NOT NULL,
    "organizer_id" UUID NOT NULL,
    "status" "MeetingStatus" NOT NULL DEFAULT 'CONFIRMED',
    "priority_score" INTEGER NOT NULL DEFAULT 0,
    "participant_count" INTEGER NOT NULL DEFAULT 2,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "meeting_bookings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "meeting_booking_rooms" (
    "booking_id" UUID NOT NULL,
    "room_id" INTEGER NOT NULL,

    CONSTRAINT "meeting_booking_rooms_pkey" PRIMARY KEY ("booking_id","room_id")
);

-- CreateTable
CREATE TABLE "booking_approval_policies" (
    "id" SERIAL NOT NULL,
    "org_id" INTEGER NOT NULL,
    "name" VARCHAR(100) NOT NULL,
    "is_auto_approve" BOOLEAN NOT NULL DEFAULT false,
    "requires_manager_approval" BOOLEAN NOT NULL DEFAULT true,
    "target_role_id" INTEGER,
    "target_room_id" INTEGER,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "booking_approval_policies_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "booking_role_permissions" (
    "id" SERIAL NOT NULL,
    "role_id" INTEGER NOT NULL,
    "can_book" BOOLEAN NOT NULL DEFAULT true,
    "can_bypass_approval" BOOLEAN NOT NULL DEFAULT false,
    "can_approve_others" BOOLEAN NOT NULL DEFAULT false,
    "max_advance_hours" INTEGER,

    CONSTRAINT "booking_role_permissions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "booking_priority_rules" (
    "id" SERIAL NOT NULL,
    "role_id" INTEGER NOT NULL,
    "priority_weight" INTEGER NOT NULL DEFAULT 0,
    "can_preempt_lower" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "booking_priority_rules_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "booking_audit_logs" (
    "id" SERIAL NOT NULL,
    "booking_id" UUID NOT NULL,
    "actor_id" UUID NOT NULL,
    "action" TEXT NOT NULL,
    "old_status" TEXT,
    "new_status" TEXT,
    "payload" JSONB,
    "timestamp" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "booking_audit_logs_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "meeting_bookings_code_key" ON "meeting_bookings"("code");

-- CreateIndex
CREATE UNIQUE INDEX "booking_role_permissions_role_id_key" ON "booking_role_permissions"("role_id");

-- CreateIndex
CREATE UNIQUE INDEX "booking_priority_rules_role_id_key" ON "booking_priority_rules"("role_id");

-- AddForeignKey
ALTER TABLE "meeting_rooms" ADD CONSTRAINT "meeting_rooms_org_id_fkey" FOREIGN KEY ("org_id") REFERENCES "organizations"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "meeting_bookings" ADD CONSTRAINT "meeting_bookings_organizer_id_fkey" FOREIGN KEY ("organizer_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "meeting_booking_rooms" ADD CONSTRAINT "meeting_booking_rooms_booking_id_fkey" FOREIGN KEY ("booking_id") REFERENCES "meeting_bookings"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "meeting_booking_rooms" ADD CONSTRAINT "meeting_booking_rooms_room_id_fkey" FOREIGN KEY ("room_id") REFERENCES "meeting_rooms"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "booking_approval_policies" ADD CONSTRAINT "booking_approval_policies_org_id_fkey" FOREIGN KEY ("org_id") REFERENCES "organizations"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "booking_role_permissions" ADD CONSTRAINT "booking_role_permissions_role_id_fkey" FOREIGN KEY ("role_id") REFERENCES "roles"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "booking_priority_rules" ADD CONSTRAINT "booking_priority_rules_role_id_fkey" FOREIGN KEY ("role_id") REFERENCES "roles"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "booking_audit_logs" ADD CONSTRAINT "booking_audit_logs_actor_id_fkey" FOREIGN KEY ("actor_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
