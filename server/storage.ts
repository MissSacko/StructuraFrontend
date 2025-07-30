import { 
  type User, 
  type InsertUser, 
  type StructuredProduct, 
  type InsertProduct,
  type Report,
  type InsertReport,
  type ValidationPoint,
  type InsertValidationPoint
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Users
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Products
  createProduct(product: InsertProduct): Promise<StructuredProduct>;
  getProduct(id: string): Promise<StructuredProduct | undefined>;
  getProductsByUser(userId: string): Promise<StructuredProduct[]>;
  updateProduct(id: string, updates: Partial<StructuredProduct>): Promise<StructuredProduct | undefined>;
  
  // Reports
  createReport(report: InsertReport): Promise<Report>;
  getReport(id: string): Promise<Report | undefined>;
  getReportsByUser(userId: string): Promise<Report[]>;
  updateReport(id: string, updates: Partial<Report>): Promise<Report | undefined>;
  
  // Validation Points
  createValidationPoint(point: InsertValidationPoint): Promise<ValidationPoint>;
  getValidationPointsByReport(reportId: string): Promise<ValidationPoint[]>;
  updateValidationPoint(id: string, updates: Partial<ValidationPoint>): Promise<ValidationPoint | undefined>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private products: Map<string, StructuredProduct>;
  private reports: Map<string, Report>;
  private validationPoints: Map<string, ValidationPoint>;

  constructor() {
    this.users = new Map();
    this.products = new Map();
    this.reports = new Map();
    this.validationPoints = new Map();
    
    // Create a demo user
    const demoUser: User = {
      id: "demo-user-id",
      username: "demo@structura.com",
      password: "demo123"
    };
    this.users.set(demoUser.id, demoUser);
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async createProduct(insertProduct: InsertProduct): Promise<StructuredProduct> {
    const id = randomUUID();
    const product: StructuredProduct = { 
      ...insertProduct,
      issuer: insertProduct.issuer || null,
      underlying: insertProduct.underlying || null,
      duration: insertProduct.duration || null,
      rate: insertProduct.rate || null,
      barrier: insertProduct.barrier || null,
      paymentMode: insertProduct.paymentMode || null,
      description: insertProduct.description || null,
      dicFileName: insertProduct.dicFileName || null,
      tsFileName: insertProduct.tsFileName || null,
      id,
      createdAt: new Date()
    };
    this.products.set(id, product);
    return product;
  }

  async getProduct(id: string): Promise<StructuredProduct | undefined> {
    return this.products.get(id);
  }

  async getProductsByUser(userId: string): Promise<StructuredProduct[]> {
    return Array.from(this.products.values()).filter(
      (product) => product.userId === userId
    );
  }

  async updateProduct(id: string, updates: Partial<StructuredProduct>): Promise<StructuredProduct | undefined> {
    const product = this.products.get(id);
    if (!product) return undefined;
    
    const updatedProduct = { ...product, ...updates };
    this.products.set(id, updatedProduct);
    return updatedProduct;
  }

  async createReport(insertReport: InsertReport): Promise<Report> {
    const id = randomUUID();
    const now = new Date();
    const report: Report = { 
      ...insertReport,
      content: insertReport.content || null,
      validationPoints: insertReport.validationPoints || null,
      pdfUrl: insertReport.pdfUrl || null,
      status: insertReport.status || "draft",
      id,
      createdAt: now,
      updatedAt: now
    };
    this.reports.set(id, report);
    return report;
  }

  async getReport(id: string): Promise<Report | undefined> {
    return this.reports.get(id);
  }

  async getReportsByUser(userId: string): Promise<Report[]> {
    return Array.from(this.reports.values())
      .filter((report) => report.userId === userId)
      .sort((a, b) => (b.updatedAt?.getTime() || 0) - (a.updatedAt?.getTime() || 0));
  }

  async updateReport(id: string, updates: Partial<Report>): Promise<Report | undefined> {
    const report = this.reports.get(id);
    if (!report) return undefined;
    
    const updatedReport = { ...report, ...updates, updatedAt: new Date() };
    this.reports.set(id, updatedReport);
    return updatedReport;
  }

  async createValidationPoint(insertPoint: InsertValidationPoint): Promise<ValidationPoint> {
    const id = randomUUID();
    const point: ValidationPoint = { 
      ...insertPoint,
      detail: insertPoint.detail || null,
      isValidated: insertPoint.isValidated || false,
      id,
      createdAt: new Date()
    };
    this.validationPoints.set(id, point);
    return point;
  }

  async getValidationPointsByReport(reportId: string): Promise<ValidationPoint[]> {
    return Array.from(this.validationPoints.values()).filter(
      (point) => point.reportId === reportId
    );
  }

  async updateValidationPoint(id: string, updates: Partial<ValidationPoint>): Promise<ValidationPoint | undefined> {
    const point = this.validationPoints.get(id);
    if (!point) return undefined;
    
    const updatedPoint = { ...point, ...updates };
    this.validationPoints.set(id, updatedPoint);
    return updatedPoint;
  }
}

export const storage = new MemStorage();
