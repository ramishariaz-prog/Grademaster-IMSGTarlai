import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { EXAM_TYPES, SUBJECTS } from "@/lib/students";
import { Search, X } from "lucide-react";

interface FilterData {
  date?: string;
  grade?: string;
  examType?: string;
  subject?: string;
}

interface ResultsFilterProps {
  onFilter: (filters: FilterData) => void;
  onReset: () => void;
  availableGrades: string[];
}

export function ResultsFilter({ onFilter, onReset, availableGrades }: ResultsFilterProps) {
  const form = useForm<FilterData>({
    defaultValues: {
      date: "",
      grade: "",
      examType: "",
      subject: "",
    },
  });

  const examType = form.watch("examType");
  const isSpellingBee = examType === "Spelling Bee";

  const handleReset = () => {
    form.reset();
    onReset();
  };

  return (
    <div className="bg-muted/50 rounded-lg p-6">
      <h3 className="text-lg font-semibold mb-4">Filter Results</h3>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onFilter)} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <FormField
              control={form.control}
              name="date"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Date</FormLabel>
                  <FormControl>
                    <Input
                      type="date"
                      {...field}
                      data-testid="filter-date"
                    />
                  </FormControl>
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="grade"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Grade</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger data-testid="filter-grade">
                        <SelectValue placeholder="All grades" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {availableGrades.length === 0 ? (
                        <SelectItem value="no-grades" disabled>No grades available</SelectItem>
                      ) : (
                        availableGrades.map((grade) => (
                          <SelectItem key={grade} value={grade}>
                            {grade}
                          </SelectItem>
                        ))
                      )}
                    </SelectContent>
                  </Select>
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="examType"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Exam Type</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger data-testid="filter-exam-type">
                        <SelectValue placeholder="All types" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {EXAM_TYPES.map((type) => (
                        <SelectItem key={type} value={type}>
                          {type}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="subject"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Subject</FormLabel>
                  <Select 
                    onValueChange={field.onChange} 
                    value={field.value}
                    disabled={isSpellingBee}
                  >
                    <FormControl>
                      <SelectTrigger data-testid="filter-subject">
                        <SelectValue placeholder={isSpellingBee ? "N/A for Spelling Bee" : "All subjects"} />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {SUBJECTS.map((subject) => (
                        <SelectItem key={subject} value={subject}>
                          {subject}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </FormItem>
              )}
            />
          </div>

          <div className="flex gap-4">
            <Button type="submit" data-testid="button-apply-filters">
              <Search className="h-4 w-4 mr-2" />
              Apply Filters
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={handleReset}
              data-testid="button-reset-filters"
            >
              <X className="h-4 w-4 mr-2" />
              Reset
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}
