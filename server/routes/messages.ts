import { Router, Request, Response, NextFunction, Express } from 'express';
import { isAuthenticated } from './auth';
import { storage } from '../storage';
import { WhatsAppService } from '../utils/whatsapp';
import { improveMessageText, generateMessageSuggestions, analyzeSentiment } from '../utils/openai';

export function registerMessageRoutes(app: Express, broadcast: (data: any) => void) {
  const router = Router();
  
  // Get recent messages (for dashboard)
  router.get('/recent', isAuthenticated, async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = (req.user as any).id;
      
      // Get last 5 messages
      const recentMessages = await storage.getUserMessages(userId, 5);
      
      // Transform messages into the format needed by the frontend
      const formattedMessages = await Promise.all(
        recentMessages.map(async (message) => {
          const contact = await storage.getContact(message.contactId);
          
          if (!contact) {
            return null;
          }
          
          // Generate initials for the contact
          const nameParts = contact.name.split(' ');
          let initials = nameParts[0][0].toUpperCase();
          if (nameParts.length > 1) {
            initials += nameParts[1][0].toUpperCase();
          }
          
          // Get a deterministic avatar color based on contact id
          const colors = [
            'bg-blue-100 text-blue-600',
            'bg-green-100 text-green-600',
            'bg-purple-100 text-purple-600',
            'bg-yellow-100 text-yellow-600',
            'bg-red-100 text-red-600',
            'bg-pink-100 text-pink-600',
            'bg-indigo-100 text-indigo-600',
            'bg-orange-100 text-orange-600'
          ];
          const colorIndex = contact.id % colors.length;
          const avatarColor = colors[colorIndex];
          
          // Format the timestamp
          let formattedTimestamp = '';
          const messageDate = new Date(message.timestamp);
          const now = new Date();
          const yesterday = new Date(now);
          yesterday.setDate(now.getDate() - 1);
          
          if (messageDate.toDateString() === now.toDateString()) {
            // Today - show time
            formattedTimestamp = messageDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
          } else if (messageDate.toDateString() === yesterday.toDateString()) {
            // Yesterday
            formattedTimestamp = 'Yesterday';
          } else {
            // Another day - show date
            formattedTimestamp = messageDate.toLocaleDateString([], { month: 'short', day: 'numeric' });
          }
          
          return {
            id: message.id.toString(),
            contact: {
              id: contact.id.toString(),
              name: contact.name,
              phone: contact.phone,
              initials,
              avatarColor
            },
            content: message.content.length > 30 ? message.content.substring(0, 30) + '...' : message.content,
            timestamp: formattedTimestamp,
            status: message.status
          };
        })
      );
      
      // Filter out null entries (messages with deleted contacts)
      const validMessages = formattedMessages.filter(message => message !== null);
      
      res.json(validMessages);
    } catch (error) {
      next(error);
    }
  });
  
  // Get messages for a specific contact
  router.get('/contact/:contactId', isAuthenticated, async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = (req.user as any).id;
      const contactId = parseInt(req.params.contactId);
      
      // Check if contact exists and belongs to user
      const contact = await storage.getContact(contactId);
      
      if (!contact || contact.userId !== userId) {
        return res.status(404).json({ message: 'Contact not found' });
      }
      
      const messages = await storage.getContactMessages(userId, contactId);
      
      res.json(messages);
    } catch (error) {
      next(error);
    }
  });
  
  // Send a message
  router.post('/send', isAuthenticated, async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = (req.user as any).id;
      const { recipient, messageType, message, template, mediaUrl, useAI } = req.body;
      
      // Check if recipient is valid
      const contact = await storage.getContact(parseInt(recipient));
      
      if (!contact || contact.userId !== userId) {
        return res.status(404).json({ message: 'Contact not found' });
      }
      
      // Get user's WhatsApp config
      const whatsappConfig = await storage.getWhatsAppConfig(userId);
      
      if (!whatsappConfig || whatsappConfig.status !== 'connected') {
        return res.status(400).json({ message: 'WhatsApp API not configured properly' });
      }
      
      // Get user's subscription to check limits
      const subscription = await storage.getUserSubscription(userId);
      
      if (!subscription) {
        return res.status(400).json({ message: 'User subscription not found' });
      }
      
      // Check if user has reached message limit
      if (subscription.features && 
          subscription.features.messages && 
          subscription.features.messages.used >= subscription.features.messages.limit && 
          subscription.plan !== 'business') {
        return res.status(400).json({ 
          message: `Message limit reached. Your plan allows ${subscription.features.messages.limit} messages per month.`
        });
      }
      
      let processedMessage = message;
      
      // Apply AI enhancements if requested and available in the subscription
      if (useAI && (subscription.plan === 'pro' || subscription.plan === 'business')) {
        try {
          // Get user's AI configuration to check if they have enabled AI and provided an API key
          const aiConfig = await storage.getAiConfig(userId);
          
          if (aiConfig && aiConfig.isEnabled && aiConfig.openaiApiKey) {
            // Use the user's own OpenAI API key for processing
            processedMessage = await improveMessageText(userId, message, "clarity");
          }
        } catch (aiError) {
          console.error('Error enhancing message with AI:', aiError);
          // Continue with original message if AI enhancement fails
        }
      }
      
      // Create message record in database
      const newMessage = await storage.createMessage({
        userId,
        contactId: contact.id,
        direction: 'outbound',
        status: 'queued',
        contentType: messageType,
        content: processedMessage,
        templateId: messageType === 'template' ? parseInt(template) : null,
        variables: req.body.variables,
        mediaUrl: messageType === 'media' ? mediaUrl : null,
        timestamp: new Date(),
        metadata: {}
      });
      
      // Update subscription usage
      if (subscription.features && subscription.features.messages) {
        await storage.updateSubscription(subscription.id, {
          features: {
            ...subscription.features,
            messages: {
              ...subscription.features.messages,
              used: subscription.features.messages.used + 1
            }
          }
        });
      }
      
      // Send the message through WhatsApp API
      const whatsappService = new WhatsAppService(whatsappConfig);
      
      try {
        let whatsappResponse;
        
        if (messageType === 'text') {
          whatsappResponse = await whatsappService.sendTextMessage(
            contact.phone,
            processedMessage
          );
        } else if (messageType === 'template') {
          // Get template details
          const templateObj = await storage.getTemplate(parseInt(template));
          
          if (!templateObj) {
            throw new Error('Template not found');
          }
          
          whatsappResponse = await whatsappService.sendTemplateMessage(
            contact.phone,
            templateObj.name,
            req.body.variables || {}
          );
        } else if (messageType === 'media') {
          whatsappResponse = await whatsappService.sendMediaMessage(
            contact.phone,
            mediaUrl,
            processedMessage // Caption
          );
        }
        
        // Update message status and WhatsApp message ID
        if (whatsappResponse && whatsappResponse.id) {
          await storage.updateMessageStatus(newMessage.id, 'sent', whatsappResponse.id);
          newMessage.status = 'sent';
          newMessage.whatsappMessageId = whatsappResponse.id;
        }
        
        // Create a notification
        await storage.createNotification({
          userId,
          type: 'success',
          title: 'Message Sent',
          content: `Message sent to ${contact.name}`
        });
        
        // Broadcast through WebSocket
        broadcast({
          type: 'message_sent',
          message: {
            id: newMessage.id,
            status: newMessage.status,
            timestamp: newMessage.timestamp
          }
        });
        
        res.status(201).json(newMessage);
      } catch (whatsappError) {
        console.error('Error sending WhatsApp message:', whatsappError);
        
        // Update message status to failed
        await storage.updateMessageStatus(newMessage.id, 'failed');
        
        // Create error notification
        await storage.createNotification({
          userId,
          type: 'alert',
          title: 'Message Failed',
          content: `Failed to send message to ${contact.name}: ${whatsappError.message || 'Unknown error'}`
        });
        
        res.status(500).json({ 
          message: 'Failed to send WhatsApp message',
          error: whatsappError.message || 'Unknown error'
        });
      }
    } catch (error) {
      next(error);
    }
  });
  
  // AI message optimization endpoint
  router.post('/ai/optimize', isAuthenticated, async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = (req.user as any).id;
      const { text } = req.body;
      
      if (!text) {
        return res.status(400).json({ message: 'Text is required' });
      }
      
      // Get user subscription to check if they have access to AI features
      const subscription = await storage.getUserSubscription(userId);
      
      if (!subscription) {
        return res.status(400).json({ message: 'User subscription not found' });
      }
      
      if (subscription.plan === 'free') {
        return res.status(403).json({ 
          message: 'AI message optimization is only available in Pro and Business plans' 
        });
      }
      
      // Get user's AI configuration to check if they have enabled AI and provided an API key
      const aiConfig = await storage.getAiConfig(userId);
      
      if (!aiConfig || !aiConfig.isEnabled || !aiConfig.openaiApiKey) {
        return res.status(400).json({ 
          message: 'AI features are not enabled or API key is not configured' 
        });
      }
      
      // Use the user's own API key for processing
      const optimizedText = await improveMessageText(userId, text, "clarity");
      
      res.json({ optimizedText });
    } catch (error) {
      next(error);
    }
  });
  
  // Grammar check endpoint
  router.post('/ai/grammar', isAuthenticated, async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = (req.user as any).id;
      const { text } = req.body;
      
      if (!text) {
        return res.status(400).json({ message: 'Text is required' });
      }
      
      // Get user subscription to check if they have access to AI features
      const subscription = await storage.getUserSubscription(userId);
      
      if (!subscription) {
        return res.status(400).json({ message: 'User subscription not found' });
      }
      
      if (subscription.plan === 'free') {
        return res.status(403).json({ 
          message: 'Grammar checking is only available in Pro and Business plans' 
        });
      }
      
      // Get user's AI configuration to check if they have enabled AI and provided an API key
      const aiConfig = await storage.getAiConfig(userId);
      
      if (!aiConfig || !aiConfig.isEnabled || !aiConfig.openaiApiKey) {
        return res.status(400).json({ 
          message: 'AI features are not enabled or API key is not configured' 
        });
      }
      
      // Use the user's own API key for grammar checking
      const correctedText = await improveMessageText(userId, text, "grammar");
      
      res.json({ correctedText });
    } catch (error) {
      next(error);
    }
  });
  
  // Rephrase message with different tone
  router.post('/ai/rephrase', isAuthenticated, async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = (req.user as any).id;
      const { text, tone } = req.body;
      
      if (!text) {
        return res.status(400).json({ message: 'Text is required' });
      }
      
      if (!tone || !['formal', 'informal', 'friendly', 'professional'].includes(tone)) {
        return res.status(400).json({ message: 'Valid tone is required (formal, informal, friendly, or professional)' });
      }
      
      // Get user subscription to check if they have access to AI features
      const subscription = await storage.getUserSubscription(userId);
      
      if (!subscription) {
        return res.status(400).json({ message: 'User subscription not found' });
      }
      
      if (subscription.plan === 'free') {
        return res.status(403).json({ 
          message: 'Message rephrasing is only available in Pro and Business plans' 
        });
      }
      
      // Get user's AI configuration to check if they have enabled AI and provided an API key
      const aiConfig = await storage.getAiConfig(userId);
      
      if (!aiConfig || !aiConfig.isEnabled || !aiConfig.openaiApiKey) {
        return res.status(400).json({ 
          message: 'AI features are not enabled or API key is not configured' 
        });
      }
      
      // For now we'll use the tone improvement option, though ideally we'd add a more specific function
      const rephrasedText = await improveMessageText(userId, text, "tone");
      
      res.json({ rephrasedText });
    } catch (error) {
      next(error);
    }
  });
  
  app.use('/api/messages', router);
  
  // Register AI-specific routes
  const aiRouter = Router();
  
  aiRouter.post('/optimize', isAuthenticated, async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = (req.user as any).id;
      const { text } = req.body;
      
      if (!text) {
        return res.status(400).json({ message: 'Text is required' });
      }
      
      // Get user subscription to check if they have access to AI features
      const subscription = await storage.getUserSubscription(userId);
      
      if (!subscription) {
        return res.status(400).json({ message: 'User subscription not found' });
      }
      
      if (subscription.plan === 'free') {
        return res.status(403).json({ 
          message: 'AI message optimization is only available in Pro and Business plans' 
        });
      }
      
      // Get user's AI configuration to check if they have enabled AI and provided an API key
      const aiConfig = await storage.getAiConfig(userId);
      
      if (!aiConfig || !aiConfig.isEnabled || !aiConfig.openaiApiKey) {
        return res.status(400).json({ 
          message: 'AI features are not enabled or API key is not configured' 
        });
      }
      
      // Use the user's own API key for processing
      const optimizedText = await improveMessageText(userId, text, "clarity");
      
      res.json({ optimizedText });
    } catch (error) {
      next(error);
    }
  });
  
  app.use('/api/ai', aiRouter);
}