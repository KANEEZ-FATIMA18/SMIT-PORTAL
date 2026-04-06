-- ============================================
-- ADD ROLL NUMBER COLUMN TO course_applications
-- Run this in Supabase SQL Editor
-- ============================================

-- Add rollNumber column if it doesn't exist
ALTER TABLE course_applications 
ADD COLUMN IF NOT EXISTS rollNumber TEXT;

-- Add index for faster lookups
CREATE INDEX IF NOT EXISTS idx_course_applications_rollnumber 
ON course_applications(rollNumber);

-- ============================================
-- VERIFICATION
-- ============================================

-- Check if column exists
SELECT column_name, data_type, is_nullable 
FROM information_schema.columns 
WHERE table_name = 'course_applications' 
AND column_name = 'rollNumber';

-- ============================================
-- DONE!
-- ============================================
