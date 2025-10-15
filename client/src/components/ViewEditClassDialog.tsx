import { useState, useEffect } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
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
import { Plus, X, Save } from "lucide-react";
import { Card } from "@/components/ui/card";
import type { Class, Student } from "@shared/schema";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { GRADE_SECTIONS } from "@/lib/students";

interface StudentInput {
  id: string;
  name: string;
  rollNumber: string;
  isNew?: boolean;
}

interface ViewEditClassDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  classId: string | null;
}

export function ViewEditClassDialog({
  open,
  onOpenChange,
  classId,
}: ViewEditClassDialogProps) {
  const { toast } = useToast();
  const [sectionName, setSectionName] = useState("");
  const [students, setStudents] = useState<StudentInput[]>([]);
  const [studentsToDelete, setStudentsToDelete] = useState<string[]>([]);

  const { data: classData } = useQuery<Class>({
    queryKey: ["/api/classes", classId],
    enabled: !!classId && open,
  });

  const { data: existingStudents = [] } = useQuery<Student[]>({
    queryKey: ["/api/students/class", classId],
    enabled: !!classId && open,
  });

  useEffect(() => {
    if (classData && existingStudents) {
      setSectionName(classData.name || "");
      setStudents(
        existingStudents.map((s) => ({
          id: s.id,
          name: s.name,
          rollNumber: s.rollNumber,
          isNew: false,
        }))
      );
      setStudentsToDelete([]);
    }
  }, [classData, existingStudents]);

  const updateClassMutation = useMutation({
    mutationFn: async (data: {
      name: string | null;
      studentsToAdd: { name: string; rollNumber: string }[];
      studentsToUpdate: { id: string; name: string; rollNumber: string }[];
      studentsToDelete: string[];
    }) => {
      // Update class name
      if (classData && data.name !== classData.name) {
        await apiRequest("PUT", `/api/classes/${classId}`, {
          name: data.name,
          grade: classData.grade,
        });
      }

      // Delete students
      for (const studentId of data.studentsToDelete) {
        await apiRequest("DELETE", `/api/students/${studentId}`, {});
      }

      // Update existing students
      for (const student of data.studentsToUpdate) {
        await apiRequest("PUT", `/api/students/${student.id}`, {
          name: student.name,
          rollNumber: student.rollNumber,
          classId: classId,
        });
      }

      // Add new students
      for (const student of data.studentsToAdd) {
        await apiRequest("POST", "/api/students", {
          name: student.name,
          rollNumber: student.rollNumber,
          classId: classId,
        });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/classes"] });
      queryClient.invalidateQueries({ queryKey: ["/api/students/class", classId] });
      toast({
        title: "Class updated",
        description: "The class has been updated successfully.",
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
    setSectionName("");
    setStudents([]);
    setStudentsToDelete([]);
    onOpenChange(false);
  };

  const handleAddStudent = () => {
    const newId = `new-${Date.now()}`;
    const nextRollNumber = String(students.length + 1);
    setStudents([...students, { id: newId, name: "", rollNumber: nextRollNumber, isNew: true }]);
  };

  const handleRemoveStudent = (id: string, isNew: boolean) => {
    if (isNew) {
      setStudents(students.filter((s) => s.id !== id));
    } else {
      setStudentsToDelete([...studentsToDelete, id]);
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
    if (!classData) return;

    const studentsToAdd = students.filter((s) => s.isNew && s.name && s.rollNumber);
    const studentsToUpdate = students.filter((s) => !s.isNew);

    updateClassMutation.mutate({
      name: sectionName || null,
      studentsToAdd: studentsToAdd.map(({ name, rollNumber }) => ({
        name,
        rollNumber,
      })),
      studentsToUpdate: studentsToUpdate.map(({ id, name, rollNumber }) => ({
        id,
        name,
        rollNumber,
      })),
      studentsToDelete,
    });
  };

  if (!classData) {
    return null;
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto" data-testid="dialog-view-edit-class">
        <DialogHeader>
          <DialogTitle>View & Edit Class</DialogTitle>
          <DialogDescription>
            Update class details and manage students
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Grade</Label>
              <Input value={classData.grade} disabled data-testid="input-grade" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-section-name">Section</Label>
              <Select 
                value={sectionName} 
                onValueChange={setSectionName}
              >
                <SelectTrigger id="edit-section-name" data-testid="select-edit-section">
                  <SelectValue placeholder="Select section" />
                </SelectTrigger>
                <SelectContent>
                  {classData && GRADE_SECTIONS[classData.grade]?.map((section) => (
                    <SelectItem key={section} value={section}>
                      {section}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <Label className="text-base">Students ({students.length})</Label>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleAddStudent}
                data-testid="button-add-student"
              >
                <Plus className="h-4 w-4 mr-2" />
                Add Student
              </Button>
            </div>

            {students.length === 0 ? (
              <Card className="p-8 text-center">
                <p className="text-muted-foreground">
                  No students in this class. Add students using the button above.
                </p>
              </Card>
            ) : (
              <div className="border rounded-lg">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Roll Number</TableHead>
                      <TableHead className="w-[100px]">Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {students.map((student) => (
                      <TableRow key={student.id} data-testid={`row-student-${student.id}`}>
                        <TableCell>
                          <Input
                            value={student.name}
                            onChange={(e) =>
                              handleStudentChange(student.id, "name", e.target.value)
                            }
                            placeholder="Student name"
                            data-testid={`input-student-name-${student.id}`}
                          />
                        </TableCell>
                        <TableCell>
                          <Input
                            value={student.rollNumber}
                            onChange={(e) =>
                              handleStudentChange(
                                student.id,
                                "rollNumber",
                                e.target.value
                              )
                            }
                            placeholder="Roll number"
                            data-testid={`input-student-roll-${student.id}`}
                          />
                        </TableCell>
                        <TableCell>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            onClick={() =>
                              handleRemoveStudent(student.id, !!student.isNew)
                            }
                            data-testid={`button-remove-student-${student.id}`}
                          >
                            <X className="h-4 w-4 text-destructive" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={handleClose} data-testid="button-cancel-edit">
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={updateClassMutation.isPending}
            data-testid="button-save-class"
          >
            <Save className="h-4 w-4 mr-2" />
            {updateClassMutation.isPending ? "Saving..." : "Save Changes"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
