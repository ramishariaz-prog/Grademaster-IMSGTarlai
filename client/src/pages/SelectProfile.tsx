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
import { GraduationCap, BookOpen, ShieldCheck } from "lucide-react";
import { GRADES, GRADE_SECTIONS, getGradeLabel } from "@/lib/students";
import { posthog } from "@/lib/posthog";

export default function SelectProfile() {
  const [, setLocation] = useLocation();
  const { setSelectedProfile } = useSelectedProfile();
  const { toast } = useToast();

  const [loginType, setLoginType] = useState<"principal" | "grade" | null>(null);
  const [selectedPrincipalId, setSelectedPrincipalId] = useState<string>("");
  const [selectedGradeSection, setSelectedGradeSection] = useState<string>("");

  // Auto-fetch the single school (IMS I-V)
  const { data: schools = [], isLoading: loadingSchools } = useQuery<School[]>({
    queryKey: ["/api/schools"],
  });

  const school = schools[0]; // Single school

  const { data: teachers = [], isLoading: loadingTeachers } = useQuery<Teacher[]>({
    queryKey: ["/api/schools", school?.id, "teachers"],
    enabled: !!school?.id && loginType === "principal",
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
      if (sections.length === 0) {
        // No sections, just add the grade itself
        const label = getGradeLabel(grade, null);
        combinations.push({
          value: grade,
          label,
          grade,
          section: ""
        });
      } else {
        sections.forEach(section => {
          const label = getGradeLabel(grade, section);
          combinations.push({
            value: `${grade}-${section}`,
            label,
            grade,
            section
          });
        });
      }
    });
    return combinations;
  }, []);

  const principals = teachers.filter(t => t.role === "principal");

  const handlePrincipalContinue = () => {
    if (!school || !selectedPrincipalId) {
      toast({
        title: "Selection Required",
        description: "Please select your name to continue.",
        variant: "destructive",
      });
      return;
    }

    const selectedPrincipal = principals.find(p => p.id === selectedPrincipalId);
    const firstClass = classes[0];
    
    if (firstClass && selectedPrincipal) {
      posthog.capture('profile_selected', {
        role: 'principal',
        schoolId: school.id,
        schoolName: school.name,
        teacherId: selectedPrincipal.id,
        teacherName: selectedPrincipal.name,
        totalClasses: classes.length
      });
      
      setSelectedProfile({ 
        school, 
        classId: firstClass.id,
        grade: firstClass.grade,
        section: firstClass.name || "",
        teacherId: selectedPrincipal.id,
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
  };

  const handleGradeContinue = () => {
    if (!school || !selectedGradeSection) {
      toast({
        title: "Selection Required",
        description: "Please select a class to continue.",
        variant: "destructive",
      });
      return;
    }

    const selectedCombo = allGradeSections.find(gs => gs.value === selectedGradeSection);

    if (selectedCombo) {
      const matchingClass = classes.find(
        c => c.grade === selectedCombo.grade && (c.name || "") === selectedCombo.section
      );

      if (!matchingClass) {
        toast({
          title: "Class Not Found",
          description: `No class found for ${selectedCombo.label}. Please create the class first.`,
          variant: "destructive",
        });
        return;
      }

      posthog.capture('profile_selected', {
        role: 'teacher',
        schoolId: school.id,
        schoolName: school.name,
        grade: selectedCombo.grade,
        section: selectedCombo.section,
        classId: matchingClass.id
      });

      setSelectedProfile({ 
        school, 
        classId: matchingClass.id,
        grade: selectedCombo.grade,
        section: selectedCombo.section,
        teacherId: undefined,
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
                onClick={() => {
                  posthog.capture('login_type_selected', {
                    loginType: 'principal',
                    schoolId: school.id,
                    schoolName: school.name
                  });
                  setLoginType("principal");
                }}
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
                onClick={() => {
                  posthog.capture('login_type_selected', {
                    loginType: 'teacher',
                    schoolId: school.id,
                    schoolName: school.name
                  });
                  setLoginType("grade");
                }}
                data-testid="card-grade-login"
              >
                <CardContent className="pt-6 pb-6 text-center">
                  <BookOpen className="h-12 w-12 text-primary mx-auto mb-3" />
                  <h3 className="font-semibold text-lg mb-2">Grade Login</h3>
                  <p className="text-sm text-muted-foreground">
                    Select a grade/class to manage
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
                setSelectedPrincipalId("");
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
                value={selectedPrincipalId}
                onValueChange={setSelectedPrincipalId}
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
              onClick={handlePrincipalContinue}
              disabled={!selectedPrincipalId}
              data-testid="button-principal-continue"
            >
              Continue
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Grade Login Form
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
              setSelectedGradeSection("");
            }}
          >
            ← Back
          </Button>
          <div className="flex items-center gap-3">
            <BookOpen className="h-8 w-8 text-primary" />
            <div>
              <CardTitle className="text-xl">Grade Login</CardTitle>
              <CardDescription>{school.name}</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="grade-select">Select Grade/Class</Label>
            <Select
              value={selectedGradeSection}
              onValueChange={setSelectedGradeSection}
            >
              <SelectTrigger id="grade-select" data-testid="select-grade">
                <SelectValue placeholder="Select a grade and section" />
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
            onClick={handleGradeContinue}
            disabled={!selectedGradeSection}
            data-testid="button-grade-continue"
          >
            Continue
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
