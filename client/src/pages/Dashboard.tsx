import { useMemo, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { useSelectedProfile } from "@/contexts/SelectedProfileContext";
import { BarChart, TrendingUp, Users, Award, Calendar } from "lucide-react";
import { LineChart, Line, BarChart as RechartsBarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import type { Class } from "@shared/schema";
import { posthog } from "@/lib/posthog";

interface ExamResult {
  id: string;
  date: string;
  grade: string;
  examType: string;
  subject?: string | null;
  totalMarks: number;
  studentScores: string;
}

interface StudentScoreData {
  score: number | null;
  absent: boolean;
}

interface ParsedResult {
  id: string;
  date: string;
  grade: string;
  examType: string;
  subject?: string;
  totalMarks: number;
  studentScores: Record<string, StudentScoreData>;
}

export default function Dashboard() {
  const { selectedProfile } = useSelectedProfile();

  const { data: results = [] } = useQuery<ExamResult[]>({
    queryKey: ["/api/results"],
  });

  const { data: classes = [] } = useQuery<Class[]>({
    queryKey: ["/api/classes", { schoolId: selectedProfile?.school.id }],
    enabled: !!selectedProfile,
    select: (data) => {
      // Principals can see all classes, teachers only see their assigned class
      if (selectedProfile?.teacherRole === "principal") {
        return data;
      }
      return data.filter(c => c.id === selectedProfile?.classId);
    },
  });

  const { data: allSchoolStudents = [] } = useQuery<any[]>({
    queryKey: ["/api/students/school", selectedProfile?.school.id, classes.map(c => c.id).join(',')],
    queryFn: async () => {
      if (classes.length === 0) return [];
      
      const studentPromises = classes.map(async (classItem) => {
        const response = await fetch(`/api/students/class/${classItem.id}`);
        if (!response.ok) return [];
        return await response.json();
      });
      const studentArrays = await Promise.all(studentPromises);
      return studentArrays.flat();
    },
    enabled: !!selectedProfile && classes.length > 0,
  });

  const parsedResults: ParsedResult[] = useMemo(() => {
    return results.map((r) => ({
      ...r,
      subject: r.subject || undefined,
      studentScores: JSON.parse(r.studentScores) as Record<string, StudentScoreData>,
    }));
  }, [results]);

  const schoolStudentIds = useMemo(() => {
    return new Set(allSchoolStudents.map((s: any) => s.id));
  }, [allSchoolStudents]);

  const schoolFilteredResults = useMemo(() => {
    if (schoolStudentIds.size === 0) {
      return [];
    }
    
    return parsedResults.filter(result => {
      const resultStudentIds = Object.keys(result.studentScores);
      return resultStudentIds.some(studentId => schoolStudentIds.has(studentId));
    });
  }, [parsedResults, schoolStudentIds]);

  const classStats = useMemo(() => {
    const stats = new Map<string, {
      id: string;
      grade: string;
      name: string | null;
      totalResults: number;
      averageScore: number;
      passRate: number;
      studentCount: number;
    }>();

    classes.forEach((classItem) => {
      const classResults = schoolFilteredResults;
      const classStudents = allSchoolStudents.filter((s: any) => s.classId === classItem.id);
      
      let totalScores = 0;
      let totalPossible = 0;
      let passedCount = 0;
      let totalCount = 0;

      classResults.forEach((result) => {
        Object.values(result.studentScores).forEach((scoreData) => {
          if (!scoreData.absent && scoreData.score !== null) {
            totalScores += scoreData.score;
            totalPossible += result.totalMarks;
            totalCount++;
            
            const percentage = (scoreData.score / result.totalMarks) * 100;
            if (percentage >= 50) passedCount++;
          }
        });
      });

      const averagePercentage = totalCount > 0 ? (totalScores / totalPossible) * 100 : 0;
      const passRate = totalCount > 0 ? (passedCount / totalCount) * 100 : 0;

      stats.set(classItem.id, {
        id: classItem.id,
        grade: classItem.grade,
        name: classItem.name,
        totalResults: classResults.length,
        averageScore: Math.round(averagePercentage),
        passRate: Math.round(passRate),
        studentCount: classStudents.length,
      });
    });

    return stats;
  }, [classes, schoolFilteredResults, allSchoolStudents]);

  const monthlyTrends = useMemo(() => {
    const monthlyData = new Map<string, {
      month: string;
      averageScore: number;
      totalTests: number;
      totalScores: number;
      totalPossible: number;
    }>();

    schoolFilteredResults.forEach((result) => {
      const date = new Date(result.date);
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      const monthName = date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });

      if (!monthlyData.has(monthKey)) {
        monthlyData.set(monthKey, {
          month: monthName,
          averageScore: 0,
          totalTests: 0,
          totalScores: 0,
          totalPossible: 0,
        });
      }

      const data = monthlyData.get(monthKey)!;
      data.totalTests++;

      Object.values(result.studentScores).forEach((scoreData) => {
        if (!scoreData.absent && scoreData.score !== null) {
          data.totalScores += scoreData.score;
          data.totalPossible += result.totalMarks;
        }
      });
    });

    return Array.from(monthlyData.values())
      .map(data => ({
        month: data.month,
        averageScore: data.totalPossible > 0 ? Math.round((data.totalScores / data.totalPossible) * 100) : 0,
        totalTests: data.totalTests,
      }))
      .sort((a, b) => {
        const [aMonth, aYear] = a.month.split(' ');
        const [bMonth, bYear] = b.month.split(' ');
        const aDate = new Date(`${aMonth} 1, ${aYear}`);
        const bDate = new Date(`${bMonth} 1, ${bYear}`);
        return aDate.getTime() - bDate.getTime();
      });
  }, [schoolFilteredResults]);

  const classPerformanceData = useMemo(() => {
    return Array.from(classStats.values()).map(stat => ({
      grade: stat.name ? `${stat.grade}-${stat.name}` : stat.grade,
      averageScore: stat.averageScore,
      passRate: stat.passRate,
    }));
  }, [classStats]);

  const overallStats = useMemo(() => {
    let totalScores = 0;
    let totalPossible = 0;
    let passedCount = 0;
    let totalCount = 0;

    schoolFilteredResults.forEach((result) => {
      Object.values(result.studentScores).forEach((scoreData) => {
        if (!scoreData.absent && scoreData.score !== null) {
          totalScores += scoreData.score;
          totalPossible += result.totalMarks;
          totalCount++;
          
          const percentage = (scoreData.score / result.totalMarks) * 100;
          if (percentage >= 50) passedCount++;
        }
      });
    });

    return {
      averageScore: totalCount > 0 ? Math.round((totalScores / totalPossible) * 100) : 0,
      passRate: totalCount > 0 ? Math.round((passedCount / totalCount) * 100) : 0,
      totalTests: schoolFilteredResults.length,
      totalStudents: allSchoolStudents.length,
    };
  }, [schoolFilteredResults, allSchoolStudents]);

  useEffect(() => {
    if (selectedProfile) {
      posthog.capture('dashboard_viewed', {
        schoolId: selectedProfile.school.id,
        schoolName: selectedProfile.school.name,
        role: selectedProfile.teacherRole || 'teacher',
        grade: selectedProfile.grade,
        section: selectedProfile.section,
        totalResults: schoolFilteredResults.length,
        totalStudents: allSchoolStudents.length
      });
    }
  }, [selectedProfile, schoolFilteredResults.length, allSchoolStudents.length]);

  if (!selectedProfile) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="border-b">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center gap-3">
            <BarChart className="h-8 w-8 text-primary" />
            <div>
              <h1 className="text-2xl font-semibold">Progress Dashboard</h1>
              <p className="text-sm text-muted-foreground">
                Track class performance and trends over time
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 md:px-6 py-6 md:py-8 space-y-6 md:space-y-8">
        {/* Overview Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
          <Card className="p-4 md:p-6">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                <TrendingUp className="h-6 w-6 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Overall Average</p>
                <p className="text-2xl font-bold" data-testid="text-overall-average">
                  {overallStats.averageScore}%
                </p>
              </div>
            </div>
          </Card>

          <Card className="p-4 md:p-6">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-green-500/10">
                <Award className="h-6 w-6 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Pass Rate</p>
                <p className="text-2xl font-bold" data-testid="text-pass-rate">
                  {overallStats.passRate}%
                </p>
              </div>
            </div>
          </Card>

          <Card className="p-4 md:p-6">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-500/10">
                <Calendar className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Tests</p>
                <p className="text-2xl font-bold" data-testid="text-total-tests">
                  {overallStats.totalTests}
                </p>
              </div>
            </div>
          </Card>

          <Card className="p-4 md:p-6">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-purple-500/10">
                <Users className="h-6 w-6 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Students</p>
                <p className="text-2xl font-bold" data-testid="text-total-students">
                  {overallStats.totalStudents}
                </p>
              </div>
            </div>
          </Card>
        </div>

        {/* Performance Trends */}
        {monthlyTrends.length > 0 && (
          <Card className="p-4 md:p-6">
            <h2 className="text-lg font-semibold mb-4 md:mb-6">Performance Trends Over Time</h2>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={monthlyTrends}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis domain={[0, 100]} />
                <Tooltip />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="averageScore"
                  name="Average Score (%)"
                  stroke="hsl(var(--primary))"
                  strokeWidth={2}
                />
              </LineChart>
            </ResponsiveContainer>
          </Card>
        )}

        {/* Class Performance Comparison */}
        {classPerformanceData.length > 0 && (
          <Card className="p-4 md:p-6">
            <h2 className="text-lg font-semibold mb-4 md:mb-6">Class Performance Comparison</h2>
            <ResponsiveContainer width="100%" height={300}>
              <RechartsBarChart data={classPerformanceData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="grade" />
                <YAxis domain={[0, 100]} />
                <Tooltip />
                <Legend />
                <Bar dataKey="averageScore" name="Average Score (%)" fill="hsl(var(--primary))" />
                <Bar dataKey="passRate" name="Pass Rate (%)" fill="hsl(142, 76%, 36%)" />
              </RechartsBarChart>
            </ResponsiveContainer>
          </Card>
        )}

        {/* Class Details */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
          {Array.from(classStats.values()).map((stat) => (
            <Card key={stat.id} className="p-4 md:p-6">
              <h3 className="text-lg font-semibold mb-4">{stat.name ? `${stat.grade}-${stat.name}` : stat.grade}</h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Students</span>
                  <span className="font-medium">{stat.studentCount}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Tests Conducted</span>
                  <span className="font-medium">{stat.totalResults}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Average Score</span>
                  <span className="font-bold text-primary">{stat.averageScore}%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Pass Rate</span>
                  <span className="font-bold text-green-600">{stat.passRate}%</span>
                </div>
              </div>
            </Card>
          ))}
        </div>

        {schoolFilteredResults.length === 0 && (
          <Card className="p-12">
            <div className="text-center">
              <BarChart className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <p className="text-lg text-muted-foreground mb-2">No results yet</p>
              <p className="text-sm text-muted-foreground">
                Add exam results to see performance analytics and trends
              </p>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}
