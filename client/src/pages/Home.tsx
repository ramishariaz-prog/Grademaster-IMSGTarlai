import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ExamParameterForm } from "@/components/ExamParameterForm";
import { StudentScoresList, type StudentScoreData } from "@/components/StudentScoresList";
import { useToast } from "@/hooks/use-toast";
import { useSelectedProfile } from "@/contexts/SelectedProfileContext";
import { BookOpen, ArrowUpDown, SortAsc } from "lucide-react";
import type { Student } from "@shared/schema";
import { posthog } from "@/lib/posthog";

interface ExamParameters {
  date: string;
  grade: string;
  examType: string;
  subject?: string;
  totalMarks: string;
  classId: string;
}

export default function Home() {
  const [examParams, setExamParams] = useState<ExamParameters | null>(null);
  const [scores, setScores] = useState<Record<string, StudentScoreData>>({});
  const [sortBy, setSortBy] = useState<"roll" | "name">("roll");
  const { toast } = useToast();
  const { selectedProfile } = useSelectedProfile();

  const { data: students = [], isLoading: isLoadingStudents } = useQuery<Student[]>({
    queryKey: ["/api/students/class", examParams?.classId],
    enabled: !!examParams?.classId,
  });

  const sortedStudents = [...students].sort((a, b) => {
    if (sortBy === "roll") {
      return a.rollNumber.localeCompare(b.rollNumber, undefined, { numeric: true });
    } else {
      return a.name.localeCompare(b.name);
    }
  });

  const handleParameterSubmit = (data: ExamParameters) => {
    setExamParams(data);
    setScores({});
    toast({
      title: "Student list generated",
      description: "You can now enter scores for each student.",
    });
  };

  const handleScoreChange = (studentId: string, score: number | null, absent: boolean) => {
    setScores((prev) => ({ ...prev, [studentId]: { score, absent } }));
  };

  const handleSaveResults = async () => {
    if (!examParams) return;

    try {
      const response = await fetch("/api/results", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          date: examParams.date,
          grade: examParams.grade,
          examType: examParams.examType,
          subject: examParams.subject || null,
          totalMarks: parseInt(examParams.totalMarks),
          studentScores: JSON.stringify(scores),
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to save results");
      }

      // Track result creation in PostHog
      const studentCount = Object.keys(scores).length;
      const presentCount = Object.values(scores).filter(s => !s.absent).length;
      
      posthog.capture('result_created', {
        grade: examParams.grade,
        examType: examParams.examType,
        subject: examParams.subject || 'N/A',
        totalMarks: parseInt(examParams.totalMarks),
        studentCount: studentCount,
        presentCount: presentCount,
        schoolId: selectedProfile?.school.id,
        schoolName: selectedProfile?.school.name,
        teacherName: selectedProfile?.teacher.name
      });

      toast({
        title: "Results saved successfully",
        description: "All student scores have been recorded.",
      });
      setExamParams(null);
      setScores({});
    } catch (error: any) {
      toast({
        title: "Error saving results",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  if (!selectedProfile) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="border-b">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <BookOpen className="h-8 w-8 text-primary" />
              <div>
                <h1 className="text-2xl font-semibold">Result Compilation Tool</h1>
                <p className="text-sm text-muted-foreground">
                  Manage student exam scores efficiently
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8">
        <Card className="p-8 mb-8">
          <h2 className="text-xl font-semibold mb-6">Enter Exam Details</h2>
          <ExamParameterForm onSubmit={handleParameterSubmit} schoolId={selectedProfile.school.id} />
        </Card>

        {examParams && (
          <div className="mb-8">
            <Card className="p-8">
              <div className="mb-6">
                <h3 className="text-lg font-semibold mb-2">Current Exam</h3>
                <div className="grid grid-cols-2 md:grid-cols-5 gap-4 text-sm">
                  <div>
                    <span className="text-muted-foreground">Date:</span>{" "}
                    <span className="font-medium">
                      {new Date(examParams.date).toLocaleDateString()}
                    </span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Grade:</span>{" "}
                    <span className="font-medium">{examParams.grade}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Type:</span>{" "}
                    <span className="font-medium">{examParams.examType}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Subject:</span>{" "}
                    <span className="font-medium">
                      {examParams.subject || "N/A"}
                    </span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Total Marks:</span>{" "}
                    <span className="font-medium font-mono">
                      {examParams.totalMarks}
                    </span>
                  </div>
                </div>
              </div>

              {isLoadingStudents ? (
                <div className="text-center py-8">
                  <p className="text-muted-foreground">Loading students...</p>
                </div>
              ) : students.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-muted-foreground">
                    No students found in this class.
                  </p>
                </div>
              ) : (
                <>
                  <div className="flex items-center gap-2 mb-4">
                    <span className="text-sm text-muted-foreground">Sort by:</span>
                    <Button
                      variant={sortBy === "roll" ? "default" : "outline"}
                      size="sm"
                      onClick={() => setSortBy("roll")}
                      data-testid="button-sort-roll"
                    >
                      <ArrowUpDown className="h-4 w-4 mr-2" />
                      Roll Number
                    </Button>
                    <Button
                      variant={sortBy === "name" ? "default" : "outline"}
                      size="sm"
                      onClick={() => setSortBy("name")}
                      data-testid="button-sort-name"
                    >
                      <SortAsc className="h-4 w-4 mr-2" />
                      Alphabetical
                    </Button>
                  </div>
                  <StudentScoresList
                    students={sortedStudents}
                    totalMarks={parseInt(examParams.totalMarks)}
                    scores={scores}
                    onScoreChange={handleScoreChange}
                    onSave={handleSaveResults}
                  />
                </>
              )}
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
