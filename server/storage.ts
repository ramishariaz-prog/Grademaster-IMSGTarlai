import { 
  examResults,
  type ExamResult,
  type InsertExamResult,
  classes,
  type Class,
  type InsertClass,
  students,
  type Student,
  type InsertStudent,
  schools,
  type School,
  type InsertSchool,
  teachers,
  type Teacher,
  type InsertTeacher
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and } from "drizzle-orm";

export interface IStorage {
  createExamResult(result: InsertExamResult): Promise<ExamResult>;
  getAllExamResults(): Promise<ExamResult[]>;
  getExamResult(id: string): Promise<ExamResult | undefined>;
  updateExamResult(id: string, result: Partial<InsertExamResult>): Promise<ExamResult | undefined>;
  deleteExamResult(id: string): Promise<void>;
  
  createClass(classData: InsertClass): Promise<Class>;
  createClassWithStudents(classData: InsertClass, studentData: Omit<InsertStudent, "classId">[]): Promise<{ class: Class; students: Student[] }>;
  getAllClasses(): Promise<Class[]>;
  getClassesBySchool(schoolId: string): Promise<Class[]>;
  getClass(id: string): Promise<Class | undefined>;
  updateClass(id: string, classData: Partial<InsertClass>): Promise<Class | undefined>;
  deleteClass(id: string): Promise<void>;
  
  createStudent(student: InsertStudent): Promise<Student>;
  getStudent(id: string): Promise<Student | undefined>;
  getStudentsByClass(classId: string): Promise<Student[]>;
  updateStudent(id: string, student: Partial<InsertStudent>): Promise<Student | undefined>;
  deleteStudent(id: string): Promise<void>;
  
  getAllSchools(): Promise<School[]>;
  createSchool(school: InsertSchool): Promise<School>;
  getSchool(id: string): Promise<School | undefined>;
  updateSchool(id: string, school: Partial<InsertSchool>): Promise<School | undefined>;
  deleteSchool(id: string): Promise<void>;
  
  getTeachersBySchool(schoolId: string): Promise<Teacher[]>;
  createTeacher(teacher: InsertTeacher): Promise<Teacher>;
  getTeacher(id: string): Promise<Teacher | undefined>;
  updateTeacher(id: string, teacher: Partial<InsertTeacher>): Promise<Teacher | undefined>;
  
  onboardSchool(schoolName: string, teacherName: string, teacherRole?: "teacher" | "principal"): Promise<{ school: School; teacher: Teacher }>;
}

export class DatabaseStorage implements IStorage {
  async createExamResult(result: InsertExamResult): Promise<ExamResult> {
    const [created] = await db
      .insert(examResults)
      .values(result)
      .returning();
    return created;
  }

  async getAllExamResults(): Promise<ExamResult[]> {
    return await db
      .select()
      .from(examResults)
      .orderBy(desc(examResults.createdAt));
  }

  async getExamResult(id: string): Promise<ExamResult | undefined> {
    const [result] = await db
      .select()
      .from(examResults)
      .where(eq(examResults.id, id));
    return result;
  }

  async updateExamResult(id: string, result: Partial<InsertExamResult>): Promise<ExamResult | undefined> {
    const [updated] = await db
      .update(examResults)
      .set(result)
      .where(eq(examResults.id, id))
      .returning();
    return updated;
  }

  async deleteExamResult(id: string): Promise<void> {
    await db
      .delete(examResults)
      .where(eq(examResults.id, id));
  }

  async createClass(classData: InsertClass): Promise<Class> {
    const [created] = await db
      .insert(classes)
      .values(classData)
      .returning();
    return created;
  }

  async createClassWithStudents(
    classData: InsertClass,
    studentData: Omit<InsertStudent, "classId">[]
  ): Promise<{ class: Class; students: Student[] }> {
    return await db.transaction(async (tx) => {
      const [createdClass] = await tx
        .insert(classes)
        .values(classData)
        .returning();

      const studentsToInsert = studentData.map((student) => ({
        ...student,
        classId: createdClass.id,
      }));

      const createdStudents = await tx
        .insert(students)
        .values(studentsToInsert)
        .returning();

      return { class: createdClass, students: createdStudents };
    });
  }

  async getAllClasses(): Promise<Class[]> {
    return await db
      .select()
      .from(classes)
      .orderBy(desc(classes.createdAt));
  }

  async getClassesBySchool(schoolId: string): Promise<Class[]> {
    return await db
      .select()
      .from(classes)
      .where(eq(classes.schoolId, schoolId))
      .orderBy(desc(classes.createdAt));
  }

  async getClass(id: string): Promise<Class | undefined> {
    const [classData] = await db
      .select()
      .from(classes)
      .where(eq(classes.id, id));
    return classData;
  }

  async updateClass(id: string, classData: Partial<InsertClass>): Promise<Class | undefined> {
    const [updated] = await db
      .update(classes)
      .set(classData)
      .where(eq(classes.id, id))
      .returning();
    return updated;
  }

  async deleteClass(id: string): Promise<void> {
    await db
      .delete(classes)
      .where(eq(classes.id, id));
  }

  async createStudent(student: InsertStudent): Promise<Student> {
    const [created] = await db
      .insert(students)
      .values(student)
      .returning();
    return created;
  }

  async getStudent(id: string): Promise<Student | undefined> {
    const [student] = await db
      .select()
      .from(students)
      .where(eq(students.id, id));
    return student;
  }

  async getStudentsByClass(classId: string): Promise<Student[]> {
    return await db
      .select()
      .from(students)
      .where(eq(students.classId, classId))
      .orderBy(students.name);
  }

  async updateStudent(id: string, student: Partial<InsertStudent>): Promise<Student | undefined> {
    const [updated] = await db
      .update(students)
      .set(student)
      .where(eq(students.id, id))
      .returning();
    return updated;
  }

  async deleteStudent(id: string): Promise<void> {
    await db
      .delete(students)
      .where(eq(students.id, id));
  }

  async getAllSchools(): Promise<School[]> {
    return await db
      .select()
      .from(schools)
      .orderBy(desc(schools.createdAt));
  }

  async createSchool(school: InsertSchool): Promise<School> {
    const [created] = await db
      .insert(schools)
      .values(school)
      .returning();
    return created;
  }

  async getSchool(id: string): Promise<School | undefined> {
    const [school] = await db
      .select()
      .from(schools)
      .where(eq(schools.id, id));
    return school;
  }

  async updateSchool(id: string, school: Partial<InsertSchool>): Promise<School | undefined> {
    const [updated] = await db
      .update(schools)
      .set(school)
      .where(eq(schools.id, id))
      .returning();
    return updated;
  }

  async deleteSchool(id: string): Promise<void> {
    await db
      .delete(schools)
      .where(eq(schools.id, id));
  }

  async getTeachersBySchool(schoolId: string): Promise<Teacher[]> {
    return await db
      .select()
      .from(teachers)
      .where(eq(teachers.schoolId, schoolId))
      .orderBy(desc(teachers.createdAt));
  }

  async createTeacher(teacher: InsertTeacher): Promise<Teacher> {
    const [created] = await db
      .insert(teachers)
      .values(teacher)
      .returning();
    return created;
  }

  async getTeacher(id: string): Promise<Teacher | undefined> {
    const [teacher] = await db
      .select()
      .from(teachers)
      .where(eq(teachers.id, id));
    return teacher;
  }

  async updateTeacher(id: string, teacher: Partial<InsertTeacher>): Promise<Teacher | undefined> {
    const [updated] = await db
      .update(teachers)
      .set(teacher)
      .where(eq(teachers.id, id))
      .returning();
    return updated;
  }

  async onboardSchool(schoolName: string, teacherName: string, teacherRole: "teacher" | "principal" = "teacher"): Promise<{ school: School; teacher: Teacher }> {
    return await db.transaction(async (tx) => {
      let school: School;
      
      const [existingSchool] = await tx
        .select()
        .from(schools)
        .where(eq(schools.name, schoolName));
      
      if (existingSchool) {
        school = existingSchool;
      } else {
        const [createdSchool] = await tx
          .insert(schools)
          .values({ name: schoolName })
          .returning();
        school = createdSchool;
      }

      let teacher: Teacher;
      
      const [existingTeacher] = await tx
        .select()
        .from(teachers)
        .where(and(
          eq(teachers.schoolId, school.id),
          eq(teachers.name, teacherName)
        ));
      
      if (existingTeacher) {
        teacher = existingTeacher;
      } else {
        const [createdTeacher] = await tx
          .insert(teachers)
          .values({ name: teacherName, schoolId: school.id, role: teacherRole })
          .returning();
        teacher = createdTeacher;
      }

      return { school, teacher };
    });
  }
}

export const storage = new DatabaseStorage();
