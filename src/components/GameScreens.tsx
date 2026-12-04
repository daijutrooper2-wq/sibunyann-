import React, { useEffect, useState } from 'react';
import {
  Check,
  Coins,
  Compass,
  Crosshair,
  Crown,
  Gauge,
  Gift,
  Globe,
  Heart,
  RotateCcw,
  ShoppingBag,
  Sparkles,
  Swords,
  Ticket,
  Timer,
  Undo2,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { CAT_UNITS, MISSIONS, SHOP_ITEMS, STAGES } from '../data/gameData';
import { BattleMode, GameSaveState, ScreenView, ShopItem, StageData } from '../types/game';
import { sound } from '../utils/sound';
import { CatSprite, EnemySprite } from './CatSprite';
import { LandscapeStage } from './LandscapeStage';

interface SubScreenShellProps {
  titleJa: string;
  titleEn: string;
  save: GameSaveState;
  onBack: () => void;
  headerRightExtra?: React.ReactNode;
  children: React.ReactNode;
}

const SubScreenShell: React.FC<SubScreenShellProps> = ({
  titleJa,
  titleEn,
  save,
  onBack,
  headerRightExtra,
  children,
}) => (
  <LandscapeStage>
    {/* Header */}
    <header className="relative z-10 flex items-center justify-between gap-3 shrink-0 pb-2.5 border-b-2 border-[#CBD5E1]">
      <div className="flex items-center gap-2.5">
        <div className="shibu-box rounded-xl px-4 py-1.5 flex items-center gap-2">
          <span className="text-base font-extrabold">{titleJa}</span>
          <span className="text-xs font-semibold text-[#475569]">/ {titleEn}</span>
        </div>
        {headerRightExtra}
      </div>

      <div className="flex items-center gap-2.5">
        <div className="shibu-box rounded-xl px-3.5 py-1.5 flex items-center gap-1.5 text-sm">
          <span className="font-bold text-[#475569]">XP:</span>
          <span className="font-num font-bold">{save.xp.toLocaleString()}</span>
        </div>
        <div className="shibu-box rounded-xl px-3.5 py-1.5 flex items-center gap-1.5 text-sm">
          <span className="font-bold text-[#475569]">ネコカン:</span>
          <span className="font-num font-bold">{save.catFood.toLocaleString()}</span>
        </div>
      </div>
    </header>

    {/* Body */}
    <main className="relative z-10 flex-1 min-h-0 overflow-y-auto py-3 pr-1">{children}</main>

    {/* Footer Back */}
    <footer className="relative z-10 flex items-center justify-between pt-2.5 border-t-2 border-[#CBD5E1] shrink-0">
      <button
        type="button"
        onClick={() => {
          sound.playClick();
          onBack();
        }}
        className="flex items-center gap-2 cursor-pointer py-1 pr-3 rounded-xl hover:bg-white/60 transition-colors"
      >
        <span className="shibu-btn w-9 h-9 rounded-full flex items-center justify-center">
          <Undo2 className="w-4.5 h-4.5 text-[#3E4856]" />
        </span>
        <span className="text-sm font-bold">
          戻る <span className="font-semibold text-[#475569]">/ BACK [←]</span>
        </span>
      </button>
    </footer>
  </LandscapeStage>
);

const ModeTogglePill: React.FC<{
  mode: BattleMode;
  onChange: (mode: BattleMode) => void;
}> = ({ mode, onChange }) => (
  <div className="flex items-center gap-1 p-1 rounded-xl bg-[#DCE4EC] border-2 border-[#3E4856]">
    <button
      type="button"
      onClick={() => {
        sound.playClick();
        onChange('OFFLINE');
      }}
      className={`px-3 py-1 rounded-lg text-xs font-extrabold transition-colors cursor-pointer ${
        mode === 'OFFLINE'
          ? 'bg-[#FCE09B] text-[#0F172A] shadow-xs'
          : 'text-[#475569] hover:text-[#0F172A]'
      }`}
    >
      オフライン
    </button>
    <button
      type="button"
      onClick={() => {
        sound.playClick();
        onChange('ONLINE');
      }}
      className={`px-3 py-1 rounded-lg text-xs font-extrabold transition-colors cursor-pointer ${
        mode === 'ONLINE'
          ? 'bg-[#38BDF8] text-[#0F172A] shadow-xs'
          : 'text-[#475569] hover:text-[#0F172A]'
      }`}
    >
      オンライン
    </button>
  </div>
);

/* 0. BATTLE MODE SELECT (ONLINE / OFFLINE) */
export const BattleModeSelectView: React.FC<{
  save: GameSaveState;
  mode: BattleMode;
  onSelectMode: (mode: BattleMode) => void;
  onProceedOffline: () => void;
  onProceedOnline: () => void;
  onBack: () => void;
}> = ({ save, mode, onSelectMode, onProceedOffline, onProceedOnline, onBack }) => {
  return (
    <SubScreenShell
      titleJa="戦闘モード選択"
      titleEn="BATTLE MODE"
      save={save}
      onBack={onBack}
      headerRightExtra={<ModeTogglePill mode={mode} onChange={onSelectMode} />}
    >
      <div className="h-full flex flex-col justify-between gap-4">
        <div className="grid grid-cols-2 gap-5 flex-1 min-h-0">
          {/* Offline Mode Button */}
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onSelectMode('OFFLINE');
            }}
            className={`rounded-2xl border-2 border-[#3E4856] p-5 flex flex-col items-center justify-center text-center cursor-pointer transition-all ${
              mode === 'OFFLINE'
                ? 'bg-gradient-to-b from-[#FDE3A7] to-[#F7C973] shadow-[0_4px_0_#C49D52]'
                : 'bg-[#E7EDF2] hover:bg-[#DCE5EC] shadow-[0_2px_0_#BAC4CF]'
            }`}
          >
            <div className="w-14 h-14 rounded-2xl bg-white/90 border-2 border-[#3E4856] flex items-center justify-center mb-3">
              <Swords className="w-7 h-7 text-[#0F172A]" />
            </div>
            <div className="text-2xl font-extrabold text-[#0F172A] tracking-wide">
              オフライン
            </div>
            <div className="text-xs font-bold tracking-widest text-[#334155] mt-0.5 mb-2">
              OFFLINE MODE
            </div>
            <p className="text-xs font-semibold text-[#334155] max-w-xs leading-relaxed">
              日本全国のステージを攻略して経験値やネコカンを集めるソロ戦闘モード
            </p>
          </button>

          {/* Online Mode Button */}
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onSelectMode('ONLINE');
            }}
            className={`rounded-2xl border-2 border-[#3E4856] p-5 flex flex-col items-center justify-center text-center cursor-pointer transition-all ${
              mode === 'ONLINE'
                ? 'bg-[#BAE6FD] shadow-[0_4px_0_#38BDF8]'
                : 'bg-[#E7EDF2] hover:bg-[#DCE5EC] shadow-[0_2px_0_#BAC4CF]'
            }`}
          >
            <div className="w-14 h-14 rounded-2xl bg-white/90 border-2 border-[#3E4856] flex items-center justify-center mb-3">
              <Globe className="w-7 h-7 text-[#0284C7]" />
            </div>
            <div className="text-2xl font-extrabold text-[#0F172A] tracking-wide">
              オンライン
            </div>
            <div className="text-xs font-bold tracking-widest text-[#334155] mt-0.5 mb-2">
              ONLINE MODE
            </div>
            <p className="text-xs font-semibold text-[#334155] max-w-xs leading-relaxed">
              4桁コードでルーム作成・参加して全国のプレイヤーとリアルタイム対戦！
            </p>
          </button>
        </div>

        {/* Bottom Mode Action Bar */}
        <div className="bg-white border-2 border-[#3E4856] rounded-2xl px-5 py-3 flex items-center justify-between gap-4 shrink-0">
          {mode === 'OFFLINE' ? (
            <>
              <div>
                <div className="text-sm font-extrabold text-[#0F172A]">
                  選択中：オフラインモード
                </div>
                <div className="text-xs text-[#475569]">
                  通常ステージ選択へ進み、出陣するステージを選んでください。
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  sound.playDeploy();
                  onProceedOffline();
                }}
                className="shibu-cta rounded-xl px-7 py-2.5 text-sm font-extrabold cursor-pointer shrink-0"
              >
                ステージ選択へ進む / STAGE SELECT
              </button>
            </>
          ) : (
            <>
              <div>
                <div className="text-sm font-extrabold text-[#0369A1]">
                  選択中：オンライン対戦モード
                </div>
                <div className="text-xs text-[#475569]">
                  ルーム作成（育成反映 / レベル統一）または4桁コードでルームに参加できます。
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  sound.playDeploy();
                  onProceedOnline();
                }}
                className="rounded-xl px-7 py-2.5 border-2 border-[#3E4856] bg-[#38BDF8] text-[#0F172A] shadow-[0_3px_0_#0284C7] hover:brightness-105 text-sm font-extrabold cursor-pointer shrink-0"
              >
                オンラインロビーへ進む / ONLINE LOBBY
              </button>
            </>
          )}
        </div>
      </div>
    </SubScreenShell>
  );
};

/* 1. STAGE SELECT */
export const StageSelectView: React.FC<{
  save: GameSaveState;
  mode: BattleMode;
  onChangeMode: (mode: BattleMode) => void;
  initialStageId?: string;
  onStartBattle: (stage: StageData) => void;
  onToggleBoost: (key: 'speedUp' | 'richCat') => void;
  onBack: () => void;
}> = ({ save, mode, onChangeMode, initialStageId, onStartBattle, onToggleBoost, onBack }) => {
  const [selectedId, setSelectedId] = useState(initialStageId ?? STAGES[0].id);
  const selectedStage = STAGES.find((s) => s.id === selectedId) ?? STAGES[0];
  const uniqueEnemyIds = Array.from(new Set(selectedStage.waves.map((w) => w.enemyId)));

  return (
    <SubScreenShell
      titleJa="出撃ステージ選択"
      titleEn="STAGE SELECT"
      save={save}
      onBack={onBack}
      headerRightExtra={<ModeTogglePill mode={mode} onChange={onChangeMode} />}
    >
      {mode === 'ONLINE' ? (
        <div className="h-full bg-[#E7EDF2] border-2 border-[#3E4856] rounded-2xl p-6 flex flex-col items-center justify-center text-center">
          <div className="w-14 h-14 rounded-2xl bg-[#BAE6FD] border-2 border-[#3E4856] flex items-center justify-center mb-3">
            <Globe className="w-7 h-7 text-[#0284C7]" />
          </div>
          <h2 className="text-xl font-extrabold text-[#0F172A] mb-1">
            オンライン対戦モード（準備中）
          </h2>
          <p className="text-xs text-[#475569] max-w-md mb-5">
            オンラインマッチング・ランキング機能は現在準備中です。上のスイッチまたは下のボタンからオフラインモードに切り替えて通常ステージに出陣できます。
          </p>
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onChangeMode('OFFLINE');
            }}
            className="shibu-cta rounded-xl px-6 py-2.5 text-sm font-extrabold cursor-pointer"
          >
            オフラインモードに切り替える
          </button>
        </div>
      ) : (
      <div className="grid grid-cols-12 gap-4 h-full min-h-0">
        {/* Left: Scrollable Stage List */}
        <div className="col-span-5 flex flex-col gap-2.5 min-h-0 overflow-y-auto pr-1">
          {STAGES.map((st) => {
            const active = st.id === selectedStage.id;
            const cleared = save.clearedStageIds.includes(st.id);
            return (
              <button
                key={st.id}
                type="button"
                onClick={() => {
                  sound.playClick();
                  setSelectedId(st.id);
                }}
                className={`rounded-xl border-2 border-[#3E4856] px-3.5 py-2.5 text-left cursor-pointer transition-all flex items-center justify-between shrink-0 ${
                  active
                    ? 'bg-[#FCE09B] shadow-[0_2px_0_#C49D52]'
                    : 'bg-[#E7EDF2] hover:bg-[#DCE5EC]'
                }`}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-extrabold text-[#0F172A] truncate">
                      {st.title}
                    </span>
                    {st.isZombieOutbreak && (
                      <span className="text-[10px] font-extrabold text-[#6D28D9] shrink-0">
                        ゾンビ襲来
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] font-semibold text-[#475569] mt-0.5">
                    {st.prefecture} · {st.difficulty}
                  </div>
                </div>
                {cleared && (
                  <span className="text-[11px] font-extrabold text-[#15803D] shrink-0 ml-2">
                    CLEAR
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Right: Stage Detail & Launch */}
        <div className="col-span-7 bg-[#E7EDF2] border-2 border-[#3E4856] rounded-2xl p-4 flex flex-col justify-between min-h-0 shadow-[0_2px_0_#BAC4CF]">
          <div className="flex flex-col gap-2.5">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2 mb-0.5">
                  <span className="text-[11px] font-bold text-[#475569] tracking-wider">
                    {selectedStage.englishTitle}
                  </span>
                  {selectedStage.isZombieOutbreak && (
                    <span className="text-[11px] font-extrabold text-[#6D28D9]">
                      · ゾンビ襲来イベント中
                    </span>
                  )}
                </div>
                <h2 className="text-xl font-extrabold text-[#0F172A] leading-tight">
                  {selectedStage.title}
                </h2>
                <p className="text-xs text-[#334155] leading-snug mt-1">
                  {selectedStage.subtitle}
                </p>
              </div>

              {/* Appearing Enemies Preview */}
              <div className="bg-white/80 border border-[#CBD5E1] rounded-xl px-2.5 py-1.5 flex items-center gap-1.5 shrink-0">
                {uniqueEnemyIds.slice(0, 3).map((eid) => (
                  <EnemySprite key={eid} enemyId={eid} size={34} />
                ))}
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2.5 bg-white/85 border border-[#CBD5E1] rounded-xl p-2.5 text-center">
              <div>
                <div className="text-[11px] text-[#64748B] font-bold">敵城体力</div>
                <div className="font-num text-base font-extrabold text-[#0F172A]">
                  {selectedStage.castleHp.toLocaleString()}
                </div>
              </div>
              <div>
                <div className="text-[11px] text-[#64748B] font-bold">クリアXP</div>
                <div className="font-num text-base font-extrabold text-[#0F172A]">
                  +{selectedStage.rewardXp}
                </div>
              </div>
              <div>
                <div className="text-[11px] text-[#64748B] font-bold">初回ネコカン</div>
                <div className="font-num text-base font-extrabold text-[#B45309]">
                  +{selectedStage.rewardCatFood}
                </div>
              </div>
            </div>

            {/* Active Deck & Pre-battle Boosts Row */}
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-1.5">
                <span className="text-[11px] font-bold text-[#475569] mr-0.5">編成:</span>
                {save.deckIds.map((catId) => (
                  <div
                    key={catId}
                    className="w-8 h-8 rounded-lg bg-white border border-[#94A3B8] flex items-center justify-center"
                  >
                    <CatSprite catId={catId} size={26} />
                  </div>
                ))}
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    onToggleBoost('speedUp');
                  }}
                  disabled={save.items.speedUp <= 0 && !save.activeBoosts.speedUp}
                  className={`rounded-lg px-3 py-1.5 border-2 border-[#3E4856] text-xs font-bold cursor-pointer transition-colors ${
                    save.activeBoosts.speedUp
                      ? 'bg-[#38BDF8] text-[#0F172A]'
                      : 'bg-white text-[#475569] disabled:opacity-50'
                  }`}
                >
                  スピードアップ ({save.items.speedUp})
                </button>
                <button
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    onToggleBoost('richCat');
                  }}
                  disabled={save.items.richCat <= 0 && !save.activeBoosts.richCat}
                  className={`rounded-lg px-3 py-1.5 border-2 border-[#3E4856] text-xs font-bold cursor-pointer transition-colors ${
                    save.activeBoosts.richCat
                      ? 'bg-[#F8C973] text-[#0F172A]'
                      : 'bg-white text-[#475569] disabled:opacity-50'
                  }`}
                >
                  ネコボン ({save.items.richCat})
                </button>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              sound.playDeploy();
              onStartBattle(selectedStage);
            }}
            className="shibu-cta w-full rounded-xl py-3 font-extrabold text-base tracking-wide cursor-pointer"
          >
            出陣する！ / START BATTLE
          </button>
        </div>
      </div>
      )}
    </SubScreenShell>
  );
};

/* 2. POWER UP */
export const PowerUpView: React.FC<{
  save: GameSaveState;
  onUpgradeCat: (catId: string, cost: number) => void;
  onUpgradeBase: (target: 'cannon' | 'wallet', cost: number) => void;
  onBack: () => void;
}> = ({ save, onUpgradeCat, onUpgradeBase, onBack }) => {
  const cannonCost = save.cannonLevel * 180;
  const walletCost = save.walletLevel * 160;

  return (
    <SubScreenShell titleJa="パワーアップ" titleEn="POWER UP" save={save} onBack={onBack}>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
        {/* Base Facility Upgrades */}
        <div className="bg-[#E7EDF2] border-2 border-[#3E4856] rounded-xl p-3 flex items-center justify-between gap-2">
          <div>
            <div className="text-xs font-bold text-[#475569]">城設備</div>
            <div className="text-sm font-extrabold">渋にゃん砲 Lv.{save.cannonLevel}</div>
            <div className="text-[11px] text-[#475569]">レーザー威力上昇</div>
          </div>
          <button
            type="button"
            disabled={save.xp < cannonCost}
            onClick={() => {
              sound.playUpgrade();
              onUpgradeBase('cannon', cannonCost);
            }}
            className={`rounded-xl px-3 py-2 border-2 border-[#3E4856] text-xs font-extrabold cursor-pointer shrink-0 ${
              save.xp >= cannonCost ? 'shibu-cta' : 'bg-slate-200 text-slate-500 cursor-not-allowed'
            }`}
          >
            強化 {cannonCost} XP
          </button>
        </div>

        <div className="bg-[#E7EDF2] border-2 border-[#3E4856] rounded-xl p-3 flex items-center justify-between gap-2">
          <div>
            <div className="text-xs font-bold text-[#475569]">城設備</div>
            <div className="text-sm font-extrabold">お財布容量 Lv.{save.walletLevel}</div>
            <div className="text-[11px] text-[#475569]">城耐久も同時に上昇</div>
          </div>
          <button
            type="button"
            disabled={save.xp < walletCost}
            onClick={() => {
              sound.playUpgrade();
              onUpgradeBase('wallet', walletCost);
            }}
            className={`rounded-xl px-3 py-2 border-2 border-[#3E4856] text-xs font-extrabold cursor-pointer shrink-0 ${
              save.xp >= walletCost ? 'shibu-cta' : 'bg-slate-200 text-slate-500 cursor-not-allowed'
            }`}
          >
            強化 {walletCost} XP
          </button>
        </div>

        {/* Unlocked Cats */}
        {CAT_UNITS.filter((c) => save.unlockedCatIds.includes(c.id)).map((cat) => {
          const lv = save.catLevels[cat.id] ?? 1;
          const cost = cat.upgradeCostBase * lv;
          const canAfford = save.xp >= cost;
          return (
            <div
              key={cat.id}
              className="bg-white border-2 border-[#3E4856] rounded-xl p-2.5 flex items-center justify-between gap-2"
            >
              <div className="flex items-center gap-2 min-w-0">
                <CatSprite catId={cat.id} size={44} className="shrink-0" />
                <div className="min-w-0">
                  <div className="text-xs sm:text-sm font-extrabold truncate">{cat.name}</div>
                  <div className="text-[11px] font-bold text-[#475569]">
                    Lv.{lv} · {cat.rarity}
                  </div>
                </div>
              </div>
              <button
                type="button"
                disabled={!canAfford}
                onClick={() => {
                  sound.playUpgrade();
                  onUpgradeCat(cat.id, cost);
                }}
                className={`rounded-xl px-3 py-1.5 border-2 border-[#3E4856] text-xs font-extrabold cursor-pointer shrink-0 ${
                  canAfford ? 'shibu-cta' : 'bg-slate-200 text-slate-500 cursor-not-allowed'
                }`}
              >
                {cost} XP
              </button>
            </div>
          );
        })}
      </div>
    </SubScreenShell>
  );
};

/* 3. CHARACTER DECK */
const TRAIT_DETAIL_MAP: Record<string, { label: string; colorClass: string }> = {
  RED: {
    label: '赤い敵にめっぽう強い（与ダメージ 1.8倍）',
    colorClass: 'bg-rose-50 border-rose-300 text-rose-800',
  },
  ZOMBIE: {
    label: 'ゾンビにめっぽう強い（与ダメージ 1.8倍）',
    colorClass: 'bg-violet-50 border-violet-300 text-violet-800',
  },
  FLOATING: {
    label: '浮いてる敵にめっぽう強い（与ダメージ 1.8倍）',
    colorClass: 'bg-sky-50 border-sky-300 text-sky-800',
  },
};

function getSpeedLabel(speed: number): string {
  if (speed >= 90) return '超俊足';
  if (speed >= 60) return '速い';
  if (speed >= 45) return '普通';
  return '鈍足';
}

export const DeckView: React.FC<{
  save: GameSaveState;
  onToggleDeckCat: (catId: string) => void;
  onBack: () => void;
}> = ({ save, onToggleDeckCat, onBack }) => {
  const [selectedCatId, setSelectedCatId] = useState<string>(
    save.deckIds[0] ?? CAT_UNITS[0].id
  );

  const selectedCat =
    CAT_UNITS.find((c) => c.id === selectedCatId) ?? CAT_UNITS[0];
  const isSelectedUnlocked = save.unlockedCatIds.includes(selectedCat.id);
  const isSelectedInDeck = save.deckIds.includes(selectedCat.id);
  const selectedLevel = save.catLevels[selectedCat.id] ?? 1;

  const mult = 1 + (selectedLevel - 1) * 0.18;
  const currentHp = Math.round(selectedCat.baseHp * mult);
  const currentAtk = Math.round(selectedCat.baseAtk * mult);
  const dps = Math.round(currentAtk / 0.95);
  const fairMult = 1 + (10 - 1) * 0.18;
  const fairHp = Math.round(selectedCat.baseHp * fairMult);
  const fairAtk = Math.round(selectedCat.baseAtk * fairMult);

  const traitInfo = selectedCat.strongAgainst
    ? TRAIT_DETAIL_MAP[selectedCat.strongAgainst]
    : null;

  const canRemoveFromDeck = isSelectedInDeck && save.deckIds.length > 1;
  const canAddToDeck = !isSelectedInDeck && save.deckIds.length < 5;

  return (
    <SubScreenShell titleJa="キャラクター編成" titleEn="CHARACTER DECK" save={save} onBack={onBack}>
      <div className="grid grid-cols-12 gap-3 h-full min-h-0">
        {/* Left: Deck Slots + Character Roster */}
        <div className="col-span-7 flex flex-col gap-2.5 min-h-0">
          {/* Active Deck */}
          <div className="bg-[#E7EDF2] border-2 border-[#3E4856] rounded-xl p-2.5 shrink-0">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-extrabold text-[#334155]">
                出撃デッキ（現在 {save.deckIds.length}/5体）
              </span>
              <span className="text-[10px] font-semibold text-[#64748B]">
                タップで詳細確認 · ×で外す
              </span>
            </div>
            <div className="grid grid-cols-5 gap-1.5">
              {[0, 1, 2, 3, 4].map((slotIdx) => {
                const catId = save.deckIds[slotIdx];
                const cat = CAT_UNITS.find((c) => c.id === catId);
                const isInspected = cat?.id === selectedCat.id;
                return (
                  <div
                    key={slotIdx}
                    className={`relative rounded-xl border-2 p-1.5 flex flex-col items-center justify-center min-h-[58px] transition-all ${
                      cat
                        ? isInspected
                          ? 'bg-[#FFFBEB] border-[#D97706] shadow-[0_2px_0_#D97706]'
                          : 'bg-white border-[#3E4856]'
                        : 'bg-white/50 border-dashed border-[#94A3B8]'
                    }`}
                  >
                    {cat ? (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            sound.playClick();
                            setSelectedCatId(cat.id);
                          }}
                          className="flex flex-col items-center cursor-pointer w-full"
                        >
                          <CatSprite catId={cat.id} size={30} />
                          <span className="text-[10px] font-bold truncate max-w-full mt-0.5 text-[#0F172A]">
                            {cat.name}
                          </span>
                        </button>
                        {save.deckIds.length > 1 && (
                          <button
                            type="button"
                            aria-label={`${cat.name}をデッキから外す`}
                            onClick={(e) => {
                              e.stopPropagation();
                              sound.playClick();
                              onToggleDeckCat(cat.id);
                            }}
                            className="absolute -top-1.5 -right-1.5 w-4.5 h-4.5 rounded-full bg-[#EF4444] text-white border border-[#3E4856] flex items-center justify-center cursor-pointer hover:brightness-110"
                          >
                            <X className="w-2.5 h-2.5" />
                          </button>
                        )}
                      </>
                    ) : (
                      <span className="text-[10px] font-semibold text-[#94A3B8]">空き枠</span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Character Roster List */}
          <div className="flex-1 min-h-0 overflow-y-auto pr-1 grid grid-cols-2 gap-2 content-start">
            {CAT_UNITS.map((cat) => {
              const unlocked = save.unlockedCatIds.includes(cat.id);
              const inDeck = save.deckIds.includes(cat.id);
              const isInspected = cat.id === selectedCat.id;
              const lv = save.catLevels[cat.id] ?? 1;
              return (
                <div
                  key={cat.id}
                  className={`rounded-xl border-2 p-2 flex items-center gap-2 transition-all ${
                    isInspected
                      ? 'border-[#0284C7] ring-2 ring-[#38BDF8]/40 bg-[#F0F9FF]'
                      : !unlocked
                      ? 'border-[#94A3B8] bg-slate-200/75 opacity-75'
                      : inDeck
                      ? 'border-[#3E4856] bg-[#FCE09B]'
                      : 'border-[#3E4856] bg-white hover:bg-[#F8FAFC]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      sound.playClick();
                      setSelectedCatId(cat.id);
                    }}
                    className="flex items-center gap-2 min-w-0 flex-1 text-left cursor-pointer"
                  >
                    <CatSprite catId={cat.id} size={36} className="shrink-0" />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1">
                        <span className="text-xs font-extrabold truncate text-[#0F172A]">
                          {cat.name}
                        </span>
                      </div>
                      <div className="text-[10px] font-bold text-[#475569] flex items-center gap-1.5">
                        <span>{unlocked ? `Lv.${lv}` : '未解放'}</span>
                        <span>·</span>
                        <span className="font-num">{cat.cost}円</span>
                        {cat.strongAgainst && (
                          <span className="text-[#B45309]">· 特効</span>
                        )}
                      </div>
                    </div>
                  </button>

                  {unlocked && (
                    <button
                      type="button"
                      onClick={() => {
                        sound.playClick();
                        setSelectedCatId(cat.id);
                        onToggleDeckCat(cat.id);
                      }}
                      disabled={
                        (inDeck && save.deckIds.length <= 1) ||
                        (!inDeck && save.deckIds.length >= 5)
                      }
                      className={`px-2 py-1 rounded-lg border border-[#3E4856] text-[10px] font-extrabold shrink-0 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                        inDeck
                          ? 'bg-[#22C55E] text-white'
                          : 'bg-white text-[#0F172A] hover:bg-[#FFFBEB]'
                      }`}
                    >
                      {inDeck ? (
                        <span className="flex items-center gap-0.5">
                          <Check className="w-3 h-3" />
                          編成
                        </span>
                      ) : (
                        '+追加'
                      )}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Detailed Character Inspector */}
        <div className="col-span-5 bg-white border-2 border-[#3E4856] rounded-2xl p-3 flex flex-col justify-between gap-2 min-h-0 shadow-[0_2px_0_#BAC4CF]">
          <div className="flex flex-col gap-2 min-h-0 overflow-y-auto pr-0.5">
            {/* Character Header */}
            <div className="flex items-center gap-3 pb-2 border-b border-[#E2E8F0]">
              <div className="w-15 h-15 rounded-xl bg-[#E7EDF2] border-2 border-[#3E4856] flex items-center justify-center shrink-0">
                <CatSprite catId={selectedCat.id} size={50} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="px-1.5 py-0.5 rounded bg-[#FCE09B] border border-[#3E4856] text-[10px] font-extrabold text-[#0F172A]">
                    {selectedCat.rarity}
                  </span>
                  <span className="text-[10px] font-bold tracking-wider text-[#64748B] truncate">
                    {selectedCat.englishName}
                  </span>
                </div>
                <div className="flex items-baseline justify-between gap-2 mt-0.5">
                  <h2 className="text-base font-extrabold text-[#0F172A] truncate">
                    {selectedCat.name}
                  </h2>
                  <span className="font-num text-xs font-extrabold text-[#0284C7] shrink-0">
                    {isSelectedUnlocked ? `Lv.${selectedLevel}` : '未解放'}
                  </span>
                </div>
              </div>
            </div>

            {/* Description */}
            <p className="text-[11px] font-semibold text-[#334155] leading-snug bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg px-2.5 py-1.5">
              {selectedCat.description}
            </p>

            {/* Detailed Stats Grid */}
            <div className="grid grid-cols-2 gap-1.5">
              <div className="bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg px-2.5 py-1.5">
                <div className="flex items-center gap-1 text-[10px] font-bold text-[#64748B]">
                  <Heart className="w-3 h-3 text-[#EF4444]" />
                  <span>体力 (HP)</span>
                </div>
                <div className="font-num text-sm font-extrabold text-[#0F172A]">
                  {currentHp.toLocaleString()}
                  {selectedLevel > 1 && isSelectedUnlocked && (
                    <span className="text-[10px] font-semibold text-[#64748B] ml-1">
                      (基本{selectedCat.baseHp})
                    </span>
                  )}
                </div>
              </div>

              <div className="bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg px-2.5 py-1.5">
                <div className="flex items-center gap-1 text-[10px] font-bold text-[#64748B]">
                  <Swords className="w-3 h-3 text-[#D97706]" />
                  <span>攻撃力 (DPS {dps})</span>
                </div>
                <div className="font-num text-sm font-extrabold text-[#0F172A]">
                  {currentAtk.toLocaleString()}
                  {selectedLevel > 1 && isSelectedUnlocked && (
                    <span className="text-[10px] font-semibold text-[#64748B] ml-1">
                      (基本{selectedCat.baseAtk})
                    </span>
                  )}
                </div>
              </div>

              <div className="bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg px-2.5 py-1.5">
                <div className="flex items-center gap-1 text-[10px] font-bold text-[#64748B]">
                  <Crosshair className="w-3 h-3 text-[#0284C7]" />
                  <span>射程 / 攻撃タイプ</span>
                </div>
                <div className="text-xs font-extrabold text-[#0F172A]">
                  <span className="font-num">{selectedCat.range}</span>
                  <span className="ml-1.5 text-[11px] text-[#334155]">
                    {selectedCat.isAreaAttack ? '範囲攻撃' : '単体攻撃'}
                  </span>
                </div>
              </div>

              <div className="bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg px-2.5 py-1.5">
                <div className="flex items-center gap-1 text-[10px] font-bold text-[#64748B]">
                  <Gauge className="w-3 h-3 text-[#16A34A]" />
                  <span>移動速度</span>
                </div>
                <div className="text-xs font-extrabold text-[#0F172A]">
                  <span className="font-num">{selectedCat.speed}</span>
                  <span className="ml-1.5 text-[11px] text-[#334155]">
                    ({getSpeedLabel(selectedCat.speed)})
                  </span>
                </div>
              </div>

              <div className="bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg px-2.5 py-1.5">
                <div className="flex items-center gap-1 text-[10px] font-bold text-[#64748B]">
                  <Coins className="w-3 h-3 text-[#B45309]" />
                  <span>出撃コスト</span>
                </div>
                <div className="font-num text-xs font-extrabold text-[#B45309]">
                  {selectedCat.cost} 円
                </div>
              </div>

              <div className="bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg px-2.5 py-1.5">
                <div className="flex items-center gap-1 text-[10px] font-bold text-[#64748B]">
                  <Timer className="w-3 h-3 text-[#475569]" />
                  <span>再生産時間</span>
                </div>
                <div className="font-num text-xs font-extrabold text-[#0F172A]">
                  {selectedCat.cooldownSec.toFixed(1)} 秒
                </div>
              </div>
            </div>

            {/* Trait & Fair Mode Reference */}
            <div className="flex flex-col gap-1">
              <div
                className={`border rounded-lg px-2.5 py-1 text-[11px] font-bold ${
                  traitInfo
                    ? traitInfo.colorClass
                    : 'bg-slate-50 border-slate-200 text-[#475569]'
                }`}
              >
                特性: {traitInfo ? traitInfo.label : '特殊属性なし（汎用ステータス型）'}
              </div>
              <div className="text-[10px] font-semibold text-[#64748B] px-1">
                オンライン統一ルール(Lv.10)時：HP{' '}
                <span className="font-num font-bold text-[#334155]">{fairHp}</span> / 攻撃{' '}
                <span className="font-num font-bold text-[#334155]">{fairAtk}</span>
              </div>
            </div>
          </div>

          {/* Action CTA */}
          {!isSelectedUnlocked ? (
            <div className="w-full rounded-xl py-2 bg-slate-200 border-2 border-[#94A3B8] text-center text-xs font-extrabold text-[#475569]">
              ガチャで獲得後に編成可能
            </div>
          ) : isSelectedInDeck ? (
            <button
              type="button"
              disabled={!canRemoveFromDeck}
              onClick={() => {
                sound.playClick();
                onToggleDeckCat(selectedCat.id);
              }}
              className={`w-full rounded-xl py-2 border-2 border-[#3E4856] text-xs font-extrabold transition-all ${
                canRemoveFromDeck
                  ? 'bg-[#FEE2E2] text-[#991B1B] hover:bg-[#FECACA] cursor-pointer'
                  : 'bg-slate-200 text-slate-500 cursor-not-allowed'
              }`}
            >
              {canRemoveFromDeck ? 'デッキから外す' : '出撃デッキには最低1体必要です'}
            </button>
          ) : (
            <button
              type="button"
              disabled={!canAddToDeck}
              onClick={() => {
                sound.playUpgrade();
                onToggleDeckCat(selectedCat.id);
              }}
              className={`w-full rounded-xl py-2 border-2 border-[#3E4856] text-xs font-extrabold transition-all ${
                canAddToDeck
                  ? 'shibu-cta text-[#0F172A] cursor-pointer'
                  : 'bg-slate-200 text-slate-500 cursor-not-allowed'
              }`}
            >
              {canAddToDeck ? 'デッキに編成する' : 'デッキ上限（5/5）に達しています'}
            </button>
          )}
        </div>
      </div>
    </SubScreenShell>
  );
};

/* 4. GACHA */
export const GachaView: React.FC<{
  save: GameSaveState;
  onPullGacha: (mode: 'CATFOOD' | 'RARE_TICKET' | 'NORMAL_TICKET') => string | null;
  onBack: () => void;
}> = ({ save, onPullGacha, onBack }) => {
  const [pulledId, setPulledId] = useState<string | null>(null);

  const pulledUnit = CAT_UNITS.find((c) => c.id === pulledId);

  const triggerPull = (mode: 'CATFOOD' | 'RARE_TICKET' | 'NORMAL_TICKET') => {
    const id = onPullGacha(mode);
    if (id) {
      sound.playVictory();
      setPulledId(id);
    }
  };

  return (
    <SubScreenShell titleJa="渋にゃんガチャ" titleEn="GACHA" save={save} onBack={onBack}>
      <div className="grid grid-cols-12 gap-3 h-full items-center">
        <div className="col-span-7 bg-[#E7EDF2] border-2 border-[#3E4856] rounded-2xl p-4 flex flex-col justify-between h-full">
          <div>
            <div className="text-xs font-bold text-[#B45309] mb-1">PICKUP EVENT</div>
            <h2 className="text-lg sm:text-xl font-extrabold text-[#0F172A] mb-1">
              超激レア出現！渋猫祭ガチャ
            </h2>
            <p className="text-xs text-[#334155] mb-3">
              引いたキャラクターは「貯蔵庫 / STORAGE」に送られます。レア以上の渋にゃんを狙おう！
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              disabled={save.catFood < 150}
              onClick={() => triggerPull('CATFOOD')}
              className={`rounded-xl py-2.5 px-2 border-2 border-[#3E4856] flex flex-col items-center cursor-pointer ${
                save.catFood >= 150 ? 'shibu-cta' : 'bg-slate-200 text-slate-500 cursor-not-allowed'
              }`}
            >
              <span className="text-xs font-extrabold">レアガチャ</span>
              <span className="font-num text-[11px] font-bold">ネコカン 150</span>
            </button>

            <button
              type="button"
              disabled={save.rareTickets < 1}
              onClick={() => triggerPull('RARE_TICKET')}
              className={`rounded-xl py-2.5 px-2 border-2 border-[#3E4856] flex flex-col items-center cursor-pointer ${
                save.rareTickets >= 1
                  ? 'bg-[#FCE09B] hover:brightness-105'
                  : 'bg-slate-200 text-slate-500 cursor-not-allowed'
              }`}
            >
              <span className="text-xs font-extrabold">レアチケ使用</span>
              <span className="font-num text-[11px] font-bold">所持 {save.rareTickets}枚</span>
            </button>

            <button
              type="button"
              disabled={save.normalTickets < 1}
              onClick={() => triggerPull('NORMAL_TICKET')}
              className={`rounded-xl py-2.5 px-2 border-2 border-[#3E4856] flex flex-col items-center cursor-pointer ${
                save.normalTickets >= 1
                  ? 'bg-white hover:bg-slate-50'
                  : 'bg-slate-200 text-slate-500 cursor-not-allowed'
              }`}
            >
              <span className="text-xs font-extrabold">にゃんチケ</span>
              <span className="font-num text-[11px] font-bold">所持 {save.normalTickets}枚</span>
            </button>
          </div>
        </div>

        <div className="col-span-5 bg-white border-2 border-[#3E4856] rounded-2xl p-4 h-full flex flex-col items-center justify-center text-center">
          {pulledUnit ? (
            <>
              <span className="text-[11px] font-extrabold text-[#D97706] mb-1">
                {pulledUnit.rarity} 獲得！
              </span>
              <CatSprite catId={pulledUnit.id} size={74} className="animate-float-slow mb-1" />
              <div className="text-base font-extrabold text-[#0F172A]">{pulledUnit.name}</div>
              <div className="text-[11px] text-[#475569] mt-0.5">
                貯蔵庫に保管されました
              </div>
            </>
          ) : (
            <>
              <Sparkles className="w-9 h-9 text-[#D97706] mb-2" />
              <div className="text-sm font-bold text-[#334155]">カプセル待機中</div>
              <div className="text-xs text-[#64748B] mt-1">左のボタンからガチャを回そう</div>
            </>
          )}
        </div>
      </div>
    </SubScreenShell>
  );
};

/* 5. STORAGE */
export const StorageView: React.FC<{
  save: GameSaveState;
  onUseStorageUnit: (index: number) => void;
  onExchangeStorageUnit: (index: number) => void;
  onBack: () => void;
}> = ({ save, onUseStorageUnit, onExchangeStorageUnit, onBack }) => {
  return (
    <SubScreenShell titleJa="貯蔵庫" titleEn="STORAGE" save={save} onBack={onBack}>
      {save.storageUnitIds.length === 0 ? (
        <div className="h-full flex flex-col items-center justify-center text-center bg-white border-2 border-[#CBD5E1] rounded-2xl p-6">
          <p className="text-sm font-bold text-[#334155]">貯蔵庫は空です</p>
          <p className="text-xs text-[#64748B] mt-1">ガチャで獲得したキャラがここに保管されます。</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {save.storageUnitIds.map((id, idx) => {
            const cat = CAT_UNITS.find((c) => c.id === id);
            if (!cat) return null;
            return (
              <div
                key={`${id}-${idx}`}
                className="bg-white border-2 border-[#3E4856] rounded-xl p-3 flex items-center justify-between gap-2"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <CatSprite catId={cat.id} size={42} />
                  <div className="min-w-0">
                    <div className="text-xs sm:text-sm font-extrabold truncate">{cat.name}</div>
                    <div className="text-[10px] font-bold text-[#475569]">{cat.rarity}</div>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      sound.playUpgrade();
                      onUseStorageUnit(idx);
                    }}
                    className="shibu-cta rounded-lg px-2.5 py-1 text-[11px] font-extrabold cursor-pointer"
                  >
                    使う
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      sound.playClick();
                      onExchangeStorageUnit(idx);
                    }}
                    className="shibu-btn rounded-lg px-2 py-1 text-[11px] font-bold cursor-pointer"
                  >
                    +200XP
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </SubScreenShell>
  );
};

/* 6. GAMATOTO */
export const GamatotoView: React.FC<{
  save: GameSaveState;
  onStartExpedition: (area: string) => void;
  onClaimExpedition: () => void;
  onBack: () => void;
}> = ({ save, onStartExpedition, onClaimExpedition, onBack }) => {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(t);
  }, []);

  const remainingSec =
    save.gamatoto.isExpeditionActive && save.gamatoto.endTimeMs
      ? Math.max(0, Math.ceil((save.gamatoto.endTimeMs - now) / 1000))
      : 0;
  const isReady = save.gamatoto.isExpeditionActive && remainingSec === 0;

  return (
    <SubScreenShell titleJa="ガマトト探検隊" titleEn="GAMATOTO" save={save} onBack={onBack}>
      <div className="bg-[#E7EDF2] border-2 border-[#3E4856] rounded-2xl p-4 sm:p-5 flex items-center justify-between gap-4 h-full">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-white border-2 border-[#3E4856] flex items-center justify-center shrink-0">
            <Compass className="w-8 h-8 text-[#D97706]" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-extrabold text-[#0F172A]">
              {save.gamatoto.isExpeditionActive
                ? isReady
                  ? '探検隊が帰還しました！'
                  : `${save.gamatoto.areaName} を探索中…`
                : 'ガマトト隊員を探検に出発させよう'}
            </h2>
            <p className="text-xs text-[#475569] mt-1">
              10秒の短時間探検で XP と ネコカン を持ち帰ります（完了回数:{' '}
              <span className="font-num font-bold">{save.gamatoto.expeditionsCompleted}</span>）
            </p>
          </div>
        </div>

        <div className="shrink-0">
          {!save.gamatoto.isExpeditionActive && (
            <button
              type="button"
              onClick={() => {
                sound.playDeploy();
                onStartExpedition('渋谷・路地裏探索');
              }}
              className="shibu-cta rounded-xl px-5 py-3 text-sm font-extrabold cursor-pointer"
            >
              探検に出発 (10秒)
            </button>
          )}
          {save.gamatoto.isExpeditionActive && !isReady && (
            <div className="shibu-box rounded-xl px-5 py-3 font-num text-sm font-extrabold">
              あと {remainingSec} 秒
            </div>
          )}
          {isReady && (
            <button
              type="button"
              onClick={() => {
                sound.playVictory();
                onClaimExpedition();
              }}
              className="shibu-cta rounded-xl px-5 py-3 text-sm font-extrabold cursor-pointer"
            >
              報酬を受け取る！
            </button>
          )}
        </div>
      </div>
    </SubScreenShell>
  );
};

/* 7. MISSIONS */
export const MissionsView: React.FC<{
  save: GameSaveState;
  onClaimMission: (missionId: string) => void;
  onBack: () => void;
}> = ({ save, onClaimMission, onBack }) => (
  <SubScreenShell titleJa="ミッション" titleEn="MISSIONS" save={save} onBack={onBack}>
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
      {MISSIONS.map((m) => {
        const progress = Math.min(m.targetCount, save.stats[m.progressKey]);
        const claimed = save.claimedMissionIds.includes(m.id);
        const ready = progress >= m.targetCount && !claimed;
        return (
          <div
            key={m.id}
            className="bg-white border-2 border-[#3E4856] rounded-xl p-3 flex items-center justify-between gap-2"
          >
            <div>
              <div className="text-sm font-extrabold text-[#0F172A]">{m.title}</div>
              <div className="text-xs text-[#475569]">{m.description}</div>
              <div className="font-num text-[11px] font-bold text-[#334155] mt-1">
                進捗: {progress}/{m.targetCount} · 報酬: {m.rewardAmount}{' '}
                {m.rewardType === 'XP' ? 'XP' : m.rewardType === 'CATFOOD' ? 'ネコカン' : 'チケ'}
              </div>
            </div>
            <button
              type="button"
              disabled={!ready}
              onClick={() => {
                sound.playVictory();
                onClaimMission(m.id);
              }}
              className={`rounded-xl px-3 py-2 border-2 border-[#3E4856] text-xs font-extrabold shrink-0 ${
                claimed
                  ? 'bg-slate-200 text-slate-500 cursor-default'
                  : ready
                  ? 'shibu-cta cursor-pointer'
                  : 'bg-slate-100 text-slate-400 cursor-not-allowed'
              }`}
            >
              {claimed ? '受取済' : ready ? '受取' : '未達成'}
            </button>
          </div>
        );
      })}
    </div>
  </SubScreenShell>
);

/* 8. SHOP */
export const ShopView: React.FC<{
  save: GameSaveState;
  onBuyItem: (item: ShopItem) => void;
  onBack: () => void;
}> = ({ save, onBuyItem, onBack }) => (
  <SubScreenShell titleJa="アイテムショップ" titleEn="ITEM SHOP" save={save} onBack={onBack}>
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
      {SHOP_ITEMS.map((item) => {
        const canBuy = save.catFood >= item.priceCatFood;
        return (
          <div
            key={item.id}
            className="bg-white border-2 border-[#3E4856] rounded-xl p-3 flex items-center justify-between gap-3"
          >
            <div className="flex items-start gap-2.5">
              <ShoppingBag className="w-5 h-5 text-[#D97706] shrink-0 mt-0.5" />
              <div>
                <div className="text-sm font-extrabold">
                  {item.name}{' '}
                  <span className="font-num text-xs text-[#475569]">(所持: {save.items[item.id]})</span>
                </div>
                <div className="text-xs text-[#475569]">{item.description}</div>
              </div>
            </div>
            <button
              type="button"
              disabled={!canBuy}
              onClick={() => {
                sound.playUpgrade();
                onBuyItem(item);
              }}
              className={`rounded-xl px-3 py-2 border-2 border-[#3E4856] text-xs font-extrabold shrink-0 ${
                canBuy ? 'shibu-cta cursor-pointer' : 'bg-slate-200 text-slate-500 cursor-not-allowed'
              }`}
            >
              {item.priceCatFood} 缶
            </button>
          </div>
        );
      })}
    </div>
  </SubScreenShell>
);

/* 9. PREMIUM, TICKETS, MENU */
export const PremiumView: React.FC<{
  save: GameSaveState;
  onActivatePremium: () => void;
  onBack: () => void;
}> = ({ save, onActivatePremium, onBack }) => (
  <SubScreenShell titleJa="プレミアム" titleEn="PREMIUM" save={save} onBack={onBack}>
    <div className="bg-[#E7EDF2] border-2 border-[#3E4856] rounded-2xl p-5 flex items-center justify-between gap-4 h-full">
      <div className="flex items-center gap-4">
        <div className="w-14 h-14 rounded-2xl bg-[#FCE09B] border-2 border-[#3E4856] flex items-center justify-center shrink-0">
          <Crown className="w-7 h-7 text-[#92400E]" />
        </div>
        <div>
          <h2 className="text-lg font-extrabold text-[#0F172A]">渋にゃんゴールド会員</h2>
          <p className="text-xs text-[#334155] mt-1">
            初回特典として「ネコカン +100」＆「レアチケット +1」を受け取れます。
          </p>
        </div>
      </div>
      <button
        type="button"
        disabled={save.isPremiumPass}
        onClick={() => {
          sound.playVictory();
          onActivatePremium();
        }}
        className={`rounded-xl px-5 py-3 border-2 border-[#3E4856] text-sm font-extrabold shrink-0 ${
          save.isPremiumPass ? 'bg-slate-200 text-slate-500 cursor-default' : 'shibu-cta cursor-pointer'
        }`}
      >
        {save.isPremiumPass ? '会員特典受取済' : '特典を受け取る'}
      </button>
    </div>
  </SubScreenShell>
);

export const TicketsView: React.FC<{
  save: GameSaveState;
  onGoGacha: () => void;
  onBack: () => void;
}> = ({ save, onGoGacha, onBack }) => (
  <SubScreenShell titleJa="チケット確認" titleEn="TICKETS" save={save} onBack={onBack}>
    <div className="grid grid-cols-2 gap-3 h-full items-center">
      <div className="bg-white border-2 border-[#3E4856] rounded-2xl p-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Ticket className="w-8 h-8 text-[#3E4856]" />
          <div>
            <div className="text-sm font-extrabold">にゃんこチケット</div>
            <div className="font-num text-xl font-extrabold">{save.normalTickets} 枚</div>
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            sound.playClick();
            onGoGacha();
          }}
          className="shibu-btn rounded-xl px-3 py-2 text-xs font-bold cursor-pointer"
        >
          ガチャへ
        </button>
      </div>

      <div className="bg-[#FFFBEB] border-2 border-[#3E4856] rounded-2xl p-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Gift className="w-8 h-8 text-[#D97706]" />
          <div>
            <div className="text-sm font-extrabold">レアチケット</div>
            <div className="font-num text-xl font-extrabold text-[#B45309]">
              {save.rareTickets} 枚
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            sound.playClick();
            onGoGacha();
          }}
          className="shibu-cta rounded-xl px-3 py-2 text-xs font-extrabold cursor-pointer"
        >
          ガチャへ
        </button>
      </div>
    </div>
  </SubScreenShell>
);

export const MenuView: React.FC<{
  save: GameSaveState;
  onToggleSound: () => void;
  onResetSave: () => void;
  onBack: () => void;
}> = ({ save, onToggleSound, onResetSave, onBack }) => (
  <SubScreenShell titleJa="メニュー" titleEn="MENU" save={save} onBack={onBack}>
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
      <button
        type="button"
        onClick={onToggleSound}
        className="bg-white border-2 border-[#3E4856] rounded-xl p-4 flex items-center justify-between cursor-pointer hover:bg-slate-50"
      >
        <div className="flex items-center gap-3">
          {save.soundEnabled ? (
            <Volume2 className="w-6 h-6 text-[#0F172A]" />
          ) : (
            <VolumeX className="w-6 h-6 text-[#94A3B8]" />
          )}
          <div className="text-left">
            <div className="text-sm font-extrabold">サウンド効果 (SE)</div>
            <div className="text-xs text-[#475569]">バトルやタップ時の効果音を切り替え</div>
          </div>
        </div>
        <span className="font-bold text-xs px-2.5 py-1 rounded bg-[#E7EDF2] border border-[#3E4856]">
          {save.soundEnabled ? 'ON' : 'OFF'}
        </span>
      </button>

      <button
        type="button"
        onClick={() => {
          sound.playClick();
          onResetSave();
        }}
        className="bg-white border-2 border-[#3E4856] rounded-xl p-4 flex items-center justify-between cursor-pointer hover:bg-rose-50"
      >
        <div className="flex items-center gap-3">
          <RotateCcw className="w-6 h-6 text-[#DC2626]" />
          <div className="text-left">
            <div className="text-sm font-extrabold text-[#DC2626]">セーブデータ初期化</div>
            <div className="text-xs text-[#475569]">ランク213・XP637・ネコカン402に戻す</div>
          </div>
        </div>
      </button>
    </div>
  </SubScreenShell>
);
