import jwt from "jsonwebtoken";
import type { Request, Response, NextFunction } from "express";
import type { Role } from "./types.js";

const JWT_SECRET = process.env.JWT_SECRET || "dev-secret-change-me";

export interface AuthClaims {
  sub: string;
  name: string;
  role: Role;
}

export function signToken(claims: AuthClaims) {
  return jwt.sign(claims, JWT_SECRET, { expiresIn: "8h" });
}

export function authRequired(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith("Bearer ")) {
    res.status(401).json({ message: "Token requerido" });
    return;
  }

  try {
    const token = authHeader.slice(7);
    const claims = jwt.verify(token, JWT_SECRET) as AuthClaims;
    (req as Request & { user: AuthClaims }).user = claims;
    next();
  } catch {
    res.status(401).json({ message: "Token invalido o expirado" });
  }
}

export function roleRequired(...allowed: Role[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    const user = (req as Request & { user?: AuthClaims }).user;
    if (!user || !allowed.includes(user.role)) {
      res.status(403).json({ message: "No autorizado por rol" });
      return;
    }
    next();
  };
}
