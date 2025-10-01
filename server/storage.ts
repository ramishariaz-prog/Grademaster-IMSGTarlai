import { 
  examResults,
  type ExamResult,
  type InsertExamResult
} from "@shared/schema";
import { db } from "./db";
import { eq, desc } from "drizzle-orm";

export interface IStorage {
  createExamResult(result: InsertExamResult): Promise<ExamResult>;
  getAllExamResults(): Promise<ExamResult[]>;
  getExamResult(id: string): Promise<ExamResult | undefined>;
  updateExamResult(id: string, result: Partial<InsertExamResult>): Promise<ExamResult | undefined>;
  deleteExamResult(id: string): Promise<void>;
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
    console.log("getAllExamResults - Querying database...");
    const results = await db
      .select()
      .from(examResults)
      .orderBy(desc(examResults.createdAt));
    console.log("getAllExamResults - Found", results.length, "results");
    if (results.length > 0) {
      console.log("Sample result:", JSON.stringify(results[0], null, 2));
    }
    return results;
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
}

export const storage = new DatabaseStorage();
