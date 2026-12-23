-- CreateTable
CREATE TABLE "users" (
    "id_users" SERIAL NOT NULL,
    "username" VARCHAR(50),
    "password_hash" VARCHAR(255),
    "first_name" VARCHAR(100),
    "last_name" VARCHAR(100),
    "role" VARCHAR(20) NOT NULL,
    "is_deleted" BOOLEAN NOT NULL DEFAULT false,
    "deleted_at" TIMESTAMP,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id_users")
);

-- CreateTable
CREATE TABLE "students" (
    "id_students" SERIAL NOT NULL,
    "user_id" INTEGER NOT NULL,
    "study_program_id" INTEGER NOT NULL,
    "study_year" SMALLINT NOT NULL,

    CONSTRAINT "students_pkey" PRIMARY KEY ("id_students")
);

-- CreateTable
CREATE TABLE "teacher_courses" (
    "id_teacher_courses" SERIAL NOT NULL,
    "user_id" INTEGER NOT NULL,
    "course_id" INTEGER NOT NULL,

    CONSTRAINT "teacher_courses_pkey" PRIMARY KEY ("id_teacher_courses")
);

-- CreateTable
CREATE TABLE "study_programs" (
    "id_study_programs" SERIAL NOT NULL,
    "name" VARCHAR(150) NOT NULL,

    CONSTRAINT "study_programs_pkey" PRIMARY KEY ("id_study_programs")
);

-- CreateTable
CREATE TABLE "courses" (
    "id_courses" SERIAL NOT NULL,
    "name" VARCHAR(150) NOT NULL,

    CONSTRAINT "courses_pkey" PRIMARY KEY ("id_courses")
);

-- CreateTable
CREATE TABLE "program_courses" (
    "id_program_courses" SERIAL NOT NULL,
    "study_program_id" INTEGER NOT NULL,
    "course_id" INTEGER NOT NULL,
    "study_year" SMALLINT NOT NULL,

    CONSTRAINT "program_courses_pkey" PRIMARY KEY ("id_program_courses")
);

-- CreateTable
CREATE TABLE "consultation_schedules" (
    "id_consultation_schedules" SERIAL NOT NULL,
    "teacher_id" INTEGER NOT NULL,
    "course_id" INTEGER NOT NULL,
    "weekday" SMALLINT NOT NULL,
    "start_date" DATE NOT NULL,
    "end_date" DATE NOT NULL,
    "start_time" TIME NOT NULL,
    "end_time" TIME NOT NULL,
    "location" VARCHAR(255) NOT NULL,
    "max_participants" INTEGER NOT NULL,
    "comment" TEXT,
    "status" VARCHAR(20) NOT NULL DEFAULT 'active',

    CONSTRAINT "consultation_schedules_pkey" PRIMARY KEY ("id_consultation_schedules")
);

-- CreateTable
CREATE TABLE "consultations" (
    "id_consultations" SERIAL NOT NULL,
    "schedule_id" INTEGER,
    "teacher_id" INTEGER NOT NULL,
    "course_id" INTEGER NOT NULL,
    "consultation_date" DATE NOT NULL,
    "start_time" TIME NOT NULL,
    "end_time" TIME NOT NULL,
    "location" VARCHAR(255) NOT NULL,
    "max_participants" INTEGER NOT NULL,
    "comment" TEXT,
    "status" VARCHAR(20) NOT NULL DEFAULT 'active',

    CONSTRAINT "consultations_pkey" PRIMARY KEY ("id_consultations")
);

-- CreateTable
CREATE TABLE "reservations" (
    "id_reservations" SERIAL NOT NULL,
    "student_id" INTEGER NOT NULL,
    "consultation_id" INTEGER NOT NULL,
    "status" VARCHAR(20) NOT NULL DEFAULT 'active',
    "created_at" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "reservations_pkey" PRIMARY KEY ("id_reservations")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_username_key" ON "users"("username");

-- CreateIndex
CREATE UNIQUE INDEX "students_user_id_key" ON "students"("user_id");

-- CreateIndex
CREATE UNIQUE INDEX "teacher_courses_user_id_course_id_key" ON "teacher_courses"("user_id", "course_id");

-- CreateIndex
CREATE UNIQUE INDEX "study_programs_name_key" ON "study_programs"("name");

-- CreateIndex
CREATE UNIQUE INDEX "courses_name_key" ON "courses"("name");

-- CreateIndex
CREATE UNIQUE INDEX "program_courses_study_program_id_course_id_key" ON "program_courses"("study_program_id", "course_id");

-- CreateIndex
CREATE UNIQUE INDEX "reservations_student_id_consultation_id_key" ON "reservations"("student_id", "consultation_id");

-- AddForeignKey
ALTER TABLE "students" ADD CONSTRAINT "students_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id_users") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "students" ADD CONSTRAINT "students_study_program_id_fkey" FOREIGN KEY ("study_program_id") REFERENCES "study_programs"("id_study_programs") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "teacher_courses" ADD CONSTRAINT "teacher_courses_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id_users") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "teacher_courses" ADD CONSTRAINT "teacher_courses_course_id_fkey" FOREIGN KEY ("course_id") REFERENCES "courses"("id_courses") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "program_courses" ADD CONSTRAINT "program_courses_study_program_id_fkey" FOREIGN KEY ("study_program_id") REFERENCES "study_programs"("id_study_programs") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "program_courses" ADD CONSTRAINT "program_courses_course_id_fkey" FOREIGN KEY ("course_id") REFERENCES "courses"("id_courses") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "consultation_schedules" ADD CONSTRAINT "consultation_schedules_teacher_id_fkey" FOREIGN KEY ("teacher_id") REFERENCES "users"("id_users") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "consultation_schedules" ADD CONSTRAINT "consultation_schedules_course_id_fkey" FOREIGN KEY ("course_id") REFERENCES "courses"("id_courses") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "consultations" ADD CONSTRAINT "consultations_schedule_id_fkey" FOREIGN KEY ("schedule_id") REFERENCES "consultation_schedules"("id_consultation_schedules") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "consultations" ADD CONSTRAINT "consultations_teacher_id_fkey" FOREIGN KEY ("teacher_id") REFERENCES "users"("id_users") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "consultations" ADD CONSTRAINT "consultations_course_id_fkey" FOREIGN KEY ("course_id") REFERENCES "courses"("id_courses") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reservations" ADD CONSTRAINT "reservations_student_id_fkey" FOREIGN KEY ("student_id") REFERENCES "students"("id_students") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reservations" ADD CONSTRAINT "reservations_consultation_id_fkey" FOREIGN KEY ("consultation_id") REFERENCES "consultations"("id_consultations") ON DELETE RESTRICT ON UPDATE CASCADE;

-- CHECK constraints (PPA 4.2), not supported by the Prisma schema
ALTER TABLE "users"
  ADD CONSTRAINT "users_role_check" CHECK (role IN ('student', 'teacher', 'admin'));

ALTER TABLE "students"
  ADD CONSTRAINT "students_study_year_check" CHECK (study_year > 0);

ALTER TABLE "program_courses"
  ADD CONSTRAINT "program_courses_study_year_check" CHECK (study_year > 0);

ALTER TABLE "consultation_schedules"
  ADD CONSTRAINT "consultation_schedules_weekday_check" CHECK (weekday BETWEEN 1 AND 7),
  ADD CONSTRAINT "consultation_schedules_date_check" CHECK (end_date >= start_date),
  ADD CONSTRAINT "consultation_schedules_time_check" CHECK (end_time > start_time),
  ADD CONSTRAINT "consultation_schedules_max_participants_check" CHECK (max_participants > 0),
  ADD CONSTRAINT "consultation_schedules_status_check" CHECK (status IN ('active', 'cancelled'));

ALTER TABLE "consultations"
  ADD CONSTRAINT "consultations_time_check" CHECK (end_time > start_time),
  ADD CONSTRAINT "consultations_max_participants_check" CHECK (max_participants > 0),
  ADD CONSTRAINT "consultations_status_check" CHECK (status IN ('active', 'cancelled'));

ALTER TABLE "reservations"
  ADD CONSTRAINT "reservations_status_check" CHECK (status IN ('active', 'cancelled'));