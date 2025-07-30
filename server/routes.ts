import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { generateReport, parseProductDescription } from "./services/ai";
import { generatePDF, getMimeType, getFileName } from "./services/pdf";
import { insertProductSchema, insertReportSchema, insertValidationPointSchema } from "@shared/schema";
import multer from "multer";

// Configure multer for file uploads
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf' || file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only PDF and image files are allowed'));
    }
  }
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Get current user (demo user for now)
  app.get("/api/user", async (req, res) => {
    const user = await storage.getUser("demo-user-id");
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    res.json(user);
  });

  // Create product
  app.post("/api/products", async (req, res) => {
    try {
      const productData = insertProductSchema.parse({
        ...req.body,
        userId: "demo-user-id"
      });
      
      const product = await storage.createProduct(productData);
      res.json(product);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // Update product
  app.patch("/api/products/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const updates = req.body;
      
      const product = await storage.updateProduct(id, updates);
      if (!product) {
        return res.status(404).json({ message: "Product not found" });
      }
      
      res.json(product);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // Get products by user
  app.get("/api/products", async (req, res) => {
    try {
      const products = await storage.getProductsByUser("demo-user-id");
      res.json(products);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // File upload endpoint
  app.post("/api/upload", upload.fields([
    { name: 'dic', maxCount: 1 },
    { name: 'ts', maxCount: 1 }
  ]), async (req, res) => {
    try {
      const files = req.files as { [fieldname: string]: Express.Multer.File[] };
      const response: { dic?: string; ts?: string } = {};
      
      if (files.dic && files.dic[0]) {
        response.dic = files.dic[0].originalname;
      }
      
      if (files.ts && files.ts[0]) {
        response.ts = files.ts[0].originalname;
      }
      
      res.json(response);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // Parse product description with AI
  app.post("/api/ai/parse-description", async (req, res) => {
    try {
      const { description } = req.body;
      if (!description) {
        return res.status(400).json({ message: "Description is required" });
      }
      
      const parsedData = await parseProductDescription(description);
      res.json(parsedData);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Generate report with AI
  app.post("/api/reports", async (req, res) => {
    try {
      const { productId } = req.body;
      
      const product = await storage.getProduct(productId);
      if (!product) {
        return res.status(404).json({ message: "Product not found" });
      }
      
      // Create initial report
      const reportData = insertReportSchema.parse({
        productId,
        userId: "demo-user-id",
        title: `Rapport ${product.issuer || 'Produit'} - ${product.underlying || 'N/A'}`,
        status: "generating"
      });
      
      const report = await storage.createReport(reportData);
      
      // Generate report content with AI
      try {
        const generatedReport = await generateReport({
          issuer: product.issuer || undefined,
          underlying: product.underlying || undefined,
          duration: product.duration || undefined,
          rate: product.rate || undefined,
          barrier: product.barrier || undefined,
          paymentMode: product.paymentMode || undefined,
          description: product.description || undefined
        });
        
        // Update report with generated content
        const updatedReport = await storage.updateReport(report.id, {
          content: generatedReport.rapport,
          status: "completed"
        });
        
        // Create validation points
        for (const point of generatedReport.points_a_verifier) {
          await storage.createValidationPoint({
            reportId: report.id,
            description: point,
            detail: `Vérifier: ${point}`,
            isValidated: false
          });
        }
        
        res.json(updatedReport);
      } catch (aiError) {
        // Update report with error status
        await storage.updateReport(report.id, {
          status: "error",
          content: "Erreur lors de la génération du rapport avec l'IA."
        });
        throw aiError;
      }
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Get reports by user
  app.get("/api/reports", async (req, res) => {
    try {
      const reports = await storage.getReportsByUser("demo-user-id");
      res.json(reports);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Get report by ID
  app.get("/api/reports/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const report = await storage.getReport(id);
      
      if (!report) {
        return res.status(404).json({ message: "Report not found" });
      }
      
      res.json(report);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Get validation points for a report
  app.get("/api/reports/:id/validation-points", async (req, res) => {
    try {
      const { id } = req.params;
      const points = await storage.getValidationPointsByReport(id);
      res.json(points);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Update validation point
  app.patch("/api/validation-points/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const updates = req.body;
      
      const point = await storage.updateValidationPoint(id, updates);
      if (!point) {
        return res.status(404).json({ message: "Validation point not found" });
      }
      
      res.json(point);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // Download report as PDF
  app.get("/api/reports/:id/download", async (req, res) => {
    try {
      const { id } = req.params;
      const report = await storage.getReport(id);
      
      if (!report) {
        return res.status(404).json({ message: "Report not found" });
      }
      
      const pdfBuffer = await generatePDF(report);
      const fileName = getFileName(report.title);
      
      res.setHeader('Content-Type', getMimeType());
      res.setHeader('Content-Disposition', `attachment; filename="${fileName}"`);
      res.send(pdfBuffer);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
