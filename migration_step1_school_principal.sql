-- ================================================
-- Step 1: Insert School and Principal
-- RUN THIS FIRST
-- ================================================

-- Insert School
INSERT INTO schools (id, name, created_at)
VALUES ('829e991a-5c1f-4c48-9d81-2ad4bc8ed9f2', 'IMS(I-V) G-6/4', NOW())
ON CONFLICT (id) DO NOTHING;

-- Insert Principal (school-wide admin access)
INSERT INTO teachers (id, name, school_id, role, created_at)
VALUES 
  ('de8a9ce5-5959-48c8-9e69-cea1934fdaa4', 'Principal', '829e991a-5c1f-4c48-9d81-2ad4bc8ed9f2', 'principal', NOW())
ON CONFLICT (id) DO UPDATE 
SET role = EXCLUDED.role, school_id = EXCLUDED.school_id, name = EXCLUDED.name;

-- Verify
-- SELECT s.name as school, t.name as name, t.role 
-- FROM schools s
-- LEFT JOIN teachers t ON t.school_id = s.id
-- WHERE s.id = '829e991a-5c1f-4c48-9d81-2ad4bc8ed9f2';
