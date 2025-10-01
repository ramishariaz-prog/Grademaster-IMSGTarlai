# Teacher Result Compilation Tool

## Overview

The Teacher Result Compilation Tool is a web-based application designed to help teachers efficiently manage and compile student exam results. The application enables teachers to select their school and profile, input exam parameters, record student scores, view historical results, and export data in various formats. Built with a focus on simplicity and clarity, the tool streamlines the workflow of result management for educational institutions.

**Teacher Profile Selection**: Before accessing the main application, teachers must select their school and create/select their profile. This provides context for result management and enables multi-school support.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework & Build System**
- **React + TypeScript**: Component-based UI with type safety
- **Vite**: Fast development server and optimized production builds
- **Wouter**: Lightweight client-side routing (replacing React Router)

**UI Component System**
- **shadcn/ui**: Radix UI primitives with Tailwind CSS styling
- **Design System**: Material Design principles adapted for educational context
- **Theme Support**: Light/dark mode with CSS custom properties
- **Typography**: Inter font for UI, JetBrains Mono for numeric data

**State Management**
- **TanStack Query (React Query)**: Server state management, caching, and synchronization
- **React Hook Form**: Form state management with Zod validation
- **Local State**: React hooks for component-level state

**Key Features Implementation**
- **Teacher Profile Selection**: School and teacher profile selection system with onboarding
  - Profile selection page shown on first visit or when no profile is selected
  - Onboarding dialog creates school and teacher in a single transaction
  - Profile persists in localStorage for convenience
  - "Change Profile" button in navigation allows switching profiles
  - Protected routes redirect to selection page when no profile is set
- **School Management**: Full CRUD operations for schools
  - Create, edit, and delete schools
  - School name uniqueness constraint (case-sensitive)
  - Cascade delete: deleting a school removes all associated teachers, classes, students, and results
  - Accessible via dedicated "Manage Schools" navigation link
- **Data Isolation**: School-based data filtering ensures teachers only see their school's data
  - Classes filtered by schoolId (via query parameter)
  - Results filtered by matching grades with school's classes
  - Each school operates independently with its own data
  - Foreign key relationships: schools -> classes (via schoolId), classes -> students (via classId)
- **Class Management**: Create and manage student classes with roll numbers and names
  - Classes are linked to schools via schoolId foreign key
  - Grade selection prioritized as first field in class creation dialog
  - Section name is optional - displays as "Grade X Section Y" when present, "Grade X" otherwise
  - Class name field is nullable in database for backward compatibility
  - Auto-incrementing roll numbers starting from 1 for each class
  - Manual roll number editing capability
  - Uses consistent GRADES constant across all components
- **Class-based Result Entry**: Select class to load students for result entry
  - Auto-populates grade field from selected class
  - Only shows classes from teacher's school
- Form-based exam parameter input (date, class, exam type, subject, total marks)
- Dynamic student score entry with absent/present tracking and automatic marks capping at total marks
- **Student Sorting**: Sort students by roll number or alphabetically during result entry
- Results filtering and search functionality
- Detailed result views with ranking and grading
- Delete result functionality with confirmation dialog
- **Individual Export**: 
  - CSV format for single exam results
  - PDF format for single exam results using jsPDF and jspdf-autotable
  - Automatically fetches student details from database
  - Includes position, roll number, name, score, percentage, grade, and status
  - Sorted by roll number for easy review
- **Consolidated Export**: Multi-subject report cards with dual format support
  - Export Options positioned at bottom of dialog for better UX flow
  - Report Type dropdown with "Master Sheet" as default (previously radio buttons)
  - Format dropdown with "PDF" as default, switchable to "Excel (CSV)"
  - Two report types:
    - Master Sheet: Shows marks per subject, combined total, obtained marks, grade, performance (average comparison), and position
    - Detailed Report: Shows customizable parameters (marks, percentage, grade, pass/fail) for each subject
  - PDF export uses landscape orientation for better table layout
  - Dynamic export button text based on selected format ("Export PDF" or "Export CSV")

### Backend Architecture

**Server Framework**
- **Express.js**: HTTP server with middleware-based request handling
- **TypeScript**: Type-safe server-side code
- **RESTful API**: Standard HTTP methods for CRUD operations

**API Endpoints**
- `POST /api/results` - Create new exam result
- `GET /api/results` - Retrieve all exam results
- `GET /api/results/:id` - Retrieve specific exam result
- `PUT /api/results/:id` - Update exam result
- `DELETE /api/results/:id` - Delete exam result
- `POST /api/classes/with-students` - Create class with students atomically (transactional)
- `POST /api/classes` - Create new class
- `GET /api/classes` - Retrieve all classes (supports ?schoolId=<id> query parameter for filtering)
- `GET /api/classes/:id` - Retrieve specific class
- `DELETE /api/classes/:id` - Delete class (cascades to students)
- `POST /api/students` - Create new student
- `GET /api/students/:id` - Retrieve specific student by ID (for PDF export)
- `GET /api/students/class/:classId` - Get students by class
- `DELETE /api/students/:id` - Delete student
- `GET /api/schools` - Retrieve all schools
- `POST /api/schools` - Create new school
- `PUT /api/schools/:id` - Update school (name)
- `DELETE /api/schools/:id` - Delete school (cascades to teachers and classes)
- `GET /api/schools/:id/teachers` - Retrieve teachers for a specific school
- `POST /api/teachers` - Create new teacher
- `POST /api/onboard` - Create school and teacher atomically (transactional onboarding)

**Architecture Patterns**
- **Storage Interface Pattern**: `IStorage` interface abstracts database operations, allowing easy swapping of storage implementations
- **Request Validation**: Zod schemas validate incoming data before database operations
- **Error Handling**: Centralized error handling middleware
- **Logging**: Request/response logging for API endpoints

### Data Storage

**Database Solution**
- **PostgreSQL**: Primary relational database via Neon serverless
- **Drizzle ORM**: Type-safe database queries and migrations
- **Connection Pooling**: Efficient database connection management

**Schema Design**

*exam_results table*:
- `id` (UUID): Primary key
- `date` (text): Exam date
- `grade` (text): Student grade/class level
- `examType` (text): Type of examination
- `subject` (text, optional): Subject name
- `totalMarks` (integer): Maximum possible marks
- `studentScores` (text/JSON): Serialized student score data with structure: `{studentId: {score: number|null, absent: boolean}}`
- `createdAt` (timestamp): Record creation timestamp

*users table* (authentication placeholder):
- `id` (UUID): Primary key
- `username` (text, unique): User login name
- `password` (text): Hashed password

*classes table*:
- `id` (UUID): Primary key
- `name` (text, nullable): Optional section name (e.g., "Section A", can be null)
- `grade` (text): Grade level (e.g., "3", "Nursery", "Prep")
- `schoolId` (UUID, foreign key): References schools.id with cascade delete
- `createdAt` (timestamp): Record creation timestamp

*students table*:
- `id` (UUID): Primary key
- `name` (text): Student name
- `rollNumber` (text): Student roll number (auto-incrementing from 1 per class, manually editable)
- `classId` (UUID, foreign key): References classes.id with cascade delete
- `createdAt` (timestamp): Record creation timestamp

*schools table*:
- `id` (UUID): Primary key
- `name` (text, unique): School name (case-sensitive unique constraint)
- `createdAt` (timestamp): Record creation timestamp

*teachers table*:
- `id` (UUID): Primary key
- `name` (text): Teacher name
- `schoolId` (UUID, foreign key): References schools.id with cascade delete
- `createdAt` (timestamp): Record creation timestamp
- Unique constraint on (name, schoolId) ensuring unique teacher names per school

**Data Model Decisions**
- **JSON Storage for Student Scores**: Chosen for flexibility in handling variable numbers of students and to avoid complex joins. The `studentScores` field stores a JSON object mapping student IDs to their score data.
- **Normalized Exam Metadata**: Exam parameters stored as separate fields for efficient filtering and querying.
- **School-Class Relationship**: Classes linked to schools via foreign key with cascade delete, enabling data isolation and multi-school support.
- **Data Isolation Strategy**: Frontend filters data by schoolId using query parameters; results filtered by matching grades with school's classes (simple approximation until results table includes direct school/class reference).

### Application Data Flow

1. **Profile Selection Flow**:
   - User visits app → Check localStorage for selected profile
   - If no profile → Redirect to /select-profile page
   - User selects school and teacher, or creates new school/teacher via onboarding dialog
   - Profile stored in localStorage and context → Redirect to home page
   - All subsequent data operations filtered by teacher's schoolId

2. **Result Creation Flow**:
   - User fills exam parameter form → Validation → Student list generated (filtered by school's classes)
   - User enters scores per student → Local state management
   - Save action → POST request with validated data → Database insert → Confirmation

3. **Result Viewing Flow**:
   - Page load → GET requests for results and school's classes
   - Filter results by matching grades with school's classes → Parse JSON scores → Display in table
   - Filter application → Client-side filtering of school-scoped data
   - Detail view → Modal with calculated rankings and grades

4. **Export Flow**:
   - **Individual Export**: Export action → Retrieve result data → Calculate derived metrics (percentage, grade, position) → Generate CSV/PDF → Download
   - **Consolidated Export**: 
     - User opens consolidated export dialog → Selects grade, assessment type, multiple subjects → Chooses report type (Master Sheet/Detailed) → Selects format (PDF/CSV)
     - System filters results by grade and assessment type → Matches selected subjects → Fetches student data from database
     - For PDF: Uses jsPDF with landscape orientation → Generates table with autoTable → Downloads PDF file
     - For CSV: Generates CSV content → Creates blob → Downloads CSV file
     - Shows success toast on completion or error toast if no matching results found

5. **School Management Flow**:
   - Admin/teacher navigates to Manage Schools page
   - View all schools with edit/delete actions
   - Edit: Update school name via dialog → PUT request → Database update
   - Delete: Confirmation dialog → DELETE request → Cascade delete all associated data
   - Create: Add new school via dialog → POST request → Database insert

### External Dependencies

**Build & Development Tools**
- **Vite**: Development server and build tool
- **PostCSS & Autoprefixer**: CSS processing
- **Tailwind CSS**: Utility-first CSS framework
- **ESBuild**: Server-side bundling for production

**UI Component Libraries**
- **Radix UI**: Accessible component primitives (dialogs, dropdowns, forms, etc.)
- **Lucide React**: Icon library
- **class-variance-authority**: Component variant management
- **cmdk**: Command palette component

**Form & Validation**
- **React Hook Form**: Form state management
- **Zod**: Schema validation
- **@hookform/resolvers**: Integration between React Hook Form and Zod
- **drizzle-zod**: Drizzle schema to Zod schema conversion

**Data Fetching & State**
- **TanStack Query**: Server state management
- **date-fns**: Date formatting and manipulation

**PDF Generation**
- **jsPDF**: PDF document generation
- **jspdf-autotable**: Table generation for PDFs with support for headers, body, and styling

**Database & Backend**
- **@neondatabase/serverless**: Serverless PostgreSQL client
- **Drizzle ORM**: Type-safe ORM with migration support
- **ws**: WebSocket library for Neon database connections

**Utilities**
- **clsx & tailwind-merge**: Conditional className construction
- **nanoid**: Unique ID generation

**Replit-Specific**
- **@replit/vite-plugin-runtime-error-modal**: Development error overlay
- **@replit/vite-plugin-cartographer**: Replit integration
- **@replit/vite-plugin-dev-banner**: Development banner

### Configuration & Environment

**Required Environment Variables**
- `DATABASE_URL`: PostgreSQL connection string (provisioned by Replit or Neon)

**Build Scripts**
- `dev`: Development mode with tsx watch
- `build`: Production build (Vite frontend + ESBuild backend)
- `start`: Production server
- `db:push`: Push schema changes to database

**Path Aliases**
- `@/*` → `client/src/*`
- `@shared/*` → `shared/*`
- `@assets/*` → `attached_assets/*`