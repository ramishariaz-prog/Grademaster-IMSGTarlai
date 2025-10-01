import { StudentScoreCard } from '../StudentScoreCard'

export default function StudentScoreCardExample() {
  return (
    <div className="p-6 space-y-4">
      <StudentScoreCard 
        studentId="1"
        studentName="Ahmed Hassan"
        totalMarks={100}
        onScoreChange={(id, score) => console.log(`Student ${id} scored ${score}`)}
      />
      <StudentScoreCard 
        studentId="2"
        studentName="Fatima Noor"
        totalMarks={100}
        initialScore={85}
        onScoreChange={(id, score) => console.log(`Student ${id} scored ${score}`)}
      />
    </div>
  )
}
