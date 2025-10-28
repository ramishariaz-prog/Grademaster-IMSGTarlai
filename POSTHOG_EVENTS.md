# PostHog Analytics Events - IMSG Scoring App

## Configuration
- **PostHog Key**: Configured via `VITE_POSTHOG_KEY` environment variable
- **Host**: https://app.posthog.com
- **Location**: `client/src/lib/posthog.ts`

## Tracked Events

### 📄 Page Views
**Event**: `$pageview`
- **Trigger**: Every page navigation
- **Properties**:
  - `$current_url`: Full page URL
  - `$pathname`: Current path
- **File**: `client/src/App.tsx`

---

### 🏫 School & Profile Management

#### `profile_selected`
- **Trigger**: When a user selects a profile (Principal or Teacher)
- **Properties**:
  - `role`: 'principal' or 'teacher'
  - `schoolId`: School ID
  - `schoolName`: School name
  - `teacherId`: Teacher ID (if principal)
  - `teacherName`: Teacher name (if principal)
  - `grade`: Class grade (if teacher)
  - `section`: Class section (if teacher)
- **File**: `client/src/pages/SelectProfile.tsx`

#### `login_type_selected`
- **Trigger**: When user clicks on Principal or Teacher login option
- **Properties**:
  - `loginType`: 'principal' or 'teacher'
- **File**: `client/src/pages/SelectProfile.tsx`

#### `teacher_added`
- **Trigger**: When a new teacher is added to a school
- **Properties**:
  - `teacherId`: New teacher ID
  - `teacherName`: Teacher name
  - `schoolId`: School ID
  - `schoolName`: School name
- **File**: `client/src/pages/ManageSchools.tsx`

---

### 📊 Dashboard

#### `dashboard_viewed`
- **Trigger**: When dashboard is loaded
- **Properties**:
  - `schoolId`: School ID
  - `schoolName`: School name
  - `role`: User role (principal/teacher)
  - `grade`: Class grade
  - `section`: Class section
- **File**: `client/src/pages/Dashboard.tsx`

---

### 🎓 Class Management

#### `class_created`
- **Trigger**: When a new class is created
- **Properties**:
  - `schoolId`: School ID
  - `grade`: Class grade
  - `section`: Class section
  - `studentCount`: Number of students added
- **File**: `client/src/components/AddClassDialog.tsx`

#### `class_deleted`
- **Trigger**: When a class is deleted
- **Properties**:
  - `schoolId`: School ID
  - `schoolName`: School name
  - `grade`: Class grade
  - `section`: Class section
  - `studentCount`: Number of students in deleted class
- **File**: `client/src/pages/ManageClasses.tsx`

---

### 👨‍🎓 Student Management

#### `student_added`
- **Trigger**: When a new student is added
- **Properties**:
  - `classId`: Class ID
  - `hasAdmissionNumber`: Boolean
  - `hasContactInfo`: Boolean (has phone number)
- **File**: `client/src/components/StudentProfileDialog.tsx`

#### `student_updated`
- **Trigger**: When a student profile is updated
- **Properties**:
  - `studentId`: Student ID
  - `classId`: Class ID
  - `fieldsUpdated`: Number of fields updated
- **File**: `client/src/components/StudentProfileDialog.tsx`

#### `student_deleted`
- **Trigger**: When a student is deleted
- **Properties**:
  - `studentId`: Student ID
  - `classId`: Class ID
  - `studentName`: Student name
- **File**: `client/src/components/StudentProfileTable.tsx`

---

### 📝 Results Management

#### `result_created`
- **Trigger**: When a new result/exam is created
- **Properties**:
  - `grade`: Class grade
  - `examType`: Type of exam
  - `subject`: Subject name
  - `totalMarks`: Maximum marks
  - `studentCount`: Number of students
  - `presentCount`: Number of present students
  - `absentCount`: Number of absent students
  - `averageScore`: Average score
  - `passRate`: Pass percentage
- **File**: `client/src/pages/Home.tsx`

#### `result_viewed`
- **Trigger**: When a result is viewed
- **Properties**:
  - `resultId`: Result ID
  - `grade`: Class grade
  - `examType`: Type of exam
  - `subject`: Subject name
  - `totalMarks`: Maximum marks
  - `studentCount`: Number of students
- **File**: `client/src/pages/ViewResults.tsx`

#### `result_deleted`
- **Trigger**: When a result is deleted
- **Properties**:
  - `resultId`: Result ID
  - `grade`: Class grade
  - `examType`: Type of exam
  - `subject`: Subject name
  - `studentCount`: Number of students
- **File**: `client/src/pages/ViewResults.tsx`

#### `results_filtered`
- **Trigger**: When filters are applied to results list
- **Properties**:
  - `filterDate`: Boolean (date filter applied)
  - `filterGrade`: Boolean (grade filter applied)
  - `filterSubject`: Boolean (subject filter applied)
  - `filterExamType`: Boolean (exam type filter applied)
  - `totalFilters`: Number of active filters
  - `resultCount`: Number of results shown
- **File**: `client/src/pages/ViewResults.tsx`

---

### 📤 Export Actions

#### `result_exported`
- **Trigger**: When a single result is exported
- **Properties**:
  - `format`: 'CSV' or 'PDF'
  - `resultId`: Result ID
  - `grade`: Class grade
  - `examType`: Type of exam
  - `subject`: Subject name
  - `studentCount`: Number of students
- **File**: `client/src/pages/ViewResults.tsx`

#### `consolidated_export_generated`
- **Trigger**: When consolidated report card is generated
- **Properties**:
  - `format`: 'CSV' or 'PDF'
  - `reportType`: Type of report (consolidated/individual)
  - `grade`: Class grade
  - `sections`: Sections included
  - `examType`: Type of exam
  - `studentCount`: Number of students
  - `resultCount`: Number of results included
- **File**: `client/src/pages/ViewResults.tsx`

---

### 🎨 UI Interactions

#### `theme_toggled`
- **Trigger**: When user switches between light/dark mode
- **Properties**:
  - `from`: Previous theme
  - `to`: New theme
- **File**: `client/src/components/ThemeToggle.tsx`

---

## Event Summary by Category

| Category | Event Count | Events |
|----------|------------|--------|
| **Page Views** | 1 | $pageview |
| **Authentication** | 2 | profile_selected, login_type_selected |
| **School Management** | 1 | teacher_added |
| **Dashboard** | 1 | dashboard_viewed |
| **Class Management** | 2 | class_created, class_deleted |
| **Student Management** | 3 | student_added, student_updated, student_deleted |
| **Results Management** | 4 | result_created, result_viewed, result_deleted, results_filtered |
| **Export Actions** | 2 | result_exported, consolidated_export_generated |
| **UI Interactions** | 1 | theme_toggled |

**Total Events**: 17 distinct event types

---

## PostHog Dashboard Setup

### Recommended Insights

1. **User Activity Dashboard**
   - Total page views over time
   - Profile selections by role (Principal vs Teacher)
   - Dashboard views by school

2. **Class & Student Management**
   - Classes created vs deleted
   - Students added/updated/deleted over time
   - Student count trends

3. **Results & Assessments**
   - Results created by exam type
   - Average pass rates
   - Most viewed results
   - Results deleted (quality metric)

4. **Export Usage**
   - Export format preference (CSV vs PDF)
   - Consolidated reports generated
   - Most exported grades/subjects

5. **User Engagement**
   - Active users by role
   - Most used features
   - Filter usage on results page
   - Theme preference (light vs dark)

---

## How to View in PostHog

1. **Go to PostHog Dashboard**: https://app.posthog.com
2. **Navigate to Events**: Click on "Events" in the sidebar
3. **View Live Events**: See real-time events as they happen
4. **Create Insights**: Use the events listed above to create custom dashboards

### Example Queries

**Most Active Schools**:
```
Event: profile_selected
Group by: schoolName
```

**Results Created by Exam Type**:
```
Event: result_created
Group by: examType
```

**Export Format Preference**:
```
Event: result_exported
Group by: format
```

**Student Management Activity**:
```
Events: student_added, student_updated, student_deleted
Visualize: Trend over time
```

---

## Configuration Files

- **Main Config**: `client/src/lib/posthog.ts`
- **Initialization**: `client/src/main.tsx`
- **Environment Variable**: `VITE_POSTHOG_KEY` (already configured)
