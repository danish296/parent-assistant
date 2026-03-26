-- ============================================================
-- EduParent AI - Supabase Database Schema
-- Run this in the Supabase SQL Editor (Dashboard > SQL Editor)
-- ============================================================

-- 1. STUDENTS TABLE
CREATE TABLE IF NOT EXISTS students (
  id BIGSERIAL PRIMARY KEY,
  registration_number TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  email TEXT,
  department TEXT NOT NULL,
  program TEXT NOT NULL,
  semester INTEGER NOT NULL DEFAULT 1,
  year_of_admission INTEGER NOT NULL,
  current_cgpa NUMERIC(4,2) NOT NULL DEFAULT 0.00,
  total_credits_earned INTEGER NOT NULL DEFAULT 0,
  total_credits_required INTEGER NOT NULL DEFAULT 160,
  course_completion_percentage NUMERIC(5,2) NOT NULL DEFAULT 0.00,
  class_advisor TEXT,
  class_advisor_email TEXT,
  class_advisor_phone TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. PARENTS TABLE
CREATE TABLE IF NOT EXISTS parents (
  id BIGSERIAL PRIMARY KEY,
  student_id BIGINT NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT,
  relationship TEXT NOT NULL DEFAULT 'Parent'
);

-- 3. SUBJECTS TABLE
CREATE TABLE IF NOT EXISTS subjects (
  id BIGSERIAL PRIMARY KEY,
  student_id BIGINT NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  code TEXT NOT NULL,
  name TEXT NOT NULL,
  semester INTEGER NOT NULL,
  credits INTEGER NOT NULL DEFAULT 3,
  grade TEXT,
  marks INTEGER,
  max_marks INTEGER DEFAULT 100,
  status TEXT NOT NULL DEFAULT 'In Progress',
  is_backlog BOOLEAN NOT NULL DEFAULT FALSE,
  is_repeated BOOLEAN NOT NULL DEFAULT FALSE,
  attendance_percentage NUMERIC(5,2) DEFAULT 0.00,
  total_classes INTEGER DEFAULT 0,
  attended_classes INTEGER DEFAULT 0
);

-- 4. SEMESTER RESULTS TABLE
CREATE TABLE IF NOT EXISTS semester_results (
  id BIGSERIAL PRIMARY KEY,
  student_id BIGINT NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  semester INTEGER NOT NULL,
  sgpa NUMERIC(4,2) NOT NULL,
  cgpa NUMERIC(4,2) NOT NULL,
  total_credits INTEGER NOT NULL,
  earned_credits INTEGER NOT NULL,
  year INTEGER NOT NULL,
  subject_wise_marks JSONB NOT NULL DEFAULT '[]'::jsonb,
  result_status TEXT NOT NULL DEFAULT 'Published',
  remarks TEXT
);

ALTER TABLE semester_results ADD COLUMN IF NOT EXISTS subject_wise_marks JSONB NOT NULL DEFAULT '[]'::jsonb;
ALTER TABLE semester_results ADD COLUMN IF NOT EXISTS result_status TEXT NOT NULL DEFAULT 'Published';
ALTER TABLE semester_results ADD COLUMN IF NOT EXISTS remarks TEXT;

-- 5. FEES TABLE
CREATE TABLE IF NOT EXISTS fees (
  id BIGSERIAL PRIMARY KEY,
  student_id BIGINT NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  semester INTEGER NOT NULL,
  description TEXT NOT NULL,
  amount NUMERIC(12,2) NOT NULL,
  paid_amount NUMERIC(12,2) NOT NULL DEFAULT 0.00,
  due_date DATE,
  paid_date DATE,
  status TEXT NOT NULL DEFAULT 'Pending',
  transaction_id TEXT
);

-- 6. SCHOLARSHIPS TABLE
CREATE TABLE IF NOT EXISTS scholarships (
  id BIGSERIAL PRIMARY KEY,
  student_id BIGINT NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  amount NUMERIC(12,2) NOT NULL,
  status TEXT NOT NULL DEFAULT 'Active',
  awarded_date DATE,
  valid_until DATE
);

-- 7. NOTIFICATIONS TABLE
CREATE TABLE IF NOT EXISTS notifications (
  id BIGSERIAL PRIMARY KEY,
  student_id BIGINT REFERENCES students(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  type TEXT NOT NULL DEFAULT 'general',
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 8. ACADEMIC CALENDAR TABLE
CREATE TABLE IF NOT EXISTS academic_calendar (
  id BIGSERIAL PRIMARY KEY,
  title TEXT NOT NULL,
  event_date DATE NOT NULL,
  category TEXT NOT NULL DEFAULT 'general',
  description TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 9. FACULTY TABLE
CREATE TABLE IF NOT EXISTS faculty (
  id BIGSERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  designation TEXT NOT NULL,
  department TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  office TEXT,
  specialization TEXT
);

-- 9. OTP SESSIONS TABLE
CREATE TABLE IF NOT EXISTS otp_sessions (
  id BIGSERIAL PRIMARY KEY,
  phone TEXT NOT NULL,
  otp TEXT NOT NULL,
  student_id BIGINT NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  expires_at TIMESTAMPTZ NOT NULL,
  verified BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 10. ADMIN PROFILES TABLE (links to Supabase Auth users)
CREATE TABLE IF NOT EXISTS admin_profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  full_name TEXT NOT NULL DEFAULT 'Admin',
  role TEXT NOT NULL DEFAULT 'admin',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- INDEXES
-- ============================================================
CREATE INDEX IF NOT EXISTS idx_students_reg ON students(registration_number);
CREATE INDEX IF NOT EXISTS idx_parents_student ON parents(student_id);
CREATE INDEX IF NOT EXISTS idx_parents_phone ON parents(phone);
CREATE INDEX IF NOT EXISTS idx_subjects_student ON subjects(student_id);
CREATE INDEX IF NOT EXISTS idx_semester_results_student ON semester_results(student_id);
CREATE INDEX IF NOT EXISTS idx_fees_student ON fees(student_id);
CREATE INDEX IF NOT EXISTS idx_scholarships_student ON scholarships(student_id);
CREATE INDEX IF NOT EXISTS idx_academic_calendar_date ON academic_calendar(event_date);
CREATE INDEX IF NOT EXISTS idx_notifications_student ON notifications(student_id);
CREATE INDEX IF NOT EXISTS idx_otp_phone ON otp_sessions(phone);

-- ============================================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================================
-- Disable RLS for now (admin uses service role key, parent APIs use server-side checks)
-- You can enable granular RLS later for production.

ALTER TABLE students ENABLE ROW LEVEL SECURITY;
ALTER TABLE parents ENABLE ROW LEVEL SECURITY;
ALTER TABLE subjects ENABLE ROW LEVEL SECURITY;
ALTER TABLE semester_results ENABLE ROW LEVEL SECURITY;
ALTER TABLE fees ENABLE ROW LEVEL SECURITY;
ALTER TABLE scholarships ENABLE ROW LEVEL SECURITY;
ALTER TABLE academic_calendar ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE faculty ENABLE ROW LEVEL SECURITY;
ALTER TABLE otp_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_profiles ENABLE ROW LEVEL SECURITY;

-- Allow authenticated users (admins) full access
DROP POLICY IF EXISTS "Admins full access on students" ON students;
DROP POLICY IF EXISTS "Admins full access on parents" ON parents;
DROP POLICY IF EXISTS "Admins full access on subjects" ON subjects;
DROP POLICY IF EXISTS "Admins full access on semester_results" ON semester_results;
DROP POLICY IF EXISTS "Admins full access on fees" ON fees;
DROP POLICY IF EXISTS "Admins full access on scholarships" ON scholarships;
DROP POLICY IF EXISTS "Admins full access on academic_calendar" ON academic_calendar;
DROP POLICY IF EXISTS "Admins full access on notifications" ON notifications;
DROP POLICY IF EXISTS "Admins full access on faculty" ON faculty;
DROP POLICY IF EXISTS "Admins full access on otp_sessions" ON otp_sessions;
DROP POLICY IF EXISTS "Admins read own profile" ON admin_profiles;

CREATE POLICY "Admins full access on students" ON students FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Admins full access on parents" ON parents FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Admins full access on subjects" ON subjects FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Admins full access on semester_results" ON semester_results FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Admins full access on fees" ON fees FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Admins full access on scholarships" ON scholarships FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Admins full access on academic_calendar" ON academic_calendar FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Admins full access on notifications" ON notifications FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Admins full access on faculty" ON faculty FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Admins full access on otp_sessions" ON otp_sessions FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Admins read own profile" ON admin_profiles FOR ALL TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

-- Allow anon key to read (for parent-facing API which uses service role or anon with specific queries)
DROP POLICY IF EXISTS "Anon read students" ON students;
DROP POLICY IF EXISTS "Anon read parents" ON parents;
DROP POLICY IF EXISTS "Anon read subjects" ON subjects;
DROP POLICY IF EXISTS "Anon read semester_results" ON semester_results;
DROP POLICY IF EXISTS "Anon read fees" ON fees;
DROP POLICY IF EXISTS "Anon read scholarships" ON scholarships;
DROP POLICY IF EXISTS "Anon read academic_calendar" ON academic_calendar;
DROP POLICY IF EXISTS "Anon read notifications" ON notifications;
DROP POLICY IF EXISTS "Anon read faculty" ON faculty;
DROP POLICY IF EXISTS "Anon manage otp" ON otp_sessions;

CREATE POLICY "Anon read students" ON students FOR SELECT TO anon USING (true);
CREATE POLICY "Anon read parents" ON parents FOR SELECT TO anon USING (true);
CREATE POLICY "Anon read subjects" ON subjects FOR SELECT TO anon USING (true);
CREATE POLICY "Anon read semester_results" ON semester_results FOR SELECT TO anon USING (true);
CREATE POLICY "Anon read fees" ON fees FOR SELECT TO anon USING (true);
CREATE POLICY "Anon read scholarships" ON scholarships FOR SELECT TO anon USING (true);
CREATE POLICY "Anon read academic_calendar" ON academic_calendar FOR SELECT TO anon USING (true);
CREATE POLICY "Anon read notifications" ON notifications FOR SELECT TO anon USING (true);
CREATE POLICY "Anon read faculty" ON faculty FOR SELECT TO anon USING (true);
CREATE POLICY "Anon manage otp" ON otp_sessions FOR ALL TO anon USING (true) WITH CHECK (true);

-- ============================================================
-- SEED DATA (Optional - run after creating tables)
-- ============================================================

DO $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM students
    WHERE registration_number IN ('2022CSE001', '2023ECE015')
  ) THEN
    RAISE NOTICE 'Seed data already exists. Skipping seed inserts.';
  ELSE

-- Faculty
INSERT INTO faculty (name, designation, department, email, phone, office, specialization) VALUES
('Dr. Priya Mehta', 'Associate Professor', 'Computer Science & Engineering', 'priya.mehta@university.edu', '+91-9876543210', 'CSE Block, Room 204', 'Machine Learning & AI'),
('Prof. Rajesh Kumar', 'Professor', 'Electronics & Communication', 'rajesh.kumar@university.edu', '+91-9876543220', 'ECE Block, Room 102', 'VLSI Design'),
('Dr. Amit Singh', 'Assistant Professor', 'Computer Science & Engineering', 'amit.singh@university.edu', '+91-9876543230', 'CSE Block, Room 310', 'Database Systems'),
('Dr. Sunita Verma', 'Professor', 'Computer Science & Engineering', 'sunita.verma@university.edu', '+91-9876543240', 'CSE Block, Room 201', 'Computer Networks'),
('Prof. Mohammed Rizwan', 'Associate Professor', 'Electronics & Communication', 'm.rizwan@university.edu', '+91-9876543250', 'ECE Block, Room 205', 'Communication Systems'),
('Dr. Kavita Sharma', 'Assistant Professor', 'Computer Science & Engineering', 'kavita.sharma@university.edu', '+91-9876543260', 'CSE Block, Room 315', 'Software Engineering'),
('Prof. Deepak Gupta', 'Professor & HOD', 'Computer Science & Engineering', 'deepak.gupta@university.edu', '+91-9876543270', 'CSE Block, Room 101', 'Artificial Intelligence'),
('Prof. Anand Prakash', 'Professor & HOD', 'Electronics & Communication', 'anand.prakash@university.edu', '+91-9876543280', 'ECE Block, Room 101', 'Embedded Systems');

-- Student 1: Rahul Sharma
INSERT INTO students (registration_number, name, email, department, program, semester, year_of_admission, current_cgpa, total_credits_earned, total_credits_required, course_completion_percentage, class_advisor, class_advisor_email, class_advisor_phone)
VALUES ('2022CSE001', 'Rahul Sharma', 'rahul.sharma@university.edu', 'Computer Science & Engineering', 'B.Tech CSE', 6, 2022, 8.54, 96, 160, 60.0, 'Dr. Priya Mehta', 'priya.mehta@university.edu', '+91-9876543210');

INSERT INTO parents (student_id, name, phone, email, relationship) VALUES
((SELECT id FROM students WHERE registration_number = '2022CSE001'), 'Suresh Sharma', '9876543210', 'suresh.sharma@gmail.com', 'Father'),
((SELECT id FROM students WHERE registration_number = '2022CSE001'), 'Anita Sharma', '9876543211', 'anita.sharma@gmail.com', 'Mother');

-- Rahul's subjects (Semester 1-6)
INSERT INTO subjects (student_id, code, name, semester, credits, grade, marks, max_marks, status, is_backlog, is_repeated, attendance_percentage, total_classes, attended_classes) VALUES
((SELECT id FROM students WHERE registration_number='2022CSE001'), 'CS101', 'Introduction to Programming', 1, 4, 'A', 85, 100, 'Completed', false, false, 92.0, 50, 46),
((SELECT id FROM students WHERE registration_number='2022CSE001'), 'MA101', 'Engineering Mathematics I', 1, 4, 'A+', 91, 100, 'Completed', false, false, 88.0, 48, 42),
((SELECT id FROM students WHERE registration_number='2022CSE001'), 'PH101', 'Engineering Physics', 1, 3, 'B+', 78, 100, 'Completed', false, false, 85.0, 45, 38),
((SELECT id FROM students WHERE registration_number='2022CSE001'), 'EE101', 'Basic Electrical Engineering', 1, 3, 'A', 82, 100, 'Completed', false, false, 90.0, 44, 40),
((SELECT id FROM students WHERE registration_number='2022CSE001'), 'HS101', 'English Communication', 1, 2, 'A+', 88, 100, 'Completed', false, false, 95.0, 30, 28),
((SELECT id FROM students WHERE registration_number='2022CSE001'), 'CS201', 'Data Structures', 2, 4, 'A+', 92, 100, 'Completed', false, false, 94.0, 50, 47),
((SELECT id FROM students WHERE registration_number='2022CSE001'), 'MA201', 'Engineering Mathematics II', 2, 4, 'A', 84, 100, 'Completed', false, false, 87.0, 48, 42),
((SELECT id FROM students WHERE registration_number='2022CSE001'), 'CH101', 'Engineering Chemistry', 2, 3, 'B', 72, 100, 'Completed', false, false, 80.0, 45, 36),
((SELECT id FROM students WHERE registration_number='2022CSE001'), 'ME101', 'Engineering Mechanics', 2, 3, 'A', 83, 100, 'Completed', false, false, 88.0, 44, 39),
((SELECT id FROM students WHERE registration_number='2022CSE001'), 'HS201', 'Professional Ethics', 2, 2, 'A+', 90, 100, 'Completed', false, false, 93.0, 30, 28),
((SELECT id FROM students WHERE registration_number='2022CSE001'), 'CS301', 'Object Oriented Programming', 3, 4, 'A+', 93, 100, 'Completed', false, false, 96.0, 50, 48),
((SELECT id FROM students WHERE registration_number='2022CSE001'), 'CS302', 'Computer Organization', 3, 4, 'A', 86, 100, 'Completed', false, false, 90.0, 48, 43),
((SELECT id FROM students WHERE registration_number='2022CSE001'), 'CS303', 'Discrete Mathematics', 3, 3, 'B+', 76, 100, 'Completed', false, false, 82.0, 45, 37),
((SELECT id FROM students WHERE registration_number='2022CSE001'), 'CS304', 'Digital Logic Design', 3, 3, 'A', 84, 100, 'Completed', false, false, 91.0, 44, 40),
((SELECT id FROM students WHERE registration_number='2022CSE001'), 'HS301', 'Economics', 3, 2, 'A', 82, 100, 'Completed', false, false, 88.0, 30, 26),
((SELECT id FROM students WHERE registration_number='2022CSE001'), 'CS401', 'Database Management Systems', 4, 4, 'A+', 94, 100, 'Completed', false, false, 95.0, 50, 48),
((SELECT id FROM students WHERE registration_number='2022CSE001'), 'CS402', 'Operating Systems', 4, 4, 'A', 87, 100, 'Completed', false, false, 92.0, 48, 44),
((SELECT id FROM students WHERE registration_number='2022CSE001'), 'CS403', 'Theory of Computation', 4, 3, 'B+', 77, 100, 'Completed', false, false, 84.0, 45, 38),
((SELECT id FROM students WHERE registration_number='2022CSE001'), 'CS404', 'Computer Networks', 4, 3, 'A', 85, 100, 'Completed', false, false, 89.0, 44, 39),
((SELECT id FROM students WHERE registration_number='2022CSE001'), 'MA401', 'Probability & Statistics', 4, 2, 'A+', 89, 100, 'Completed', false, false, 91.0, 30, 27),
((SELECT id FROM students WHERE registration_number='2022CSE001'), 'CS501', 'Software Engineering', 5, 4, 'A', 86, 100, 'Completed', false, false, 93.0, 50, 47),
((SELECT id FROM students WHERE registration_number='2022CSE001'), 'CS502', 'Artificial Intelligence', 5, 4, 'A+', 95, 100, 'Completed', false, false, 96.0, 48, 46),
((SELECT id FROM students WHERE registration_number='2022CSE001'), 'CS503', 'Compiler Design', 5, 3, 'B', 73, 100, 'Completed', false, false, 78.0, 45, 35),
((SELECT id FROM students WHERE registration_number='2022CSE001'), 'CS504', 'Web Technologies', 5, 3, 'A+', 92, 100, 'Completed', false, false, 94.0, 44, 41),
((SELECT id FROM students WHERE registration_number='2022CSE001'), 'CS505', 'Information Security', 5, 2, 'A', 84, 100, 'Completed', false, false, 90.0, 30, 27),
((SELECT id FROM students WHERE registration_number='2022CSE001'), 'CS601', 'Machine Learning', 6, 4, NULL, NULL, 100, 'In Progress', false, false, 88.0, 40, 35),
((SELECT id FROM students WHERE registration_number='2022CSE001'), 'CS602', 'Cloud Computing', 6, 4, NULL, NULL, 100, 'In Progress', false, false, 92.0, 38, 35),
((SELECT id FROM students WHERE registration_number='2022CSE001'), 'CS603', 'Design Patterns', 6, 3, NULL, NULL, 100, 'In Progress', false, false, 85.0, 36, 31),
((SELECT id FROM students WHERE registration_number='2022CSE001'), 'CS604', 'Mobile App Development', 6, 3, NULL, NULL, 100, 'In Progress', false, false, 90.0, 35, 32),
((SELECT id FROM students WHERE registration_number='2022CSE001'), 'CS605', 'Project Work I', 6, 2, NULL, NULL, 100, 'In Progress', false, false, 100.0, 10, 10),
((SELECT id FROM students WHERE registration_number='2022CSE001'), 'CS303', 'Discrete Mathematics', 6, 3, NULL, NULL, 100, 'Backlog', true, true, 70.0, 20, 14);

-- Rahul's semester results
INSERT INTO semester_results (student_id, semester, sgpa, cgpa, total_credits, earned_credits, year) VALUES
((SELECT id FROM students WHERE registration_number='2022CSE001'), 1, 8.50, 8.50, 16, 16, 2022),
((SELECT id FROM students WHERE registration_number='2022CSE001'), 2, 8.63, 8.56, 16, 16, 2023),
((SELECT id FROM students WHERE registration_number='2022CSE001'), 3, 8.75, 8.63, 16, 16, 2023),
((SELECT id FROM students WHERE registration_number='2022CSE001'), 4, 8.88, 8.69, 16, 16, 2024),
((SELECT id FROM students WHERE registration_number='2022CSE001'), 5, 8.44, 8.64, 16, 16, 2024);

-- Rahul's fees
INSERT INTO fees (student_id, semester, description, amount, paid_amount, due_date, paid_date, status, transaction_id) VALUES
((SELECT id FROM students WHERE registration_number='2022CSE001'), 1, 'Tuition Fee - Semester 1', 75000, 75000, '2022-08-01', '2022-07-28', 'Paid', 'TXN2022001'),
((SELECT id FROM students WHERE registration_number='2022CSE001'), 2, 'Tuition Fee - Semester 2', 75000, 75000, '2023-01-15', '2023-01-10', 'Paid', 'TXN2023001'),
((SELECT id FROM students WHERE registration_number='2022CSE001'), 3, 'Tuition Fee - Semester 3', 75000, 75000, '2023-08-01', '2023-07-25', 'Paid', 'TXN2023002'),
((SELECT id FROM students WHERE registration_number='2022CSE001'), 4, 'Tuition Fee - Semester 4', 75000, 75000, '2024-01-15', '2024-01-12', 'Paid', 'TXN2024001'),
((SELECT id FROM students WHERE registration_number='2022CSE001'), 5, 'Tuition Fee - Semester 5', 75000, 75000, '2024-08-01', '2024-07-30', 'Paid', 'TXN2024002'),
((SELECT id FROM students WHERE registration_number='2022CSE001'), 6, 'Tuition Fee - Semester 6', 75000, 50000, '2025-01-15', NULL, 'Partial', NULL),
((SELECT id FROM students WHERE registration_number='2022CSE001'), 6, 'Lab Fee - Semester 6', 15000, 0, '2025-02-01', NULL, 'Pending', NULL),
((SELECT id FROM students WHERE registration_number='2022CSE001'), 6, 'Examination Fee - Semester 6', 5000, 0, '2025-03-01', NULL, 'Pending', NULL);

-- Rahul's scholarship
INSERT INTO scholarships (student_id, name, amount, status, awarded_date, valid_until) VALUES
((SELECT id FROM students WHERE registration_number='2022CSE001'), 'Merit Scholarship', 25000, 'Active', '2024-08-15', '2025-07-31');

-- Rahul's notifications
INSERT INTO notifications (student_id, title, message, type, date) VALUES
((SELECT id FROM students WHERE registration_number='2022CSE001'), 'Mid-Semester Exam Schedule', 'Mid-semester examinations for Semester 6 will commence from April 10, 2025.', 'exam', '2025-03-20'),
((SELECT id FROM students WHERE registration_number='2022CSE001'), 'Assignment Deadline: ML Project', 'Machine Learning project report submission deadline is April 5, 2025.', 'assignment', '2025-03-18'),
((SELECT id FROM students WHERE registration_number='2022CSE001'), 'Fee Payment Reminder', 'Pending fee amount of Rs. 45,000 for Semester 6. Clear dues before April 1, 2025.', 'fee', '2025-03-15'),
((SELECT id FROM students WHERE registration_number='2022CSE001'), 'Low Attendance Warning: Design Patterns', 'Attendance in CS603 is 85%. Minimum required is 75%.', 'attendance', '2025-03-08');

-- Student 2: Priya Patel
INSERT INTO students (registration_number, name, email, department, program, semester, year_of_admission, current_cgpa, total_credits_earned, total_credits_required, course_completion_percentage, class_advisor, class_advisor_email, class_advisor_phone)
VALUES ('2023ECE015', 'Priya Patel', 'priya.patel@university.edu', 'Electronics & Communication', 'B.Tech ECE', 4, 2023, 7.82, 64, 160, 40.0, 'Prof. Rajesh Kumar', 'rajesh.kumar@university.edu', '+91-9876543220');

INSERT INTO parents (student_id, name, phone, email, relationship) VALUES
((SELECT id FROM students WHERE registration_number = '2023ECE015'), 'Vikram Patel', '9876543220', 'vikram.patel@gmail.com', 'Father');

-- Priya's subjects
INSERT INTO subjects (student_id, code, name, semester, credits, grade, marks, max_marks, status, is_backlog, is_repeated, attendance_percentage, total_classes, attended_classes) VALUES
((SELECT id FROM students WHERE registration_number='2023ECE015'), 'EC101', 'Circuit Theory', 1, 4, 'A', 82, 100, 'Completed', false, false, 88.0, 50, 44),
((SELECT id FROM students WHERE registration_number='2023ECE015'), 'MA101', 'Engineering Mathematics I', 1, 4, 'B+', 76, 100, 'Completed', false, false, 82.0, 48, 39),
((SELECT id FROM students WHERE registration_number='2023ECE015'), 'PH101', 'Engineering Physics', 1, 3, 'B', 70, 100, 'Completed', false, false, 78.0, 45, 35),
((SELECT id FROM students WHERE registration_number='2023ECE015'), 'CS101', 'Programming Fundamentals', 1, 3, 'A', 84, 100, 'Completed', false, false, 90.0, 44, 40),
((SELECT id FROM students WHERE registration_number='2023ECE015'), 'HS101', 'English Communication', 1, 2, 'A+', 90, 100, 'Completed', false, false, 94.0, 30, 28),
((SELECT id FROM students WHERE registration_number='2023ECE015'), 'EC201', 'Electronic Devices', 2, 4, 'B+', 78, 100, 'Completed', false, false, 85.0, 50, 42),
((SELECT id FROM students WHERE registration_number='2023ECE015'), 'MA201', 'Engineering Mathematics II', 2, 4, 'B', 71, 100, 'Completed', false, false, 80.0, 48, 38),
((SELECT id FROM students WHERE registration_number='2023ECE015'), 'EC202', 'Signals & Systems', 2, 3, 'C', 58, 100, 'Completed', false, false, 72.0, 45, 32),
((SELECT id FROM students WHERE registration_number='2023ECE015'), 'EC203', 'Network Analysis', 2, 3, 'B+', 77, 100, 'Completed', false, false, 84.0, 44, 37),
((SELECT id FROM students WHERE registration_number='2023ECE015'), 'HS201', 'Professional Ethics', 2, 2, 'A', 82, 100, 'Completed', false, false, 88.0, 30, 26),
((SELECT id FROM students WHERE registration_number='2023ECE015'), 'EC301', 'Analog Electronics', 3, 4, 'A', 83, 100, 'Completed', false, false, 90.0, 50, 45),
((SELECT id FROM students WHERE registration_number='2023ECE015'), 'EC302', 'Digital Electronics', 3, 4, 'A+', 91, 100, 'Completed', false, false, 95.0, 48, 46),
((SELECT id FROM students WHERE registration_number='2023ECE015'), 'EC303', 'Electromagnetic Theory', 3, 3, 'D', 45, 100, 'Failed', true, false, 65.0, 45, 29),
((SELECT id FROM students WHERE registration_number='2023ECE015'), 'EC304', 'Microprocessors', 3, 3, 'B+', 79, 100, 'Completed', false, false, 86.0, 44, 38),
((SELECT id FROM students WHERE registration_number='2023ECE015'), 'MA301', 'Numerical Methods', 3, 2, 'B', 72, 100, 'Completed', false, false, 80.0, 30, 24),
((SELECT id FROM students WHERE registration_number='2023ECE015'), 'EC401', 'Communication Systems', 4, 4, NULL, NULL, 100, 'In Progress', false, false, 82.0, 35, 29),
((SELECT id FROM students WHERE registration_number='2023ECE015'), 'EC402', 'VLSI Design', 4, 4, NULL, NULL, 100, 'In Progress', false, false, 78.0, 33, 26),
((SELECT id FROM students WHERE registration_number='2023ECE015'), 'EC403', 'Control Systems', 4, 3, NULL, NULL, 100, 'In Progress', false, false, 88.0, 30, 26),
((SELECT id FROM students WHERE registration_number='2023ECE015'), 'EC404', 'Antenna & Wave Propagation', 4, 3, NULL, NULL, 100, 'In Progress', false, false, 75.0, 32, 24),
((SELECT id FROM students WHERE registration_number='2023ECE015'), 'EC303', 'Electromagnetic Theory', 4, 3, NULL, NULL, 100, 'Backlog', true, true, 72.0, 20, 14);

-- Priya's semester results
INSERT INTO semester_results (student_id, semester, sgpa, cgpa, total_credits, earned_credits, year) VALUES
((SELECT id FROM students WHERE registration_number='2023ECE015'), 1, 8.00, 8.00, 16, 16, 2023),
((SELECT id FROM students WHERE registration_number='2023ECE015'), 2, 7.44, 7.72, 16, 16, 2024),
((SELECT id FROM students WHERE registration_number='2023ECE015'), 3, 7.63, 7.69, 16, 13, 2024);

-- Priya's fees
INSERT INTO fees (student_id, semester, description, amount, paid_amount, due_date, paid_date, status, transaction_id) VALUES
((SELECT id FROM students WHERE registration_number='2023ECE015'), 1, 'Tuition Fee - Semester 1', 80000, 80000, '2023-08-01', '2023-07-20', 'Paid', 'TXN2023ECE001'),
((SELECT id FROM students WHERE registration_number='2023ECE015'), 2, 'Tuition Fee - Semester 2', 80000, 80000, '2024-01-15', '2024-01-08', 'Paid', 'TXN2024ECE001'),
((SELECT id FROM students WHERE registration_number='2023ECE015'), 3, 'Tuition Fee - Semester 3', 80000, 80000, '2024-08-01', '2024-07-28', 'Paid', 'TXN2024ECE002'),
((SELECT id FROM students WHERE registration_number='2023ECE015'), 4, 'Tuition Fee - Semester 4', 80000, 0, '2025-01-15', NULL, 'Pending', NULL),
((SELECT id FROM students WHERE registration_number='2023ECE015'), 4, 'Lab Fee - Semester 4', 12000, 0, '2025-02-01', NULL, 'Pending', NULL);

-- Priya's notifications
INSERT INTO notifications (student_id, title, message, type, date) VALUES
((SELECT id FROM students WHERE registration_number='2023ECE015'), 'Backlog Exam Registration', 'Registration for backlog examination of EC303 is open until April 1, 2025.', 'exam', '2025-03-15'),
((SELECT id FROM students WHERE registration_number='2023ECE015'), 'Fee Payment Overdue', 'Tuition fee of Rs. 80,000 for Semester 4 is overdue.', 'fee', '2025-03-10');

-- Global notifications
INSERT INTO notifications (student_id, title, message, type, date) VALUES
(NULL, 'University Sports Day', 'Annual sports day celebrations on April 20, 2025. All regular classes suspended.', 'general', '2025-03-22'),
(NULL, 'Semester End Examination', 'End semester examinations scheduled from April 28 to May 15, 2025.', 'exam', '2025-03-18');

  END IF;
END $$;
