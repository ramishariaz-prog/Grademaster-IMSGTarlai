import { useState } from 'react'
import { StudentScoresList } from '../StudentScoresList'

const mockStudents = [
  { id: "1", name: "Ahmed Hassan" },
  { id: "2", name: "Fatima Noor" },
  { id: "3", name: "Muhammad Bilal" },
  { id: "4", name: "Ayesha Khan" },
  { id: "5", name: "Ali Raza" },
  { id: "6", name: "Zainab Ahmed" },
];

export default function StudentScoresListExample() {
  const [scores, setScores] = useState<Record<string, number>>({
    "1": 85,
    "2": 92,
  });

  const handleScoreChange = (studentId: string, score: number) => {
    setScores(prev => ({ ...prev, [studentId]: score }));
  };

  return (
    <div className="p-6">
      <StudentScoresList 
        students={mockStudents}
        totalMarks={100}
        scores={scores}
        onScoreChange={handleScoreChange}
        onSave={() => console.log('Saving results:', scores)}
      />
    </div>
  )
}
