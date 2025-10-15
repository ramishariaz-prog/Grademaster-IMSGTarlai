-- ================================================
-- Production Database Migration Script
-- Complete Data Migration for Both Schools
-- Run this in PRODUCTION database via Database pane
-- Safe to run multiple times (idempotent)
-- ================================================

-- ================================================
-- SCHOOL 1: IMS(I-V) G-6/4
-- ================================================

-- Step 1: Insert School (if not exists)
INSERT INTO schools (id, name, created_at)
VALUES ('829e991a-5c1f-4c48-9d81-2ad4bc8ed9f2', 'IMS(I-V) G-6/4', NOW())
ON CONFLICT (id) DO NOTHING;

-- Step 2: Insert Teachers
INSERT INTO teachers (id, name, school_id, role, created_at)
VALUES 
  ('f77c5bb2-f9ad-4361-be8a-c0b100e1d1b1', 'Miss Uzma', '829e991a-5c1f-4c48-9d81-2ad4bc8ed9f2', 'teacher', NOW()),
  ('de8a9ce5-5959-48c8-9e69-cea1934fdaa4', 'Principal', '829e991a-5c1f-4c48-9d81-2ad4bc8ed9f2', 'principal', NOW())
ON CONFLICT (id) DO UPDATE 
SET role = EXCLUDED.role, school_id = EXCLUDED.school_id, name = EXCLUDED.name;

-- Step 3: Insert Class (Grade I Section A)
INSERT INTO classes (id, name, grade, school_id, created_at)
VALUES 
  ('cf7b0412-c5c2-412e-80cf-27f19192699d', 'A', 'I', '829e991a-5c1f-4c48-9d81-2ad4bc8ed9f2', NOW())
ON CONFLICT (id) DO NOTHING;

-- Step 4: Insert Students for IMS(I-V) G-6/4 - Grade I (33 students)
INSERT INTO students (id, admission_register_no, name, date_of_admission, father_name, date_of_birth, telephone_number, class_id, created_at) VALUES
  ('a1000001-0000-0000-0000-000000000001', '6955', 'Arfa', '23 April 2024', 'Hafiz Muhammad Umar', '26 September 2018', '923003842986', 'cf7b0412-c5c2-412e-80cf-27f19192699d', NOW()),
  ('a1000001-0000-0000-0000-000000000002', '6953', 'M.Rohan Kashif', '23 April 2024', 'Kashif Saeed', '16 January 2019', '923250303316', 'cf7b0412-c5c2-412e-80cf-27f19192699d', NOW()),
  ('a1000001-0000-0000-0000-000000000003', '6950', 'Abiha Kashif', '23 April 2024', 'Kashif Saeed', '16 January 2020', '923250303316', 'cf7b0412-c5c2-412e-80cf-27f19192699d', NOW()),
  ('a1000001-0000-0000-0000-000000000004', '7003', 'Fabiha Naveed', '17 May 2024', 'Naveed Akhtar', '09 July 2019', '0348522406 / 03015437080', 'cf7b0412-c5c2-412e-80cf-27f19192699d', NOW()),
  ('a1000001-0000-0000-0000-000000000005', '6973', 'Muhammad Raza', '23 April 2024', 'Irfan Ali', '27 July 2019', '3045592161', 'cf7b0412-c5c2-412e-80cf-27f19192699d', NOW()),
  ('a1000001-0000-0000-0000-000000000006', '6969', 'Ahtesham Basit', '23 April 2024', 'Muhmmad Basit', '16 January 2019', '3015141137', 'cf7b0412-c5c2-412e-80cf-27f19192699d', NOW()),
  ('a1000001-0000-0000-0000-000000000007', '6966', 'Safa Rehman', '23 April 2024', 'Shams-ur-Rehman', '02 June 2019', '3336668889', 'cf7b0412-c5c2-412e-80cf-27f19192699d', NOW()),
  ('a1000001-0000-0000-0000-000000000008', '6965', 'Ahmed', '23 April 2024', 'Khurram Shezad', '04 March 2019', '3315679357', 'cf7b0412-c5c2-412e-80cf-27f19192699d', NOW()),
  ('a1000001-0000-0000-0000-000000000009', '6783', 'Muhammad Arshman', '18 May 2023', 'M.Naisar', '12 January 2019', '03105048747 / 03110495004', 'cf7b0412-c5c2-412e-80cf-27f19192699d', NOW()),
  ('a1000001-0000-0000-0000-000000000010', '6958', 'Muhammad Shahmeer', '23 April 2024', 'Safeer Ahmed', '10 April 2019', '3135278029', 'cf7b0412-c5c2-412e-80cf-27f19192699d', NOW()),
  ('a1000001-0000-0000-0000-000000000011', '6982', 'Lubaba Mahboob', '29 April 2024', 'Mahboob Zada', '15 December 2019', '0315375116 / 03462935025', 'cf7b0412-c5c2-412e-80cf-27f19192699d', NOW()),
  ('a1000001-0000-0000-0000-000000000012', '6963', 'Bushra Jan', '26 April 2024', 'Muhammad Jan', '18 December 2019', '03445191132 / 03111511134', 'cf7b0412-c5c2-412e-80cf-27f19192699d', NOW()),
  ('a1000001-0000-0000-0000-000000000013', '6957', 'Sadia Tahir', '23 April 2024', 'Tahir Mehmood', '09 December 2018', '3124031287', 'cf7b0412-c5c2-412e-80cf-27f19192699d', NOW()),
  ('a1000001-0000-0000-0000-000000000014', '6949', 'Safa Sheikh', '03 May 2024', 'M.Shuaib Sheikh', '29 April 2019', '0340891135 / 03467798509', 'cf7b0412-c5c2-412e-80cf-27f19192699d', NOW()),
  ('a1000001-0000-0000-0000-000000000015', '6951', 'Alizy Shahbaz', '03 May 2024', 'Shabaz Masih', '08 January 2020', '0317501918 / 03085770337', 'cf7b0412-c5c2-412e-80cf-27f19192699d', NOW()),
  ('a1000001-0000-0000-0000-000000000016', '6948', 'Safa Noor', '26 April 2024', 'Zahid Mehmood', '20 April 2019', '303533319', 'cf7b0412-c5c2-412e-80cf-27f19192699d', NOW()),
  ('a1000001-0000-0000-0000-000000000017', '6995', 'Muhammad Anas', '07 May 2024', 'Abdul Hameed Farooqi', '07 December 2018', '31158305', 'cf7b0412-c5c2-412e-80cf-27f19192699d', NOW()),
  ('a1000001-0000-0000-0000-000000000018', '7002', 'Muhammad Hanzala', '17 May 2024', 'Ahtishamul Haq', '28 November 2018', '032476018 / 0312509409', 'cf7b0412-c5c2-412e-80cf-27f19192699d', NOW()),
  ('a1000001-0000-0000-0000-000000000019', '7012', 'Haya Fatima', '07 June 2024', 'Syes Asif Hussain Kazmi', '22 July 2018', '313506190', 'cf7b0412-c5c2-412e-80cf-27f19192699d', NOW()),
  ('a1000001-0000-0000-0000-000000000020', '7020', 'Muhammad Mubashir', '12 August 2024', 'Arbab Hussain', '02 January 2020', '032476018 / 0312509409', 'cf7b0412-c5c2-412e-80cf-27f19192699d', NOW()),
  ('a1000001-0000-0000-0000-000000000021', '7017', 'Maimoona Bibi', '13 August 2024', 'Obaid Ullah Khan', '03 December 2019', 'N/A', 'cf7b0412-c5c2-412e-80cf-27f19192699d', NOW()),
  ('a1000001-0000-0000-0000-000000000022', '7018', 'Hussain Ali', '13 August 2024', 'M.Tariq', '05 December 2020', 'N/A', 'cf7b0412-c5c2-412e-80cf-27f19192699d', NOW()),
  ('a1000001-0000-0000-0000-000000000023', '7016', 'Sahil Khan', '13 August 2024', 'Hazrat Ali Bacha', '09 October 2020', 'N/A', 'cf7b0412-c5c2-412e-80cf-27f19192699d', NOW()),
  ('a1000001-0000-0000-0000-000000000024', '7019', 'Muhammad Arbab Khan', '15 August 2024', 'Abdul Wahab Khan', '31 October 2019', 'N/A', 'cf7b0412-c5c2-412e-80cf-27f19192699d', NOW()),
  ('a1000001-0000-0000-0000-000000000025', '7008', 'Aqsa Naeem', '27 May 2024', 'M.Najam', '01 June 2017', 'N/A', 'cf7b0412-c5c2-412e-80cf-27f19192699d', NOW()),
  ('a1000001-0000-0000-0000-000000000026', '7029', 'Kashf Noor', '23 September 2024', 'Ishtiaq Ahmed', '21 August 2018', 'N/A', 'cf7b0412-c5c2-412e-80cf-27f19192699d', NOW()),
  ('a1000001-0000-0000-0000-000000000027', '6999', 'Muhammad Rayyan', 'N/A', 'Tehseenullah', '12 December 2019', 'N/A', 'cf7b0412-c5c2-412e-80cf-27f19192699d', NOW()),
  ('a1000001-0000-0000-0000-000000000028', '7134', 'Sardar M.Mustafa Khan', '22 April 2025', 'Sardar M.Ghaffar', '14 February 2020', 'N/A', 'cf7b0412-c5c2-412e-80cf-27f19192699d', NOW()),
  ('a1000001-0000-0000-0000-000000000029', '7138', 'Muhammad Shafay', '30 April 2025', 'Arslan Hamid', '18 January 2019', 'N/A', 'cf7b0412-c5c2-412e-80cf-27f19192699d', NOW()),
  ('a1000001-0000-0000-0000-000000000030', '7148', 'Saim Ali', '06 May 2025', 'Muhammad Ismail', '01 January 2020', 'N/A', 'cf7b0412-c5c2-412e-80cf-27f19192699d', NOW()),
  ('a1000001-0000-0000-0000-000000000031', '7142', 'Raja Muhammad Subhan', '06 May 2025', 'Raja Amir Khan', '14 August 2017', 'N/A', 'cf7b0412-c5c2-412e-80cf-27f19192699d', NOW()),
  ('a1000001-0000-0000-0000-000000000032', '7162', 'Syed Burhan Naqvi', '11 August 2025', 'Syed Farhan Hussain Shah', '02 August 2019', 'N/A', 'cf7b0412-c5c2-412e-80cf-27f19192699d', NOW()),
  ('a1000001-0000-0000-0000-000000000033', '7168', 'Muhammad Azan', '08 September 2025', 'Muhammad Imran', '13 June 2019', 'N/A', 'cf7b0412-c5c2-412e-80cf-27f19192699d', NOW())
ON CONFLICT (id) DO NOTHING;

-- ================================================
-- SCHOOL 2: IMCG (Golra) 
-- ================================================

-- Step 5: Insert Second School (if not exists)
INSERT INTO schools (id, name, created_at)
VALUES ('26af7213-0628-44d8-9400-94ea493913d3', 'IMCG (Golra)', NOW())
ON CONFLICT (id) DO NOTHING;

-- Step 6: Insert Teachers for IMCG (Golra)
INSERT INTO teachers (id, name, school_id, role, created_at)
VALUES 
  ('a6318aec-a02a-49e7-b6b5-7b6a728b0472', 'Miss. Shazia Faisal', '26af7213-0628-44d8-9400-94ea493913d3', 'teacher', NOW()),
  ('4bf7e418-f339-4352-b921-0a9d5b037a18', 'Principal', '26af7213-0628-44d8-9400-94ea493913d3', 'principal', NOW())
ON CONFLICT (id) DO UPDATE 
SET role = EXCLUDED.role, school_id = EXCLUDED.school_id, name = EXCLUDED.name;

-- Step 7: Insert Classes for IMCG (Golra)
INSERT INTO classes (id, name, grade, school_id, created_at)
VALUES 
  ('c5880818-ee42-4b37-9c02-a5a894838439', 'A', 'III', '26af7213-0628-44d8-9400-94ea493913d3', NOW()),
  ('7d57d5ae-3eb4-4eca-9e64-2c57431231ff', 'B', 'VI', '26af7213-0628-44d8-9400-94ea493913d3', NOW()),
  ('3cff01f1-ff06-4d68-a877-c19ad8798026', 'A', 'VIII', '26af7213-0628-44d8-9400-94ea493913d3', NOW()),
  ('3761add7-ce6d-4b3d-8681-7b500976f780', 'A', 'XI', '26af7213-0628-44d8-9400-94ea493913d3', NOW())
ON CONFLICT (id) DO NOTHING;

-- ================================================
-- IMPORTANT: Add Student Data for IMCG (Golra)
-- ================================================
-- 
-- The old migration files use an outdated schema (roll_number only).
-- You need to add the complete student data here with all required fields:
-- - admission_register_no (use the old roll_number as the register number)
-- - name 
-- - date_of_admission
-- - father_name
-- - date_of_birth
-- - telephone_number
-- - class_id
--
-- Example format for each student:
-- INSERT INTO students (id, admission_register_no, name, date_of_admission, father_name, date_of_birth, telephone_number, class_id, created_at) VALUES
--   ('student-uuid-here', 'reg-number', 'Student Name', 'DD Month YYYY', 'Father Name', 'DD Month YYYY', 'phone-number', 'class-uuid', NOW())
-- ON CONFLICT (id) DO NOTHING;
--
-- Classes available:
-- - Grade III Section A: 'c5880818-ee42-4b37-9c02-a5a894838439'
-- - Grade VI Section B: '7d57d5ae-3eb4-4eca-9e64-2c57431231ff'
-- - Grade VIII Section A: '3cff01f1-ff06-4d68-a877-c19ad8798026'
-- - Grade XI Section A: '3761add7-ce6d-4b3d-8681-7b500976f780'
--
-- TODO: Add student INSERT statements here for IMCG (Golra) school
-- 

-- ================================================
-- Verification Queries (run after migration)
-- ================================================

-- Confirm both schools and their teachers:
-- SELECT s.name as school, t.name as teacher, t.role 
-- FROM teachers t 
-- JOIN schools s ON t.school_id = s.id 
-- ORDER BY s.name, t.name;

-- Confirm all classes and student counts:
-- SELECT s.name as school, c.grade, c.name as section, COUNT(st.id) as student_count 
-- FROM classes c 
-- LEFT JOIN students st ON st.class_id = c.id 
-- JOIN schools s ON c.school_id = s.id
-- GROUP BY s.id, s.name, c.id, c.grade, c.name 
-- ORDER BY s.name, c.grade, c.name;

-- Expected results:
-- School 1: IMS(I-V) G-6/4
--   - Teachers: Miss Uzma (teacher), Principal (principal)
--   - Grade I Section A: 33 students
--
-- School 2: IMCG (Golra)
--   - Teachers: Miss. Shazia Faisal (teacher), Principal (principal)
--   - Grade III Section A: [student count]
--   - Grade VI Section B: [student count]
--   - Grade VIII Section A: [student count]
--   - Grade XI Section A: [student count]

-- ================================================
-- MIGRATION STATUS: PARTIALLY COMPLETE
-- ================================================
-- School 1 (IMS) is fully migrated.
-- School 2 (IMCG) needs student data to be added.
-- This migration is IDEMPOTENT (safe to run multiple times).
-- ================================================
