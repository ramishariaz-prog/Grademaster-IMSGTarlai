-- Run this in PRODUCTION to see what you have
SELECT 
  c.grade, 
  c.name as section, 
  COUNT(s.id) as student_count 
FROM classes c 
LEFT JOIN students s ON s.class_id = c.id 
WHERE c.school_id = '829e991a-5c1f-4c48-9d81-2ad4bc8ed9f2' 
GROUP BY c.id, c.grade, c.name 
ORDER BY 
  CASE 
    WHEN c.grade = 'Prep' THEN 0 
    ELSE CAST(c.grade AS INTEGER) 
  END, 
  c.name;
