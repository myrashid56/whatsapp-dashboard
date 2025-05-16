/**
 * Utility functions for validating data
 */

/**
 * Validates a phone number format (simple validation)
 * @param phone The phone number to validate
 * @returns True if the phone number is valid
 */
export function isValidPhone(phone: string): boolean {
  // Basic check for international format: +1234567890
  return /^\+[0-9]{6,15}$/.test(phone);
}

/**
 * Alias for isValidPhone for compatibility with existing code
 */
export function validatePhoneNumber(phone: string): boolean {
  return isValidPhone(phone);
}

/**
 * Validates an email address format
 * @param email The email to validate
 * @returns True if the email is valid
 */
export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * Sanitizes user input for basic protection
 * @param input The input string to sanitize
 * @returns The sanitized string
 */
export function sanitizeInput(input: string): string {
  if (!input) return '';
  
  // Remove any potential script tags
  input = input.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '');
  
  // Encode HTML entities
  input = input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
  
  return input;
}

/**
 * Checks if a given API key appears to be valid
 * @param apiKey The API key to validate
 * @returns True if the API key format looks valid
 */
export function isValidOpenAIApiKey(apiKey: string): boolean {
  // OpenAI API keys start with "sk-" and have a specific length
  return apiKey && apiKey.startsWith('sk-') && apiKey.length > 20;
}

/**
 * Checks if a URL is valid
 * @param url The URL to validate
 * @returns True if the URL is valid
 */
export function isValidUrl(url: string): boolean {
  try {
    new URL(url);
    return true;
  } catch (e) {
    return false;
  }
}

/**
 * Validates a webhook URL
 * @param url The webhook URL to validate
 * @returns True if the webhook URL is valid
 */
export function isValidWebhookUrl(url: string): boolean {
  return isValidUrl(url) && (url.startsWith('https://') || url.startsWith('http://localhost'));
}