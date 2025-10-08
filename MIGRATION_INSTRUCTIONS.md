# Production Database Migration Instructions

The migration has been split into 6 small files to avoid the "Invalid response from Replit driver" error.

## Step-by-Step Instructions:

### 1. Open Production Database
- Click **Database** tool in left sidebar
- Switch to **Production** environment

### 2. Run Each File in Order:

#### File 1: `migration_step1_school_teachers.sql`
- Open the file
- Copy ALL contents
- Paste in Production database SQL console
- Click **Run**
- ✅ Creates school and 2 teachers

#### File 2: `migration_step2_classes.sql`
- Open the file
- Copy ALL contents
- Paste in Production database SQL console
- Click **Run**
- ✅ Creates 4 classes

#### File 3: `migration_step3_students_xi.sql`
- Open the file
- Copy ALL contents
- Paste in Production database SQL console
- Click **Run**
- ✅ Adds 19 students (Class XI)

#### File 4: `migration_step4_students_viii.sql`
- Open the file
- Copy ALL contents
- Paste in Production database SQL console
- Click **Run**
- ✅ Adds 53 students (Class VIII-A)

#### File 5: `migration_step5_students_vi.sql`
- Open the file
- Copy ALL contents
- Paste in Production database SQL console
- Click **Run**
- ✅ Adds 53 students (Class VI-B)

#### File 6: `migration_step6_students_iii.sql`
- Open the file
- Copy ALL contents
- Paste in Production database SQL console
- Click **Run**
- ✅ Adds 43 students (Class III-A)

### 3. Verify Migration

After running all 6 files, verify with this query:

```sql
SELECT 
  s.name as school,
  t.name as teacher,
  t.role,
  (SELECT COUNT(*) FROM classes WHERE school_id = s.id) as classes,
  (SELECT COUNT(*) FROM students st JOIN classes c ON st.class_id = c.id WHERE c.school_id = s.id) as students
FROM schools s
LEFT JOIN teachers t ON t.school_id = s.id
ORDER BY s.name, t.name;
```

**Expected Result:**
- School: IMCG (Golra)
- Teachers: Miss. Shazia Faisal (teacher) + Principal (principal)
- Classes: 4
- Students: 168

## Troubleshooting

If any file fails:
- It's safe to re-run (uses `ON CONFLICT DO NOTHING`)
- Skip to the next file and continue
- All files are independent after step 2

## Summary

✅ **Total Data Migrated:**
- 1 School
- 2 Teachers (with correct roles)
- 4 Classes
- 168 Students
