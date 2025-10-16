import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Pencil, Download, FileText, Eye, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";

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

interface ResultsTableProps {
  results: ExamResult[];
  onEdit: (resultId: string) => void;
  onView: (resultId: string) => void;
  onExport: (resultId: string, format: "csv" | "pdf") => void;
  onDelete: (resultId: string) => void;
}

export function ResultsTable({ results, onEdit, onView, onExport, onDelete }: ResultsTableProps) {
  const [exportingId, setExportingId] = useState<string | null>(null);

  const handleExport = (resultId: string, format: "csv" | "pdf") => {
    setExportingId(resultId);
    onExport(resultId, format);
    setTimeout(() => setExportingId(null), 1000);
  };

  const getStudentCount = (studentScores: Record<string, StudentScoreData>) => {
    const presentCount = Object.values(studentScores).filter(s => !s.absent).length;
    const totalCount = Object.keys(studentScores).length;
    return `${presentCount}/${totalCount}`;
  };

  const getPassFailCount = (studentScores: Record<string, StudentScoreData>, totalMarks: number) => {
    let passedCount = 0;
    let failedCount = 0;

    Object.values(studentScores).forEach((scoreData) => {
      if (!scoreData.absent && scoreData.score !== null) {
        const percentage = Math.round((scoreData.score / totalMarks) * 100);
        if (percentage >= 50) {
          passedCount++;
        } else {
          failedCount++;
        }
      }
    });

    return `${passedCount}/${failedCount}`;
  };

  if (results.length === 0) {
    return (
      <div className="text-center py-12 border rounded-lg">
        <FileText className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
        <h3 className="text-lg font-medium mb-2">No results found</h3>
        <p className="text-muted-foreground">
          Try adjusting your filters or create a new result entry
        </p>
      </div>
    );
  }

  return (
    <>
      {/* Mobile Card View */}
      <div className="md:hidden space-y-4">
        {results.map((result) => (
          <Card key={result.id} data-testid={`card-result-${result.id}`}>
            <CardContent className="p-4">
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <Badge variant="secondary" data-testid={`text-grade-${result.id}`}>
                      {result.grade === "Nursery" || result.grade === "Prep" ? result.grade : `Grade ${result.grade}`}
                    </Badge>
                    <span className="text-sm text-muted-foreground" data-testid={`text-date-${result.id}`}>
                      {new Date(result.date).toLocaleDateString()}
                    </span>
                  </div>
                  <h3 className="font-semibold" data-testid={`text-exam-type-${result.id}`}>{result.examType}</h3>
                  <p className="text-sm text-muted-foreground" data-testid={`text-subject-${result.id}`}>
                    {result.subject || "N/A"}
                  </p>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-3 mb-3 text-sm">
                <div>
                  <span className="text-muted-foreground">Total Marks:</span>
                  <p className="font-mono font-medium" data-testid={`text-total-marks-${result.id}`}>
                    {result.totalMarks}
                  </p>
                </div>
                <div>
                  <span className="text-muted-foreground">Students:</span>
                  <p className="font-medium" data-testid={`text-student-count-${result.id}`}>
                    {getStudentCount(result.studentScores)}
                  </p>
                </div>
                <div className="col-span-2">
                  <span className="text-muted-foreground">Pass/Fail:</span>
                  <p className="font-medium" data-testid={`text-pass-fail-${result.id}`}>
                    {getPassFailCount(result.studentScores, result.totalMarks)}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2 pt-3 border-t">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onView(result.id)}
                  data-testid={`button-view-${result.id}`}
                >
                  <Eye className="h-4 w-4 mr-1" />
                  View
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onEdit(result.id)}
                  data-testid={`button-edit-${result.id}`}
                >
                  <Pencil className="h-4 w-4 mr-1" />
                  Edit
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleExport(result.id, "csv")}
                  disabled={exportingId === result.id}
                  data-testid={`button-export-csv-${result.id}`}
                >
                  <Download className="h-4 w-4 mr-1" />
                  CSV
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleExport(result.id, "pdf")}
                  disabled={exportingId === result.id}
                  data-testid={`button-export-pdf-${result.id}`}
                >
                  <FileText className="h-4 w-4 mr-1" />
                  PDF
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onDelete(result.id)}
                  data-testid={`button-delete-${result.id}`}
                >
                  <Trash2 className="h-4 w-4 mr-1" />
                  Delete
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Desktop Table View */}
      <div className="hidden md:block border rounded-lg overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/50">
              <TableHead className="font-semibold">Date</TableHead>
              <TableHead className="font-semibold">Grade</TableHead>
              <TableHead className="font-semibold">Exam Type</TableHead>
              <TableHead className="font-semibold">Subject</TableHead>
              <TableHead className="font-semibold">Total Marks</TableHead>
              <TableHead className="font-semibold">Students</TableHead>
              <TableHead className="font-semibold">Passed/Failed</TableHead>
              <TableHead className="font-semibold text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {results.map((result, index) => (
              <TableRow key={result.id} className={index % 2 === 1 ? "bg-muted/20" : ""}>
                <TableCell data-testid={`text-date-${result.id}`}>
                  {new Date(result.date).toLocaleDateString()}
                </TableCell>
                <TableCell>
                  <Badge variant="secondary" data-testid={`text-grade-${result.id}`}>
                    {result.grade === "Nursery" || result.grade === "Prep" ? result.grade : `Grade ${result.grade}`}
                  </Badge>
                </TableCell>
                <TableCell data-testid={`text-exam-type-${result.id}`}>
                  {result.examType}
                </TableCell>
                <TableCell data-testid={`text-subject-${result.id}`}>
                  {result.subject || "N/A"}
                </TableCell>
                <TableCell className="font-mono" data-testid={`text-total-marks-${result.id}`}>
                  {result.totalMarks}
                </TableCell>
                <TableCell data-testid={`text-student-count-${result.id}`}>
                  {getStudentCount(result.studentScores)}
                </TableCell>
                <TableCell data-testid={`text-pass-fail-${result.id}`}>
                  {getPassFailCount(result.studentScores, result.totalMarks)}
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-2">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => onView(result.id)}
                      data-testid={`button-view-${result.id}`}
                    >
                      <Eye className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => onEdit(result.id)}
                      data-testid={`button-edit-${result.id}`}
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleExport(result.id, "csv")}
                      disabled={exportingId === result.id}
                      data-testid={`button-export-csv-${result.id}`}
                      title="Download CSV"
                    >
                      <Download className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleExport(result.id, "pdf")}
                      disabled={exportingId === result.id}
                      data-testid={`button-export-pdf-${result.id}`}
                      title="Download PDF"
                    >
                      <FileText className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => onDelete(result.id)}
                      data-testid={`button-delete-${result.id}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </>
  );
}
