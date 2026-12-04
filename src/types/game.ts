export type BattleMode = 'OFFLINE' | 'ONLINE';

export type OnlineRule = 'UPGRADED' | 'FAIR';
export type RoomStatus = 'WAITING' | 'BATTLE' | 'FINISHED' | 'CLOSED';

export interface RoomPlayer {
  id: string;
  name: string;
  userRank: number;
  deckIds: string[];
  catLevels: Record<string, number>;
  cannonLevel: number;
  walletLevel: number;
  ready: boolean;
  connected: boolean;
}

export type OnlineActionType = 'SPAWN_UNIT' | 'FIRE_CANNON' | 'UPGRADE_WALLET';

export interface OnlineActionEvent {
  type: OnlineActionType;
  sender: 'host' | 'guest';
  catId?: string;
  workerLevel?: number;
  elapsedMs: number;
  ts: number;
}

export interface OnlineRoomData {
  roomId: string;
  rule: OnlineRule;
  fairMode: boolean;
  isPublic?: boolean;
  status: RoomStatus;
  createdAt: number;
  updatedAt: number;
  host: RoomPlayer;
  guest?: RoomPlayer | null;
  winner?: 'host' | 'guest' | null;
}

export type ScreenView =
  | 'HOME'
  | 'TITLE'
  | 'BATTLE_MODE'
  | 'STAGE_SELECT'
  | 'ONLINE_LOBBY'
  | 'ONLINE_BATTLE'
  | 'BATTLE'
  | 'POWER_UP'
  | 'DECK'
  | 'GACHA'
  | 'STORAGE'
  | 'GAMATOTO'
  | 'MISSIONS'
  | 'SHOP'
  | 'PREMIUM'
  | 'MENU'
  | 'TICKETS';

export type Rarity = '基本' | 'EX' | 'レア' | '激レア' | '超激レア';

export type Trait = 'NORMAL' | 'ZOMBIE' | 'RED' | 'FLOATING';

export interface CatUnitDef {
  id: string;
  name: string;
  englishName: string;
  rarity: Rarity;
  description: string;
  cost: number;
  cooldownSec: number;
  baseHp: number;
  baseAtk: number;
  speed: number;
  range: number;
  isAreaAttack: boolean;
  strongAgainst?: Trait;
  upgradeCostBase: number;
}

export interface EnemyUnitDef {
  id: string;
  name: string;
  trait: Trait;
  hp: number;
  atk: number;
  speed: number;
  range: number;
  attackIntervalMs: number;
  rewardMoney: number;
  isBoss?: boolean;
  size: 'sm' | 'md' | 'lg';
}

export interface StageWave {
  delayMs: number;
  enemyId: string;
  count: number;
  intervalMs: number;
}

export interface StageData {
  id: string;
  prefecture: string;
  title: string;
  englishTitle: string;
  subtitle: string;
  isZombieOutbreak?: boolean;
  castleHp: number;
  rewardXp: number;
  rewardCatFood: number;
  difficulty: string;
  waves: StageWave[];
}

export interface MessageNotification {
  id: string;
  headline: string;
  sublabel: string;
  targetScreen?: ScreenView;
  stageId?: string;
}

export interface MissionItem {
  id: string;
  title: string;
  description: string;
  rewardType: 'XP' | 'CATFOOD' | 'TICKET';
  rewardAmount: number;
  targetCount: number;
  progressKey: 'battlesCleared' | 'upgradesDone' | 'gachaPulled' | 'enemiesDefeated';
}

export interface ShopItem {
  id: 'speedUp' | 'richCat' | 'catCpu' | 'treasureRadar';
  name: string;
  englishName: string;
  description: string;
  priceCatFood: number;
}

export interface GamatotoState {
  isExpeditionActive: boolean;
  endTimeMs: number | null;
  areaName: string;
  expeditionsCompleted: number;
}

export interface GameSaveState {
  userRankBase: number;
  xp: number;
  catFood: number;
  normalTickets: number;
  rareTickets: number;
  soundEnabled: boolean;
  isPremiumPass: boolean;
  unlockedCatIds: string[];
  catLevels: Record<string, number>;
  deckIds: string[];
  storageUnitIds: string[];
  clearedStageIds: string[];
  claimedMissionIds: string[];
  items: Record<ShopItem['id'], number>;
  activeBoosts: {
    speedUp: boolean;
    richCat: boolean;
  };
  stats: {
    battlesCleared: number;
    upgradesDone: number;
    gachaPulled: number;
    enemiesDefeated: number;
  };
  gamatoto: GamatotoState;
  cannonLevel: number;
  walletLevel: number;
}
