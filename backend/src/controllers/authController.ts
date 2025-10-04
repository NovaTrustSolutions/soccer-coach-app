import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import { AuthMiddleware, AuthRequest } from '../middleware/auth';
import { logger } from '../utils/logger';

export class AuthController {
  private authMiddleware: AuthMiddleware;

  constructor() {
    this.authMiddleware = new AuthMiddleware();
  }

  register = async (req: Request, res: Response): Promise<void> => {
    try {
      const { email, password, firstName, lastName, role } = req.body;

      // Validate required fields
      if (!email || !password || !firstName || !lastName || !role) {
        res.status(400).json({ error: 'All fields are required' });
        return;
      }

      // Validate role
      if (!['coach', 'player', 'parent'].includes(role)) {
        res.status(400).json({ error: 'Invalid role specified' });
        return;
      }

      // In a real app, you'd check if user exists and save to database
      // For now, we'll simulate user creation
      const mockUser = {
        id: 'mock-user-id',
        email,
        firstName,
        lastName,
        role,
        password: 'hashed-password',
        createdAt: new Date(),
        updatedAt: new Date()
      };

      const token = this.authMiddleware.generateToken(mockUser);

      logger.info(`User registered: ${email} with role: ${role}`);

      res.status(201).json({
        message: 'User registered successfully',
        user: {
          id: mockUser.id,
          email: mockUser.email,
          firstName: mockUser.firstName,
          lastName: mockUser.lastName,
          role: mockUser.role
        },
        token
      });
    } catch (error) {
      logger.error('Registration error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  };

  login = async (req: Request, res: Response): Promise<void> => {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        res.status(400).json({ error: 'Email and password are required' });
        return;
      }

      // In a real app, you'd verify credentials against database
      // For now, we'll simulate authentication
      const mockUser = {
        id: 'mock-user-id',
        email,
        firstName: 'John',
        lastName: 'Doe',
        role: 'coach',
        password: 'hashed-password',
        createdAt: new Date(),
        updatedAt: new Date()
      };

      const token = this.authMiddleware.generateToken(mockUser);

      logger.info(`User logged in: ${email}`);

      res.json({
        message: 'Login successful',
        user: {
          id: mockUser.id,
          email: mockUser.email,
          firstName: mockUser.firstName,
          lastName: mockUser.lastName,
          role: mockUser.role
        },
        token
      });
    } catch (error) {
      logger.error('Login error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  };

  getProfile = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      if (!req.user) {
        res.status(401).json({ error: 'Authentication required' });
        return;
      }

      res.json({
        user: {
          id: req.user.id,
          email: req.user.email,
          firstName: req.user.firstName,
          lastName: req.user.lastName,
          role: req.user.role
        }
      });
    } catch (error) {
      logger.error('Get profile error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  };

  refreshToken = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      if (!req.user || !req.token) {
        res.status(401).json({ error: 'Authentication required' });
        return;
      }

      // Verify the current token is still valid
      this.authMiddleware.verifyToken(req.token);

      // Generate a new token
      const newToken = this.authMiddleware.generateToken(req.user);

      res.json({
        message: 'Token refreshed successfully',
        token: newToken
      });
    } catch (error) {
      logger.error('Token refresh error:', error);
      res.status(401).json({ error: 'Invalid token' });
    }
  };
}