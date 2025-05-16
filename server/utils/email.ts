/**
 * Email utility functions for sending emails
 * Note: In a production environment, you would typically use a service like SendGrid, Mailgun, or AWS SES
 * For now, this is a simplified implementation that logs emails to the console
 */

/**
 * Send a welcome email to a new user
 */
export async function sendWelcomeEmail(email: string, name: string): Promise<void> {
  const subject = 'Welcome to WhatsApp Cloud API SaaS';
  const message = `
    Hello ${name},
    
    Thank you for signing up for our WhatsApp Cloud API SaaS platform.
    
    Your account has been created successfully. You can now log in and start setting up your WhatsApp integration.
    
    Best regards,
    The Team
  `;
  
  // In development, just log the email to the console
  console.log(`[EMAIL] To: ${email}, Subject: ${subject}`);
  console.log(`[EMAIL] Message: ${message}`);
  
  // In production, you would send a real email here
}

/**
 * Send a password reset email
 */
export async function sendResetPasswordEmail(email: string, name: string, resetUrl: string): Promise<void> {
  const subject = 'Password Reset Request';
  const message = `
    Hello ${name},
    
    We received a request to reset your password. 
    
    Please click the link below to reset your password:
    ${resetUrl}
    
    This link will expire in 1 hour.
    
    If you did not request a password reset, please ignore this email.
    
    Best regards,
    The Team
  `;
  
  // In development, just log the email to the console
  console.log(`[EMAIL] To: ${email}, Subject: ${subject}`);
  console.log(`[EMAIL] Message: ${message}`);
  
  // In production, you would send a real email here
}

/**
 * Send a notification email
 */
export async function sendNotificationEmail(email: string, name: string, subject: string, message: string): Promise<void> {
  // In development, just log the email to the console
  console.log(`[EMAIL] To: ${email}, Subject: ${subject}`);
  console.log(`[EMAIL] Message: ${message}`);
  
  // In production, you would send a real email here
}