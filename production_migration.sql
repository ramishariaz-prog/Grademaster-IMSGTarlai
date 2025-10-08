-- ================================================
-- Production Database Migration Script
-- IMCG (Golra) School - Complete Data Migration
-- Run this in PRODUCTION database via Database pane
-- ================================================

-- Step 1: Insert School (if not exists)
INSERT INTO schools (id, name, created_at)
VALUES ('26af7213-0628-44d8-9400-94ea493913d3', 'IMCG (Golra)', NOW())
ON CONFLICT (id) DO NOTHING;

-- Step 2: Insert Teachers with correct roles
INSERT INTO teachers (id, name, school_id, role, created_at)
VALUES 
  ('a6318aec-a02a-49e7-b6b5-7b6a728b0472', 'Miss. Shazia Faisal', '26af7213-0628-44d8-9400-94ea493913d3', 'teacher', NOW()),
  ('4bf7e418-f339-4352-b921-0a9d5b037a18', 'Principal', '26af7213-0628-44d8-9400-94ea493913d3', 'principal', NOW())
ON CONFLICT (id) DO UPDATE 
SET role = EXCLUDED.role, school_id = EXCLUDED.school_id, name = EXCLUDED.name;

-- Step 3: Insert Classes (4 classes)
INSERT INTO classes (id, name, grade, school_id, created_at)
VALUES 
  ('c5880818-ee42-4b37-9c02-a5a894838439', 'A', 'III', '26af7213-0628-44d8-9400-94ea493913d3', '2025-10-08 09:20:15.076635'),
  ('7d57d5ae-3eb4-4eca-9e64-2c57431231ff', 'B', 'VI', '26af7213-0628-44d8-9400-94ea493913d3', '2025-10-08 09:20:15.30932'),
  ('3cff01f1-ff06-4d68-a877-c19ad8798026', 'A', 'VIII', '26af7213-0628-44d8-9400-94ea493913d3', '2025-10-08 09:20:14.842689'),
  ('3761add7-ce6d-4b3d-8681-7b500976f780', NULL, 'XI', '26af7213-0628-44d8-9400-94ea493913d3', '2025-10-08 09:20:15.531658')
ON CONFLICT (id) DO NOTHING;

-- Step 4: Insert Students (168 students total)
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
  ('892fa19b-2739-4700-b28a-96b95ec42769', 'Aishba Bibi', 565, '3761add7-ce6d-4b3d-8681-7b500976f780', NOW()),
  ('029f3fb1-cfe4-4fc2-8937-147e099c3245', 'Mariam Bibi', 125, '3cff01f1-ff06-4d68-a877-c19ad8798026', NOW()),
  ('4b463db5-f4d7-4223-8525-5ecfddbd6390', 'Muniba Naz', 126, '3cff01f1-ff06-4d68-a877-c19ad8798026', NOW()),
  ('7392525a-0733-4731-90df-e66c93620c5a', 'Mehar Fatima', 127, '3cff01f1-ff06-4d68-a877-c19ad8798026', NOW()),
  ('c15f7eb8-9146-4aa5-aa10-98c0f2dd220d', 'Shagfata', 131, '3cff01f1-ff06-4d68-a877-c19ad8798026', NOW()),
  ('8e9e642c-18c3-4604-837e-0ce5eed9377e', 'Sana Shehzadi', 133, '3cff01f1-ff06-4d68-a877-c19ad8798026', NOW()),
  ('ae138810-3537-4096-b9d9-539a24adadc2', 'Fiza Awais', 135, '3cff01f1-ff06-4d68-a877-c19ad8798026', NOW()),
  ('d0914acf-1b49-4d65-8e92-23383b713658', 'Um-E-Ammara', 162, '3cff01f1-ff06-4d68-a877-c19ad8798026', NOW()),
  ('d334824d-ce29-46c7-ab40-9ad3358cbfc7', 'Madiha Naz', 172, '3cff01f1-ff06-4d68-a877-c19ad8798026', NOW()),
  ('37f5cde6-8d6a-4ffd-991a-bea8d5effef8', 'Fiza Noor', 227, '3cff01f1-ff06-4d68-a877-c19ad8798026', NOW()),
  ('30036975-f1c6-4eee-b592-9ec8e6c8b0d4', 'Abeeha Sahir', 228, '3cff01f1-ff06-4d68-a877-c19ad8798026', NOW()),
  ('13eb02c9-458d-4eea-a1c5-b41aee437a2b', 'Nabeela', 258, '3cff01f1-ff06-4d68-a877-c19ad8798026', NOW()),
  ('4c031a0d-184e-4347-9c70-99548f7bce81', 'Sohana', 265, '3cff01f1-ff06-4d68-a877-c19ad8798026', NOW()),
  ('6aad6e85-f793-4289-8406-daa7471a7e27', 'Mariam Amjad', 266, '3cff01f1-ff06-4d68-a877-c19ad8798026', NOW()),
  ('281937d6-12b9-4d96-b93e-3da84a658091', 'Malaika Bibi', 274, '3cff01f1-ff06-4d68-a877-c19ad8798026', NOW()),
  ('19da60d0-0b3c-4128-b180-0c700e6d3944', 'Abeeha Amreen', 2897, '3cff01f1-ff06-4d68-a877-c19ad8798026', NOW()),
  ('ae9e65c8-66f2-494e-b3c4-565e9525e177', 'Sehrish Bibi', 343, '3cff01f1-ff06-4d68-a877-c19ad8798026', NOW()),
  ('3330bf61-7463-42c5-969e-0881037ee100', 'Saman', 345, '3cff01f1-ff06-4d68-a877-c19ad8798026', NOW()),
  ('5e083f77-d26b-4032-84ad-bf447d3dc6ca', 'Aysha Arooj', 346, '3cff01f1-ff06-4d68-a877-c19ad8798026', NOW()),
  ('b5b9664c-725c-4846-ac2f-6075604f98a2', 'Tahira Rasool', 357, '3cff01f1-ff06-4d68-a877-c19ad8798026', NOW()),
  ('c636b9fc-c738-4e3d-afe4-41a543c757f8', 'Nimra Ashraf', 358, '3cff01f1-ff06-4d68-a877-c19ad8798026', NOW()),
  ('b1b02d2b-3082-4c60-b43a-2480b6975494', 'Nayyab Fayyaz', 369, '3cff01f1-ff06-4d68-a877-c19ad8798026', NOW()),
  ('061f4d67-eea9-457b-a0de-3b1d225b8960', 'Komal Fayyaz', 371, '3cff01f1-ff06-4d68-a877-c19ad8798026', NOW()),
  ('a935d58c-f139-46c2-87fe-8d26df2c5405', 'Shanza', 391, '3cff01f1-ff06-4d68-a877-c19ad8798026', NOW()),
  ('f389c4ba-108d-4601-8684-deaa87da0470', 'Haleema Noor', 6707, '3cff01f1-ff06-4d68-a877-c19ad8798026', NOW()),
  ('077dad4c-399b-44ab-a535-131586c19721', 'Malaika Salman', 6711, '3cff01f1-ff06-4d68-a877-c19ad8798026', NOW()),
  ('390bd1f7-57f0-4b5c-b56c-bade12b84f3e', 'Mehwish', 6723, '3cff01f1-ff06-4d68-a877-c19ad8798026', NOW()),
  ('1a8ac639-0da6-4047-bdcd-d7b2732d608c', 'Maida', 6782, '3cff01f1-ff06-4d68-a877-c19ad8798026', NOW()),
  ('a89ecf21-b4e8-4b14-bf7d-0bf751222d67', 'Madiha Sadique', 6877, '3cff01f1-ff06-4d68-a877-c19ad8798026', NOW()),
  ('4585b284-f2f6-46cb-ae7a-4ce7cb4cc7fa', 'Memoona', 6881, '3cff01f1-ff06-4d68-a877-c19ad8798026', NOW()),
  ('8180b497-64d9-4d5d-af6e-284f5defb44d', 'Mariam', 6882, '3cff01f1-ff06-4d68-a877-c19ad8798026', NOW()),
  ('f39540ec-491c-4937-bf32-ef5127fc5a2d', 'Bisma', 6888, '3cff01f1-ff06-4d68-a877-c19ad8798026', NOW()),
  ('b4c0512c-37a3-40e2-964e-51dc4e810170', 'Laiba Maratib', 6894, '3cff01f1-ff06-4d68-a877-c19ad8798026', NOW()),
  ('24f54966-3a77-4233-9dd6-d0675c2629ea', 'Hooria', 6925, '3cff01f1-ff06-4d68-a877-c19ad8798026', NOW()),
  ('36492748-f0fa-4da0-9022-64504008645f', 'Irum Tariq', 6966, '3cff01f1-ff06-4d68-a877-c19ad8798026', NOW()),
  ('b51f5cc0-deb6-43ae-b86b-d5436eb9f9af', 'Shanza Naveed', 7073, '3cff01f1-ff06-4d68-a877-c19ad8798026', NOW()),
  ('c778bb2b-8b0b-461f-bc4b-c30baca1c628', 'Fiza Bibi', 7116, '3cff01f1-ff06-4d68-a877-c19ad8798026', NOW()),
  ('585f4d99-4f55-47d9-bf90-531e4fea9b3b', 'Fozia Bibi', '7116-2', '3cff01f1-ff06-4d68-a877-c19ad8798026', NOW()),
  ('e6a98717-5a3c-4090-a80a-0c4cca4a2c5a', 'Nayyah Khan', 7118, '3cff01f1-ff06-4d68-a877-c19ad8798026', NOW()),
  ('112e4734-0d5b-4c58-9ca7-d1cccbf689bf', 'Tayyaba Irfan', 7281, '3cff01f1-ff06-4d68-a877-c19ad8798026', NOW()),
  ('37d808a6-00eb-4ed1-8690-fe978922c509', 'Mariam Wajid', 7308, '3cff01f1-ff06-4d68-a877-c19ad8798026', NOW()),
  ('8ec2c214-8cab-493e-84a5-76a843790ffb', 'Iqra', 7370, '3cff01f1-ff06-4d68-a877-c19ad8798026', NOW()),
  ('ab4c79ae-c1ac-4c64-af98-7324c5bd9dff', 'Hajra Batool', 7409, '3cff01f1-ff06-4d68-a877-c19ad8798026', NOW()),
  ('12e9e7b0-507e-4b0b-aff2-5f5b597c8e33', 'Aysha Bibi', 7458, '3cff01f1-ff06-4d68-a877-c19ad8798026', NOW()),
  ('0ff0c924-678d-4e97-a369-bb3b4c4f03bc', 'Smawia Faisal', 7466, '3cff01f1-ff06-4d68-a877-c19ad8798026', NOW()),
  ('fe670ae6-95a9-4910-81fe-2fbc7c9b669a', 'Eshal', 7494, '3cff01f1-ff06-4d68-a877-c19ad8798026', NOW()),
  ('ba6e7514-b93d-49d4-8ecf-9b850c17358d', 'Arosha Waqas', 7584, '3cff01f1-ff06-4d68-a877-c19ad8798026', NOW()),
  ('8bb2782f-6923-40e6-98a1-50a9e9dc98cf', 'Noorr Fatima', 7658, '3cff01f1-ff06-4d68-a877-c19ad8798026', NOW()),
  ('2233f68b-6096-418d-a130-c5f7952a54ba', 'Minahil Naseer', 7771, '3cff01f1-ff06-4d68-a877-c19ad8798026', NOW()),
  ('4aff0077-7c36-40a5-8e5b-eedbe90c4b54', 'Noor-ul-Eman', 7774, '3cff01f1-ff06-4d68-a877-c19ad8798026', NOW()),
  ('29250301-4b1e-4faf-b302-0f4211721921', 'Sapna', 7820, '3cff01f1-ff06-4d68-a877-c19ad8798026', NOW()),
  ('adf52992-b8f0-4616-beed-185e83f3942e', 'Arosha Arif', 7978, '3cff01f1-ff06-4d68-a877-c19ad8798026', NOW()),
  ('f5212206-02c5-460d-a5eb-59aa473453ec', 'Zunaira Ashraf', 7979, '3cff01f1-ff06-4d68-a877-c19ad8798026', NOW()),
  ('fa2dc522-f01b-4322-8f50-0ddc2acc24e6', 'Faiza Islam', 7993, '3cff01f1-ff06-4d68-a877-c19ad8798026', NOW()),
  ('50cc76dc-573a-4779-b7e6-faee48a9dee1', 'Eman Yasir', 221, '7d57d5ae-3eb4-4eca-9e64-2c57431231ff', NOW()),
  ('295f5ccc-291a-4ecc-b5a8-26c502dd49ea', 'Mahnoor Nazir', 6557, '7d57d5ae-3eb4-4eca-9e64-2c57431231ff', NOW()),
  ('710ddf29-52f4-4140-acdc-2b30f7518ff2', 'Maham Basharat', 6983, '7d57d5ae-3eb4-4eca-9e64-2c57431231ff', NOW()),
  ('0418c08b-b579-4773-8a06-37664483b993', 'Shiza Eman', 7149, '7d57d5ae-3eb4-4eca-9e64-2c57431231ff', NOW()),
  ('52e1cf62-f8d1-46f8-a21f-7a4c5bd066a8', 'Ayesha Muzzafar', 7154, '7d57d5ae-3eb4-4eca-9e64-2c57431231ff', NOW()),
  ('b35ea90b-3e3d-4273-b3f1-dca7cb7aec40', 'Mona Liza', 7157, '7d57d5ae-3eb4-4eca-9e64-2c57431231ff', NOW()),
  ('012987a3-14e0-43a2-b4ee-d2aaff863423', 'Mehreen', 7175, '7d57d5ae-3eb4-4eca-9e64-2c57431231ff', NOW()),
  ('1fd942e5-2ea1-4d57-b5a3-f12124309a07', 'Safa Nazar', 7233, '7d57d5ae-3eb4-4eca-9e64-2c57431231ff', NOW()),
  ('aa58a178-4f52-4e69-a84e-73ae92018b29', 'Mehwish Nasir', 7317, '7d57d5ae-3eb4-4eca-9e64-2c57431231ff', NOW()),
  ('85af94a2-1ee9-4529-95e2-9fb1b2fa64d3', 'Hadia Malik', 7360, '7d57d5ae-3eb4-4eca-9e64-2c57431231ff', NOW()),
  ('48ca4c02-da65-4e35-b6ee-9b13b502ade0', 'Marwa Nazar', 7361, '7d57d5ae-3eb4-4eca-9e64-2c57431231ff', NOW()),
  ('bfd7bd9c-39ff-4071-9011-ca0b3da72596', 'Sidra Bibi', 7369, '7d57d5ae-3eb4-4eca-9e64-2c57431231ff', NOW()),
  ('6141928f-16a0-4545-bc75-db3b20f29106', 'Umaima Abbas', 7375, '7d57d5ae-3eb4-4eca-9e64-2c57431231ff', NOW()),
  ('e1f44b04-bb1b-42e9-b025-b1eb4c1febf1', 'Ayesha Bibi', 7386, '7d57d5ae-3eb4-4eca-9e64-2c57431231ff', NOW()),
  ('7b60a891-589f-46a6-ab5e-ab31140d624c', 'Hadia Khalid', 7420, '7d57d5ae-3eb4-4eca-9e64-2c57431231ff', NOW()),
  ('94ae74be-bb81-4f86-b446-3dda7c7a6fd0', 'Sundas Fatima', 7453, '7d57d5ae-3eb4-4eca-9e64-2c57431231ff', NOW()),
  ('9db9c6fd-6bde-4374-8cd3-4221e958a913', 'Anum Bibi', 7464, '7d57d5ae-3eb4-4eca-9e64-2c57431231ff', NOW()),
  ('3dcb72d2-c13b-475a-9881-a904560a22a4', 'Eman Fatima', 7557, '7d57d5ae-3eb4-4eca-9e64-2c57431231ff', NOW()),
  ('126357c9-8b41-442e-a242-0e68bb825e33', 'Falak Naz', 7558, '7d57d5ae-3eb4-4eca-9e64-2c57431231ff', NOW()),
  ('3d7e28e9-8770-4350-82d1-cc011652c231', 'Neha Waris', 7571, '7d57d5ae-3eb4-4eca-9e64-2c57431231ff', NOW()),
  ('c32d06e7-44d6-4598-9a28-8dd8b06d50ab', 'Zara Saeed', 7578, '7d57d5ae-3eb4-4eca-9e64-2c57431231ff', NOW()),
  ('be840a55-badc-42df-9109-ccf641173f95', 'Asma Noor', 7609, '7d57d5ae-3eb4-4eca-9e64-2c57431231ff', NOW()),
  ('f15e4e20-9e92-4366-b24d-8b6d7ea51627', 'Arooj Fatima', 7614, '7d57d5ae-3eb4-4eca-9e64-2c57431231ff', NOW()),
  ('e698f6a8-c606-435d-9e25-03bf7390cc2f', 'Amna Noreen', 7616, '7d57d5ae-3eb4-4eca-9e64-2c57431231ff', NOW()),
  ('ae5046ef-1a33-4124-a5fd-7646c74f43a5', 'Mishbah Shahid', 7632, '7d57d5ae-3eb4-4eca-9e64-2c57431231ff', NOW()),
  ('5c519ec0-e38f-4741-92e5-d23948801eba', 'Umme-e-Anfal', 7641, '7d57d5ae-3eb4-4eca-9e64-2c57431231ff', NOW()),
  ('eda788a7-c8ce-4d9e-bb24-6e6ab0925a53', 'Umme-e-Farwa', 7669, '7d57d5ae-3eb4-4eca-9e64-2c57431231ff', NOW()),
  ('6b85fdb6-a8f1-4ac4-913e-759edddd6829', 'Hijab Zahid', 7726, '7d57d5ae-3eb4-4eca-9e64-2c57431231ff', NOW()),
  ('a413c6dd-33a1-46b5-a3a5-aa6460d15574', 'Haleema Sadia', 7727, '7d57d5ae-3eb4-4eca-9e64-2c57431231ff', NOW()),
  ('e631e457-47d5-4211-bb57-f95606634115', 'Syeda Hareem Fatima', 7746, '7d57d5ae-3eb4-4eca-9e64-2c57431231ff', NOW()),
  ('41151b8e-6f17-4e0d-aeb0-6aa3aae3fa1b', 'Kaneez Zahra', 7749, '7d57d5ae-3eb4-4eca-9e64-2c57431231ff', NOW()),
  ('53e644fe-fe11-45bd-ab6a-4cb55c1c010c', 'Zukhraf Awan', 7763, '7d57d5ae-3eb4-4eca-9e64-2c57431231ff', NOW()),
  ('1a421d93-3c09-4d76-a209-a52614f90097', 'Gulzar Fatima', 7795, '7d57d5ae-3eb4-4eca-9e64-2c57431231ff', NOW()),
  ('7a91295c-618a-4c82-8b4e-6bf8e5ba833f', 'Meerab Waqar', 7855, '7d57d5ae-3eb4-4eca-9e64-2c57431231ff', NOW()),
  ('68768818-b449-4876-9ae9-807224c8ffef', 'Maira', 7923, '7d57d5ae-3eb4-4eca-9e64-2c57431231ff', NOW()),
  ('5ac4aaaa-9d4f-4e67-b400-eeb1a81e2f1f', 'Kiran Imdad', 7926, '7d57d5ae-3eb4-4eca-9e64-2c57431231ff', NOW()),
  ('5f2cfa0b-8a0a-4c06-aa7c-753c570e2ec3', 'Zainab', 7934, '7d57d5ae-3eb4-4eca-9e64-2c57431231ff', NOW()),
  ('9eb9afd2-28d6-4452-bca4-77b1b033f45e', 'Maryam Eman', 7935, '7d57d5ae-3eb4-4eca-9e64-2c57431231ff', NOW()),
  ('9809b5a7-665d-4f64-979c-02b76cfb0f11', 'Arfa', 7936, '7d57d5ae-3eb4-4eca-9e64-2c57431231ff', NOW()),
  ('f13d0d51-4daf-4e4f-88ed-288d24fa8ce2', 'Manahil Ashraf', 7941, '7d57d5ae-3eb4-4eca-9e64-2c57431231ff', NOW()),
  ('f06f4c0d-47bd-4f82-b381-b0708916ca12', 'Rida Fatima', 7942, '7d57d5ae-3eb4-4eca-9e64-2c57431231ff', NOW()),
  ('fa784002-6be2-48a8-89b6-1b45dd434b1a', 'Iqra', 7946, '7d57d5ae-3eb4-4eca-9e64-2c57431231ff', NOW()),
  ('0e319acf-7617-45d3-a788-9845216ac894', 'Aneesa Bibi', 7953, '7d57d5ae-3eb4-4eca-9e64-2c57431231ff', NOW()),
  ('7afb6efe-1386-4bd9-a5d2-032cffd640f0', 'Amima Tariq', 7955, '7d57d5ae-3eb4-4eca-9e64-2c57431231ff', NOW()),
  ('385b27c0-4296-4a19-9194-f40cd9c23cab', 'Hafsa Asif', 7998, '7d57d5ae-3eb4-4eca-9e64-2c57431231ff', NOW()),
  ('9b3a074b-7759-4905-bcc1-63cbea665319', 'Muskan Faisal', 8077, '7d57d5ae-3eb4-4eca-9e64-2c57431231ff', NOW()),
  ('a1cf819e-b1d5-4bac-bb77-dc3e1200416e', 'Sadia Rashid', 8079, '7d57d5ae-3eb4-4eca-9e64-2c57431231ff', NOW()),
  ('4f67c5bc-3eb3-4f35-ae3c-83ffa27a0d8f', 'Mehrah', 8081, '7d57d5ae-3eb4-4eca-9e64-2c57431231ff', NOW()),
  ('1a02fa8d-33a9-4516-82fe-3c6f9b77ce47', 'Momina Mustajab', 8102, '7d57d5ae-3eb4-4eca-9e64-2c57431231ff', NOW()),
  ('8f37eb29-f185-45ce-b119-be12f62a1f0d', 'Hadia Wasif', 8123, '7d57d5ae-3eb4-4eca-9e64-2c57431231ff', NOW()),
  ('28dd8f14-abbd-4414-859a-8a4db34b9af9', 'Malaika Suleman', 8180, '7d57d5ae-3eb4-4eca-9e64-2c57431231ff', NOW()),
  ('89a6c8f6-f9fc-46aa-90c8-d8a20ce05540', 'Ayesha Niaz', 8192, '7d57d5ae-3eb4-4eca-9e64-2c57431231ff', NOW()),
  ('88ba9514-5ced-40ec-9611-578378604bcf', 'Noor Fatima', 8220, '7d57d5ae-3eb4-4eca-9e64-2c57431231ff', NOW()),
  ('55094544-379f-4080-b390-9127f962ac9c', 'Hajra Bibi', 7602, 'c5880818-ee42-4b37-9c02-a5a894838439', NOW()),
  ('503f6f7d-9a58-4868-a8a5-e5d3c923dc4e', 'Dua Akbar', 7756, 'c5880818-ee42-4b37-9c02-a5a894838439', NOW()),
  ('5411b622-fa7c-4f2b-a4f4-6d284afbc8be', 'Hijab Mustafa', 7819, 'c5880818-ee42-4b37-9c02-a5a894838439', NOW()),
  ('cd008353-6b03-44d9-b0b9-5d582b9effcf', 'Anoosha Khan', 7836, 'c5880818-ee42-4b37-9c02-a5a894838439', NOW()),
  ('b6250ef5-0a48-4517-b67f-6ac5318e9cdb', 'Fizza Noor Kayani', 7837, 'c5880818-ee42-4b37-9c02-a5a894838439', NOW()),
  ('abca8d31-a861-47c0-8f50-7232a2b563be', 'Aleeha Fatima', 7841, 'c5880818-ee42-4b37-9c02-a5a894838439', NOW()),
  ('4b9e052b-f436-49cd-a527-4dfa0e7bc3ae', 'Nimra Bibi', 7846, 'c5880818-ee42-4b37-9c02-a5a894838439', NOW()),
  ('3dfd93a9-0f0e-4a59-aa92-b58f91dc02ee', 'Anaya Asghar', 7854, 'c5880818-ee42-4b37-9c02-a5a894838439', NOW()),
  ('6e0fab47-9954-443c-a56d-be3c024ff5e2', 'Esha Aman', 7856, 'c5880818-ee42-4b37-9c02-a5a894838439', NOW()),
  ('b59292b0-6766-4cea-aeda-2ffea13764aa', 'Abeeratul Zahra', 7861, 'c5880818-ee42-4b37-9c02-a5a894838439', NOW()),
  ('9726d896-7a41-4460-9a78-8d40deaf1f3c', 'Maheen Zahra', 7867, 'c5880818-ee42-4b37-9c02-a5a894838439', NOW()),
  ('b9579a25-1142-4dc1-b7e1-dc73c5c65aa6', 'Maheen Abbasi', 7876, 'c5880818-ee42-4b37-9c02-a5a894838439', NOW()),
  ('2d018d92-2f31-4b10-9da8-4052821a1d35', 'Anum Abbasi', 7895, 'c5880818-ee42-4b37-9c02-a5a894838439', NOW()),
  ('1b7c8748-9951-4f65-81d6-a2c88edc627a', 'Maryam Noor', 7902, 'c5880818-ee42-4b37-9c02-a5a894838439', NOW()),
  ('5157d9a5-2c75-44ba-957d-8190296ea1af', 'Eman Zahra', 7910, 'c5880818-ee42-4b37-9c02-a5a894838439', NOW()),
  ('c4214aec-6633-4ae9-b0ce-b3eb5878ad85', 'Momima Kashif', 7986, 'c5880818-ee42-4b37-9c02-a5a894838439', NOW()),
  ('dbb5013a-84f7-4190-9547-31de4dd226dc', 'Ume-Aiman Zahra', 7987, 'c5880818-ee42-4b37-9c02-a5a894838439', NOW()),
  ('8ea821c4-97cf-445f-9eed-283d27d478fd', 'Uswa Shehzadi', 8056, 'c5880818-ee42-4b37-9c02-a5a894838439', NOW()),
  ('234c2afb-286b-4d03-81e8-3cf5226a4e3c', 'Faiza', 8058, 'c5880818-ee42-4b37-9c02-a5a894838439', NOW()),
  ('c07a19d2-6a53-4f10-b47b-3bdc1db40cf0', 'Rehmat Bibi', 8059, 'c5880818-ee42-4b37-9c02-a5a894838439', NOW()),
  ('f5b6784f-f0a3-4f21-8283-84bb8c242e9c', 'Alishba Bibi', 8063, 'c5880818-ee42-4b37-9c02-a5a894838439', NOW()),
  ('7ef36e92-d154-4949-8779-6edf8264bede', 'Maryam Khan', 8096, 'c5880818-ee42-4b37-9c02-a5a894838439', NOW()),
  ('3eaf4ffc-15eb-4832-9825-e5ea6c1af54f', 'Kashaf Zahra', 8164, 'c5880818-ee42-4b37-9c02-a5a894838439', NOW()),
  ('e80abcdd-1f89-4e9b-a09b-7055dd08074d', 'Mahnoor Fatima', 8172, 'c5880818-ee42-4b37-9c02-a5a894838439', NOW()),
  ('783e7556-6e58-444f-8a60-663588419aba', 'Hamna Abid', 8181, 'c5880818-ee42-4b37-9c02-a5a894838439', NOW()),
  ('77e7fe7e-dfb1-44c9-a6ba-1dcbeb4a0172', 'Anum Bibi', 8255, 'c5880818-ee42-4b37-9c02-a5a894838439', NOW()),
  ('d552ebc1-c647-4664-9dfe-dad00ad3e587', 'Mehtab', 8261, 'c5880818-ee42-4b37-9c02-a5a894838439', NOW()),
  ('98a25ab4-48e0-4f55-9e55-fd21f7ba86e0', 'Noor Fatima', 8274, 'c5880818-ee42-4b37-9c02-a5a894838439', NOW()),
  ('8f149297-bfc1-4845-afc9-42686ca82273', 'Esha Bibi', 8283, 'c5880818-ee42-4b37-9c02-a5a894838439', NOW()),
  ('0805b0f7-17b7-4839-a5f0-75c28986d325', 'Amna Eman', 8285, 'c5880818-ee42-4b37-9c02-a5a894838439', NOW()),
  ('7023d413-a480-4b4e-a2f6-35caf2176f02', 'Bisma Bibi', 8286, 'c5880818-ee42-4b37-9c02-a5a894838439', NOW()),
  ('7c26fd82-98ed-40d6-bc96-880e15348523', 'Hajra Arshad', 8289, 'c5880818-ee42-4b37-9c02-a5a894838439', NOW()),
  ('0c01fa37-421f-4ca6-9ec3-7793f4c35f02', 'Mansha', 8350, 'c5880818-ee42-4b37-9c02-a5a894838439', NOW()),
  ('d5165543-03eb-4f90-aced-b2822083e168', 'Shanza Gul', 8352, 'c5880818-ee42-4b37-9c02-a5a894838439', NOW()),
  ('2e9fda68-ff3c-4316-b293-cc1b3e81c667', 'Rehma Binte Tahir', 8475, 'c5880818-ee42-4b37-9c02-a5a894838439', NOW()),
  ('850c616c-ad8d-452a-a747-09a65d82d31a', 'Pakeeza Noor', 8477, 'c5880818-ee42-4b37-9c02-a5a894838439', NOW()),
  ('a18cd205-6327-4858-b5db-329f962d1437', 'Anam Sajid', 8478, 'c5880818-ee42-4b37-9c02-a5a894838439', NOW()),
  ('17fae124-fff2-412f-ab30-d7a3dc526a91', 'Abeha Noor', 8513, 'c5880818-ee42-4b37-9c02-a5a894838439', NOW()),
  ('ec344878-f6b3-4a00-96f5-cf02a6c734ea', 'Yusra Habib', 8539, 'c5880818-ee42-4b37-9c02-a5a894838439', NOW()),
  ('97f748f3-7e82-4bc7-8f5b-e9459764c8f4', 'Emaan Fatima', 8550, 'c5880818-ee42-4b37-9c02-a5a894838439', NOW()),
  ('26ab261a-78e2-4ff8-85e0-f05166caa1d5', 'Ayesha Zahid', 8551, 'c5880818-ee42-4b37-9c02-a5a894838439', NOW()),
  ('de3f6746-5892-46d6-adcd-f3d228637872', 'Malaika Bibi', 8583, 'c5880818-ee42-4b37-9c02-a5a894838439', NOW()),
  ('05c5f39b-6ccb-401c-bb89-745b00436464', 'Mahreen', 8629, 'c5880818-ee42-4b37-9c02-a5a894838439', NOW())
ON CONFLICT (id) DO NOTHING;

-- Step 5: Verify the migration
-- Run these SELECTs to confirm everything is properly migrated:

-- Confirm school and teachers:
-- SELECT s.name as school, t.name as teacher, t.role FROM teachers t JOIN schools s ON t.school_id = s.id ORDER BY s.name, t.name;

-- Confirm classes and student counts:
-- SELECT c.grade, c.name, COUNT(s.id) as student_count FROM classes c LEFT JOIN students s ON s.class_id = c.id WHERE c.school_id = '26af7213-0628-44d8-9400-94ea493913d3' GROUP BY c.id, c.grade, c.name ORDER BY c.grade;

-- Expected result:
-- III-A: 43 students
-- VI-B: 53 students
-- VIII-A: 53 students
-- XI: 19 students
-- Total: 168 students

-- ================================================
-- MIGRATION COMPLETE
-- ================================================
