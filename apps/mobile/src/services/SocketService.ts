/**
 * Socket.io Service for Real-time Features
 *
 * Note: This service requires the socket.io-client package to be installed.
 * For now, this provides a mock implementation that can be replaced when dependencies are available.
 *
 * To enable real-time features:
 * 1. Install socket.io-client: npm install socket.io-client
 * 2. Uncomment the real implementation below
 * 3. Remove the mock implementation
 */

export interface SocketEventData {
  id: string;
  type: string;
  data: any;
  timestamp: string;
  userId?: string;
  teamId?: string;
}

export interface RealTimeNotification {
  id: string;
  type: 'achievement' | 'challenge' | 'message' | 'game' | 'team' | 'system';
  title: string;
  message: string;
  data?: any;
  priority: 'low' | 'normal' | 'high';
  sound?: string;
  vibration?: boolean;
}

export type SocketEventHandler = (data: any) => void;

export class SocketService {
  private isConnected: boolean = false;
  private reconnectAttempts: number = 0;
  private maxReconnectAttempts: number = 5;
  private eventListeners: Map<string, SocketEventHandler[]> = new Map();

  constructor() {
    // Mock implementation - replace with actual socket.io when package is installed
    console.log('SocketService initialized (mock implementation)');
  }

  async connect(token?: string): Promise<void> {
    // Mock implementation
    console.log('SocketService connect called (mock)');
  }

  disconnect(): void {
    // Mock implementation
    console.log('SocketService disconnect called (mock)');
  }

  on(event: string, handler: SocketEventHandler): void {
    if (!this.eventListeners.has(event)) {
      this.eventListeners.set(event, []);
    }
    this.eventListeners.get(event)!.push(handler);
  }

  off(event: string, handler?: SocketEventHandler): void {
    if (!this.eventListeners.has(event)) return;

    if (handler) {
      const handlers = this.eventListeners.get(event)!;
      const index = handlers.indexOf(handler);
      if (index > -1) {
        handlers.splice(index, 1);
      }
    } else {
      this.eventListeners.delete(event);
    }
  }

  isSocketConnected(): boolean {
    return this.isConnected;
  }

  getConnectionStatus(): {
    connected: boolean;
    reconnectAttempts: number;
  } {
    return {
      connected: this.isConnected,
      reconnectAttempts: this.reconnectAttempts,
    };
  }

  // Mock methods for real-time features
  sendMessage(conversationId: string, content: string, type: string = 'text', metadata?: any): void {
    console.log('Mock sendMessage:', { conversationId, content, type });
  }

  joinConversation(conversationId: string): void {
    console.log('Mock joinConversation:', conversationId);
  }

  leaveConversation(conversationId: string): void {
    console.log('Mock leaveConversation:', conversationId);
  }

  joinGame(gameId: string): void {
    console.log('Mock joinGame:', gameId);
  }

  leaveGame(gameId: string): void {
    console.log('Mock leaveGame:', gameId);
  }

  joinTeam(teamId: string): void {
    console.log('Mock joinTeam:', teamId);
  }

  leaveTeam(teamId: string): void {
    console.log('Mock leaveTeam:', teamId);
  }

  updatePresence(status: 'online' | 'away' | 'busy' | 'offline'): void {
    console.log('Mock updatePresence:', status);
  }
}
