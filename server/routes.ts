import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertExamResultSchema } from "@shared/schema";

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
      console.log("GET /api/results - Found", results.length, "results");
      res.json(results);
    } catch (error: any) {
      console.error("GET /api/results error:", error);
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
      res.status(204).send();
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
