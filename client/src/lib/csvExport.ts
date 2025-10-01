import { calculatePercentage, calculateGrade, PAKISTANI_STUDENTS } from "./students";

export interface StudentScoreData {
  score: number | null;
  absent: boolean;
}

export interface ExamResult {
  id: string;
  date: string;
  grade: string;
  examType: string;
  subject?: string;
  totalMarks: number;
  studentScores: Record<string, StudentScoreData>;
}

export function exportResultToCSV(result: ExamResult): void {
  const rows: string[][] = [];
  
  rows.push([
    "Date:",
    new Date(result.date).toLocaleDateString(),
    "Grade:",
    result.grade === "Nursery" || result.grade === "Prep" ? result.grade : `Grade ${result.grade}`,
    "Exam:",
    result.examType,
    "Subject:",
    result.subject || "N/A",
    "Total Marks:",
    result.totalMarks.toString(),
  ]);
  
  rows.push([]);
  
  rows.push([
    "Position",
    "Student Name",
    "Score",
    "Percentage",
    "Grade",
    "Status",
  ]);
  
  const studentResults = PAKISTANI_STUDENTS.map((student) => {
    const scoreData = result.studentScores[student.id];
    if (!scoreData) {
      return {
        id: student.id,
        name: student.name,
        score: null as number | null,
        absent: false,
        percentage: null as number | null,
        grade: null as string | null,
        position: null as number | null,
      };
    }

    const percentage =
      scoreData.absent || scoreData.score === null
        ? null
        : calculatePercentage(scoreData.score, result.totalMarks);

    const grade = percentage !== null ? calculateGrade(percentage) : null;

    return {
      id: student.id,
      name: student.name,
      score: scoreData.score,
      absent: scoreData.absent,
      percentage,
      grade,
      position: null as number | null,
    };
  });

  const presentStudents = studentResults
    .filter((s) => !s.absent && s.score !== null)
    .sort((a, b) => (b.score || 0) - (a.score || 0));

  presentStudents.forEach((student, index) => {
    const matchingStudent = studentResults.find((s) => s.id === student.id);
    if (matchingStudent) {
      matchingStudent.position = index + 1;
    }
  });

  studentResults.forEach((student) => {
    rows.push([
      student.position?.toString() || "-",
      student.name,
      student.absent
        ? "-"
        : student.score !== null
        ? `${student.score}/${result.totalMarks}`
        : "-",
      student.percentage !== null ? `${student.percentage}%` : "-",
      student.grade || "-",
      student.absent ? "Absent" : "Present",
    ]);
  });

  rows.push([]);
  
  const classAverage =
    presentStudents.length > 0
      ? Math.round(
          presentStudents.reduce((sum, s) => sum + (s.percentage || 0), 0) /
            presentStudents.length
        )
      : 0;

  rows.push(["Class Average:", `${classAverage}%`]);
  rows.push(["Present Students:", presentStudents.length.toString()]);
  rows.push(["Total Students:", studentResults.length.toString()]);

  const csvContent = rows.map((row) => row.map((cell) => `"${cell}"`).join(",")).join("\n");

  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const link = document.createElement("a");
  const url = URL.createObjectURL(blob);
  
  link.setAttribute("href", url);
  link.setAttribute(
    "download",
    `result_${result.grade}_${result.examType}_${result.date}.csv`
  );
  link.style.visibility = "hidden";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export interface ExportSettings {
  grade?: string;
  examType?: string;
  subject?: string;
  includePercentage: boolean;
  includeGrade: boolean;
  includePosition: boolean;
  includeAbsentStatus: boolean;
}

export function exportAllResultsToCSV(results: ExamResult[], settings?: ExportSettings): void {
  let filteredResults = [...results];

  if (settings?.grade) {
    filteredResults = filteredResults.filter((r) => r.grade === settings.grade);
  }
  if (settings?.examType) {
    filteredResults = filteredResults.filter((r) => r.examType === settings.examType);
  }
  if (settings?.subject) {
    filteredResults = filteredResults.filter((r) => r.subject === settings.subject);
  }

  const rows: string[][] = [];
  
  rows.push(["Teacher Result Compilation - Complete Export"]);
  rows.push([]);

  filteredResults.forEach((result, index) => {
    if (index > 0) {
      rows.push([]);
      rows.push([]);
    }

    rows.push([
      "Date:",
      new Date(result.date).toLocaleDateString(),
      "Grade:",
      result.grade === "Nursery" || result.grade === "Prep" ? result.grade : `Grade ${result.grade}`,
      "Exam:",
      result.examType,
      "Subject:",
      result.subject || "N/A",
      "Total Marks:",
      result.totalMarks.toString(),
    ]);

    rows.push([]);

    const headerRow = ["Student Name", "Score"];
    if (!settings || settings.includePercentage) headerRow.push("Percentage");
    if (!settings || settings.includeGrade) headerRow.push("Grade");
    if (!settings || settings.includePosition) headerRow.splice(0, 0, "Position");
    if (!settings || settings.includeAbsentStatus) headerRow.push("Status");
    
    rows.push(headerRow);

    const studentResults = PAKISTANI_STUDENTS.map((student) => {
      const scoreData = result.studentScores[student.id];
      if (!scoreData) {
        return {
          id: student.id,
          name: student.name,
          score: null as number | null,
          absent: false,
          percentage: null as number | null,
          grade: null as string | null,
          position: null as number | null,
        };
      }

      const percentage =
        scoreData.absent || scoreData.score === null
          ? null
          : calculatePercentage(scoreData.score, result.totalMarks);

      const grade = percentage !== null ? calculateGrade(percentage) : null;

      return {
        id: student.id,
        name: student.name,
        score: scoreData.score,
        absent: scoreData.absent,
        percentage,
        grade,
        position: null as number | null,
      };
    });

    const presentStudents = studentResults
      .filter((s) => !s.absent && s.score !== null)
      .sort((a, b) => (b.score || 0) - (a.score || 0));

    presentStudents.forEach((student, index) => {
      const matchingStudent = studentResults.find((s) => s.id === student.id);
      if (matchingStudent) {
        matchingStudent.position = index + 1;
      }
    });

    studentResults.forEach((student) => {
      const row: string[] = [];
      
      if (!settings || settings.includePosition) {
        row.push(student.position?.toString() || "-");
      }
      
      row.push(student.name);
      row.push(
        student.absent
          ? "-"
          : student.score !== null
          ? `${student.score}/${result.totalMarks}`
          : "-"
      );
      
      if (!settings || settings.includePercentage) {
        row.push(student.percentage !== null ? `${student.percentage}%` : "-");
      }
      
      if (!settings || settings.includeGrade) {
        row.push(student.grade || "-");
      }
      
      if (!settings || settings.includeAbsentStatus) {
        row.push(student.absent ? "Absent" : "Present");
      }
      
      rows.push(row);
    });

    const classAverage =
      presentStudents.length > 0
        ? Math.round(
            presentStudents.reduce((sum, s) => sum + (s.percentage || 0), 0) /
              presentStudents.length
          )
        : 0;

    rows.push([]);
    rows.push(["Class Average:", `${classAverage}%`]);
    rows.push(["Present Students:", presentStudents.length.toString()]);
  });

  const csvContent = rows.map((row) => row.map((cell) => `"${cell}"`).join(",")).join("\n");

  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const link = document.createElement("a");
  const url = URL.createObjectURL(blob);

  const today = new Date().toISOString().split("T")[0];
  link.setAttribute("href", url);
  link.setAttribute("download", `all_results_${today}.csv`);
  link.style.visibility = "hidden";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
