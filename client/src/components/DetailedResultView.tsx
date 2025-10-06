import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { calculatePercentage, calculateGrade } from "@/lib/students";
import { ArrowUpDown } from "lucide-react";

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

interface DetailedResultViewProps {
  result: ExamResult | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

interface StudentResult {
  id: string;
  name: string;
  score: number | null;
  absent: boolean;
  percentage: number | null;
  grade: string | null;
  position: number | null;
}

export function DetailedResultView({ result, open, onOpenChange }: DetailedResultViewProps) {
  const [sortBy, setSortBy] = useState<"rollNumber" | "score" | "name">("rollNumber");
  const [studentNames, setStudentNames] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!result) return;

    const fetchStudentNames = async () => {
      const names: Record<string, string> = {};
      const studentIds = Object.keys(result.studentScores);

      await Promise.all(
        studentIds.map(async (studentId) => {
          try {
            const response = await fetch(`/api/students/${studentId}`);
            if (response.ok) {
              const student = await response.json();
              names[studentId] = student.name;
            } else {
              names[studentId] = `Student ${studentId.slice(0, 8)}`;
            }
          } catch {
            names[studentId] = `Student ${studentId.slice(0, 8)}`;
          }
        })
      );

      setStudentNames(names);
    };

    fetchStudentNames();
  }, [result]);

  if (!result) return null;

  const studentResults: StudentResult[] = Object.entries(result.studentScores).map(([studentId, scoreData]) => {
    const studentName = studentNames[studentId] || `Student ${studentId.slice(0, 8)}`;

    const percentage = scoreData.absent || scoreData.score === null
      ? null
      : calculatePercentage(scoreData.score, result.totalMarks);
    
    const grade = percentage !== null ? calculateGrade(percentage) : null;

    return {
      id: studentId,
      name: studentName,
      score: scoreData.score,
      absent: scoreData.absent,
      percentage,
      grade,
      position: null,
    };
  });

  const presentStudents = studentResults
    .filter((s) => !s.absent && s.score !== null)
    .sort((a, b) => (b.score || 0) - (a.score || 0));

  presentStudents.forEach((student, index) => {
    const matchingStudent = studentResults.find((s) => s.id === student.id);
    if (matchingStudent) {
      matchingStudent.position = index + 1;
    }
  });

  const classAverage = presentStudents.length > 0
    ? Math.round(
        presentStudents.reduce((sum, s) => sum + (s.percentage || 0), 0) / presentStudents.length
      )
    : 0;

  let sortedResults = [...studentResults];
  if (sortBy === "rollNumber") {
    sortedResults.sort((a, b) => parseInt(a.id) - parseInt(b.id));
  } else if (sortBy === "score") {
    sortedResults.sort((a, b) => {
      if (a.absent && !b.absent) return 1;
      if (!a.absent && b.absent) return -1;
      if (a.score === null && b.score !== null) return 1;
      if (a.score !== null && b.score === null) return -1;
      return (b.score || 0) - (a.score || 0);
    });
  } else if (sortBy === "name") {
    sortedResults.sort((a, b) => a.name.localeCompare(b.name));
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl">Detailed Results</DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-4 bg-muted/50 rounded-lg">
            <div>
              <p className="text-sm text-muted-foreground">Date</p>
              <p className="font-medium">{new Date(result.date).toLocaleDateString()}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Grade</p>
              <p className="font-medium">{result.grade === "Nursery" || result.grade === "Prep" ? result.grade : `Grade ${result.grade}`}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Exam Type</p>
              <p className="font-medium">{result.examType}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Subject</p>
              <p className="font-medium">{result.subject || "N/A"}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Total Marks</p>
              <p className="font-medium font-mono">{result.totalMarks}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Present Students</p>
              <p className="font-medium">{presentStudents.length}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Class Average</p>
              <p className="font-medium font-mono">{classAverage}%</p>
            </div>
          </div>

          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold">Student Results</h3>
            <div className="flex items-center gap-2">
              <ArrowUpDown className="h-4 w-4 text-muted-foreground" />
              <Select value={sortBy} onValueChange={(value: "rollNumber" | "score" | "name") => setSortBy(value)}>
                <SelectTrigger className="w-[180px]" data-testid="select-sort-by">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="rollNumber">Sort by Roll Number</SelectItem>
                  <SelectItem value="score">Sort by Score</SelectItem>
                  <SelectItem value="name">Sort Alphabetically</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="border rounded-lg overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead className="font-semibold">Position</TableHead>
                  <TableHead className="font-semibold">Student Name</TableHead>
                  <TableHead className="font-semibold text-center">Score</TableHead>
                  <TableHead className="font-semibold text-center">Percentage</TableHead>
                  <TableHead className="font-semibold text-center">Grade</TableHead>
                  <TableHead className="font-semibold text-center">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sortedResults.map((student, index) => (
                  <TableRow key={student.id} className={index % 2 === 1 ? "bg-muted/20" : ""}>
                    <TableCell className="font-mono font-medium" data-testid={`text-position-${student.id}`}>
                      {student.position || "-"}
                    </TableCell>
                    <TableCell className="font-medium" data-testid={`text-name-${student.id}`}>
                      {student.name}
                    </TableCell>
                    <TableCell className="text-center font-mono" data-testid={`text-score-${student.id}`}>
                      {student.absent ? "-" : student.score !== null ? `${student.score}/${result.totalMarks}` : "-"}
                    </TableCell>
                    <TableCell className="text-center font-mono" data-testid={`text-percentage-${student.id}`}>
                      {student.percentage !== null ? `${student.percentage}%` : "-"}
                    </TableCell>
                    <TableCell className="text-center" data-testid={`text-grade-${student.id}`}>
                      {student.grade ? (
                        <Badge
                          variant={
                            student.grade === "A+" || student.grade === "A"
                              ? "default"
                              : student.grade === "B" || student.grade === "C"
                              ? "secondary"
                              : "destructive"
                          }
                        >
                          {student.grade}
                        </Badge>
                      ) : (
                        "-"
                      )}
                    </TableCell>
                    <TableCell className="text-center" data-testid={`text-status-${student.id}`}>
                      {student.absent ? (
                        <Badge variant="secondary">Absent</Badge>
                      ) : (
                        <Badge variant="outline" className="text-chart-2 border-chart-2">Present</Badge>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
