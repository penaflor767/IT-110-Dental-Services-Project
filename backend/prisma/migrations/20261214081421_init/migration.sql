-- CreateTable
CREATE TABLE "USERS" (
    "id" SERIAL NOT NULL,
    "full_name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "role" TEXT NOT NULL,
    "status" TEXT NOT NULL,

    CONSTRAINT "USERS_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SERVICES" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "price" DECIMAL(10,2) NOT NULL,
    "duration_minutes" INTEGER NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "SERVICES_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "APPOINTMENTS" (
    "id" SERIAL NOT NULL,
    "booking_reference" TEXT NOT NULL,
    "patient_name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "appointment_date" DATE NOT NULL,
    "start_time" TIME(0) NOT NULL,
    "end_time" TIME(0) NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'pending',

    CONSTRAINT "APPOINTMENTS_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "APPOINTMENT_SERVICES" (
    "id" SERIAL NOT NULL,
    "appointment_id" INTEGER NOT NULL,
    "service_id" INTEGER NOT NULL,
    "service_price_at_booking" DECIMAL(10,2) NOT NULL,
    "duration_minutes_at_booking" INTEGER NOT NULL,

    CONSTRAINT "APPOINTMENT_SERVICES_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "APPOINTMENT_LOGS" (
    "id" SERIAL NOT NULL,
    "appointment_id" INTEGER NOT NULL,
    "changed_by" INTEGER,
    "old_status" TEXT,
    "new_status" TEXT NOT NULL,
    "description" TEXT,

    CONSTRAINT "APPOINTMENT_LOGS_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PAYMENTS" (
    "id" SERIAL NOT NULL,
    "appointment_id" INTEGER NOT NULL,
    "amount" DECIMAL(10,2) NOT NULL,
    "payment_method" TEXT NOT NULL,
    "payment_status" TEXT NOT NULL,
    "paid_at" TIMESTAMP(3),
    "recorded_by" INTEGER NOT NULL,

    CONSTRAINT "PAYMENTS_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "FEEDBACK" (
    "id" SERIAL NOT NULL,
    "appointment_id" INTEGER NOT NULL,
    "rating" INTEGER NOT NULL,
    "comment" TEXT,

    CONSTRAINT "FEEDBACK_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "USERS_email_key" ON "USERS"("email");

-- CreateIndex
CREATE UNIQUE INDEX "APPOINTMENTS_booking_reference_key" ON "APPOINTMENTS"("booking_reference");

-- CreateIndex
CREATE UNIQUE INDEX "APPOINTMENT_SERVICES_appointment_id_service_id_key" ON "APPOINTMENT_SERVICES"("appointment_id", "service_id");

-- CreateIndex
CREATE UNIQUE INDEX "FEEDBACK_appointment_id_key" ON "FEEDBACK"("appointment_id");

-- AddForeignKey
ALTER TABLE "APPOINTMENT_SERVICES" ADD CONSTRAINT "APPOINTMENT_SERVICES_appointment_id_fkey" FOREIGN KEY ("appointment_id") REFERENCES "APPOINTMENTS"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "APPOINTMENT_SERVICES" ADD CONSTRAINT "APPOINTMENT_SERVICES_service_id_fkey" FOREIGN KEY ("service_id") REFERENCES "SERVICES"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "APPOINTMENT_LOGS" ADD CONSTRAINT "APPOINTMENT_LOGS_appointment_id_fkey" FOREIGN KEY ("appointment_id") REFERENCES "APPOINTMENTS"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "APPOINTMENT_LOGS" ADD CONSTRAINT "APPOINTMENT_LOGS_changed_by_fkey" FOREIGN KEY ("changed_by") REFERENCES "USERS"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PAYMENTS" ADD CONSTRAINT "PAYMENTS_appointment_id_fkey" FOREIGN KEY ("appointment_id") REFERENCES "APPOINTMENTS"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PAYMENTS" ADD CONSTRAINT "PAYMENTS_recorded_by_fkey" FOREIGN KEY ("recorded_by") REFERENCES "USERS"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FEEDBACK" ADD CONSTRAINT "FEEDBACK_appointment_id_fkey" FOREIGN KEY ("appointment_id") REFERENCES "APPOINTMENTS"("id") ON DELETE CASCADE ON UPDATE CASCADE;
