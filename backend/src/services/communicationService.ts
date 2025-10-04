import { logger } from '../utils/logger';

export interface Message {
  id: string;
  teamId: string;
  senderId: string;
  senderName: string;
  senderRole: string;
  messageType: 'text' | 'image' | 'video' | 'announcement';
  content: string;
  attachmentUrl?: string;
  isUrgent: boolean;
  createdAt: Date;
  readBy?: string[]; // Array of user IDs who have read the message
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'practice_reminder' | 'game_update' | 'achievement' | 'announcement' | 'system';
  referenceId?: string;
  referenceType?: string;
  isRead: boolean;
  scheduledFor?: Date;
  sentAt?: Date;
  createdAt: Date;
}

export interface Announcement {
  id: string;
  teamId: string;
  title: string;
  content: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  createdBy: string;
  expiresAt?: Date;
  isActive: boolean;
  createdAt: Date;
}

export class CommunicationService {
  // Mock data storage - in a real app, this would be in the database
  private messages: Message[] = [
    {
      id: 'msg_1',
      teamId: 'team_1',
      senderId: 'coach_1',
      senderName: 'Coach Johnson',
      senderRole: 'coach',
      messageType: 'text',
      content: 'Great practice today everyone! Remember to work on your first touch.',
      isUrgent: false,
      createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
      readBy: ['player_1', 'player_2']
    },
    {
      id: 'msg_2',
      teamId: 'team_1',
      senderId: 'coach_1',
      senderName: 'Coach Johnson',
      senderRole: 'coach',
      messageType: 'announcement',
      content: 'Game this Saturday at 10 AM - Main Field. Be there 30 minutes early!',
      isUrgent: true,
      createdAt: new Date(Date.now() - 30 * 60 * 1000), // 30 minutes ago
      readBy: ['player_1']
    }
  ];

  private notifications: Notification[] = [
    {
      id: 'notif_1',
      userId: 'player_1',
      title: 'Practice Reminder',
      message: 'Practice starts in 1 hour at Main Field',
      type: 'practice_reminder',
      referenceId: 'practice_1',
      referenceType: 'practice',
      isRead: false,
      scheduledFor: new Date(Date.now() + 60 * 60 * 1000), // 1 hour from now
      createdAt: new Date()
    },
    {
      id: 'notif_2',
      userId: 'player_1',
      title: 'Achievement Unlocked!',
      message: 'You earned the "First Goal" badge!',
      type: 'achievement',
      referenceId: 'badge_1',
      referenceType: 'badge',
      isRead: true,
      sentAt: new Date(),
      createdAt: new Date()
    }
  ];

  private announcements: Announcement[] = [
    {
      id: 'ann_1',
      teamId: 'team_1',
      title: 'New Season Starts',
      content: 'Welcome to the new soccer season! We have an exciting year ahead with new challenges and tournaments.',
      priority: 'high',
      createdBy: 'coach_1',
      isActive: true,
      createdAt: new Date()
    }
  ];

  /**
   * Get messages for a team
   */
  async getTeamMessages(teamId: string, limit: number = 50): Promise<Message[]> {
    try {
      const teamMessages = this.messages
        .filter(msg => msg.teamId === teamId)
        .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
        .slice(0, limit);

      logger.info(`Retrieved ${teamMessages.length} messages for team: ${teamId}`);
      return teamMessages;
    } catch (error) {
      logger.error('Error getting team messages:', error);
      throw error;
    }
  }

  /**
   * Send a message to a team
   */
  async sendMessage(
    teamId: string,
    senderId: string,
    senderName: string,
    senderRole: string,
    content: string,
    messageType: 'text' | 'image' | 'video' | 'announcement' = 'text',
    attachmentUrl?: string,
    isUrgent: boolean = false
  ): Promise<Message> {
    try {
      const newMessage: Message = {
        id: `msg_${Date.now()}`,
        teamId,
        senderId,
        senderName,
        senderRole,
        messageType,
        content,
        attachmentUrl,
        isUrgent,
        createdAt: new Date(),
        readBy: []
      };

      this.messages.push(newMessage);

      // Create notifications for urgent messages
      if (isUrgent) {
        await this.createNotificationsForTeam(
          teamId,
          'Urgent Team Message',
          `New message from ${senderName}: ${content.substring(0, 100)}...`,
          'announcement',
          newMessage.id,
          'message'
        );
      }

      logger.info(`Message sent to team: ${teamId} by ${senderName}`);
      return newMessage;
    } catch (error) {
      logger.error('Error sending message:', error);
      throw error;
    }
  }

  /**
   * Mark message as read
   */
  async markMessageAsRead(messageId: string, userId: string): Promise<boolean> {
    try {
      const message = this.messages.find(msg => msg.id === messageId);
      if (!message) {
        return false;
      }

      if (!message.readBy) {
        message.readBy = [];
      }

      if (!message.readBy.includes(userId)) {
        message.readBy.push(userId);
      }

      logger.info(`Message ${messageId} marked as read by user: ${userId}`);
      return true;
    } catch (error) {
      logger.error('Error marking message as read:', error);
      throw error;
    }
  }

  /**
   * Get notifications for a user
   */
  async getUserNotifications(userId: string, unreadOnly: boolean = false): Promise<Notification[]> {
    try {
      let notifications = this.notifications.filter(notif => notif.userId === userId);

      if (unreadOnly) {
        notifications = notifications.filter(notif => !notif.isRead);
      }

      notifications.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());

      logger.info(`Retrieved ${notifications.length} notifications for user: ${userId}`);
      return notifications;
    } catch (error) {
      logger.error('Error getting user notifications:', error);
      throw error;
    }
  }

  /**
   * Create a notification for a user
   */
  async createNotification(
    userId: string,
    title: string,
    message: string,
    type: Notification['type'],
    referenceId?: string,
    referenceType?: string,
    scheduledFor?: Date
  ): Promise<Notification> {
    try {
      const notification: Notification = {
        id: `notif_${Date.now()}`,
        userId,
        title,
        message,
        type,
        referenceId,
        referenceType,
        isRead: false,
        scheduledFor,
        createdAt: new Date()
      };

      if (!scheduledFor || scheduledFor <= new Date()) {
        notification.sentAt = new Date();
      }

      this.notifications.push(notification);

      logger.info(`Notification created for user: ${userId} - ${title}`);
      return notification;
    } catch (error) {
      logger.error('Error creating notification:', error);
      throw error;
    }
  }

  /**
   * Create notifications for entire team
   */
  async createNotificationsForTeam(
    teamId: string,
    title: string,
    message: string,
    type: Notification['type'],
    referenceId?: string,
    referenceType?: string
  ): Promise<Notification[]> {
    try {
      // In a real app, you'd get all team members from the database
      const teamMembers = ['player_1', 'player_2', 'player_3', 'parent_1'];

      const notifications = await Promise.all(
        teamMembers.map(memberId =>
          this.createNotification(memberId, title, message, type, referenceId, referenceType)
        )
      );

      logger.info(`Created ${notifications.length} notifications for team: ${teamId}`);
      return notifications;
    } catch (error) {
      logger.error('Error creating team notifications:', error);
      throw error;
    }
  }

  /**
   * Mark notification as read
   */
  async markNotificationAsRead(notificationId: string, userId: string): Promise<boolean> {
    try {
      const notification = this.notifications.find(
        notif => notif.id === notificationId && notif.userId === userId
      );

      if (!notification) {
        return false;
      }

      notification.isRead = true;

      logger.info(`Notification ${notificationId} marked as read by user: ${userId}`);
      return true;
    } catch (error) {
      logger.error('Error marking notification as read:', error);
      throw error;
    }
  }

  /**
   * Get active announcements for a team
   */
  async getTeamAnnouncements(teamId: string): Promise<Announcement[]> {
    try {
      const now = new Date();
      const activeAnnouncements = this.announcements.filter(
        ann => ann.teamId === teamId &&
               ann.isActive &&
               (!ann.expiresAt || ann.expiresAt > now)
      );

      logger.info(`Retrieved ${activeAnnouncements.length} announcements for team: ${teamId}`);
      return activeAnnouncements;
    } catch (error) {
      logger.error('Error getting team announcements:', error);
      throw error;
    }
  }

  /**
   * Create a team announcement
   */
  async createAnnouncement(
    teamId: string,
    title: string,
    content: string,
    priority: Announcement['priority'],
    createdBy: string,
    expiresAt?: Date
  ): Promise<Announcement> {
    try {
      const announcement: Announcement = {
        id: `ann_${Date.now()}`,
        teamId,
        title,
        content,
        priority,
        createdBy,
        expiresAt,
        isActive: true,
        createdAt: new Date()
      };

      this.announcements.push(announcement);

      // Create notifications for all team members
      await this.createNotificationsForTeam(
        teamId,
        `New Announcement: ${title}`,
        content,
        'announcement',
        announcement.id,
        'announcement'
      );

      logger.info(`Announcement created for team: ${teamId} - ${title}`);
      return announcement;
    } catch (error) {
      logger.error('Error creating announcement:', error);
      throw error;
    }
  }

  /**
   * Send practice reminder to team
   */
  async sendPracticeReminder(
    teamId: string,
    practiceId: string,
    practiceTitle: string,
    scheduledTime: Date,
    location: string
  ): Promise<void> {
    try {
      const reminderTime = new Date(scheduledTime.getTime() - 60 * 60 * 1000); // 1 hour before

      await this.createNotificationsForTeam(
        teamId,
        'Practice Reminder',
        `${practiceTitle} starts at ${scheduledTime.toLocaleTimeString()} at ${location}`,
        'practice_reminder',
        practiceId,
        'practice'
      );

      logger.info(`Practice reminder scheduled for team: ${teamId}, practice: ${practiceId}`);
    } catch (error) {
      logger.error('Error sending practice reminder:', error);
      throw error;
    }
  }

  /**
   * Send game reminder to team
   */
  async sendGameReminder(
    teamId: string,
    gameId: string,
    gameTitle: string,
    scheduledTime: Date,
    location: string,
    opponent: string
  ): Promise<void> {
    try {
      const reminderTime = new Date(scheduledTime.getTime() - 2 * 60 * 60 * 1000); // 2 hours before

      await this.createNotificationsForTeam(
        teamId,
        'Game Reminder',
        `${gameTitle} vs ${opponent} starts at ${scheduledTime.toLocaleTimeString()} at ${location}`,
        'game_update',
        gameId,
        'game'
      );

      logger.info(`Game reminder scheduled for team: ${teamId}, game: ${gameId}`);
    } catch (error) {
      logger.error('Error sending game reminder:', error);
      throw error;
    }
  }

  /**
   * Send achievement notification
   */
  async sendAchievementNotification(
    playerId: string,
    playerName: string,
    badgeName: string,
    badgeId: string
  ): Promise<void> {
    try {
      await this.createNotification(
        playerId,
        'Achievement Unlocked! 🏆',
        `Congratulations ${playerName}! You've earned the "${badgeName}" badge!`,
        'achievement',
        badgeId,
        'badge'
      );

      logger.info(`Achievement notification sent to player: ${playerId} for badge: ${badgeName}`);
    } catch (error) {
      logger.error('Error sending achievement notification:', error);
      throw error;
    }
  }

  /**
   * Get unread message count for user
   */
  async getUnreadCount(userId: string): Promise<{ messages: number; notifications: number }> {
    try {
      // In a real app, you'd filter by user's teams
      const unreadMessages = this.messages.filter(msg =>
        !msg.readBy?.includes(userId)
      ).length;

      const unreadNotifications = this.notifications.filter(notif =>
        notif.userId === userId && !notif.isRead
      ).length;

      return {
        messages: unreadMessages,
        notifications: unreadNotifications
      };
    } catch (error) {
      logger.error('Error getting unread count:', error);
      throw error;
    }
  }

  /**
   * Clean up old messages and notifications
   */
  async cleanupOldData(): Promise<void> {
    try {
      const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

      // Remove old messages
      this.messages = this.messages.filter(msg => msg.createdAt > thirtyDaysAgo);

      // Remove old notifications
      this.notifications = this.notifications.filter(notif => notif.createdAt > thirtyDaysAgo);

      // Deactivate expired announcements
      this.announcements.forEach(ann => {
        if (ann.expiresAt && ann.expiresAt <= new Date()) {
          ann.isActive = false;
        }
      });

      logger.info('Cleaned up old communication data');
    } catch (error) {
      logger.error('Error cleaning up old data:', error);
      throw error;
    }
  }
}