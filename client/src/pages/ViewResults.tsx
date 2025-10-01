import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { ResultsFilter } from "@/components/ResultsFilter";
import { ResultsTable, type StudentScoreData } from "@/components/ResultsTable";
import { DetailedResultView } from "@/components/DetailedResultView";
import { useToast } from "@/hooks/use-toast";
import { FileText, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";
import { exportResultToCSV, exportAllResultsToCSV } from "@/lib/csvExport";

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

const mockResults: ParsedExamResult[] = [
  {
    id: "1",
    date: "2025-01-15",
    grade: "5",
    examType: "Monthly Assessment",
    subject: "Math",
    totalMarks: 100,
    studentScores: {
      "1": { score: 85, absent: false },
      "2": { score: 92, absent: false },
      "3": { score: null, absent: true },
      "4": { score: 88, absent: false },
      "5": { score: 95, absent: false },
      "6": { score: 82, absent: false },
      "7": { score: 90, absent: false },
      "8": { score: 87, absent: false },
      "9": { score: 91, absent: false },
      "10": { score: 84, absent: false },
      "11": { score: 89, absent: false },
      "12": { score: 93, absent: false },
      "13": { score: 86, absent: false },
      "14": { score: 94, absent: false },
      "15": { score: 88, absent: false },
    } as Record<string, StudentScoreData>,
  },
  {
    id: "2",
    date: "2025-01-10",
    grade: "Nursery",
    examType: "Spelling Bee",
    totalMarks: 50,
    studentScores: {
      "1": { score: 45, absent: false },
      "2": { score: 48, absent: false },
      "3": { score: 42, absent: false },
      "4": { score: 46, absent: false },
      "5": { score: 49, absent: false },
      "6": { score: null, absent: true },
      "7": { score: 47, absent: false },
      "8": { score: 43, absent: false },
      "9": { score: 48, absent: false },
      "10": { score: 45, absent: false },
      "11": { score: 46, absent: false },
      "12": { score: 50, absent: false },
      "13": { score: 44, absent: false },
      "14": { score: 49, absent: false },
      "15": { score: 47, absent: false },
    } as Record<string, StudentScoreData>,
  },
  {
    id: "3",
    date: "2024-12-20",
    grade: "Prep",
    examType: "Term Assessment",
    subject: "Science",
    totalMarks: 100,
    studentScores: {
      "1": { score: 75, absent: false },
      "2": { score: 82, absent: false },
      "3": { score: 88, absent: false },
      "4": { score: 79, absent: false },
      "5": { score: 85, absent: false },
      "6": { score: 92, absent: false },
      "7": { score: 80, absent: false },
      "8": { score: null, absent: true },
      "9": { score: 84, absent: false },
      "10": { score: 90, absent: false },
      "11": { score: 78, absent: false },
      "12": { score: 86, absent: false },
      "13": { score: 91, absent: false },
      "14": { score: 83, absent: false },
      "15": { score: 89, absent: false },
    } as Record<string, StudentScoreData>,
  },
].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

export default function ViewResults() {
  const [filteredResults, setFilteredResults] = useState<ParsedExamResult[]>([]);
  const [selectedResult, setSelectedResult] = useState<ParsedExamResult | null>(null);
  const [detailViewOpen, setDetailViewOpen] = useState(false);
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

    exportAllResultsToCSV(filteredResults);
    toast({
      title: "Export successful",
      description: `Exported ${filteredResults.length} result(s) to CSV file`,
    });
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
            <Button onClick={handleExportAll} data-testid="button-export-all">
              <Download className="h-4 w-4 mr-2" />
              Export All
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
      </div>
    </div>
  );
}
