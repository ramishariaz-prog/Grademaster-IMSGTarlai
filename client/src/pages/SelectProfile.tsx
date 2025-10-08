import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { useSelectedProfile } from "@/contexts/SelectedProfileContext";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import type { School, Teacher } from "@shared/schema";
import { GraduationCap, Plus } from "lucide-react";

export default function SelectProfile() {
  const [, setLocation] = useLocation();
  const { setSelectedProfile } = useSelectedProfile();
  const { toast } = useToast();

  const [selectedProfileCombo, setSelectedProfileCombo] = useState<string>("");
  const [onboardDialogOpen, setOnboardDialogOpen] = useState(false);
  const [newSchoolName, setNewSchoolName] = useState("");
  const [newTeacherName, setNewTeacherName] = useState("");
  const [newTeacherRole, setNewTeacherRole] = useState<"teacher" | "principal">("teacher");

  const { data: schools = [], isLoading: loadingSchools } = useQuery<School[]>({
    queryKey: ["/api/schools"],
  });

  const { data: allTeachers = [], isLoading: loadingAllTeachers } = useQuery<(Teacher & { schoolName: string })[]>({
    queryKey: ["/api/all-teachers-with-schools"],
    queryFn: async () => {
      const schoolsData = await fetch("/api/schools").then(res => res.json());
      const teachersPromises = schoolsData.map((school: School) =>
        fetch(`/api/schools/${school.id}/teachers`)
          .then(res => res.json())
          .then((teachers: Teacher[]) =>
            teachers.map(teacher => ({ ...teacher, schoolName: school.name }))
          )
      );
      const teachersArrays = await Promise.all(teachersPromises);
      return teachersArrays.flat();
    },
    enabled: schools.length > 0,
  });

  const onboardMutation = useMutation({
    mutationFn: async (data: { schoolName: string; teacherName: string; teacherRole: "teacher" | "principal" }) => {
      const response = await apiRequest("POST", "/api/onboard", data);
      return await response.json();
    },
    onSuccess: async (result: { school: School; teacher: Teacher }) => {
      await queryClient.invalidateQueries({ queryKey: ["/api/schools"] });
      await queryClient.invalidateQueries({ 
        queryKey: ["/api/schools", result.school.id, "teachers"] 
      });
      await queryClient.invalidateQueries({ queryKey: ["/api/all-teachers-with-schools"] });
      
      setSelectedProfile({
        school: result.school,
        teacher: result.teacher,
      });

      toast({
        title: "School and Teacher Added",
        description: `Successfully onboarded ${result.teacher.name} at ${result.school.name}`,
      });

      setOnboardDialogOpen(false);
      setNewSchoolName("");
      setNewTeacherName("");
      setNewTeacherRole("teacher");
      setLocation("/dashboard");
    },
    onError: (error: Error) => {
      const errorMessage = error.message.includes("unique")
        ? "This school or teacher name already exists. Please use a different name."
        : error.message;
      
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      });
    },
  });

  const handleContinue = () => {
    if (!selectedProfileCombo) {
      toast({
        title: "Selection Required",
        description: "Please select your teacher profile.",
        variant: "destructive",
      });
      return;
    }

    const [teacherId, schoolId] = selectedProfileCombo.split("|");
    const teacher = allTeachers.find((t) => t.id === teacherId);
    const school = schools.find((s) => s.id === schoolId);

    if (school && teacher) {
      setSelectedProfile({ school, teacher });
      setLocation("/dashboard");
    }
  };

  const handleOnboard = () => {
    if (!newSchoolName.trim() || !newTeacherName.trim()) {
      toast({
        title: "All Fields Required",
        description: "Please enter both school name and your name.",
        variant: "destructive",
      });
      return;
    }

    onboardMutation.mutate({
      schoolName: newSchoolName.trim(),
      teacherName: newTeacherName.trim(),
      teacherRole: newTeacherRole,
    });
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <GraduationCap className="h-12 w-12 text-primary" />
          </div>
          <CardTitle className="text-2xl">Teacher Result Compilation</CardTitle>
          <CardDescription>Select your school and profile to continue</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="profile-select">Select Your Profile</Label>
            <Select
              value={selectedProfileCombo}
              onValueChange={setSelectedProfileCombo}
              disabled={loadingSchools || loadingAllTeachers}
            >
              <SelectTrigger id="profile-select" data-testid="select-profile">
                <SelectValue placeholder={loadingSchools || loadingAllTeachers ? "Loading..." : "Select your teacher profile"} />
              </SelectTrigger>
              <SelectContent>
                {allTeachers.length === 0 ? (
                  <div className="px-2 py-6 text-center text-sm text-muted-foreground">
                    No teachers found. Add a new school and teacher to get started.
                  </div>
                ) : (
                  allTeachers.map((teacher) => (
                    <SelectItem 
                      key={`${teacher.id}|${teacher.schoolId}`} 
                      value={`${teacher.id}|${teacher.schoolId}`}
                      data-testid={`profile-option-${teacher.id}`}
                    >
                      {teacher.name} - {teacher.schoolName} ({teacher.role === "principal" ? "Principal" : "Teacher"})
                    </SelectItem>
                  ))
                )}
              </SelectContent>
            </Select>
            {allTeachers.length > 0 && (
              <p className="text-xs text-muted-foreground">
                {allTeachers.length === 1 
                  ? "1 profile available" 
                  : `${allTeachers.length} profiles available`}
              </p>
            )}
          </div>

          <Button
            className="w-full"
            onClick={handleContinue}
            disabled={!selectedProfileCombo}
            data-testid="button-continue"
          >
            Continue
          </Button>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-background px-2 text-muted-foreground">Or</span>
            </div>
          </div>

          <Dialog open={onboardDialogOpen} onOpenChange={setOnboardDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" className="w-full" data-testid="button-add-school">
                <Plus className="mr-2 h-4 w-4" />
                Add New School & Teacher
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add New School & Teacher</DialogTitle>
                <DialogDescription>
                  Register a new school and create your teacher profile in one step.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="new-school-name">School Name</Label>
                  <Input
                    id="new-school-name"
                    placeholder="Enter school name"
                    value={newSchoolName}
                    onChange={(e) => setNewSchoolName(e.target.value)}
                    data-testid="input-school-name"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="new-teacher-name">Your Name</Label>
                  <Input
                    id="new-teacher-name"
                    placeholder="Enter your name"
                    value={newTeacherName}
                    onChange={(e) => setNewTeacherName(e.target.value)}
                    data-testid="input-teacher-name"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Role</Label>
                  <RadioGroup
                    value={newTeacherRole}
                    onValueChange={(value) => setNewTeacherRole(value as "teacher" | "principal")}
                    data-testid="radio-role"
                  >
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="teacher" id="role-teacher" data-testid="radio-role-teacher" />
                      <Label htmlFor="role-teacher" className="font-normal cursor-pointer">
                        Teacher - Access only your own classes and results
                      </Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="principal" id="role-principal" data-testid="radio-role-principal" />
                      <Label htmlFor="role-principal" className="font-normal cursor-pointer">
                        Principal - Access all school data and results
                      </Label>
                    </div>
                  </RadioGroup>
                </div>
              </div>
              <DialogFooter>
                <Button
                  variant="outline"
                  onClick={() => {
                    setOnboardDialogOpen(false);
                    setNewSchoolName("");
                    setNewTeacherName("");
                    setNewTeacherRole("teacher");
                  }}
                  data-testid="button-cancel-onboard"
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleOnboard}
                  disabled={onboardMutation.isPending}
                  data-testid="button-submit-onboard"
                >
                  {onboardMutation.isPending ? "Adding..." : "Add School & Teacher"}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </CardContent>
      </Card>
    </div>
  );
}
