import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { CheckCircle2, Circle, UserX } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface StudentScoreCardProps {
  studentId: string;
  studentName: string;
  totalMarks: number;
  initialScore?: number;
  initialAbsent?: boolean;
  onScoreChange: (studentId: string, score: number | null, absent: boolean) => void;
}

export function StudentScoreCard({
  studentId,
  studentName,
  totalMarks,
  initialScore,
  initialAbsent = false,
  onScoreChange,
}: StudentScoreCardProps) {
  const [score, setScore] = useState<string>(initialScore?.toString() || "");
  const [isAbsent, setIsAbsent] = useState(initialAbsent);
  const [isFocused, setIsFocused] = useState(false);

  const handleScoreChange = (value: string) => {
    if (value === "") {
      setScore("");
      return;
    }
    
    const numValue = parseFloat(value);
    if (isNaN(numValue) || numValue < 0) {
      return;
    }
    
    const clampedValue = Math.min(numValue, totalMarks);
    setScore(clampedValue.toString());
    onScoreChange(studentId, clampedValue, false);
  };

  const handleAbsentToggle = () => {
    const newAbsentState = !isAbsent;
    setIsAbsent(newAbsentState);
    if (newAbsentState) {
      setScore("");
      onScoreChange(studentId, null, true);
    } else {
      onScoreChange(studentId, null, false);
    }
  };

  const isValid = (score !== "" && parseFloat(score) >= 0 && parseFloat(score) <= totalMarks) || isAbsent;
  const isSubmitted = isValid && !isFocused;

  return (
    <Card className="p-6 hover-elevate">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-3 flex-1">
          {isSubmitted ? (
            <CheckCircle2 className="h-5 w-5 text-chart-2 flex-shrink-0" data-testid={`icon-submitted-${studentId}`} />
          ) : (
            <Circle className="h-5 w-5 text-muted-foreground flex-shrink-0" data-testid={`icon-pending-${studentId}`} />
          )}
          <span className="text-lg font-medium" data-testid={`text-student-name-${studentId}`}>
            {studentName}
          </span>
          {isAbsent && (
            <Badge variant="secondary" className="flex-shrink-0">
              Absent
            </Badge>
          )}
        </div>
        <div className="flex items-center gap-3 flex-shrink-0">
          {!isAbsent && (
            <>
              <Input
                type="number"
                min="0"
                max={totalMarks}
                step="0.5"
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
            </>
          )}
          <Button
            variant={isAbsent ? "destructive" : "outline"}
            size="icon"
            onClick={handleAbsentToggle}
            data-testid={`button-absent-${studentId}`}
          >
            <UserX className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </Card>
  );
}
