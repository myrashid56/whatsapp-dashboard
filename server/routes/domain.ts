import { Router } from "express";
import { storage } from "../storage";
import { insertDomainConfigSchema } from "@shared/schema";
import { z } from "zod";

const router = Router();

// Get current user's domain configuration
router.get("/", async (req, res) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const domainConfig = await storage.getDomainConfig(userId);
    
    return res.json({ domain: domainConfig });
  } catch (error) {
    console.error("Error getting domain config:", error);
    return res.status(500).json({ message: "Failed to get domain configuration" });
  }
});

// Create or update domain configuration
router.post("/", async (req, res) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    
    // Validate request body
    const schema = insertDomainConfigSchema.extend({
      domain: z.string().min(4).refine(
        value => {
          const domainRegex = /^([a-zA-Z0-9]([a-zA-Z0-9\-]{0,61}[a-zA-Z0-9])?\.)+[a-zA-Z][a-zA-Z0-9\-]{0,61}[a-zA-Z0-9]$/;
          return domainRegex.test(value);
        },
        {
          message: "Please enter a valid domain (e.g., example.com)"
        }
      )
    });
    
    const validatedData = schema.parse({
      userId,
      domain: req.body.domain,
      sslEnabled: req.body.sslEnabled ?? false,
    });
    
    // Check if domain config already exists
    const existingConfig = await storage.getDomainConfig(userId);
    
    let domainConfig;
    if (existingConfig) {
      domainConfig = await storage.updateDomainConfig(userId, validatedData);
    } else {
      domainConfig = await storage.createDomainConfig(validatedData);
    }
    
    return res.json({ domain: domainConfig });
  } catch (error) {
    console.error("Error creating domain config:", error);
    if (error instanceof z.ZodError) {
      return res.status(400).json({ message: "Invalid input", errors: error.errors });
    }
    return res.status(500).json({ message: "Failed to create domain configuration" });
  }
});

// Verify domain configuration
router.post("/verify", async (req, res) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    
    const domainConfig = await storage.getDomainConfig(userId);
    if (!domainConfig) {
      return res.status(404).json({ message: "Domain configuration not found" });
    }
    
    // Verify the domain ownership
    const verified = await storage.verifyDomain(userId, domainConfig.domain);
    
    if (!verified) {
      return res.status(400).json({ message: "Domain verification failed" });
    }
    
    // Get the updated config after verification
    const updatedConfig = await storage.getDomainConfig(userId);
    
    return res.json({ 
      message: "Domain verified successfully", 
      domain: updatedConfig 
    });
  } catch (error) {
    console.error("Error verifying domain:", error);
    return res.status(500).json({ message: "Failed to verify domain" });
  }
});

// Delete domain configuration
router.delete("/", async (req, res) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    
    const deleted = await storage.deleteDomainConfig(userId);
    
    if (!deleted) {
      return res.status(404).json({ message: "Domain configuration not found" });
    }
    
    return res.json({ message: "Domain configuration deleted successfully" });
  } catch (error) {
    console.error("Error deleting domain config:", error);
    return res.status(500).json({ message: "Failed to delete domain configuration" });
  }
});

// Export domain application for self-hosting
router.get("/export", async (req, res) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    
    const domainConfig = await storage.getDomainConfig(userId);
    if (!domainConfig) {
      return res.status(404).json({ message: "Domain configuration not found" });
    }
    
    if (domainConfig.status !== 'active') {
      return res.status(400).json({ message: "Domain must be verified before exporting application" });
    }
    
    // In a real implementation, this would generate an export package
    // For this prototype, we'll just respond with success
    
    return res.json({ 
      message: "Application export prepared successfully",
      downloadUrl: `/api/domain/download/${domainConfig.id}`
    });
  } catch (error) {
    console.error("Error exporting application:", error);
    return res.status(500).json({ message: "Failed to export application" });
  }
});

// Download the exported application
router.get("/download/:id", async (req, res) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    
    // This is a placeholder since we're not actually generating export packages
    // In a real implementation, this would stream the export package as a file download
    
    res.setHeader('Content-Type', 'application/zip');
    res.setHeader('Content-Disposition', 'attachment; filename="whatsapp-cloud-api.zip"');
    
    // Simply return a dummy response for the prototype
    res.send("This is a placeholder for the actual export package");
  } catch (error) {
    console.error("Error downloading application:", error);
    return res.status(500).json({ message: "Failed to download application" });
  }
});

export default router;