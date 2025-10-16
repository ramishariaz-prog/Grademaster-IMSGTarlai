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
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { queryClient } from "@/lib/queryClient";
import type { School, Class, Teacher } from "@shared/schema";
import { GraduationCap, Plus, ShieldCheck, User } from "lucide-react";
import { GRADES, GRADE_SECTIONS, getGradeLabel } from "@/lib/students";

export default function SelectProfile() {
  const [, setLocation] = useLocation();
  const { setSelectedProfile } = useSelectedProfile();
  const { toast } = useToast();

  const [loginType, setLoginType] = useState<"principal" | "teacher" | null>(null);
  const [selectedTeacherId, setSelectedTeacherId] = useState<string>("");
  const [selectedGradeSection, setSelectedGradeSection] = useState<string>("");

  // Auto-fetch the single school (IMS I-V)
  const { data: schools = [], isLoading: loadingSchools } = useQuery<School[]>({
    queryKey: ["/api/schools"],
  });

  const school = schools[0]; // Single school

  const { data: teachers = [], isLoading: loadingTeachers } = useQuery<Teacher[]>({
    queryKey: ["/api/schools", school?.id, "teachers"],
    enabled: !!school?.id,
  });

  const { data: classes = [], isLoading: loadingClasses } = useQuery<Class[]>({
    queryKey: ["/api/classes", { schoolId: school?.id }],
    enabled: !!school?.id,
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

  const principals = teachers.filter(t => t.role === "principal");
  const teachersList = teachers.filter(t => t.role === "teacher");
  const selectedTeacher = teachers.find(t => t.id === selectedTeacherId);

  const handleContinue = () => {
    if (!school || !selectedTeacherId) {
      toast({
        title: "Selection Required",
        description: "Please select your name to continue.",
        variant: "destructive",
      });
      return;
    }

    // For principals
    if (loginType === "principal") {
      const firstClass = classes[0];
      if (firstClass) {
        setSelectedProfile({ 
          school, 
          classId: firstClass.id,
          grade: firstClass.grade,
          section: firstClass.name || "",
          teacherId: selectedTeacher!.id,
          teacherRole: "principal"
        });
        setLocation("/dashboard");
      } else {
        toast({
          title: "No Classes Found",
          description: "Please create at least one class first.",
          variant: "destructive",
        });
      }
      return;
    }

    // For teachers
    if (!selectedGradeSection) {
      toast({
        title: "Selection Required",
        description: "Please select your assigned class.",
        variant: "destructive",
      });
      return;
    }

    const selectedCombo = allGradeSections.find(gs => gs.value === selectedGradeSection);

    if (selectedCombo && selectedTeacher) {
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
        section: selectedCombo.section,
        teacherId: selectedTeacher.id,
        teacherRole: "teacher"
      });
      setLocation("/dashboard");
    }
  };

  if (loadingSchools || loadingTeachers) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-4">
        <Card className="w-full max-w-md">
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground">Loading...</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!school) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-4">
        <Card className="w-full max-w-md">
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground">No school found. Please contact administrator.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Show login type selection screen
  if (!loginType) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-4">
        <Card className="w-full max-w-lg">
          <CardHeader className="text-center">
            <div className="flex justify-center mb-4">
              <GraduationCap className="h-12 w-12 text-primary" />
            </div>
            <CardTitle className="text-2xl">{school.name}</CardTitle>
            <CardDescription>Student Result Compilation System</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-center text-sm text-muted-foreground mb-6">
              Choose your login type to continue
            </p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card 
                className="cursor-pointer hover-elevate transition-colors border-2" 
                onClick={() => setLoginType("principal")}
                data-testid="card-principal-login"
              >
                <CardContent className="pt-6 pb-6 text-center">
                  <ShieldCheck className="h-12 w-12 text-primary mx-auto mb-3" />
                  <h3 className="font-semibold text-lg mb-2">Principal Login</h3>
                  <p className="text-sm text-muted-foreground">
                    Access all classes and school-wide data
                  </p>
                </CardContent>
              </Card>

              <Card 
                className="cursor-pointer hover-elevate transition-colors border-2" 
                onClick={() => setLoginType("teacher")}
                data-testid="card-teacher-login"
              >
                <CardContent className="pt-6 pb-6 text-center">
                  <User className="h-12 w-12 text-primary mx-auto mb-3" />
                  <h3 className="font-semibold text-lg mb-2">Class Login</h3>
                  <p className="text-sm text-muted-foreground">
                    Access your assigned class data
                  </p>
                </CardContent>
              </Card>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Principal Login Form
  if (loginType === "principal") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-4">
        <Card className="w-full max-w-md">
          <CardHeader>
            <Button 
              variant="ghost" 
              size="sm" 
              className="mb-2 w-fit" 
              onClick={() => {
                setLoginType(null);
                setSelectedTeacherId("");
              }}
            >
              ← Back
            </Button>
            <div className="flex items-center gap-3">
              <ShieldCheck className="h-8 w-8 text-primary" />
              <div>
                <CardTitle className="text-xl">Principal Login</CardTitle>
                <CardDescription>{school.name}</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="rounded-md bg-muted p-3">
              <p className="text-sm">
                You will have access to all classes and grades in the school.
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="principal-select">Select Principal Name</Label>
              <Select
                value={selectedTeacherId}
                onValueChange={setSelectedTeacherId}
              >
                <SelectTrigger id="principal-select" data-testid="select-principal">
                  <SelectValue placeholder="Select your name" />
                </SelectTrigger>
                <SelectContent>
                  {principals.length === 0 ? (
                    <div className="px-2 py-6 text-center text-sm text-muted-foreground">
                      No principals found.
                    </div>
                  ) : (
                    principals.map((principal) => (
                      <SelectItem 
                        key={principal.id} 
                        value={principal.id}
                        data-testid={`principal-option-${principal.id}`}
                      >
                        {principal.name}
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
            </div>

            <Button
              className="w-full"
              onClick={handleContinue}
              disabled={!selectedTeacherId}
              data-testid="button-principal-continue"
            >
              Continue
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Teacher/Class Login Form
  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <Button 
            variant="ghost" 
            size="sm" 
            className="mb-2 w-fit" 
            onClick={() => {
              setLoginType(null);
              setSelectedTeacherId("");
              setSelectedGradeSection("");
            }}
          >
            ← Back
          </Button>
          <div className="flex items-center gap-3">
            <User className="h-8 w-8 text-primary" />
            <div>
              <CardTitle className="text-xl">Class Login</CardTitle>
              <CardDescription>{school.name}</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="teacher-select">Select Your Name</Label>
            <Select
              value={selectedTeacherId}
              onValueChange={setSelectedTeacherId}
            >
              <SelectTrigger id="teacher-select" data-testid="select-teacher">
                <SelectValue placeholder="Select your name" />
              </SelectTrigger>
              <SelectContent>
                {teachersList.length === 0 ? (
                  <div className="px-2 py-6 text-center text-sm text-muted-foreground">
                    No teachers found.
                  </div>
                ) : (
                  teachersList.map((teacher) => (
                    <SelectItem 
                      key={teacher.id} 
                      value={teacher.id}
                      data-testid={`teacher-option-${teacher.id}`}
                    >
                      {teacher.name}
                    </SelectItem>
                  ))
                )}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="class-select">Select Your Class</Label>
            <Select
              value={selectedGradeSection}
              onValueChange={setSelectedGradeSection}
              disabled={!selectedTeacherId}
            >
              <SelectTrigger id="class-select" data-testid="select-class">
                <SelectValue placeholder={!selectedTeacherId ? "First select your name" : "Select your assigned class"} />
              </SelectTrigger>
              <SelectContent>
                {allGradeSections.map((gradeSection) => (
                  <SelectItem 
                    key={gradeSection.value} 
                    value={gradeSection.value}
                    data-testid={`class-option-${gradeSection.value}`}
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
            disabled={!selectedTeacherId || !selectedGradeSection}
            data-testid="button-teacher-continue"
          >
            Continue
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
