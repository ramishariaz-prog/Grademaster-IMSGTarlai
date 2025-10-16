import { useState, useEffect, useMemo } from "react";
import { Card } from "@/components/ui/card";
import { ResultsFilter } from "@/components/ResultsFilter";
import { ResultsTable, type StudentScoreData } from "@/components/ResultsTable";
import { DetailedResultView } from "@/components/DetailedResultView";
import { EditResultDialog } from "@/components/EditResultDialog";
import { ConsolidatedExportDialog, type ConsolidatedExportSettings } from "@/components/ConsolidatedExportDialog";
import { useToast } from "@/hooks/use-toast";
import { FileText, Download, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useQuery, useMutation } from "@tanstack/react-query";
import { exportResultToCSV, exportConsolidatedReportCard } from "@/lib/csvExport";
import { exportResultToPDF, exportConsolidatedReportCardToPDF } from "@/lib/pdfExport";
import { posthog } from "@/lib/posthog";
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
  const [editDialogOpen, setEditDialogOpen] = useState(false);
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
    select: (data) => {
      // Principals can see all classes, teachers only see their assigned class
      if (selectedProfile?.teacherRole === "principal") {
        return data;
      }
      return data.filter(c => c.id === selectedProfile?.classId);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      return await apiRequest("DELETE", `/api/results/${id}`);
    },
    onSuccess: (data, id) => {
      const deletedResult = parsedResults.find(r => r.id === id);
      if (deletedResult) {
        posthog.capture('result_deleted', {
          resultId: id,
          grade: deletedResult.grade,
          examType: deletedResult.examType,
          subject: deletedResult.subject || 'N/A',
          studentCount: Object.keys(deletedResult.studentScores).length
        });
      }
      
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
  const { data: allSchoolStudents = [] } = useQuery<any[]>({
    queryKey: ["/api/students/school", selectedProfile?.school.id],
    queryFn: async () => {
      const studentPromises = classes.map(async (classItem) => {
        const response = await fetch(`/api/students/class/${classItem.id}`);
        if (!response.ok) return [];
        return await response.json();
      });
      const studentArrays = await Promise.all(studentPromises);
      return studentArrays.flat();
    },
    enabled: !!selectedProfile && classes.length > 0,
  });

  const schoolStudentIds = useMemo(() => {
    return new Set(allSchoolStudents.map((s: any) => s.id));
  }, [allSchoolStudents]);

  // Get available grades from classes
  const availableGrades = useMemo(() => {
    if (!classes || classes.length === 0) return [];
    return Array.from(new Set(classes.map(c => c.grade))).sort((a, b) => {
      const numA = parseInt(a);
      const numB = parseInt(b);
      if (!isNaN(numA) && !isNaN(numB)) {
        return numA - numB;
      }
      return a.localeCompare(b);
    });
  }, [classes]);

  // Filter results to only show those that contain students from this specific class
  const schoolFilteredResults = useMemo(() => {
    if (schoolStudentIds.size === 0) {
      // If no students yet, return empty array
      return [];
    }
    
    // Filter by checking if any student in the result is from this class
    return parsedResults.filter(result => {
      const resultStudentIds = Object.keys(result.studentScores);
      return resultStudentIds.some(studentId => schoolStudentIds.has(studentId));
    });
  }, [parsedResults, schoolStudentIds]);

  // Get recent results (last 10)
  const recentResults = useMemo(() => {
    return [...schoolFilteredResults]
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 10);
  }, [schoolFilteredResults]);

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

    posthog.capture('results_filtered', {
      filterDate: !!filters.date,
      filterGrade: !!filters.grade,
      filterSubject: !!filters.subject,
      filterExamType: !!filters.examType,
      totalFilters: [filters.date, filters.grade, filters.subject, filters.examType].filter(Boolean).length,
      resultsCount: results.length
    });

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
      // Track result view in PostHog
      posthog.capture('result_viewed', {
        resultId: result.id,
        grade: result.grade,
        examType: result.examType,
        subject: result.subject || 'N/A',
        totalMarks: result.totalMarks,
        studentCount: Object.keys(result.studentScores).length
      });
      
      setSelectedResult(result);
      setDetailViewOpen(true);
    }
  };

  const handleEdit = (resultId: string) => {
    const result = filteredResults.find((r) => r.id === resultId);
    if (result) {
      setSelectedResult(result);
      setEditDialogOpen(true);
    }
  };

  const handleExport = async (resultId: string, format: "csv" | "pdf") => {
    const result = filteredResults.find((r) => r.id === resultId);
    if (!result) return;

    try {
      if (format === "csv") {
        await exportResultToCSV(result);
        
        // Track export in PostHog
        posthog.capture('result_exported', {
          format: 'CSV',
          resultId: result.id,
          grade: result.grade,
          examType: result.examType,
          subject: result.subject || 'N/A',
          studentCount: Object.keys(result.studentScores).length
        });
        
        toast({
          title: "Export successful",
          description: "Result exported to CSV file",
        });
      } else if (format === "pdf") {
        await exportResultToPDF(result);
        
        // Track export in PostHog
        posthog.capture('result_exported', {
          format: 'PDF',
          resultId: result.id,
          grade: result.grade,
          examType: result.examType,
          subject: result.subject || 'N/A',
          studentCount: Object.keys(result.studentScores).length
        });
        
        toast({
          title: "Export successful",
          description: "Result exported to PDF file",
        });
      }
    } catch (error) {
      toast({
        title: "Export failed",
        description: "Failed to export. Please try again.",
        variant: "destructive",
      });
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
        await exportConsolidatedReportCardToPDF(schoolFilteredResults, settings);
        
        posthog.capture('consolidated_export_generated', {
          format: 'PDF',
          reportType: settings.reportType,
          grade: settings.grade,
          sections: settings.sections?.join(', ') || 'All',
          examType: settings.examType,
          subjectCount: settings.subjects?.length || 0,
          subjects: settings.subjects?.join(', ') || 'N/A'
        });
        
        toast({
          title: "Export successful",
          description: "Consolidated report exported to PDF file",
        });
      } else {
        const success = await exportConsolidatedReportCard(schoolFilteredResults, settings);
        if (success) {
          posthog.capture('consolidated_export_generated', {
            format: 'CSV',
            reportType: settings.reportType,
            grade: settings.grade,
            sections: settings.sections?.join(', ') || 'All',
            examType: settings.examType,
            subjectCount: settings.subjects?.length || 0,
            subjects: settings.subjects?.join(', ') || 'N/A'
          });
          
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
    } catch (error: any) {
      console.error("Export error:", error);
      toast({
        title: "Export failed",
        description: error?.message || "Failed to export consolidated report. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleDelete = (resultId: string) => {
    setResultToDelete(resultId);
    setDeleteDialogOpen(true);
  };

  const confirmDelete = () => {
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
        <div className="max-w-7xl mx-auto px-4 md:px-6 py-3 md:py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <FileText className="h-8 w-8 text-primary" />
              <div>
                <h1 className="text-2xl font-semibold">Result History</h1>
                <p className="text-sm text-muted-foreground">
                  View and export past exam results
                </p>
              </div>
            </div>
            <Button
              onClick={handleExportAll}
              variant="default"
              className="gap-2"
              data-testid="button-export-all"
            >
              <Download className="h-4 w-4" />
              Export Consolidated Report
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 md:px-6 py-6 md:py-8">
        <Tabs defaultValue="all" className="w-full">
          <TabsList className="mb-6">
            <TabsTrigger value="all" data-testid="tab-all-results">
              <FileText className="h-4 w-4 mr-2" />
              All Results
            </TabsTrigger>
            <TabsTrigger value="recent" data-testid="tab-recent-results">
              <Clock className="h-4 w-4 mr-2" />
              Recent Results
            </TabsTrigger>
          </TabsList>

          <TabsContent value="all" className="space-y-8">
            <Card className="p-6">
              <h2 className="text-lg font-semibold mb-4">Filter Results</h2>
              <ResultsFilter
                onFilter={handleFilter}
                onReset={handleReset}
                availableGrades={availableGrades}
              />
            </Card>

            <Card className="p-6">
              {isLoading ? (
                <div className="text-center py-12">
                  <p className="text-muted-foreground">Loading results...</p>
                </div>
              ) : filteredResults.length === 0 ? (
                <div className="text-center py-12">
                  <FileText className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <p className="text-lg text-muted-foreground mb-2">
                    No results found
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Results will appear here once you add them from the home page
                  </p>
                </div>
              ) : (
                <ResultsTable
                  results={filteredResults}
                  onEdit={handleEdit}
                  onView={handleView}
                  onExport={handleExport}
                  onDelete={handleDelete}
                />
              )}
            </Card>
          </TabsContent>

          <TabsContent value="recent">
            <Card className="p-6">
              <h2 className="text-lg font-semibold mb-4">Recently Added Results</h2>
              <p className="text-sm text-muted-foreground mb-6">
                Showing the last 10 results added to the system
              </p>
              {isLoading ? (
                <div className="text-center py-12">
                  <p className="text-muted-foreground">Loading results...</p>
                </div>
              ) : recentResults.length === 0 ? (
                <div className="text-center py-12">
                  <Clock className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <p className="text-lg text-muted-foreground mb-2">
                    No recent results
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Recent results will appear here once you add them from the home page
                  </p>
                </div>
              ) : (
                <ResultsTable
                  results={recentResults}
                  onEdit={handleEdit}
                  onView={handleView}
                  onExport={handleExport}
                  onDelete={handleDelete}
                />
              )}
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      <DetailedResultView
        open={detailViewOpen}
        onOpenChange={setDetailViewOpen}
        result={selectedResult}
      />

      <EditResultDialog
        open={editDialogOpen}
        onOpenChange={setEditDialogOpen}
        result={selectedResult}
      />

      <ConsolidatedExportDialog
        open={exportDialogOpen}
        onOpenChange={setExportDialogOpen}
        onExport={handleExportWithSettings}
      />

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent data-testid="dialog-delete-result">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Result</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this result? This action cannot be
              undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-testid="button-cancel-delete">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDelete}
              className="bg-destructive hover:bg-destructive/90"
              data-testid="button-confirm-delete"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
