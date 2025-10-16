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
import { GRADES, GRADE_SECTIONS } from "@/lib/students";
import { posthog } from "@/lib/posthog";

interface StudentInput {
  id: string;
  admissionRegisterNo: string;
  name: string;
  dateOfAdmission: string;
  fatherName: string;
  dateOfBirth: string;
  telephoneNumber: string;
}

interface AddClassDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  schoolId: string;
  initialGrade?: string;
}

export function AddClassDialog({ open, onOpenChange, schoolId, initialGrade }: AddClassDialogProps) {
  const { toast } = useToast();
  const [sectionName, setSectionName] = useState("");
  const [grade, setGrade] = useState(initialGrade || "");
  const [students, setStudents] = useState<StudentInput[]>([
    { 
      id: "1", 
      admissionRegisterNo: "",
      name: "", 
      dateOfAdmission: "",
      fatherName: "",
      dateOfBirth: "",
      telephoneNumber: ""
    },
  ]);

  const createClassMutation = useMutation({
    mutationFn: async (data: {
      name: string;
      grade: string;
      schoolId: string;
      students: StudentInput[];
    }) => {
      const response = await apiRequest("POST", "/api/classes/with-students", {
        name: data.name,
        grade: data.grade,
        schoolId: data.schoolId,
        students: data.students,
      });

      return await response.json();
    },
    onSuccess: (data, variables) => {
      const completeStudents = variables.students.filter(s => 
        s.admissionRegisterNo && s.name && s.dateOfAdmission && 
        s.fatherName && s.dateOfBirth && s.telephoneNumber
      );
      
      posthog.capture('class_created', {
        schoolId: variables.schoolId,
        grade: variables.grade,
        section: variables.name,
        studentCount: completeStudents.length
      });
      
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
    setSectionName("");
    setGrade("");
    setStudents([{ 
      id: "1", 
      admissionRegisterNo: "",
      name: "", 
      dateOfAdmission: "",
      fatherName: "",
      dateOfBirth: "",
      telephoneNumber: ""
    }]);
    onOpenChange(false);
  };

  const handleAddStudent = () => {
    const newId = String(students.length + 1);
    setStudents([...students, { 
      id: newId, 
      admissionRegisterNo: "",
      name: "", 
      dateOfAdmission: "",
      fatherName: "",
      dateOfBirth: "",
      telephoneNumber: ""
    }]);
  };

  const handleRemoveStudent = (id: string) => {
    if (students.length > 1) {
      setStudents(students.filter((s) => s.id !== id));
    }
  };

  const handleStudentChange = (
    id: string,
    field: keyof Omit<StudentInput, "id">,
    value: string
  ) => {
    setStudents(
      students.map((s) => (s.id === id ? { ...s, [field]: value } : s))
    );
  };

  const handleSubmit = () => {
    if (!grade) {
      toast({
        title: "Missing information",
        description: "Please select a grade.",
        variant: "destructive",
      });
      return;
    }

    if (!sectionName) {
      toast({
        title: "Missing information",
        description: "Please select a section.",
        variant: "destructive",
      });
      return;
    }

    // Check for incomplete students
    const incompleteStudents = students.filter((s) => {
      const hasAnyData = s.admissionRegisterNo || s.name || 
                        s.dateOfAdmission || s.fatherName || s.dateOfBirth || 
                        s.telephoneNumber;
      const hasAllData = s.admissionRegisterNo && s.name && 
                        s.dateOfAdmission && s.fatherName && s.dateOfBirth && 
                        s.telephoneNumber;
      return hasAnyData && !hasAllData;
    });

    if (incompleteStudents.length > 0) {
      toast({
        title: "Incomplete student data",
        description: `${incompleteStudents.length} student(s) have incomplete information. Please fill all fields or remove the student.`,
        variant: "destructive",
      });
      return;
    }

    // Get only students with all data filled
    const completeStudents = students.filter((s) => 
      s.admissionRegisterNo && 
      s.name && 
      s.dateOfAdmission && 
      s.fatherName && 
      s.dateOfBirth && 
      s.telephoneNumber
    );

    if (completeStudents.length === 0) {
      toast({
        title: "No students",
        description: "Please add at least one student with all required fields filled.",
        variant: "destructive",
      });
      return;
    }

    createClassMutation.mutate({
      name: sectionName,
      grade,
      schoolId,
      students: completeStudents,
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto" data-testid="dialog-add-class">
        <DialogHeader>
          <DialogTitle>Add New Class</DialogTitle>
          <DialogDescription>
            Select a grade and section, then add students with their complete profiles
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="grade">Grade</Label>
              <Select 
                value={grade} 
                onValueChange={(value) => {
                  setGrade(value);
                  setSectionName("");
                }}
              >
                <SelectTrigger id="grade" data-testid="select-grade">
                  <SelectValue placeholder="Select grade" />
                </SelectTrigger>
                <SelectContent>
                  {GRADES.map((g) => (
                    <SelectItem key={g} value={g}>
                      {g}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="section-name">Section</Label>
              <Select 
                value={sectionName} 
                onValueChange={setSectionName}
                disabled={!grade}
              >
                <SelectTrigger id="section-name" data-testid="select-section">
                  <SelectValue placeholder={grade ? "Select section" : "Select grade first"} />
                </SelectTrigger>
                <SelectContent>
                  {grade && GRADE_SECTIONS[grade]?.map((section) => (
                    <SelectItem key={section} value={section}>
                      {section}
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

            <div className="space-y-3 max-h-[500px] overflow-y-auto">
              {students.map((student, index) => (
                <Card key={student.id} className="p-4">
                  <div className="flex gap-3 items-start">
                    <div className="flex-1 space-y-3">
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <Label className="text-xs text-muted-foreground">Admission Register No.</Label>
                          <Input
                            placeholder="e.g., 6955"
                            value={student.admissionRegisterNo}
                            onChange={(e) =>
                              handleStudentChange(
                                student.id,
                                "admissionRegisterNo",
                                e.target.value
                              )
                            }
                            data-testid={`input-student-admission-${index}`}
                          />
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <Label className="text-xs text-muted-foreground">Student Name</Label>
                          <Input
                            placeholder="e.g., Arfa"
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
                        </div>
                        <div>
                          <Label className="text-xs text-muted-foreground">Date of Admission</Label>
                          <Input
                            placeholder="e.g., 23-04-2024"
                            value={student.dateOfAdmission}
                            onChange={(e) =>
                              handleStudentChange(
                                student.id,
                                "dateOfAdmission",
                                e.target.value
                              )
                            }
                            data-testid={`input-student-admission-date-${index}`}
                          />
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <Label className="text-xs text-muted-foreground">Father's Name</Label>
                          <Input
                            placeholder="e.g., Hafiz Muhammad Umar"
                            value={student.fatherName}
                            onChange={(e) =>
                              handleStudentChange(
                                student.id,
                                "fatherName",
                                e.target.value
                              )
                            }
                            data-testid={`input-student-father-${index}`}
                          />
                        </div>
                        <div>
                          <Label className="text-xs text-muted-foreground">Date of Birth</Label>
                          <Input
                            placeholder="e.g., 26-09-2018"
                            value={student.dateOfBirth}
                            onChange={(e) =>
                              handleStudentChange(
                                student.id,
                                "dateOfBirth",
                                e.target.value
                              )
                            }
                            data-testid={`input-student-dob-${index}`}
                          />
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <Label className="text-xs text-muted-foreground">Telephone Number</Label>
                          <Input
                            placeholder="e.g., 923003842986"
                            value={student.telephoneNumber}
                            onChange={(e) =>
                              handleStudentChange(
                                student.id,
                                "telephoneNumber",
                                e.target.value
                              )
                            }
                            data-testid={`input-student-phone-${index}`}
                          />
                        </div>
                      </div>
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

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleAddStudent}
              className="w-full"
              data-testid="button-add-student-bottom"
            >
              <Plus className="h-4 w-4 mr-1" />
              Add Student
            </Button>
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
