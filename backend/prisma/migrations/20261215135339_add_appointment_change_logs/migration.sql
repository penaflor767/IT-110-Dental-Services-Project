-- CreateTable
CREATE TABLE "APPOINTMENT_CHANGE_LOGS" (
    "id" SERIAL NOT NULL,
    "appointment_id" INTEGER NOT NULL,
    "changed_by" INTEGER NOT NULL,
    "previous_appointment_date" DATE NOT NULL,
    "new_appointment_date" DATE NOT NULL,
    "previous_start_time" TIME(0) NOT NULL,
    "new_start_time" TIME(0) NOT NULL,
    "previous_end_time" TIME(0) NOT NULL,
    "new_end_time" TIME(0) NOT NULL,
    "previous_service_ids" JSONB NOT NULL,
    "new_service_ids" JSONB NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "APPOINTMENT_CHANGE_LOGS_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "APPOINTMENT_CHANGE_LOGS_appointment_id_idx" ON "APPOINTMENT_CHANGE_LOGS"("appointment_id");

-- CreateIndex
CREATE INDEX "APPOINTMENT_CHANGE_LOGS_changed_by_idx" ON "APPOINTMENT_CHANGE_LOGS"("changed_by");

-- AddForeignKey
ALTER TABLE "APPOINTMENT_CHANGE_LOGS" ADD CONSTRAINT "APPOINTMENT_CHANGE_LOGS_appointment_id_fkey" FOREIGN KEY ("appointment_id") REFERENCES "APPOINTMENTS"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "APPOINTMENT_CHANGE_LOGS" ADD CONSTRAINT "APPOINTMENT_CHANGE_LOGS_changed_by_fkey" FOREIGN KEY ("changed_by") REFERENCES "USERS"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
