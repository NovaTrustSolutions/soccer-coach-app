import { apiService } from './ApiService';
import { authService } from './AuthService';
import { playerService } from './PlayerService';
import { progressService } from './ProgressService';
import { teamService } from './TeamService';
import { drillService } from './DrillService';
import { matchdayService } from './MatchdayService';
import { communicationService } from './CommunicationService';
import { challengeService } from './ChallengeService';
import { MMKV } from 'react-native-mmkv';

const storage = new MMKV();

export interface SyncMetadata {
  lastSyncTimestamp: number;
  deviceId: string;
  platform: 'mobile' | 'web';
  version: string;
  userAgent?: string;
}

export interface SyncConflict {
  id: string;
  entityType: 'player' | 'team' | 'game' | 'progress' | 'message' | 'challenge';
  entityId: string;
  localData: any;
  remoteData: any;
  conflictType: 'version_mismatch' | 'concurrent_edit' | 'deleted_locally' | 'deleted_remotely';
  resolution?: 'local_wins' | 'remote_wins' | 'merge' | 'manual';
  resolvedAt?: string;
}

export interface SyncResult {
  success: boolean;
  syncedEntities: {
    players: number;
    teams: number;
    games: number;
    progress: number;
    messages: number;
    challenges: number;
    drills: number;
  };
  conflicts: SyncConflict[];
  errors: string[];
  duration: number;
  timestamp: string;
}

export interface DataSnapshot {
  players: any[];
  teams: any[];
  games: any[];
  progress: any[];
  messages: any[];
  challenges: any[];
  drills: any[];
  metadata: SyncMetadata;
}

export class CrossPlatformSyncService {
  private readonly SYNC_METADATA_KEY = 'sync_metadata';
  private readonly LAST_SNAPSHOT_KEY = 'last_snapshot';
  private readonly CONFLICTS_KEY = 'sync_conflicts';
  private readonly OFFLINE_QUEUE_KEY = 'offline_actions';

  private deviceId: string;
  private isOnline: boolean = true;
  private syncInProgress: boolean = false;

  constructor() {
    this.deviceId = this.generateDeviceId();
    this.initializeSyncService();
  }

  private generateDeviceId(): string {
    let deviceId = storage.getString('device_id');
    if (!deviceId) {
      deviceId = `mobile_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      storage.set('device_id', deviceId);
    }
    return deviceId;
  }

  private async initializeSyncService(): Promise<void> {
    // Load last sync metadata
    const lastSync = await this.getLastSyncMetadata();

    // Check if auto-sync should be enabled
    const autoSyncEnabled = storage.getBoolean('auto_sync_enabled') ?? true;

    if (autoSyncEnabled && this.isOnline) {
      // Perform initial sync if it's been more than 1 hour
      const timeSinceLastSync = lastSync ? Date.now() - lastSync.lastSyncTimestamp : Infinity;
      const oneHour = 60 * 60 * 1000;

      if (timeSinceLastSync > oneHour) {
        this.performFullSync();
      }
    }
  }

  async performFullSync(): Promise<SyncResult> {
    if (this.syncInProgress) {
      throw new Error('Sync already in progress');
    }

    const startTime = Date.now();
    this.syncInProgress = true;

    try {
      // Check authentication
      const isAuthenticated = await authService.isAuthenticated();
      if (!isAuthenticated) {
        throw new Error('User not authenticated');
      }

      const result: SyncResult = {
        success: false,
        syncedEntities: {
          players: 0,
          teams: 0,
          games: 0,
          progress: 0,
          messages: 0,
          challenges: 0,
          drills: 0,
        },
        conflicts: [],
        errors: [],
        duration: 0,
        timestamp: new Date().toISOString(),
      };

      // Sync user profile and authentication state
      await this.syncUserProfile();

      // Sync players data
      result.syncedEntities.players = await this.syncPlayersData();

      // Sync teams data
      result.syncedEntities.teams = await this.syncTeamsData();

      // Sync games data
      result.syncedEntities.games = await this.syncGamesData();

      // Sync progress data
      result.syncedEntities.progress = await this.syncProgressData();

      // Sync messages and communications
      result.syncedEntities.messages = await this.syncMessagesData();

      // Sync challenges data
      result.syncedEntities.challenges = await this.syncChallengesData();

      // Sync drills data
      result.syncedEntities.drills = await this.syncDrillsData();

      // Handle conflicts
      result.conflicts = await this.resolveSyncConflicts();

      // Update sync metadata
      await this.updateSyncMetadata();

      // Clear offline queue if sync was successful
      if (result.errors.length === 0) {
        await this.clearOfflineQueue();
      }

      result.success = result.errors.length === 0;
      result.duration = Date.now() - startTime;

      return result;
    } catch (error: any) {
      console.error('Full sync failed:', error);
      throw new Error(`Sync failed: ${error.message}`);
    } finally {
      this.syncInProgress = false;
    }
  }

  async performIncrementalSync(): Promise<SyncResult> {
    if (this.syncInProgress) {
      throw new Error('Sync already in progress');
    }

    const startTime = Date.now();
    this.syncInProgress = true;

    try {
      const lastSync = await this.getLastSyncMetadata();
      if (!lastSync) {
        // No previous sync, perform full sync
        return this.performFullSync();
      }

      const result: SyncResult = {
        success: false,
        syncedEntities: {
          players: 0,
          teams: 0,
          games: 0,
          progress: 0,
          messages: 0,
          challenges: 0,
          drills: 0,
        },
        conflicts: [],
        errors: [],
        duration: 0,
        timestamp: new Date().toISOString(),
      };

      // Sync only data that has changed since last sync
      const sinceTimestamp = new Date(lastSync.lastSyncTimestamp).toISOString();

      // Incremental sync for each entity type
      result.syncedEntities.players = await this.syncPlayersData(sinceTimestamp);
      result.syncedEntities.teams = await this.syncTeamsData(sinceTimestamp);
      result.syncedEntities.games = await this.syncGamesData(sinceTimestamp);
      result.syncedEntities.progress = await this.syncProgressData(sinceTimestamp);
      result.syncedEntities.messages = await this.syncMessagesData(sinceTimestamp);
      result.syncedEntities.challenges = await this.syncChallengesData(sinceTimestamp);
      result.syncedEntities.drills = await this.syncDrillsData(sinceTimestamp);

      // Update sync metadata
      await this.updateSyncMetadata();

      result.success = result.errors.length === 0;
      result.duration = Date.now() - startTime;

      return result;
    } catch (error: any) {
      console.error('Incremental sync failed:', error);
      throw new Error(`Incremental sync failed: ${error.message}`);
    } finally {
      this.syncInProgress = false;
    }
  }

  async forceSyncEntity(entityType: string, entityId: string): Promise<void> {
    try {
      switch (entityType) {
        case 'player':
          await this.syncSinglePlayer(entityId);
          break;
        case 'team':
          await this.syncSingleTeam(entityId);
          break;
        case 'game':
          await this.syncSingleGame(entityId);
          break;
        case 'progress':
          await this.syncSingleProgressRecord(entityId);
          break;
        default:
          throw new Error(`Unsupported entity type: ${entityType}`);
      }
    } catch (error: any) {
      console.error(`Force sync failed for ${entityType} ${entityId}:`, error);
      throw error;
    }
  }

  // Private sync methods for each entity type
  private async syncUserProfile(): Promise<void> {
    try {
      // Get latest user profile from server
      const serverProfile = await authService.getCurrentUser();
      if (serverProfile) {
        // Update local storage with server data
        await this.updateLocalUserProfile(serverProfile);
      }
    } catch (error) {
      console.error('Failed to sync user profile:', error);
      throw error;
    }
  }

  private async syncPlayersData(since?: string): Promise<number> {
    try {
      let syncedCount = 0;

      // Get players from server
      const serverResponse = await apiService.get('/players?since=' + (since || ''));
      if (serverResponse.success && serverResponse.data) {
        const serverPlayers = serverResponse.data.players || [];

        // Update local players data
        for (const player of serverPlayers) {
          await this.updateLocalPlayer(player);
          syncedCount++;
        }
      }

      return syncedCount;
    } catch (error) {
      console.error('Failed to sync players data:', error);
      throw error;
    }
  }

  private async syncTeamsData(since?: string): Promise<number> {
    try {
      let syncedCount = 0;

      const serverResponse = await apiService.get('/teams?since=' + (since || ''));
      if (serverResponse.success && serverResponse.data) {
        const serverTeams = serverResponse.data.teams || [];

        for (const team of serverTeams) {
          await this.updateLocalTeam(team);
          syncedCount++;
        }
      }

      return syncedCount;
    } catch (error) {
      console.error('Failed to sync teams data:', error);
      throw error;
    }
  }

  private async syncGamesData(since?: string): Promise<number> {
    try {
      let syncedCount = 0;

      const serverResponse = await apiService.get('/games?since=' + (since || ''));
      if (serverResponse.success && serverResponse.data) {
        const serverGames = serverResponse.data.games || [];

        for (const game of serverGames) {
          await this.updateLocalGame(game);
          syncedCount++;
        }
      }

      return syncedCount;
    } catch (error) {
      console.error('Failed to sync games data:', error);
      throw error;
    }
  }

  private async syncProgressData(since?: string): Promise<number> {
    try {
      let syncedCount = 0;

      const serverResponse = await apiService.get('/progress?since=' + (since || ''));
      if (serverResponse.success && serverResponse.data) {
        const serverProgress = serverResponse.data.progress || [];

        for (const progress of serverProgress) {
          await this.updateLocalProgress(progress);
          syncedCount++;
        }
      }

      return syncedCount;
    } catch (error) {
      console.error('Failed to sync progress data:', error);
      throw error;
    }
  }

  private async syncMessagesData(since?: string): Promise<number> {
    try {
      let syncedCount = 0;

      const serverResponse = await apiService.get('/conversations?since=' + (since || ''));
      if (serverResponse.success && serverResponse.data) {
        const conversations = serverResponse.data.conversations || [];

        for (const conversation of conversations) {
          await this.updateLocalConversation(conversation);
          syncedCount++;
        }
      }

      return syncedCount;
    } catch (error) {
      console.error('Failed to sync messages data:', error);
      throw error;
    }
  }

  private async syncChallengesData(since?: string): Promise<number> {
    try {
      let syncedCount = 0;

      const serverResponse = await apiService.get('/challenges?since=' + (since || ''));
      if (serverResponse.success && serverResponse.data) {
        const challenges = serverResponse.data.challenges || [];

        for (const challenge of challenges) {
          await this.updateLocalChallenge(challenge);
          syncedCount++;
        }
      }

      return syncedCount;
    } catch (error) {
      console.error('Failed to sync challenges data:', error);
      throw error;
    }
  }

  private async syncDrillsData(since?: string): Promise<number> {
    try {
      let syncedCount = 0;

      const serverResponse = await apiService.get('/drills?since=' + (since || ''));
      if (serverResponse.success && serverResponse.data) {
        const drills = serverResponse.data.drills || [];

        for (const drill of drills) {
          await this.updateLocalDrill(drill);
          syncedCount++;
        }
      }

      return syncedCount;
    } catch (error) {
      console.error('Failed to sync drills data:', error);
      throw error;
    }
  }

  // Individual entity sync methods
  private async syncSinglePlayer(playerId: string): Promise<void> {
    try {
      const serverPlayer = await playerService.getPlayerById(playerId);
      await this.updateLocalPlayer(serverPlayer);
    } catch (error) {
      console.error(`Failed to sync player ${playerId}:`, error);
      throw error;
    }
  }

  private async syncSingleTeam(teamId: string): Promise<void> {
    try {
      const serverTeam = await teamService.getTeamById(teamId);
      await this.updateLocalTeam(serverTeam);
    } catch (error) {
      console.error(`Failed to sync team ${teamId}:`, error);
      throw error;
    }
  }

  private async syncSingleGame(gameId: string): Promise<void> {
    try {
      const serverGame = await matchdayService.getGameById(gameId);
      await this.updateLocalGame(serverGame);
    } catch (error) {
      console.error(`Failed to sync game ${gameId}:`, error);
      throw error;
    }
  }

  private async syncSingleProgressRecord(progressId: string): Promise<void> {
    try {
      // Implementation depends on progress data structure
      console.log(`Sync progress record ${progressId}`);
    } catch (error) {
      console.error(`Failed to sync progress ${progressId}:`, error);
      throw error;
    }
  }

  // Local data update methods
  private async updateLocalPlayer(player: any): Promise<void> {
    try {
      const playersKey = 'local_players';
      const players = storage.getString(playersKey);
      const playersArray = players ? JSON.parse(players) : [];

      const existingIndex = playersArray.findIndex((p: any) => p.id === player.id);
      if (existingIndex >= 0) {
        playersArray[existingIndex] = { ...player, _lastSync: Date.now() };
      } else {
        playersArray.push({ ...player, _lastSync: Date.now() });
      }

      storage.set(playersKey, JSON.stringify(playersArray));
    } catch (error) {
      console.error('Failed to update local player:', error);
    }
  }

  private async updateLocalTeam(team: any): Promise<void> {
    try {
      const teamsKey = 'local_teams';
      const teams = storage.getString(teamsKey);
      const teamsArray = teams ? JSON.parse(teams) : [];

      const existingIndex = teamsArray.findIndex((t: any) => t.id === team.id);
      if (existingIndex >= 0) {
        teamsArray[existingIndex] = { ...team, _lastSync: Date.now() };
      } else {
        teamsArray.push({ ...team, _lastSync: Date.now() });
      }

      storage.set(teamsKey, JSON.stringify(teamsArray));
    } catch (error) {
      console.error('Failed to update local team:', error);
    }
  }

  private async updateLocalGame(game: any): Promise<void> {
    try {
      const gamesKey = 'local_games';
      const games = storage.getString(gamesKey);
      const gamesArray = games ? JSON.parse(games) : [];

      const existingIndex = gamesArray.findIndex((g: any) => g.id === game.id);
      if (existingIndex >= 0) {
        gamesArray[existingIndex] = { ...game, _lastSync: Date.now() };
      } else {
        gamesArray.push({ ...game, _lastSync: Date.now() });
      }

      storage.set(gamesKey, JSON.stringify(gamesArray));
    } catch (error) {
      console.error('Failed to update local game:', error);
    }
  }

  private async updateLocalProgress(progress: any): Promise<void> {
    try {
      const progressKey = 'local_progress';
      const progressData = storage.getString(progressKey);
      const progressArray = progressData ? JSON.parse(progressData) : [];

      const existingIndex = progressArray.findIndex((p: any) => p.id === progress.id);
      if (existingIndex >= 0) {
        progressArray[existingIndex] = { ...progress, _lastSync: Date.now() };
      } else {
        progressArray.push({ ...progress, _lastSync: Date.now() });
      }

      storage.set(progressKey, JSON.stringify(progressArray));
    } catch (error) {
      console.error('Failed to update local progress:', error);
    }
  }

  private async updateLocalConversation(conversation: any): Promise<void> {
    try {
      const conversationsKey = 'local_conversations';
      const conversations = storage.getString(conversationsKey);
      const conversationsArray = conversations ? JSON.parse(conversations) : [];

      const existingIndex = conversationsArray.findIndex((c: any) => c.id === conversation.id);
      if (existingIndex >= 0) {
        conversationsArray[existingIndex] = { ...conversation, _lastSync: Date.now() };
      } else {
        conversationsArray.push({ ...conversation, _lastSync: Date.now() });
      }

      storage.set(conversationsKey, JSON.stringify(conversationsArray));
    } catch (error) {
      console.error('Failed to update local conversation:', error);
    }
  }

  private async updateLocalChallenge(challenge: any): Promise<void> {
    try {
      const challengesKey = 'local_challenges';
      const challenges = storage.getString(challengesKey);
      const challengesArray = challenges ? JSON.parse(challenges) : [];

      const existingIndex = challengesArray.findIndex((c: any) => c.id === challenge.id);
      if (existingIndex >= 0) {
        challengesArray[existingIndex] = { ...challenge, _lastSync: Date.now() };
      } else {
        challengesArray.push({ ...challenge, _lastSync: Date.now() });
      }

      storage.set(challengesKey, JSON.stringify(challengesArray));
    } catch (error) {
      console.error('Failed to update local challenge:', error);
    }
  }

  private async updateLocalDrill(drill: any): Promise<void> {
    try {
      const drillsKey = 'local_drills';
      const drills = storage.getString(drillsKey);
      const drillsArray = drills ? JSON.parse(drills) : [];

      const existingIndex = drillsArray.findIndex((d: any) => d.id === drill.id);
      if (existingIndex >= 0) {
        drillsArray[existingIndex] = { ...drill, _lastSync: Date.now() };
      } else {
        drillsArray.push({ ...drill, _lastSync: Date.now() });
      }

      storage.set(drillsKey, JSON.stringify(drillsArray));
    } catch (error) {
      console.error('Failed to update local drill:', error);
    }
  }

  private async updateLocalUserProfile(user: any): Promise<void> {
    try {
      storage.set('user_profile', JSON.stringify({ ...user, _lastSync: Date.now() }));
    } catch (error) {
      console.error('Failed to update local user profile:', error);
    }
  }

  // Conflict resolution
  private async resolveSyncConflicts(): Promise<SyncConflict[]> {
    try {
      const conflicts = await this.getSyncConflicts();

      for (const conflict of conflicts) {
        await this.resolveConflict(conflict);
      }

      return conflicts;
    } catch (error) {
      console.error('Failed to resolve sync conflicts:', error);
      return [];
    }
  }

  private async resolveConflict(conflict: SyncConflict): Promise<void> {
    try {
      switch (conflict.conflictType) {
        case 'version_mismatch':
          // Use remote data if it's newer
          if (conflict.remoteData.updatedAt > conflict.localData.updatedAt) {
            conflict.resolution = 'remote_wins';
          } else {
            conflict.resolution = 'local_wins';
          }
          break;

        case 'concurrent_edit':
          // Merge non-conflicting fields
          conflict.resolution = 'merge';
          break;

        case 'deleted_locally':
          // Confirm deletion with user or restore from remote
          conflict.resolution = 'remote_wins';
          break;

        case 'deleted_remotely':
          // Remove from local storage
          conflict.resolution = 'remote_wins';
          break;
      }

      conflict.resolvedAt = new Date().toISOString();
      await this.saveConflictResolution(conflict);
    } catch (error) {
      console.error(`Failed to resolve conflict ${conflict.id}:`, error);
    }
  }

  // Metadata management
  private async getLastSyncMetadata(): Promise<SyncMetadata | null> {
    try {
      const metadata = storage.getString(this.SYNC_METADATA_KEY);
      return metadata ? JSON.parse(metadata) : null;
    } catch (error) {
      console.error('Failed to get sync metadata:', error);
      return null;
    }
  }

  private async updateSyncMetadata(): Promise<void> {
    try {
      const metadata: SyncMetadata = {
        lastSyncTimestamp: Date.now(),
        deviceId: this.deviceId,
        platform: 'mobile',
        version: '1.0.0',
        userAgent: 'SoccerCoach-Mobile',
      };

      storage.set(this.SYNC_METADATA_KEY, JSON.stringify(metadata));
    } catch (error) {
      console.error('Failed to update sync metadata:', error);
    }
  }

  private async getSyncConflicts(): Promise<SyncConflict[]> {
    try {
      const conflicts = storage.getString(this.CONFLICTS_KEY);
      return conflicts ? JSON.parse(conflicts) : [];
    } catch (error) {
      console.error('Failed to get sync conflicts:', error);
      return [];
    }
  }

  private async saveConflictResolution(conflict: SyncConflict): Promise<void> {
    try {
      const conflicts = await this.getSyncConflicts();
      const updatedConflicts = conflicts.map((c: SyncConflict) =>
        c.id === conflict.id ? conflict : c
      );

      storage.set(this.CONFLICTS_KEY, JSON.stringify(updatedConflicts));
    } catch (error) {
      console.error('Failed to save conflict resolution:', error);
    }
  }

  private async clearOfflineQueue(): Promise<void> {
    try {
      storage.delete(this.OFFLINE_QUEUE_KEY);
    } catch (error) {
      console.error('Failed to clear offline queue:', error);
    }
  }

  // Public utility methods
  async isSyncInProgress(): Promise<boolean> {
    return this.syncInProgress;
  }

  async getLastSyncTime(): Promise<Date | null> {
    const metadata = await this.getLastSyncMetadata();
    return metadata ? new Date(metadata.lastSyncTimestamp) : null;
  }

  async enableAutoSync(enabled: boolean): Promise<void> {
    try {
      storage.set('auto_sync_enabled', enabled);
    } catch (error) {
      console.error('Failed to set auto sync preference:', error);
    }
  }

  async getSyncStatus(): Promise<{
    lastSync: Date | null;
    autoSyncEnabled: boolean;
    conflictsCount: number;
    offlineQueueLength: number;
  }> {
    const metadata = await this.getLastSyncMetadata();
    const conflicts = await this.getSyncConflicts();
    const offlineQueue = storage.getString(this.OFFLINE_QUEUE_KEY);
    const offlineQueueLength = offlineQueue ? JSON.parse(offlineQueue).length : 0;

    return {
      lastSync: metadata ? new Date(metadata.lastSyncTimestamp) : null,
      autoSyncEnabled: storage.getBoolean('auto_sync_enabled') ?? true,
      conflictsCount: conflicts.length,
      offlineQueueLength,
    };
  }
}

export const crossPlatformSyncService = new CrossPlatformSyncService();