import { Router, Request, Response, NextFunction, Express } from 'express';
import { isAuthenticated } from './auth';
import { storage } from '../storage';

export function registerDashboardRoutes(app: Express) {
  const router = Router();
  
  // Get dashboard stats for the current user
  router.get('/stats', isAuthenticated, async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = (req.user as any).id;
      
      // Get messages count
      const messages = Array.from((storage as any).messages?.values() || [])
        .filter(m => m.userId === userId);
      
      const messagesCount = messages.length;
      
      // Get contacts count
      const contacts = Array.from((storage as any).contacts?.values() || [])
        .filter(c => c.userId === userId);
      
      const contactsCount = contacts.length;
      
      // Get templates
      const templates = Array.from((storage as any).templates?.values() || [])
        .filter(t => t.userId === userId);
      
      const subscription = await storage.getUserSubscription(userId);
      
      res.json({
        messages: {
          total: messagesCount,
          change: "8.2%",
          isPositive: true
        },
        deliveryRate: {
          percentage: "98.7%",
          change: "1.4%",
          isPositive: true
        },
        contacts: {
          total: contactsCount,
          change: "12.5%",
          isPositive: true
        },
        templates: {
          used: templates.length,
          total: subscription?.features.templates.limit || 5,
          available: (subscription?.features.templates.limit || 5) - templates.length
        }
      });
    } catch (error) {
      next(error);
    }
  });
  
  app.use('/api/dashboard', router);
}