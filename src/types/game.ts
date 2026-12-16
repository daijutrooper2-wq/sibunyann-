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

export type OfflineChapter = 'SUB' | 'MAIN' | 'CHALLENGE';

export type ScreenView =
  | 'HOME'
  | 'TITLE'
  | 'BATTLE_MODE'
  | 'OFFLINE_CHAPTER_SELECT'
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
  | 'ENEMY_GUIDE';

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
  onlineOnly?: boolean;
  enemySpriteId?: string;
}

export interface EnemyUnitDef {
  id: string;
  name: string;
  englishName: string;
  description: string;
  trait: Trait;
  traits?: Trait[];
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
  chapter?: OfflineChapter;
  prefecture: string;
  title: string;
  englishTitle: string;
  subtitle: string;
  isZombieOutbreak?: boolean;
  isExtreme?: boolean;
  recommendedNote?: string;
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

export type MissionCategory = 'BATTLE' | 'STAGE' | 'GROWTH' | 'EXPEDITION';

export type MissionMetric =
  | 'battlesCleared'
  | 'upgradesDone'
  | 'gachaPulled'
  | 'enemiesDefeated'
  | 'onlineWins'
  | 'itemsUsed'
  | 'unlockedCats'
  | 'userRank'
  | 'expeditionsCompleted'
  | 'captainLevel'
  | 'clearedStagesCount'
  | 'stageClear';

export interface MissionItem {
  id: string;
  category: MissionCategory;
  title: string;
  description: string;
  rewardType: 'XP' | 'CATFOOD' | 'NORMAL_TICKET' | 'TICKET' | 'ITEM';
  rewardAmount: number;
  rewardItemId?: ShopItem['id'];
  targetCount: number;
  metric: MissionMetric;
  stageId?: string;
}

export interface ShopItem {
  id: 'speedUp' | 'richCat' | 'catCpu' | 'treasureRadar';
  name: string;
  englishName: string;
  description: string;
  priceCatFood: number;
}

export interface GamatotoHelper {
  id: string;
  name: string;
  rarity: '見習い' | '熟練' | '達人' | '伝説';
  bonusType: 'XP' | 'CATFOOD' | 'ITEM';
  bonusPct: number;
}

export interface GamatotoAreaDef {
  id: string;
  name: string;
  englishName: string;
  description: string;
  durationSec: number;
  unlockCaptainLevel: number;
  baseXp: number;
  baseCatFood: number;
  possibleItems: ShopItem['id'][];
  ticketChance: number;
  rareTicketChance: number;
  helperChance: number;
}

export interface GamatotoLastReward {
  areaName: string;
  xpEarned: number;
  catFoodEarned: number;
  captainXpEarned: number;
  leveledUp: boolean;
  newCaptainLevel: number;
  droppedItems: { id: ShopItem['id']; name: string }[];
  normalTicketsEarned: number;
  rareTicketsEarned: number;
  newHelper?: GamatotoHelper | null;
  dismissedHelperXp?: number;
  storyLog: string;
}

export interface GamatotoState {
  isExpeditionActive: boolean;
  startTimeMs?: number | null;
  endTimeMs: number | null;
  areaId?: string;
  areaName: string;
  expeditionsCompleted: number;
  captainLevel?: number;
  captainXp?: number;
  helpers?: GamatotoHelper[];
  lastReward?: GamatotoLastReward | null;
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
  onlineDeckIds?: string[];
  subDeckIds?: string[];
  storageUnitIds: string[];
  clearedStageIds: string[];
  claimedMissionIds: string[];
  defeatedEnemyCounts?: Record<string, number>;
  items: Record<ShopItem['id'], number>;
  activeBoosts: {
    speedUp: boolean;
    richCat: boolean;
    catCpu: boolean;
    treasureRadar: boolean;
  };
  stats: {
    battlesCleared: number;
    upgradesDone: number;
    gachaPulled: number;
    enemiesDefeated: number;
    onlineWins?: number;
    itemsUsed?: number;
  };
  gamatoto: GamatotoState;
  cannonLevel: number;
  walletLevel: number;
}
