import {
  CatUnitDef,
  EnemyUnitDef,
  GamatotoAreaDef,
  GamatotoHelper,
  GameSaveState,
  MessageNotification,
  MissionItem,
  ShopItem,
  StageData,
} from '../types/game';

export const CAT_UNITS: CatUnitDef[] = [
  {
    id: 'shibunyan',
    name: '渋にゃん',
    englishName: 'SHIBUNYAN',
    rarity: '基本',
    description: 'サングラスがトレードマークの渋い基本ネコ。安いコストで前線を支える。',
    cost: 75,
    cooldownSec: 2.2,
    baseHp: 140,
    baseAtk: 28,
    speed: 62,
    range: 46,
    isAreaAttack: false,
    upgradeCostBase: 120,
  },
  {
    id: 'tank_shibunyan',
    name: 'タンク渋にゃん',
    englishName: 'TANK SHIBUNYAN',
    rarity: '基本',
    description: '熱いブラック珈琲を片手に耐え抜く鉄壁の壁役。圧倒的な体力を誇る。',
    cost: 150,
    cooldownSec: 3.4,
    baseHp: 460,
    baseAtk: 14,
    speed: 44,
    range: 42,
    isAreaAttack: true,
    upgradeCostBase: 160,
  },
  {
    id: 'banchou_nyan',
    name: '番長にゃん',
    englishName: 'BANCHOU NYAN',
    rarity: 'EX',
    description: '木刀を携えた昭和気質の硬派ニャンコ。一撃の威力が高い。',
    cost: 300,
    cooldownSec: 4.5,
    baseHp: 310,
    baseAtk: 92,
    speed: 55,
    range: 60,
    isAreaAttack: false,
    upgradeCostBase: 220,
  },
  {
    id: 'hachiko_nyan',
    name: 'ハチ公にゃん',
    englishName: 'HACHIKO NYAN',
    rarity: 'レア',
    description: '渋谷駅前で待ち続けた末に超俊足を手に入れた。赤い敵にめっぽう強い。',
    cost: 225,
    cooldownSec: 3.2,
    baseHp: 240,
    baseAtk: 68,
    speed: 105,
    range: 52,
    isAreaAttack: false,
    strongAgainst: 'RED',
    upgradeCostBase: 250,
  },
  {
    id: 'bonsai_nyan',
    name: '盆栽にゃん',
    englishName: 'BONSAI NYAN',
    rarity: 'レア',
    description: '剪定バサミで悪霊も整える和の匠。ゾンビ属性に大ダメージを与える。',
    cost: 375,
    cooldownSec: 5.0,
    baseHp: 350,
    baseAtk: 115,
    speed: 48,
    range: 115,
    isAreaAttack: true,
    strongAgainst: 'ZOMBIE',
    upgradeCostBase: 280,
  },
  {
    id: 'dj_nyan',
    name: 'DJ渋にゃん',
    englishName: 'DJ SHIBUNYAN',
    rarity: '激レア',
    description: '重低音ビートで複数の敵をまとめて吹き飛ばす中距離範囲アタッカー。',
    cost: 600,
    cooldownSec: 7.5,
    baseHp: 440,
    baseAtk: 165,
    speed: 46,
    range: 165,
    isAreaAttack: true,
    strongAgainst: 'FLOATING',
    upgradeCostBase: 360,
  },
  {
    id: 'master_nyan',
    name: '珈琲マスターにゃん',
    englishName: 'ESPRESSO MASTER',
    rarity: '激レア',
    description: '挽きたてエスプレッソの熱風を遠距離から放つ熟練バリスタ。',
    cost: 825,
    cooldownSec: 9.0,
    baseHp: 520,
    baseAtk: 235,
    speed: 38,
    range: 220,
    isAreaAttack: true,
    upgradeCostBase: 440,
  },
  {
    id: 'golden_shibunyan',
    name: '黄金招き渋にゃん',
    englishName: 'GOLDEN MANEKI',
    rarity: '超激レア',
    description: '黄金の小判を降り注がせる伝説の渋にゃん。攻防すべてが規格外。',
    cost: 1200,
    cooldownSec: 14.0,
    baseHp: 1180,
    baseAtk: 410,
    speed: 42,
    range: 195,
    isAreaAttack: true,
    upgradeCostBase: 600,
  },
  // Online-only Playable Enemy Units (obtainable from Gacha)
  {
    id: 'enemy_wanko',
    name: 'わんこ',
    englishName: 'WANKO',
    rarity: 'EX',
    description: '渋にゃん軍団にまさかの電撃参戦した野良犬（※オンライン・サブストーリー専用）。低コストで大量展開できる。',
    cost: 80,
    cooldownSec: 2.0,
    baseHp: 135,
    baseAtk: 30,
    speed: 58,
    range: 44,
    isAreaAttack: false,
    upgradeCostBase: 140,
    onlineOnly: true,
    enemySpriteId: 'wanko',
  },
  {
    id: 'enemy_snache',
    name: 'にょろ',
    englishName: 'SNACHE',
    rarity: 'EX',
    description: '素早い動きで相手前線をかき乱す白いヘビ型ユニット（※オンライン・サブストーリー専用）。',
    cost: 120,
    cooldownSec: 2.6,
    baseHp: 175,
    baseAtk: 42,
    speed: 74,
    range: 48,
    isAreaAttack: false,
    upgradeCostBase: 170,
    onlineOnly: true,
    enemySpriteId: 'snache',
  },
  {
    id: 'enemy_zombie_wanko',
    name: 'ゾンビわんこ',
    englishName: 'ZOMBIE WANKO',
    rarity: 'レア',
    description: 'ブラック珈琲の飲みすぎで蘇ったタフな番犬（※オンライン・サブストーリー専用）。前線維持が得意。',
    cost: 200,
    cooldownSec: 3.3,
    baseHp: 310,
    baseAtk: 56,
    speed: 58,
    range: 48,
    isAreaAttack: false,
    upgradeCostBase: 240,
    onlineOnly: true,
    enemySpriteId: 'zombie_wanko',
  },
  {
    id: 'enemy_red_buta',
    name: 'あかぶた',
    englishName: 'RED BUTA',
    rarity: 'レア',
    description: '強固な耐久力で敵の攻撃を受け止める突撃猪豚（※オンライン・サブストーリー専用）。範囲踏みつけが強力。',
    cost: 340,
    cooldownSec: 4.8,
    baseHp: 620,
    baseAtk: 74,
    speed: 38,
    range: 58,
    isAreaAttack: true,
    upgradeCostBase: 270,
    onlineOnly: true,
    enemySpriteId: 'red_buta',
  },
  {
    id: 'enemy_zombie_kaba',
    name: 'ゾンビカバ',
    englishName: 'ZOMBIE KABA',
    rarity: '激レア',
    description: '水戸城跡から馳せ参じた重装甲ゾンビカバ（※オンライン・サブストーリー専用）。圧倒的体力の壁兼アタッカー。',
    cost: 520,
    cooldownSec: 6.5,
    baseHp: 880,
    baseAtk: 118,
    speed: 34,
    range: 68,
    isAreaAttack: true,
    upgradeCostBase: 340,
    onlineOnly: true,
    enemySpriteId: 'zombie_kaba',
  },
  {
    id: 'enemy_bunbun_shibu',
    name: '暴走DJブンブン',
    englishName: 'DJ BUNBUN',
    rarity: '激レア',
    description: '空から爆音ビートを叩き込む強敵ボス（※オンライン・サブストーリー専用）。中距離の連続範囲殴りが驚異。',
    cost: 760,
    cooldownSec: 8.8,
    baseHp: 680,
    baseAtk: 215,
    speed: 48,
    range: 135,
    isAreaAttack: true,
    upgradeCostBase: 420,
    onlineOnly: true,
    enemySpriteId: 'bunbun_shibu',
  },
  {
    id: 'enemy_crimson_buta_king',
    name: '覇王レッドイノシシ',
    englishName: 'CRIMSON BUTA KING',
    rarity: '超激レア',
    description: '黄金の王冠を頂く紅蓮の魔王豚（※オンライン・サブストーリー専用）。高体力かつ高速突進で戦線を粉砕する。',
    cost: 1100,
    cooldownSec: 12.5,
    baseHp: 1320,
    baseAtk: 310,
    speed: 52,
    range: 105,
    isAreaAttack: true,
    upgradeCostBase: 560,
    onlineOnly: true,
    enemySpriteId: 'crimson_buta_king',
  },
  {
    id: 'enemy_abyss_bunbun',
    name: '奈落の覚醒ブンブン',
    englishName: 'ABYSS BUNBUN',
    rarity: '超激レア',
    description: '深淵の力を解放した究極の破壊神（※オンライン・サブストーリー専用）。規格外のステータスで全てを薙ぎ払う。',
    cost: 1450,
    cooldownSec: 16.0,
    baseHp: 1420,
    baseAtk: 460,
    speed: 46,
    range: 185,
    isAreaAttack: true,
    upgradeCostBase: 660,
    onlineOnly: true,
    enemySpriteId: 'abyss_bunbun',
  },
];

export const ENEMY_UNITS: Record<string, EnemyUnitDef> = {
  wanko: {
    id: 'wanko',
    name: 'わんこ',
    englishName: 'WANKO',
    description:
      '「にゃんこ大戦争」をライバル視するごく普通の野良犬。単体の力は弱いが群れで押し寄せてくるので渋にゃんで迎え撃とう。',
    trait: 'NORMAL',
    hp: 110,
    atk: 16,
    speed: 54,
    range: 42,
    attackIntervalMs: 1100,
    rewardMoney: 35,
    size: 'sm',
  },
  snache: {
    id: 'snache',
    name: 'にょろ',
    englishName: 'SNACHE',
    description:
      '素早い動きと少し速めの攻撃回転が持ち味のヘビ型モブ。序盤の資金稼ぎにぴったりだが油断は禁物。',
    trait: 'NORMAL',
    hp: 165,
    atk: 26,
    speed: 68,
    range: 45,
    attackIntervalMs: 950,
    rewardMoney: 50,
    size: 'sm',
  },
  zombie_wanko: {
    id: 'zombie_wanko',
    name: 'ゾンビわんこ',
    englishName: 'ZOMBIE WANKO',
    description:
      '夜更かしとブラック珈琲の飲みすぎで蘇った不死身の犬（自称）。ゾンビ属性なので盆栽にゃんの剪定バサミが大打撃を与える。',
    trait: 'ZOMBIE',
    hp: 250,
    atk: 38,
    speed: 58,
    range: 46,
    attackIntervalMs: 1050,
    rewardMoney: 75,
    size: 'sm',
  },
  red_buta: {
    id: 'red_buta',
    name: 'あかぶた',
    englishName: 'RED BUTA',
    description:
      '真っ赤なボディと分厚い脂肪で前線を押し上げる突撃猪豚。赤い敵にめっぽう強い「ハチ公にゃん」を当てると効率よく倒せる。',
    trait: 'RED',
    hp: 460,
    atk: 58,
    speed: 38,
    range: 56,
    attackIntervalMs: 1350,
    rewardMoney: 130,
    size: 'md',
  },
  zombie_kaba: {
    id: 'zombie_kaba',
    name: 'ゾンビカバ',
    englishName: 'ZOMBIE KABA',
    description:
      '茨城県の水戸城跡から目覚めた重装甲ゾンビカバ。高い体力と重い一撃を持つため、壁役で止めつつ盆栽にゃんで叩こう。',
    trait: 'ZOMBIE',
    hp: 780,
    atk: 72,
    speed: 32,
    range: 64,
    attackIntervalMs: 1450,
    rewardMoney: 210,
    size: 'md',
  },
  bunbun_shibu: {
    id: 'bunbun_shibu',
    name: '暴走DJブンブン',
    englishName: 'DJ BUNBUN',
    description:
      '爆音クラブミュージックと共に空から降臨する強敵ボス。浮いている敵と赤い敵の両属性を持つため「DJ渋にゃん」や「ハチ公にゃん」がめっぽう効く！',
    trait: 'FLOATING',
    traits: ['FLOATING', 'RED'],
    hp: 1550,
    atk: 115,
    speed: 44,
    range: 82,
    attackIntervalMs: 1150,
    rewardMoney: 500,
    isBoss: true,
    size: 'lg',
  },
  crimson_buta_king: {
    id: 'crimson_buta_king',
    name: '覇王レッドイノシシ',
    englishName: 'CRIMSON BUTA KING',
    description:
      '黄金の王冠と鋭い牙を持つ紅蓮の魔王豚。極めて高いHPと素早い突進力を誇るため、高レベル育成と対赤キャラが必須。',
    trait: 'RED',
    hp: 4200,
    atk: 195,
    speed: 52,
    range: 66,
    attackIntervalMs: 1050,
    rewardMoney: 900,
    isBoss: true,
    size: 'lg',
  },
  abyss_bunbun: {
    id: 'abyss_bunbun',
    name: '奈落の覚醒ブンブン',
    englishName: 'ABYSS BUNBUN',
    description:
      '渋谷地下帝国の深淵で闇の力を得た究極の覚醒体。圧倒的な体力・高DPS・広射程を兼ね備える本作最強クラスのボス。',
    trait: 'FLOATING',
    hp: 7800,
    atk: 265,
    speed: 48,
    range: 92,
    attackIntervalMs: 950,
    rewardMoney: 1800,
    isBoss: true,
    size: 'lg',
  },
  // Sub Story Reversed Enemies (former Shibunyan allies)
  ally_shibunyan: {
    id: 'ally_shibunyan',
    name: '渋にゃん（敵）',
    englishName: 'ENEMY SHIBUNYAN',
    description:
      '立場が逆転したサブストーリー編で立ち塞がる渋い基本ネコ。安い見た目によらず高倍率の集団で押し寄せてくる。',
    trait: 'NORMAL',
    hp: 620,
    atk: 78,
    speed: 62,
    range: 46,
    attackIntervalMs: 950,
    rewardMoney: 90,
    size: 'sm',
  },
  ally_tank_shibunyan: {
    id: 'ally_tank_shibunyan',
    name: 'タンク渋にゃん（敵）',
    englishName: 'ENEMY TANK SHIBUNYAN',
    description:
      '熱いブラック珈琲片手にこちらの進軍を徹底的に食い止める鉄壁の壁役。突破するには育成された火力キャラが必須。',
    trait: 'NORMAL',
    hp: 2600,
    atk: 45,
    speed: 44,
    range: 42,
    attackIntervalMs: 1100,
    rewardMoney: 160,
    size: 'md',
  },
  ally_banchou_nyan: {
    id: 'ally_banchou_nyan',
    name: '番長にゃん（敵）',
    englishName: 'ENEMY BANCHOU NYAN',
    description:
      '木刀を振りかざして突撃してくる硬派な強敵。一撃が重いため低レベルの味方壁役は一掃されてしまう。',
    trait: 'NORMAL',
    hp: 1850,
    atk: 210,
    speed: 55,
    range: 62,
    attackIntervalMs: 1100,
    rewardMoney: 240,
    size: 'md',
  },
  ally_hachiko_nyan: {
    id: 'ally_hachiko_nyan',
    name: 'ハチ公にゃん（敵）',
    englishName: 'ENEMY HACHIKO NYAN',
    description:
      '渋谷駅前を護る超俊足の番犬…ならぬ番猫。素早い連撃で前線を切り裂いてくる油断ならない相手。',
    trait: 'NORMAL',
    hp: 1350,
    atk: 165,
    speed: 105,
    range: 54,
    attackIntervalMs: 850,
    rewardMoney: 210,
    size: 'sm',
  },
  ally_bonsai_nyan: {
    id: 'ally_bonsai_nyan',
    name: '盆栽にゃん（敵）',
    englishName: 'ENEMY BONSAI NYAN',
    description:
      '剪定バサミで前衛をまとめて刈り取る和の達人。中距離からの範囲攻撃に耐えられる高HPユニットが必要。',
    trait: 'NORMAL',
    hp: 4200,
    atk: 260,
    speed: 48,
    range: 120,
    attackIntervalMs: 1150,
    rewardMoney: 420,
    size: 'md',
  },
  ally_dj_nyan: {
    id: 'ally_dj_nyan',
    name: 'DJ渋にゃん（敵）',
    englishName: 'ENEMY DJ SHIBUNYAN',
    description:
      '爆音ビートで敵軍団（プレイヤー側）を吹き飛ばす中距離ボス。射程外や高火力キャラで一気に押し切ろう。',
    trait: 'NORMAL',
    hp: 6400,
    atk: 340,
    speed: 46,
    range: 165,
    attackIntervalMs: 1050,
    rewardMoney: 850,
    isBoss: true,
    size: 'lg',
  },
  ally_master_nyan: {
    id: 'ally_master_nyan',
    name: '珈琲マスターにゃん（敵）',
    englishName: 'ENEMY ESPRESSO MASTER',
    description:
      '超遠距離から灼熱のエスプレッソを浴びせてくる熟練スナイパー。生半可なレベルの敵キャラは近づく前に蒸発する。',
    trait: 'NORMAL',
    hp: 7600,
    atk: 440,
    speed: 38,
    range: 215,
    attackIntervalMs: 1150,
    rewardMoney: 1200,
    isBoss: true,
    size: 'lg',
  },
  ally_golden_shibunyan: {
    id: 'ally_golden_shibunyan',
    name: '黄金招き渋にゃん（敵）',
    englishName: 'ENEMY GOLDEN MANEKI',
    description:
      'サブストーリー最終決戦に君臨する伝説の黄金守護神。規格外の体力と攻撃力を誇り、敵キャラの徹底育成が攻略の鍵。',
    trait: 'NORMAL',
    hp: 19500,
    atk: 590,
    speed: 42,
    range: 195,
    attackIntervalMs: 1050,
    rewardMoney: 2800,
    isBoss: true,
    size: 'lg',
  },
};

export const getEnemyTraits = (enemy: Pick<EnemyUnitDef, 'trait' | 'traits'>): EnemyUnitDef['trait'][] =>
  enemy.traits && enemy.traits.length > 0 ? enemy.traits : [enemy.trait];

export const getOnlineDeckIds = (
  save: Pick<GameSaveState, 'deckIds' | 'onlineDeckIds'>
): string[] =>
  save.onlineDeckIds && save.onlineDeckIds.length > 0
    ? save.onlineDeckIds
    : save.deckIds;

export const getSubStoryDeckIds = (
  save: Pick<GameSaveState, 'unlockedCatIds' | 'subDeckIds'>
): string[] => {
  const ownedEnemySet = new Set(
    CAT_UNITS.filter((c) => c.onlineOnly && save.unlockedCatIds.includes(c.id)).map(
      (c) => c.id
    )
  );
  const savedValid = (save.subDeckIds ?? []).filter((id) => ownedEnemySet.has(id));
  if (savedValid.length > 0) return savedValid.slice(0, 5);
  return Array.from(ownedEnemySet).slice(0, 5);
};

export const isMainStoryCleared = (
  save: Pick<GameSaveState, 'clearedStageIds'>
): boolean =>
  STAGES.filter((s) => (s.chapter ?? 'MAIN') === 'MAIN').every((s) =>
    save.clearedStageIds.includes(s.id)
  );

export type GachaBannerId = 'SHIBUNYAN' | 'SHIBUNYAN_FEST' | 'EMPIRE';

export const BASE_UPGRADE_TICKETS: Record<
  'base_cannon' | 'base_wallet',
  {
    id: 'base_cannon' | 'base_wallet';
    name: string;
    englishName: string;
    rarity: '基本';
    description: string;
  }
> = {
  base_cannon: {
    id: 'base_cannon',
    name: '渋にゃん砲パワーアップ券',
    englishName: 'CANNON TICKET',
    rarity: '基本',
    description: '貯蔵庫から「使う」と渋にゃん砲のレベルが1上昇します。',
  },
  base_wallet: {
    id: 'base_wallet',
    name: 'お財布パワーアップ券',
    englishName: 'WALLET TICKET',
    rarity: '基本',
    description: '貯蔵庫から「使う」とお財布容量（＆城耐久）のレベルが1上昇します。',
  },
};

export const GACHA_RATE_INFO: Record<
  GachaBannerId,
  { label: string; ratePct: number; colorClass: string }[]
> = {
  SHIBUNYAN: [
    { label: '基本(初期味方)', ratePct: 40, colorClass: 'bg-white border-[#94A3B8] text-[#334155]' },
    { label: '基本(城設備券)', ratePct: 45, colorClass: 'bg-[#E0F2FE] border-[#7DD3FC] text-[#0369A1]' },
    { label: 'EX(番長)', ratePct: 15, colorClass: 'bg-[#FEF3C7] border-[#FCD34D] text-[#92400E]' },
  ],
  SHIBUNYAN_FEST: [
    { label: '超激レア', ratePct: 5, colorClass: 'bg-[#FEE2E2] border-[#FCA5A5] text-[#991B1B]' },
    { label: '激レア', ratePct: 17, colorClass: 'bg-[#EDE9FE] border-[#C4B5FD] text-[#5B21B6]' },
    { label: 'レア', ratePct: 38, colorClass: 'bg-[#E0F2FE] border-[#7DD3FC] text-[#0369A1]' },
    { label: 'EX', ratePct: 15, colorClass: 'bg-[#FEF3C7] border-[#FCD34D] text-[#92400E]' },
    { label: '基本', ratePct: 25, colorClass: 'bg-white border-[#94A3B8] text-[#334155]' },
  ],
  EMPIRE: [
    { label: '超激レア', ratePct: 6, colorClass: 'bg-[#FEE2E2] border-[#FCA5A5] text-[#991B1B]' },
    { label: '激レア', ratePct: 19, colorClass: 'bg-[#EDE9FE] border-[#C4B5FD] text-[#5B21B6]' },
    { label: 'レア', ratePct: 35, colorClass: 'bg-[#E0F2FE] border-[#7DD3FC] text-[#0369A1]' },
    { label: 'EX', ratePct: 20, colorClass: 'bg-[#FEF3C7] border-[#FCD34D] text-[#92400E]' },
    { label: '基本', ratePct: 20, colorClass: 'bg-white border-[#94A3B8] text-[#334155]' },
  ],
};

function pickByWeight<T>(buckets: { weight: number; items: T[] }[]): T {
  const valid = buckets.filter((b) => b.weight > 0 && b.items.length > 0);
  const total = valid.reduce((sum, b) => sum + b.weight, 0);
  let r = Math.random() * total;
  for (const bucket of valid) {
    r -= bucket.weight;
    if (r <= 0) {
      return bucket.items[Math.floor(Math.random() * bucket.items.length)];
    }
  }
  const fallback = valid[valid.length - 1];
  return fallback.items[Math.floor(Math.random() * fallback.items.length)];
}

export const rollGachaPool = (banner: GachaBannerId): string => {
  if (banner === 'SHIBUNYAN') {
    return pickByWeight([
      { weight: 40, items: ['shibunyan', 'tank_shibunyan'] },
      { weight: 45, items: ['base_cannon', 'base_wallet'] },
      { weight: 15, items: ['banchou_nyan'] },
    ]);
  }

  const poolUnits =
    banner === 'SHIBUNYAN_FEST'
      ? CAT_UNITS.filter((c) => !c.onlineOnly)
      : CAT_UNITS;

  const byRarity = (rarity: CatUnitDef['rarity']) =>
    poolUnits.filter((c) => c.rarity === rarity).map((c) => c.id);

  if (banner === 'SHIBUNYAN_FEST') {
    return pickByWeight([
      { weight: 5, items: byRarity('超激レア') },
      { weight: 17, items: byRarity('激レア') },
      { weight: 38, items: byRarity('レア') },
      { weight: 15, items: byRarity('EX') },
      { weight: 25, items: byRarity('基本') },
    ]);
  }

  // EMPIRE: All characters (allies + enemies) with rarity-adjusted probabilities
  return pickByWeight([
    { weight: 6, items: byRarity('超激レア') },
    { weight: 19, items: byRarity('激レア') },
    { weight: 35, items: byRarity('レア') },
    { weight: 20, items: byRarity('EX') },
    { weight: 20, items: byRarity('基本') },
  ]);
};

export const OFFLINE_CHAPTERS: {
  id: 'SUB' | 'MAIN' | 'CHALLENGE';
  title: string;
  englishTitle: string;
  description: string;
}[] = [
  {
    id: 'SUB',
    title: 'サブストーリー編',
    englishTitle: 'SUB STORY',
    description:
      '立場逆転！所持している敵キャラのみを使って渋にゃん軍団に挑む超高難度ルート（要・敵キャラ育成）',
  },
  {
    id: 'MAIN',
    title: 'メインストーリー編',
    englishTitle: 'MAIN STORY',
    description: '日本各地から渋谷地下帝国へ至る渋にゃん軍団の王道攻略ルート',
  },
  {
    id: 'CHALLENGE',
    title: 'チャレンジ編',
    englishTitle: 'CHALLENGE',
    description: '腕自慢の司令官向けの高難度・特殊ルールステージ群（※現在準備中）',
  },
];

export const STAGES: StageData[] = [
  {
    id: 'ibaraki_zombie',
    chapter: 'MAIN',
    prefecture: '茨城県',
    title: '茨城県・ゾンビ襲来',
    englishTitle: 'IBARAKI ZOMBIE OUTBREAK',
    subtitle: '水戸城跡に謎のゾンビ軍団が出現！盆栽にゃんが有効。',
    isZombieOutbreak: true,
    castleHp: 1800,
    rewardXp: 420,
    rewardCatFood: 30,
    difficulty: '★★☆',
    waves: [
      { delayMs: 1200, enemyId: 'zombie_wanko', count: 3, intervalMs: 3200 },
      { delayMs: 8500, enemyId: 'wanko', count: 4, intervalMs: 2200 },
      { delayMs: 15000, enemyId: 'zombie_kaba', count: 1, intervalMs: 6000 },
      { delayMs: 21000, enemyId: 'zombie_wanko', count: 5, intervalMs: 2400 },
      { delayMs: 32000, enemyId: 'zombie_kaba', count: 2, intervalMs: 8500 },
    ],
  },
  {
    id: 'shibuya_scramble',
    chapter: 'MAIN',
    prefecture: '東京都・渋谷',
    title: '渋谷スクランブル防衛',
    englishTitle: 'SHIBUYA CROSSING',
    subtitle: '渋にゃん軍団の本拠地！基本戦術を確かめる初陣ステージ。',
    castleHp: 1100,
    rewardXp: 240,
    rewardCatFood: 20,
    difficulty: '★☆☆',
    waves: [
      { delayMs: 1000, enemyId: 'wanko', count: 4, intervalMs: 2800 },
      { delayMs: 9000, enemyId: 'snache', count: 3, intervalMs: 3200 },
      { delayMs: 18000, enemyId: 'wanko', count: 5, intervalMs: 2000 },
    ],
  },
  {
    id: 'tokyo_tower',
    chapter: 'MAIN',
    prefecture: '東京都・港区',
    title: '赤坂レッドパニック',
    englishTitle: 'RED PANIC TOWER',
    subtitle: 'あかぶたが迫る！タンク渋にゃんで足止めして叩け。',
    castleHp: 2200,
    rewardXp: 560,
    rewardCatFood: 35,
    difficulty: '★★☆',
    waves: [
      { delayMs: 1200, enemyId: 'snache', count: 4, intervalMs: 2400 },
      { delayMs: 7500, enemyId: 'red_buta', count: 1, intervalMs: 7000 },
      { delayMs: 16000, enemyId: 'wanko', count: 6, intervalMs: 1800 },
      { delayMs: 23000, enemyId: 'red_buta', count: 2, intervalMs: 9000 },
    ],
  },
  {
    id: 'fuji_summit',
    chapter: 'MAIN',
    prefecture: '山梨・静岡県',
    title: '富士山頂・最終決戦',
    englishTitle: 'MT. FUJI SHOWDOWN',
    subtitle: 'ボス「暴走DJブンブン」降臨！総力戦で撃破せよ。',
    castleHp: 3500,
    rewardXp: 980,
    rewardCatFood: 50,
    difficulty: '★★★',
    waves: [
      { delayMs: 1000, enemyId: 'wanko', count: 4, intervalMs: 2000 },
      { delayMs: 8000, enemyId: 'red_buta', count: 2, intervalMs: 5500 },
      { delayMs: 15000, enemyId: 'bunbun_shibu', count: 1, intervalMs: 12000 },
      { delayMs: 22000, enemyId: 'zombie_wanko', count: 5, intervalMs: 2600 },
    ],
  },
  {
    id: 'shibuya_abyss',
    chapter: 'MAIN',
    prefecture: '渋谷深層・極',
    title: '渋谷地下帝国・極限降臨',
    englishTitle: 'SHIBUYA ABYSS · EXTREME',
    subtitle: '覇王レッドイノシシと奈落の覚醒ブンブンが連続襲来！超育成必須の超高難度ステージ。',
    isExtreme: true,
    recommendedNote: '推奨：主力キャラ Lv.12以上 · お財布/渋にゃん砲 Lv.6以上',
    castleHp: 15000,
    rewardXp: 4500,
    rewardCatFood: 150,
    difficulty: 'ゲキムズ ★★★★★',
    waves: [
      { delayMs: 1200, enemyId: 'red_buta', count: 3, intervalMs: 3600 },
      { delayMs: 6000, enemyId: 'zombie_kaba', count: 3, intervalMs: 5500 },
      { delayMs: 13000, enemyId: 'crimson_buta_king', count: 1, intervalMs: 18000 },
      { delayMs: 18000, enemyId: 'bunbun_shibu', count: 2, intervalMs: 14000 },
      { delayMs: 27000, enemyId: 'abyss_bunbun', count: 1, intervalMs: 25000 },
      { delayMs: 36000, enemyId: 'crimson_buta_king', count: 2, intervalMs: 20000 },
      { delayMs: 48000, enemyId: 'abyss_bunbun', count: 1, intervalMs: 30000 },
    ],
  },
  // SUB STORY STAGES (Reversed Roles: Owned Enemy Units ONLY vs Former Ally Cats)
  {
    id: 'sub_invasion_city',
    chapter: 'SUB',
    prefecture: '裏・渋谷駅前',
    title: '逆襲・渋谷駅前突破',
    englishTitle: 'REVERSE SHIBUYA FRONT',
    subtitle: '敵軍団の逆襲開始！渋にゃん＆番長にゃんの防衛網を所持する敵キャラだけで突破せよ。',
    isExtreme: true,
    recommendedNote: '敵キャラのみ出撃可 · 推奨：敵キャラ Lv.10以上',
    castleHp: 12000,
    rewardXp: 5500,
    rewardCatFood: 120,
    difficulty: '激ムズ ★★★★☆',
    waves: [
      { delayMs: 1000, enemyId: 'ally_shibunyan', count: 6, intervalMs: 2000 },
      { delayMs: 6500, enemyId: 'ally_tank_shibunyan', count: 2, intervalMs: 4500 },
      { delayMs: 13000, enemyId: 'ally_banchou_nyan', count: 2, intervalMs: 5500 },
      { delayMs: 20000, enemyId: 'ally_hachiko_nyan', count: 4, intervalMs: 2600 },
      { delayMs: 29000, enemyId: 'ally_banchou_nyan', count: 3, intervalMs: 5000 },
    ],
  },
  {
    id: 'sub_dojo_zen',
    chapter: 'SUB',
    prefecture: '裏・盆栽寺院',
    title: '和の防衛線・盆栽寺院',
    englishTitle: 'ZEN DOJO COUNTEROFFENSIVE',
    subtitle: '盆栽にゃんとDJ渋にゃんが立ち塞がる！重厚な前線育成と資金管理が問われる難関。',
    isExtreme: true,
    recommendedNote: '敵キャラのみ出撃可 · 推奨：敵キャラ Lv.15以上',
    castleHp: 24000,
    rewardXp: 9200,
    rewardCatFood: 160,
    difficulty: '超激ムズ ★★★★★',
    waves: [
      { delayMs: 1000, enemyId: 'ally_tank_shibunyan', count: 3, intervalMs: 3600 },
      { delayMs: 5500, enemyId: 'ally_hachiko_nyan', count: 4, intervalMs: 2400 },
      { delayMs: 12000, enemyId: 'ally_bonsai_nyan', count: 2, intervalMs: 6500 },
      { delayMs: 19000, enemyId: 'ally_dj_nyan', count: 1, intervalMs: 16000 },
      { delayMs: 26000, enemyId: 'ally_banchou_nyan', count: 4, intervalMs: 4200 },
      { delayMs: 36000, enemyId: 'ally_dj_nyan', count: 1, intervalMs: 18000 },
    ],
  },
  {
    id: 'sub_cafe_siege',
    chapter: 'SUB',
    prefecture: '裏・珈琲要塞',
    title: '珈琲要塞・エスプレッソ砲火',
    englishTitle: 'ESPRESSO FORTRESS SIEGE',
    subtitle: '超射程の珈琲マスターにゃんが後方から狙撃！生半可な育成では近づくことすら許されない。',
    isExtreme: true,
    recommendedNote: '敵キャラのみ出撃可 · 推奨：敵キャラ Lv.20以上',
    castleHp: 38000,
    rewardXp: 14000,
    rewardCatFood: 220,
    difficulty: '極ムズ ★★★★★★',
    waves: [
      { delayMs: 1000, enemyId: 'ally_tank_shibunyan', count: 4, intervalMs: 3200 },
      { delayMs: 6000, enemyId: 'ally_banchou_nyan', count: 3, intervalMs: 4000 },
      { delayMs: 12500, enemyId: 'ally_master_nyan', count: 1, intervalMs: 18000 },
      { delayMs: 17000, enemyId: 'ally_bonsai_nyan', count: 3, intervalMs: 5200 },
      { delayMs: 25000, enemyId: 'ally_dj_nyan', count: 2, intervalMs: 11000 },
      { delayMs: 36000, enemyId: 'ally_master_nyan', count: 2, intervalMs: 16000 },
    ],
  },
  {
    id: 'sub_shibuya_throne',
    chapter: 'SUB',
    prefecture: '裏・黄金聖域',
    title: '黄金の渋にゃん玉座・最終防衛',
    englishTitle: 'GOLDEN SHIBUNYAN THRONE',
    subtitle: '黄金招き渋にゃんとオールスター防衛軍が総出撃！最大限に育成した敵キャラ軍団で玉座を奪取せよ。',
    isExtreme: true,
    recommendedNote: '敵キャラのみ出撃可 · 推奨：敵キャラ Lv.25以上 · 城設備 Lv.8以上',
    castleHp: 65000,
    rewardXp: 25000,
    rewardCatFood: 350,
    difficulty: '絶望 ★★★★★★★',
    waves: [
      { delayMs: 1000, enemyId: 'ally_tank_shibunyan', count: 5, intervalMs: 3000 },
      { delayMs: 5000, enemyId: 'ally_hachiko_nyan', count: 6, intervalMs: 2200 },
      { delayMs: 11000, enemyId: 'ally_bonsai_nyan', count: 3, intervalMs: 4800 },
      { delayMs: 16000, enemyId: 'ally_master_nyan', count: 2, intervalMs: 12000 },
      { delayMs: 22000, enemyId: 'ally_golden_shibunyan', count: 1, intervalMs: 24000 },
      { delayMs: 32000, enemyId: 'ally_dj_nyan', count: 2, intervalMs: 10000 },
      { delayMs: 42000, enemyId: 'ally_golden_shibunyan', count: 1, intervalMs: 28000 },
    ],
  },
];

export const MESSAGE_NOTIFICATIONS: MessageNotification[] = [
  {
    id: 'msg_ibaraki',
    headline: '茨城県にゾンビが襲来中',
    sublabel: 'EVENT NOTIFICATION',
    targetScreen: 'STAGE_SELECT',
    stageId: 'ibaraki_zombie',
  },
  {
    id: 'msg_gacha',
    headline: 'レアガチャ「渋猫祭」開催中',
    sublabel: 'GACHA CAMPAIGN',
    targetScreen: 'GACHA',
  },
  {
    id: 'msg_gamatoto',
    headline: 'ガマトト隊員が出発準備完了',
    sublabel: 'EXPEDITION READY',
    targetScreen: 'GAMATOTO',
  },
  {
    id: 'msg_tip',
    headline: '働きネコ強化でお金を素早く溜めよう',
    sublabel: 'BATTLE STRATEGY TIP',
    targetScreen: 'BATTLE',
    stageId: 'shibuya_scramble',
  },
];

export const getUserRank = (save: GameSaveState): number => {
  const catLvSum = Object.values(save.catLevels).reduce((acc, v) => acc + v, 0);
  return save.userRankBase + catLvSum + (save.cannonLevel - 1) + (save.walletLevel - 1);
};

export const getMissionProgress = (mission: MissionItem, save: GameSaveState): number => {
  switch (mission.metric) {
    case 'battlesCleared':
      return save.stats.battlesCleared;
    case 'upgradesDone':
      return save.stats.upgradesDone;
    case 'gachaPulled':
      return save.stats.gachaPulled;
    case 'enemiesDefeated':
      return save.stats.enemiesDefeated;
    case 'onlineWins':
      return save.stats.onlineWins ?? 0;
    case 'itemsUsed':
      return save.stats.itemsUsed ?? 0;
    case 'unlockedCats':
      return save.unlockedCatIds.length;
    case 'userRank':
      return getUserRank(save);
    case 'expeditionsCompleted':
      return save.gamatoto.expeditionsCompleted;
    case 'captainLevel':
      return save.gamatoto.captainLevel ?? 1;
    case 'clearedStagesCount':
      return save.clearedStageIds.length;
    case 'stageClear':
      return mission.stageId && save.clearedStageIds.includes(mission.stageId) ? 1 : 0;
    default:
      return 0;
  }
};

export const MISSIONS: MissionItem[] = [
  // BATTLE
  {
    id: 'm_first_win',
    category: 'BATTLE',
    title: '初陣を飾れ',
    description: 'いずれかのバトルに1回勝利する',
    rewardType: 'CATFOOD',
    rewardAmount: 30,
    targetCount: 1,
    metric: 'battlesCleared',
  },
  {
    id: 'm_win_5',
    category: 'BATTLE',
    title: '常勝の渋にゃん軍団',
    description: 'バトルに合計5回勝利する',
    rewardType: 'XP',
    rewardAmount: 1200,
    targetCount: 5,
    metric: 'battlesCleared',
  },
  {
    id: 'm_win_15',
    category: 'BATTLE',
    title: '歴戦の司令官',
    description: 'バトルに合計15回勝利する',
    rewardType: 'TICKET',
    rewardAmount: 1,
    targetCount: 15,
    metric: 'battlesCleared',
  },
  {
    id: 'm_defeat_15',
    category: 'BATTLE',
    title: '前線掃討作戦',
    description: '敵キャラクターを合計15体倒す',
    rewardType: 'CATFOOD',
    rewardAmount: 50,
    targetCount: 15,
    metric: 'enemiesDefeated',
  },
  {
    id: 'm_defeat_60',
    category: 'BATTLE',
    title: '渋にゃん無双',
    description: '敵キャラクターを合計60体倒す',
    rewardType: 'NORMAL_TICKET',
    rewardAmount: 2,
    targetCount: 60,
    metric: 'enemiesDefeated',
  },
  {
    id: 'm_item_use_3',
    category: 'BATTLE',
    title: '戦術アイテム活用',
    description: 'オフライン対戦でアイテムを合計3個使用する',
    rewardType: 'ITEM',
    rewardItemId: 'speedUp',
    rewardAmount: 2,
    targetCount: 3,
    metric: 'itemsUsed',
  },
  {
    id: 'm_online_win_1',
    category: 'BATTLE',
    title: 'オンライン対戦デビュー',
    description: 'オンライン対戦で1回勝利する',
    rewardType: 'CATFOOD',
    rewardAmount: 60,
    targetCount: 1,
    metric: 'onlineWins',
  },

  // STAGE
  {
    id: 'm_stage_ibaraki',
    category: 'STAGE',
    title: '水戸のゾンビ鎮圧',
    description: '「茨城県・ゾンビ襲来」をクリアする',
    rewardType: 'NORMAL_TICKET',
    rewardAmount: 2,
    targetCount: 1,
    metric: 'stageClear',
    stageId: 'ibaraki_zombie',
  },
  {
    id: 'm_stage_fuji',
    category: 'STAGE',
    title: '富士山頂制覇',
    description: '「富士山頂・最終決戦」をクリアする',
    rewardType: 'TICKET',
    rewardAmount: 1,
    targetCount: 1,
    metric: 'stageClear',
    stageId: 'fuji_summit',
  },
  {
    id: 'm_stage_abyss',
    category: 'STAGE',
    title: '極限の覇者',
    description: 'ゲキムズ「渋谷地下帝国・極限降臨」をクリアする',
    rewardType: 'CATFOOD',
    rewardAmount: 200,
    targetCount: 1,
    metric: 'stageClear',
    stageId: 'shibuya_abyss',
  },
  {
    id: 'm_stage_all',
    category: 'STAGE',
    title: '全国制覇への道',
    description: 'オフラインの全5ステージをクリアする',
    rewardType: 'TICKET',
    rewardAmount: 2,
    targetCount: 5,
    metric: 'clearedStagesCount',
  },

  // GROWTH & GACHA
  {
    id: 'm_upgrade_3',
    category: 'GROWTH',
    title: '渋みを極めろ',
    description: 'パワーアップを合計3回実行する',
    rewardType: 'XP',
    rewardAmount: 500,
    targetCount: 3,
    metric: 'upgradesDone',
  },
  {
    id: 'm_upgrade_15',
    category: 'GROWTH',
    title: '徹底強化主義',
    description: 'パワーアップを合計15回実行する',
    rewardType: 'XP',
    rewardAmount: 2200,
    targetCount: 15,
    metric: 'upgradesDone',
  },
  {
    id: 'm_gacha_1',
    category: 'GROWTH',
    title: '新たな仲間との出会い',
    description: 'ガチャを1回以上回す',
    rewardType: 'TICKET',
    rewardAmount: 1,
    targetCount: 1,
    metric: 'gachaPulled',
  },
  {
    id: 'm_gacha_5',
    category: 'GROWTH',
    title: '渋猫祭の常連',
    description: 'ガチャを合計5回回す',
    rewardType: 'CATFOOD',
    rewardAmount: 75,
    targetCount: 5,
    metric: 'gachaPulled',
  },
  {
    id: 'm_cats_6',
    category: 'GROWTH',
    title: 'にぎやかな軍団',
    description: 'キャラクターを合計6体以上解放する',
    rewardType: 'ITEM',
    rewardItemId: 'treasureRadar',
    rewardAmount: 1,
    targetCount: 6,
    metric: 'unlockedCats',
  },
  {
    id: 'm_rank_230',
    category: 'GROWTH',
    title: '一人前の司令官',
    description: 'ユーザーランク230に到達する',
    rewardType: 'CATFOOD',
    rewardAmount: 80,
    targetCount: 230,
    metric: 'userRank',
  },

  // GAMATOTO
  {
    id: 'm_gamatoto_1',
    category: 'EXPEDITION',
    title: 'はじめての探検',
    description: 'ガマトト探検を1回完了する',
    rewardType: 'XP',
    rewardAmount: 400,
    targetCount: 1,
    metric: 'expeditionsCompleted',
  },
  {
    id: 'm_gamatoto_5',
    category: 'EXPEDITION',
    title: 'ベテラン探検隊',
    description: 'ガマトト探検を合計5回完了する',
    rewardType: 'CATFOOD',
    rewardAmount: 45,
    targetCount: 5,
    metric: 'expeditionsCompleted',
  },
  {
    id: 'm_gamatoto_lv3',
    category: 'EXPEDITION',
    title: '隊長への道',
    description: 'ガマトト隊長レベルをLv.3にする',
    rewardType: 'TICKET',
    rewardAmount: 1,
    targetCount: 3,
    metric: 'captainLevel',
  },
];

export const SHOP_ITEMS: ShopItem[] = [
  {
    id: 'speedUp',
    name: 'スピードアップ',
    englishName: 'SPEED UP',
    description: 'バトル中の2倍速を解放し、最初から2倍速にして周回効率を上げる。',
    priceCatFood: 15,
  },
  {
    id: 'richCat',
    name: 'ネコボン',
    englishName: 'RICH CAT',
    description: '戦闘開始時の働きネコレベルが最大の状態からスタートする。',
    priceCatFood: 30,
  },
  {
    id: 'catCpu',
    name: 'ニャンピュータ',
    englishName: 'CAT CPU',
    description: 'AIが自動で出撃をサポート（バトル画面でON/OFF可能）。',
    priceCatFood: 20,
  },
  {
    id: 'treasureRadar',
    name: 'トレジャーレーダー',
    englishName: 'TREASURE RADAR',
    description: 'クリア時の獲得XPとドロップ報酬が1.5倍になる。',
    priceCatFood: 45,
  },
];

export const GAMATOTO_AREAS: GamatotoAreaDef[] = [
  {
    id: 'shibuya_alley',
    name: '渋谷・路地裏探索',
    englishName: 'SHIBUYA BACKALLEY',
    description: '手軽に短時間で回せる基本ルート。まずは隊員集めにも最適。',
    durationSec: 10,
    unlockCaptainLevel: 1,
    baseXp: 180,
    baseCatFood: 10,
    possibleItems: ['speedUp'],
    ticketChance: 0.12,
    rareTicketChance: 0,
    helperChance: 0.38,
  },
  {
    id: 'shimokita_books',
    name: '下北沢・古書店迷宮',
    englishName: 'SHIMOKITA ARCHIVE',
    description: '経験値の書やバトルアイテムが多く眠る迷宮スポット。',
    durationSec: 30,
    unlockCaptainLevel: 2,
    baseXp: 460,
    baseCatFood: 18,
    possibleItems: ['speedUp', 'richCat', 'catCpu'],
    ticketChance: 0.22,
    rareTicketChance: 0.04,
    helperChance: 0.45,
  },
  {
    id: 'asakusa_shrine',
    name: '浅草・地下秘密神社',
    englishName: 'ASAKUSA SHRINE',
    description: '御利益たっぷりのネコカンとにゃんチケを狙えるお宝エリア。',
    durationSec: 60,
    unlockCaptainLevel: 3,
    baseXp: 820,
    baseCatFood: 32,
    possibleItems: ['richCat', 'catCpu', 'treasureRadar'],
    ticketChance: 0.4,
    rareTicketChance: 0.1,
    helperChance: 0.52,
  },
  {
    id: 'fuji_gold_cave',
    name: '富士・黄金の秘境',
    englishName: 'MT. FUJI GOLD CAVE',
    description: '超希少なレアチケットや上級アイテムが眠る伝説の探検地！',
    durationSec: 120,
    unlockCaptainLevel: 5,
    baseXp: 1650,
    baseCatFood: 60,
    possibleItems: ['speedUp', 'richCat', 'catCpu', 'treasureRadar'],
    ticketChance: 0.55,
    rareTicketChance: 0.24,
    helperChance: 0.65,
  },
];

export const GAMATOTO_HELPER_POOL: GamatotoHelper[] = [
  { id: 'h_neko_1', name: '見習いタマ', rarity: '見習い', bonusType: 'XP', bonusPct: 8 },
  { id: 'h_neko_2', name: '見習いシロ', rarity: '見習い', bonusType: 'CATFOOD', bonusPct: 8 },
  { id: 'h_neko_3', name: '見習いクロ', rarity: '見習い', bonusType: 'ITEM', bonusPct: 6 },
  { id: 'h_vet_1', name: '熟練トビ', rarity: '熟練', bonusType: 'XP', bonusPct: 16 },
  { id: 'h_vet_2', name: '熟練コハク', rarity: '熟練', bonusType: 'CATFOOD', bonusPct: 16 },
  { id: 'h_vet_3', name: '熟練モカ', rarity: '熟練', bonusType: 'ITEM', bonusPct: 12 },
  { id: 'h_pro_1', name: '達人ジロウ', rarity: '達人', bonusType: 'XP', bonusPct: 26 },
  { id: 'h_pro_2', name: '達人ユズ', rarity: '達人', bonusType: 'CATFOOD', bonusPct: 26 },
  { id: 'h_leg_1', name: '伝説コバン', rarity: '伝説', bonusType: 'CATFOOD', bonusPct: 40 },
  { id: 'h_leg_2', name: '伝説シブオ', rarity: '伝説', bonusType: 'XP', bonusPct: 40 },
];

export const GAMATOTO_STORIES: string[] = [
  'ガマトト隊長が自販機の下から光る何かを発見した！',
  '探検隊は熱いブラック珈琲で気合を入れ直した。',
  '看板の裏に隠されていた秘密のへそくりを見つけた！',
  '道端の野良わんことサングラス越しに無言の握手をした。',
  '古い地図を解読し、近道の地下通路を突破した！',
  '隊員の一人が大好物のマタタビを拾ってテンション最高潮！',
  '落し物の小判を交番に届けてお礼のXPを受け取った。',
  '謎の自動販売機から謎のチケットが転がり出てきた！',
];

export const getCaptainNextXp = (level: number) => 100 + (level - 1) * 75;

export const INITIAL_SAVE_STATE: GameSaveState = {
  userRankBase: 205, // + initial 8 unit levels = 213 matching the reference screenshot!
  xp: 637,
  catFood: 402,
  normalTickets: 3,
  rareTickets: 1,
  soundEnabled: true,
  isPremiumPass: false,
  unlockedCatIds: ['shibunyan', 'tank_shibunyan', 'banchou_nyan', 'bonsai_nyan'],
  catLevels: {
    shibunyan: 3,
    tank_shibunyan: 2,
    banchou_nyan: 2,
    bonsai_nyan: 1,
  },
  deckIds: ['shibunyan', 'tank_shibunyan', 'banchou_nyan', 'bonsai_nyan'],
  storageUnitIds: ['hachiko_nyan'],
  clearedStageIds: [],
  claimedMissionIds: [],
  defeatedEnemyCounts: {},
  items: {
    speedUp: 2,
    richCat: 1,
    catCpu: 1,
    treasureRadar: 1,
  },
  activeBoosts: {
    speedUp: false,
    richCat: false,
    catCpu: false,
    treasureRadar: false,
  },
  stats: {
    battlesCleared: 0,
    upgradesDone: 0,
    gachaPulled: 0,
    enemiesDefeated: 0,
    onlineWins: 0,
    itemsUsed: 0,
  },
  gamatoto: {
    isExpeditionActive: false,
    startTimeMs: null,
    endTimeMs: null,
    areaId: 'shibuya_alley',
    areaName: '渋谷・路地裏探索',
    expeditionsCompleted: 0,
    captainLevel: 1,
    captainXp: 0,
    helpers: [
      { id: 'h_init_1', name: '見習いタマ', rarity: '見習い', bonusType: 'XP', bonusPct: 8 },
    ],
    lastReward: null,
  },
  cannonLevel: 1,
  walletLevel: 1,
};
