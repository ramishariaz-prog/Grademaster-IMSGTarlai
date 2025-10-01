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
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import type { School, Teacher } from "@shared/schema";
import { GraduationCap, Plus } from "lucide-react";

export default function SelectProfile() {
  const [, setLocation] = useLocation();
  const { setSelectedProfile } = useSelectedProfile();
  const { toast } = useToast();

  const [selectedSchoolId, setSelectedSchoolId] = useState<string>("");
  const [selectedTeacherId, setSelectedTeacherId] = useState<string>("");
  const [onboardDialogOpen, setOnboardDialogOpen] = useState(false);
  const [newSchoolName, setNewSchoolName] = useState("");
  const [newTeacherName, setNewTeacherName] = useState("");

  const { data: schools = [], isLoading: loadingSchools } = useQuery<School[]>({
    queryKey: ["/api/schools"],
  });

  const { data: teachers = [], isLoading: loadingTeachers } = useQuery<Teacher[]>({
    queryKey: ["/api/schools", selectedSchoolId, "teachers"],
    enabled: !!selectedSchoolId,
  });

  const onboardMutation = useMutation({
    mutationFn: async (data: { schoolName: string; teacherName: string }) => {
      const response = await apiRequest("POST", "/api/onboard", data);
      return await response.json();
    },
    onSuccess: async (result: { school: School; teacher: Teacher }) => {
      await queryClient.invalidateQueries({ queryKey: ["/api/schools"] });
      await queryClient.invalidateQueries({ 
        queryKey: ["/api/schools", result.school.id, "teachers"] 
      });
      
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
      setLocation("/");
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
    if (!selectedSchoolId || !selectedTeacherId) {
      toast({
        title: "Selection Required",
        description: "Please select both a school and a teacher profile.",
        variant: "destructive",
      });
      return;
    }

    const school = schools.find((s) => s.id === selectedSchoolId);
    const teacher = teachers.find((t) => t.id === selectedTeacherId);

    if (school && teacher) {
      setSelectedProfile({ school, teacher });
      setLocation("/");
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
            <Label htmlFor="school-select">School</Label>
            <Select
              value={selectedSchoolId}
              onValueChange={(value) => {
                setSelectedSchoolId(value);
                setSelectedTeacherId("");
              }}
              disabled={loadingSchools}
            >
              <SelectTrigger id="school-select" data-testid="select-school">
                <SelectValue placeholder={loadingSchools ? "Loading schools..." : "Select your school"} />
              </SelectTrigger>
              <SelectContent>
                {schools.map((school) => (
                  <SelectItem key={school.id} value={school.id} data-testid={`school-option-${school.id}`}>
                    {school.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {selectedSchoolId && (
            <div className="space-y-2">
              <Label htmlFor="teacher-select">Teacher Profile</Label>
              <Select
                value={selectedTeacherId}
                onValueChange={setSelectedTeacherId}
                disabled={loadingTeachers}
              >
                <SelectTrigger id="teacher-select" data-testid="select-teacher">
                  <SelectValue placeholder={loadingTeachers ? "Loading teachers..." : "Select your profile"} />
                </SelectTrigger>
                <SelectContent>
                  {teachers.map((teacher) => (
                    <SelectItem key={teacher.id} value={teacher.id} data-testid={`teacher-option-${teacher.id}`}>
                      {teacher.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          <Button
            className="w-full"
            onClick={handleContinue}
            disabled={!selectedSchoolId || !selectedTeacherId}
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
              </div>
              <DialogFooter>
                <Button
                  variant="outline"
                  onClick={() => {
                    setOnboardDialogOpen(false);
                    setNewSchoolName("");
                    setNewTeacherName("");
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
