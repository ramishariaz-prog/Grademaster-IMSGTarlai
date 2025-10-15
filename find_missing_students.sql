-- Run this in PRODUCTION to see which Grade 3A students you HAVE
-- Copy the output and send it to me

SELECT id, admission_register_no, name 
FROM students 
WHERE class_id = '3b56c2e2-1a18-4cb7-8bef-a160c8943023' 
ORDER BY admission_register_no;
