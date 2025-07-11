import type { Express } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import session from "express-session";
import passport from "passport";
import { Strategy as LocalStrategy } from "passport-local";
import { Pool } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-serverless";
import connectPgSimple from "connect-pg-simple";
import { storage } from "./storage";
import * as schema from "@shared/schema";

// Routes
import { registerAuthRoutes } from "./routes/auth";
import { registerUserRoutes } from "./routes/users";
import { registerTemplateRoutes } from "./routes/templates";
import { registerMessageRoutes } from "./routes/messages";
import { registerContactRoutes } from "./routes/contacts";
import { registerWhatsAppRoutes } from "./routes/whatsapp";
import { registerSubscriptionRoutes } from "./routes/subscription";
import { registerAiRoutes } from "./routes/ai";
import { registerDashboardRoutes } from "./routes/dashboard";
import { registerBroadcastRoutes } from "./routes/broadcasts";

// Initialize database if using PostgreSQL
let db: any = null;
if (process.env.DATABASE_URL) {
  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  db = drizzle(pool, { schema });
}

import domainRoutes from "./routes/domain";

export async function registerRoutes(app: Express): Promise<Server> {
  const httpServer = createServer(app);
  
  // Set up WebSocket server for realtime updates
  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });
  
  wss.on('connection', (ws) => {
    console.log('WebSocket client connected');
    
    ws.on('message', (message: string) => {
      try {
        const data = JSON.parse(message);
        console.log('Received message:', data);
        
        // Process message based on type
        if (data.type === 'ping') {
          ws.send(JSON.stringify({ type: 'pong', timestamp: new Date().toISOString() }));
        }
      } catch (error) {
        console.error('Error processing WebSocket message:', error);
      }
    });
    
    ws.on('close', () => {
      console.log('WebSocket client disconnected');
    });
  });
  
  // Broadcast to all connected clients
  const broadcast = (data: any) => {
    wss.clients.forEach((client) => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(JSON.stringify(data));
      }
    });
  };
  
  // Set up session
  app.use(
    session({
      secret: process.env.SESSION_SECRET || 'whatsapp-cloud-secret',
      resave: false,
      saveUninitialized: false,
      cookie: {
        maxAge: 24 * 60 * 60 * 1000, // 24 hours
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
      },
    })
  );
  
  // Initialize Passport
  app.use(passport.initialize());
  app.use(passport.session());
  
  // Configure local strategy
  passport.use(
    new LocalStrategy(
      { usernameField: 'email' },
      async (email, password, done) => {
        try {
          const user = await storage.getUserByEmail(email);
          
          if (!user) {
            return done(null, false, { message: 'Invalid email or password' });
          }
          
          const isValidPassword = await storage.validatePassword(user.id, password);
          
          if (!isValidPassword) {
            return done(null, false, { message: 'Invalid email or password' });
          }
          
          return done(null, user);
        } catch (error) {
          return done(error);
        }
      }
    )
  );
  
  passport.serializeUser((user: any, done) => {
    done(null, user.id);
  });
  
  passport.deserializeUser(async (id: number, done) => {
    try {
      const user = await storage.getUser(id);
      done(null, user);
    } catch (error) {
      done(error);
    }
  });
  
  // Register all route modules
  registerAuthRoutes(app, passport);
  registerUserRoutes(app);
  registerTemplateRoutes(app);
  registerMessageRoutes(app, broadcast);
  registerContactRoutes(app);
  registerWhatsAppRoutes(app);
  registerSubscriptionRoutes(app);
  registerAiRoutes(app);
  app.use("/api/domain", domainRoutes);
  
  // Register new route modules
  registerDashboardRoutes(app);
  registerBroadcastRoutes(app);
  
  return httpServer;
}
