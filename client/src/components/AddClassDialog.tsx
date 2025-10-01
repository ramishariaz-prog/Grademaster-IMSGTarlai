import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Plus, X } from "lucide-react";
import { Card } from "@/components/ui/card";

interface StudentInput {
  id: string;
  name: string;
  rollNumber: string;
}

interface AddClassDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function AddClassDialog({ open, onOpenChange }: AddClassDialogProps) {
  const { toast } = useToast();
  const [className, setClassName] = useState("");
  const [grade, setGrade] = useState("");
  const [students, setStudents] = useState<StudentInput[]>([
    { id: "1", name: "", rollNumber: "" },
  ]);

  const createClassMutation = useMutation({
    mutationFn: async (data: {
      name: string;
      grade: string;
      students: { name: string; rollNumber: string }[];
    }) => {
      const classResponse: any = await apiRequest("POST", "/api/classes", {
        name: data.name,
        grade: data.grade,
      });

      const classId = classResponse.id;

      await Promise.all(
        data.students.map((student) =>
          apiRequest("POST", "/api/students", {
            name: student.name,
            rollNumber: student.rollNumber,
            classId,
          })
        )
      );

      return classResponse;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/classes"] });
      toast({
        title: "Class created",
        description: "The class and students have been added successfully.",
      });
      handleClose();
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleClose = () => {
    setClassName("");
    setGrade("");
    setStudents([{ id: "1", name: "", rollNumber: "" }]);
    onOpenChange(false);
  };

  const handleAddStudent = () => {
    const newId = String(students.length + 1);
    setStudents([...students, { id: newId, name: "", rollNumber: "" }]);
  };

  const handleRemoveStudent = (id: string) => {
    if (students.length > 1) {
      setStudents(students.filter((s) => s.id !== id));
    }
  };

  const handleStudentChange = (
    id: string,
    field: "name" | "rollNumber",
    value: string
  ) => {
    setStudents(
      students.map((s) => (s.id === id ? { ...s, [field]: value } : s))
    );
  };

  const handleSubmit = () => {
    if (!className || !grade) {
      toast({
        title: "Missing information",
        description: "Please enter class name and grade.",
        variant: "destructive",
      });
      return;
    }

    const validStudents = students.filter((s) => s.name && s.rollNumber);
    if (validStudents.length === 0) {
      toast({
        title: "No students",
        description: "Please add at least one student with name and roll number.",
        variant: "destructive",
      });
      return;
    }

    createClassMutation.mutate({
      name: className,
      grade,
      students: validStudents,
    });
  };

  const grades = [
    "Nursery",
    "Prep",
    "Grade 1",
    "Grade 2",
    "Grade 3",
    "Grade 4",
    "Grade 5",
  ];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto" data-testid="dialog-add-class">
        <DialogHeader>
          <DialogTitle>Add New Class</DialogTitle>
          <DialogDescription>
            Create a new class and add students with their roll numbers
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="class-name">Class Name</Label>
              <Input
                id="class-name"
                placeholder="e.g., Section A"
                value={className}
                onChange={(e) => setClassName(e.target.value)}
                data-testid="input-class-name"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="grade">Grade</Label>
              <Select value={grade} onValueChange={setGrade}>
                <SelectTrigger id="grade" data-testid="select-grade">
                  <SelectValue placeholder="Select grade" />
                </SelectTrigger>
                <SelectContent>
                  {grades.map((g) => (
                    <SelectItem key={g} value={g}>
                      {g}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label>Students</Label>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleAddStudent}
                data-testid="button-add-student"
              >
                <Plus className="h-4 w-4 mr-1" />
                Add Student
              </Button>
            </div>

            <div className="space-y-2 max-h-[400px] overflow-y-auto">
              {students.map((student, index) => (
                <Card key={student.id} className="p-3">
                  <div className="flex gap-2 items-start">
                    <div className="flex-1 grid grid-cols-2 gap-2">
                      <Input
                        placeholder="Student name"
                        value={student.name}
                        onChange={(e) =>
                          handleStudentChange(
                            student.id,
                            "name",
                            e.target.value
                          )
                        }
                        data-testid={`input-student-name-${index}`}
                      />
                      <Input
                        placeholder="Roll number"
                        value={student.rollNumber}
                        onChange={(e) =>
                          handleStudentChange(
                            student.id,
                            "rollNumber",
                            e.target.value
                          )
                        }
                        data-testid={`input-student-roll-${index}`}
                      />
                    </div>
                    {students.length > 1 && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => handleRemoveStudent(student.id)}
                        data-testid={`button-remove-student-${index}`}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                </Card>
              ))}
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={handleClose}
            data-testid="button-cancel-add-class"
          >
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={createClassMutation.isPending}
            data-testid="button-submit-add-class"
          >
            {createClassMutation.isPending ? "Creating..." : "Create Class"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
