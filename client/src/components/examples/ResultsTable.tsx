import { ResultsTable, type StudentScoreData } from '../ResultsTable'

const mockResults = [
  {
    id: "1",
    date: "2025-01-15",
    grade: "5",
    examType: "Monthly Assessment",
    subject: "Math",
    totalMarks: 100,
    studentScores: {
      "1": { score: 85, absent: false },
      "2": { score: 92, absent: false },
      "3": { score: null, absent: true },
      "4": { score: 88, absent: false },
      "5": { score: 95, absent: false },
    } as Record<string, StudentScoreData>,
  },
  {
    id: "2",
    date: "2025-01-10",
    grade: "Nursery",
    examType: "Spelling Bee",
    totalMarks: 50,
    studentScores: {
      "1": { score: 45, absent: false },
      "2": { score: 48, absent: false },
      "3": { score: 42, absent: false },
    } as Record<string, StudentScoreData>,
  },
];

export default function ResultsTableExample() {
  return (
    <div className="p-6">
      <ResultsTable 
        results={mockResults}
        onEdit={(id) => console.log('Edit result:', id)}
        onView={(id) => console.log('View result:', id)}
        onExport={(id, format) => console.log('Export result:', id, format)}
      />
    </div>
  )
}
