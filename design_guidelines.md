# Design Guidelines: Teacher Result Compilation Tool

## Design Approach
**System Selected**: Material Design with educational context adaptations
**Rationale**: Data-heavy productivity tool requiring clear forms, efficient workflows, and robust table displays. Material Design provides excellent form components, data tables, and familiar patterns that reduce cognitive load for teachers.

**Core Principle**: Clarity over decoration - every element serves the workflow.

---

## Color Palette

**Light Mode (Primary)**
- Primary: 210 85% 45% (Professional blue - trust and focus)
- Primary Hover: 210 85% 38%
- Secondary: 150 60% 45% (Success green for completed tasks)
- Background: 0 0% 98%
- Surface: 0 0% 100%
- Border: 220 15% 88%
- Text Primary: 220 20% 15%
- Text Secondary: 220 15% 45%

**Dark Mode**
- Primary: 210 75% 55%
- Background: 220 18% 12%
- Surface: 220 16% 16%
- Border: 220 12% 25%
- Text Primary: 0 0% 95%

**Semantic Colors**
- Error: 0 70% 50%
- Warning: 35 85% 55%
- Success: 150 60% 45%

---

## Typography

**Font Families**
- Primary: 'Inter' (Google Fonts) - Clean, highly legible for forms and data
- Monospace: 'JetBrains Mono' - For numeric data (scores, marks)

**Scale**
- Heading 1: text-3xl font-semibold (Dashboard titles)
- Heading 2: text-2xl font-semibold (Section headers)
- Heading 3: text-xl font-medium (Card titles)
- Body: text-base font-normal
- Label: text-sm font-medium (Form labels)
- Caption: text-xs (Helper text, metadata)

---

## Layout System

**Spacing Units**: 4, 6, 8, 12, 16 (p-4, gap-6, mb-8, py-12, mt-16)
- Consistent padding: p-6 for cards, p-8 for modals
- Form spacing: gap-6 between fields, gap-4 within field groups
- Section spacing: mb-8 between major sections

**Container Strategy**
- Max width: max-w-7xl mx-auto (dashboard content)
- Form containers: max-w-4xl
- Modal width: max-w-2xl
- Side panels: w-80 or w-96

**Grid Layouts**
- Form fields: grid-cols-1 md:grid-cols-2 lg:grid-cols-3
- Student cards: grid-cols-1 md:grid-cols-2 lg:grid-cols-3
- Dashboard stats: grid-cols-2 md:grid-cols-4

---

## Component Library

### Navigation
- **Top Bar**: Full-width, bg-white dark:bg-surface, border-b
  - Logo/Title left
  - Navigation tabs center
  - User profile/settings right
  - Height: h-16, items-center, px-6

### Forms
- **Input Fields**: 
  - Border: border-2 border-gray-300 focus:border-primary
  - Padding: px-4 py-2.5
  - Rounded: rounded-lg
  - Dark mode: bg-surface border-border text-white
  
- **Select/Dropdowns**:
  - Same styling as inputs
  - Chevron icon (Heroicons)
  - Options: hover:bg-gray-100 dark:hover:bg-gray-700

- **Date Picker**: Native input[type="date"] styled consistently

- **Labels**: text-sm font-medium mb-2 text-gray-700 dark:text-gray-300

### Buttons
- **Primary**: bg-primary text-white px-6 py-2.5 rounded-lg font-medium
- **Secondary**: bg-white border-2 border-primary text-primary
- **Outline**: border border-gray-300 hover:bg-gray-50
- States: hover:opacity-90, active:opacity-80, disabled:opacity-50

### Data Display

- **Student List Cards**:
  - bg-white dark:bg-surface rounded-xl border p-6
  - Student name: text-lg font-medium
  - Input field for score: w-24 text-center font-mono
  - Status indicator: colored dot (green=submitted, gray=pending)

- **Results Table**:
  - Striped rows: odd:bg-gray-50 dark:odd:bg-gray-800/50
  - Header: bg-gray-100 dark:bg-gray-800 font-semibold sticky top-0
  - Cell padding: px-6 py-4
  - Borders: border-b border-gray-200 dark:border-gray-700

- **Stats Cards** (Dashboard):
  - Rounded-xl with shadow-sm
  - Icon top-left (Heroicons, size-8, colored)
  - Large number: text-3xl font-bold font-mono
  - Label below: text-sm text-gray-600

### Modals & Overlays
- Backdrop: bg-black/50
- Modal: bg-white dark:bg-surface rounded-xl shadow-2xl p-8
- Close button: top-right, rounded-full hover:bg-gray-100

### Action Buttons & Icons
- Edit: Pencil icon (Heroicons) with tooltip
- Delete: Trash icon, red on hover
- Export: Download icon, primary color
- Icon size: w-5 h-5, stroke-width-2

---

## Key User Flows

### Flow 1: Enter New Result
1. Large, prominent form at top with parameter selection
2. "Generate Student List" button appears when all fields filled
3. Student cards grid displays (3 columns on desktop)
4. Quick "Save All" button at bottom, always visible (sticky)

### Flow 2: View/Edit Results
1. Filter panel: bg-gray-50 dark:bg-gray-800/50 rounded-lg p-6
2. Results table below with edit icons per row
3. Edit opens inline or modal with pre-filled values
4. Export button top-right (CSV/PDF options in dropdown)

### Flow 3: Dashboard Overview
1. Stats cards row: Total Exams, Students, Subjects, Recent Activity
2. Recent results table preview
3. Quick action buttons: "Add New Result", "View All Results"

---

## Accessibility & States

- **Focus States**: ring-2 ring-primary ring-offset-2
- **Error States**: border-red-500, text-red-600, shake animation
- **Loading**: Spinner (Heroicons) + "Loading..." text
- **Empty States**: Centered illustration placeholder + helper text
- **Validation**: Real-time for score inputs (max = total marks)

---

## Icons
**Library**: Heroicons (CDN) - outline style for UI, solid for emphasis
- Academic Cap (dashboard header)
- Calendar (date fields)
- User Group (student list)
- Document Text (results/reports)
- Pencil (edit)
- Check Circle (success states)

---

## Special Considerations

**Score Entry UX**:
- Large, clear numeric input with stepper buttons (± icons)
- Instant validation showing score/total (e.g., "45/50")
- Visual feedback: green checkmark when valid, red border if invalid

**Pakistani Names Context**:
- Ensure adequate character width for longer names
- Respectful display with proper capitalization

**Export Feature**:
- Dropdown with options: "Export as PDF", "Export as CSV"
- Include school/teacher name, date range in exported file
- Print-friendly PDF layout with school header

**Responsive Breakpoints**:
- Mobile: Single column forms, stacked student cards
- Tablet: 2-column layout
- Desktop: Full 3-column grid, side-by-side panels

---

## Animation Guidelines
**Minimal & Purposeful**:
- Form field focus: 150ms ease transition
- Modal enter/exit: 200ms fade + scale
- Success feedback: gentle bounce on save
- NO decorative animations, scroll effects, or transitions