import { Router, Request, Response, NextFunction, Express } from 'express';
import { storage } from '../storage';
import { isAuthenticated } from './auth';
import { insertAiConfigSchema } from '@shared/schema';

export function registerAiRoutes(app: Express) {
  const router = Router();

  // Get AI configuration for the current user
  router.get('/', isAuthenticated, async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = (req.user as any).id;
      const config = await storage.getAiConfig(userId);
      
      // Return empty config if none exists
      if (!config) {
        return res.json({ 
          isEnabled: false,
          openaiApiKey: null
        });
      }
      
      // Don't send back the full API key for security reasons
      // Just indicate if one is configured
      const safeConfig = {
        ...config,
        openaiApiKey: config.openaiApiKey ? '••••••••' : null
      };
      
      res.json(safeConfig);
    } catch (error) {
      next(error);
    }
  });
  
  // Update AI configuration
  router.post('/', isAuthenticated, async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = (req.user as any).id;
      
      // Validate request body
      const parseResult = insertAiConfigSchema.safeParse({
        userId,
        ...req.body
      });
      
      if (!parseResult.success) {
        return res.status(400).json({ 
          message: 'Invalid request body',
          errors: parseResult.error.errors 
        });
      }
      
      // Check if user already has an AI config
      const existingConfig = await storage.getAiConfig(userId);
      
      let config;
      if (existingConfig) {
        // Update existing configuration
        config = await storage.updateAiConfig(userId, req.body);
      } else {
        // Create new configuration
        config = await storage.createAiConfig({
          userId,
          openaiApiKey: req.body.openaiApiKey,
          isEnabled: req.body.isEnabled ?? false
        });
      }
      
      // Don't send back the full API key for security reasons
      const safeConfig = {
        ...config,
        openaiApiKey: config.openaiApiKey ? '••••••••' : null
      };
      
      res.json(safeConfig);
    } catch (error) {
      next(error);
    }
  });

  // Test AI configuration
  router.post('/test', isAuthenticated, async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = (req.user as any).id;
      const config = await storage.getAiConfig(userId);
      
      if (!config || !config.openaiApiKey || !config.isEnabled) {
        return res.status(400).json({ 
          success: false,
          message: 'AI features are not enabled or API key is not configured' 
        });
      }
      
      // Create OpenAI client with user's API key
      const OpenAI = require('openai');
      const openai = new OpenAI({ apiKey: config.openaiApiKey });
      
      try {
        // Simple test request to validate the API key
        const response = await openai.chat.completions.create({
          model: "gpt-4o",
          messages: [{ role: "user", content: "Test connection. Respond with: API is working" }],
          max_tokens: 20
        });
        
        const result = response.choices[0].message.content;
        
        res.json({ 
          success: true,
          message: 'API key is valid and AI features are enabled',
          test_response: result
        });
      } catch (apiError: any) {
        console.error("OpenAI API test error:", apiError);
        return res.status(400).json({
          success: false,
          message: `OpenAI API error: ${apiError.message || 'Unknown error'}`,
          error: apiError.message
        });
      }
    } catch (error) {
      next(error);
    }
  });

  app.use('/api/ai', router);
}