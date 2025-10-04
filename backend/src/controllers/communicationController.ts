import { Request, Response } from 'express';
import { CommunicationService } from '../services/communicationService';
import { AuthMiddleware, AuthRequest } from '../middleware/auth';
import { logger } from '../utils/logger';

export class CommunicationController {
  private communicationService: CommunicationService;
  private authMiddleware: AuthMiddleware;

  constructor() {
    this.communicationService = new CommunicationService();
    this.authMiddleware = new AuthMiddleware();
  }

  /**
   * Get team messages
   */
  getTeamMessages = async (req: Request, res: Response): Promise<void> => {
    try {
      const { teamId } = req.params;
      const { limit = '50' } = req.query;

      if (!teamId) {
        res.status(400).json({ error: 'Team ID is required' });
        return;
      }

      const messages = await this.communicationService.getTeamMessages(
        teamId,
        parseInt(limit as string)
      );

      res.json({ messages, teamId });
    } catch (error) {
      logger.error('Error getting team messages:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  };

  /**
   * Send a message to team
   */
  sendMessage = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      if (!req.user) {
        res.status(401).json({ error: 'Authentication required' });
        return;
      }

      const { teamId } = req.params;
      const { content, messageType = 'text', attachmentUrl, isUrgent = false } = req.body;

      if (!teamId || !content) {
        res.status(400).json({ error: 'Team ID and message content are required' });
        return;
      }

      const message = await this.communicationService.sendMessage(
        teamId,
        req.user.id,
        `${req.user.firstName} ${req.user.lastName}`,
        req.user.role,
        content,
        messageType,
        attachmentUrl,
        isUrgent
      );

      res.status(201).json({
        message: 'Message sent successfully',
        data: message
      });
    } catch (error) {
      logger.error('Error sending message:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  };

  /**
   * Mark message as read
   */
  markMessageAsRead = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      if (!req.user) {
        res.status(401).json({ error: 'Authentication required' });
        return;
      }

      const { messageId } = req.params;

      if (!messageId) {
        res.status(400).json({ error: 'Message ID is required' });
        return;
      }

      const success = await this.communicationService.markMessageAsRead(messageId, req.user.id);

      if (!success) {
        res.status(404).json({ error: 'Message not found' });
        return;
      }

      res.json({ message: 'Message marked as read' });
    } catch (error) {
      logger.error('Error marking message as read:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  };

  /**
   * Get user notifications
   */
  getUserNotifications = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      if (!req.user) {
        res.status(401).json({ error: 'Authentication required' });
        return;
      }

      const { unreadOnly = 'false' } = req.query;

      const notifications = await this.communicationService.getUserNotifications(
        req.user.id,
        unreadOnly === 'true'
      );

      res.json({ notifications });
    } catch (error) {
      logger.error('Error getting user notifications:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  };

  /**
   * Mark notification as read
   */
  markNotificationAsRead = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      if (!req.user) {
        res.status(401).json({ error: 'Authentication required' });
        return;
      }

      const { notificationId } = req.params;

      if (!notificationId) {
        res.status(400).json({ error: 'Notification ID is required' });
        return;
      }

      const success = await this.communicationService.markNotificationAsRead(
        notificationId,
        req.user.id
      );

      if (!success) {
        res.status(404).json({ error: 'Notification not found' });
        return;
      }

      res.json({ message: 'Notification marked as read' });
    } catch (error) {
      logger.error('Error marking notification as read:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  };

  /**
   * Get team announcements
   */
  getTeamAnnouncements = async (req: Request, res: Response): Promise<void> => {
    try {
      const { teamId } = req.params;

      if (!teamId) {
        res.status(400).json({ error: 'Team ID is required' });
        return;
      }

      const announcements = await this.communicationService.getTeamAnnouncements(teamId);
      res.json({ announcements, teamId });
    } catch (error) {
      logger.error('Error getting team announcements:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  };

  /**
   * Create team announcement (Coach only)
   */
  createAnnouncement = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      if (!req.user) {
        res.status(401).json({ error: 'Authentication required' });
        return;
      }

      if (req.user.role !== 'coach') {
        res.status(403).json({ error: 'Only coaches can create announcements' });
        return;
      }

      const { teamId } = req.params;
      const { title, content, priority = 'medium', expiresAt } = req.body;

      if (!teamId || !title || !content) {
        res.status(400).json({ error: 'Team ID, title, and content are required' });
        return;
      }

      if (!['low', 'medium', 'high', 'urgent'].includes(priority)) {
        res.status(400).json({ error: 'Invalid priority level' });
        return;
      }

      const announcement = await this.communicationService.createAnnouncement(
        teamId,
        title,
        content,
        priority,
        req.user.id,
        expiresAt ? new Date(expiresAt) : undefined
      );

      res.status(201).json({
        message: 'Announcement created successfully',
        announcement
      });
    } catch (error) {
      logger.error('Error creating announcement:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  };

  /**
   * Send practice reminder (Coach only)
   */
  sendPracticeReminder = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      if (!req.user) {
        res.status(401).json({ error: 'Authentication required' });
        return;
      }

      if (req.user.role !== 'coach') {
        res.status(403).json({ error: 'Only coaches can send practice reminders' });
        return;
      }

      const { teamId } = req.params;
      const { practiceId, practiceTitle, scheduledTime, location } = req.body;

      if (!teamId || !practiceId || !practiceTitle || !scheduledTime || !location) {
        res.status(400).json({
          error: 'Team ID, practice ID, title, scheduled time, and location are required'
        });
        return;
      }

      await this.communicationService.sendPracticeReminder(
        teamId,
        practiceId,
        practiceTitle,
        new Date(scheduledTime),
        location
      );

      res.json({
        message: 'Practice reminder sent successfully',
        teamId,
        practiceId
      });
    } catch (error) {
      logger.error('Error sending practice reminder:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  };

  /**
   * Send game reminder (Coach only)
   */
  sendGameReminder = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      if (!req.user) {
        res.status(401).json({ error: 'Authentication required' });
        return;
      }

      if (req.user.role !== 'coach') {
        res.status(403).json({ error: 'Only coaches can send game reminders' });
        return;
      }

      const { teamId } = req.params;
      const { gameId, gameTitle, scheduledTime, location, opponent } = req.body;

      if (!teamId || !gameId || !gameTitle || !scheduledTime || !location || !opponent) {
        res.status(400).json({
          error: 'Team ID, game ID, title, scheduled time, location, and opponent are required'
        });
        return;
      }

      await this.communicationService.sendGameReminder(
        teamId,
        gameId,
        gameTitle,
        new Date(scheduledTime),
        location,
        opponent
      );

      res.json({
        message: 'Game reminder sent successfully',
        teamId,
        gameId
      });
    } catch (error) {
      logger.error('Error sending game reminder:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  };

  /**
   * Send achievement notification (Coach only)
   */
  sendAchievementNotification = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      if (!req.user) {
        res.status(401).json({ error: 'Authentication required' });
        return;
      }

      if (req.user.role !== 'coach') {
        res.status(403).json({ error: 'Only coaches can send achievement notifications' });
        return;
      }

      const { playerId } = req.params;
      const { playerName, badgeName, badgeId } = req.body;

      if (!playerId || !playerName || !badgeName || !badgeId) {
        res.status(400).json({
          error: 'Player ID, player name, badge name, and badge ID are required'
        });
        return;
      }

      await this.communicationService.sendAchievementNotification(
        playerId,
        playerName,
        badgeName,
        badgeId
      );

      res.json({
        message: 'Achievement notification sent successfully',
        playerId,
        badgeName
      });
    } catch (error) {
      logger.error('Error sending achievement notification:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  };

  /**
   * Get unread count for user
   */
  getUnreadCount = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      if (!req.user) {
        res.status(401).json({ error: 'Authentication required' });
        return;
      }

      const unreadCount = await this.communicationService.getUnreadCount(req.user.id);
      res.json({ unreadCount });
    } catch (error) {
      logger.error('Error getting unread count:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  };
}