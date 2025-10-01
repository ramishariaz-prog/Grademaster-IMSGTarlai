import { StudentScoreCard } from "./StudentScoreCard";
import { Button } from "@/components/ui/button";
import { Save } from "lucide-react";

interface Student {
  id: string;
  name: string;
}

export interface StudentScoreData {
  score: number | null;
  absent: boolean;
}

interface StudentScoresListProps {
  students: Student[];
  totalMarks: number;
  scores: Record<string, StudentScoreData>;
  onScoreChange: (studentId: string, score: number | null, absent: boolean) => void;
  onSave: () => void;
}

export function StudentScoresList({
  students,
  totalMarks,
  scores,
  onScoreChange,
  onSave,
}: StudentScoresListProps) {
  const allScoresEntered = students.every((student) => {
    const scoreData = scores[student.id];
    return scoreData && (scoreData.absent || (scoreData.score !== null && scoreData.score >= 0));
  });

  const enteredCount = students.filter((student) => {
    const scoreData = scores[student.id];
    return scoreData && (scoreData.absent || (scoreData.score !== null && scoreData.score >= 0));
  }).length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-semibold">Student Scores</h2>
        <span className="text-sm text-muted-foreground">
          {enteredCount} / {students.length} entered
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {students.map((student) => {
          const scoreData = scores[student.id];
          return (
            <StudentScoreCard
              key={student.id}
              studentId={student.id}
              studentName={student.name}
              totalMarks={totalMarks}
              initialScore={scoreData?.score ?? undefined}
              initialAbsent={scoreData?.absent ?? false}
              onScoreChange={onScoreChange}
            />
          );
        })}
      </div>

      <div className="sticky bottom-0 bg-background pt-4 pb-2 border-t">
        <Button
          onClick={onSave}
          disabled={!allScoresEntered}
          className="w-full md:w-auto"
          data-testid="button-save-results"
        >
          <Save className="h-4 w-4 mr-2" />
          Save All Results
        </Button>
      </div>
    </div>
  );
}
