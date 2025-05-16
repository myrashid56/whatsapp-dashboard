import { Router, Request, Response, NextFunction, Express } from 'express';
import { isAuthenticated } from './auth';
import { storage } from '../storage';
import { WhatsAppService } from '../utils/whatsapp';

export function registerWhatsAppRoutes(app: Express) {
  const router = Router();
  
  // Get WhatsApp configuration
  router.get('/config', isAuthenticated, async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = (req.user as any).id;
      const config = await storage.getWhatsAppConfig(userId);
      
      if (!config) {
        // Return empty config if none exists
        return res.json({
          connected: false,
          metaAppId: '',
          phoneNumberId: '',
          wabaId: '',
          accessToken: '',
          businessName: '',
          businessAbout: '',
          webhookUrl: `${req.protocol}://${req.get('host')}/api/whatsapp/webhook`,
          webhookVerifyToken: '',
        });
      }
      
      // Return the configuration with connected status
      res.json({
        connected: config.status === 'connected',
        metaAppId: config.metaAppId || '',
        phoneNumberId: config.phoneNumberId || '',
        wabaId: config.wabaId || '',
        accessToken: config.accessToken || '',
        businessName: config.businessName || '',
        businessAbout: config.businessAbout || '',
        webhookUrl: `${req.protocol}://${req.get('host')}/api/whatsapp/webhook`,
        webhookVerifyToken: config.webhookVerifyToken || '',
      });
    } catch (error) {
      next(error);
    }
  });
  
  // Update WhatsApp configuration
  router.post('/config', isAuthenticated, async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = (req.user as any).id;
      const {
        metaAppId,
        phoneNumberId,
        wabaId,
        accessToken,
        businessName,
        businessAbout,
        webhookVerifyToken
      } = req.body;
      
      // Check if configuration already exists
      const existingConfig = await storage.getWhatsAppConfig(userId);
      
      let config;
      
      if (existingConfig) {
        // Update existing config
        config = await storage.updateWhatsAppConfig(userId, {
          metaAppId,
          phoneNumberId,
          wabaId,
          accessToken,
          businessName,
          businessAbout,
          webhookVerifyToken,
          status: 'pending', // Reset to pending until verified
        });
      } else {
        // Create new config
        config = await storage.createWhatsAppConfig({
          userId,
          metaAppId,
          phoneNumberId,
          wabaId,
          accessToken,
          businessName,
          businessAbout,
          webhookUrl: `${req.protocol}://${req.get('host')}/api/whatsapp/webhook`,
          webhookVerifyToken,
          status: 'pending',
        });
      }
      
      res.json({
        ...config,
        connected: false,
        webhookUrl: `${req.protocol}://${req.get('host')}/api/whatsapp/webhook`,
      });
    } catch (error) {
      next(error);
    }
  });
  
  // Verify WhatsApp connection
  router.post('/verify', isAuthenticated, async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = (req.user as any).id;
      const config = await storage.getWhatsAppConfig(userId);
      
      if (!config) {
        return res.status(400).json({ message: 'WhatsApp API not configured' });
      }
      
      // Create WhatsApp service instance
      const whatsappService = new WhatsAppService(config);
      
      try {
        // Test connection by getting business profile
        const businessProfile = await whatsappService.getBusinessProfile();
        
        // Update config status to connected
        await storage.updateWhatsAppConfig(userId, {
          status: 'connected',
          businessName: businessProfile.name || config.businessName,
          businessAbout: businessProfile.about || config.businessAbout,
        });
        
        res.json({
          connected: true,
          message: 'WhatsApp API connection verified successfully',
          businessProfile
        });
      } catch (whatsappError) {
        console.error('Error verifying WhatsApp connection:', whatsappError);
        
        // Update config status to disconnected
        await storage.updateWhatsAppConfig(userId, {
          status: 'disconnected',
        });
        
        res.status(400).json({
          connected: false,
          message: 'Failed to connect to WhatsApp API',
          error: whatsappError.message
        });
      }
    } catch (error) {
      next(error);
    }
  });
  
  // Get WhatsApp API status
  router.get('/status', isAuthenticated, async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = (req.user as any).id;
      const config = await storage.getWhatsAppConfig(userId);
      
      if (!config) {
        return res.json({
          status: 'disconnected',
          lastChecked: new Date().toISOString(),
          businessProfile: 'Not Configured',
          phoneNumber: 'Not Configured',
          apiVersion: 'Not Configured',
          webhook: 'inactive'
        });
      }
      
      // If config exists but is not connected, return current status
      if (config.status !== 'connected') {
        return res.json({
          status: config.status,
          lastChecked: new Date().toISOString(),
          businessProfile: config.businessName || 'Not Configured',
          phoneNumber: config.phoneNumberId ? `+${config.phoneNumberId.replace(/\D/g, '')}` : 'Not Configured',
          apiVersion: 'v15.0',
          webhook: 'inactive'
        });
      }
      
      // For connected accounts, check current status with Meta
      const whatsappService = new WhatsAppService(config);
      
      try {
        // Get latest business profile
        const businessProfile = await whatsappService.getBusinessProfile();
        
        // Format phone number
        let phoneNumber = config.phoneNumberId ? `+${config.phoneNumberId.replace(/\D/g, '')}` : 'Unknown';
        
        // Check webhook status
        const webhookStatus = await whatsappService.checkWebhookStatus();
        
        res.json({
          status: 'connected',
          lastChecked: new Date().toISOString(),
          businessProfile: businessProfile.name || config.businessName,
          phoneNumber,
          apiVersion: 'v15.0', // Hardcoded for now, could be dynamic
          webhook: webhookStatus
        });
      } catch (whatsappError) {
        console.error('Error checking WhatsApp status:', whatsappError);
        
        // If error, mark as disconnected but don't update the DB yet
        res.json({
          status: 'disconnected',
          lastChecked: new Date().toISOString(),
          businessProfile: config.businessName || 'Unknown',
          phoneNumber: config.phoneNumberId ? `+${config.phoneNumberId.replace(/\D/g, '')}` : 'Unknown',
          apiVersion: 'v15.0',
          webhook: 'error'
        });
      }
    } catch (error) {
      next(error);
    }
  });
  
  // Webhook endpoint for incoming messages
  router.post('/webhook', async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { body } = req;
      
      // Log webhook payload in development
      if (process.env.NODE_ENV !== 'production') {
        console.log('Webhook payload:', JSON.stringify(body, null, 2));
      }
      
      // Handle verification challenge
      if (body.object === 'whatsapp_business_account') {
        // Process entries
        for (const entry of body.entry || []) {
          // Find the user who owns this phone number ID
          const phoneNumberId = entry?.changes?.[0]?.value?.metadata?.phone_number_id;
          
          if (!phoneNumberId) continue;
          
          const configs = Array.from((storage as any).whatsappConfigs?.values() || []);
          const config = configs.find(cfg => cfg.phoneNumberId === phoneNumberId);
          
          if (!config) continue;
          
          const userId = config.userId;
          
          // Handle incoming messages
          const messages = entry?.changes?.[0]?.value?.messages || [];
          
          for (const messageObj of messages) {
            // Handle only text messages for now
            if (messageObj.type !== 'text') continue;
            
            const fromNumber = messageObj.from;
            const text = messageObj.text?.body;
            const timestamp = new Date(parseInt(messageObj.timestamp) * 1000);
            
            // Find or create contact
            let contact = Array.from((storage as any).contacts?.values() || [])
              .find(c => c.userId === userId && c.phone === fromNumber);
            
            if (!contact) {
              // Create new contact
              contact = await storage.createContact({
                userId,
                name: `Contact ${fromNumber}`,
                phone: fromNumber,
                labels: [],
                status: 'active',
              });
            }
            
            // Store the message
            await storage.createMessage({
              userId,
              contactId: contact.id,
              direction: 'inbound',
              status: 'delivered',
              contentType: 'text',
              content: text,
              timestamp,
            });
            
            // Create a notification
            await storage.createNotification({
              userId,
              type: 'message',
              title: `New message from ${contact.name}`,
              content: text.length > 30 ? text.substring(0, 30) + '...' : text
            });
          }
          
          // Handle status updates
          const statuses = entry?.changes?.[0]?.value?.statuses || [];
          
          for (const status of statuses) {
            const whatsappMessageId = status.id;
            
            // Find the message in our database
            const messageArray = Array.from((storage as any).messages?.values() || []);
            const message = messageArray.find(m => m.whatsappMessageId === whatsappMessageId);
            
            if (!message) continue;
            
            // Update message status
            let newStatus;
            
            if (status.status === 'sent') {
              newStatus = 'sent';
            } else if (status.status === 'delivered') {
              newStatus = 'delivered';
            } else if (status.status === 'read') {
              newStatus = 'read';
            } else if (status.status === 'failed') {
              newStatus = 'failed';
            }
            
            if (newStatus) {
              await storage.updateMessageStatus(message.id, newStatus);
            }
          }
        }
      }
      
      // Always return a 200 OK to acknowledge receipt
      res.status(200).send('EVENT_RECEIVED');
    } catch (error) {
      console.error('Error processing webhook:', error);
      // Still return 200 to acknowledge receipt
      res.status(200).send('EVENT_RECEIVED');
    }
  });
  
  // Webhook verification endpoint
  router.get('/webhook', async (req: Request, res: Response, next: NextFunction) => {
    try {
      const mode = req.query['hub.mode'];
      const token = req.query['hub.verify_token'];
      const challenge = req.query['hub.challenge'];
      
      if (mode === 'subscribe') {
        // Find config with matching webhook verify token
        const configs = Array.from((storage as any).whatsappConfigs?.values() || []);
        const matchingConfig = configs.find(cfg => cfg.webhookVerifyToken === token);
        
        if (matchingConfig) {
          // Valid verification token
          console.log('Webhook verified successfully');
          res.status(200).send(challenge);
        } else {
          // Invalid verification token
          console.log('Webhook verification failed: invalid token');
          res.status(403).send('Invalid verify token');
        }
      } else {
        // Invalid mode
        res.status(400).send('Invalid mode');
      }
    } catch (error) {
      next(error);
    }
  });
  
  app.use('/api/whatsapp', router);
}
