import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useQuery } from "@tanstack/react-query";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { EXAM_TYPES, SUBJECTS, getGradeLabel } from "@/lib/students";
import { Calendar, BookOpen, GraduationCap, Target, Users } from "lucide-react";
import type { Class } from "@shared/schema";

const formSchema = z.object({
  date: z.string().min(1, "Date is required"),
  grade: z.string().min(1, "Grade is required"),
  examType: z.string().min(1, "Exam type is required"),
  subject: z.string().optional(),
  totalMarks: z.string().min(1, "Total marks is required"),
  classId: z.string().min(1, "Class is required"),
});

type FormData = z.infer<typeof formSchema>;

interface ExamParameterFormProps {
  onSubmit: (data: FormData) => void;
  schoolId: string;
  initialGrade?: string;
  initialClassId?: string;
  isPrincipal?: boolean;
}

export function ExamParameterForm({ onSubmit, schoolId, initialGrade, initialClassId, isPrincipal = false }: ExamParameterFormProps) {
  const { data: classes = [], isLoading: isLoadingClasses } = useQuery<Class[]>({
    queryKey: ["/api/classes", { schoolId }],
    select: (data) => {
      // Principals can see all classes, teachers only see their assigned class
      if (isPrincipal) {
        return data;
      }
      return initialClassId ? data.filter(c => c.id === initialClassId) : data;
    },
  });

  // Get unique grades from actual classes
  const availableGrades = Array.from(new Set(classes.map(c => c.grade))).sort((a, b) => {
    // Sort grades numerically if they're numbers, otherwise alphabetically
    const numA = parseInt(a);
    const numB = parseInt(b);
    if (!isNaN(numA) && !isNaN(numB)) {
      return numA - numB;
    }
    return a.localeCompare(b);
  });

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      date: "",
      grade: initialGrade || "",
      examType: "",
      subject: "",
      totalMarks: "",
      classId: initialClassId || "",
    },
  });

  const examType = form.watch("examType");
  const isSpellingBee = examType === "Spelling Bee";
  
  const selectedGrade = form.watch("grade");
  const selectedClassId = form.watch("classId");

  // Filter classes by selected grade
  const filteredClasses = selectedGrade
    ? classes.filter((c) => c.grade === selectedGrade)
    : [];

  // Auto-select class if there's only one for the selected grade
  useEffect(() => {
    if (selectedGrade && filteredClasses.length === 1) {
      const singleClass = filteredClasses[0];
      if (form.getValues("classId") !== singleClass.id) {
        form.setValue("classId", singleClass.id);
      }
    } else if (selectedGrade && filteredClasses.length > 1) {
      // Reset classId if grade changes and there are multiple options
      if (form.getValues("classId") && !filteredClasses.find(c => c.id === form.getValues("classId"))) {
        form.setValue("classId", "");
      }
    } else if (selectedGrade && filteredClasses.length === 0) {
      // Clear classId if grade has no classes
      if (form.getValues("classId")) {
        form.setValue("classId", "");
      }
    } else if (!selectedGrade) {
      form.setValue("classId", "");
    }
  }, [selectedGrade, filteredClasses, form]);

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <FormField
            control={form.control}
            name="grade"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="flex items-center gap-2">
                  <GraduationCap className="h-4 w-4" />
                  Grade
                </FormLabel>
                <Select 
                  onValueChange={field.onChange} 
                  value={field.value}
                >
                  <FormControl>
                    <SelectTrigger data-testid="select-grade">
                      <SelectValue placeholder="Select grade" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {isLoadingClasses ? (
                      <SelectItem value="loading" disabled>Loading grades...</SelectItem>
                    ) : availableGrades.length === 0 ? (
                      <SelectItem value="no-grades" disabled>No classes available</SelectItem>
                    ) : (
                      availableGrades.map((grade) => (
                        <SelectItem key={grade} value={grade}>
                          {grade}
                        </SelectItem>
                      ))
                    )}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          {selectedGrade && filteredClasses.length > 1 && (
            <FormField
              control={form.control}
              name="classId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="flex items-center gap-2">
                    <Users className="h-4 w-4" />
                    Section
                  </FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger data-testid="select-section">
                        <SelectValue placeholder="Select section" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {filteredClasses.map((classItem) => (
                        <SelectItem key={classItem.id} value={classItem.id}>
                          {getGradeLabel(classItem.grade, classItem.name)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
          )}

          <FormField
            control={form.control}
            name="date"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="flex items-center gap-2">
                  <Calendar className="h-4 w-4" />
                  Date
                </FormLabel>
                <FormControl>
                  <Input
                    type="date"
                    {...field}
                    data-testid="input-date"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="examType"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="flex items-center gap-2">
                  <BookOpen className="h-4 w-4" />
                  Exam Type
                </FormLabel>
                <Select onValueChange={field.onChange} value={field.value}>
                  <FormControl>
                    <SelectTrigger data-testid="select-exam-type">
                      <SelectValue placeholder="Select exam type" />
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
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="subject"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="flex items-center gap-2">
                  <BookOpen className="h-4 w-4" />
                  Subject
                </FormLabel>
                <Select
                  onValueChange={field.onChange}
                  value={field.value}
                  disabled={isSpellingBee}
                >
                  <FormControl>
                    <SelectTrigger data-testid="select-subject">
                      <SelectValue placeholder={isSpellingBee ? "N/A for Spelling Bee" : "Select subject"} />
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
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="totalMarks"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="flex items-center gap-2">
                  <Target className="h-4 w-4" />
                  Total Marks
                </FormLabel>
                <FormControl>
                  <Input
                    type="number"
                    placeholder="100"
                    {...field}
                    data-testid="input-total-marks"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        {selectedGrade && filteredClasses.length === 0 && (
          <p className="text-sm text-muted-foreground" data-testid="message-no-classes">
            No classes available for {selectedGrade}. Please create a class first.
          </p>
        )}

        <Button 
          type="submit" 
          className="w-full md:w-auto" 
          data-testid="button-generate-list"
          disabled={!selectedClassId || !selectedGrade}
        >
          Generate Student List
        </Button>
      </form>
    </Form>
  );
}
