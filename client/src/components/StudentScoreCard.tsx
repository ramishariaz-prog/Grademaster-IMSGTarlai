import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { CheckCircle2, Circle } from "lucide-react";

interface StudentScoreCardProps {
  studentId: string;
  studentName: string;
  totalMarks: number;
  initialScore?: number;
  onScoreChange: (studentId: string, score: number) => void;
}

export function StudentScoreCard({
  studentId,
  studentName,
  totalMarks,
  initialScore,
  onScoreChange,
}: StudentScoreCardProps) {
  const [score, setScore] = useState<string>(initialScore?.toString() || "");
  const [isFocused, setIsFocused] = useState(false);

  const handleScoreChange = (value: string) => {
    setScore(value);
    const numValue = parseInt(value);
    if (!isNaN(numValue) && numValue >= 0 && numValue <= totalMarks) {
      onScoreChange(studentId, numValue);
    }
  };

  const isValid = score !== "" && parseInt(score) >= 0 && parseInt(score) <= totalMarks;
  const isSubmitted = isValid && !isFocused;

  return (
    <Card className="p-6 hover-elevate">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 flex-1">
          {isSubmitted ? (
            <CheckCircle2 className="h-5 w-5 text-chart-2 flex-shrink-0" data-testid={`icon-submitted-${studentId}`} />
          ) : (
            <Circle className="h-5 w-5 text-muted-foreground flex-shrink-0" data-testid={`icon-pending-${studentId}`} />
          )}
          <span className="text-lg font-medium" data-testid={`text-student-name-${studentId}`}>
            {studentName}
          </span>
        </div>
        <div className="flex items-center gap-3 flex-shrink-0">
          <Input
            type="number"
            min="0"
            max={totalMarks}
            value={score}
            onChange={(e) => handleScoreChange(e.target.value)}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            placeholder="0"
            className="w-24 text-center font-mono text-lg"
            data-testid={`input-score-${studentId}`}
          />
          <span className="text-sm text-muted-foreground font-mono">
            / {totalMarks}
          </span>
        </div>
      </div>
    </Card>
  );
}
