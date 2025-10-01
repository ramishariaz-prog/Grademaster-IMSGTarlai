import { useState } from "react";
import { Card } from "@/components/ui/card";
import { ResultsFilter } from "@/components/ResultsFilter";
import { ResultsTable } from "@/components/ResultsTable";
import { useToast } from "@/hooks/use-toast";
import { FileText, Download } from "lucide-react";
import { Button } from "@/components/ui/button";

const mockResults = [
  {
    id: "1",
    date: "2025-01-15",
    grade: "5",
    examType: "Monthly Assessment",
    subject: "Mathematics",
    totalMarks: 100,
    studentScores: {
      "1": 85,
      "2": 92,
      "3": 78,
      "4": 88,
      "5": 95,
      "6": 82,
      "7": 90,
      "8": 87,
      "9": 91,
      "10": 84,
      "11": 89,
      "12": 93,
      "13": 86,
      "14": 94,
      "15": 88,
    },
  },
  {
    id: "2",
    date: "2025-01-10",
    grade: "5",
    examType: "Spelling Bee",
    totalMarks: 50,
    studentScores: {
      "1": 45,
      "2": 48,
      "3": 42,
      "4": 46,
      "5": 49,
      "6": 44,
      "7": 47,
      "8": 43,
      "9": 48,
      "10": 45,
      "11": 46,
      "12": 50,
      "13": 44,
      "14": 49,
      "15": 47,
    },
  },
  {
    id: "3",
    date: "2024-12-20",
    grade: "6",
    examType: "Term Assessment",
    subject: "Science",
    totalMarks: 100,
    studentScores: {
      "1": 75,
      "2": 82,
      "3": 88,
      "4": 79,
      "5": 85,
      "6": 92,
      "7": 80,
      "8": 87,
      "9": 84,
      "10": 90,
      "11": 78,
      "12": 86,
      "13": 91,
      "14": 83,
      "15": 89,
    },
  },
];

export default function ViewResults() {
  const [filteredResults, setFilteredResults] = useState(mockResults);
  const { toast } = useToast();

  const handleFilter = (filters: any) => {
    let results = [...mockResults];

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

    setFilteredResults(results);
    toast({
      title: "Filters applied",
      description: `Found ${results.length} result(s)`,
    });
  };

  const handleReset = () => {
    setFilteredResults(mockResults);
  };

  const handleEdit = (resultId: string) => {
    console.log("Edit result:", resultId);
    toast({
      title: "Edit mode",
      description: "Opening result for editing...",
    });
  };

  const handleExport = (resultId: string, format: "csv" | "pdf") => {
    console.log("Export result:", resultId, format);
    toast({
      title: `Export as ${format.toUpperCase()}`,
      description: "Download will start shortly...",
    });
  };

  const handleExportAll = () => {
    console.log("Export all results");
    toast({
      title: "Export all results",
      description: "Preparing comprehensive report...",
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
              Showing {filteredResults.length} result(s)
            </p>
          </div>
          <ResultsTable
            results={filteredResults}
            onEdit={handleEdit}
            onExport={handleExport}
          />
        </Card>
      </div>
    </div>
  );
}
