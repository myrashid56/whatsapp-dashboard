import express from "express";
import { storage } from "../storage";
import { domainStorage } from "../domainStorage";
import { insertDomainConfigSchema } from "@shared/schema";
import { z } from "zod";
import * as fs from "fs";
import * as path from "path";
import * as crypto from "crypto";

// Create a validation schema for domain configuration
const domainConfigSchema = z.object({
  domain: z.string().min(3),
  sslEnabled: z.boolean().optional().default(false)
});

const router = express.Router();

// Get current domain configuration
router.get("/", async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    
    const domainConfig = await domainStorage.getDomainConfig(req.user.id);
    
    return res.json({ domain: domainConfig || null });
  } catch (error) {
    console.error("Error fetching domain config:", error);
    return res.status(500).json({ message: "Failed to fetch domain configuration" });
  }
});

// Add or update domain configuration
router.post("/", async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    
    const result = domainConfigSchema.safeParse(req.body);
    
    if (!result.success) {
      return res.status(400).json({ message: "Invalid domain configuration", errors: result.error.errors });
    }
    
    const { domain, sslEnabled } = result.data;
    
    // Check if user already has a domain config
    const existingConfig = await domainStorage.getDomainConfig(req.user.id);
    
    if (existingConfig) {
      // Update existing configuration
      const updatedConfig = await domainStorage.updateDomainConfig(req.user.id, {
        domain,
        sslEnabled,
        status: 'pending'
      });
      
      return res.json({ domain: updatedConfig });
    } else {
      // Create new configuration
      const newConfig = await domainStorage.createDomainConfig({
        userId: req.user.id,
        domain,
        sslEnabled,
        status: 'pending'
      });
      
      return res.json({ domain: newConfig });
    }
  } catch (error) {
    console.error("Error updating domain config:", error);
    return res.status(500).json({ message: "Failed to update domain configuration" });
  }
});

// Verify domain
router.post("/verify", async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    
    const domainConfig = await domainStorage.getDomainConfig(req.user.id);
    
    if (!domainConfig) {
      return res.status(404).json({ message: "No domain configuration found" });
    }
    
    // Perform domain verification (in a real implementation, this would check DNS records)
    const verified = await domainStorage.verifyDomain(req.user.id, domainConfig.domain);
    
    if (verified) {
      return res.json({ success: true, message: "Domain verified successfully" });
    } else {
      return res.status(400).json({ success: false, message: "Domain verification failed" });
    }
  } catch (error) {
    console.error("Error verifying domain:", error);
    return res.status(500).json({ message: "Failed to verify domain" });
  }
});

// Delete domain configuration
router.delete("/", async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    
    const deleted = await domainStorage.deleteDomainConfig(req.user.id);
    
    if (deleted) {
      return res.json({ success: true, message: "Domain configuration deleted" });
    } else {
      return res.status(404).json({ message: "No domain configuration found" });
    }
  } catch (error) {
    console.error("Error deleting domain config:", error);
    return res.status(500).json({ message: "Failed to delete domain configuration" });
  }
});

// Export application for self-hosting
router.get("/export", async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    
    const domainConfig = await domainStorage.getDomainConfig(req.user.id);
    
    if (!domainConfig || domainConfig.status !== 'active') {
      return res.status(400).json({ 
        message: "You need an active verified domain to export the application" 
      });
    }
    
    // Return deployment instructions
    const exportData = {
      domain: domainConfig.domain,
      instructions: {
        requirements: [
          "Node.js 18+",
          "PostgreSQL 14+",
          "OpenAI API key (if using AI features)",
          "WhatsApp Business Account"
        ],
        steps: [
          {
            title: "1. Set up your server",
            details: "Prepare a server with Node.js and PostgreSQL installed."
          },
          {
            title: "2. Configure your domain DNS",
            details: `Point your domain (${domainConfig.domain}) to your server's IP address.`
          },
          {
            title: "3. Set up environment variables",
            details: "Configure the following environment variables: DATABASE_URL, SESSION_SECRET, OPENAI_API_KEY"
          },
          {
            title: "4. Database initialization",
            details: "Create a PostgreSQL database and run the migration scripts."
          },
          {
            title: "5. Start the application",
            details: "Run 'npm start' to start the application."
          }
        ],
        sslSetup: domainConfig.sslEnabled ? [
          {
            title: "SSL Configuration",
            details: "Install Certbot and run 'certbot --nginx -d " + domainConfig.domain + "'"
          }
        ] : []
      },
      timestamp: new Date().toISOString(),
      downloadUrl: `/api/domain/download/whatsapp-cloud-${crypto.randomBytes(4).toString('hex')}.zip`
    };
    
    res.json({ 
      message: "Application export preparation complete", 
      exportData 
    });
  } catch (error) {
    console.error("Error exporting application:", error);
    res.status(500).json({ message: "Failed to export application" });
  }
});

// Download the exported application package
router.get("/download/:filename", async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    
    // In a real implementation, this would generate and provide the actual zip file
    // For this prototype, we'll provide a deployment guide document
    
    const deploymentGuide = `
# WhatsApp Cloud API SaaS - Self-Hosting Deployment Guide

## Prerequisites

- Node.js 18+
- PostgreSQL 14+
- A domain name with DNS access
- SSL certificate (recommended)
- WhatsApp Business Account
- OpenAI API key (if using AI features)

## Deployment Steps

### 1. Server Setup

1. Provision a server with at least 2GB RAM and 1 CPU core
2. Install Node.js 18+ and npm
3. Install PostgreSQL 14+
4. Configure firewall to allow ports 80, 443, and 5432 (PostgreSQL)

### 2. Application Setup

1. Extract the application files to your server
2. Run \`npm install\` to install dependencies
3. Create a \`.env\` file with the following variables:
   - DATABASE_URL=postgresql://username:password@localhost:5432/whatsapp_api
   - SESSION_SECRET=your_secure_random_string
   - OPENAI_API_KEY=your_openai_api_key (if using AI features)
   - META_APP_ID=your_meta_app_id
   - META_APP_SECRET=your_meta_app_secret
   - WHATSAPP_BUSINESS_ACCOUNT_ID=your_waba_id
   - WHATSAPP_PHONE_NUMBER_ID=your_phone_number_id
   - WHATSAPP_ACCESS_TOKEN=your_whatsapp_token

### 3. Database Setup

1. Create a PostgreSQL database:
   \`\`\`
   createdb whatsapp_api
   \`\`\`
2. Initialize the database schema:
   \`\`\`
   npm run db:push
   \`\`\`

### 4. Domain Configuration

1. Configure your domain DNS to point to your server IP
2. If using SSL (recommended):
   - Install Certbot
   - Run \`certbot --nginx -d yourdomain.com\`

### 5. Start the Application

For development:
\`\`\`
npm run dev
\`\`\`

For production (using PM2):
\`\`\`
npm install -g pm2
pm2 start npm --name "whatsapp-api" -- start
pm2 save
pm2 startup
\`\`\`

### 6. Set Up Nginx as Reverse Proxy

Create a configuration file at \`/etc/nginx/sites-available/whatsapp-api\`:

\`\`\`
server {
    listen 80;
    server_name yourdomain.com;

    location / {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
\`\`\`

Enable the configuration:
\`\`\`
ln -s /etc/nginx/sites-available/whatsapp-api /etc/nginx/sites-enabled/
nginx -t
systemctl restart nginx
\`\`\`

## Troubleshooting

- Check application logs with \`pm2 logs whatsapp-api\`
- Verify database connection with \`psql -d whatsapp_api\`
- Check Nginx configuration with \`nginx -t\`

## Updating the Application

1. Pull the latest code changes
2. Run \`npm install\` to update dependencies
3. Run \`npm run db:push\` to update database schema
4. Restart the application with \`pm2 restart whatsapp-api\`

## Backup and Restore

### Database Backup
\`\`\`
pg_dump -d whatsapp_api > backup.sql
\`\`\`

### Database Restore
\`\`\`
psql -d whatsapp_api < backup.sql
\`\`\`
`;

    // Set the appropriate headers for a text file download
    res.setHeader('Content-Type', 'text/markdown');
    res.setHeader('Content-Disposition', `attachment; filename="WhatsApp-Cloud-SaaS-Deployment-Guide.md"`);
    
    // Send the deployment guide as the response
    res.send(deploymentGuide);
  } catch (error) {
    console.error("Error generating download:", error);
    res.status(500).json({ message: "Failed to generate download" });
  }
});

export default router;