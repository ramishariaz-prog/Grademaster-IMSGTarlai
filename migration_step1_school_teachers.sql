-- ================================================
-- Step 1: Insert School and Teachers
-- RUN THIS FIRST
-- ================================================

-- Insert School
INSERT INTO schools (id, name, created_at)
VALUES ('829e991a-5c1f-4c48-9d81-2ad4bc8ed9f2', 'IMS(I-V) G-6/4', NOW())
ON CONFLICT (id) DO NOTHING;

-- Insert Teachers
INSERT INTO teachers (id, name, school_id, role, created_at)
VALUES 
  ('f77c5bb2-f9ad-4361-be8a-c0b100e1d1b1', 'Miss Uzma', '829e991a-5c1f-4c48-9d81-2ad4bc8ed9f2', 'teacher', NOW()),
  ('de8a9ce5-5959-48c8-9e69-cea1934fdaa4', 'Principal', '829e991a-5c1f-4c48-9d81-2ad4bc8ed9f2', 'principal', NOW())
ON CONFLICT (id) DO UPDATE 
SET role = EXCLUDED.role, school_id = EXCLUDED.school_id, name = EXCLUDED.name;

-- Verify
-- SELECT * FROM schools WHERE id = '829e991a-5c1f-4c48-9d81-2ad4bc8ed9f2';
-- SELECT * FROM teachers WHERE school_id = '829e991a-5c1f-4c48-9d81-2ad4bc8ed9f2';
