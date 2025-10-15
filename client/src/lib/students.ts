export const PAKISTANI_STUDENTS = [
  { id: "1", name: "Ahmed Hassan" },
  { id: "2", name: "Fatima Noor" },
  { id: "3", name: "Muhammad Bilal" },
  { id: "4", name: "Ayesha Khan" },
  { id: "5", name: "Ali Raza" },
  { id: "6", name: "Zainab Ahmed" },
  { id: "7", name: "Usman Malik" },
  { id: "8", name: "Sana Tariq" },
  { id: "9", name: "Hassan Ali" },
  { id: "10", name: "Maryam Siddiqui" },
  { id: "11", name: "Hamza Sheikh" },
  { id: "12", name: "Amna Zahid" },
  { id: "13", name: "Faisal Mahmood" },
  { id: "14", name: "Hira Asif" },
  { id: "15", name: "Saad Iqbal" },
];

export const GRADES = ["Prep", "1", "2", "3", "4", "5"];

export const GRADE_SECTIONS: Record<string, string[]> = {
  "Prep": ["A", "B"],
  "1": ["A", "B"],
  "2": ["A", "B", "C"],
  "3": ["A", "B", "C"],
  "4": ["A", "B"],
  "5": ["A", "B", "C"],
};

export const EXAM_TYPES = [
  "Term Assessment",
  "Mid-Term",
  "Spelling Bee",
  "Monthly Assessment",
  "Class Practice Test",
];

export const SUBJECTS = [
  "English",
  "Urdu",
  "Math",
  "Science",
  "General Knowledge",
  "Islamiat",
  "Nazra",
  "Social Studies",
];

export function calculateGrade(percentage: number): string {
  if (percentage >= 90) return "A+";
  if (percentage >= 80) return "A";
  if (percentage >= 70) return "B";
  if (percentage >= 60) return "C";
  if (percentage >= 50) return "D";
  return "F";
}

export function calculatePercentage(score: number, totalMarks: number): number {
  return Math.round((score / totalMarks) * 100);
}

export function getGradeLabel(grade: string, sectionName?: string | null): string {
  const gradePrefix = grade === "Nursery" || grade === "Prep" ? grade : `Grade ${grade}`;
  return sectionName ? `${gradePrefix} - ${sectionName}` : gradePrefix;
}
