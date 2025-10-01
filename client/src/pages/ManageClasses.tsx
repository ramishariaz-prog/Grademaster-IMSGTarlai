import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus, Users, Trash2, Eye, Pencil } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { getGradeLabel } from "@/lib/students";
import type { Class } from "@shared/schema";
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

export default function ManageClasses() {
  const { toast } = useToast();
  const { selectedProfile } = useSelectedProfile();
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isViewEditDialogOpen, setIsViewEditDialogOpen] = useState(false);
  const [selectedClassId, setSelectedClassId] = useState<string | null>(null);
  const [classToDelete, setClassToDelete] = useState<string | null>(null);

  const { data: classes = [], isLoading } = useQuery<Class[]>({
    queryKey: ["/api/classes", { schoolId: selectedProfile?.school.id }],
    enabled: !!selectedProfile,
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
              Create and manage student classes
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
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {classes.map((classItem) => (
              <Card
                key={classItem.id}
                className="p-6 hover-elevate"
                data-testid={`card-class-${classItem.id}`}
              >
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-semibold">
                      {getGradeLabel(classItem.grade, classItem.name)}
                    </h3>
                  </div>
                  <div className="flex gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleViewEdit(classItem.id)}
                      data-testid={`button-view-edit-class-${classItem.id}`}
                      title="View & Edit"
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDelete(classItem.id)}
                      data-testid={`button-delete-class-${classItem.id}`}
                      title="Delete"
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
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
