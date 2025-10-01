import { useState, useEffect, useMemo } from "react";
import { Card } from "@/components/ui/card";
import { ResultsFilter } from "@/components/ResultsFilter";
import { ResultsTable, type StudentScoreData } from "@/components/ResultsTable";
import { DetailedResultView } from "@/components/DetailedResultView";
import { ConsolidatedExportDialog, type ConsolidatedExportSettings } from "@/components/ConsolidatedExportDialog";
import { useToast } from "@/hooks/use-toast";
import { FileText, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useQuery, useMutation } from "@tanstack/react-query";
import { exportResultToCSV, exportConsolidatedReportCard } from "@/lib/csvExport";
import { exportResultToPDF, exportConsolidatedReportCardToPDF } from "@/lib/pdfExport";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useSelectedProfile } from "@/contexts/SelectedProfileContext";
import type { Class } from "@shared/schema";

interface ExamResult {
  id: string;
  date: string;
  grade: string;
  examType: string;
  subject?: string | null;
  totalMarks: number;
  studentScores: string;
}

interface ParsedExamResult {
  id: string;
  date: string;
  grade: string;
  examType: string;
  subject?: string;
  totalMarks: number;
  studentScores: Record<string, StudentScoreData>;
}

export default function ViewResults() {
  const [filteredResults, setFilteredResults] = useState<ParsedExamResult[]>([]);
  const [selectedResult, setSelectedResult] = useState<ParsedExamResult | null>(null);
  const [detailViewOpen, setDetailViewOpen] = useState(false);
  const [exportDialogOpen, setExportDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [resultToDelete, setResultToDelete] = useState<string | null>(null);
  const { toast } = useToast();
  const { selectedProfile } = useSelectedProfile();

  const { data: results, isLoading } = useQuery<ExamResult[]>({
    queryKey: ["/api/results"],
  });

  const { data: classes = [] } = useQuery<Class[]>({
    queryKey: ["/api/classes", { schoolId: selectedProfile?.school.id }],
    enabled: !!selectedProfile,
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      return await apiRequest("DELETE", `/api/results/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/results"] });
      toast({
        title: "Result deleted",
        description: "The exam result has been deleted successfully",
      });
    },
    onError: () => {
      toast({
        title: "Delete failed",
        description: "Failed to delete the result. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Parse results
  const parsedResults: ParsedExamResult[] = useMemo(() => {
    return results?.map((r) => ({
      ...r,
      subject: r.subject || undefined,
      studentScores: JSON.parse(r.studentScores) as Record<string, StudentScoreData>,
    })) || [];
  }, [results]);

  // Get all student IDs from school's classes
  const schoolStudentIds = useMemo(() => {
    const studentIds = new Set<string>();
    classes.forEach(async (classItem) => {
      // We would need to fetch students per class here, but that's complex
      // For now, we'll just filter by grade
    });
    return studentIds;
  }, [classes]);

  // Filter results to only show those from the teacher's school
  // We filter by matching grades with school's classes
  const schoolFilteredResults = useMemo(() => {
    const schoolGrades = new Set(classes.map(c => c.grade));
    return parsedResults.filter(result => schoolGrades.has(result.grade));
  }, [parsedResults, classes]);

  useEffect(() => {
    setFilteredResults(schoolFilteredResults);
  }, [schoolFilteredResults]);

  const handleFilter = (filters: any) => {
    let results = [...schoolFilteredResults];

    if (filters.date) {
      results = results.filter((r) => r.date === filters.date);
    }
    if (filters.grade) {
      results = results.filter((r) => r.grade === filters.grade);
    }
    if (filters.examType) {
      results = results.filter((r) => r.examType === filters.examType);
    }
    if (filters.subject) {
      results = results.filter((r) => r.subject === filters.subject);
    }

    results.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    setFilteredResults(results);
    toast({
      title: "Filters applied",
      description: `Found ${results.length} result(s)`,
    });
  };

  const handleReset = () => {
    setFilteredResults(schoolFilteredResults);
  };

  const handleView = (resultId: string) => {
    const result = filteredResults.find((r) => r.id === resultId);
    if (result) {
      setSelectedResult(result);
      setDetailViewOpen(true);
    }
  };

  const handleEdit = (resultId: string) => {
    console.log("Edit result:", resultId);
    toast({
      title: "Edit mode",
      description: "Opening result for editing...",
    });
  };

  const handleExport = async (resultId: string, format: "csv" | "pdf") => {
    const result = filteredResults.find((r) => r.id === resultId);
    if (!result) return;

    if (format === "csv") {
      exportResultToCSV(result);
      toast({
        title: "Export successful",
        description: "Result exported to CSV file",
      });
    } else if (format === "pdf") {
      try {
        await exportResultToPDF(result);
        toast({
          title: "Export successful",
          description: "Result exported to PDF file",
        });
      } catch (error) {
        toast({
          title: "Export failed",
          description: "Failed to export PDF. Please try again.",
          variant: "destructive",
        });
      }
    }
  };

  const handleExportAll = () => {
    if (filteredResults.length === 0) {
      toast({
        title: "No results to export",
        description: "Please add some results first",
        variant: "destructive",
      });
      return;
    }

    setExportDialogOpen(true);
  };

  const handleExportWithSettings = async (settings: ConsolidatedExportSettings) => {
    try {
      if (settings.format === "pdf") {
        await exportConsolidatedReportCardToPDF(parsedResults, settings);
        toast({
          title: "Export successful",
          description: "Consolidated report exported to PDF file",
        });
      } else {
        const success = exportConsolidatedReportCard(parsedResults, settings);
        if (success) {
          toast({
            title: "Export successful",
            description: `Consolidated report card exported to CSV successfully`,
          });
        } else {
          toast({
            title: "Export failed",
            description: "No results found for the selected grade, assessment type, and subjects. Please add results for these criteria first.",
            variant: "destructive",
          });
        }
      }
    } catch (error) {
      toast({
        title: "Export failed",
        description: "Failed to export consolidated report. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleDelete = (resultId: string) => {
    setResultToDelete(resultId);
    setDeleteDialogOpen(true);
  };

  const handleConfirmDelete = () => {
    if (resultToDelete) {
      deleteMutation.mutate(resultToDelete);
      setDeleteDialogOpen(false);
      setResultToDelete(null);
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
              <FileText className="h-8 w-8 text-primary" />
              <div>
                <h1 className="text-2xl font-semibold">View & Export Results</h1>
                <p className="text-sm text-muted-foreground">
                  Filter, view, and export compiled result sheets
                </p>
              </div>
            </div>
            <Button onClick={handleExportAll} data-testid="button-export-consolidated">
              <Download className="h-4 w-4 mr-2" />
              Export Consolidated
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8 space-y-8">
        <ResultsFilter onFilter={handleFilter} onReset={handleReset} />

        <Card className="p-6">
          <div className="mb-6">
            <h2 className="text-xl font-semibold">Results</h2>
            <p className="text-sm text-muted-foreground">
              {isLoading ? "Loading..." : `Showing ${filteredResults.length} result(s)`}
            </p>
          </div>
          {!isLoading && (
            <ResultsTable
              results={filteredResults}
              onEdit={handleEdit}
              onView={handleView}
              onExport={handleExport}
              onDelete={handleDelete}
            />
          )}
        </Card>

        <DetailedResultView
          result={selectedResult}
          open={detailViewOpen}
          onClose={() => {
            setDetailViewOpen(false);
            setSelectedResult(null);
          }}
        />

        <ConsolidatedExportDialog
          open={exportDialogOpen}
          onOpenChange={setExportDialogOpen}
          onExport={handleExportWithSettings}
        />

        <AlertDialog
          open={deleteDialogOpen}
          onOpenChange={(open) => {
            setDeleteDialogOpen(open);
            if (!open) setResultToDelete(null);
          }}
        >
          <AlertDialogContent data-testid="dialog-delete-confirmation">
            <AlertDialogHeader>
              <AlertDialogTitle>Delete Result</AlertDialogTitle>
              <AlertDialogDescription>
                Are you sure you want to delete this exam result? This action cannot be undone and will permanently remove all student scores for this exam.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel data-testid="button-cancel-delete">Cancel</AlertDialogCancel>
              <AlertDialogAction
                onClick={handleConfirmDelete}
                data-testid="button-confirm-delete"
                className="bg-destructive text-destructive-foreground"
              >
                Delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </div>
  );
}
