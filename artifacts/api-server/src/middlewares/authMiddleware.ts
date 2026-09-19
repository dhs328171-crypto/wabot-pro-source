import type { Request, Response, NextFunction } from "express";
import { getSession } from "../lib/auth.js";

declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string;
        email: string | null;
        firstName: string | null;
        lastName: string | null;
        profileImageUrl: string | null;
        isAdmin: boolean;
      };
      isAuthenticated(): boolean;
    }
  }
}

export async function authMiddleware(req: Request, res: Response, next: NextFunction) {
  const session = await getSession(req);

  if (session) {
    req.user = session.user;
    req.isAuthenticated = () => true;
  } else {
    req.isAuthenticated = () => false;
  }

  next();
}

export function requireAuth(req: Request, res: Response, next: NextFunction): void {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" }); return;
  }
  next();
}
