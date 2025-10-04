import { Server as SocketIOServer, Socket } from 'socket.io';
import { logger } from '../utils/logger';

interface AuthenticatedSocket extends Socket {
  userId?: string;
  userRole?: string;
  teamId?: string;
}

export function setupSocketHandlers(io: SocketIOServer) {
  // Authentication middleware for socket connections
  io.use(async (socket: AuthenticatedSocket, next) => {
    try {
      const token = socket.handshake.auth.token || socket.handshake.headers.authorization?.replace('Bearer ', '');

      if (!token) {
        return next(new Error('Authentication token required'));
      }

      // In a real app, verify JWT token and get user info
      // For now, we'll use mock authentication
      socket.userId = 'mock-user-id';
      socket.userRole = 'coach';
      socket.teamId = 'mock-team-id';

      next();
    } catch (error) {
      next(new Error('Authentication failed'));
    }
  });

  io.on('connection', (socket: AuthenticatedSocket) => {
    logger.info(`User connected: ${socket.id} (Role: ${socket.userRole})`);

    // Join user's personal room
    socket.join(`user:${socket.userId}`);

    // Join team room if user has a team
    if (socket.teamId) {
      socket.join(`team:${socket.teamId}`);
    }

    // Join role-specific rooms
    socket.join(`role:${socket.userRole}`);

    socket.on('disconnect', () => {
      logger.info(`User disconnected: ${socket.id}`);
    });

    // Team communication events
    socket.on('join-team', (teamId: string) => {
      socket.leave(`team:${socket.teamId}`);
      socket.teamId = teamId;
      socket.join(`team:${teamId}`);
      logger.info(`User ${socket.id} joined team ${teamId}`);
    });

    socket.on('leave-team', (teamId: string) => {
      socket.leave(`team:${teamId}`);
      logger.info(`User ${socket.id} left team ${teamId}`);
    });

    // Real-time messaging
    socket.on('send-message', (data: { teamId: string; message: string; type?: string }) => {
      const messageData = {
        id: `msg_${Date.now()}`,
        userId: socket.userId,
        userRole: socket.userRole,
        message: data.message,
        type: data.type || 'text',
        timestamp: new Date().toISOString()
      };

      // Send to all team members
      socket.to(`team:${data.teamId}`).emit('new-message', messageData);

      // Also send back to sender for confirmation
      socket.emit('message-sent', messageData);
    });

    // Practice session events
    socket.on('start-practice', (practiceId: string) => {
      const practiceData = {
        practiceId,
        startedBy: socket.userId,
        timestamp: new Date().toISOString()
      };

      socket.to(`team:${socket.teamId}`).emit('practice-started', practiceData);
    });

    socket.on('end-practice', (practiceId: string) => {
      const practiceData = {
        practiceId,
        endedBy: socket.userId,
        timestamp: new Date().toISOString()
      };

      socket.to(`team:${socket.teamId}`).emit('practice-ended', practiceData);
    });

    // Game events
    socket.on('update-game-score', (data: { gameId: string; homeScore: number; awayScore: number }) => {
      const scoreData = {
        gameId: data.gameId,
        homeScore: data.homeScore,
        awayScore: data.awayScore,
        updatedBy: socket.userId,
        timestamp: new Date().toISOString()
      };

      socket.to(`team:${socket.teamId}`).emit('score-updated', scoreData);
    });

    socket.on('player-substitution', (data: { gameId: string; playerOut: string; playerIn: string; position: string }) => {
      const subData = {
        gameId: data.gameId,
        playerOut: data.playerOut,
        playerIn: data.playerIn,
        position: data.position,
        substitutedBy: socket.userId,
        timestamp: new Date().toISOString()
      };

      socket.to(`team:${socket.teamId}`).emit('player-substituted', subData);
    });

    // Player progress events (for gamification)
    socket.on('player-achievement', (data: { playerId: string; badgeId: string; badgeName: string }) => {
      const achievementData = {
        playerId: data.playerId,
        badgeId: data.badgeId,
        badgeName: data.badgeName,
        awardedBy: socket.userId,
        timestamp: new Date().toISOString()
      };

      // Notify the specific player
      socket.to(`user:${data.playerId}`).emit('achievement-earned', achievementData);

      // Notify coaches and parents in the team
      socket.to(`team:${socket.teamId}`).emit('team-achievement', achievementData);
    });

    socket.on('level-up', (data: { playerId: string; newLevel: number; xpGained: number }) => {
      const levelData = {
        playerId: data.playerId,
        newLevel: data.newLevel,
        xpGained: data.xpGained,
        timestamp: new Date().toISOString()
      };

      // Notify the specific player
      socket.to(`user:${data.playerId}`).emit('level-updated', levelData);

      // Notify coaches and parents
      socket.to(`team:${socket.teamId}`).emit('player-level-up', levelData);
    });

    // Attendance tracking
    socket.on('mark-attendance', (data: { playerId: string; status: string; notes?: string }) => {
      const attendanceData = {
        playerId: data.playerId,
        status: data.status,
        markedBy: socket.userId,
        notes: data.notes,
        timestamp: new Date().toISOString()
      };

      // Notify coaches about attendance updates
      socket.to(`role:coach`).to(`team:${socket.teamId}`).emit('attendance-updated', attendanceData);
    });

    // Real-time notifications
    socket.on('send-notification', (data: { userId: string; title: string; message: string; type: string }) => {
      const notificationData = {
        id: `notif_${Date.now()}`,
        title: data.title,
        message: data.message,
        type: data.type,
        fromUserId: socket.userId,
        timestamp: new Date().toISOString()
      };

      // Send to specific user
      socket.to(`user:${data.userId}`).emit('notification', notificationData);
    });

    // Typing indicators for chat
    socket.on('typing-start', (teamId: string) => {
      socket.to(`team:${teamId}`).emit('user-typing', {
        userId: socket.userId,
        userRole: socket.userRole
      });
    });

    socket.on('typing-stop', (teamId: string) => {
      socket.to(`team:${teamId}`).emit('user-stopped-typing', {
        userId: socket.userId
      });
    });

    // Connection status
    socket.emit('connected', {
      socketId: socket.id,
      userId: socket.userId,
      userRole: socket.userRole,
      teamId: socket.teamId,
      timestamp: new Date().toISOString()
    });
  });
}