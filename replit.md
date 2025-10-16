# Teacher Result Compilation Tool

## Recent Changes (October 16, 2025)

-   **Comprehensive PostHog Analytics Implementation**: Implemented complete event tracking across the entire application using PostHog analytics platform. Events tracked include:
    -   **Authentication & Onboarding**: Login type selection (principal/teacher), profile selection with role and school context
    -   **Class Management**: Class creation/deletion with student counts, section information
    -   **Student Management**: Student add/edit/delete events with class context and field tracking
    -   **Result Management**: Result creation, viewing, filtering (with filter criteria), editing, and deletion
    -   **Export Operations**: Individual result exports (CSV/PDF) and consolidated exports with metadata (format, type, subjects, student counts)
    -   **UI Interactions**: Theme toggles (light/dark mode), pageview tracking across all routes
    -   **Filter Usage**: Results filtering with active filter tracking (date, grade, subject, exam type) and result counts
    
    All events include rich contextual metadata (school ID, grades, sections, student counts, exam types, subjects) for comprehensive usage analytics and product insights. Analytics configuration uses `VITE_POSTHOG_KEY` environment variable for secure API key management.

## Previous Changes (October 15, 2025)

-   **Complete Section-Based Isolation**: Achieved full class-level data isolation. New exam results now persist with `classId` foreign key. All filtering (ViewResults, Dashboard, ManageClasses) uses `classId` instead of grade. Profile validation checks both school and class existence, clearing stale profiles automatically. Sections are now completely isolated - Grade 1 A cannot see Grade 1 B data.
-   **Section-Based Profile System**: Transformed from grade-based to **class-based profiles** (school + grade + section). Users now select a specific class (e.g., "Grade 1, Section A") and see ONLY students from that section. Each section is completely isolated - Grade 1 A students are separate from Grade 1 B. Profile selection stores classId, grade, and section. All filtering uses classId for complete data isolation between sections.
-   **Removed Duplicate Class**: Eliminated duplicate "Grade I, Section A" class (33 students) which was a duplicate of "Grade 1, A". Migration files updated to reflect 496 students across 15 classes (down from 529 students, 16 classes).
-   **Prep Grade Support**: Added "Prep" (Preparatory) grade support alongside Grades 1-5. Profile selection and all grade displays now correctly show "Prep" without "Grade" prefix, while numbered grades show as "Grade 1", "Grade 2", etc.

## Previous Changes (October 8, 2025)

-   **Removed Serial No. and Roll Number Fields**: Eliminated `serialNo` and `rollNumber` fields from student schema, all UI components (StudentProfileDialog, StudentProfileTable, AddClassDialog), validation logic, and database. Student ordering now defaults to alphabetical by name. This simplifies the student profile system by removing redundant tracking fields.
-   **Principal Profile System**: Added Principal role with school-wide data access. Principals can view all results, classes, and students from all teachers in their school. Onboarding process now includes role selection (Teacher/Principal). Profile selection displays role badges. Teachers have access only to their assigned data, while Principals have comprehensive oversight of entire school operations.
-   **Progress Dashboard**: New dashboard page with performance analytics including overall statistics (average score, pass rate, total tests, student count), monthly performance trends chart, class-by-class comparison charts, and detailed statistics cards for each class. Automatically updates with new results.

## Previous Changes (October 2, 2025)

-   **CRITICAL: Fixed Consolidated Export School Isolation Bug**: Consolidated exports were merging students from different schools due to using unfiltered results. Now properly passes `schoolFilteredResults` through the entire export pipeline (dialog → handlers → export functions) ensuring complete school data isolation. Master Sheet PDF now displays "Total students passed: X" directly in the Total column header instead of separate summary lines.
-   **Pass Count Statistics on Dashboard**: View Results page now displays "Total students passed: X" beneath the page subtitle, calculated from all filtered results using the 50% pass threshold while excluding absent students and null scores.
-   **Fixed DetailedResultView Data Leak**: Detailed Results dialog was displaying all 15 students from hardcoded Pakistani students list instead of only students with scores in the result. Now correctly iterates over `result.studentScores` keys, showing only students who participated in that specific exam with fallback to truncated student ID if name lookup fails.
-   **API Enhancement - Query Parameter Support**: Added GET /api/students endpoint supporting `?classId=` query parameter format (previously only supported `/api/students/class/:classId` path parameter format) for better API consistency.
-   **Mid-Term Exam Type Added**: "Mid-Term" is now a valid exam type option in all exam type dropdowns alongside existing types (Term Assessment, Spelling Bee, Monthly Assessment, Class Practice Test).
-   **Improved Error Messages**: Consolidated export now displays specific error messages (e.g., "No results found for selected subjects") instead of generic "export failed" message.
-   **Fixed CSV/PDF Export Data Integrity**: Exports now fetch real student data from the database instead of using hardcoded lists. Added resilient fallback handling - if a student record cannot be fetched, exports display a placeholder name (truncated student ID) instead of dropping the row entirely. This ensures all scores are visible in exports even if student records are deleted or temporarily unavailable.
-   **Pass/Fail Column in Exports**: Individual result exports (both CSV and PDF) now include a "Pass/Fail" column for each student showing "Pass" (≥50%) or "Fail" (<50%). Pass/fail summary statistics remain at the bottom of exports.
-   **Fixed Spelling Bee Visibility**: Result filtering now checks student IDs instead of only matching grades. Results remain visible in history even after their associated class is deleted or reorganized. Falls back to grade-based filtering if student data hasn't loaded yet.
-   **Social Studies Subject Added**: "Social Studies" is now available in all subject dropdowns alongside existing subjects (English, Mathematics, Science, Urdu, Islamiat, Computer Science).
-   **Decimal Marks Support**: Score input now accepts decimal values (e.g., 2.5 marks) instead of integers only. Input fields use `step="0.5"` for better UX with half-mark increments. Validation uses `parseFloat` to properly handle decimal scoring.

## Overview

The Teacher Result Compilation Tool is a web-based application designed to help teachers efficiently manage and compile student exam results. It allows teachers to select their school and profile, input exam parameters, record student scores, view historical results, and export data in various formats (CSV, PDF). The tool aims to streamline result management workflows for educational institutions with a focus on simplicity and clarity. Key capabilities include multi-school support, teacher profile selection, and comprehensive result compilation and export features.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

The frontend is built with **React + TypeScript** for a component-based UI with type safety, using **Vite** for fast development and optimized builds. **Wouter** handles client-side routing. The UI leverages **shadcn/ui** (Radix UI primitives with Tailwind CSS) following Material Design principles, supporting light/dark themes, and using Inter for UI text and JetBrains Mono for numeric data.

**State Management** is handled by **TanStack Query** for server state, caching, and synchronization, **React Hook Form** with **Zod** for form validation, and React hooks for local component state.

**Key Features:**

-   **Class-Based Profile Selection**: Users select a school and specific class/section (e.g., "Prep, Section A" or "Grade 1, Section B") to work with. Profile selection stores classId, grade, and section, persisted locally. Protected routes redirect to selection if no profile is set. All data is filtered by the selected classId throughout the application - each section is completely isolated.
-   **School Management**: Full CRUD operations for schools, with unique naming, and cascade deletion to associated classes, students, and results.
-   **Data Isolation**: Ensures users only access data related to their selected school and grade through filtering at both frontend and backend levels.
-   **Class Management**: Creation and management of student classes linked to schools, including grade and optional section name. Student profiles include admission register number, name, father's name, dates, and contact information.
-   **Result Entry**: Form-based input for exam parameters, dynamic student score entry with absent/present tracking, and automatic marks capping. Students are displayed alphabetically by name.
-   **Results Filtering & Search**: Functionality to filter and search historical results.
-   **Individual Export**: Exports single exam results to CSV or PDF (using jsPDF), including student details, scores, percentages, grades, and ranks.
-   **Consolidated Export**: Generates multi-subject report cards in PDF or Excel (CSV) formats. Supports "Master Sheet" (marks per subject, total, grade, position) and "Detailed Report" (customizable parameters per subject) report types.

### Backend Architecture

The backend uses **Express.js** with **TypeScript** to provide a **RESTful API**. It employs a **Storage Interface Pattern** for database abstraction, **Zod** for request validation, centralized error handling, and request/response logging.

**Key API Endpoints:**

-   `/api/results`: CRUD for exam results.
-   `/api/classes`: CRUD for classes, with `schoolId` filtering support.
-   `/api/students`: CRUD for students, including fetching by class.
-   `/api/schools`: CRUD for schools, with cascade delete.
-   `/api/schools/:id/teachers`: GET teachers by school ID.
-   `/api/teachers`: POST to create new teacher for a school.
-   `/api/onboard`: Atomic creation of school and teacher for onboarding.

### Data Storage

**PostgreSQL** (via Neon serverless) is the primary relational database, accessed using **Drizzle ORM** for type-safe queries and migrations.

**Schema Design Highlights:**

-   `exam_results`: Stores exam metadata and `studentScores` as JSON for flexibility.
-   `classes`: Linked to `schools` via `schoolId` (UUID) with cascade delete.
-   `students`: Linked to `classes` via `classId` (UUID) with cascade delete, includes student profile fields: `admissionRegisterNo`, `name`, `dateOfAdmission`, `fatherName`, `dateOfBirth`, `telephoneNumber`.
-   `schools`: Stores school `name` (unique).
-   `teachers`: Linked to `schools` via `schoolId` (UUID) with cascade delete, unique `(name, schoolId)` constraint, includes `role` field ("teacher" or "principal") with default value "teacher".

**Data Model Decisions:** JSON storage for `studentScores` provides flexibility. School-Class relationships enforce data isolation.

### Application Data Flow

1.  **Profile Selection**: Users select a school and grade (Prep, 1-5) or create a new school. Selected profile dictates data visibility throughout the application.
2.  **Class Creation**: Within the selected grade, users can create classes with sections (e.g., "A", "B", "C") and add students to each class.
3.  **Result Creation**: Users input exam parameters and student scores, validated and stored in the database. The grade is automatically pre-filled from the selected profile.
4.  **Result Viewing**: Results are fetched, filtered by the user's selected school and grade, and displayed.
5.  **Export Flow**: Individual or consolidated results are generated as CSV/PDF based on user selections and downloaded.
6.  **School Management**: CRUD operations on schools are performed via dedicated UI, with cascade effects on related data (classes, students, results).

## External Dependencies

### Frontend

-   **React**: UI framework.
-   **Vite**: Build tool.
-   **Wouter**: Routing.
-   **shadcn/ui, Radix UI, Tailwind CSS**: UI components and styling.
-   **Lucide React**: Icons.
-   **TanStack Query**: Server state management.
-   **React Hook Form, Zod**: Form handling and validation.
-   **date-fns**: Date utilities.
-   **jsPDF, jspdf-autotable**: PDF generation.
-   **clsx, tailwind-merge**: Utility for conditional class names.
-   **nanoid**: Unique ID generation.

### Backend

-   **Express.js**: Web server framework.
-   **Drizzle ORM**: ORM for PostgreSQL.
-   **@neondatabase/serverless**: PostgreSQL client.
-   **Zod**: Request validation.
-   **ws**: WebSocket library (for Neon).

### Development & Build Tools

-   **Vite, PostCSS, Autoprefixer, ESBuild**.
-   **@replit/vite-plugin-\***: Replit-specific plugins.