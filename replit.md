# Teacher Result Compilation Tool

## Overview

The Teacher Result Compilation Tool is a web-based application designed to help teachers efficiently manage and compile student exam results. It allows teachers to select their school and profile, input exam parameters, record student scores, view historical results, and export data in various formats (CSV, PDF). The tool aims to streamline result management workflows for educational institutions with a focus on simplicity and clarity. Key capabilities include multi-school support, teacher profile selection, and comprehensive result compilation and export features.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

The frontend is built with **React + TypeScript** using **Vite** for fast development. **Wouter** handles client-side routing. The UI leverages **shadcn/ui** (Radix UI primitives with Tailwind CSS) following Material Design principles, supporting light/dark themes. **TanStack Query** manages server state, and **React Hook Form** with **Zod** handles form validation.

**Key Features:**

-   **Class-Based Profile Selection**: Users select a school and specific class/section. All data is filtered by the selected `classId` for complete isolation between sections.
-   **School Management**: Full CRUD operations for schools, with unique naming and cascade deletion.
-   **Data Isolation**: Ensures users only access data related to their selected school and class.
-   **Class Management**: Creation and management of student classes linked to schools, including grade and section. Student profiles include essential demographic and contact information.
-   **Result Entry**: Form-based input for exam parameters and dynamic student score entry with absent/present tracking.
-   **Results Filtering & Search**: Functionality to filter and search historical results.
-   **Individual Export**: Exports single exam results to CSV or PDF (using jsPDF).
-   **Consolidated Export**: Generates multi-subject report cards in PDF or Excel (CSV) formats, including "Master Sheet" and "Detailed Report" types.
-   **Principal Profile System**: Principals have school-wide data access, viewing all results, classes, and students within their school. Teachers have access only to their assigned data.
-   **Progress Dashboard**: Provides performance analytics, including overall statistics, monthly trends, and class-by-class comparisons.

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

-   `exam_results`: Stores exam metadata and `studentScores` as JSON.
-   `classes`: Linked to `schools` via `schoolId` with cascade delete.
-   `students`: Linked to `classes` via `classId` with cascade delete, includes student profile fields.
-   `schools`: Stores school `name` (unique).
-   `teachers`: Linked to `schools` via `schoolId` with cascade delete, unique `(name, schoolId)` constraint, includes `role` field ("teacher" or "principal").

## External Dependencies

### Frontend

-   **React**: UI framework.
-   **Vite**: Build tool.
-   **Wouter**: Routing.
-   **shadcn/ui, Radix UI, Tailwind CSS**: UI components and styling.
-   **TanStack Query**: Server state management.
-   **React Hook Form, Zod**: Form handling and validation.
-   **jsPDF, jspdf-autotable**: PDF generation.
-   **PostHog**: Analytics.

### Backend

-   **Express.js**: Web server framework.
-   **Drizzle ORM**: ORM for PostgreSQL.
-   **@neondatabase/serverless**: PostgreSQL client.
-   **Zod**: Request validation.

### Development & Build Tools

-   **Vite, PostCSS, Autoprefixer, ESBuild**.