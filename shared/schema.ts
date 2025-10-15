import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, timestamp, uniqueIndex, unique } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const examResults = pgTable("exam_results", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  date: text("date").notNull(),
  grade: text("grade").notNull(),
  examType: text("exam_type").notNull(),
  subject: text("subject"),
  totalMarks: integer("total_marks").notNull(),
  studentScores: text("student_scores").notNull(),
  classId: varchar("class_id").references(() => classes.id, { onDelete: "cascade" }),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertExamResultSchema = createInsertSchema(examResults).omit({
  id: true,
  createdAt: true,
});

export type InsertExamResult = z.infer<typeof insertExamResultSchema>;
export type ExamResult = typeof examResults.$inferSelect;

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export const schools = pgTable("schools", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull().unique(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertSchoolSchema = createInsertSchema(schools).omit({
  id: true,
  createdAt: true,
});

export type InsertSchool = z.infer<typeof insertSchoolSchema>;
export type School = typeof schools.$inferSelect;

export const classes = pgTable("classes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name"),
  grade: text("grade").notNull(),
  schoolId: varchar("school_id").notNull().references(() => schools.id, { onDelete: "cascade" }),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertClassSchema = createInsertSchema(classes).omit({
  id: true,
  createdAt: true,
});

export type InsertClass = z.infer<typeof insertClassSchema>;
export type Class = typeof classes.$inferSelect;

export const students = pgTable("students", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  admissionRegisterNo: text("admission_register_no").notNull(),
  dateOfAdmission: text("date_of_admission").notNull(),
  fatherName: text("father_name").notNull(),
  dateOfBirth: text("date_of_birth").notNull(),
  telephoneNumber: text("telephone_number").notNull(),
  classId: varchar("class_id").notNull().references(() => classes.id, { onDelete: "cascade" }),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertStudentSchema = createInsertSchema(students).omit({
  id: true,
  createdAt: true,
}).extend({
  admissionRegisterNo: z.string().min(1, "Admission register number is required"),
  name: z.string().min(1, "Name is required"),
  dateOfAdmission: z.string().min(1, "Date of admission is required"),
  fatherName: z.string().min(1, "Father's name is required"),
  dateOfBirth: z.string().min(1, "Date of birth is required"),
  telephoneNumber: z.string().min(1, "Telephone number is required"),
});

export type InsertStudent = z.infer<typeof insertStudentSchema>;
export type Student = typeof students.$inferSelect;

export const teachers = pgTable("teachers", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  role: text("role").notNull().default("teacher"),
  schoolId: varchar("school_id").notNull().references(() => schools.id, { onDelete: "cascade" }),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => ({
  uniqueTeacherPerSchool: unique().on(table.name, table.schoolId),
}));

export const insertTeacherSchema = createInsertSchema(teachers).omit({
  id: true,
  createdAt: true,
}).extend({
  role: z.enum(["teacher", "principal"]).default("teacher"),
});

export type InsertTeacher = z.infer<typeof insertTeacherSchema>;
export type Teacher = typeof teachers.$inferSelect;

// Grade profiles schema - replaces teacher-based profiles
export const gradeProfiles = pgTable("grade_profiles", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  schoolId: varchar("school_id").notNull().references(() => schools.id, { onDelete: "cascade" }),
  grade: text("grade").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => ({
  uniqueGradePerSchool: unique().on(table.grade, table.schoolId),
}));

export const insertGradeProfileSchema = createInsertSchema(gradeProfiles).omit({
  id: true,
  createdAt: true,
});

export type InsertGradeProfile = z.infer<typeof insertGradeProfileSchema>;
export type GradeProfile = typeof gradeProfiles.$inferSelect;

export const dataMigrations = pgTable("data_migrations", {
  version: varchar("version").primaryKey(),
  appliedAt: timestamp("applied_at").defaultNow().notNull(),
});

export type DataMigration = typeof dataMigrations.$inferSelect;
