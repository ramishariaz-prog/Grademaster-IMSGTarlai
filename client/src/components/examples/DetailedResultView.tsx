import { useState } from 'react'
import { DetailedResultView, type StudentScoreData } from '../DetailedResultView'
import { Button } from '@/components/ui/button'

const mockResult = {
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
    "6": { score: 78, absent: false },
    "7": { score: 90, absent: false },
    "8": { score: 82, absent: false },
    "9": { score: 87, absent: false },
    "10": { score: 91, absent: false },
    "11": { score: 84, absent: false },
    "12": { score: 89, absent: false },
    "13": { score: 86, absent: false },
    "14": { score: 94, absent: false },
    "15": { score: 88, absent: false },
  } as Record<string, StudentScoreData>,
};

export default function DetailedResultViewExample() {
  const [open, setOpen] = useState(false)

  return (
    <div className="p-6">
      <Button onClick={() => setOpen(true)}>View Detailed Results</Button>
      <DetailedResultView 
        result={mockResult}
        open={open}
        onClose={() => setOpen(false)}
      />
    </div>
  )
}
