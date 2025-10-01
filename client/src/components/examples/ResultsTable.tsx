import { ResultsTable } from '../ResultsTable'

const mockResults = [
  {
    id: "1",
    date: "2025-01-15",
    grade: "5",
    examType: "Monthly Assessment",
    subject: "Mathematics",
    totalMarks: 100,
    studentScores: {
      "1": 85,
      "2": 92,
      "3": 78,
      "4": 88,
      "5": 95,
    } as Record<string, number>,
  },
  {
    id: "2",
    date: "2025-01-10",
    grade: "5",
    examType: "Spelling Bee",
    totalMarks: 50,
    studentScores: {
      "1": 45,
      "2": 48,
      "3": 42,
    } as Record<string, number>,
  },
];

export default function ResultsTableExample() {
  return (
    <div className="p-6">
      <ResultsTable 
        results={mockResults}
        onEdit={(id) => console.log('Edit result:', id)}
        onExport={(id, format) => console.log('Export result:', id, format)}
      />
    </div>
  )
}
