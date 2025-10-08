-- Step 3: Students for Class XI (19 students)
-- Run this third in Production database

INSERT INTO students (id, name, roll_number, class_id, created_at) VALUES
  ('590fae64-fcf2-4a1f-aa7f-a39ffe48ee65', 'Nida Bano', 546, '3761add7-ce6d-4b3d-8681-7b500976f780', NOW()),
  ('77069a4a-fbef-4120-9d97-689f41094fd6', 'Eman Khan', 547, '3761add7-ce6d-4b3d-8681-7b500976f780', NOW()),
  ('8e972fa5-f474-4271-b116-c9b3a53a8cc9', 'Alina', 548, '3761add7-ce6d-4b3d-8681-7b500976f780', NOW()),
  ('ce1f2ea7-ec52-4d4d-985a-c826dcaf823e', 'Rehana Maqsood', 549, '3761add7-ce6d-4b3d-8681-7b500976f780', NOW()),
  ('fc8fcace-cf06-41f7-a781-1bec694a2b61', 'Kashmala', 550, '3761add7-ce6d-4b3d-8681-7b500976f780', NOW()),
  ('5e74d1d1-37c0-4db5-a66d-607c2588029f', 'Um-e-Rubab Malik', 551, '3761add7-ce6d-4b3d-8681-7b500976f780', NOW()),
  ('1d937aa5-feca-4728-a3d1-2b404ca39c3c', 'Fiza Naz', 552, '3761add7-ce6d-4b3d-8681-7b500976f780', NOW()),
  ('0bb06500-ee5d-4116-987c-d157b16c154b', 'Ghanwa Mudassar', 553, '3761add7-ce6d-4b3d-8681-7b500976f780', NOW()),
  ('1f031d2d-d813-40e4-b21a-b8ec2d26ff45', 'Eman Fatima', 554, '3761add7-ce6d-4b3d-8681-7b500976f780', NOW()),
  ('60cca7c7-be33-4360-9493-4780e66cb578', 'Munaza Bibi', 555, '3761add7-ce6d-4b3d-8681-7b500976f780', NOW()),
  ('26724af5-8240-4e2f-a930-5bd2bf3de125', 'Sonia Bibi', 556, '3761add7-ce6d-4b3d-8681-7b500976f780', NOW()),
  ('23022f10-99e1-4eba-bc6e-fcb380f89fc3', 'Haleema Bibi', 557, '3761add7-ce6d-4b3d-8681-7b500976f780', NOW()),
  ('4146bc59-f085-4d61-b183-05d5b70c4476', 'Laraib Ijaz', 558, '3761add7-ce6d-4b3d-8681-7b500976f780', NOW()),
  ('b3f85a18-7618-4223-92bf-7e7b5a489c17', 'Laiba Wazakat', 559, '3761add7-ce6d-4b3d-8681-7b500976f780', NOW()),
  ('7d236f97-1d5f-4046-b856-75e65f686791', 'Kaneez Ayesha', 560, '3761add7-ce6d-4b3d-8681-7b500976f780', NOW()),
  ('5e465061-900f-4610-9c51-d13a680cca53', 'Alishba Ghafoor', 561, '3761add7-ce6d-4b3d-8681-7b500976f780', NOW()),
  ('780b77a6-e580-4d1c-8bb9-45e7f48be209', 'Sawera Imtiaz', 562, '3761add7-ce6d-4b3d-8681-7b500976f780', NOW()),
  ('97a8cffe-c4b1-4a27-b13f-18b3b8bc6125', 'Zainab Hayat', 563, '3761add7-ce6d-4b3d-8681-7b500976f780', NOW()),
  ('892fa19b-2739-4700-b28a-96b95ec42769', 'Aishba Bibi', 565, '3761add7-ce6d-4b3d-8681-7b500976f780', NOW())
ON CONFLICT (id) DO NOTHING;
