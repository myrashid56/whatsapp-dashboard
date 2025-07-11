import { Router, Request, Response, NextFunction, Express } from 'express';
import * as crypto from 'crypto';
import { storage } from '../storage';
import { generateToken, verifyToken } from '../utils/tokens';
import { sendResetPasswordEmail } from '../utils/email';

// Middleware to check if user is authenticated
export function isAuthenticated(req: Request, res: Response, next: NextFunction) {
  // Check session-based authentication first
  if (req.isAuthenticated() && req.user) {
    return next();
  }
  
  // Check token-based authentication
  const token = req.headers.authorization?.replace('Bearer ', '');
  if (token) {
    // Simple token validation for admin
    if (token === 'admin-token-123') {
      req.user = {
        id: 1,
        name: 'Admin User',
        email: 'admin@expensio.pk',
        role: 'admin'
      };
      return next();
    }
    
    // Check for client tokens
    if (token.startsWith('client-token-')) {
      const userId = parseInt(token.replace('client-token-', ''));
      req.user = {
        id: userId,
        name: 'Client User',
        email: 'client@example.com',
        role: 'client'
      };
      return next();
    }
  }
  
  res.status(401).json({ message: 'Unauthorized' });
}

// Middleware to check if user is admin
export function isAdmin(req: Request, res: Response, next: NextFunction) {
  if (req.isAuthenticated() && req.user && (req.user as any).role === 'admin') {
    return next();
  }
  
  res.status(403).json({ message: 'Forbidden' });
}

export function registerAuthRoutes(app: Express, passport?: any) {
  const router = Router();
  
  // Simple login route
  router.post('/login', async (req: Request, res: Response) => {
    const { email, password } = req.body;
    
    // Simple admin check
    if (email === 'admin@expensio.pk' && password === 'Allah1he@1merejan@') {
      const user = {
        id: 1,
        name: 'Admin User',
        email: 'admin@expensio.pk',
        role: 'admin'
      };
      
      return res.json({ 
        success: true, 
        user,
        token: 'admin-token-123' // Simple token for now
      });
    }
    
    return res.status(401).json({ 
      success: false, 
      message: 'Invalid credentials' 
    });
  });
  
  // Registration route
  router.post('/register', async (req: Request, res: Response) => {
    const { email, password } = req.body;
    
    // Simple registration for new users
    const user = {
      id: Math.floor(Math.random() * 1000) + 2,
      name: email.split('@')[0],
      email,
      role: 'client'
    };
    
    return res.json({
      success: true,
      user,
      token: `client-token-${user.id}`
    });
  });
  
  // Get current user
  router.get('/me', (req: Request, res: Response) => {
    const token = req.headers.authorization?.replace('Bearer ', '');
    
    if (token === 'admin-token-123') {
      return res.json({
        id: 1,
        name: 'Admin User',
        email: 'admin@expensio.pk',
        role: 'admin'
      });
    }
    
    if (token?.startsWith('client-token-')) {
      const id = token.replace('client-token-', '');
      return res.json({
        id: parseInt(id),
        name: 'Client User',
        email: 'client@example.com',
        role: 'client'
      });
    }
    
    res.status(401).json({ message: 'Unauthorized' });
  });
  
  // Logout route
  router.post('/logout', (req: Request, res: Response) => {
    req.logout(() => {
      res.json({ message: 'Logged out successfully' });
    });
  });
  
  // Forgot password
  router.post('/forgot-password', async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { email } = req.body;
      
      // Check if user exists
      const user = await storage.getUserByEmail(email);
      
      if (!user) {
        // Don't reveal user existence, just return success
        return res.json({ message: 'If your email is registered, you will receive a password reset link' });
      }
      
      // Generate reset token
      const token = generateToken(user.id);
      
      // Save reset token
      await storage.saveResetToken(user.id, token);
      
      // Send reset email
      const resetUrl = `${req.protocol}://${req.get('host')}/reset-password?token=${token}`;
      await sendResetPasswordEmail(user.email, user.name, resetUrl);
      
      res.json({ message: 'Password reset email sent' });
    } catch (error) {
      next(error);
    }
  });
  
  // Reset password
  router.post('/reset-password', async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { token, password } = req.body;
      
      // Verify token
      const userId = verifyToken(token);
      
      if (!userId) {
        return res.status(400).json({ message: 'Invalid or expired token' });
      }
      
      // Get user
      const user = await storage.getUser(userId);
      
      if (!user) {
        return res.status(400).json({ message: 'User not found' });
      }
      
      // Update password
      await storage.updatePassword(userId, password);
      
      // Clear reset token
      await storage.clearResetToken(userId);
      
      res.json({ message: 'Password updated successfully' });
    } catch (error) {
      next(error);
    }
  });
  
  app.use('/api/auth', router);
}
