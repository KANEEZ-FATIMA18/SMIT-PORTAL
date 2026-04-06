-- ============================================
-- SMIT Connect Portal - FINAL Database Setup
-- Run this SQL in your Supabase SQL Editor
-- ============================================

-- 1. Create course_applications table (WITHOUT foreign key to auth.users)
CREATE TABLE IF NOT EXISTS course_applications (
  id BIGSERIAL PRIMARY KEY,
  student_id UUID,  -- Nullable, no foreign key constraint
  student_name TEXT NOT NULL,
  student_email TEXT NOT NULL,
  student_phone TEXT NOT NULL,
  student_cnic TEXT NOT NULL,
  father_name TEXT NOT NULL,
  course_id BIGINT REFERENCES courses(id) ON DELETE SET NULL,
  country TEXT DEFAULT 'Pakistan',
  city TEXT DEFAULT 'Karachi',
  campus TEXT DEFAULT 'Gulshan Campus',
  qualification TEXT DEFAULT 'Matric',
  computer_proficiency TEXT DEFAULT 'Beginner',
  date_of_birth DATE,
  status TEXT DEFAULT 'Pending',
  rollNumber TEXT,  -- Auto-generated when admin approves
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_course_applications_status ON course_applications(status);
CREATE INDEX IF NOT EXISTS idx_course_applications_student_cnic ON course_applications(student_cnic);
CREATE INDEX IF NOT EXISTS idx_course_applications_course_id ON course_applications(course_id);
CREATE INDEX IF NOT EXISTS idx_course_applications_created_at ON course_applications(created_at DESC);

-- 3. Enable Row Level Security
ALTER TABLE course_applications ENABLE ROW LEVEL SECURITY;

-- 4. Create RLS Policies for course_applications

-- Allow ANYONE (public) to submit course applications (no login required)
CREATE POLICY "Anyone can submit course applications"
  ON course_applications
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

-- Allow anyone to view applications (for transparency)
CREATE POLICY "Anyone can view applications"
  ON course_applications
  FOR SELECT
  TO anon, authenticated
  USING (true);

-- Allow admins to update applications (approve/reject)
CREATE POLICY "Admins can update applications"
  ON course_applications
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM auth.users
      WHERE auth.users.id = auth.uid()
      AND auth.users.raw_user_meta_data->>'role' = 'ADMIN'
    )
  );

-- Allow admins to delete applications
CREATE POLICY "Admins can delete applications"
  ON course_applications
  FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM auth.users
      WHERE auth.users.id = auth.uid()
      AND auth.users.raw_user_meta_data->>'role' = 'ADMIN'
    )
  );

-- 5. Update existing students table policies
ALTER TABLE students ENABLE ROW LEVEL SECURITY;

-- Allow admins to insert students (via Excel upload)
CREATE POLICY "Admins can insert students"
  ON students
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM auth.users
      WHERE auth.users.id = auth.uid()
      AND auth.users.raw_user_meta_data->>'role' = 'ADMIN'
    )
  );

-- Allow admins to update students
CREATE POLICY "Admins can update students"
  ON students
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM auth.users
      WHERE auth.users.id = auth.uid()
      AND auth.users.raw_user_meta_data->>'role' = 'ADMIN'
    )
  );

-- Allow anyone to read students (for signup validation)
CREATE POLICY "Anyone can view students"
  ON students
  FOR SELECT
  TO anon, authenticated
  USING (true);

-- 6. Update leaves table policies
ALTER TABLE leaves ENABLE ROW LEVEL SECURITY;

-- Students can insert their own leaves
CREATE POLICY "Students can insert own leaves"
  ON leaves
  FOR INSERT
  TO authenticated
  WITH CHECK (student_id = auth.uid());

-- Students can view their own leaves
CREATE POLICY "Students can view own leaves"
  ON leaves
  FOR SELECT
  TO authenticated
  USING (student_id = auth.uid());

-- Admins can view all leaves
CREATE POLICY "Admins can view all leaves"
  ON leaves
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM auth.users
      WHERE auth.users.id = auth.uid()
      AND auth.users.raw_user_meta_data->>'role' = 'ADMIN'
    )
  );

-- Admins can update leaves (approve/reject)
CREATE POLICY "Admins can update leaves"
  ON leaves
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM auth.users
      WHERE auth.users.id = auth.uid()
      AND auth.users.raw_user_meta_data->>'role' = 'ADMIN'
    )
  );

-- 7. Courses table policies
ALTER TABLE courses ENABLE ROW LEVEL SECURITY;

-- Anyone can view courses
CREATE POLICY "Anyone can view courses"
  ON courses
  FOR SELECT
  TO anon, authenticated
  USING (true);

-- Only admins can manage courses
CREATE POLICY "Admins can insert courses"
  ON courses
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM auth.users
      WHERE auth.users.id = auth.uid()
      AND auth.users.raw_user_meta_data->>'role' = 'ADMIN'
    )
  );

CREATE POLICY "Admins can update courses"
  ON courses
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM auth.users
      WHERE auth.users.id = auth.uid()
      AND auth.users.raw_user_meta_data->>'role' = 'ADMIN'
    )
  );

CREATE POLICY "Admins can delete courses"
  ON courses
  FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM auth.users
      WHERE auth.users.id = auth.uid()
      AND auth.users.raw_user_meta_data->>'role' = 'ADMIN'
    )
  );

-- ============================================
-- VERIFICATION QUERIES
-- ============================================

-- Check if tables exist
SELECT table_name FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name IN ('students', 'courses', 'leaves', 'course_applications');

-- Check course_applications structure
SELECT column_name, data_type, is_nullable 
FROM information_schema.columns 
WHERE table_name = 'course_applications' 
ORDER BY ordinal_position;

-- ============================================
-- SETUP COMPLETE!
-- ============================================
--
-- IMPORTANT NOTES:
-- 1. student_id in course_applications is NULLABLE (no foreign key to auth.users)
--    Reason: Students apply BEFORE creating account
-- 2. After admin approves, student is added to 'students' table
-- 3. Then student can signup/login with CNIC + Roll Number
-- 4. Phone and CNIC are TEXT type (to support dashes/formatting)
-- 5. Storage Bucket: 'Images' (already created)
--    - courses/ folder: Course banner images
--    - leaves/ folder: Leave request attachments
-- ============================================
--
-- STORAGE BUCKET SETUP:
-- Bucket Name: Images
-- 
-- Add these policies in Supabase Dashboard > Storage > Images > Policies:
--
-- 1. "Authenticated users can upload images"
--    Operation: INSERT
--    Target: authenticated
--    Definition: auth.uid() IS NOT NULL
--
-- 2. "Public can view images"
--    Operation: SELECT
--    Target: anon, authenticated
--    Definition: true
-- ============================================
