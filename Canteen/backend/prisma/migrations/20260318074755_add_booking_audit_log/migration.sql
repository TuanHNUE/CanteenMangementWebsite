/*
  Warnings:

  - You are about to drop the column `name` on the `meeting_rooms` table. All the data in the column will be lost.
  - You are about to drop the `booking_audit_logs` table. If the table is not empty, all the data it contains will be lost.
  - A unique constraint covering the columns `[room_code]` on the table `meeting_rooms` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `room_code` to the `meeting_rooms` table without a default value. This is not possible if the table is not empty.
  - Added the required column `room_name` to the `meeting_rooms` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "booking_audit_logs" DROP CONSTRAINT "booking_audit_logs_actor_id_fkey";

-- AlterTable
ALTER TABLE "meeting_rooms" DROP COLUMN "name",
ADD COLUMN     "amenities" JSONB,
ADD COLUMN     "building" VARCHAR(100),
ADD COLUMN     "floor" INTEGER,
ADD COLUMN     "room_code" VARCHAR(50) NOT NULL,
ADD COLUMN     "room_name" VARCHAR(100) NOT NULL,
ADD COLUMN     "status" VARCHAR(50) NOT NULL DEFAULT 'AVAILABLE';

-- DropTable
DROP TABLE "booking_audit_logs";

-- CreateTable
CREATE TABLE "meeting_incidents" (
    "id" SERIAL NOT NULL,
    "room_id" INTEGER NOT NULL,
    "booking_id" UUID,
    "title" VARCHAR(200) NOT NULL,
    "description" TEXT,
    "incident_type" VARCHAR(50) NOT NULL,
    "severity" VARCHAR(50) NOT NULL,
    "status" VARCHAR(50) NOT NULL DEFAULT 'PENDING',
    "reported_by" UUID NOT NULL,
    "handled_by" UUID,
    "occurred_at" TIMESTAMP(6) NOT NULL,
    "resolved_at" TIMESTAMP(6),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "meeting_incidents_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "meeting_booking_audit_logs" (
    "id" SERIAL NOT NULL,
    "booking_id" UUID NOT NULL,
    "actor_id" UUID NOT NULL,
    "action" TEXT NOT NULL,
    "old_status" TEXT,
    "new_status" TEXT,
    "payload" JSONB,
    "timestamp" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "meeting_booking_audit_logs_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "meeting_rooms_room_code_key" ON "meeting_rooms"("room_code");

-- AddForeignKey
ALTER TABLE "meeting_incidents" ADD CONSTRAINT "meeting_incidents_room_id_fkey" FOREIGN KEY ("room_id") REFERENCES "meeting_rooms"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "meeting_incidents" ADD CONSTRAINT "meeting_incidents_booking_id_fkey" FOREIGN KEY ("booking_id") REFERENCES "meeting_bookings"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "meeting_incidents" ADD CONSTRAINT "meeting_incidents_reported_by_fkey" FOREIGN KEY ("reported_by") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "meeting_incidents" ADD CONSTRAINT "meeting_incidents_handled_by_fkey" FOREIGN KEY ("handled_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "meeting_booking_audit_logs" ADD CONSTRAINT "meeting_booking_audit_logs_actor_id_fkey" FOREIGN KEY ("actor_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
