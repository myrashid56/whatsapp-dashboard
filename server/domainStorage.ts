import { domainConfigs, type DomainConfig, type InsertDomainConfig } from "@shared/schema";
import { eq, and } from "drizzle-orm";
import * as crypto from "crypto";
import { db } from "./db";

// Domain configuration storage operations
export const domainStorage = {
  async getDomainConfig(userId: number): Promise<DomainConfig | undefined> {
    try {
      const [config] = await db
        .select()
        .from(domainConfigs)
        .where(eq(domainConfigs.userId, userId));
      
      return config;
    } catch (error) {
      console.error("Error fetching domain config:", error);
      return undefined;
    }
  },
  
  async createDomainConfig(config: InsertDomainConfig): Promise<DomainConfig> {
    try {
      const verificationToken = crypto.randomBytes(16).toString('hex');
      const expiresAt = new Date();
      expiresAt.setDate(expiresAt.getDate() + 30); // 30 days validity
      
      const [newConfig] = await db
        .insert(domainConfigs)
        .values({
          ...config,
          verificationToken,
          expiresAt,
          status: config.status || 'pending',
          sslEnabled: config.sslEnabled || false
        })
        .returning();
      
      return newConfig;
    } catch (error) {
      console.error("Error creating domain config:", error);
      throw error;
    }
  },
  
  async updateDomainConfig(userId: number, configData: Partial<InsertDomainConfig>): Promise<DomainConfig | undefined> {
    try {
      const [config] = await db
        .select()
        .from(domainConfigs)
        .where(eq(domainConfigs.userId, userId));
        
      if (!config) return undefined;
      
      const [updatedConfig] = await db
        .update(domainConfigs)
        .set({
          ...configData,
          updatedAt: new Date()
        })
        .where(eq(domainConfigs.id, config.id))
        .returning();
      
      return updatedConfig;
    } catch (error) {
      console.error("Error updating domain config:", error);
      return undefined;
    }
  },
  
  async verifyDomain(userId: number, domain: string): Promise<boolean> {
    try {
      const [config] = await db
        .select()
        .from(domainConfigs)
        .where(and(
          eq(domainConfigs.userId, userId),
          eq(domainConfigs.domain, domain)
        ));
        
      if (!config) return false;
      
      const [updatedConfig] = await db
        .update(domainConfigs)
        .set({
          status: 'active',
          updatedAt: new Date()
        })
        .where(eq(domainConfigs.id, config.id))
        .returning();
      
      return !!updatedConfig;
    } catch (error) {
      console.error("Error verifying domain:", error);
      return false;
    }
  },
  
  async deleteDomainConfig(userId: number): Promise<boolean> {
    try {
      const result = await db
        .delete(domainConfigs)
        .where(eq(domainConfigs.userId, userId));
      
      return true;
    } catch (error) {
      console.error("Error deleting domain config:", error);
      return false;
    }
  }
};