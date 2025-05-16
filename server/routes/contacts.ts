import { Router, Request, Response, NextFunction, Express } from 'express';
import { isAuthenticated } from './auth';
import { storage } from '../storage';
import { validatePhoneNumber } from '../utils/validators';

export function registerContactRoutes(app: Express) {
  const router = Router();
  
  // Get all contacts for the current user
  router.get('/', isAuthenticated, async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = (req.user as any).id;
      const contacts = await storage.getUserContacts(userId);
      
      // Add additional metadata for the client side
      const contactsWithMetadata = contacts.map(contact => {
        // Count the number of notes (could be stored in metadata)
        const notesCount = contact.metadata?.notes?.length || 0;
        
        return {
          ...contact,
          notes: notesCount
        };
      });
      
      res.json(contactsWithMetadata);
    } catch (error) {
      next(error);
    }
  });
  
  // Get contact by ID
  router.get('/:id', isAuthenticated, async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = (req.user as any).id;
      const contactId = parseInt(req.params.id);
      
      const contact = await storage.getContact(contactId);
      
      if (!contact) {
        return res.status(404).json({ message: 'Contact not found' });
      }
      
      // Check if the contact belongs to the user
      if (contact.userId !== userId) {
        return res.status(403).json({ message: 'Forbidden' });
      }
      
      res.json(contact);
    } catch (error) {
      next(error);
    }
  });
  
  // Create a new contact
  router.post('/', isAuthenticated, async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = (req.user as any).id;
      const { name, phone, labels, notes } = req.body;
      
      // Validate phone number format
      if (!validatePhoneNumber(phone)) {
        return res.status(400).json({ message: 'Invalid phone number format' });
      }
      
      // Create the contact
      const newContact = await storage.createContact({
        userId,
        name,
        phone,
        labels: labels || [],
        notes,
        status: 'active',
      });
      
      // If notes were provided, store them in metadata
      if (notes) {
        await storage.updateContact(newContact.id, {
          metadata: {
            notes: [{
              content: notes,
              timestamp: new Date(),
            }]
          }
        });
      }
      
      res.status(201).json(newContact);
    } catch (error) {
      next(error);
    }
  });
  
  // Update contact
  router.patch('/:id', isAuthenticated, async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = (req.user as any).id;
      const contactId = parseInt(req.params.id);
      const { name, phone, labels, status } = req.body;
      
      const contact = await storage.getContact(contactId);
      
      if (!contact) {
        return res.status(404).json({ message: 'Contact not found' });
      }
      
      // Check if the contact belongs to the user
      if (contact.userId !== userId) {
        return res.status(403).json({ message: 'Forbidden' });
      }
      
      // Validate phone number if provided
      if (phone && !validatePhoneNumber(phone)) {
        return res.status(400).json({ message: 'Invalid phone number format' });
      }
      
      // Update the contact
      const updatedContact = await storage.updateContact(contactId, {
        name,
        phone,
        labels,
        status,
      });
      
      res.json(updatedContact);
    } catch (error) {
      next(error);
    }
  });
  
  // Delete contact
  router.delete('/:id', isAuthenticated, async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = (req.user as any).id;
      const contactId = parseInt(req.params.id);
      
      const contact = await storage.getContact(contactId);
      
      if (!contact) {
        return res.status(404).json({ message: 'Contact not found' });
      }
      
      // Check if the contact belongs to the user
      if (contact.userId !== userId) {
        return res.status(403).json({ message: 'Forbidden' });
      }
      
      await storage.deleteContact(contactId);
      
      res.json({ message: 'Contact deleted successfully' });
    } catch (error) {
      next(error);
    }
  });
  
  // Bulk delete contacts
  router.delete('/', isAuthenticated, async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = (req.user as any).id;
      const { ids } = req.body;
      
      if (!ids || !Array.isArray(ids) || ids.length === 0) {
        return res.status(400).json({ message: 'Contact IDs are required' });
      }
      
      // Verify all contacts belong to the user
      for (const id of ids) {
        const contact = await storage.getContact(parseInt(id));
        
        if (contact && contact.userId !== userId) {
          return res.status(403).json({ message: 'Forbidden - One or more contacts do not belong to you' });
        }
      }
      
      // Delete contacts one by one
      for (const id of ids) {
        await storage.deleteContact(parseInt(id));
      }
      
      res.json({ message: `${ids.length} contacts deleted successfully` });
    } catch (error) {
      next(error);
    }
  });
  
  // Add a note to a contact
  router.post('/:id/notes', isAuthenticated, async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = (req.user as any).id;
      const contactId = parseInt(req.params.id);
      const { content } = req.body;
      
      const contact = await storage.getContact(contactId);
      
      if (!contact) {
        return res.status(404).json({ message: 'Contact not found' });
      }
      
      // Check if the contact belongs to the user
      if (contact.userId !== userId) {
        return res.status(403).json({ message: 'Forbidden' });
      }
      
      // Get existing notes from metadata
      const existingNotes = contact.metadata?.notes || [];
      
      // Add new note
      const updatedNotes = [
        ...existingNotes,
        {
          id: Date.now(), // Simple unique ID
          content,
          timestamp: new Date(),
        }
      ];
      
      // Update contact metadata
      await storage.updateContact(contactId, {
        metadata: {
          ...contact.metadata,
          notes: updatedNotes
        }
      });
      
      res.status(201).json({ 
        message: 'Note added successfully',
        note: updatedNotes[updatedNotes.length - 1]
      });
    } catch (error) {
      next(error);
    }
  });
  
  // Get contact notes
  router.get('/:id/notes', isAuthenticated, async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = (req.user as any).id;
      const contactId = parseInt(req.params.id);
      
      const contact = await storage.getContact(contactId);
      
      if (!contact) {
        return res.status(404).json({ message: 'Contact not found' });
      }
      
      // Check if the contact belongs to the user
      if (contact.userId !== userId) {
        return res.status(403).json({ message: 'Forbidden' });
      }
      
      // Get notes from metadata, or return empty array if none exist
      const notes = contact.metadata?.notes || [];
      
      res.json(notes);
    } catch (error) {
      next(error);
    }
  });
  
  // Validate a phone number
  router.post('/validate', isAuthenticated, async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = (req.user as any).id;
      const { phone } = req.body;
      
      // Get user subscription to check if they have access to phone validation feature
      const subscription = await storage.getUserSubscription(userId);
      
      if (!subscription) {
        return res.status(400).json({ message: 'User subscription not found' });
      }
      
      if (subscription.plan === 'free') {
        return res.status(403).json({ 
          message: 'Phone number validation is only available in Pro and Business plans' 
        });
      }
      
      // Simple validation using regex
      const isValid = validatePhoneNumber(phone);
      
      res.json({ 
        isValid,
        message: isValid 
          ? 'Phone number format is valid'
          : 'Phone number format is invalid'
      });
    } catch (error) {
      next(error);
    }
  });
  
  // Get all labels
  router.get('/labels', isAuthenticated, async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = (req.user as any).id;
      const labels = await storage.getUserLabels(userId);
      
      // Add count of contacts with each label
      const labelsWithCount = await Promise.all(
        labels.map(async (label) => {
          const contacts = await storage.getContactsByLabel(userId, label.id);
          return {
            ...label,
            count: contacts.length
          };
        })
      );
      
      res.json(labelsWithCount);
    } catch (error) {
      next(error);
    }
  });
  
  // Create a new label
  router.post('/labels', isAuthenticated, async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = (req.user as any).id;
      const { name, color } = req.body;
      
      const newLabel = await storage.createLabel({
        userId,
        name,
        color: color || 'bg-gray-200 text-gray-800',
      });
      
      res.status(201).json(newLabel);
    } catch (error) {
      next(error);
    }
  });
  
  // Update a label
  router.patch('/labels/:id', isAuthenticated, async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = (req.user as any).id;
      const labelId = parseInt(req.params.id);
      const { name, color } = req.body;
      
      const label = await storage.getLabel(labelId);
      
      if (!label) {
        return res.status(404).json({ message: 'Label not found' });
      }
      
      // Check if the label belongs to the user
      if (label.userId !== userId) {
        return res.status(403).json({ message: 'Forbidden' });
      }
      
      const updatedLabel = await storage.updateLabel(labelId, {
        name,
        color,
      });
      
      res.json(updatedLabel);
    } catch (error) {
      next(error);
    }
  });
  
  // Delete a label
  router.delete('/labels/:id', isAuthenticated, async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = (req.user as any).id;
      const labelId = parseInt(req.params.id);
      
      const label = await storage.getLabel(labelId);
      
      if (!label) {
        return res.status(404).json({ message: 'Label not found' });
      }
      
      // Check if the label belongs to the user
      if (label.userId !== userId) {
        return res.status(403).json({ message: 'Forbidden' });
      }
      
      // Remove this label from all contacts
      const contacts = await storage.getUserContacts(userId);
      
      for (const contact of contacts) {
        if (contact.labels.includes(labelId)) {
          const updatedLabels = contact.labels.filter(id => id !== labelId);
          await storage.updateContact(contact.id, { labels: updatedLabels });
        }
      }
      
      // Delete the label
      await storage.deleteLabel(labelId);
      
      res.json({ message: 'Label deleted successfully' });
    } catch (error) {
      next(error);
    }
  });
  
  // Import contacts (mock implementation)
  router.post('/import', isAuthenticated, async (req: Request, res: Response, next: NextFunction) => {
    try {
      // This is a stub endpoint that would normally handle CSV/Excel import
      res.status(501).json({ message: 'Contact import not implemented yet' });
    } catch (error) {
      next(error);
    }
  });
  
  // Export contacts
  router.get('/export', isAuthenticated, async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = (req.user as any).id;
      
      // Get user subscription to check if they have access to export feature
      const subscription = await storage.getUserSubscription(userId);
      
      if (!subscription) {
        return res.status(400).json({ message: 'User subscription not found' });
      }
      
      if (subscription.plan === 'free') {
        return res.status(403).json({ 
          message: 'Contact export is only available in Pro and Business plans' 
        });
      }
      
      const contacts = await storage.getUserContacts(userId);
      
      // Convert contacts to CSV format
      let csv = 'Name,Phone,Labels,Status\n';
      
      for (const contact of contacts) {
        // Get label names
        const userLabels = await storage.getUserLabels(userId);
        const labelMap = new Map(userLabels.map(label => [label.id, label.name]));
        
        const labelNames = contact.labels
          .map(labelId => labelMap.get(labelId) || '')
          .filter(name => name)
          .join('; ');
        
        csv += `"${contact.name}","${contact.phone}","${labelNames}","${contact.status}"\n`;
      }
      
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename=contacts.csv');
      res.send(csv);
    } catch (error) {
      next(error);
    }
  });
  
  app.use('/api/contacts', router);
}
