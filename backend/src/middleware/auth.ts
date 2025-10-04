import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { User } from '../database/entities/User';

export interface AuthRequest extends Request {
  user?: User;
  token?: string;
}

export interface JWTPayload {
  userId: string;
  email: string;
  role: string;
}

export class AuthMiddleware {
  private jwtSecret: string;

  constructor() {
    this.jwtSecret = process.env.JWT_SECRET || 'your-secret-key';
  }

  generateToken(user: User): string {
    const payload: JWTPayload = {
      userId: user.id,
      email: user.email,
      role: user.role
    };

    return jwt.sign(payload, this.jwtSecret, {
      expiresIn: process.env.JWT_EXPIRES_IN || '7d',
      algorithm: 'HS256'
    } as jwt.SignOptions);
  }

  verifyToken(token: string): JWTPayload {
    try {
      return jwt.verify(token, this.jwtSecret) as JWTPayload;
    } catch (error) {
      throw new Error('Invalid token');
    }
  }

  authenticate = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const authHeader = req.headers.authorization;

      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        res.status(401).json({ error: 'Access denied. No token provided.' });
        return;
      }

      const token = authHeader.substring(7);
      const decoded = this.verifyToken(token);

      // In a real app, you'd fetch the user from database
      // For now, we'll create a mock user object
      req.user = {
        id: decoded.userId,
        email: decoded.email,
        role: decoded.role,
        firstName: '',
        lastName: '',
        password: '',
        createdAt: new Date(),
        updatedAt: new Date()
      } as User;

      req.token = token;
      next();
    } catch (error) {
      res.status(401).json({ error: 'Invalid token' });
    }
  };

  authorize = (allowedRoles: string[]) => {
    return (req: AuthRequest, res: Response, next: NextFunction): void => {
      if (!req.user) {
        res.status(401).json({ error: 'Authentication required' });
        return;
      }

      if (!allowedRoles.includes(req.user.role)) {
        res.status(403).json({ error: 'Access denied. Insufficient permissions.' });
        return;
      }

      next();
    };
  };

  // Convenience methods for common role checks
  requireCoach = this.authorize(['coach']);
  requirePlayer = this.authorize(['player']);
  requireParent = this.authorize(['parent']);
  requirePlayerOrParent = this.authorize(['player', 'parent']);
  requireCoachOrPlayer = this.authorize(['coach', 'player']);
}