import { calculatePercentage, calculateGrade } from "./students";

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

interface Student {
  id: string;
  name: string;
  admissionRegisterNo: string;
}

export async function exportResultToCSV(result: ExamResult): Promise<void> {
  const studentIds = Object.keys(result.studentScores);
  
  // Fetch student data, falling back to ID-only records if fetch fails
  const students: Student[] = await Promise.all(
    studentIds.map(async (id) => {
      try {
        const response = await fetch(`/api/students/${id}`);
        if (!response.ok) {
          // Fallback: use student ID as name and admissionRegisterNo
          return { id, name: `Student ${id.slice(0, 8)}`, admissionRegisterNo: id.slice(0, 8) };
        }
        return await response.json();
      } catch {
        // Fallback: use student ID as name and admissionRegisterNo
        return { id, name: `Student ${id.slice(0, 8)}`, admissionRegisterNo: id.slice(0, 8) };
      }
    })
  );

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
    "Roll No.",
    "Student Name",
    "Score",
    "Percentage",
    "Grade",
    "Pass/Fail",
    "Status",
  ]);
  
  const studentResults = students.map((student) => {
    const scoreData = result.studentScores[student.id];

    const percentage =
      scoreData.absent || scoreData.score === null
        ? null
        : calculatePercentage(scoreData.score, result.totalMarks);

    const grade = percentage !== null ? calculateGrade(percentage) : null;
    const passFail = percentage !== null ? (percentage >= 50 ? "Pass" : "Fail") : null;

    return {
      id: student.id,
      name: student.name,
      admissionRegisterNo: student.admissionRegisterNo,
      score: scoreData.score,
      absent: scoreData.absent,
      percentage,
      grade,
      passFail,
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

  studentResults.sort((a, b) => 
    a.admissionRegisterNo.localeCompare(b.admissionRegisterNo, undefined, { numeric: true })
  );

  studentResults.forEach((student) => {
    rows.push([
      student.position?.toString() || "-",
      student.admissionRegisterNo,
      student.name,
      student.absent
        ? "-"
        : student.score !== null
        ? `${student.score}/${result.totalMarks}`
        : "-",
      student.percentage !== null ? `${student.percentage}%` : "-",
      student.grade || "-",
      student.passFail || "-",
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

  const totalPassed = presentStudents.filter(s => (s.percentage || 0) >= 50).length;
  const totalFailed = presentStudents.filter(s => (s.percentage || 0) < 50).length;

  rows.push(["Class Average:", `${classAverage}%`]);
  rows.push(["Present Students:", presentStudents.length.toString()]);
  rows.push(["Total Students:", studentResults.length.toString()]);
  rows.push(["Students Passed:", totalPassed.toString()]);
  rows.push(["Students Failed:", totalFailed.toString()]);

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

    const headerRow = ["Student ID", "Score"];
    if (!settings || settings.includePercentage) headerRow.push("Percentage");
    if (!settings || settings.includeGrade) headerRow.push("Grade");
    if (!settings || settings.includePosition) headerRow.splice(0, 0, "Position");
    if (!settings || settings.includeAbsentStatus) headerRow.push("Status");
    
    rows.push(headerRow);

    const studentIds = Object.keys(result.studentScores);
    const studentResults = studentIds.map((studentId) => {
      const student = { id: studentId, name: studentId };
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

export interface ConsolidatedExportSettings {
  reportType: "detailed" | "master";
  grade: string;
  sections: string[];
  examType: string;
  subjects: string[];
  includeMarks: boolean;
  includePercentage: boolean;
  includeGrade: boolean;
  includePassFail: boolean;
}

export async function exportConsolidatedReportCard(
  results: ExamResult[],
  settings: ConsolidatedExportSettings
): Promise<boolean> {
  try {
    if (settings.reportType === "master") {
      return await exportMasterSheet(results, settings);
    }
    
    const filteredResults = results.filter(
      (r) => r.grade === settings.grade && r.examType === settings.examType
    );

    const isSpellingBee = settings.examType === "Spelling Bee";
    const subjectResultsMap = new Map<string, ExamResult>();
    const subjectLabelsMap = new Map<string, string>();
    
    if (isSpellingBee) {
      const sortedResults = filteredResults.sort((a, b) => 
        new Date(a.date).getTime() - new Date(b.date).getTime()
      );
      sortedResults.forEach((result, index) => {
        const uniqueKey = result.id;
        const displayLabel = `Spelling Bee ${new Date(result.date).toLocaleDateString()}`;
        subjectResultsMap.set(uniqueKey, result);
        subjectLabelsMap.set(uniqueKey, displayLabel);
      });
    } else {
      filteredResults.forEach((result) => {
        if (result.subject && settings.subjects.includes(result.subject)) {
          subjectResultsMap.set(result.subject, result);
          subjectLabelsMap.set(result.subject, result.subject);
        }
      });
    }

    const availableSubjects = isSpellingBee
      ? Array.from(subjectResultsMap.keys())
      : settings.subjects.filter((subject) => subjectResultsMap.has(subject));

    if (availableSubjects.length === 0) {
      return false;
    }

    const allStudentIds = new Set<string>();
    Array.from(subjectResultsMap.values()).forEach((result) => {
      Object.keys(result.studentScores).forEach((id) => allStudentIds.add(id));
    });

    const studentsWithClasses = await Promise.all(
      Array.from(allStudentIds).map(async (id) => {
        try {
          const studentResponse = await fetch(`/api/students/${id}`);
          if (!studentResponse.ok) {
            return { 
              student: { id, name: `Student ${id.slice(0, 8)}`, admissionRegisterNo: id.slice(0, 8) },
              classSection: null
            };
          }
          const student = await studentResponse.json();
          
          // Fetch class information to get section
          if (student.classId) {
            try {
              const classResponse = await fetch(`/api/classes/${student.classId}`);
              if (classResponse.ok) {
                const classData = await classResponse.json();
                // The class.name field contains just the section (e.g., "A", "B", "C")
                return { student, classSection: classData.name || null };
              }
            } catch {
              // If class fetch fails, continue without section
            }
          }
          
          return { student, classSection: null };
        } catch {
          return { 
            student: { id, name: `Student ${id.slice(0, 8)}`, admissionRegisterNo: id.slice(0, 8) },
            classSection: null
          };
        }
      })
    );

    const filteredStudents = studentsWithClasses
      .filter(({ classSection }) => {
        // If no sections selected, include all students
        if (settings.sections.length === 0) return true;
        // If student has no section, exclude them when section filter is active
        if (!classSection) return false;
        // Check if student's section matches any selected section
        return settings.sections.includes(classSection);
      })
      .map(({ student }) => student)
      .sort((a, b) => 
        a.admissionRegisterNo.localeCompare(b.admissionRegisterNo, undefined, { numeric: true })
      );

    const rows: string[][] = [];
    const sectionsText = settings.sections.length > 0 
      ? ` - Sections: ${settings.sections.join(', ')}` 
      : '';
    rows.push([
      `Consolidated Result Sheet - Grade ${settings.grade}${sectionsText} - ${settings.examType}`,
    ]);
    rows.push([]);

    const headerRow: string[] = ["Roll No.", "Student Name"];
    availableSubjects.forEach((subject) => {
      const label = subjectLabelsMap.get(subject) || subject;
      if (settings.includeMarks) headerRow.push(`${label} - Marks`);
      if (settings.includePercentage) headerRow.push(`${label} - %`);
      if (settings.includeGrade) headerRow.push(`${label} - Grade`);
      if (settings.includePassFail) headerRow.push(`${label} - Pass/Fail`);
    });
    rows.push(headerRow);

    filteredStudents.forEach((student) => {
      const row: string[] = [student.admissionRegisterNo, student.name];

      availableSubjects.forEach((subject) => {
        const result = subjectResultsMap.get(subject);
        if (!result) {
          if (settings.includeMarks) row.push("-");
          if (settings.includePercentage) row.push("-");
          if (settings.includeGrade) row.push("-");
          if (settings.includePassFail) row.push("-");
          return;
        }

        const scoreData = result.studentScores[student.id];
        
        if (!scoreData) {
          if (settings.includeMarks) row.push("-");
          if (settings.includePercentage) row.push("-");
          if (settings.includeGrade) row.push("-");
          if (settings.includePassFail) row.push("-");
          return;
        }

        if (scoreData.absent) {
          if (settings.includeMarks) row.push("Absent");
          if (settings.includePercentage) row.push("-");
          if (settings.includeGrade) row.push("-");
          if (settings.includePassFail) row.push("Absent");
          return;
        }

        const score = scoreData.score;
        if (score === null) {
          if (settings.includeMarks) row.push("-");
          if (settings.includePercentage) row.push("-");
          if (settings.includeGrade) row.push("-");
          if (settings.includePassFail) row.push("-");
          return;
        }

        const percentage = calculatePercentage(score, result.totalMarks);
        const grade = calculateGrade(percentage);
        const passFail = percentage >= 50 ? "Pass" : "Fail";

        if (settings.includeMarks) row.push(`${score}/${result.totalMarks}`);
        if (settings.includePercentage) row.push(`${percentage}%`);
        if (settings.includeGrade) row.push(grade);
        if (settings.includePassFail) row.push(passFail);
      });

      rows.push(row);
    });

    rows.push([]);
    rows.push(["Report generated on:", new Date().toLocaleDateString()]);
    const subjectList = availableSubjects.map(s => subjectLabelsMap.get(s) ?? s).join(", ");
    rows.push(["Subjects included:", subjectList]);
    if (settings.sections.length > 0) {
      rows.push(["Sections included:", settings.sections.join(", ")]);
    }

    const csvContent = rows
      .map((row) => row.map((cell) => `"${cell}"`).join(","))
      .join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);

    const today = new Date().toISOString().split("T")[0];
    const sectionsFile = settings.sections.length > 0 ? `_${settings.sections.join('-')}` : '';
    link.setAttribute("href", url);
    link.setAttribute(
      "download",
      `consolidated_report_${settings.grade}${sectionsFile}_${settings.examType}_${today}.csv`
    );
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    return true;
  } catch (error) {
    return false;
  }
}

export async function exportMasterSheet(
  results: ExamResult[],
  settings: ConsolidatedExportSettings
): Promise<boolean> {
  const filteredResults = results.filter(
    (r) => r.grade === settings.grade && r.examType === settings.examType
  );

  const isSpellingBee = settings.examType === "Spelling Bee";
  const subjectResultsMap = new Map<string, ExamResult>();
  const subjectLabelsMap = new Map<string, string>();
  
  if (isSpellingBee) {
    const sortedResults = filteredResults.sort((a, b) => 
      new Date(a.date).getTime() - new Date(b.date).getTime()
    );
    sortedResults.forEach((result, index) => {
      const uniqueKey = result.id;
      const displayLabel = `Spelling Bee ${new Date(result.date).toLocaleDateString()}`;
      subjectResultsMap.set(uniqueKey, result);
      subjectLabelsMap.set(uniqueKey, displayLabel);
    });
  } else {
    filteredResults.forEach((result) => {
      if (result.subject && settings.subjects.includes(result.subject)) {
        subjectResultsMap.set(result.subject, result);
        subjectLabelsMap.set(result.subject, result.subject);
      }
    });
  }

  const availableSubjects = isSpellingBee 
    ? Array.from(subjectResultsMap.keys())
    : settings.subjects.filter((subject) => subjectResultsMap.has(subject));

  if (availableSubjects.length === 0) {
    return false;
  }

  const combinedTotalMarks = availableSubjects.reduce((sum, subject) => {
    const result = subjectResultsMap.get(subject);
    return sum + (result?.totalMarks || 0);
  }, 0);

  const allStudentIds = new Set<string>();
  Array.from(subjectResultsMap.values()).forEach((result) => {
    Object.keys(result.studentScores).forEach((id) => allStudentIds.add(id));
  });

  const studentsWithClasses = await Promise.all(
    Array.from(allStudentIds).map(async (id) => {
      try {
        const studentResponse = await fetch(`/api/students/${id}`);
        if (!studentResponse.ok) {
          return { 
            student: { id, name: `Student ${id.slice(0, 8)}`, admissionRegisterNo: id.slice(0, 8) },
            classSection: null
          };
        }
        const student = await studentResponse.json();
        
        // Fetch class information to get section
        if (student.classId) {
          try {
            const classResponse = await fetch(`/api/classes/${student.classId}`);
            if (classResponse.ok) {
              const classData = await classResponse.json();
              // The class.name field contains just the section (e.g., "A", "B", "C")
              return { student, classSection: classData.name || null };
            }
          } catch {
            // If class fetch fails, continue without section
          }
        }
        
        return { student, classSection: null };
      } catch {
        return { 
          student: { id, name: `Student ${id.slice(0, 8)}`, admissionRegisterNo: id.slice(0, 8) },
          classSection: null
        };
      }
    })
  );

  const filteredStudents = studentsWithClasses
    .filter(({ classSection }) => {
      // If no sections selected, include all students
      if (settings.sections.length === 0) return true;
      // If student has no section, exclude them when section filter is active
      if (!classSection) return false;
      // Check if student's section matches any selected section
      return settings.sections.includes(classSection);
    })
    .map(({ student }) => student);

  interface StudentMasterData {
    id: string;
    name: string;
    admissionRegisterNo: string;
    subjectMarks: Record<string, number | "Absent" | null>;
    totalObtained: number | null;
    percentage: number | null;
    grade: string | null;
    performance: string;
    position: number | null;
    hasAnyAbsent: boolean;
  }

  const studentMasterData: StudentMasterData[] = filteredStudents.map((student) => {
    const subjectMarks: Record<string, number | "Absent" | null> = {};
    let totalObtained = 0;
    let hasAnyAbsent = false;
    let hasAnyNull = false;

    availableSubjects.forEach((subject) => {
      const result = subjectResultsMap.get(subject);
      if (!result) {
        subjectMarks[subject] = null;
        hasAnyNull = true;
        return;
      }

      const scoreData = result.studentScores[student.id];
      if (!scoreData) {
        subjectMarks[subject] = null;
        hasAnyNull = true;
        return;
      }

      if (scoreData.absent) {
        subjectMarks[subject] = "Absent";
        hasAnyAbsent = true;
        return;
      }

      if (scoreData.score === null) {
        subjectMarks[subject] = null;
        hasAnyNull = true;
        return;
      }

      subjectMarks[subject] = scoreData.score;
      totalObtained += scoreData.score;
    });

    const finalTotalObtained = hasAnyAbsent || hasAnyNull ? null : totalObtained;
    const percentage = finalTotalObtained !== null
      ? calculatePercentage(finalTotalObtained, combinedTotalMarks)
      : null;
    const grade = percentage !== null ? calculateGrade(percentage) : null;

    return {
      id: student.id,
      name: student.name,
      admissionRegisterNo: student.admissionRegisterNo,
      subjectMarks,
      totalObtained: finalTotalObtained,
      percentage,
      grade,
      performance: "",
      position: null,
      hasAnyAbsent,
    };
  });

  studentMasterData.sort((a, b) => 
    a.admissionRegisterNo.localeCompare(b.admissionRegisterNo, undefined, { numeric: true })
  );

  const presentStudents = studentMasterData.filter(
    (s) => s.totalObtained !== null
  );

  const sortedStudents = [...presentStudents].sort(
    (a, b) => (b.totalObtained || 0) - (a.totalObtained || 0)
  );

  sortedStudents.forEach((student, index) => {
    const matchingStudent = studentMasterData.find((s) => s.id === student.id);
    if (matchingStudent) {
      matchingStudent.position = index + 1;
    }
  });

  if (presentStudents.length > 0) {
    const averagePercentage =
      presentStudents.reduce((sum, s) => sum + (s.percentage || 0), 0) /
      presentStudents.length;

    studentMasterData.forEach((student) => {
      if (student.percentage !== null) {
        if (student.percentage > averagePercentage) {
          student.performance = "Above Average";
        } else if (student.percentage < averagePercentage) {
          student.performance = "Below Average";
        } else {
          student.performance = "Average";
        }
      } else {
        student.performance = "-";
      }
    });
  }

  const rows: string[][] = [];
  const sectionsText = settings.sections.length > 0 
    ? ` - Sections: ${settings.sections.join(', ')}` 
    : '';
  rows.push([`Master Sheet - Grade ${settings.grade}${sectionsText} - ${settings.examType}`]);
  rows.push([]);

  const headerRow: string[] = ["Roll No.", "Student Name"];
  availableSubjects.forEach((subject) => {
    const result = subjectResultsMap.get(subject);
    const label = subjectLabelsMap.get(subject) || subject;
    headerRow.push(`${label} (/${result?.totalMarks || 0})`);
  });
  headerRow.push(`Total Obtained (/${combinedTotalMarks})`);
  headerRow.push("Grade");
  headerRow.push("Performance");
  headerRow.push("Position");
  rows.push(headerRow);

  studentMasterData.forEach((student) => {
    const row: string[] = [student.admissionRegisterNo, student.name];

    availableSubjects.forEach((subject) => {
      const mark = student.subjectMarks[subject];
      if (mark === "Absent") {
        row.push("Absent");
      } else if (mark === null) {
        row.push("-");
      } else {
        row.push(mark.toString());
      }
    });

    row.push(student.totalObtained !== null ? student.totalObtained.toString() : "-");
    row.push(student.grade || "-");
    row.push(student.performance);
    row.push(student.position?.toString() || "-");

    rows.push(row);
  });

  rows.push([]);
  rows.push(["Report generated on:", new Date().toLocaleDateString()]);
  const subjectListMaster = availableSubjects.map(s => subjectLabelsMap.get(s) ?? s).join(", ");
  rows.push(["Subjects included:", subjectListMaster]);
  if (settings.sections.length > 0) {
    rows.push(["Sections included:", settings.sections.join(", ")]);
  }
  rows.push(["Combined Total Marks:", combinedTotalMarks.toString()]);

  const csvContent = rows
    .map((row) => row.map((cell) => `"${cell}"`).join(","))
    .join("\n");

  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const link = document.createElement("a");
  const url = URL.createObjectURL(blob);

  const today = new Date().toISOString().split("T")[0];
  const sectionsFile = settings.sections.length > 0 ? `_${settings.sections.join('-')}` : '';
  link.setAttribute("href", url);
  link.setAttribute(
    "download",
    `master_sheet_${settings.grade}${sectionsFile}_${settings.examType}_${today}.csv`
  );
  link.style.visibility = "hidden";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  return true;
}
