import * as crypto from 'crypto';
import * as jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'whatsapp-saas-default-secret-key-change-in-production';

/**
 * Generate a reset token for password recovery
 */
export function generateToken(userId: number): string {
  const token = jwt.sign(
    { userId, type: 'reset', timestamp: Date.now() },
    JWT_SECRET,
    { expiresIn: '1h' }
  );
  return token;
}

/**
 * Verify a reset token and return the user ID if valid
 */
export function verifyToken(token: string): number | null {
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as { userId: number, type: string };
    return decoded.userId;
  } catch (error) {
    return null;
  }
}

/**
 * Generate a verification code
 */
export function generateVerificationCode(): string {
  // Generate a 6-digit code
  return Math.floor(100000 + Math.random() * 900000).toString();
}

/**
 * Generate a random key
 */
export function generateRandomKey(length: number = 32): string {
  return crypto.randomBytes(length).toString('hex');
}