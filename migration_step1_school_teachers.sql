-- Step 1: School and Teachers
-- Run this first in Production database

INSERT INTO schools (id, name, created_at)
VALUES ('26af7213-0628-44d8-9400-94ea493913d3', 'IMCG (Golra)', NOW())
ON CONFLICT (id) DO NOTHING;

INSERT INTO teachers (id, name, school_id, role, created_at)
VALUES 
  ('a6318aec-a02a-49e7-b6b5-7b6a728b0472', 'Miss. Shazia Faisal', '26af7213-0628-44d8-9400-94ea493913d3', 'teacher', NOW()),
  ('4bf7e418-f339-4352-b921-0a9d5b037a18', 'Principal', '26af7213-0628-44d8-9400-94ea493913d3', 'principal', NOW())
ON CONFLICT (id) DO UPDATE 
SET role = EXCLUDED.role, school_id = EXCLUDED.school_id, name = EXCLUDED.name;
