import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { useEffect } from "react";
import { insertStudentSchema, type InsertStudent, type Student } from "@shared/schema";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";

interface StudentProfileDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  classId: string;
  student?: Student;
}

export function StudentProfileDialog({
  open,
  onOpenChange,
  classId,
  student,
}: StudentProfileDialogProps) {
  const { toast } = useToast();
  const isEditing = !!student;

  const form = useForm<InsertStudent>({
    resolver: zodResolver(insertStudentSchema),
    defaultValues: student
      ? {
          name: student.name,
          rollNumber: student.rollNumber,
          admissionRegisterNo: student.admissionRegisterNo,
          serialNo: student.serialNo,
          dateOfAdmission: student.dateOfAdmission,
          fatherName: student.fatherName,
          dateOfBirth: student.dateOfBirth,
          telephoneNumber: student.telephoneNumber,
          classId: student.classId,
        }
      : {
          name: "",
          rollNumber: "",
          admissionRegisterNo: "",
          serialNo: "",
          dateOfAdmission: "",
          fatherName: "",
          dateOfBirth: "",
          telephoneNumber: "",
          classId,
        },
  });

  useEffect(() => {
    if (student) {
      form.reset({
        name: student.name,
        rollNumber: student.rollNumber,
        admissionRegisterNo: student.admissionRegisterNo,
        serialNo: student.serialNo,
        dateOfAdmission: student.dateOfAdmission,
        fatherName: student.fatherName,
        dateOfBirth: student.dateOfBirth,
        telephoneNumber: student.telephoneNumber,
        classId: student.classId,
      });
    } else {
      form.reset({
        name: "",
        rollNumber: "",
        admissionRegisterNo: "",
        serialNo: "",
        dateOfAdmission: "",
        fatherName: "",
        dateOfBirth: "",
        telephoneNumber: "",
        classId,
      });
    }
  }, [student, classId, form]);

  const createMutation = useMutation({
    mutationFn: async (data: InsertStudent) => {
      const response = await apiRequest("POST", "/api/students", data);
      return await response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/students"] });
      queryClient.invalidateQueries({ queryKey: ["/api/students/by-classes"] });
      toast({
        title: "Student added",
        description: "The student profile has been created successfully.",
      });
      onOpenChange(false);
      form.reset();
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async (data: Partial<InsertStudent>) => {
      const response = await apiRequest("PUT", `/api/students/${student?.id}`, data);
      return await response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/students"] });
      queryClient.invalidateQueries({ queryKey: ["/api/students/by-classes"] });
      toast({
        title: "Student updated",
        description: "The student profile has been updated successfully.",
      });
      onOpenChange(false);
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: InsertStudent) => {
    if (isEditing) {
      updateMutation.mutate(data);
    } else {
      createMutation.mutate(data);
    }
  };

  const handleOpenChange = (newOpen: boolean) => {
    if (!newOpen && !createMutation.isPending && !updateMutation.isPending) {
      form.reset();
    }
    onOpenChange(newOpen);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto" data-testid="dialog-student-profile">
        <DialogHeader>
          <DialogTitle>
            {isEditing ? "Edit Student Profile" : "Add Student Profile"}
          </DialogTitle>
          <DialogDescription>
            Enter complete student information for the student register.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="admissionRegisterNo"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Admission Register No.</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Enter admission register number"
                        {...field}
                        data-testid="input-admission-register-no"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="serialNo"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Serial No.</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Enter serial number"
                        {...field}
                        data-testid="input-serial-no"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="rollNumber"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Roll Number</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Enter roll number"
                        {...field}
                        data-testid="input-roll-number"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Student Name</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Enter student name"
                        {...field}
                        data-testid="input-student-name"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="fatherName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Father's Name</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Enter father's name"
                        {...field}
                        data-testid="input-father-name"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="dateOfBirth"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Date of Birth</FormLabel>
                    <FormControl>
                      <Input
                        type="date"
                        {...field}
                        data-testid="input-date-of-birth"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="dateOfAdmission"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Date of Admission</FormLabel>
                    <FormControl>
                      <Input
                        type="date"
                        {...field}
                        data-testid="input-date-of-admission"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="telephoneNumber"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Telephone Number</FormLabel>
                    <FormControl>
                      <Input
                        type="tel"
                        placeholder="Enter telephone number"
                        {...field}
                        data-testid="input-telephone-number"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => handleOpenChange(false)}
                disabled={createMutation.isPending || updateMutation.isPending}
                data-testid="button-cancel-student-profile"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={createMutation.isPending || updateMutation.isPending}
                data-testid="button-save-student-profile"
              >
                {createMutation.isPending || updateMutation.isPending
                  ? "Saving..."
                  : isEditing
                  ? "Update Student"
                  : "Add Student"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
