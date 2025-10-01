import { useState } from 'react'
import { StudentScoresList, type StudentScoreData } from '../StudentScoresList'

const mockStudents = [
  { id: "1", name: "Ahmed Hassan" },
  { id: "2", name: "Fatima Noor" },
  { id: "3", name: "Muhammad Bilal" },
  { id: "4", name: "Ayesha Khan" },
  { id: "5", name: "Ali Raza" },
  { id: "6", name: "Zainab Ahmed" },
];

export default function StudentScoresListExample() {
  const [scores, setScores] = useState<Record<string, StudentScoreData>>({
    "1": { score: 85, absent: false },
    "2": { score: 92, absent: false },
    "3": { score: null, absent: true },
  });

  const handleScoreChange = (studentId: string, score: number | null, absent: boolean) => {
    setScores(prev => ({ ...prev, [studentId]: { score, absent } }));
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
