-- ================================================
-- Step 1: Add Grade 3B and 3C Classes to Production
-- ================================================

INSERT INTO classes (id, name, grade, school_id, created_at)
VALUES
  ('42599bbc-ec7b-49f5-bfc6-11dcb070bd21', 'B', '3', '829e991a-5c1f-4c48-9d81-2ad4bc8ed9f2', CURRENT_TIMESTAMP),
  ('65d50ec1-fc21-4834-9da7-5faae9bf767f', 'C', '3', '829e991a-5c1f-4c48-9d81-2ad4bc8ed9f2', CURRENT_TIMESTAMP);
