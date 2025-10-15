-- ================================================
-- Step 2: Insert Classes (16 total)
-- Run this AFTER Step 1 (school and teachers)
-- ================================================

INSERT INTO classes (id, name, grade, school_id, created_at)
VALUES 
  ('58007969-c1d1-4379-afa5-ebcdc129ed94', 'A', '1', '829e991a-5c1f-4c48-9d81-2ad4bc8ed9f2', NOW()),
  ('bd70adf7-f0ca-4ac2-b3c7-4a878e2e353a', 'B', '1', '829e991a-5c1f-4c48-9d81-2ad4bc8ed9f2', NOW()),
  ('f880a2ad-8eb1-4a67-a8ff-4a375be70d51', 'A', '2', '829e991a-5c1f-4c48-9d81-2ad4bc8ed9f2', NOW()),
  ('16e30a63-2a5d-4bb0-8753-2ad179bc2c31', 'B', '2', '829e991a-5c1f-4c48-9d81-2ad4bc8ed9f2', NOW()),
  ('81730b49-e1ae-4457-828a-5031a2677661', 'C', '2', '829e991a-5c1f-4c48-9d81-2ad4bc8ed9f2', NOW()),
  ('3b56c2e2-1a18-4cb7-8bef-a160c8943023', 'A', '3', '829e991a-5c1f-4c48-9d81-2ad4bc8ed9f2', NOW()),
  ('42599bbc-ec7b-49f5-bfc6-11dcb070bd21', 'B', '3', '829e991a-5c1f-4c48-9d81-2ad4bc8ed9f2', NOW()),
  ('65d50ec1-fc21-4834-9da7-5faae9bf767f', 'C', '3', '829e991a-5c1f-4c48-9d81-2ad4bc8ed9f2', NOW()),
  ('99b5db74-00f0-4cb7-b0bf-833af6b8e027', 'A', '4', '829e991a-5c1f-4c48-9d81-2ad4bc8ed9f2', NOW()),
  ('7d1beafd-7bce-4f98-bcc5-bf05aca3e07c', 'B', '4', '829e991a-5c1f-4c48-9d81-2ad4bc8ed9f2', NOW()),
  ('823aeadb-2003-4eac-9125-001434639242', 'A', '5', '829e991a-5c1f-4c48-9d81-2ad4bc8ed9f2', NOW()),
  ('d2a103ab-57fa-401e-8d46-9568099b0338', 'B', '5', '829e991a-5c1f-4c48-9d81-2ad4bc8ed9f2', NOW()),
  ('7c00375d-94db-44be-8cbd-13a8ef1974cc', 'C', '5', '829e991a-5c1f-4c48-9d81-2ad4bc8ed9f2', NOW()),
  ('cf7b0412-c5c2-412e-80cf-27f19192699d', 'Section A', 'I', '829e991a-5c1f-4c48-9d81-2ad4bc8ed9f2', NOW()),
  ('5256a74f-fd6a-449b-a449-8183881d92d0', 'A', 'Prep', '829e991a-5c1f-4c48-9d81-2ad4bc8ed9f2', NOW()),
  ('8bbffc71-1332-4005-8f58-80e7c0caa339', 'B', 'Prep', '829e991a-5c1f-4c48-9d81-2ad4bc8ed9f2', NOW())
ON CONFLICT (id) DO NOTHING;

-- Verify: Should show 16 classes
-- SELECT grade, name as section FROM classes WHERE school_id = '829e991a-5c1f-4c48-9d81-2ad4bc8ed9f2' ORDER BY grade, name;
