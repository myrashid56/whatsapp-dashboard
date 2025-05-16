import { Router, Request, Response, NextFunction, Express } from 'express';
import { isAuthenticated, isAdmin } from './auth';
import { storage } from '../storage';

export function registerSubscriptionRoutes(app: Express) {
  const router = Router();
  
  // Get current user's subscription
  router.get('/', isAuthenticated, async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = (req.user as any).id;
      const subscription = await storage.getUserSubscription(userId);
      
      if (!subscription) {
        return res.status(404).json({ message: 'No active subscription found' });
      }
      
      // Format the renewal date to a friendly string
      const renewalDate = new Date(subscription.renewalDate);
      const formattedRenewalDate = renewalDate.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
      
      // Calculate usage percentages for frontend display
      const templateUsage = {
        used: subscription.features.templates.used,
        total: subscription.features.templates.limit,
        percentage: Math.round((subscription.features.templates.used / subscription.features.templates.limit) * 100)
      };
      
      const messageUsage = {
        used: subscription.features.messages.used,
        total: subscription.features.messages.limit,
        percentage: Math.round((subscription.features.messages.used / subscription.features.messages.limit) * 100)
      };
      
      const workflowUsage = {
        used: subscription.features.workflows.used,
        total: subscription.features.workflows.limit,
        percentage: Math.round((subscription.features.workflows.used / subscription.features.workflows.limit) * 100)
      };
      
      const webhookUsage = {
        used: subscription.features.webhooks.used,
        total: subscription.features.webhooks.limit,
        percentage: Math.round((subscription.features.webhooks.used / subscription.features.webhooks.limit) * 100)
      };
      
      res.json({
        plan: subscription.plan,
        status: subscription.status,
        renewalDate: formattedRenewalDate,
        usage: {
          templates: templateUsage,
          messages: messageUsage,
          workflows: workflowUsage,
          webhooks: webhookUsage
        }
      });
    } catch (error) {
      next(error);
    }
  });
  
  // Upgrade subscription
  router.post('/upgrade', isAuthenticated, async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = (req.user as any).id;
      const { plan } = req.body;
      
      if (!plan || !['free', 'pro', 'business'].includes(plan)) {
        return res.status(400).json({ message: 'Invalid plan specified' });
      }
      
      // Get current subscription
      const subscription = await storage.getUserSubscription(userId);
      
      if (!subscription) {
        // Create new subscription if none exists
        const newSubscription = await storage.createSubscription({
          userId,
          plan,
          status: 'active',
          renewalDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
          features: getFeaturesByPlan(plan)
        });
        
        return res.json({
          message: `Successfully subscribed to ${plan.toUpperCase()} plan`,
          subscription: newSubscription
        });
      }
      
      // Don't allow downgrading to prevent data loss
      const planValues = { free: 1, pro: 2, business: 3 };
      if (planValues[plan] < planValues[subscription.plan]) {
        return res.status(400).json({
          message: 'Downgrading is not supported directly. Please contact support.'
        });
      }
      
      // Update existing subscription
      const updatedSubscription = await storage.updateSubscription(subscription.id, {
        plan,
        status: 'active',
        // Extend renewal date by 30 days from now
        renewalDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        features: getFeaturesByPlan(plan)
      });
      
      res.json({
        message: `Successfully upgraded to ${plan.toUpperCase()} plan`,
        subscription: updatedSubscription
      });
    } catch (error) {
      next(error);
    }
  });
  
  // Cancel subscription
  router.post('/cancel', isAuthenticated, async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = (req.user as any).id;
      
      // Get current subscription
      const subscription = await storage.getUserSubscription(userId);
      
      if (!subscription) {
        return res.status(404).json({ message: 'No active subscription found' });
      }
      
      // Update subscription status
      await storage.updateSubscription(subscription.id, {
        status: 'canceled'
      });
      
      res.json({
        message: 'Subscription has been canceled successfully',
        note: 'You will still have access until the end of your current billing period'
      });
    } catch (error) {
      next(error);
    }
  });
  
  // Reset usage (admin only)
  router.post('/reset-usage/:userId', isAdmin, async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = parseInt(req.params.userId);
      
      // Get user's subscription
      const subscription = await storage.getUserSubscription(userId);
      
      if (!subscription) {
        return res.status(404).json({ message: 'No active subscription found for this user' });
      }
      
      // Reset usage counters
      await storage.updateSubscription(subscription.id, {
        features: {
          ...subscription.features,
          messages: {
            ...subscription.features.messages,
            used: 0
          },
          templates: {
            ...subscription.features.templates,
            used: 0
          },
          workflows: {
            ...subscription.features.workflows,
            used: 0
          },
          webhooks: {
            ...subscription.features.webhooks,
            used: 0
          }
        }
      });
      
      res.json({
        message: 'Usage has been reset successfully',
        subscription: await storage.getUserSubscription(userId)
      });
    } catch (error) {
      next(error);
    }
  });
  
  // Update user's subscription (admin only)
  router.post('/update/:userId', isAdmin, async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = parseInt(req.params.userId);
      const { plan, status, renewalDate, features } = req.body;
      
      // Get user's subscription
      const subscription = await storage.getUserSubscription(userId);
      
      if (!subscription) {
        return res.status(404).json({ message: 'No active subscription found for this user' });
      }
      
      // Update subscription
      const updatedSubscription = await storage.updateSubscription(subscription.id, {
        plan: plan || subscription.plan,
        status: status || subscription.status,
        renewalDate: renewalDate ? new Date(renewalDate) : subscription.renewalDate,
        features: features || subscription.features
      });
      
      res.json({
        message: 'Subscription updated successfully',
        subscription: updatedSubscription
      });
    } catch (error) {
      next(error);
    }
  });
  
  // Get dashboard stats for the current user
  router.get('/dashboard/stats', isAuthenticated, async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = (req.user as any).id;
      
      // This would typically be more complex queries to the database
      // but we'll create mock stats for the demonstration
      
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
  
  // Get recent broadcasts for dashboard
  router.get('/broadcasts/recent', isAuthenticated, async (req: Request, res: Response, next: NextFunction) => {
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
              new Date(broadcast.scheduledAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) + ' (scheduled)' : 
              'Not sent';
          
          // Calculate percentage
          const total = broadcast.recipients.total || 1; // avoid division by zero
          const percentage = broadcast.status === 'sent' ? 
            100 : broadcast.status === 'sending' ? 
              Math.round((broadcast.stats.sent / total) * 100) : 
              broadcast.status === 'failed' ? 
                Math.round((broadcast.stats.sent / total) * 100) : 
                0;
          
          return {
            id: broadcast.id.toString(),
            name: broadcast.name,
            template: template?.name || 'Unknown Template',
            recipients: broadcast.recipients.total,
            sentDate,
            status: {
              percentage
            }
          };
        })
      );
      
      res.json(formattedBroadcasts);
    } catch (error) {
      next(error);
    }
  });
  
  // Get notifications
  router.get('/notifications', isAuthenticated, async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = (req.user as any).id;
      
      // Get unread notifications only
      const notifications = await storage.getUserNotifications(userId);
      
      // Format data for frontend
      const formattedNotifications = notifications.map(notification => {
        // Format timestamps
        const now = new Date();
        const notifDate = new Date(notification.createdAt);
        const diff = now.getTime() - notifDate.getTime();
        const diffDays = Math.floor(diff / (1000 * 60 * 60 * 24));
        const diffHours = Math.floor(diff / (1000 * 60 * 60));
        const diffMinutes = Math.floor(diff / (1000 * 60));
        
        let timestamp;
        if (diffDays > 0) {
          timestamp = `${diffDays} ${diffDays === 1 ? 'day' : 'days'} ago`;
        } else if (diffHours > 0) {
          timestamp = `${diffHours} ${diffHours === 1 ? 'hour' : 'hours'} ago`;
        } else if (diffMinutes > 0) {
          timestamp = `${diffMinutes} ${diffMinutes === 1 ? 'minute' : 'minutes'} ago`;
        } else {
          timestamp = 'Just now';
        }
        
        return {
          id: notification.id.toString(),
          type: notification.type,
          title: notification.title,
          content: notification.content,
          timestamp,
          read: notification.read
        };
      });
      
      res.json(formattedNotifications);
    } catch (error) {
      next(error);
    }
  });
  
  app.use('/api', router);
}

// Helper function to get feature limits by plan
function getFeaturesByPlan(plan: string) {
  switch (plan) {
    case 'free':
      return {
        templates: { limit: 5, used: 0 },
        messages: { limit: 500, used: 0 },
        workflows: { limit: 1, used: 0 },
        webhooks: { limit: 1, used: 0 },
      };
    case 'pro':
      return {
        templates: { limit: 25, used: 0 },
        messages: { limit: 10000, used: 0 },
        workflows: { limit: 5, used: 0 },
        webhooks: { limit: 3, used: 0 },
      };
    case 'business':
      return {
        templates: { limit: 40, used: 0 },
        messages: { limit: 1000000, used: 0 }, // 1 million, effectively unlimited
        workflows: { limit: 20, used: 0 },
        webhooks: { limit: 100, used: 0 }, // effectively unlimited
      };
    default:
      return {
        templates: { limit: 5, used: 0 },
        messages: { limit: 500, used: 0 },
        workflows: { limit: 1, used: 0 },
        webhooks: { limit: 1, used: 0 },
      };
  }
}
