export type RootStackParamList = {
  Auth: undefined;
  Main: undefined;
};

export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
  ForgotPassword: undefined;
};

export type MainTabParamList = {
  Home: undefined;
  Team: undefined;
  Train: undefined;
  Stats: undefined;
  Profile: undefined;
};

export type HomeStackParamList = {
  HomeScreen: undefined;
  DrillDetail: { drillId: string };
  SessionDetail: { sessionId: string };
};

export type TeamStackParamList = {
  TeamScreen: undefined;
  PlayerDetail: { playerId: string };
  AddPlayer: undefined;
};

export type TrainStackParamList = {
  TrainScreen: undefined;
  DrillLibrary: undefined;
  SessionPlanner: undefined;
  VideoAnalysis: { sessionId?: string };
};

export type StatsStackParamList = {
  StatsScreen: undefined;
  PlayerStats: { playerId: string };
  TeamStats: undefined;
  GameDetail: { gameId: string };
};

export type ProfileStackParamList = {
  ProfileScreen: undefined;
  Settings: undefined;
  EditProfile: undefined;
  Achievements: undefined;
};