  // Domain Config operations for DatabaseStorage class
  async getDomainConfig(userId: number): Promise<DomainConfig | undefined> {
    try {
      const [config] = await this.db
        .select()
        .from(domainConfigs)
        .where(eq(domainConfigs.userId, userId));
      
      return config;
    } catch (error) {
      console.error("Error fetching domain config:", error);
      return undefined;
    }
  }
  
  async createDomainConfig(config: InsertDomainConfig): Promise<DomainConfig> {
    try {
      const verificationToken = crypto.randomBytes(16).toString('hex');
      const expiresAt = new Date();
      expiresAt.setDate(expiresAt.getDate() + 30); // 30 days validity
      
      const [newConfig] = await this.db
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
  }
  
  async updateDomainConfig(userId: number, configData: Partial<InsertDomainConfig>): Promise<DomainConfig | undefined> {
    try {
      const [updatedConfig] = await this.db
        .update(domainConfigs)
        .set({
          ...configData,
          updatedAt: new Date()
        })
        .where(eq(domainConfigs.userId, userId))
        .returning();
      
      return updatedConfig;
    } catch (error) {
      console.error("Error updating domain config:", error);
      return undefined;
    }
  }
  
  async verifyDomain(userId: number, domain: string): Promise<boolean> {
    try {
      const [config] = await this.db
        .update(domainConfigs)
        .set({
          status: 'active',
          updatedAt: new Date()
        })
        .where(and(
          eq(domainConfigs.userId, userId),
          eq(domainConfigs.domain, domain)
        ))
        .returning();
      
      return !!config;
    } catch (error) {
      console.error("Error verifying domain:", error);
      return false;
    }
  }
  
  async deleteDomainConfig(userId: number): Promise<boolean> {
    try {
      const result = await this.db
        .delete(domainConfigs)
        .where(eq(domainConfigs.userId, userId));
      
      return true;
    } catch (error) {
      console.error("Error deleting domain config:", error);
      return false;
    }
  }