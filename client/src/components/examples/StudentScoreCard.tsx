import { StudentScoreCard } from '../StudentScoreCard'

export default function StudentScoreCardExample() {
  return (
    <div className="p-6 space-y-4">
      <StudentScoreCard 
        studentId="1"
        studentName="Ahmed Hassan"
        totalMarks={100}
        onScoreChange={(id, score, absent) => console.log(`Student ${id}`, { score, absent })}
      />
      <StudentScoreCard 
        studentId="2"
        studentName="Fatima Noor"
        totalMarks={100}
        initialScore={85}
        onScoreChange={(id, score, absent) => console.log(`Student ${id}`, { score, absent })}
      />
      <StudentScoreCard 
        studentId="3"
        studentName="Muhammad Bilal"
        totalMarks={100}
        initialAbsent={true}
        onScoreChange={(id, score, absent) => console.log(`Student ${id}`, { score, absent })}
      />
    </div>
  )
}
