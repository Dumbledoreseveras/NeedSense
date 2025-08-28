import type { Express, Request } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { processTextQuery, generateChatResponse, analyzeProductImage, transcribeAudio } from "./services/openai";
import { getProductRecommendations, getSimilarProducts } from "./services/recommendations";
import { chatMessageSchema, insertChatSessionSchema } from "@shared/schema";
import { randomUUID } from "crypto";
import multer from "multer";

interface MulterRequest extends Request {
  file?: Express.Multer.File;
}

// Configure multer for file uploads
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Get all products
  app.get("/api/products", async (req, res) => {
    try {
      const products = await storage.getAllProducts();
      res.json(products);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch products" });
    }
  });

  // Get product by ID
  app.get("/api/products/:id", async (req, res) => {
    try {
      const product = await storage.getProduct(req.params.id);
      if (!product) {
        return res.status(404).json({ message: "Product not found" });
      }
      res.json(product);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch product" });
    }
  });

  // Search products
  app.get("/api/products/search/:query", async (req, res) => {
    try {
      const products = await storage.searchProducts(req.params.query);
      res.json(products);
    } catch (error) {
      res.status(500).json({ message: "Failed to search products" });
    }
  });

  // Get similar products
  app.get("/api/products/:id/similar", async (req, res) => {
    try {
      const products = await getSimilarProducts(req.params.id);
      res.json(products);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch similar products" });
    }
  });

  // Create chat session
  app.post("/api/chat/sessions", async (req, res) => {
    try {
      const sessionData = insertChatSessionSchema.parse({
        userId: req.body.userId || null,
        messages: [],
      });
      
      const session = await storage.createChatSession(sessionData);
      res.json(session);
    } catch (error) {
      res.status(500).json({ message: "Failed to create chat session" });
    }
  });

  // Get chat session
  app.get("/api/chat/sessions/:id", async (req, res) => {
    try {
      const session = await storage.getChatSession(req.params.id);
      if (!session) {
        return res.status(404).json({ message: "Chat session not found" });
      }
      res.json(session);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch chat session" });
    }
  });

  // Send message in chat session
  app.post("/api/chat/sessions/:id/messages", async (req, res) => {
    try {
      const sessionId = req.params.id;
      const { content, type = "user", language = "en" } = req.body;

      if (!content) {
        return res.status(400).json({ message: "Message content is required" });
      }

      // Create user message
      const userMessage = chatMessageSchema.parse({
        id: randomUUID(),
        type: "user",
        content,
        timestamp: new Date(),
        metadata: { language },
      });

      await storage.addMessageToSession(sessionId, userMessage);

      // Process the message with OpenAI
      const queryAnalysis = await processTextQuery(content);
      
      // Get product recommendations based on the query
      const recommendations = await getProductRecommendations({
        sessionId,
        query: content,
        category: queryAnalysis.category,
        priceRange: queryAnalysis.priceRange,
        features: queryAnalysis.features,
      });

      // Generate bot response
      const botResponse = await generateChatResponse(content, {
        queryAnalysis,
        recommendationCount: recommendations.length,
      });

      // Create bot message
      const botMessage = chatMessageSchema.parse({
        id: randomUUID(),
        type: "bot",
        content: botResponse,
        timestamp: new Date(),
        metadata: {
          recommendations: recommendations.map(p => p.id),
        },
      });

      await storage.addMessageToSession(sessionId, botMessage);

      // Save recommendations
      for (const product of recommendations) {
        await storage.createRecommendation({
          sessionId,
          productId: product.id,
          reason: `Recommended based on query: ${content}`,
          confidence: 0.8,
        });
      }

      res.json({
        userMessage,
        botMessage,
        recommendations,
      });
    } catch (error) {
      console.error("Chat message error:", error);
      res.status(500).json({ message: "Failed to process chat message" });
    }
  });

  // Upload and analyze image
  app.post("/api/chat/analyze-image", upload.single("image"), async (req: MulterRequest, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No image file provided" });
      }

      const base64Image = req.file.buffer.toString("base64");
      const analysis = await analyzeProductImage(base64Image);

      // Get product recommendations based on image analysis
      const recommendations = await getProductRecommendations({
        sessionId: req.body.sessionId || randomUUID(),
        productType: analysis.productType,
        category: analysis.category,
        features: analysis.features,
      });

      res.json({
        analysis,
        recommendations,
      });
    } catch (error) {
      console.error("Image analysis error:", error);
      res.status(500).json({ message: "Failed to analyze image" });
    }
  });

  // Transcribe audio
  app.post("/api/chat/transcribe-audio", upload.single("audio"), async (req: MulterRequest, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No audio file provided" });
      }

      const transcription = await transcribeAudio(req.file.buffer);
      
      if (!transcription.text) {
        return res.status(400).json({ message: "Unable to transcribe audio" });
      }

      // Process the transcribed text
      const queryAnalysis = await processTextQuery(transcription.text);
      
      // Get product recommendations
      const recommendations = await getProductRecommendations({
        sessionId: req.body.sessionId || randomUUID(),
        query: transcription.text,
        category: queryAnalysis.category,
        priceRange: queryAnalysis.priceRange,
        features: queryAnalysis.features,
      });

      res.json({
        transcription,
        queryAnalysis,
        recommendations,
      });
    } catch (error) {
      console.error("Audio transcription error:", error);
      res.status(500).json({ message: "Failed to transcribe audio" });
    }
  });

  // Get recommendations for a session
  app.get("/api/chat/sessions/:id/recommendations", async (req, res) => {
    try {
      const recommendations = await storage.getRecommendations(req.params.id);
      const productIds = recommendations.map(r => r.productId);
      const products = await storage.getRecommendationsByProducts(productIds);
      
      res.json({
        recommendations,
        products,
      });
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch recommendations" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
