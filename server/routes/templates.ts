import { Router, Request, Response, NextFunction, Express } from 'express';
import { isAuthenticated } from './auth';
import { storage } from '../storage';
import { WhatsAppService } from '../utils/whatsapp';

export function registerTemplateRoutes(app: Express) {
  const router = Router();
  
  // Get all templates for the current user
  router.get('/', isAuthenticated, async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = (req.user as any).id;
      const templates = await storage.getUserTemplates(userId);
      
      res.json(templates);
    } catch (error) {
      next(error);
    }
  });
  
  // Get template by ID
  router.get('/:id', isAuthenticated, async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = (req.user as any).id;
      const templateId = parseInt(req.params.id);
      
      const template = await storage.getTemplate(templateId);
      
      if (!template) {
        return res.status(404).json({ message: 'Template not found' });
      }
      
      // Ensure the template belongs to the user
      if (template.userId !== userId) {
        return res.status(403).json({ message: 'Forbidden' });
      }
      
      res.json(template);
    } catch (error) {
      next(error);
    }
  });
  
  // Create a new template
  router.post('/', isAuthenticated, async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = (req.user as any).id;
      const { name, category, language, components } = req.body;
      
      // Get user subscription to check template limits
      const subscription = await storage.getUserSubscription(userId);
      
      if (!subscription) {
        return res.status(400).json({ message: 'User subscription not found' });
      }
      
      // Get current template count
      const templates = await storage.getUserTemplates(userId);
      
      // Check if template limit has been reached based on subscription plan
      const templateLimit = subscription.features.templates.limit;
      
      if (templates.length >= templateLimit) {
        return res.status(400).json({ 
          message: `Template limit reached. Your plan allows ${templateLimit} templates. Please upgrade to create more.` 
        });
      }
      
      // Validate template data
      if (!name || !category || !language || !components || !Array.isArray(components)) {
        return res.status(400).json({ message: 'Invalid template data' });
      }
      
      // Create the template in the database
      const template = await storage.createTemplate({
        userId,
        name,
        category,
        language,
        components,
        status: 'pending', // All templates are pending until approved by WhatsApp
      });
      
      // Get WhatsApp configuration
      const whatsappConfig = await storage.getWhatsAppConfig(userId);
      
      if (whatsappConfig && whatsappConfig.status === 'connected') {
        // Submit template to WhatsApp for approval
        const whatsappService = new WhatsAppService(whatsappConfig);
        
        try {
          const submissionResult = await whatsappService.submitTemplate({
            name: template.name,
            category: template.category,
            language: template.language,
            components: template.components,
          });
          
          // Update template with WhatsApp template ID
          if (submissionResult.id) {
            await storage.updateTemplate(template.id, {
              whatsappTemplateId: submissionResult.id,
              status: 'pending',
            });
          }
        } catch (whatsappError) {
          console.error('Error submitting template to WhatsApp:', whatsappError);
          
          // We still keep the template in our DB, but mark it as having submission error
          await storage.updateTemplate(template.id, {
            status: 'error',
            statusMessage: whatsappError.message || 'Error submitting to WhatsApp',
          });
        }
      }
      
      res.status(201).json(template);
    } catch (error) {
      next(error);
    }
  });
  
  // Update template
  router.patch('/:id', isAuthenticated, async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = (req.user as any).id;
      const templateId = parseInt(req.params.id);
      const { name, components } = req.body;
      
      const template = await storage.getTemplate(templateId);
      
      if (!template) {
        return res.status(404).json({ message: 'Template not found' });
      }
      
      // Ensure the template belongs to the user
      if (template.userId !== userId) {
        return res.status(403).json({ message: 'Forbidden' });
      }
      
      // Only allow updating templates that are not yet approved or were rejected
      if (template.status === 'approved') {
        return res.status(400).json({ message: 'Cannot update an approved template' });
      }
      
      const updatedTemplate = await storage.updateTemplate(templateId, {
        name,
        components,
        status: 'pending', // Reset status to pending since the template has been modified
      });
      
      // Get WhatsApp configuration
      const whatsappConfig = await storage.getWhatsAppConfig(userId);
      
      if (whatsappConfig && whatsappConfig.status === 'connected') {
        // Resubmit template to WhatsApp for approval
        const whatsappService = new WhatsAppService(whatsappConfig);
        
        try {
          if (template.whatsappTemplateId) {
            // Delete the old template first
            await whatsappService.deleteTemplate(template.whatsappTemplateId);
          }
          
          // Submit the updated template
          const submissionResult = await whatsappService.submitTemplate({
            name: updatedTemplate.name,
            category: updatedTemplate.category,
            language: updatedTemplate.language,
            components: updatedTemplate.components,
          });
          
          // Update template with new WhatsApp template ID
          if (submissionResult.id) {
            await storage.updateTemplate(templateId, {
              whatsappTemplateId: submissionResult.id,
              status: 'pending',
            });
          }
        } catch (whatsappError) {
          console.error('Error resubmitting template to WhatsApp:', whatsappError);
          
          await storage.updateTemplate(templateId, {
            status: 'error',
            statusMessage: whatsappError.message || 'Error resubmitting to WhatsApp',
          });
        }
      }
      
      res.json(updatedTemplate);
    } catch (error) {
      next(error);
    }
  });
  
  // Delete template
  router.delete('/:id', isAuthenticated, async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = (req.user as any).id;
      const templateId = parseInt(req.params.id);
      
      const template = await storage.getTemplate(templateId);
      
      if (!template) {
        return res.status(404).json({ message: 'Template not found' });
      }
      
      // Ensure the template belongs to the user
      if (template.userId !== userId) {
        return res.status(403).json({ message: 'Forbidden' });
      }
      
      // Get WhatsApp configuration
      const whatsappConfig = await storage.getWhatsAppConfig(userId);
      
      if (whatsappConfig && whatsappConfig.status === 'connected' && template.whatsappTemplateId) {
        // Delete template from WhatsApp
        const whatsappService = new WhatsAppService(whatsappConfig);
        
        try {
          await whatsappService.deleteTemplate(template.whatsappTemplateId);
        } catch (whatsappError) {
          console.error('Error deleting template from WhatsApp:', whatsappError);
          // Continue with deletion in our DB even if WhatsApp deletion fails
        }
      }
      
      // Delete template from database
      await storage.deleteTemplate(templateId);
      
      res.json({ message: 'Template deleted successfully' });
    } catch (error) {
      next(error);
    }
  });
  
  // Check template status
  router.get('/:id/status', isAuthenticated, async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = (req.user as any).id;
      const templateId = parseInt(req.params.id);
      
      const template = await storage.getTemplate(templateId);
      
      if (!template) {
        return res.status(404).json({ message: 'Template not found' });
      }
      
      // Ensure the template belongs to the user
      if (template.userId !== userId) {
        return res.status(403).json({ message: 'Forbidden' });
      }
      
      // If the template is not pending, return current status
      if (template.status !== 'pending' || !template.whatsappTemplateId) {
        return res.json({ status: template.status, message: template.statusMessage });
      }
      
      // Get WhatsApp configuration
      const whatsappConfig = await storage.getWhatsAppConfig(userId);
      
      if (!whatsappConfig || whatsappConfig.status !== 'connected') {
        return res.json({ status: 'pending', message: 'WhatsApp API not connected' });
      }
      
      // Check status from WhatsApp
      const whatsappService = new WhatsAppService(whatsappConfig);
      
      try {
        const statusResult = await whatsappService.getTemplateStatus(template.whatsappTemplateId);
        
        // Update template status in our database
        if (statusResult.status !== template.status) {
          await storage.updateTemplate(templateId, {
            status: statusResult.status,
            statusMessage: statusResult.message || null,
          });
        }
        
        res.json({ status: statusResult.status, message: statusResult.message });
      } catch (whatsappError) {
        console.error('Error checking template status from WhatsApp:', whatsappError);
        res.json({ status: 'pending', message: 'Unable to check status from WhatsApp' });
      }
    } catch (error) {
      next(error);
    }
  });
  
  app.use('/api/templates', router);
}
