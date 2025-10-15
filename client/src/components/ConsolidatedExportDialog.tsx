import { useForm } from "react-hook-form";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Download } from "lucide-react";
import { GRADES, EXAM_TYPES, SUBJECTS } from "@/lib/students";

export interface ConsolidatedExportSettings {
  reportType: "detailed" | "master";
  format: "pdf" | "csv";
  grade: string;
  sections: string[];
  examType: string;
  subjects: string[];
  includeMarks: boolean;
  includePercentage: boolean;
  includeGrade: boolean;
  includePassFail: boolean;
}

interface ConsolidatedExportDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onExport: (settings: ConsolidatedExportSettings) => void;
}

export function ConsolidatedExportDialog({
  open,
  onOpenChange,
  onExport,
}: ConsolidatedExportDialogProps) {
  const form = useForm<ConsolidatedExportSettings>({
    defaultValues: {
      reportType: "master",
      format: "pdf",
      grade: "",
      sections: [],
      examType: "",
      subjects: [],
      includeMarks: true,
      includePercentage: true,
      includeGrade: true,
      includePassFail: true,
    },
  });

  const selectedSubjects = form.watch("subjects");
  const selectedSections = form.watch("sections");
  const selectedGrade = form.watch("grade");
  const reportType = form.watch("reportType");
  const format = form.watch("format");
  const examType = form.watch("examType");
  const isSpellingBee = examType === "Spelling Bee";

  const availableSections = selectedGrade === "Prep" || selectedGrade === "I"
    ? ["A", "B"]
    : selectedGrade === "1" || selectedGrade === "4"
    ? ["A", "B"]
    : ["A", "B", "C"];

  const handleSectionToggle = (section: string, checked: boolean) => {
    const currentSections = selectedSections;
    if (checked) {
      form.setValue("sections", [...currentSections, section]);
    } else {
      form.setValue("sections", currentSections.filter((s) => s !== section));
    }
  };

  const handleSubjectToggle = (subject: string, checked: boolean) => {
    const currentSubjects = selectedSubjects;
    if (checked) {
      form.setValue("subjects", [...currentSubjects, subject]);
    } else {
      form.setValue("subjects", currentSubjects.filter((s) => s !== subject));
    }
  };

  const handleExport = (data: ConsolidatedExportSettings) => {
    const isSpellingBeeExport = data.examType === "Spelling Bee";
    if (!data.grade || !data.examType || (!isSpellingBeeExport && data.subjects.length === 0)) {
      return;
    }
    onExport(data);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="max-w-3xl max-h-[90vh] overflow-y-auto"
        data-testid="dialog-consolidated-export"
      >
        <DialogHeader>
          <DialogTitle>Export Consolidated Result Sheet</DialogTitle>
          <DialogDescription>
            Select grade, sections, assessment type, subjects, and parameters to include
            in the consolidated result sheet.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleExport)} className="space-y-6">
            <>
            <div className="space-y-4">
              <h4 className="font-medium text-sm">Basic Filters</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="grade"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Grade *</FormLabel>
                      <Select
                        onValueChange={(value) => {
                          field.onChange(value);
                          form.setValue("sections", []);
                        }}
                        value={field.value}
                      >
                        <FormControl>
                          <SelectTrigger data-testid="consolidated-select-grade">
                            <SelectValue placeholder="Select grade" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {GRADES.map((grade) => (
                            <SelectItem key={grade} value={grade}>
                              {grade}
                            </SelectItem>
                          ))}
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
                      <FormLabel>Assessment Type *</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        value={field.value}
                      >
                        <FormControl>
                          <SelectTrigger data-testid="consolidated-select-exam-type">
                            <SelectValue placeholder="Select assessment type" />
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
              </div>
            </div>

            {selectedGrade && (
              <div className="space-y-4">
                <h4 className="font-medium text-sm">Select Sections (Optional)</h4>
                <p className="text-sm text-muted-foreground">
                  Leave empty to include all sections
                </p>
                <div className="grid grid-cols-3 gap-3">
                  {availableSections.map((section) => (
                    <div
                      key={section}
                      className="flex items-center space-x-2 space-y-0"
                    >
                      <Checkbox
                        checked={selectedSections.includes(section)}
                        onCheckedChange={(checked) =>
                          handleSectionToggle(section, checked as boolean)
                        }
                        data-testid={`consolidated-checkbox-section-${section.toLowerCase()}`}
                      />
                      <label className="text-sm font-normal cursor-pointer">
                        Section {section}
                      </label>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {!isSpellingBee && (
              <div className="space-y-4">
                <h4 className="font-medium text-sm">Select Subjects *</h4>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {SUBJECTS.map((subject) => (
                    <div
                      key={subject}
                      className="flex items-center space-x-2 space-y-0"
                    >
                      <Checkbox
                        checked={selectedSubjects.includes(subject)}
                        onCheckedChange={(checked) =>
                          handleSubjectToggle(subject, checked as boolean)
                        }
                        data-testid={`consolidated-checkbox-subject-${subject.toLowerCase().replace(/\s+/g, "-")}`}
                      />
                      <label className="text-sm font-normal cursor-pointer">
                        {subject}
                      </label>
                    </div>
                  ))}
                </div>
                {selectedSubjects.length === 0 && (
                  <p className="text-sm text-destructive">
                    Please select at least one subject
                  </p>
                )}
              </div>
            )}

            {reportType === "detailed" && (
              <div className="space-y-4">
                <h4 className="font-medium text-sm">Parameters to Include</h4>
                <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="includeMarks"
                  render={({ field }) => (
                    <FormItem className="flex items-center space-x-2 space-y-0">
                      <FormControl>
                        <Checkbox
                          checked={field.value}
                          onCheckedChange={field.onChange}
                          data-testid="consolidated-checkbox-marks"
                        />
                      </FormControl>
                      <FormLabel className="font-normal">
                        Acquired Marks
                      </FormLabel>
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="includePercentage"
                  render={({ field }) => (
                    <FormItem className="flex items-center space-x-2 space-y-0">
                      <FormControl>
                        <Checkbox
                          checked={field.value}
                          onCheckedChange={field.onChange}
                          data-testid="consolidated-checkbox-percentage"
                        />
                      </FormControl>
                      <FormLabel className="font-normal">Percentage</FormLabel>
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="includeGrade"
                  render={({ field }) => (
                    <FormItem className="flex items-center space-x-2 space-y-0">
                      <FormControl>
                        <Checkbox
                          checked={field.value}
                          onCheckedChange={field.onChange}
                          data-testid="consolidated-checkbox-grade"
                        />
                      </FormControl>
                      <FormLabel className="font-normal">
                        Letter Grade
                      </FormLabel>
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="includePassFail"
                  render={({ field }) => (
                    <FormItem className="flex items-center space-x-2 space-y-0">
                      <FormControl>
                        <Checkbox
                          checked={field.value}
                          onCheckedChange={field.onChange}
                          data-testid="consolidated-checkbox-pass-fail"
                        />
                      </FormControl>
                      <FormLabel className="font-normal">Pass/Fail</FormLabel>
                    </FormItem>
                  )}
                />
              </div>
            </div>
            )}

            <div className="space-y-4">
              <h4 className="font-medium text-sm">Export Options</h4>
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="reportType"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Report Type</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        value={field.value}
                      >
                        <FormControl>
                          <SelectTrigger data-testid="consolidated-select-report-type">
                            <SelectValue placeholder="Select report type" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="master">Master Sheet</SelectItem>
                          <SelectItem value="detailed">Detailed Report</SelectItem>
                        </SelectContent>
                      </Select>
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="format"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Format</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        value={field.value}
                      >
                        <FormControl>
                          <SelectTrigger data-testid="consolidated-select-format">
                            <SelectValue placeholder="Select format" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="pdf">PDF</SelectItem>
                          <SelectItem value="csv">Excel (CSV)</SelectItem>
                        </SelectContent>
                      </Select>
                    </FormItem>
                  )}
                />
              </div>
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                data-testid="button-cancel-consolidated-export"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={
                  !form.watch("grade") ||
                  !form.watch("examType") ||
                  (!isSpellingBee && selectedSubjects.length === 0)
                }
                data-testid="button-confirm-consolidated-export"
              >
                <Download className="h-4 w-4 mr-2" />
                Export {format === "pdf" ? "PDF" : "CSV"}
              </Button>
            </DialogFooter>
            </>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
