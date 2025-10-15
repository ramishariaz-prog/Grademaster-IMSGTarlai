# Production Database Migration - IMS(I-V) G-6/4

## ✅ Migration Files Ready

I've split the migration into **8 small files** for easy execution in Replit's database console.

**Note:** This migration creates **grade-based profiles** (school + grade selection). Only **Principal** role is created for administrative access - no individual teachers needed.

**UPDATED:** Removed duplicate "Grade I, Section A" class (33 students) - these were duplicates of "Grade 1, A".

---

## Step-by-Step Instructions

### 1. Open Production Database
- Click **Database** tool in left sidebar
- Switch to **Production** environment

### 2. Run Each File in Order

#### **Step 1:** `migration_step1_school_principal.sql`
- Open the file
- Copy **ALL** contents (Ctrl+A, Ctrl+C)
- Paste in Production database SQL console
- Click **Run**
- ✅ Creates: 1 school + Principal

#### **Step 2:** `migration_step2_classes.sql`
- Open the file
- Copy ALL contents
- Paste in Production database SQL console
- Click **Run**
- ✅ Creates: 15 classes (Prep through Grade 5, removed duplicate Grade I)

#### **Step 3:** `migration_step3_students_batch1.sql`
- Open the file
- Copy ALL contents
- Paste in Production database SQL console
- Click **Run**
- ✅ Adds: 88 students (Batch 1 of 6)

#### **Step 4:** `migration_step4_students_batch2.sql`
- Open the file
- Copy ALL contents
- Paste in Production database SQL console
- Click **Run**
- ✅ Adds: 88 students (Batch 2 of 6)

#### **Step 5:** `migration_step5_students_batch3.sql`
- Open the file
- Copy ALL contents
- Paste in Production database SQL console
- Click **Run**
- ✅ Adds: 88 students (Batch 3 of 6)

#### **Step 6:** `migration_step6_students_batch4.sql`
- Open the file
- Copy ALL contents
- Paste in Production database SQL console
- Click **Run**
- ✅ Adds: 88 students (Batch 4 of 6)

#### **Step 7:** `migration_step7_students_batch5.sql`
- Open the file
- Copy ALL contents
- Paste in Production database SQL console
- Click **Run**
- ✅ Adds: 88 students (Batch 5 of 6)

#### **Step 8:** `migration_step8_students_batch6.sql`
- Open the file
- Copy ALL contents
- Paste in Production database SQL console
- Click **Run**
- ✅ Adds: 56 students (Batch 6 of 6 - Final batch)

---

## 3. Verify Migration Success

After running all 8 files, verify with these queries:

```sql
-- Check school and principal
SELECT s.name as school, t.name as name, t.role 
FROM schools s
LEFT JOIN teachers t ON t.school_id = s.id
WHERE s.id = '829e991a-5c1f-4c48-9d81-2ad4bc8ed9f2';
```

**Expected:** IMS(I-V) G-6/4 with 1 Principal

```sql
-- Check classes and student counts
SELECT c.grade, c.name as section, COUNT(st.id) as student_count 
FROM classes c 
LEFT JOIN students st ON st.class_id = c.id 
WHERE c.school_id = '829e991a-5c1f-4c48-9d81-2ad4bc8ed9f2' 
GROUP BY c.id, c.grade, c.name 
ORDER BY c.grade, c.name;
```

**Expected:** 15 classes with student counts per section

```sql
-- Check total students
SELECT COUNT(*) as total_students
FROM students st
JOIN classes c ON st.class_id = c.id
WHERE c.school_id = '829e991a-5c1f-4c48-9d81-2ad4bc8ed9f2';
```

**Expected:** 496 students

---

## Expected Final Results

✅ **Total Data Migrated:**
- **1 School:** IMS(I-V) G-6/4
- **1 Principal:** School-wide administrative access
- **15 Classes:**
  - Grade 1: A, B
  - Grade 2: A, B, C
  - Grade 3: A, B, C
  - Grade 4: A, B
  - Grade 5: A, B, C
  - Prep: A, B
- **496 Students** (complete with admission numbers, names, father names, dates, phone numbers)

**Note:** Removed duplicate "Grade I, Section A" class and its 33 students (they were duplicates of "Grade 1, A" students).

---

## How Profile Selection Works

After migration, users will:
1. Select **IMS(I-V) G-6/4** school
2. Select their **Grade** (Prep, 1, 2, 3, 4, or 5)
3. View and manage students/results for that grade

**Principal** has access to view all grades and school-wide data.

---

## Troubleshooting

### If you get "syntax error at end of input"
- Make sure you copied the **ENTIRE** file including the final semicolon (`;`)
- Don't split the INSERT statement in the middle
- Each file should work independently

### If you get "duplicate key" errors
- ✅ **This is NORMAL!** The `ON CONFLICT DO NOTHING` clause handles duplicates
- It means some data already exists in production
- The migration will safely skip duplicates and continue

### If a file fails
- It's safe to re-run any file (they're all idempotent)
- You can skip failed files and continue with the next ones
- All student batch files are independent after Step 2

---

## Files Summary

1. ✅ `migration_step1_school_principal.sql` - School + Principal
2. ✅ `migration_step2_classes.sql` - 15 classes (removed duplicate Grade I)
3. ✅ `migration_step3_students_batch1.sql` - 88 students
4. ✅ `migration_step4_students_batch2.sql` - 88 students
5. ✅ `migration_step5_students_batch3.sql` - 88 students
6. ✅ `migration_step6_students_batch4.sql` - 88 students
7. ✅ `migration_step7_students_batch5.sql` - 88 students
8. ✅ `migration_step8_students_batch6.sql` - 56 students (updated)

**Total:** 1 school + 1 principal + 15 classes + 496 students = Complete grade-based profile system
