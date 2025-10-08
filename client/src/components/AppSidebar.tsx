import { useLocation, Link } from "wouter";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
} from "@/components/ui/sidebar";
import { useSelectedProfile } from "@/contexts/SelectedProfileContext";
import { Plus, FileText, Users, School, LogOut, User, BarChart, Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertTeacherSchema } from "@shared/schema";
import type { Teacher } from "@shared/schema";
import { z } from "zod";

const menuItems = [
  {
    title: "Dashboard",
    url: "/dashboard",
    icon: BarChart,
    testId: "link-dashboard",
  },
  {
    title: "New Result",
    url: "/new-result",
    icon: Plus,
    testId: "link-new-result",
  },
  {
    title: "View Results",
    url: "/results",
    icon: FileText,
    testId: "link-view-results",
  },
  {
    title: "Manage Classes",
    url: "/classes",
    icon: Users,
    testId: "link-manage-classes",
  },
];

const editTeacherFormSchema = insertTeacherSchema.pick({ name: true, role: true });
type EditTeacherFormValues = z.infer<typeof editTeacherFormSchema>;

export function AppSidebar() {
  const [location, setLocation] = useLocation();
  const { selectedProfile, clearSelectedProfile, setSelectedProfile } = useSelectedProfile();
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<EditTeacherFormValues>({
    resolver: zodResolver(editTeacherFormSchema),
    defaultValues: {
      name: "",
      role: "teacher",
    },
  });

  const updateTeacherMutation = useMutation({
    mutationFn: async (data: EditTeacherFormValues) => {
      const response = await apiRequest("PUT", `/api/teachers/${selectedProfile?.teacher.id}`, data);
      return await response.json();
    },
    onSuccess: async (updatedTeacher: Teacher) => {
      await queryClient.invalidateQueries({ 
        queryKey: ["/api/schools", selectedProfile?.school.id, "teachers"] 
      });
      await queryClient.invalidateQueries({ queryKey: ["/api/all-teachers-with-schools"] });
      
      if (selectedProfile) {
        setSelectedProfile({
          ...selectedProfile,
          teacher: updatedTeacher,
        });
      }
      
      toast({
        title: "Profile Updated",
        description: "Your teacher profile has been updated successfully.",
      });
      
      setEditDialogOpen(false);
    },
    onError: (error: Error) => {
      const errorMessage = error.message.includes("unique")
        ? "A teacher with this name already exists in this school."
        : error.message;
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      });
    },
  });

  const handleChangeProfile = () => {
    clearSelectedProfile();
    setLocation("/");
  };

  const handleEditProfile = () => {
    if (selectedProfile) {
      form.reset({
        name: selectedProfile.teacher.name,
        role: selectedProfile.teacher.role as "teacher" | "principal",
      });
      setEditDialogOpen(true);
    }
  };

  const onSubmit = (data: EditTeacherFormValues) => {
    updateTeacherMutation.mutate(data);
  };

  if (!selectedProfile) {
    return null;
  }

  return (
    <>
    <Sidebar>
      <SidebarHeader className="border-b px-4 py-3">
        <div className="flex items-center gap-2">
          <School className="h-5 w-5 text-primary" />
          <h2 className="font-semibold text-base">Result Tool</h2>
        </div>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {menuItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton
                    asChild
                    isActive={location === item.url}
                    data-testid={item.testId}
                  >
                    <Link href={item.url}>
                      <item.icon className="h-4 w-4" />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="border-t">
        <div className="px-3 py-3 space-y-3">
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 flex-shrink-0">
              <User className="h-4 w-4 text-primary" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate" data-testid="text-teacher-name">
                {selectedProfile.teacher.name}
              </p>
              <p className="text-xs text-muted-foreground truncate" data-testid="text-school-name">
                {selectedProfile.school.name}
              </p>
            </div>
            <Button
              size="icon"
              variant="ghost"
              onClick={handleEditProfile}
              data-testid="button-edit-profile"
            >
              <Pencil className="h-4 w-4" />
            </Button>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={handleChangeProfile}
            className="w-full justify-start gap-2"
            data-testid="button-change-profile"
          >
            <LogOut className="h-4 w-4" />
            Change Profile
          </Button>
        </div>
      </SidebarFooter>
    </Sidebar>

    <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
      <DialogContent data-testid="dialog-edit-profile">
        <DialogHeader>
          <DialogTitle>Edit Teacher Profile</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Name</FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="Enter teacher name" 
                      {...field} 
                      data-testid="input-teacher-name"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="role"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Role</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger data-testid="select-teacher-role">
                        <SelectValue placeholder="Select role" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="teacher">Teacher</SelectItem>
                      <SelectItem value="principal">Principal</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setEditDialogOpen(false)}
                data-testid="button-cancel-edit"
              >
                Cancel
              </Button>
              <Button 
                type="submit" 
                disabled={updateTeacherMutation.isPending}
                data-testid="button-save-profile"
              >
                {updateTeacherMutation.isPending ? "Saving..." : "Save Changes"}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
    </>
  );
}
