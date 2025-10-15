import { useState, useMemo } from "react";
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
import { queryClient } from "@/lib/queryClient";
import type { School, Class } from "@shared/schema";
import { GraduationCap, Plus } from "lucide-react";
import { GRADES, GRADE_SECTIONS, getGradeLabel } from "@/lib/students";

export default function SelectProfile() {
  const [, setLocation] = useLocation();
  const { setSelectedProfile } = useSelectedProfile();
  const { toast } = useToast();

  const [selectedSchoolId, setSelectedSchoolId] = useState<string>("");
  const [selectedGradeSection, setSelectedGradeSection] = useState<string>("");
  const [onboardDialogOpen, setOnboardDialogOpen] = useState(false);
  const [newSchoolName, setNewSchoolName] = useState("");

  const { data: schools = [], isLoading: loadingSchools } = useQuery<School[]>({
    queryKey: ["/api/schools"],
  });

  const { data: classes = [], isLoading: loadingClasses } = useQuery<Class[]>({
    queryKey: ["/api/classes", { schoolId: selectedSchoolId }],
    enabled: !!selectedSchoolId,
  });

  // Generate all grade-section combinations
  const allGradeSections = useMemo(() => {
    const combinations: Array<{ value: string; label: string; grade: string; section: string }> = [];
    GRADES.forEach(grade => {
      const sections = GRADE_SECTIONS[grade] || [];
      sections.forEach(section => {
        const label = getGradeLabel(grade, section);
        combinations.push({
          value: `${grade}-${section}`,
          label,
          grade,
          section
        });
      });
    });
    return combinations;
  }, []);

  const onboardMutation = useMutation({
    mutationFn: async (schoolName: string) => {
      const response = await fetch("/api/schools", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: schoolName }),
      });
      if (!response.ok) throw new Error("Failed to create school");
      return await response.json();
    },
    onSuccess: async (newSchool: School) => {
      await queryClient.invalidateQueries({ queryKey: ["/api/schools"] });
      
      toast({
        title: "School Added",
        description: `Successfully added ${newSchool.name}`,
      });

      setOnboardDialogOpen(false);
      setNewSchoolName("");
    },
    onError: (error: Error) => {
      const errorMessage = error.message.includes("unique")
        ? "This school name already exists. Please use a different name."
        : error.message;
      
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      });
    },
  });

  const handleContinue = () => {
    if (!selectedSchoolId || !selectedGradeSection) {
      toast({
        title: "Selection Required",
        description: "Please select school and grade.",
        variant: "destructive",
      });
      return;
    }

    const school = schools.find((s) => s.id === selectedSchoolId);
    const selectedCombo = allGradeSections.find(gs => gs.value === selectedGradeSection);

    if (school && selectedCombo) {
      // Find the matching class from database
      const matchingClass = classes.find(
        c => c.grade === selectedCombo.grade && c.name === selectedCombo.section
      );

      if (!matchingClass) {
        toast({
          title: "Class Not Found",
          description: `No class found for ${selectedCombo.label}. Please create the class first.`,
          variant: "destructive",
        });
        return;
      }

      setSelectedProfile({ 
        school, 
        classId: matchingClass.id,
        grade: selectedCombo.grade,
        section: selectedCombo.section
      });
      setLocation("/dashboard");
    }
  };

  const handleOnboard = () => {
    if (!newSchoolName.trim()) {
      toast({
        title: "School Name Required",
        description: "Please enter a school name.",
        variant: "destructive",
      });
      return;
    }

    onboardMutation.mutate(newSchoolName.trim());
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <GraduationCap className="h-12 w-12 text-primary" />
          </div>
          <CardTitle className="text-2xl">Student Result Compilation</CardTitle>
          <CardDescription>Select your school and grade to continue</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="school-select">Select School</Label>
            <Select
              value={selectedSchoolId}
              onValueChange={setSelectedSchoolId}
              disabled={loadingSchools}
            >
              <SelectTrigger id="school-select" data-testid="select-school">
                <SelectValue placeholder={loadingSchools ? "Loading..." : "Select school"} />
              </SelectTrigger>
              <SelectContent>
                {schools.length === 0 ? (
                  <div className="px-2 py-6 text-center text-sm text-muted-foreground">
                    No schools found. Add a new school to get started.
                  </div>
                ) : (
                  schools.map((school) => (
                    <SelectItem 
                      key={school.id} 
                      value={school.id}
                      data-testid={`school-option-${school.id}`}
                    >
                      {school.name}
                    </SelectItem>
                  ))
                )}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="grade-select">Select Grade</Label>
            <Select
              value={selectedGradeSection}
              onValueChange={setSelectedGradeSection}
              disabled={!selectedSchoolId}
            >
              <SelectTrigger id="grade-select" data-testid="select-grade">
                <SelectValue placeholder={!selectedSchoolId ? "First select a school" : "Select grade"} />
              </SelectTrigger>
              <SelectContent>
                {allGradeSections.map((gradeSection) => (
                  <SelectItem 
                    key={gradeSection.value} 
                    value={gradeSection.value}
                    data-testid={`grade-option-${gradeSection.value}`}
                  >
                    {gradeSection.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <Button
            className="w-full"
            onClick={handleContinue}
            disabled={!selectedSchoolId || !selectedGradeSection}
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
                Add New School
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add New School</DialogTitle>
                <DialogDescription>
                  Register a new school in the system.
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
              </div>
              <DialogFooter>
                <Button
                  variant="outline"
                  onClick={() => {
                    setOnboardDialogOpen(false);
                    setNewSchoolName("");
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
                  {onboardMutation.isPending ? "Adding..." : "Add School"}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </CardContent>
      </Card>
    </div>
  );
}
