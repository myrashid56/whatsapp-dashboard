import { Router, Request, Response, NextFunction, Express } from 'express';
import { isAuthenticated, isAdmin } from './auth';
import { storage } from '../storage';

export function registerUserRoutes(app: Express) {
  const router = Router();
  
  // Get all users (admin only)
  router.get('/', isAdmin, async (req: Request, res: Response, next: NextFunction) => {
    try {
      const users = await storage.getUsers();
      
      // Remove passwords from response
      const sanitizedUsers = users.map(user => {
        const userCopy = { ...user };
        delete userCopy.password;
        return userCopy;
      });
      
      res.json(sanitizedUsers);
    } catch (error) {
      next(error);
    }
  });
  
  // Get user by ID
  router.get('/:id', isAuthenticated, async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = parseInt(req.params.id);
      
      // Only admins or the user themselves can access user details
      if ((req.user as any).role !== 'admin' && (req.user as any).id !== userId) {
        return res.status(403).json({ message: 'Forbidden' });
      }
      
      const user = await storage.getUser(userId);
      
      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }
      
      // Remove password from response
      const userResponse = { ...user };
      delete userResponse.password;
      
      res.json(userResponse);
    } catch (error) {
      next(error);
    }
  });
  
  // Update user
  router.patch('/:id', isAuthenticated, async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = parseInt(req.params.id);
      
      // Only admins or the user themselves can update user details
      if ((req.user as any).role !== 'admin' && (req.user as any).id !== userId) {
        return res.status(403).json({ message: 'Forbidden' });
      }
      
      const { name, email } = req.body;
      
      // Check if email is already in use by another user
      if (email) {
        const existingUser = await storage.getUserByEmail(email);
        
        if (existingUser && existingUser.id !== userId) {
          return res.status(400).json({ message: 'Email already in use' });
        }
      }
      
      const updatedUser = await storage.updateUser(userId, { name, email });
      
      if (!updatedUser) {
        return res.status(404).json({ message: 'User not found' });
      }
      
      // Remove password from response
      const userResponse = { ...updatedUser };
      delete userResponse.password;
      
      res.json(userResponse);
    } catch (error) {
      next(error);
    }
  });
  
  // Change password
  router.post('/:id/change-password', isAuthenticated, async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = parseInt(req.params.id);
      
      // Only the user themselves can change their password
      if ((req.user as any).id !== userId) {
        return res.status(403).json({ message: 'Forbidden' });
      }
      
      const { currentPassword, newPassword } = req.body;
      
      // Validate current password
      const isValidPassword = await storage.validatePassword(userId, currentPassword);
      
      if (!isValidPassword) {
        return res.status(400).json({ message: 'Current password is incorrect' });
      }
      
      // Update password
      await storage.updatePassword(userId, newPassword);
      
      res.json({ message: 'Password updated successfully' });
    } catch (error) {
      next(error);
    }
  });
  
  // Delete user (admin only)
  router.delete('/:id', isAdmin, async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = parseInt(req.params.id);
      
      const deleted = await storage.deleteUser(userId);
      
      if (!deleted) {
        return res.status(404).json({ message: 'User not found' });
      }
      
      res.json({ message: 'User deleted successfully' });
    } catch (error) {
      next(error);
    }
  });
  
  // Get user notifications
  router.get('/:id/notifications', isAuthenticated, async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = parseInt(req.params.id);
      
      // Only the user themselves can view their notifications
      if ((req.user as any).id !== userId) {
        return res.status(403).json({ message: 'Forbidden' });
      }
      
      const notifications = await storage.getUserNotifications(userId);
      
      res.json(notifications);
    } catch (error) {
      next(error);
    }
  });
  
  // Mark notification as read
  router.post('/notifications/:notificationId/read', isAuthenticated, async (req: Request, res: Response, next: NextFunction) => {
    try {
      const notificationId = parseInt(req.params.notificationId);
      
      const notification = await storage.getNotification(notificationId);
      
      if (!notification) {
        return res.status(404).json({ message: 'Notification not found' });
      }
      
      // Only the user who owns the notification can mark it as read
      if (notification.userId !== (req.user as any).id) {
        return res.status(403).json({ message: 'Forbidden' });
      }
      
      await storage.markNotificationAsRead(notificationId);
      
      res.json({ message: 'Notification marked as read' });
    } catch (error) {
      next(error);
    }
  });
  
  app.use('/api/users', router);
}
