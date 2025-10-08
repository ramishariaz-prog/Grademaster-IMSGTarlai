-- Step 2: Classes
-- Run this second in Production database

INSERT INTO classes (id, name, grade, school_id, created_at)
VALUES 
  ('c5880818-ee42-4b37-9c02-a5a894838439', 'A', 'III', '26af7213-0628-44d8-9400-94ea493913d3', '2025-10-08 09:20:15.076635'),
  ('7d57d5ae-3eb4-4eca-9e64-2c57431231ff', 'B', 'VI', '26af7213-0628-44d8-9400-94ea493913d3', '2025-10-08 09:20:15.30932'),
  ('3cff01f1-ff06-4d68-a877-c19ad8798026', 'A', 'VIII', '26af7213-0628-44d8-9400-94ea493913d3', '2025-10-08 09:20:14.842689'),
  ('3761add7-ce6d-4b3d-8681-7b500976f780', NULL, 'XI', '26af7213-0628-44d8-9400-94ea493913d3', '2025-10-08 09:20:15.531658')
ON CONFLICT (id) DO NOTHING;
