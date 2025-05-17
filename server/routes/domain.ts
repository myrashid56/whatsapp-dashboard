import express from "express";
import { storage } from "../storage";
import { insertDomainConfigSchema } from "@shared/schema";
import { z } from "zod";

// Create a validation schema for domain configuration
const domainConfigSchema = z.object({
  domain: z.string().min(3),
  sslEnabled: z.boolean().optional().default(false)
});

const router = express.Router();

// Type declaration for Express Request with user
declare global {
  namespace Express {
    interface User {
      id: number;
    }
  }
}

// Get current domain configuration
router.get("/", async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    
    const domain = await storage.getDomainConfig(req.user.id);
    res.json({ domain });
  } catch (error) {
    console.error("Error fetching domain config:", error);
    res.status(500).json({ message: "Failed to fetch domain configuration" });
  }
});

// Create or update domain configuration
router.post("/", async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    
    const validationResult = domainConfigSchema.safeParse(req.body);
    
    if (!validationResult.success) {
      return res.status(400).json({ 
        message: "Invalid domain configuration", 
        errors: validationResult.error.format() 
      });
    }
    
    // Check if a domain config already exists
    const existingConfig = await storage.getDomainConfig(req.user.id);
    
    let domainConfig;
    if (existingConfig) {
      // Update existing config
      domainConfig = await storage.updateDomainConfig(req.user.id, {
        ...req.body,
        status: "pending",
        verificationToken: generateVerificationToken(),
        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000) // 24 hours from now
      });
    } else {
      // Create new config
      domainConfig = await storage.createDomainConfig({
        userId: req.user.id,
        domain: req.body.domain,
        status: "pending",
        sslEnabled: req.body.sslEnabled || false,
        verificationToken: generateVerificationToken(),
        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000) // 24 hours from now
      });
    }
    
    res.status(201).json({ domainConfig });
  } catch (error) {
    console.error("Error creating/updating domain config:", error);
    res.status(500).json({ message: "Failed to update domain configuration" });
  }
});

// Verify domain
router.post("/verify", async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    
    const domainConfig = await storage.getDomainConfig(req.user.id);
    
    if (!domainConfig) {
      return res.status(404).json({ message: "Domain configuration not found" });
    }
    
    // In a real implementation, this would check DNS records
    // For demo purposes, we'll simulate a successful verification
    const verified = await storage.verifyDomain(req.user.id, domainConfig.domain);
    
    if (verified) {
      res.json({ 
        message: "Domain verified successfully",
        domainConfig: await storage.getDomainConfig(req.user.id)
      });
    } else {
      res.status(400).json({ message: "Domain verification failed" });
    }
  } catch (error) {
    console.error("Error verifying domain:", error);
    res.status(500).json({ message: "Failed to verify domain" });
  }
});

// Delete domain configuration
router.delete("/", async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    
    const deleted = await storage.deleteDomainConfig(req.user.id);
    
    if (deleted) {
      res.json({ message: "Domain configuration deleted successfully" });
    } else {
      res.status(404).json({ message: "Domain configuration not found" });
    }
  } catch (error) {
    console.error("Error deleting domain config:", error);
    res.status(500).json({ message: "Failed to delete domain configuration" });
  }
});

// Export application for self-hosting
router.get("/export", async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    
    const domainConfig = await storage.getDomainConfig(req.user.id);
    
    if (!domainConfig || domainConfig.status !== "active") {
      return res.status(400).json({ 
        message: "You need an active domain configuration to export your application" 
      });
    }
    
    // In a real implementation, this would package up the application
    // For now, we'll send back a simple JSON with configuration details
    const exportData = {
      domain: domainConfig.domain,
      sslEnabled: domainConfig.sslEnabled,
      exportedAt: new Date().toISOString(),
      userId: req.user.id
    };
    
    res.json({ 
      message: "Application exported successfully", 
      exportData 
    });
  } catch (error) {
    console.error("Error exporting application:", error);
    res.status(500).json({ message: "Failed to export application" });
  }
});

// Helper function to generate a verification token
function generateVerificationToken() {
  return Math.random().toString(36).substring(2, 15) + 
         Math.random().toString(36).substring(2, 15);
}

export default router;