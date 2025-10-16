import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Search, Pencil, Trash2, Plus } from "lucide-react";
import type { Student } from "@shared/schema";
import { Card, CardContent } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import { queryClient } from "@/lib/queryClient";
import { StudentProfileDialog } from "./StudentProfileDialog";
import { posthog } from "@/lib/posthog";

interface StudentProfileTableProps {
  students: Student[];
  classId: string;
}

export function StudentProfileTable({ students, classId }: StudentProfileTableProps) {
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState("");
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | undefined>(undefined);
  const [studentToDelete, setStudentToDelete] = useState<Student | null>(null);

  const deleteMutation = useMutation({
    mutationFn: async (studentId: string) => {
      const response = await fetch(`/api/students/${studentId}`, {
        method: "DELETE",
      });
      if (!response.ok) throw new Error("Failed to delete student");
      return response.json();
    },
    onSuccess: () => {
      if (studentToDelete) {
        posthog.capture('student_deleted', {
          studentId: studentToDelete.id,
          classId: studentToDelete.classId,
          studentName: studentToDelete.name
        });
      }
      
      queryClient.invalidateQueries({ queryKey: ["/api/students"] });
      queryClient.invalidateQueries({ queryKey: ["/api/students/by-classes"] });
      toast({
        title: "Student deleted",
        description: "The student profile has been removed successfully.",
      });
      setStudentToDelete(null);
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const filteredStudents = students.filter((student) => {
    const searchLower = searchTerm.toLowerCase();
    return (
      student.name.toLowerCase().includes(searchLower) ||
      student.admissionRegisterNo.toLowerCase().includes(searchLower) ||
      student.fatherName.toLowerCase().includes(searchLower)
    );
  });

  const handleEdit = (student: Student) => {
    setEditingStudent(student);
  };

  const handleDelete = (student: Student) => {
    setStudentToDelete(student);
  };

  const handleConfirmDelete = () => {
    if (studentToDelete) {
      deleteMutation.mutate(studentToDelete.id);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by name or admission number..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
            data-testid="input-search-students"
          />
        </div>
        <Button
          onClick={() => setIsAddDialogOpen(true)}
          data-testid="button-add-student-profile"
        >
          <Plus className="h-4 w-4 mr-2" />
          Add Student Profile
        </Button>
      </div>

      {filteredStudents.length === 0 ? (
        <div className="text-center py-8 text-muted-foreground">
          {searchTerm ? "No students found matching your search." : "No students in this class yet."}
        </div>
      ) : (
        <>
          {/* Mobile Card View */}
          <div className="md:hidden space-y-4">
            {filteredStudents.map((student) => (
              <Card key={student.id} data-testid={`card-student-profile-${student.id}`}>
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <h3 className="font-semibold text-lg">{student.name}</h3>
                      <p className="text-sm text-muted-foreground font-mono">
                        {student.admissionRegisterNo}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleEdit(student)}
                        data-testid={`button-edit-student-${student.id}`}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDelete(student)}
                        data-testid={`button-delete-student-${student.id}`}
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 gap-2 text-sm">
                    <div>
                      <span className="text-muted-foreground">Father's Name:</span>
                      <p className="font-medium">{student.fatherName}</p>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <span className="text-muted-foreground">Date of Birth:</span>
                        <p className="font-medium">
                          {new Date(student.dateOfBirth).toLocaleDateString()}
                        </p>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Admission:</span>
                        <p className="font-medium">
                          {new Date(student.dateOfAdmission).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Telephone:</span>
                      <p className="font-medium font-mono">{student.telephoneNumber}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Desktop Table View */}
          <div className="hidden md:block border rounded-lg overflow-hidden">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-32">Adm. Reg. No.</TableHead>
                    <TableHead className="min-w-[150px]">Student Name</TableHead>
                    <TableHead className="min-w-[150px]">Father's Name</TableHead>
                    <TableHead className="w-32">Date of Birth</TableHead>
                    <TableHead className="w-32">Date of Admission</TableHead>
                    <TableHead className="w-32">Telephone</TableHead>
                    <TableHead className="w-24 text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredStudents.map((student) => (
                    <TableRow
                      key={student.id}
                      data-testid={`row-student-profile-${student.id}`}
                    >
                      <TableCell className="font-mono text-sm">
                        {student.admissionRegisterNo}
                      </TableCell>
                      <TableCell className="font-medium">{student.name}</TableCell>
                      <TableCell>{student.fatherName}</TableCell>
                      <TableCell>
                        {new Date(student.dateOfBirth).toLocaleDateString()}
                      </TableCell>
                      <TableCell>
                        {new Date(student.dateOfAdmission).toLocaleDateString()}
                      </TableCell>
                      <TableCell className="font-mono text-sm">
                        {student.telephoneNumber}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleEdit(student)}
                            data-testid={`button-edit-student-${student.id}`}
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleDelete(student)}
                            data-testid={`button-delete-student-${student.id}`}
                          >
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>
        </>
      )}

      <StudentProfileDialog
        open={isAddDialogOpen}
        onOpenChange={setIsAddDialogOpen}
        classId={classId}
      />

      <StudentProfileDialog
        open={!!editingStudent}
        onOpenChange={(open) => !open && setEditingStudent(undefined)}
        classId={classId}
        student={editingStudent}
      />

      <AlertDialog
        open={studentToDelete !== null}
        onOpenChange={(open) => !open && setStudentToDelete(null)}
      >
        <AlertDialogContent data-testid="dialog-delete-student-confirmation">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Student Profile</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete the profile for{" "}
              <span className="font-semibold">{studentToDelete?.name}</span>? This action
              cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-testid="button-cancel-delete-student">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              data-testid="button-confirm-delete-student"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
