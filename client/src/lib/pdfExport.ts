import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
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
  rollNumber: string;
}

export async function exportResultToPDF(result: ExamResult) {
  const studentIds = Object.keys(result.studentScores);
  
  // Fetch student data, falling back to ID-only records if fetch fails
  const students: Student[] = await Promise.all(
    studentIds.map(async (id) => {
      try {
        const response = await fetch(`/api/students/${id}`);
        if (!response.ok) {
          // Fallback: use student ID as name and rollNumber
          return { id, name: `Student ${id.slice(0, 8)}`, rollNumber: id.slice(0, 8) };
        }
        return await response.json();
      } catch {
        // Fallback: use student ID as name and rollNumber
        return { id, name: `Student ${id.slice(0, 8)}`, rollNumber: id.slice(0, 8) };
      }
    })
  );

  const doc = new jsPDF();

  doc.setFontSize(18);
  doc.text("Exam Result Sheet", 14, 20);

  doc.setFontSize(11);
  doc.text(`Date: ${new Date(result.date).toLocaleDateString()}`, 14, 35);
  doc.text(`Grade: ${result.grade}`, 14, 42);
  doc.text(`Exam Type: ${result.examType}`, 14, 49);
  doc.text(`Subject: ${result.subject || "N/A"}`, 14, 56);
  doc.text(`Total Marks: ${result.totalMarks}`, 14, 63);

  const studentResults = students.map((student) => {
    const scoreData = result.studentScores[student.id];
    
    const percentage =
      scoreData.absent || scoreData.score === null
        ? null
        : calculatePercentage(scoreData.score, result.totalMarks);

    const grade = percentage !== null ? calculateGrade(percentage) : null;

    return {
      id: student.id,
      name: student.name,
      rollNumber: student.rollNumber,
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

  studentResults.sort((a, b) => 
    a.rollNumber.localeCompare(b.rollNumber, undefined, { numeric: true })
  );

  const tableData = studentResults.map((student) => {
    const passFail = student.percentage !== null 
      ? (student.percentage >= 50 ? "Pass" : "Fail")
      : "-";
    
    return [
      student.position?.toString() || "-",
      student.rollNumber,
      student.name,
      student.absent
        ? "-"
        : student.score !== null
        ? `${student.score}/${result.totalMarks}`
        : "-",
      student.percentage !== null ? `${student.percentage}%` : "-",
      student.grade || "-",
      passFail,
      student.absent ? "Absent" : "Present",
    ];
  });

  autoTable(doc, {
    startY: 75,
    head: [["Position", "Roll No.", "Student Name", "Score", "Percentage", "Grade", "Pass/Fail", "Status"]],
    body: tableData,
    theme: "striped",
    headStyles: { fillColor: [66, 139, 202] },
    styles: { fontSize: 10 },
  });

  const finalY = (doc as any).lastAutoTable.finalY || 75;

  const classAverage =
    presentStudents.length > 0
      ? Math.round(
          presentStudents.reduce((sum, s) => sum + (s.percentage || 0), 0) /
            presentStudents.length
        )
      : 0;

  const totalPassed = presentStudents.filter(s => (s.percentage || 0) >= 50).length;
  const totalFailed = presentStudents.filter(s => (s.percentage || 0) < 50).length;

  doc.setFontSize(11);
  doc.text(`Class Average: ${classAverage}%`, 14, finalY + 15);
  doc.text(`Present Students: ${presentStudents.length}`, 14, finalY + 22);
  doc.text(`Total Students: ${studentResults.length}`, 14, finalY + 29);
  doc.text(`Students Passed: ${totalPassed}`, 14, finalY + 36);
  doc.text(`Students Failed: ${totalFailed}`, 14, finalY + 43);

  const filename = `Result_${result.grade}_${result.examType}_${
    result.subject || "General"
  }_${new Date(result.date).toLocaleDateString().replace(/\//g, "-")}.pdf`;

  doc.save(filename);
}

export interface ConsolidatedExportSettings {
  reportType: "detailed" | "master";
  format: "pdf" | "csv";
  grade: string;
  sections: string[];
  examType: string;
  subjects: string[];
  includeMarks: boolean;
  includePercentage: boolean;
  includeGrade: boolean;
  includePassFail: boolean;
}

export async function exportConsolidatedReportCardToPDF(
  results: ExamResult[],
  settings: ConsolidatedExportSettings
) {
  const filteredResults = results.filter(
    (r) => r.grade === settings.grade && r.examType === settings.examType
  );

  const isSpellingBee = settings.examType === "Spelling Bee";
  const subjectResultsMap = new Map<string, ExamResult>();
  const subjectLabelsMap = new Map<string, string>();
  
  if (isSpellingBee) {
    // For Spelling Bee, include all results sorted by date and use unique ID as key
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
    // For regular exams, filter by selected subjects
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
    throw new Error(isSpellingBee ? "No Spelling Bee results found" : "No results found for selected subjects");
  }

  const combinedTotalMarks = availableSubjects.reduce((sum, subject) => {
    const result = subjectResultsMap.get(subject);
    return sum + (result?.totalMarks || 0);
  }, 0);

  const allStudentIds = new Set<string>();
  filteredResults.forEach((result) => {
    Object.keys(result.studentScores).forEach((id) => allStudentIds.add(id));
  });

  // Fetch student data, falling back to ID-only records if fetch fails
  const students: Student[] = await Promise.all(
    Array.from(allStudentIds).map(async (id) => {
      try {
        const response = await fetch(`/api/students/${id}`);
        if (!response.ok) {
          // Fallback: use student ID as name and rollNumber
          return { id, name: `Student ${id.slice(0, 8)}`, rollNumber: id.slice(0, 8) };
        }
        return await response.json();
      } catch {
        // Fallback: use student ID as name and rollNumber
        return { id, name: `Student ${id.slice(0, 8)}`, rollNumber: id.slice(0, 8) };
      }
    })
  );

  const doc = new jsPDF("landscape");

  doc.setFontSize(16);
  doc.text(`${settings.reportType === "master" ? "Master Sheet" : "Detailed Report"}`, 14, 15);
  
  doc.setFontSize(11);
  doc.text(`Grade: ${settings.grade}`, 14, 25);
  doc.text(`Assessment Type: ${settings.examType}`, 14, 32);
  const subjectList = availableSubjects.map(s => subjectLabelsMap.get(s) ?? s).join(", ");
  doc.text(`Subjects: ${subjectList}`, 14, 39);

  if (settings.reportType === "master") {
    interface StudentMasterData {
      id: string;
      name: string;
      subjectMarks: Record<string, number | string | null>;
      totalObtained: number | null;
      percentage: number | null;
      grade: string | null;
      performance: string;
      position: number | null;
      passFail: string;
    }

    const studentMasterData: StudentMasterData[] = students.map((student) => {
      const subjectMarks: Record<string, number | string | null> = {};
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
      const passFail = percentage !== null 
        ? (percentage >= 50 ? "Pass" : "Fail")
        : (hasAnyAbsent ? "Absent" : "-");

      return {
        id: student.id,
        name: student.name,
        subjectMarks,
        totalObtained: finalTotalObtained,
        percentage,
        grade,
        performance: "",
        position: null,
        passFail,
      };
    });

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

    // Calculate pass/fail summary
    const passedCount = studentMasterData.filter(s => s.passFail === "Pass").length;
    const failedCount = studentMasterData.filter(s => s.passFail === "Fail").length;
    
    // Add summary to PDF
    doc.text(`Students Passed: ${passedCount}`, 14, 46);
    doc.text(`Students Failed: ${failedCount}`, 14, 53);

    const headers = ["Student Name"];
    availableSubjects.forEach((subject) => {
      const result = subjectResultsMap.get(subject);
      const label = subjectLabelsMap.get(subject) || subject;
      headers.push(`${label}\n(/${result?.totalMarks || 0})`);
    });
    headers.push(`Total\n(/${combinedTotalMarks})`);
    headers.push("Grade");
    headers.push("Performance");
    headers.push("Pass/Fail");
    headers.push("Position");

    const tableData = studentMasterData.map((student) => {
      const row: any[] = [student.name];

      availableSubjects.forEach((subject) => {
        const mark = student.subjectMarks[subject];
        row.push(mark === "Absent" ? "Absent" : mark === null ? "-" : mark.toString());
      });

      row.push(student.totalObtained !== null ? student.totalObtained.toString() : "-");
      row.push(student.grade || "-");
      row.push(student.performance || "-");
      row.push(student.passFail || "-");
      row.push(student.position !== null ? student.position.toString() : "-");

      return row;
    });

    autoTable(doc, {
      startY: 60,
      head: [headers],
      body: tableData,
      theme: "striped",
      headStyles: { fillColor: [66, 139, 202], fontSize: 9 },
      styles: { fontSize: 8, cellPadding: 2 },
    });
  } else {
    const headers = ["Student Name"];
    availableSubjects.forEach((subject) => {
      const label = subjectLabelsMap.get(subject) || subject;
      const params = [];
      if (settings.includeMarks) params.push("Marks");
      if (settings.includePercentage) params.push("%");
      if (settings.includeGrade) params.push("Grade");
      if (settings.includePassFail) params.push("P/F");
      headers.push(`${label}\n${params.join(", ")}`);
    });

    const tableData = students.map((student) => {
      const row: any[] = [student.name];

      availableSubjects.forEach((subject) => {
        const result = subjectResultsMap.get(subject);
        if (!result) {
          row.push("-");
          return;
        }

        const scoreData = result.studentScores[student.id];
        if (!scoreData) {
          row.push("-");
          return;
        }

        if (scoreData.absent) {
          row.push("Absent");
          return;
        }

        if (scoreData.score === null) {
          row.push("-");
          return;
        }

        const percentage = calculatePercentage(scoreData.score, result.totalMarks);
        const grade = calculateGrade(percentage);
        const passFail = percentage >= 50 ? "Pass" : "Fail";

        const cellParts = [];
        if (settings.includeMarks) cellParts.push(`${scoreData.score}/${result.totalMarks}`);
        if (settings.includePercentage) cellParts.push(`${percentage}%`);
        if (settings.includeGrade) cellParts.push(grade);
        if (settings.includePassFail) cellParts.push(passFail);

        row.push(cellParts.join(" "));
      });

      return row;
    });

    autoTable(doc, {
      startY: 50,
      head: [headers],
      body: tableData,
      theme: "striped",
      headStyles: { fillColor: [66, 139, 202], fontSize: 9 },
      styles: { fontSize: 8, cellPadding: 2 },
    });
  }

  const filename = `Consolidated_${settings.reportType}_${settings.grade}_${settings.examType}_${new Date().toISOString().split("T")[0]}.pdf`;
  doc.save(filename);
}
