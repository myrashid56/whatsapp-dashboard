import { Router, Request, Response, NextFunction, Express } from 'express';
import { isAuthenticated } from './auth';
import { storage } from '../storage';

export function registerBroadcastRoutes(app: Express) {
  const router = Router();
  
  // Get recent broadcasts for dashboard
  router.get('/recent', isAuthenticated, async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = (req.user as any).id;
      
      // Get recent broadcasts (limit to 3)
      const broadcasts = Array.from((storage as any).broadcasts?.values() || [])
        .filter(b => b.userId === userId)
        .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
        .slice(0, 3);
      
      // Format data for frontend
      const formattedBroadcasts = await Promise.all(
        broadcasts.map(async (broadcast) => {
          // Get template name
          const template = await storage.getTemplate(broadcast.templateId);
          
          // Format dates
          const sentDate = broadcast.sentAt ? 
            new Date(broadcast.sentAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 
            broadcast.scheduledAt ? 
              new Date(broadcast.scheduledAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) :
              'Not scheduled';
          
          return {
            id: broadcast.id,
            name: broadcast.name,
            template: template?.name || 'Unknown Template',
            recipients: broadcast.recipientCount || 0,
            status: broadcast.status,
            date: sentDate,
            successRate: broadcast.status === 'sent' ? '98%' : broadcast.status === 'sending' ? 'In Progress' : 'N/A'
          };
        })
      );
      
      res.json(formattedBroadcasts);
    } catch (error) {
      next(error);
    }
  });
  
  // Get all broadcasts
  router.get('/', isAuthenticated, async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = (req.user as any).id;
      
      // Get all broadcasts for this user
      const broadcasts = Array.from((storage as any).broadcasts?.values() || [])
        .filter(b => b.userId === userId)
        .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
      
      res.json(broadcasts);
    } catch (error) {
      next(error);
    }
  });
  
  app.use('/api/broadcasts', router);
}