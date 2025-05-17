import { users, subscriptions, templates, contacts, messages, broadcasts, notifications, labels, whatsappConfigs, aiConfigs, domainConfigs, InsertUser, InsertSubscription, InsertTemplate, InsertContact, InsertMessage, InsertBroadcast, InsertNotification, InsertLabel, InsertWhatsappConfig, InsertAiConfig, InsertDomainConfig, User, Subscription, Template, Contact, Message, Broadcast, Notification, Label, WhatsappConfig, AiConfig, DomainConfig } from "@shared/schema";
import { eq, and, desc, asc, like, or, inArray } from "drizzle-orm";
import { Pool } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-serverless";
import * as schema from "@shared/schema";
import * as bcrypt from "bcryptjs";
import * as crypto from "crypto";

// Interface for storage operations
export interface IStorage {
  // User operations
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  getUsers(): Promise<User[]>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: number, userData: Partial<InsertUser>): Promise<User | undefined>;
  deleteUser(id: number): Promise<boolean>;
  validatePassword(userId: number, password: string): Promise<boolean>;
  updatePassword(userId: number, newPassword: string): Promise<void>;
  saveResetToken(userId: number, token: string): Promise<void>;
  clearResetToken(userId: number): Promise<void>;
  validateResetToken(token: string): Promise<User | undefined>;
  
  // Subscription operations
  getUserSubscription(userId: number): Promise<Subscription | undefined>;
  createSubscription(subscription: InsertSubscription): Promise<Subscription>;
  updateSubscription(id: number, subscriptionData: Partial<InsertSubscription>): Promise<Subscription | undefined>;
  cancelSubscription(id: number): Promise<boolean>;
  
  // WhatsApp Config operations
  getWhatsAppConfig(userId: number): Promise<WhatsappConfig | undefined>;
  createWhatsAppConfig(config: InsertWhatsappConfig): Promise<WhatsappConfig>;
  updateWhatsAppConfig(userId: number, configData: Partial<InsertWhatsappConfig>): Promise<WhatsappConfig | undefined>;
  
  // AI Config operations
  getAiConfig(userId: number): Promise<AiConfig | undefined>;
  createAiConfig(config: InsertAiConfig): Promise<AiConfig>;
  updateAiConfig(userId: number, configData: Partial<InsertAiConfig>): Promise<AiConfig | undefined>;
  
  // Domain Config operations
  getDomainConfig(userId: number): Promise<DomainConfig | undefined>;
  createDomainConfig(config: InsertDomainConfig): Promise<DomainConfig>;
  updateDomainConfig(userId: number, configData: Partial<InsertDomainConfig>): Promise<DomainConfig | undefined>;
  verifyDomain(userId: number, domain: string): Promise<boolean>;
  deleteDomainConfig(userId: number): Promise<boolean>;
  
  // Template operations
  getTemplate(id: number): Promise<Template | undefined>;
  getUserTemplates(userId: number): Promise<Template[]>;
  createTemplate(template: InsertTemplate): Promise<Template>;
  updateTemplate(id: number, templateData: Partial<Template>): Promise<Template>;
  deleteTemplate(id: number): Promise<boolean>;
  
  // Contact operations
  getContact(id: number): Promise<Contact | undefined>;
  getUserContacts(userId: number): Promise<Contact[]>;
  createContact(contact: InsertContact): Promise<Contact>;
  updateContact(id: number, contactData: Partial<InsertContact>): Promise<Contact | undefined>;
  deleteContact(id: number): Promise<boolean>;
  getContactsByLabel(userId: number, labelId: number): Promise<Contact[]>;
  
  // Label operations
  getLabel(id: number): Promise<Label | undefined>;
  getUserLabels(userId: number): Promise<Label[]>;
  createLabel(label: InsertLabel): Promise<Label>;
  updateLabel(id: number, labelData: Partial<InsertLabel>): Promise<Label | undefined>;
  deleteLabel(id: number): Promise<boolean>;
  
  // Message operations
  getMessage(id: number): Promise<Message | undefined>;
  getUserMessages(userId: number, limit?: number): Promise<Message[]>;
  getContactMessages(userId: number, contactId: number): Promise<Message[]>;
  createMessage(message: InsertMessage): Promise<Message>;
  updateMessageStatus(id: number, status: string, whatsappMessageId?: string): Promise<Message | undefined>;
  
  // Broadcast operations
  getBroadcast(id: number): Promise<Broadcast | undefined>;
  getUserBroadcasts(userId: number): Promise<Broadcast[]>;
  createBroadcast(broadcast: InsertBroadcast): Promise<Broadcast>;
  updateBroadcast(id: number, broadcastData: Partial<Broadcast>): Promise<Broadcast | undefined>;
  deleteBroadcast(id: number): Promise<boolean>;
  
  // Notification operations
  getNotification(id: number): Promise<Notification | undefined>;
  getUserNotifications(userId: number): Promise<Notification[]>;
  createNotification(notification: InsertNotification): Promise<Notification>;
  markNotificationAsRead(id: number): Promise<void>;
  markAllNotificationsAsRead(userId: number): Promise<void>;
  deleteNotification(id: number): Promise<boolean>;
}

// Implementation for database storage
export class DatabaseStorage implements IStorage {
  private db: any;
  
  constructor(databaseUrl?: string) {
    if (databaseUrl) {
      const pool = new Pool({ connectionString: databaseUrl });
      this.db = drizzle(pool, { schema });
    } else if (process.env.DATABASE_URL) {
      const pool = new Pool({ connectionString: process.env.DATABASE_URL });
      this.db = drizzle(pool, { schema });
    } else {
      throw new Error("DATABASE_URL is required for DatabaseStorage");
    }
  }
  
  // User operations
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await this.db.select().from(users).where(eq(users.id, id));
    return user;
  }
  
  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await this.db.select().from(users).where(eq(users.email, username));
    return user;
  }
  
  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await this.db.select().from(users).where(eq(users.email, email));
    return user;
  }
  
  async getUsers(): Promise<User[]> {
    return await this.db.select().from(users);
  }
  
  async createUser(user: InsertUser): Promise<User> {
    // Hash password before storing
    const hashedPassword = await bcrypt.hash(user.password, 10);
    const userData = { ...user, password: hashedPassword };
    
    const [newUser] = await this.db.insert(users).values(userData).returning();
    return newUser;
  }
  
  async updateUser(id: number, userData: Partial<InsertUser>): Promise<User | undefined> {
    // If password is included, hash it
    if (userData.password) {
      userData.password = await bcrypt.hash(userData.password, 10);
    }
    
    const [updatedUser] = await this.db
      .update(users)
      .set({ ...userData, updatedAt: new Date() })
      .where(eq(users.id, id))
      .returning();
      
    return updatedUser;
  }
  
  async deleteUser(id: number): Promise<boolean> {
    const result = await this.db.delete(users).where(eq(users.id, id)).returning({ id: users.id });
    return result.length > 0;
  }
  
  async validatePassword(userId: number, password: string): Promise<boolean> {
    const [user] = await this.db.select({ password: users.password }).from(users).where(eq(users.id, userId));
    
    if (!user) return false;
    
    return bcrypt.compare(password, user.password);
  }
  
  async updatePassword(userId: number, newPassword: string): Promise<void> {
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    
    await this.db
      .update(users)
      .set({ password: hashedPassword, updatedAt: new Date() })
      .where(eq(users.id, userId));
  }
  
  async saveResetToken(userId: number, token: string): Promise<void> {
    const expiresAt = new Date();
    expiresAt.setHours(expiresAt.getHours() + 1); // Token expires in 1 hour
    
    await this.db
      .update(users)
      .set({ 
        resetToken: token, 
        resetTokenExpiresAt: expiresAt,
        updatedAt: new Date()
      })
      .where(eq(users.id, userId));
  }
  
  async clearResetToken(userId: number): Promise<void> {
    await this.db
      .update(users)
      .set({ 
        resetToken: null, 
        resetTokenExpiresAt: null,
        updatedAt: new Date()
      })
      .where(eq(users.id, userId));
  }
  
  async validateResetToken(token: string): Promise<User | undefined> {
    const [user] = await this.db
      .select()
      .from(users)
      .where(
        and(
          eq(users.resetToken, token),
          // Ensure token hasn't expired
          users.resetTokenExpiresAt > new Date()
        )
      );
      
    return user;
  }
  
  // Subscription operations
  async getUserSubscription(userId: number): Promise<Subscription | undefined> {
    const [subscription] = await this.db
      .select()
      .from(subscriptions)
      .where(
        and(
          eq(subscriptions.userId, userId),
          eq(subscriptions.status, 'active')
        )
      );
      
    return subscription;
  }
  
  async createSubscription(subscription: InsertSubscription): Promise<Subscription> {
    const [newSubscription] = await this.db
      .insert(subscriptions)
      .values(subscription)
      .returning();
      
    return newSubscription;
  }
  
  async updateSubscription(id: number, subscriptionData: Partial<InsertSubscription>): Promise<Subscription | undefined> {
    const [updatedSubscription] = await this.db
      .update(subscriptions)
      .set({ ...subscriptionData, updatedAt: new Date() })
      .where(eq(subscriptions.id, id))
      .returning();
      
    return updatedSubscription;
  }
  
  async cancelSubscription(id: number): Promise<boolean> {
    const [updatedSubscription] = await this.db
      .update(subscriptions)
      .set({ status: 'canceled', updatedAt: new Date() })
      .where(eq(subscriptions.id, id))
      .returning();
      
    return !!updatedSubscription;
  }
  
  // WhatsApp Config operations
  async getWhatsAppConfig(userId: number): Promise<WhatsappConfig | undefined> {
    const [config] = await this.db
      .select()
      .from(whatsappConfigs)
      .where(eq(whatsappConfigs.userId, userId));
      
    return config;
  }
  
  async createWhatsAppConfig(config: InsertWhatsappConfig): Promise<WhatsappConfig> {
    const [newConfig] = await this.db
      .insert(whatsappConfigs)
      .values(config)
      .returning();
      
    return newConfig;
  }
  
  async updateWhatsAppConfig(userId: number, configData: Partial<InsertWhatsappConfig>): Promise<WhatsappConfig | undefined> {
    // Find the config first
    const [config] = await this.db
      .select()
      .from(whatsappConfigs)
      .where(eq(whatsappConfigs.userId, userId));
      
    if (!config) return undefined;
    
    const [updatedConfig] = await this.db
      .update(whatsappConfigs)
      .set({ ...configData, updatedAt: new Date() })
      .where(eq(whatsappConfigs.id, config.id))
      .returning();
      
    return updatedConfig;
  }
  
  // AI Config operations
  async getAiConfig(userId: number): Promise<AiConfig | undefined> {
    const [config] = await this.db
      .select()
      .from(aiConfigs)
      .where(eq(aiConfigs.userId, userId));
      
    return config;
  }
  
  async createAiConfig(config: InsertAiConfig): Promise<AiConfig> {
    const [newConfig] = await this.db
      .insert(aiConfigs)
      .values(config)
      .returning();
      
    return newConfig;
  }
  
  async updateAiConfig(userId: number, configData: Partial<InsertAiConfig>): Promise<AiConfig | undefined> {
    // Find the config first
    const [config] = await this.db
      .select()
      .from(aiConfigs)
      .where(eq(aiConfigs.userId, userId));
      
    if (!config) return undefined;
    
    const [updatedConfig] = await this.db
      .update(aiConfigs)
      .set({ ...configData, updatedAt: new Date() })
      .where(eq(aiConfigs.id, config.id))
      .returning();
      
    return updatedConfig;
  }
  
  // Template operations
  async getTemplate(id: number): Promise<Template | undefined> {
    const [template] = await this.db
      .select()
      .from(templates)
      .where(eq(templates.id, id));
      
    return template;
  }
  
  async getUserTemplates(userId: number): Promise<Template[]> {
    return await this.db
      .select()
      .from(templates)
      .where(eq(templates.userId, userId))
      .orderBy(desc(templates.createdAt));
  }
  
  async createTemplate(template: InsertTemplate): Promise<Template> {
    const [newTemplate] = await this.db
      .insert(templates)
      .values(template)
      .returning();
      
    return newTemplate;
  }
  
  async updateTemplate(id: number, templateData: Partial<Template>): Promise<Template> {
    const [updatedTemplate] = await this.db
      .update(templates)
      .set({ ...templateData, updatedAt: new Date() })
      .where(eq(templates.id, id))
      .returning();
      
    return updatedTemplate;
  }
  
  async deleteTemplate(id: number): Promise<boolean> {
    const result = await this.db
      .delete(templates)
      .where(eq(templates.id, id))
      .returning({ id: templates.id });
      
    return result.length > 0;
  }
  
  // Contact operations
  async getContact(id: number): Promise<Contact | undefined> {
    const [contact] = await this.db
      .select()
      .from(contacts)
      .where(eq(contacts.id, id));
      
    return contact;
  }
  
  async getUserContacts(userId: number): Promise<Contact[]> {
    return await this.db
      .select()
      .from(contacts)
      .where(eq(contacts.userId, userId))
      .orderBy(asc(contacts.name));
  }
  
  async createContact(contact: InsertContact): Promise<Contact> {
    const [newContact] = await this.db
      .insert(contacts)
      .values(contact)
      .returning();
      
    return newContact;
  }
  
  async updateContact(id: number, contactData: Partial<InsertContact>): Promise<Contact | undefined> {
    const [updatedContact] = await this.db
      .update(contacts)
      .set({ ...contactData, updatedAt: new Date() })
      .where(eq(contacts.id, id))
      .returning();
      
    return updatedContact;
  }
  
  async deleteContact(id: number): Promise<boolean> {
    const result = await this.db
      .delete(contacts)
      .where(eq(contacts.id, id))
      .returning({ id: contacts.id });
      
    return result.length > 0;
  }
  
  async getContactsByLabel(userId: number, labelId: number): Promise<Contact[]> {
    // This assumes labels are stored as JSON arrays in the contacts table
    // We need to use SQL raw queries for this operation
    const result = await this.db.execute(
      `SELECT * FROM contacts 
       WHERE user_id = $1 
       AND $2::int = ANY(labels)
       ORDER BY name ASC`,
      [userId, labelId]
    );
    
    return result.rows;
  }
  
  // Label operations
  async getLabel(id: number): Promise<Label | undefined> {
    const [label] = await this.db
      .select()
      .from(labels)
      .where(eq(labels.id, id));
      
    return label;
  }
  
  async getUserLabels(userId: number): Promise<Label[]> {
    return await this.db
      .select()
      .from(labels)
      .where(eq(labels.userId, userId))
      .orderBy(asc(labels.name));
  }
  
  async createLabel(label: InsertLabel): Promise<Label> {
    const [newLabel] = await this.db
      .insert(labels)
      .values(label)
      .returning();
      
    return newLabel;
  }
  
  async updateLabel(id: number, labelData: Partial<InsertLabel>): Promise<Label | undefined> {
    const [updatedLabel] = await this.db
      .update(labels)
      .set({ ...labelData, updatedAt: new Date() })
      .where(eq(labels.id, id))
      .returning();
      
    return updatedLabel;
  }
  
  async deleteLabel(id: number): Promise<boolean> {
    const result = await this.db
      .delete(labels)
      .where(eq(labels.id, id))
      .returning({ id: labels.id });
      
    return result.length > 0;
  }
  
  // Message operations
  async getMessage(id: number): Promise<Message | undefined> {
    const [message] = await this.db
      .select()
      .from(messages)
      .where(eq(messages.id, id));
      
    return message;
  }
  
  async getUserMessages(userId: number, limit: number = 100): Promise<Message[]> {
    return await this.db
      .select()
      .from(messages)
      .where(eq(messages.userId, userId))
      .orderBy(desc(messages.timestamp))
      .limit(limit);
  }
  
  async getContactMessages(userId: number, contactId: number): Promise<Message[]> {
    return await this.db
      .select()
      .from(messages)
      .where(
        and(
          eq(messages.userId, userId),
          eq(messages.contactId, contactId)
        )
      )
      .orderBy(asc(messages.timestamp));
  }
  
  async createMessage(message: InsertMessage): Promise<Message> {
    const [newMessage] = await this.db
      .insert(messages)
      .values(message)
      .returning();
      
    // Also update the lastContact date for the contact
    await this.db
      .update(contacts)
      .set({ 
        lastContact: new Date(),
        updatedAt: new Date()
      })
      .where(eq(contacts.id, message.contactId));
      
    return newMessage;
  }
  
  async updateMessageStatus(id: number, status: string, whatsappMessageId?: string): Promise<Message | undefined> {
    const data: any = { status, updatedAt: new Date() };
    
    if (whatsappMessageId) {
      data.whatsappMessageId = whatsappMessageId;
    }
    
    const [updatedMessage] = await this.db
      .update(messages)
      .set(data)
      .where(eq(messages.id, id))
      .returning();
      
    return updatedMessage;
  }
  
  // Broadcast operations
  async getBroadcast(id: number): Promise<Broadcast | undefined> {
    const [broadcast] = await this.db
      .select()
      .from(broadcasts)
      .where(eq(broadcasts.id, id));
      
    return broadcast;
  }
  
  async getUserBroadcasts(userId: number): Promise<Broadcast[]> {
    return await this.db
      .select()
      .from(broadcasts)
      .where(eq(broadcasts.userId, userId))
      .orderBy(desc(broadcasts.createdAt));
  }
  
  async createBroadcast(broadcast: InsertBroadcast): Promise<Broadcast> {
    const [newBroadcast] = await this.db
      .insert(broadcasts)
      .values(broadcast)
      .returning();
      
    return newBroadcast;
  }
  
  async updateBroadcast(id: number, broadcastData: Partial<Broadcast>): Promise<Broadcast | undefined> {
    const [updatedBroadcast] = await this.db
      .update(broadcasts)
      .set({ ...broadcastData, updatedAt: new Date() })
      .where(eq(broadcasts.id, id))
      .returning();
      
    return updatedBroadcast;
  }
  
  async deleteBroadcast(id: number): Promise<boolean> {
    const result = await this.db
      .delete(broadcasts)
      .where(eq(broadcasts.id, id))
      .returning({ id: broadcasts.id });
      
    return result.length > 0;
  }
  
  // Notification operations
  async getNotification(id: number): Promise<Notification | undefined> {
    const [notification] = await this.db
      .select()
      .from(notifications)
      .where(eq(notifications.id, id));
      
    return notification;
  }
  
  async getUserNotifications(userId: number): Promise<Notification[]> {
    return await this.db
      .select()
      .from(notifications)
      .where(eq(notifications.userId, userId))
      .orderBy(desc(notifications.createdAt));
  }
  
  async createNotification(notification: InsertNotification): Promise<Notification> {
    const [newNotification] = await this.db
      .insert(notifications)
      .values(notification)
      .returning();
      
    return newNotification;
  }
  
  async markNotificationAsRead(id: number): Promise<void> {
    await this.db
      .update(notifications)
      .set({ read: true })
      .where(eq(notifications.id, id));
  }
  
  async markAllNotificationsAsRead(userId: number): Promise<void> {
    await this.db
      .update(notifications)
      .set({ read: true })
      .where(
        and(
          eq(notifications.userId, userId),
          eq(notifications.read, false)
        )
      );
  }
  
  async deleteNotification(id: number): Promise<boolean> {
    const result = await this.db
      .delete(notifications)
      .where(eq(notifications.id, id))
      .returning({ id: notifications.id });
      
    return result.length > 0;
  }
}

// Memory storage for development and testing
export class MemStorage implements IStorage {
  private users: Map<number, User>;
  private subscriptions: Map<number, Subscription>;
  private whatsappConfigs: Map<number, WhatsappConfig>;
  private aiConfigs: Map<number, AiConfig>;
  private domainConfigs: Map<number, DomainConfig>;
  private templates: Map<number, Template>;
  private contacts: Map<number, Contact>;
  private labels: Map<number, Label>;
  private messages: Map<number, Message>;
  private broadcasts: Map<number, Broadcast>;
  private notifications: Map<number, Notification>;
  
  private lastUserId: number = 0;
  private lastSubscriptionId: number = 0;
  private lastWhatsappConfigId: number = 0;
  private lastAiConfigId: number = 0;
  private lastDomainConfigId: number = 0;
  private lastTemplateId: number = 0;
  private lastContactId: number = 0;
  private lastLabelId: number = 0;
  private lastMessageId: number = 0;
  private lastBroadcastId: number = 0;
  private lastNotificationId: number = 0;
  
  constructor() {
    this.users = new Map();
    this.subscriptions = new Map();
    this.whatsappConfigs = new Map();
    this.aiConfigs = new Map();
    this.domainConfigs = new Map();
    this.templates = new Map();
    this.contacts = new Map();
    this.labels = new Map();
    this.messages = new Map();
    this.broadcasts = new Map();
    this.notifications = new Map();
    
    // Create admin user for testing
    this.createUser({
      name: "Admin User",
      email: "admin@example.com",
      password: bcrypt.hashSync("password", 10),
      role: "admin"
    });
    
    // Create a regular user for testing
    const user = this.createUser({
      name: "Test User",
      email: "user@example.com",
      password: bcrypt.hashSync("password", 10),
      role: "client"
    });
    
    // Add a subscription for the test user
    this.createSubscription({
      userId: user.id,
      plan: "free",
      status: "active",
      renewalDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      features: {
        templates: { limit: 5, used: 0 },
        messages: { limit: 500, used: 0 },
        workflows: { limit: 1, used: 0 },
        webhooks: { limit: 1, used: 0 },
      }
    });
    
    // Create sample labels, contacts, and messages for testing
    const labelIds = [
      this.createLabel({
        userId: user.id,
        name: "Customer",
        color: "bg-blue-100 text-blue-800"
      }).id,
      this.createLabel({
        userId: user.id,
        name: "Prospect",
        color: "bg-green-100 text-green-800"
      }).id,
      this.createLabel({
        userId: user.id,
        name: "Support",
        color: "bg-red-100 text-red-800"
      }).id
    ];
    
    const contact1 = this.createContact({
      userId: user.id,
      name: "Sarah Miller",
      phone: "+1 (555) 123-4567",
      labels: [labelIds[0]],
      status: "active",
    });
    
    const contact2 = this.createContact({
      userId: user.id,
      name: "James Rodriguez",
      phone: "+44 20 7946 0958",
      labels: [labelIds[1]],
      status: "active",
    });
    
    // Add sample messages
    this.createMessage({
      userId: user.id,
      contactId: contact1.id,
      direction: "inbound",
      status: "read",
      contentType: "text",
      content: "Thank you for your response! I'll check out the options you sent.",
      timestamp: new Date(),
    });
    
    this.createMessage({
      userId: user.id,
      contactId: contact2.id,
      direction: "inbound",
      status: "delivered",
      contentType: "text",
      content: "Is the black model still available in size M?",
      timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000),
    });
    
    // Create sample notifications
    this.createNotification({
      userId: user.id,
      type: "message",
      title: "New message from Sarah Miller",
      content: "Thank you for your response! I'll check out..."
    });
    
    this.createNotification({
      userId: user.id,
      type: "alert",
      title: "Template approval required",
      content: "Your new template \"Customer Survey\" is pending review"
    });
  }
  
  // User operations
  async getUser(id: number): Promise<User | undefined> {
    return this.users.get(id);
  }
  
  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.email === username
    );
  }
  
  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.email === email
    );
  }
  
  async getUsers(): Promise<User[]> {
    return Array.from(this.users.values());
  }
  
  async createUser(user: InsertUser): Promise<User> {
    const id = ++this.lastUserId;
    const now = new Date();
    
    const newUser: User = {
      id,
      ...user,
      createdAt: now,
      updatedAt: now,
    };
    
    this.users.set(id, newUser);
    return newUser;
  }
  
  async updateUser(id: number, userData: Partial<InsertUser>): Promise<User | undefined> {
    const user = this.users.get(id);
    
    if (!user) return undefined;
    
    const updatedUser: User = {
      ...user,
      ...userData,
      updatedAt: new Date(),
    };
    
    this.users.set(id, updatedUser);
    return updatedUser;
  }
  
  async deleteUser(id: number): Promise<boolean> {
    return this.users.delete(id);
  }
  
  async validatePassword(userId: number, password: string): Promise<boolean> {
    const user = this.users.get(userId);
    
    if (!user) return false;
    
    return bcrypt.compare(password, user.password);
  }
  
  async updatePassword(userId: number, newPassword: string): Promise<void> {
    const user = this.users.get(userId);
    
    if (!user) return;
    
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    
    this.users.set(userId, {
      ...user,
      password: hashedPassword,
      updatedAt: new Date(),
    });
  }
  
  async saveResetToken(userId: number, token: string): Promise<void> {
    const user = this.users.get(userId);
    
    if (!user) return;
    
    const expiresAt = new Date();
    expiresAt.setHours(expiresAt.getHours() + 1); // Token expires in 1 hour
    
    this.users.set(userId, {
      ...user,
      resetToken: token,
      resetTokenExpiresAt: expiresAt,
      updatedAt: new Date(),
    });
  }
  
  async clearResetToken(userId: number): Promise<void> {
    const user = this.users.get(userId);
    
    if (!user) return;
    
    const updatedUser = { ...user };
    delete updatedUser.resetToken;
    delete updatedUser.resetTokenExpiresAt;
    updatedUser.updatedAt = new Date();
    
    this.users.set(userId, updatedUser);
  }
  
  async validateResetToken(token: string): Promise<User | undefined> {
    const now = new Date();
    
    return Array.from(this.users.values()).find(
      (user) => user.resetToken === token && user.resetTokenExpiresAt && user.resetTokenExpiresAt > now
    );
  }
  
  // Subscription operations
  async getUserSubscription(userId: number): Promise<Subscription | undefined> {
    return Array.from(this.subscriptions.values()).find(
      (sub) => sub.userId === userId && sub.status === 'active'
    );
  }
  
  async createSubscription(subscription: InsertSubscription): Promise<Subscription> {
    const id = ++this.lastSubscriptionId;
    const now = new Date();
    
    const newSubscription: Subscription = {
      id,
      ...subscription,
      createdAt: now,
      updatedAt: now,
    };
    
    this.subscriptions.set(id, newSubscription);
    return newSubscription;
  }
  
  async updateSubscription(id: number, subscriptionData: Partial<InsertSubscription>): Promise<Subscription | undefined> {
    const subscription = this.subscriptions.get(id);
    
    if (!subscription) return undefined;
    
    const updatedSubscription: Subscription = {
      ...subscription,
      ...subscriptionData,
      updatedAt: new Date(),
    };
    
    this.subscriptions.set(id, updatedSubscription);
    return updatedSubscription;
  }
  
  async cancelSubscription(id: number): Promise<boolean> {
    const subscription = this.subscriptions.get(id);
    
    if (!subscription) return false;
    
    const updatedSubscription: Subscription = {
      ...subscription,
      status: 'canceled',
      updatedAt: new Date(),
    };
    
    this.subscriptions.set(id, updatedSubscription);
    return true;
  }
  
  // WhatsApp Config operations
  async getWhatsAppConfig(userId: number): Promise<WhatsappConfig | undefined> {
    return Array.from(this.whatsappConfigs.values()).find(
      (config) => config.userId === userId
    );
  }
  
  async createWhatsAppConfig(config: InsertWhatsappConfig): Promise<WhatsappConfig> {
    const id = ++this.lastWhatsappConfigId;
    const now = new Date();
    
    const newConfig: WhatsappConfig = {
      id,
      ...config,
      createdAt: now,
      updatedAt: now,
    };
    
    this.whatsappConfigs.set(id, newConfig);
    return newConfig;
  }
  
  async updateWhatsAppConfig(userId: number, configData: Partial<InsertWhatsappConfig>): Promise<WhatsappConfig | undefined> {
    const config = Array.from(this.whatsappConfigs.values()).find(
      (config) => config.userId === userId
    );
    
    if (!config) return undefined;
    
    const updatedConfig: WhatsappConfig = {
      ...config,
      ...configData,
      updatedAt: new Date(),
    };
    
    this.whatsappConfigs.set(config.id, updatedConfig);
    return updatedConfig;
  }
  
  // Template operations
  async getTemplate(id: number): Promise<Template | undefined> {
    return this.templates.get(id);
  }
  
  async getUserTemplates(userId: number): Promise<Template[]> {
    return Array.from(this.templates.values())
      .filter((template) => template.userId === userId)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }
  
  async createTemplate(template: InsertTemplate): Promise<Template> {
    const id = ++this.lastTemplateId;
    const now = new Date();
    
    const newTemplate: Template = {
      id,
      ...template,
      statusMessage: null,
      whatsappTemplateId: null,
      createdAt: now,
      updatedAt: now,
    };
    
    this.templates.set(id, newTemplate);
    return newTemplate;
  }
  
  async updateTemplate(id: number, templateData: Partial<Template>): Promise<Template> {
    const template = this.templates.get(id);
    
    if (!template) {
      throw new Error(`Template with id ${id} not found`);
    }
    
    const updatedTemplate: Template = {
      ...template,
      ...templateData,
      updatedAt: new Date(),
    };
    
    this.templates.set(id, updatedTemplate);
    return updatedTemplate;
  }
  
  async deleteTemplate(id: number): Promise<boolean> {
    return this.templates.delete(id);
  }
  
  // Contact operations
  async getContact(id: number): Promise<Contact | undefined> {
    return this.contacts.get(id);
  }
  
  async getUserContacts(userId: number): Promise<Contact[]> {
    return Array.from(this.contacts.values())
      .filter((contact) => contact.userId === userId)
      .sort((a, b) => a.name.localeCompare(b.name));
  }
  
  async createContact(contact: InsertContact): Promise<Contact> {
    const id = ++this.lastContactId;
    const now = new Date();
    
    const newContact: Contact = {
      id,
      ...contact,
      lastContact: null,
      metadata: {},
      createdAt: now,
      updatedAt: now,
    };
    
    this.contacts.set(id, newContact);
    return newContact;
  }
  
  async updateContact(id: number, contactData: Partial<InsertContact>): Promise<Contact | undefined> {
    const contact = this.contacts.get(id);
    
    if (!contact) return undefined;
    
    const updatedContact: Contact = {
      ...contact,
      ...contactData,
      updatedAt: new Date(),
    };
    
    this.contacts.set(id, updatedContact);
    return updatedContact;
  }
  
  async deleteContact(id: number): Promise<boolean> {
    return this.contacts.delete(id);
  }
  
  async getContactsByLabel(userId: number, labelId: number): Promise<Contact[]> {
    return Array.from(this.contacts.values())
      .filter((contact) => contact.userId === userId && contact.labels.includes(labelId))
      .sort((a, b) => a.name.localeCompare(b.name));
  }
  
  // Label operations
  async getLabel(id: number): Promise<Label | undefined> {
    return this.labels.get(id);
  }
  
  async getUserLabels(userId: number): Promise<Label[]> {
    return Array.from(this.labels.values())
      .filter((label) => label.userId === userId)
      .sort((a, b) => a.name.localeCompare(b.name));
  }
  
  async createLabel(label: InsertLabel): Promise<Label> {
    const id = ++this.lastLabelId;
    const now = new Date();
    
    const newLabel: Label = {
      id,
      ...label,
      createdAt: now,
      updatedAt: now,
    };
    
    this.labels.set(id, newLabel);
    return newLabel;
  }
  
  async updateLabel(id: number, labelData: Partial<InsertLabel>): Promise<Label | undefined> {
    const label = this.labels.get(id);
    
    if (!label) return undefined;
    
    const updatedLabel: Label = {
      ...label,
      ...labelData,
      updatedAt: new Date(),
    };
    
    this.labels.set(id, updatedLabel);
    return updatedLabel;
  }
  
  async deleteLabel(id: number): Promise<boolean> {
    return this.labels.delete(id);
  }
  
  // Message operations
  async getMessage(id: number): Promise<Message | undefined> {
    return this.messages.get(id);
  }
  
  async getUserMessages(userId: number, limit: number = 100): Promise<Message[]> {
    return Array.from(this.messages.values())
      .filter((message) => message.userId === userId)
      .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
      .slice(0, limit);
  }
  
  async getContactMessages(userId: number, contactId: number): Promise<Message[]> {
    return Array.from(this.messages.values())
      .filter((message) => message.userId === userId && message.contactId === contactId)
      .sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());
  }
  
  async createMessage(message: InsertMessage): Promise<Message> {
    const id = ++this.lastMessageId;
    const now = new Date();
    
    const newMessage: Message = {
      id,
      ...message,
      whatsappMessageId: null,
      metadata: {},
      createdAt: now,
      updatedAt: now,
    };
    
    this.messages.set(id, newMessage);
    
    // Update contact's lastContact date
    const contact = this.contacts.get(message.contactId);
    if (contact) {
      this.contacts.set(message.contactId, {
        ...contact,
        lastContact: now,
        updatedAt: now,
      });
    }
    
    return newMessage;
  }
  
  async updateMessageStatus(id: number, status: string, whatsappMessageId?: string): Promise<Message | undefined> {
    const message = this.messages.get(id);
    
    if (!message) return undefined;
    
    const updatedMessage: Message = {
      ...message,
      status,
      updatedAt: new Date(),
    };
    
    if (whatsappMessageId) {
      updatedMessage.whatsappMessageId = whatsappMessageId;
    }
    
    this.messages.set(id, updatedMessage);
    return updatedMessage;
  }
  
  // Broadcast operations
  async getBroadcast(id: number): Promise<Broadcast | undefined> {
    return this.broadcasts.get(id);
  }
  
  async getUserBroadcasts(userId: number): Promise<Broadcast[]> {
    return Array.from(this.broadcasts.values())
      .filter((broadcast) => broadcast.userId === userId)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }
  
  async createBroadcast(broadcast: InsertBroadcast): Promise<Broadcast> {
    const id = ++this.lastBroadcastId;
    const now = new Date();
    
    const newBroadcast: Broadcast = {
      id,
      ...broadcast,
      sentAt: null,
      stats: {sent: 0, delivered: 0, read: 0, failed: 0},
      createdAt: now,
      updatedAt: now,
    };
    
    this.broadcasts.set(id, newBroadcast);
    return newBroadcast;
  }
  
  async updateBroadcast(id: number, broadcastData: Partial<Broadcast>): Promise<Broadcast | undefined> {
    const broadcast = this.broadcasts.get(id);
    
    if (!broadcast) return undefined;
    
    const updatedBroadcast: Broadcast = {
      ...broadcast,
      ...broadcastData,
      updatedAt: new Date(),
    };
    
    this.broadcasts.set(id, updatedBroadcast);
    return updatedBroadcast;
  }
  
  async deleteBroadcast(id: number): Promise<boolean> {
    return this.broadcasts.delete(id);
  }
  
  // Notification operations
  async getNotification(id: number): Promise<Notification | undefined> {
    return this.notifications.get(id);
  }
  
  async getUserNotifications(userId: number): Promise<Notification[]> {
    return Array.from(this.notifications.values())
      .filter((notification) => notification.userId === userId)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }
  
  async createNotification(notification: InsertNotification): Promise<Notification> {
    const id = ++this.lastNotificationId;
    const now = new Date();
    
    const newNotification: Notification = {
      id,
      ...notification,
      read: false,
      createdAt: now,
    };
    
    this.notifications.set(id, newNotification);
    return newNotification;
  }
  
  async markNotificationAsRead(id: number): Promise<void> {
    const notification = this.notifications.get(id);
    
    if (!notification) return;
    
    this.notifications.set(id, {
      ...notification,
      read: true,
    });
  }
  
  async markAllNotificationsAsRead(userId: number): Promise<void> {
    Array.from(this.notifications.values())
      .filter((notification) => notification.userId === userId && !notification.read)
      .forEach((notification) => {
        this.notifications.set(notification.id, {
          ...notification,
          read: true,
        });
      });
  }
  
  async deleteNotification(id: number): Promise<boolean> {
    return this.notifications.delete(id);
  }
  
  // AI Config operations
  async getAiConfig(userId: number): Promise<AiConfig | undefined> {
    return Array.from(this.aiConfigs.values()).find(
      (config) => config.userId === userId
    );
  }
  
  async createAiConfig(config: InsertAiConfig): Promise<AiConfig> {
    this.lastAiConfigId++;
    const now = new Date();
    
    const newConfig: AiConfig = {
      id: this.lastAiConfigId,
      ...config,
      createdAt: now,
      updatedAt: now,
    };
    
    this.aiConfigs.set(this.lastAiConfigId, newConfig);
    return newConfig;
  }
  
  async updateAiConfig(userId: number, configData: Partial<InsertAiConfig>): Promise<AiConfig | undefined> {
    // Find the config by userId
    const config = Array.from(this.aiConfigs.values()).find(
      (config) => config.userId === userId
    );
    
    if (!config) return undefined;
    
    const updatedConfig: AiConfig = {
      ...config,
      ...configData,
      updatedAt: new Date(),
    };
    
    this.aiConfigs.set(config.id, updatedConfig);
    return updatedConfig;
  }
  
  // Domain Config operations
  async getDomainConfig(userId: number): Promise<DomainConfig | undefined> {
    return Array.from(this.domainConfigs.values()).find(
      (config) => config.userId === userId
    );
  }
  
  async createDomainConfig(config: InsertDomainConfig): Promise<DomainConfig> {
    this.lastDomainConfigId++;
    const now = new Date();
    const verificationToken = crypto.randomBytes(16).toString('hex');
    
    const newConfig: DomainConfig = {
      id: this.lastDomainConfigId,
      ...config,
      verificationToken,
      expiresAt: new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000), // 30 days
      createdAt: now,
      updatedAt: now,
    };
    
    this.domainConfigs.set(this.lastDomainConfigId, newConfig);
    return newConfig;
  }
  
  async updateDomainConfig(userId: number, configData: Partial<InsertDomainConfig>): Promise<DomainConfig | undefined> {
    // Find the config by userId
    const config = Array.from(this.domainConfigs.values()).find(
      (config) => config.userId === userId
    );
    
    if (!config) return undefined;
    
    const updatedConfig: DomainConfig = {
      ...config,
      ...configData,
      updatedAt: new Date(),
    };
    
    this.domainConfigs.set(config.id, updatedConfig);
    return updatedConfig;
  }
  
  async verifyDomain(userId: number, domain: string): Promise<boolean> {
    const config = await this.getDomainConfig(userId);
    if (!config || config.domain !== domain) return false;
    
    // In a real implementation, this would perform actual DNS verification
    // For this prototype, we'll simulate successful verification
    const updatedConfig: DomainConfig = {
      ...config,
      status: "active",
      updatedAt: new Date(),
    };
    
    this.domainConfigs.set(config.id, updatedConfig);
    return true;
  }
  
  async deleteDomainConfig(userId: number): Promise<boolean> {
    const config = await this.getDomainConfig(userId);
    if (!config) return false;
    
    return this.domainConfigs.delete(config.id);
  }
}

// Determine which implementation to use based on environment
let storageImplementation: IStorage;

if (process.env.NODE_ENV === 'production' && process.env.DATABASE_URL) {
  storageImplementation = new DatabaseStorage();
} else {
  // Use MemStorage for development/testing
  storageImplementation = new MemStorage();
}

export const storage = storageImplementation;
