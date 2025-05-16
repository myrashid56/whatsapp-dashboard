// User Types
export interface User {
  id: number;
  name: string;
  email: string;
  role: "admin" | "client";
  subscription?: Subscription;
  createdAt: string;
}

export interface Subscription {
  id: number;
  plan: "free" | "pro" | "business";
  status: "active" | "canceled" | "expired";
  renewalDate: string;
  features: SubscriptionFeatures;
}

export interface SubscriptionFeatures {
  templates: {
    limit: number;
    used: number;
  };
  messages: {
    limit: number;
    used: number;
  };
  workflows: {
    limit: number;
    used: number;
  };
  webhooks: {
    limit: number;
    used: number;
  };
}

// WhatsApp Message Types
export interface Message {
  id: string;
  direction: "inbound" | "outbound";
  status: "queued" | "sent" | "delivered" | "read" | "failed";
  contentType: "text" | "template" | "image" | "document" | "video" | "audio";
  content: string;
  contactId: number;
  templateId?: number;
  variables?: Record<string, string>;
  mediaUrl?: string;
  timestamp: string;
  metadata?: Record<string, any>;
}

// Template Types
export interface Template {
  id: number;
  name: string;
  category: "marketing" | "utility" | "authentication";
  status: "approved" | "pending" | "rejected";
  language: string;
  components: TemplateComponent[];
  createdAt: string;
  updatedAt: string;
}

export interface TemplateComponent {
  type: "header" | "body" | "footer" | "buttons";
  text?: string;
  format?: "text" | "image" | "document" | "video";
  example?: {
    headerText?: string;
    bodyText?: string[];
    headerHandle?: string;
  };
  buttons?: TemplateButton[];
}

export interface TemplateButton {
  type: "url" | "phone_number" | "quick_reply";
  text: string;
  url?: string;
  phoneNumber?: string;
}

// Contact Types
export interface Contact {
  id: number;
  name: string;
  phone: string;
  email?: string;
  labels: string[];
  notes?: string;
  lastContact?: string;
  status: "active" | "inactive" | "blocked";
  metadata?: Record<string, any>;
  createdAt: string;
  updatedAt: string;
}

export interface Label {
  id: number;
  name: string;
  color: string;
}

// Broadcast Types
export interface Broadcast {
  id: number;
  name: string;
  status: "draft" | "scheduled" | "sending" | "sent" | "failed";
  templateId: number;
  variables?: Record<string, string>;
  recipients: {
    total: number;
    contactIds: number[];
    labelIds: number[];
  };
  stats: {
    sent: number;
    delivered: number;
    read: number;
    failed: number;
  };
  scheduledAt?: string;
  sentAt?: string;
  createdAt: string;
  updatedAt: string;
}

// WhatsApp API Configuration
export interface WhatsAppConfig {
  id: number;
  userId: number;
  phoneNumberId: string;
  wabaId: string;
  metaAppId: string;
  accessToken: string;
  businessName: string;
  businessAbout?: string;
  webhookUrl: string;
  webhookVerifyToken: string;
  status: "connected" | "disconnected" | "pending";
  createdAt: string;
  updatedAt: string;
}

// Notification Types
export interface Notification {
  id: number;
  userId: number;
  type: "message" | "alert" | "success";
  title: string;
  content: string;
  read: boolean;
  createdAt: string;
}
