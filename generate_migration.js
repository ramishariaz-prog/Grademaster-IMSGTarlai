const { neonConfig } = require('@neondatabase/serverless');
const { drizzle } = require('drizzle-orm/neon-serverless');
const ws = require('ws');

neonConfig.webSocketConstructor = ws;

const db = drizzle(process.env.DATABASE_URL);

async function generateMigration() {
  const result = await db.execute(`
    SELECT 
      st.id,
      st.admission_register_no,
      st.name,
      st.date_of_admission,
      st.father_name,
      st.date_of_birth,
      st.telephone_number,
      st.class_id,
      c.grade,
      c.name as section
    FROM students st
    JOIN classes c ON st.class_id = c.id
    WHERE c.school_id = '829e991a-5c1f-4c48-9d81-2ad4bc8ed9f2'
    ORDER BY c.grade, c.name, st.admission_register_no
  `);

  const students = result.rows;
  
  console.log(`-- Total students: ${students.length}`);
  console.log(`INSERT INTO students (id, admission_register_no, name, date_of_admission, father_name, date_of_birth, telephone_number, class_id, created_at) VALUES`);
  
  students.forEach((s, i) => {
    const isLast = i === students.length - 1;
    const comma = isLast ? '' : ',';
    const escapedName = s.name.replace(/'/g, "''");
    const escapedFatherName = s.father_name.replace(/'/g, "''");
    const escapedPhone = s.telephone_number.replace(/'/g, "''");
    const escapedAdmission = s.date_of_admission.replace(/'/g, "''");
    const escapedDOB = s.date_of_birth.replace(/'/g, "''");
    
    console.log(`  ('${s.id}', '${s.admission_register_no}', '${escapedName}', '${escapedAdmission}', '${escapedFatherName}', '${escapedDOB}', '${escapedPhone}', '${s.class_id}', NOW())${comma}`);
  });
  
  console.log(`ON CONFLICT (id) DO NOTHING;`);
}

generateMigration().then(() => process.exit(0)).catch(err => {
  console.error(err);
  process.exit(1);
});
