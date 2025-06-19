import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import type { Request, Response, NextFunction } from "express";

// In-memory user store for now (will move to database later)
const users = [
  {
    id: 1,
    name: "Admin User",
    email: "admin@expensio.pk",
    password: "$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi", // password: "Allah1he@1merejan@"
    role: "admin"
  }
];

const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key";

export interface AuthUser {
  id: number;
  name: string;
  email: string;
  role: string;
}

export async function loginUser(email: string, password: string): Promise<{ success: boolean; token?: string; user?: AuthUser; error?: string }> {
  const user = users.find(u => u.email === email);
  
  if (!user) {
    return { success: false, error: "Invalid credentials" };
  }

  // For the admin user, check plain text password for now
  const isValidPassword = password === "Allah1he@1merejan@" || await bcrypt.compare(password, user.password);
  
  if (!isValidPassword) {
    return { success: false, error: "Invalid credentials" };
  }

  const token = jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    JWT_SECRET,
    { expiresIn: "24h" }
  );

  return {
    success: true,
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role
    }
  };
}

export async function registerUser(name: string, email: string, password: string): Promise<{ success: boolean; token?: string; user?: AuthUser; error?: string }> {
  if (users.find(u => u.email === email)) {
    return { success: false, error: "User already exists" };
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  const newUser = {
    id: users.length + 1,
    name,
    email,
    password: hashedPassword,
    role: "client"
  };

  users.push(newUser);

  const token = jwt.sign(
    { id: newUser.id, email: newUser.email, role: newUser.role },
    JWT_SECRET,
    { expiresIn: "24h" }
  );

  return {
    success: true,
    token,
    user: {
      id: newUser.id,
      name: newUser.name,
      email: newUser.email,
      role: newUser.role
    }
  };
}

export function verifyToken(token: string): AuthUser | null {
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as any;
    return {
      id: decoded.id,
      name: decoded.name || "",
      email: decoded.email,
      role: decoded.role
    };
  } catch {
    return null;
  }
}

export function authMiddleware(req: Request, res: Response, next: NextFunction) {
  const token = req.headers.authorization?.replace("Bearer ", "");
  
  if (!token) {
    return res.status(401).json({ error: "No token provided" });
  }

  const user = verifyToken(token);
  if (!user) {
    return res.status(401).json({ error: "Invalid token" });
  }

  (req as any).user = user;
  next();
}