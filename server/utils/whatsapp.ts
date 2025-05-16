import { WhatsappConfig } from "@shared/schema";
import fetch from "node-fetch";
import { URLSearchParams } from "url";

export class WhatsAppService {
  private baseUrl: string;
  private phoneNumberId: string;
  private accessToken: string;
  
  constructor(config: WhatsappConfig) {
    this.baseUrl = "https://graph.facebook.com/v15.0";
    this.phoneNumberId = config.phoneNumberId || "";
    this.accessToken = config.accessToken || "";
  }
  
  /**
   * Makes a request to the WhatsApp API
   */
  private async makeRequest(
    method: string,
    endpoint: string,
    data?: any
  ): Promise<any> {
    const url = `${this.baseUrl}${endpoint}`;
    
    const options: any = {
      method,
      headers: {
        Authorization: `Bearer ${this.accessToken}`,
        "Content-Type": "application/json",
      },
    };
    
    if (data) {
      options.body = JSON.stringify(data);
    }
    
    try {
      const response = await fetch(url, options);
      
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`WhatsApp API error: ${response.status} - ${errorText}`);
      }
      
      const contentType = response.headers.get("content-type");
      if (contentType && contentType.includes("application/json")) {
        return await response.json();
      }
      
      return await response.text();
    } catch (error) {
      console.error("WhatsApp API request failed:", error);
      throw error;
    }
  }
  
  /**
   * Gets the business profile information
   */
  async getBusinessProfile(): Promise<any> {
    const endpoint = `/${this.phoneNumberId}/whatsapp_business_profile`;
    const params = new URLSearchParams({
      fields: "about,address,description,email,profile_picture_url,websites,vertical",
    });
    
    const result = await this.makeRequest(
      "GET",
      `${endpoint}?${params.toString()}`
    );
    
    return {
      name: result.name || "Unknown",
      about: result.about || "",
      address: result.address || "",
      description: result.description || "",
      email: result.email || "",
      profilePictureUrl: result.profile_picture_url || "",
      websites: result.websites || [],
      vertical: result.vertical || "",
    };
  }
  
  /**
   * Updates the business profile information
   */
  async updateBusinessProfile(profileData: {
    about?: string;
    description?: string;
    email?: string;
    websites?: string[];
    address?: string;
  }): Promise<any> {
    const endpoint = `/${this.phoneNumberId}/whatsapp_business_profile`;
    
    return await this.makeRequest("POST", endpoint, profileData);
  }
  
  /**
   * Sends a text message
   */
  async sendTextMessage(to: string, text: string): Promise<any> {
    const endpoint = `/${this.phoneNumberId}/messages`;
    
    const data = {
      messaging_product: "whatsapp",
      recipient_type: "individual",
      to,
      type: "text",
      text: {
        body: text,
      },
    };
    
    return await this.makeRequest("POST", endpoint, data);
  }
  
  /**
   * Sends a template message
   */
  async sendTemplateMessage(
    to: string,
    templateName: string,
    variables: Record<string, string> = {}
  ): Promise<any> {
    const endpoint = `/${this.phoneNumberId}/messages`;
    
    // Convert variables to components format required by WhatsApp API
    const components = [];
    
    // Add parameters based on variable keys
    if (Object.keys(variables).length > 0) {
      const parameters = Object.entries(variables).map(([key, value]) => ({
        type: "text",
        text: value,
      }));
      
      components.push({
        type: "body",
        parameters,
      });
    }
    
    const data = {
      messaging_product: "whatsapp",
      recipient_type: "individual",
      to,
      type: "template",
      template: {
        name: templateName,
        language: {
          code: "en_US", // Default to English, should be customizable
        },
        components,
      },
    };
    
    return await this.makeRequest("POST", endpoint, data);
  }
  
  /**
   * Sends a media message (image, video, document, audio)
   */
  async sendMediaMessage(
    to: string,
    mediaUrl: string,
    caption?: string
  ): Promise<any> {
    const endpoint = `/${this.phoneNumberId}/messages`;
    
    // Determine media type based on URL extension
    const url = new URL(mediaUrl);
    const pathname = url.pathname.toLowerCase();
    let type = "document"; // Default type
    
    if (pathname.endsWith(".jpg") || pathname.endsWith(".jpeg") || pathname.endsWith(".png")) {
      type = "image";
    } else if (pathname.endsWith(".mp4") || pathname.endsWith(".mov")) {
      type = "video";
    } else if (pathname.endsWith(".mp3") || pathname.endsWith(".ogg") || pathname.endsWith(".wav")) {
      type = "audio";
    }
    
    const data = {
      messaging_product: "whatsapp",
      recipient_type: "individual",
      to,
      type,
      [type]: {
        link: mediaUrl,
        caption: caption || "",
      },
    };
    
    return await this.makeRequest("POST", endpoint, data);
  }
  
  /**
   * Submits a message template for approval
   */
  async submitTemplate(template: {
    name: string;
    category: string;
    language: string;
    components: any[];
  }): Promise<any> {
    const endpoint = `/v15.0/${this.phoneNumberId}/message_templates`;
    
    const data = {
      name: template.name,
      category: template.category,
      language: template.language,
      components: template.components,
    };
    
    return await this.makeRequest("POST", endpoint, data);
  }
  
  /**
   * Gets the status of a template
   */
  async getTemplateStatus(templateId: string): Promise<{ status: string; message?: string }> {
    const endpoint = `/v15.0/${templateId}`;
    
    try {
      const result = await this.makeRequest("GET", endpoint);
      
      return {
        status: result.status || "pending",
        message: result.reason || undefined,
      };
    } catch (error) {
      return {
        status: "error",
        message: error.message,
      };
    }
  }
  
  /**
   * Deletes a template
   */
  async deleteTemplate(templateId: string): Promise<any> {
    const endpoint = `/v15.0/${templateId}`;
    
    return await this.makeRequest("DELETE", endpoint);
  }
  
  /**
   * Gets all templates
   */
  async getTemplates(): Promise<any> {
    const endpoint = `/v15.0/${this.phoneNumberId}/message_templates`;
    
    return await this.makeRequest("GET", endpoint);
  }
  
  /**
   * Checks the webhook status
   */
  async checkWebhookStatus(): Promise<string> {
    try {
      // This is a mock implementation since the actual API doesn't have a direct webhook status check
      // In a real implementation, you might check your App settings or recent webhook deliveries
      return "active";
    } catch (error) {
      console.error("Error checking webhook status:", error);
      return "error";
    }
  }
  
  /**
   * Gets the media URL from a media ID
   */
  async getMediaUrl(mediaId: string): Promise<string> {
    const endpoint = `/${mediaId}`;
    
    const result = await this.makeRequest("GET", endpoint);
    
    return result.url;
  }
  
  /**
   * Uploads media to WhatsApp servers
   */
  async uploadMedia(fileBuffer: Buffer, mimeType: string): Promise<any> {
    const endpoint = `/${this.phoneNumberId}/media`;
    
    // This would use a multipart/form-data request in a real implementation
    // For now, we'll return a mock response
    return {
      id: `mock_media_${Date.now()}`,
    };
  }
}
