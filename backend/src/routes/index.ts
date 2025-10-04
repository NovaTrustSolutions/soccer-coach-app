import { Application } from 'express';
import authRoutes from './auth';
import drillRoutes from './drills';
import playerRoutes from './players';
import challengeRoutes from './challenges';
import communicationRoutes from './communication';
import matchdayRoutes from './matchday';
import progressRoutes from './progress';

export function setupRoutes(app: Application) {
  // Health check endpoint
  app.get('/health', (req, res) => {
    res.json({ status: 'OK', message: 'Soccer Coach API is running' });
  });

  // API routes
  app.get('/api', (req, res) => {
    res.json({
      message: 'Soccer Coach API',
      version: '1.0.0',
      endpoints: {
       health: '/health',
       auth: '/api/auth',
       drills: '/api/drills',
       players: '/api/players',
       challenges: '/api/challenges',
       communication: '/api/communication',
       matchday: '/api/matchday',
       progress: '/api/progress',
       // Add more endpoints here as they are implemented
     }
    });
  });

  // Authentication routes
  app.use('/api/auth', authRoutes);

  // Drill library routes
  app.use('/api/drills', drillRoutes);

  // Player management routes
  app.use('/api/players', playerRoutes);

  // Challenge management routes
  app.use('/api/challenges', challengeRoutes);

  // Communication routes
  app.use('/api/communication', communicationRoutes);

  // Matchday tools routes
  app.use('/api/matchday', matchdayRoutes);

  // Progress tracking routes
  app.use('/api/progress', progressRoutes);

  // Protected API routes (require authentication)
  // app.use('/api/protected', authMiddleware.authenticate, protectedRoutes);
}