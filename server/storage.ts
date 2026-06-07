import { randomUUID } from "crypto";
import { 
  users, type User, type InsertUser,
  diseasePredictions, type DiseasePrediction, type InsertDiseasePrediction,
  drugRecommendations, type DrugRecommendation, type InsertDrugRecommendation,
  heartAssessments, type HeartAssessment, type InsertHeartAssessment,
  chatMessages, type ChatMessage, type InsertChatMessage
} from "@shared/schema";
import { db } from "./db";
import { eq } from "drizzle-orm";

export interface IStorage {
  // Users
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // Disease Predictions
  createDiseasePrediction(prediction: InsertDiseasePrediction & { userId?: string }): Promise<DiseasePrediction>;
  getDiseasePredictions(userId?: string): Promise<DiseasePrediction[]>;

  // Drug Recommendations
  createDrugRecommendation(recommendation: InsertDrugRecommendation & { userId?: string }): Promise<DrugRecommendation>;
  getDrugRecommendations(userId?: string): Promise<DrugRecommendation[]>;

  // Heart Assessments
  createHeartAssessment(assessment: InsertHeartAssessment & { userId?: string }): Promise<HeartAssessment>;
  getHeartAssessments(userId?: string): Promise<HeartAssessment[]>;

  // Chat Messages
  createChatMessage(message: InsertChatMessage & { userId?: string }): Promise<ChatMessage>;
  getChatMessages(sessionId: string, userId?: string): Promise<ChatMessage[]>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async createDiseasePrediction(prediction: InsertDiseasePrediction & { userId?: string }): Promise<DiseasePrediction> {
    const [record] = await db.insert(diseasePredictions).values(prediction).returning();
    return record;
  }

  async getDiseasePredictions(userId?: string): Promise<DiseasePrediction[]> {
    if (userId) {
      return db.select().from(diseasePredictions).where(eq(diseasePredictions.userId, userId));
    }
    return db.select().from(diseasePredictions);
  }

  async createDrugRecommendation(recommendation: InsertDrugRecommendation & { userId?: string }): Promise<DrugRecommendation> {
    const [record] = await db.insert(drugRecommendations).values(recommendation).returning();
    return record;
  }

  async getDrugRecommendations(userId?: string): Promise<DrugRecommendation[]> {
    if (userId) {
      return db.select().from(drugRecommendations).where(eq(drugRecommendations.userId, userId));
    }
    return db.select().from(drugRecommendations);
  }

  async createHeartAssessment(assessment: InsertHeartAssessment & { userId?: string }): Promise<HeartAssessment> {
    const [record] = await db.insert(heartAssessments).values(assessment).returning();
    return record;
  }

  async getHeartAssessments(userId?: string): Promise<HeartAssessment[]> {
    if (userId) {
      return db.select().from(heartAssessments).where(eq(heartAssessments.userId, userId));
    }
    return db.select().from(heartAssessments);
  }

  async createChatMessage(message: InsertChatMessage & { userId?: string }): Promise<ChatMessage> {
    const [record] = await db.insert(chatMessages).values(message).returning();
    return record;
  }

  async getChatMessages(sessionId: string, userId?: string): Promise<ChatMessage[]> {
    let query = db.select().from(chatMessages).where(eq(chatMessages.sessionId, sessionId));
    const results = await query;
    if (userId) {
      return results.filter(m => m.userId === userId).sort((a, b) => new Date(a.createdAt!).getTime() - new Date(b.createdAt!).getTime());
    }
    return results.sort((a, b) => new Date(a.createdAt!).getTime() - new Date(b.createdAt!).getTime());
  }
}

export class MemStorage implements IStorage {
  private users = new Map<string, User>();
  private diseasePredictions: DiseasePrediction[] = [];
  private drugRecommendations: DrugRecommendation[] = [];
  private heartAssessments: HeartAssessment[] = [];
  private chatMessages: ChatMessage[] = [];

  async getUser(id: string) { return this.users.get(id); }
  async getUserByUsername(username: string) {
    return [...this.users.values()].find(u => u.username === username);
  }
  async createUser(insertUser: InsertUser): Promise<User> {
    const user: User = { ...insertUser, id: randomUUID(), createdAt: new Date() };
    this.users.set(user.id, user);
    return user;
  }

  async createDiseasePrediction(p: InsertDiseasePrediction & { userId?: string }): Promise<DiseasePrediction> {
    const record: DiseasePrediction = { id: randomUUID(), userId: p.userId ?? null, symptoms: p.symptoms, additionalInfo: p.additionalInfo ?? null, prediction: p.prediction as any ?? null, createdAt: new Date() };
    this.diseasePredictions.push(record);
    return record;
  }
  async getDiseasePredictions(userId?: string) {
    return userId ? this.diseasePredictions.filter(r => r.userId === userId) : [...this.diseasePredictions];
  }

  async createDrugRecommendation(r: InsertDrugRecommendation & { userId?: string }): Promise<DrugRecommendation> {
    const record: DrugRecommendation = { id: randomUUID(), userId: r.userId ?? null, currentMedication: r.currentMedication, reason: r.reason ?? null, medicalConditions: r.medicalConditions ?? null, alternatives: r.alternatives as any ?? null, createdAt: new Date() };
    this.drugRecommendations.push(record);
    return record;
  }
  async getDrugRecommendations(userId?: string) {
    return userId ? this.drugRecommendations.filter(r => r.userId === userId) : [...this.drugRecommendations];
  }

  async createHeartAssessment(a: InsertHeartAssessment & { userId?: string }): Promise<HeartAssessment> {
    const record: HeartAssessment = { id: randomUUID(), userId: a.userId ?? null, age: a.age, gender: a.gender, height: a.height, weight: a.weight, smoker: a.smoker ?? null, regularExercise: a.regularExercise ?? null, highStress: a.highStress ?? null, familyHistory: a.familyHistory ?? null, diabetes: a.diabetes ?? null, highBloodPressure: a.highBloodPressure ?? null, highCholesterol: a.highCholesterol ?? null, riskAssessment: a.riskAssessment as any ?? null, createdAt: new Date() };
    this.heartAssessments.push(record);
    return record;
  }
  async getHeartAssessments(userId?: string) {
    return userId ? this.heartAssessments.filter(r => r.userId === userId) : [...this.heartAssessments];
  }

  async createChatMessage(m: InsertChatMessage & { userId?: string }): Promise<ChatMessage> {
    const record: ChatMessage = { id: randomUUID(), userId: m.userId ?? null, sessionId: m.sessionId, message: m.message, response: m.response ?? null, isUser: m.isUser, createdAt: new Date() };
    this.chatMessages.push(record);
    return record;
  }
  async getChatMessages(sessionId: string, userId?: string) {
    let msgs = this.chatMessages.filter(m => m.sessionId === sessionId);
    if (userId) msgs = msgs.filter(m => m.userId === userId);
    return msgs.sort((a, b) => new Date(a.createdAt!).getTime() - new Date(b.createdAt!).getTime());
  }
}

export const storage: IStorage = process.env.DATABASE_URL
  ? new DatabaseStorage()
  : new MemStorage();
