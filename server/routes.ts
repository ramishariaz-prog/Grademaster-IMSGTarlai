import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertExamResultSchema, insertClassSchema, insertStudentSchema, insertSchoolSchema, insertTeacherSchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  app.post("/api/results", async (req, res) => {
    try {
      const validatedData = insertExamResultSchema.parse(req.body);
      const result = await storage.createExamResult(validatedData);
      res.json(result);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  app.get("/api/results", async (req, res) => {
    try {
      const results = await storage.getAllExamResults();
      res.json(results);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/results/:id", async (req, res) => {
    try {
      const result = await storage.getExamResult(req.params.id);
      if (!result) {
        res.status(404).json({ error: "Result not found" });
        return;
      }
      res.json(result);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.put("/api/results/:id", async (req, res) => {
    try {
      const validatedData = insertExamResultSchema.partial().parse(req.body);
      const result = await storage.updateExamResult(req.params.id, validatedData);
      if (!result) {
        res.status(404).json({ error: "Result not found" });
        return;
      }
      res.json(result);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  app.delete("/api/results/:id", async (req, res) => {
    try {
      await storage.deleteExamResult(req.params.id);
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/classes", async (req, res) => {
    try {
      const validatedData = insertClassSchema.parse(req.body);
      const classData = await storage.createClass(validatedData);
      res.json(classData);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  app.post("/api/classes/with-students", async (req, res) => {
    try {
      const { name, grade, schoolId, students } = req.body;
      
      const classValidated = insertClassSchema.parse({ name, grade, schoolId });
      
      const studentsValidated = students.map((s: any) =>
        insertStudentSchema.omit({ classId: true }).parse(s)
      );

      const result = await storage.createClassWithStudents(
        classValidated,
        studentsValidated
      );
      
      res.json(result);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  app.get("/api/classes", async (req, res) => {
    try {
      const { schoolId } = req.query;
      const classes = schoolId 
        ? await storage.getClassesBySchool(schoolId as string)
        : await storage.getAllClasses();
      res.json(classes);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/classes/:id", async (req, res) => {
    try {
      const classData = await storage.getClass(req.params.id);
      if (!classData) {
        res.status(404).json({ error: "Class not found" });
        return;
      }
      res.json(classData);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.put("/api/classes/:id", async (req, res) => {
    try {
      const validatedData = insertClassSchema.partial().parse(req.body);
      const classData = await storage.updateClass(req.params.id, validatedData);
      if (!classData) {
        res.status(404).json({ error: "Class not found" });
        return;
      }
      res.json(classData);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  app.delete("/api/classes/:id", async (req, res) => {
    try {
      await storage.deleteClass(req.params.id);
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/students", async (req, res) => {
    try {
      const validatedData = insertStudentSchema.parse(req.body);
      const student = await storage.createStudent(validatedData);
      res.json(student);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  app.get("/api/students", async (req, res) => {
    try {
      const classId = req.query.classId as string;
      if (!classId) {
        res.status(400).json({ error: "classId query parameter is required" });
        return;
      }
      const students = await storage.getStudentsByClass(classId);
      res.json(students);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/students/class/:classId", async (req, res) => {
    try {
      const students = await storage.getStudentsByClass(req.params.classId);
      res.json(students);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/students/:id", async (req, res) => {
    try {
      const student = await storage.getStudent(req.params.id);
      if (!student) {
        res.status(404).json({ error: "Student not found" });
        return;
      }
      res.json(student);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.put("/api/students/:id", async (req, res) => {
    try {
      const validatedData = insertStudentSchema.partial().parse(req.body);
      const student = await storage.updateStudent(req.params.id, validatedData);
      if (!student) {
        res.status(404).json({ error: "Student not found" });
        return;
      }
      res.json(student);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  app.delete("/api/students/:id", async (req, res) => {
    try {
      await storage.deleteStudent(req.params.id);
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/schools", async (req, res) => {
    try {
      const schools = await storage.getAllSchools();
      res.json(schools);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/schools", async (req, res) => {
    try {
      const validatedData = insertSchoolSchema.parse(req.body);
      const school = await storage.createSchool(validatedData);
      res.json(school);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  app.put("/api/schools/:id", async (req, res) => {
    try {
      const validatedData = insertSchoolSchema.partial().parse(req.body);
      const school = await storage.updateSchool(req.params.id, validatedData);
      if (!school) {
        res.status(404).json({ error: "School not found" });
        return;
      }
      res.json(school);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  app.delete("/api/schools/:id", async (req, res) => {
    try {
      await storage.deleteSchool(req.params.id);
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/schools/:id/teachers", async (req, res) => {
    try {
      const teachers = await storage.getTeachersBySchool(req.params.id);
      res.json(teachers);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/teachers", async (req, res) => {
    try {
      const validatedData = insertTeacherSchema.parse(req.body);
      const teacher = await storage.createTeacher(validatedData);
      res.json(teacher);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  app.put("/api/teachers/:id", async (req, res) => {
    try {
      const validatedData = insertTeacherSchema.partial().parse(req.body);
      const teacher = await storage.updateTeacher(req.params.id, validatedData);
      if (!teacher) {
        res.status(404).json({ error: "Teacher not found" });
        return;
      }
      res.json(teacher);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  const onboardSchoolSchema = z.object({
    schoolName: z.string().min(1),
    teacherName: z.string().min(1),
    teacherRole: z.enum(["teacher", "principal"]).default("teacher"),
  });

  app.post("/api/onboard", async (req, res) => {
    try {
      const { schoolName, teacherName, teacherRole } = onboardSchoolSchema.parse(req.body);
      const result = await storage.onboardSchool(schoolName, teacherName, teacherRole);
      res.json(result);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  app.post("/api/seed", async (req, res) => {
    try {
      const seedToken = process.env.SEED_TOKEN;
      
      if (!seedToken) {
        res.status(404).json({ error: "Not found" });
        return;
      }

      const authHeader = req.headers.authorization;
      if (!authHeader || authHeader !== `Bearer ${seedToken}`) {
        res.status(401).json({ error: "Unauthorized" });
        return;
      }

      const { runSeeds } = await import("./seeds/index");
      await runSeeds();
      
      res.json({ success: true, message: "Seeds applied successfully" });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
