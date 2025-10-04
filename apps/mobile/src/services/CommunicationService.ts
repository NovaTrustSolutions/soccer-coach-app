import { apiService } from './ApiService';

export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  senderName: string;
  senderAvatar?: string;
  content: string;
  type: 'text' | 'image' | 'video' | 'file' | 'system' | 'drill' | 'game' | 'achievement';
  metadata?: {
    fileUrl?: string;
    fileName?: string;
    fileSize?: number;
    imageDimensions?: {
      width: number;
      height: number;
    };
    drillId?: string;
    gameId?: string;
    achievementId?: string;
  };
  replyToId?: string;
  replyTo?: Message;
  reactions: MessageReaction[];
  isEdited: boolean;
  editedAt?: string;
  readBy: {
    userId: string;
    readAt: string;
  }[];
  createdAt: string;
  updatedAt: string;
}

export interface MessageReaction {
  emoji: string;
  userId: string;
  userName: string;
  createdAt: string;
}

export interface Conversation {
  id: string;
  type: 'direct' | 'group' | 'team' | 'announcement';
  title?: string;
  description?: string;
  participants: ConversationParticipant[];
  lastMessage?: Message;
  unreadCount: number;
  isPinned: boolean;
  isMuted: boolean;
  settings: {
    allowInvites: boolean;
    allowFileSharing: boolean;
    allowReactions: boolean;
    messageRetention: number; // days
  };
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface ConversationParticipant {
  userId: string;
  userName: string;
  avatar?: string;
  role: 'admin' | 'moderator' | 'member';
  joinedAt: string;
  lastSeen?: string;
  isOnline: boolean;
}

export interface Notification {
  id: string;
  recipientId: string;
  type: 'message' | 'mention' | 'achievement' | 'game' | 'team' | 'system' | 'reminder';
  title: string;
  content: string;
  data?: {
    conversationId?: string;
    messageId?: string;
    gameId?: string;
    teamId?: string;
    achievementId?: string;
    drillId?: string;
  };
  isRead: boolean;
  readAt?: string;
  priority: 'low' | 'normal' | 'high' | 'urgent';
  expiresAt?: string;
  createdAt: string;
}

export interface CreateMessageData {
  conversationId: string;
  content: string;
  type?: Message['type'];
  metadata?: Message['metadata'];
  replyToId?: string;
}

export interface CreateConversationData {
  type: Conversation['type'];
  participantIds: string[];
  title?: string;
  description?: string;
  settings?: Partial<Conversation['settings']>;
}

export interface NotificationFilter {
  type?: Notification['type'];
  isRead?: boolean;
  priority?: Notification['priority'];
  dateFrom?: string;
  dateTo?: string;
  sortBy?: 'createdAt' | 'priority' | 'type';
  sortOrder?: 'asc' | 'desc';
}

export interface ConversationFilter {
  type?: Conversation['type'];
  participantId?: string;
  search?: string;
  isPinned?: boolean;
  sortBy?: 'lastMessage' | 'createdAt' | 'title' | 'unreadCount';
  sortOrder?: 'asc' | 'desc';
}

export class CommunicationService {
  async getConversations(filter?: ConversationFilter): Promise<{
    conversations: Conversation[];
    totalUnread: number;
    pagination: {
      currentPage: number;
      totalPages: number;
      totalConversations: number;
      hasNext: boolean;
      hasPrev: boolean;
    };
  }> {
    try {
      const params = new URLSearchParams();

      if (filter) {
        Object.entries(filter).forEach(([key, value]) => {
          if (value !== undefined && value !== null) {
            params.append(key, value.toString());
          }
        });
      }

      const queryString = params.toString();
      const endpoint = `/conversations${queryString ? `?${queryString}` : ''}`;

      const response = await apiService.get<{
        conversations: Conversation[];
        totalUnread: number;
        pagination: any;
      }>(endpoint);

      if (response.success && response.data) {
        return response.data;
      } else {
        throw new Error(response.message || 'Failed to load conversations');
      }
    } catch (error: any) {
      throw new Error(apiService.handleError(error).message);
    }
  }

  async getConversationById(id: string): Promise<Conversation> {
    try {
      const response = await apiService.get<{ conversation: Conversation }>(`/conversations/${id}`);

      if (response.success && response.data) {
        return response.data.conversation;
      } else {
        throw new Error(response.message || 'Failed to load conversation');
      }
    } catch (error: any) {
      throw new Error(apiService.handleError(error).message);
    }
  }

  async getConversationMessages(
    conversationId: string,
    page: number = 1,
    limit: number = 50
  ): Promise<{
    messages: Message[];
    pagination: {
      currentPage: number;
      totalPages: number;
      totalMessages: number;
      hasNext: boolean;
      hasPrev: boolean;
    };
  }> {
    try {
      const response = await apiService.get<{
        messages: Message[];
        pagination: any;
      }>(`/conversations/${conversationId}/messages?page=${page}&limit=${limit}`);

      if (response.success && response.data) {
        return response.data;
      } else {
        throw new Error(response.message || 'Failed to load messages');
      }
    } catch (error: any) {
      throw new Error(apiService.handleError(error).message);
    }
  }

  async createConversation(conversationData: CreateConversationData): Promise<Conversation> {
    try {
      const response = await apiService.post<{ conversation: Conversation }>('/conversations', conversationData);

      if (response.success && response.data) {
        return response.data.conversation;
      } else {
        throw new Error(response.message || 'Failed to create conversation');
      }
    } catch (error: any) {
      throw new Error(apiService.handleError(error).message);
    }
  }

  async sendMessage(messageData: CreateMessageData): Promise<Message> {
    try {
      const response = await apiService.post<{ message: Message }>('/messages', messageData);

      if (response.success && response.data) {
        return response.data.message;
      } else {
        throw new Error(response.message || 'Failed to send message');
      }
    } catch (error: any) {
      throw new Error(apiService.handleError(error).message);
    }
  }

  async editMessage(messageId: string, content: string): Promise<Message> {
    try {
      const response = await apiService.put<{ message: Message }>(`/messages/${messageId}`, { content });

      if (response.success && response.data) {
        return response.data.message;
      } else {
        throw new Error(response.message || 'Failed to edit message');
      }
    } catch (error: any) {
      throw new Error(apiService.handleError(error).message);
    }
  }

  async deleteMessage(messageId: string): Promise<void> {
    try {
      const response = await apiService.delete(`/messages/${messageId}`);

      if (!response.success) {
        throw new Error(response.message || 'Failed to delete message');
      }
    } catch (error: any) {
      throw new Error(apiService.handleError(error).message);
    }
  }

  async addReaction(messageId: string, emoji: string): Promise<void> {
    try {
      const response = await apiService.post(`/messages/${messageId}/reactions`, { emoji });

      if (!response.success) {
        throw new Error(response.message || 'Failed to add reaction');
      }
    } catch (error: any) {
      throw new Error(apiService.handleError(error).message);
    }
  }

  async removeReaction(messageId: string, emoji: string): Promise<void> {
    try {
      const response = await apiService.delete(`/messages/${messageId}/reactions/${encodeURIComponent(emoji)}`);

      if (!response.success) {
        throw new Error(response.message || 'Failed to remove reaction');
      }
    } catch (error: any) {
      throw new Error(apiService.handleError(error).message);
    }
  }

  async markConversationAsRead(conversationId: string): Promise<void> {
    try {
      const response = await apiService.post(`/conversations/${conversationId}/read`);

      if (!response.success) {
        throw new Error(response.message || 'Failed to mark conversation as read');
      }
    } catch (error: any) {
      throw new Error(apiService.handleError(error).message);
    }
  }

  async markMessageAsRead(messageId: string): Promise<void> {
    try {
      const response = await apiService.post(`/messages/${messageId}/read`);

      if (!response.success) {
        throw new Error(response.message || 'Failed to mark message as read');
      }
    } catch (error: any) {
      throw new Error(apiService.handleError(error).message);
    }
  }

  async pinConversation(conversationId: string, pin: boolean = true): Promise<void> {
    try {
      const response = await apiService.post(`/conversations/${conversationId}/pin`, { pin });

      if (!response.success) {
        throw new Error(response.message || 'Failed to pin conversation');
      }
    } catch (error: any) {
      throw new Error(apiService.handleError(error).message);
    }
  }

  async muteConversation(conversationId: string, mute: boolean = true): Promise<void> {
    try {
      const response = await apiService.post(`/conversations/${conversationId}/mute`, { mute });

      if (!response.success) {
        throw new Error(response.message || 'Failed to mute conversation');
      }
    } catch (error: any) {
      throw new Error(apiService.handleError(error).message);
    }
  }

  async addParticipant(conversationId: string, userId: string, role: ConversationParticipant['role'] = 'member'): Promise<void> {
    try {
      const response = await apiService.post(`/conversations/${conversationId}/participants`, { userId, role });

      if (!response.success) {
        throw new Error(response.message || 'Failed to add participant');
      }
    } catch (error: any) {
      throw new Error(apiService.handleError(error).message);
    }
  }

  async removeParticipant(conversationId: string, userId: string): Promise<void> {
    try {
      const response = await apiService.delete(`/conversations/${conversationId}/participants/${userId}`);

      if (!response.success) {
        throw new Error(response.message || 'Failed to remove participant');
      }
    } catch (error: any) {
      throw new Error(apiService.handleError(error).message);
    }
  }

  async updateParticipantRole(conversationId: string, userId: string, role: ConversationParticipant['role']): Promise<void> {
    try {
      const response = await apiService.put(`/conversations/${conversationId}/participants/${userId}/role`, { role });

      if (!response.success) {
        throw new Error(response.message || 'Failed to update participant role');
      }
    } catch (error: any) {
      throw new Error(apiService.handleError(error).message);
    }
  }

  async getNotifications(filter?: NotificationFilter): Promise<{
    notifications: Notification[];
    unreadCount: number;
    pagination: {
      currentPage: number;
      totalPages: number;
      totalNotifications: number;
      hasNext: boolean;
      hasPrev: boolean;
    };
  }> {
    try {
      const params = new URLSearchParams();

      if (filter) {
        Object.entries(filter).forEach(([key, value]) => {
          if (value !== undefined && value !== null) {
            params.append(key, value.toString());
          }
        });
      }

      const queryString = params.toString();
      const endpoint = `/notifications${queryString ? `?${queryString}` : ''}`;

      const response = await apiService.get<{
        notifications: Notification[];
        unreadCount: number;
        pagination: any;
      }>(endpoint);

      if (response.success && response.data) {
        return response.data;
      } else {
        throw new Error(response.message || 'Failed to load notifications');
      }
    } catch (error: any) {
      throw new Error(apiService.handleError(error).message);
    }
  }

  async markNotificationAsRead(notificationId: string): Promise<void> {
    try {
      const response = await apiService.post(`/notifications/${notificationId}/read`);

      if (!response.success) {
        throw new Error(response.message || 'Failed to mark notification as read');
      }
    } catch (error: any) {
      throw new Error(apiService.handleError(error).message);
    }
  }

  async markAllNotificationsAsRead(): Promise<void> {
    try {
      const response = await apiService.post('/notifications/read-all');

      if (!response.success) {
        throw new Error(response.message || 'Failed to mark all notifications as read');
      }
    } catch (error: any) {
      throw new Error(apiService.handleError(error).message);
    }
  }

  async deleteNotification(notificationId: string): Promise<void> {
    try {
      const response = await apiService.delete(`/notifications/${notificationId}`);

      if (!response.success) {
        throw new Error(response.message || 'Failed to delete notification');
      }
    } catch (error: any) {
      throw new Error(apiService.handleError(error).message);
    }
  }

  async createSystemNotification(
    recipientIds: string[],
    title: string,
    content: string,
    type: Notification['type'] = 'system',
    priority: Notification['priority'] = 'normal',
    data?: Notification['data']
  ): Promise<void> {
    try {
      const response = await apiService.post('/notifications/system', {
        recipientIds,
        title,
        content,
        type,
        priority,
        data,
      });

      if (!response.success) {
        throw new Error(response.message || 'Failed to create system notification');
      }
    } catch (error: any) {
      throw new Error(apiService.handleError(error).message);
    }
  }

  // Utility methods
  getConversationTitle(conversation: Conversation): string {
    if (conversation.title) return conversation.title;

    if (conversation.type === 'direct') {
      const otherParticipant = conversation.participants.find(p => p.userId !== 'current-user');
      return otherParticipant?.userName || 'Direct Message';
    }

    if (conversation.type === 'team') {
      return 'Team Chat';
    }

    return 'Group Chat';
  }

  getNotificationIcon(type: Notification['type']): string {
    switch (type) {
      case 'message': return '💬';
      case 'mention': return '@';
      case 'achievement': return '🏆';
      case 'game': return '⚽';
      case 'team': return '👥';
      case 'system': return '🔔';
      case 'reminder': return '⏰';
      default: return '📢';
    }
  }

  getNotificationColor(type: Notification['type']): string {
    switch (type) {
      case 'message': return '#3B82F6'; // Blue
      case 'mention': return '#EF4444'; // Red
      case 'achievement': return '#F59E0B'; // Gold
      case 'game': return '#10B981'; // Green
      case 'team': return '#8B5CF6'; // Purple
      case 'system': return '#6B7280'; // Gray
      case 'reminder': return '#F59E0B'; // Orange
      default: return '#6B7280';
    }
  }

  formatMessageTime(timestamp: string): string {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffMins < 1) return 'now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;

    return date.toLocaleDateString();
  }

  truncateMessage(content: string, maxLength: number = 50): string {
    if (content.length <= maxLength) return content;
    return content.substring(0, maxLength - 3) + '...';
  }

  getUnreadBadge(count: number): string {
    if (count === 0) return '';
    if (count > 99) return '99+';
    return count.toString();
  }
}

export const communicationService = new CommunicationService();