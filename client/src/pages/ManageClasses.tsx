import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus, Users, Trash2, Pencil, ChevronDown, ChevronUp } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { getGradeLabel } from "@/lib/students";
import type { Class, Student } from "@shared/schema";
import { AddClassDialog } from "@/components/AddClassDialog";
import { ViewEditClassDialog } from "@/components/ViewEditClassDialog";
import { useSelectedProfile } from "@/contexts/SelectedProfileContext";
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export default function ManageClasses() {
  const { toast } = useToast();
  const { selectedProfile } = useSelectedProfile();
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isViewEditDialogOpen, setIsViewEditDialogOpen] = useState(false);
  const [selectedClassId, setSelectedClassId] = useState<string | null>(null);
  const [classToDelete, setClassToDelete] = useState<string | null>(null);
  const [expandedClasses, setExpandedClasses] = useState<Set<string>>(new Set());

  const { data: classes = [], isLoading, refetch } = useQuery<Class[]>({
    queryKey: ["/api/classes", { schoolId: selectedProfile?.school.id }],
    enabled: !!selectedProfile && !!selectedProfile.school?.id,
    staleTime: 0,
  });

  useEffect(() => {
    if (classes.length > 0) {
      setExpandedClasses(new Set(classes.map(c => c.id)));
    }
  }, [classes]);

  useEffect(() => {
    if (selectedProfile?.school.id) {
      queryClient.invalidateQueries({ queryKey: ["/api/classes"] });
      refetch();
    }
  }, [selectedProfile?.school.id, refetch]);

  const { data: studentsData = {} } = useQuery<Record<string, Student[]>>({
    queryKey: ["/api/students/by-classes", { classIds: classes.map(c => c.id).join(",") }],
    enabled: classes.length > 0 && classes.every(c => c.id),
    staleTime: 0,
    queryFn: async () => {
      if (!classes.length) return {};
      
      const result: Record<string, Student[]> = {};
      await Promise.all(
        classes.filter(c => c.id).map(async (classItem) => {
          try {
            const response = await fetch(`/api/students?classId=${classItem.id}`);
            if (response.ok) {
              result[classItem.id] = await response.json();
            } else {
              result[classItem.id] = [];
            }
          } catch (error) {
            console.error(`Failed to fetch students for class ${classItem.id}:`, error);
            result[classItem.id] = [];
          }
        })
      );
      return result;
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (classId: string) => {
      const response = await fetch(`/api/classes/${classId}`, {
        method: "DELETE",
      });
      if (!response.ok) throw new Error("Failed to delete class");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/classes"] });
      toast({
        title: "Class deleted",
        description: "The class and all its students have been removed.",
      });
      setClassToDelete(null);
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleViewEdit = (classId: string) => {
    setSelectedClassId(classId);
    setIsViewEditDialogOpen(true);
  };

  const handleDelete = (classId: string) => {
    setClassToDelete(classId);
  };

  const handleConfirmDelete = () => {
    if (classToDelete) {
      deleteMutation.mutate(classToDelete);
    }
  };

  const toggleExpand = (classId: string) => {
    setExpandedClasses(prev => {
      const next = new Set(prev);
      if (next.has(classId)) {
        next.delete(classId);
      } else {
        next.add(classId);
      }
      return next;
    });
  };

  if (!selectedProfile || !selectedProfile.school) {
    return <div>Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold">Manage Classes</h1>
            <p className="text-muted-foreground mt-1">
              View and manage all your classes and students
            </p>
          </div>
          <Button
            onClick={() => setIsAddDialogOpen(true)}
            data-testid="button-add-class"
          >
            <Plus className="h-4 w-4 mr-2" />
            Add Class
          </Button>
        </div>

        {isLoading ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground">Loading classes...</p>
          </div>
        ) : classes.length === 0 ? (
          <Card className="p-12 text-center">
            <Users className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h2 className="text-xl font-semibold mb-2">No classes yet</h2>
            <p className="text-muted-foreground mb-6">
              Create your first class to start managing student profiles
            </p>
            <Button
              onClick={() => setIsAddDialogOpen(true)}
              data-testid="button-add-first-class"
            >
              <Plus className="h-4 w-4 mr-2" />
              Add Your First Class
            </Button>
          </Card>
        ) : (
          <div className="space-y-4">
            {classes.map((classItem) => {
              const students = studentsData[classItem.id] || [];
              const isExpanded = expandedClasses.has(classItem.id);

              return (
                <Card
                  key={classItem.id}
                  className="overflow-hidden"
                  data-testid={`card-class-${classItem.id}`}
                >
                  <div className="p-4 flex items-center justify-between bg-muted/30">
                    <div className="flex items-center gap-4 flex-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => toggleExpand(classItem.id)}
                        data-testid={`button-toggle-class-${classItem.id}`}
                      >
                        {isExpanded ? (
                          <ChevronUp className="h-5 w-5" />
                        ) : (
                          <ChevronDown className="h-5 w-5" />
                        )}
                      </Button>
                      <div>
                        <h3 className="text-lg font-semibold">
                          {getGradeLabel(classItem.grade, classItem.name)}
                        </h3>
                        <p className="text-sm text-muted-foreground">
                          {students.length} student{students.length !== 1 ? "s" : ""}
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleViewEdit(classItem.id)}
                        data-testid={`button-view-edit-class-${classItem.id}`}
                      >
                        <Pencil className="h-4 w-4 mr-2" />
                        Edit Students
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDelete(classItem.id)}
                        data-testid={`button-delete-class-${classItem.id}`}
                      >
                        <Trash2 className="h-4 w-4 mr-2 text-destructive" />
                        Delete Class
                      </Button>
                    </div>
                  </div>

                  {isExpanded && students.length > 0 && (
                    <div className="p-4">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead className="w-24">Roll No.</TableHead>
                            <TableHead>Student Name</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {students
                            .sort((a, b) => a.rollNumber - b.rollNumber)
                            .map((student) => (
                              <TableRow
                                key={student.id}
                                data-testid={`row-student-${student.id}`}
                              >
                                <TableCell className="font-mono">
                                  {student.rollNumber}
                                </TableCell>
                                <TableCell>{student.name}</TableCell>
                              </TableRow>
                            ))}
                        </TableBody>
                      </Table>
                    </div>
                  )}

                  {isExpanded && students.length === 0 && (
                    <div className="p-8 text-center text-muted-foreground">
                      <p>No students in this class</p>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleViewEdit(classItem.id)}
                        className="mt-4"
                        data-testid={`button-add-students-${classItem.id}`}
                      >
                        <Plus className="h-4 w-4 mr-2" />
                        Add Students
                      </Button>
                    </div>
                  )}
                </Card>
              );
            })}
          </div>
        )}
      </div>

      {selectedProfile && selectedProfile.school && (
        <AddClassDialog
          open={isAddDialogOpen}
          onOpenChange={setIsAddDialogOpen}
          schoolId={selectedProfile.school.id}
        />
      )}

      <ViewEditClassDialog
        open={isViewEditDialogOpen}
        onOpenChange={setIsViewEditDialogOpen}
        classId={selectedClassId}
      />

      <AlertDialog
        open={classToDelete !== null}
        onOpenChange={(open) => !open && setClassToDelete(null)}
      >
        <AlertDialogContent data-testid="dialog-delete-class-confirmation">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Class</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this class? This will permanently
              remove the class and all its students. This action cannot be
              undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-testid="button-cancel-delete-class">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              data-testid="button-confirm-delete-class"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
