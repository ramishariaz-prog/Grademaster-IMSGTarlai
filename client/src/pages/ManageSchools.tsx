import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import type { School } from "@shared/schema";
import { Pencil, Trash2, Plus } from "lucide-react";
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

export default function ManageSchools() {
  const { toast } = useToast();
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedSchool, setSelectedSchool] = useState<School | null>(null);
  const [editedName, setEditedName] = useState("");
  const [newSchoolDialogOpen, setNewSchoolDialogOpen] = useState(false);
  const [newSchoolName, setNewSchoolName] = useState("");

  const { data: schools = [], isLoading } = useQuery<School[]>({
    queryKey: ["/api/schools"],
  });

  const updateMutation = useMutation({
    mutationFn: async (data: { id: string; name: string }) => {
      const response = await apiRequest("PUT", `/api/schools/${data.id}`, { name: data.name });
      return await response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/schools"] });
      toast({
        title: "School Updated",
        description: "School name has been updated successfully.",
      });
      setEditDialogOpen(false);
      setSelectedSchool(null);
      setEditedName("");
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/schools/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/schools"] });
      toast({
        title: "School Deleted",
        description: "School and all associated data have been deleted.",
      });
      setDeleteDialogOpen(false);
      setSelectedSchool(null);
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const createMutation = useMutation({
    mutationFn: async (name: string) => {
      const response = await apiRequest("POST", "/api/schools", { name });
      return await response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/schools"] });
      toast({
        title: "School Created",
        description: "New school has been created successfully.",
      });
      setNewSchoolDialogOpen(false);
      setNewSchoolName("");
    },
    onError: (error: Error) => {
      const errorMessage = error.message.includes("unique")
        ? "A school with this name already exists."
        : error.message;
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      });
    },
  });

  const handleEdit = (school: School) => {
    setSelectedSchool(school);
    setEditedName(school.name);
    setEditDialogOpen(true);
  };

  const handleDelete = (school: School) => {
    setSelectedSchool(school);
    setDeleteDialogOpen(true);
  };

  const handleUpdateSubmit = () => {
    if (!selectedSchool || !editedName.trim()) {
      toast({
        title: "Name Required",
        description: "Please enter a school name.",
        variant: "destructive",
      });
      return;
    }
    updateMutation.mutate({ id: selectedSchool.id, name: editedName.trim() });
  };

  const handleCreateSubmit = () => {
    if (!newSchoolName.trim()) {
      toast({
        title: "Name Required",
        description: "Please enter a school name.",
        variant: "destructive",
      });
      return;
    }
    createMutation.mutate(newSchoolName.trim());
  };

  if (isLoading) {
    return (
      <div className="container mx-auto px-6 py-8">
        <p className="text-muted-foreground">Loading schools...</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-6 py-8">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold" data-testid="text-page-title">Manage Schools</h1>
          <p className="text-muted-foreground mt-1">View, edit, and delete school information</p>
        </div>
        <Dialog open={newSchoolDialogOpen} onOpenChange={setNewSchoolDialogOpen}>
          <DialogTrigger asChild>
            <Button data-testid="button-add-school">
              <Plus className="mr-2 h-4 w-4" />
              Add School
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add New School</DialogTitle>
              <DialogDescription>Create a new school in the system.</DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="new-school-name">School Name</Label>
                <Input
                  id="new-school-name"
                  placeholder="Enter school name"
                  value={newSchoolName}
                  onChange={(e) => setNewSchoolName(e.target.value)}
                  data-testid="input-new-school-name"
                />
              </div>
            </div>
            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => {
                  setNewSchoolDialogOpen(false);
                  setNewSchoolName("");
                }}
                data-testid="button-cancel-new-school"
              >
                Cancel
              </Button>
              <Button
                onClick={handleCreateSubmit}
                disabled={createMutation.isPending}
                data-testid="button-submit-new-school"
              >
                {createMutation.isPending ? "Creating..." : "Create School"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {schools.length === 0 ? (
        <Card>
          <CardContent className="py-8 text-center">
            <p className="text-muted-foreground">No schools found. Add one to get started.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {schools.map((school) => (
            <Card key={school.id} data-testid={`card-school-${school.id}`}>
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle data-testid={`text-school-name-${school.id}`}>{school.name}</CardTitle>
                    <CardDescription>
                      Created: {school.createdAt ? new Date(school.createdAt).toLocaleDateString() : "N/A"}
                    </CardDescription>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleEdit(school)}
                      data-testid={`button-edit-school-${school.id}`}
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDelete(school)}
                      data-testid={`button-delete-school-${school.id}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit School</DialogTitle>
            <DialogDescription>Update the school name.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="edit-school-name">School Name</Label>
              <Input
                id="edit-school-name"
                value={editedName}
                onChange={(e) => setEditedName(e.target.value)}
                data-testid="input-edit-school-name"
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setEditDialogOpen(false);
                setSelectedSchool(null);
                setEditedName("");
              }}
              data-testid="button-cancel-edit"
            >
              Cancel
            </Button>
            <Button
              onClick={handleUpdateSubmit}
              disabled={updateMutation.isPending}
              data-testid="button-submit-edit"
            >
              {updateMutation.isPending ? "Updating..." : "Update School"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete "{selectedSchool?.name}" and all associated teachers, classes, students, and results.
              This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-testid="button-cancel-delete">Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => selectedSchool && deleteMutation.mutate(selectedSchool.id)}
              disabled={deleteMutation.isPending}
              data-testid="button-confirm-delete"
            >
              {deleteMutation.isPending ? "Deleting..." : "Delete School"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
