import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Loader2 } from "lucide-react";

export interface StudentScoreData {
  score: number | null;
  absent: boolean;
}

interface ExamResult {
  id: string;
  date: string;
  grade: string;
  examType: string;
  subject?: string;
  totalMarks: number;
  studentScores: Record<string, StudentScoreData>;
}

interface EditResultDialogProps {
  result: ExamResult | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

interface StudentInfo {
  id: string;
  name: string;
  rollNumber: string;
}

export function EditResultDialog({ result, open, onOpenChange }: EditResultDialogProps) {
  const [scores, setScores] = useState<Record<string, StudentScoreData>>({});
  const [students, setStudents] = useState<StudentInfo[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    if (!result) return;

    // Initialize scores from result
    setScores(result.studentScores);

    // Fetch student details
    const fetchStudents = async () => {
      const studentIds = Object.keys(result.studentScores);
      const studentData: StudentInfo[] = [];

      await Promise.all(
        studentIds.map(async (studentId) => {
          try {
            const response = await fetch(`/api/students/${studentId}`);
            if (response.ok) {
              const student = await response.json();
              studentData.push({
                id: student.id,
                name: student.name,
                rollNumber: student.rollNumber,
              });
            }
          } catch (error) {
            console.error("Failed to fetch student:", error);
          }
        })
      );

      // Sort by roll number
      studentData.sort((a, b) => 
        a.rollNumber.localeCompare(b.rollNumber, undefined, { numeric: true })
      );
      
      setStudents(studentData);
    };

    fetchStudents();
  }, [result]);

  const handleScoreChange = (studentId: string, value: string) => {
    const numValue = value === "" ? null : parseFloat(value);
    
    if (numValue !== null && result) {
      // Cap the value at total marks
      const cappedValue = Math.min(numValue, result.totalMarks);
      setScores((prev) => ({
        ...prev,
        [studentId]: { ...prev[studentId], score: cappedValue },
      }));
    } else {
      setScores((prev) => ({
        ...prev,
        [studentId]: { ...prev[studentId], score: null },
      }));
    }
  };

  const handleAbsentChange = (studentId: string, absent: boolean) => {
    setScores((prev) => ({
      ...prev,
      [studentId]: { ...prev[studentId], absent, score: absent ? null : prev[studentId].score },
    }));
  };

  const handleSave = async () => {
    if (!result) return;

    setIsSaving(true);
    try {
      await apiRequest("PUT", `/api/results/${result.id}`, {
        studentScores: JSON.stringify(scores),
      });

      queryClient.invalidateQueries({ queryKey: ["/api/results"] });

      toast({
        title: "Result updated",
        description: "Student scores have been updated successfully",
      });

      onOpenChange(false);
    } catch (error: any) {
      toast({
        title: "Update failed",
        description: error?.message || "Failed to update result. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  if (!result) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Edit Result</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-4 bg-muted/50 rounded-lg">
            <div>
              <p className="text-sm text-muted-foreground">Date</p>
              <p className="font-medium">{new Date(result.date).toLocaleDateString()}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Grade</p>
              <p className="font-medium">{result.grade}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Exam Type</p>
              <p className="font-medium">{result.examType}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Total Marks</p>
              <p className="font-medium font-mono">{result.totalMarks}</p>
            </div>
          </div>

          <div className="space-y-3">
            <h3 className="font-semibold">Student Scores</h3>
            {students.map((student) => {
              const scoreData = scores[student.id] || { score: null, absent: false };
              return (
                <div
                  key={student.id}
                  className="flex items-center gap-4 p-3 border rounded-lg"
                >
                  <div className="flex-1">
                    <p className="font-medium">{student.name}</p>
                    <p className="text-sm text-muted-foreground">Roll: {student.rollNumber}</p>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2">
                      <Checkbox
                        checked={scoreData.absent}
                        onCheckedChange={(checked) =>
                          handleAbsentChange(student.id, checked as boolean)
                        }
                        data-testid={`checkbox-absent-${student.id}`}
                      />
                      <label className="text-sm">Absent</label>
                    </div>
                    <Input
                      type="number"
                      step="0.5"
                      placeholder="Score"
                      value={scoreData.score ?? ""}
                      onChange={(e) => handleScoreChange(student.id, e.target.value)}
                      disabled={scoreData.absent}
                      className="w-24"
                      data-testid={`input-score-${student.id}`}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isSaving}
            data-testid="button-cancel-edit"
          >
            Cancel
          </Button>
          <Button
            onClick={handleSave}
            disabled={isSaving}
            data-testid="button-save-edit"
          >
            {isSaving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
            Update Result
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
