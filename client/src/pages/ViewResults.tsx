import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { ResultsFilter } from "@/components/ResultsFilter";
import { ResultsTable, type StudentScoreData } from "@/components/ResultsTable";
import { DetailedResultView } from "@/components/DetailedResultView";
import { ConsolidatedExportDialog, type ConsolidatedExportSettings } from "@/components/ConsolidatedExportDialog";
import { useToast } from "@/hooks/use-toast";
import { FileText, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";
import { exportResultToCSV, exportConsolidatedReportCard } from "@/lib/csvExport";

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
  const { toast } = useToast();

  const { data: results, isLoading } = useQuery<ExamResult[]>({
    queryKey: ["/api/results"],
  });

  const parsedResults: ParsedExamResult[] = results?.map((r) => ({
    ...r,
    subject: r.subject || undefined,
    studentScores: JSON.parse(r.studentScores) as Record<string, StudentScoreData>,
  })) || [];

  useEffect(() => {
    setFilteredResults(parsedResults);
  }, [results]);

  const handleFilter = (filters: any) => {
    let results = [...parsedResults];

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
    setFilteredResults(parsedResults);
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

  const handleExport = (resultId: string, format: "csv" | "pdf") => {
    const result = filteredResults.find((r) => r.id === resultId);
    if (!result) return;

    if (format === "csv") {
      exportResultToCSV(result);
      toast({
        title: "Export successful",
        description: "Result exported to CSV file",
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

  const handleExportWithSettings = (settings: ConsolidatedExportSettings) => {
    const success = exportConsolidatedReportCard(parsedResults, settings);
    if (success) {
      toast({
        title: "Export successful",
        description: `Consolidated report card exported successfully`,
      });
    } else {
      toast({
        title: "Export failed",
        description: "No results found for the selected grade, assessment type, and subjects. Please add results for these criteria first.",
        variant: "destructive",
      });
    }
  };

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
      </div>
    </div>
  );
}
