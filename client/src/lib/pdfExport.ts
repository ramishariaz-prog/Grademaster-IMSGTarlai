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
  
  const students: Student[] = await Promise.all(
    studentIds.map(async (id) => {
      try {
        const response = await fetch(`/api/students/${id}`);
        if (!response.ok) return null;
        return await response.json();
      } catch {
        return null;
      }
    })
  ).then(results => results.filter((s): s is Student => s !== null));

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

  const tableData = studentResults.map((student) => [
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
    student.absent ? "Absent" : "Present",
  ]);

  autoTable(doc, {
    startY: 75,
    head: [["Position", "Roll No.", "Student Name", "Score", "Percentage", "Grade", "Status"]],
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

  doc.setFontSize(11);
  doc.text(`Class Average: ${classAverage}%`, 14, finalY + 15);
  doc.text(`Present Students: ${presentStudents.length}`, 14, finalY + 22);
  doc.text(`Total Students: ${studentResults.length}`, 14, finalY + 29);

  const filename = `Result_${result.grade}_${result.examType}_${
    result.subject || "General"
  }_${new Date(result.date).toLocaleDateString().replace(/\//g, "-")}.pdf`;

  doc.save(filename);
}
