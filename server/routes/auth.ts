import { Router, Request, Response, NextFunction, Express } from 'express';
import * as crypto from 'crypto';
import { storage } from '../storage';
import { generateToken, verifyToken } from '../utils/tokens';
import { sendResetPasswordEmail } from '../utils/email';

// Middleware to check if user is authenticated
export function isAuthenticated(req: Request, res: Response, next: NextFunction) {
  if (req.isAuthenticated()) {
    return next();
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

export function registerAuthRoutes(app: Express, passport: any) {
  const router = Router();
  
  // Login route
  router.post('/login', (req: Request, res: Response, next: NextFunction) => {
    passport.authenticate('local', (err: Error, user: any, info: any) => {
      if (err) {
        return next(err);
      }
      
      if (!user) {
        return res.status(401).json({ message: info.message || 'Invalid credentials' });
      }
      
      req.login(user, (err) => {
        if (err) {
          return next(err);
        }
        
        // Remove password from response
        const userResponse = { ...user };
        delete userResponse.password;
        
        return res.json(userResponse);
      });
    })(req, res, next);
  });
  
  // Registration route
  router.post('/register', async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { name, email, password } = req.body;
      
      // Check if email already exists
      const existingUser = await storage.getUserByEmail(email);
      
      if (existingUser) {
        return res.status(400).json({ message: 'Email already in use' });
      }
      
      // Create new user
      const user = await storage.createUser({
        name,
        email,
        password,
        role: 'client', // Default role
      });
      
      // Set up free subscription for the new user
      await storage.createSubscription({
        userId: user.id,
        plan: 'free',
        status: 'active',
        renewalDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
      });
      
      // Remove password from response
      const userResponse = { ...user };
      delete userResponse.password;
      
      res.status(201).json(userResponse);
    } catch (error) {
      next(error);
    }
  });
  
  // Get current user
  router.get('/me', isAuthenticated, (req: Request, res: Response) => {
    // Remove password from response
    const user = { ...(req.user as any) };
    delete user.password;
    
    res.json(user);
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
