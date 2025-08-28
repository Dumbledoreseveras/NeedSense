import { type User, type InsertUser, type Product, type InsertProduct, type ChatSession, type InsertChatSession, type Recommendation, type InsertRecommendation, type ChatMessage } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // User operations
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Product operations
  getProduct(id: string): Promise<Product | undefined>;
  getAllProducts(): Promise<Product[]>;
  getProductsByCategory(category: string): Promise<Product[]>;
  searchProducts(query: string): Promise<Product[]>;
  createProduct(product: InsertProduct): Promise<Product>;
  
  // Chat session operations
  getChatSession(id: string): Promise<ChatSession | undefined>;
  createChatSession(session: InsertChatSession): Promise<ChatSession>;
  updateChatSession(id: string, session: Partial<ChatSession>): Promise<ChatSession | undefined>;
  addMessageToSession(sessionId: string, message: ChatMessage): Promise<void>;
  
  // Recommendation operations
  getRecommendations(sessionId: string): Promise<Recommendation[]>;
  createRecommendation(recommendation: InsertRecommendation): Promise<Recommendation>;
  getRecommendationsByProducts(productIds: string[]): Promise<Product[]>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private products: Map<string, Product>;
  private chatSessions: Map<string, ChatSession>;
  private recommendations: Map<string, Recommendation>;

  constructor() {
    this.users = new Map();
    this.products = new Map();
    this.chatSessions = new Map();
    this.recommendations = new Map();
    
    // Initialize with sample products
    this.initializeProducts();
  }

  private initializeProducts() {
    const sampleProducts: Product[] = [
      {
        id: randomUUID(),
        name: "Premium Wireless Headphones",
        description: "High-quality sound with noise cancellation",
        price: 199,
        category: "Electronics",
        imageUrl: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        features: ["noise cancellation", "wireless", "premium sound"],
        createdAt: new Date(),
      },
      {
        id: randomUUID(),
        name: "Smart Fitness Watch",
        description: "Track your health and stay connected",
        price: 299,
        category: "Electronics",
        imageUrl: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        features: ["fitness tracking", "smart notifications", "waterproof"],
        createdAt: new Date(),
      },
      {
        id: randomUUID(),
        name: "Latest Smartphone",
        description: "Powerful performance with amazing camera",
        price: 699,
        category: "Electronics",
        imageUrl: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        features: ["high-performance", "excellent camera", "5G connectivity"],
        createdAt: new Date(),
      },
      {
        id: randomUUID(),
        name: "Professional Laptop",
        description: "High-performance computing for work and play",
        price: 1299,
        category: "Electronics",
        imageUrl: "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        features: ["high-performance", "professional", "portable"],
        createdAt: new Date(),
      },
      {
        id: randomUUID(),
        name: "Wireless Earbuds Pro",
        description: "True wireless earbuds with premium sound quality",
        price: 149,
        category: "Electronics",
        imageUrl: "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&h=200",
        features: ["true wireless", "premium sound", "compact"],
        createdAt: new Date(),
      },
      {
        id: randomUUID(),
        name: "Bluetooth Speaker",
        description: "Portable speaker with excellent sound quality",
        price: 79,
        category: "Electronics",
        imageUrl: "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&h=200",
        features: ["portable", "bluetooth", "excellent sound"],
        createdAt: new Date(),
      },
    ];

    sampleProducts.forEach(product => {
      this.products.set(product.id, product);
    });
  }

  // User operations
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

  // Product operations
  async getProduct(id: string): Promise<Product | undefined> {
    return this.products.get(id);
  }

  async getAllProducts(): Promise<Product[]> {
    return Array.from(this.products.values());
  }

  async getProductsByCategory(category: string): Promise<Product[]> {
    return Array.from(this.products.values()).filter(
      product => product.category.toLowerCase() === category.toLowerCase()
    );
  }

  async searchProducts(query: string): Promise<Product[]> {
    const lowercaseQuery = query.toLowerCase();
    return Array.from(this.products.values()).filter(product =>
      product.name.toLowerCase().includes(lowercaseQuery) ||
      product.description.toLowerCase().includes(lowercaseQuery) ||
      product.category.toLowerCase().includes(lowercaseQuery) ||
      (product.features as string[]).some(feature => 
        feature.toLowerCase().includes(lowercaseQuery)
      )
    );
  }

  async createProduct(insertProduct: InsertProduct): Promise<Product> {
    const id = randomUUID();
    const product: Product = { 
      ...insertProduct, 
      id, 
      features: insertProduct.features || [],
      createdAt: new Date() 
    };
    this.products.set(id, product);
    return product;
  }

  // Chat session operations
  async getChatSession(id: string): Promise<ChatSession | undefined> {
    return this.chatSessions.get(id);
  }

  async createChatSession(insertSession: InsertChatSession): Promise<ChatSession> {
    const id = randomUUID();
    const session: ChatSession = {
      ...insertSession,
      id,
      userId: insertSession.userId || null,
      messages: insertSession.messages || [],
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.chatSessions.set(id, session);
    return session;
  }

  async updateChatSession(id: string, sessionUpdate: Partial<ChatSession>): Promise<ChatSession | undefined> {
    const session = this.chatSessions.get(id);
    if (!session) return undefined;
    
    const updatedSession = {
      ...session,
      ...sessionUpdate,
      updatedAt: new Date(),
    };
    this.chatSessions.set(id, updatedSession);
    return updatedSession;
  }

  async addMessageToSession(sessionId: string, message: ChatMessage): Promise<void> {
    const session = this.chatSessions.get(sessionId);
    if (!session) return;
    
    const messages = (session.messages as ChatMessage[]) || [];
    messages.push(message);
    
    await this.updateChatSession(sessionId, { messages });
  }

  // Recommendation operations
  async getRecommendations(sessionId: string): Promise<Recommendation[]> {
    return Array.from(this.recommendations.values()).filter(
      rec => rec.sessionId === sessionId
    );
  }

  async createRecommendation(insertRecommendation: InsertRecommendation): Promise<Recommendation> {
    const id = randomUUID();
    const recommendation: Recommendation = {
      ...insertRecommendation,
      id,
      reason: insertRecommendation.reason || null,
      confidence: insertRecommendation.confidence || null,
      createdAt: new Date(),
    };
    this.recommendations.set(id, recommendation);
    return recommendation;
  }

  async getRecommendationsByProducts(productIds: string[]): Promise<Product[]> {
    return Array.from(this.products.values()).filter(
      product => productIds.includes(product.id)
    );
  }
}

export const storage = new MemStorage();
