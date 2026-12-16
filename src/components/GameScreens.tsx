import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  Check,
  Coins,
  Compass,
  Cpu,
  Crosshair,
  Crown,
  FastForward,
  Gauge,
  Gift,
  Globe,
  Heart,
  Lock,
  RotateCcw,
  ShoppingBag,
  Sparkles,
  Swords,
  Ticket,
  Timer,
  Undo2,
  UserPlus,
  Users,
  Volume2,
  VolumeX,
  X,
  Zap,
} from 'lucide-react';
import {
  BASE_UPGRADE_TICKETS,
  CAT_UNITS,
  ENEMY_UNITS,
  GachaBannerId,
  GACHA_RATE_INFO,
  GAMATOTO_AREAS,
  GAMATOTO_STORIES,
  getCaptainNextXp,
  getEnemyTraits,
  getMissionProgress,
  getOnlineDeckIds,
  getSubStoryDeckIds,
  isMainStoryCleared,
  MISSIONS,
  OFFLINE_CHAPTERS,
  SHOP_ITEMS,
  STAGES,
} from '../data/gameData';
import {
  BattleMode,
  GameSaveState,
  MissionCategory,
  MissionItem,
  OfflineChapter,
  ScreenView,
  ShopItem,
  StageData,
  Trait,
} from '../types/game';
import { sound } from '../utils/sound';
import { CatSprite, EnemySprite, GamatotoSprite } from './CatSprite';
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
      <div className="h-full flex flex-col">
        <div className="grid grid-cols-2 gap-5 flex-1 min-h-0">
          {/* Offline Mode Button */}
          <button
            type="button"
            onClick={() => {
              sound.playDeploy();
              onProceedOffline();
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
              sound.playDeploy();
              onProceedOnline();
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
      </div>
    </SubScreenShell>
  );
};

/* 0.5 OFFLINE CHAPTER SELECT (SUB / MAIN / CHALLENGE) */
export const OfflineChapterSelectView: React.FC<{
  save: GameSaveState;
  mode: BattleMode;
  onChangeMode: (mode: BattleMode) => void;
  onSelectChapter: (chapter: OfflineChapter) => void;
  onBack: () => void;
}> = ({ save, mode, onChangeMode, onSelectChapter, onBack }) => {
  const ownedEnemyCount = CAT_UNITS.filter(
    (c) => c.onlineOnly && save.unlockedCatIds.includes(c.id)
  ).length;
  const mainCleared = isMainStoryCleared(save);

  return (
    <SubScreenShell
      titleJa="オフライン編選択"
      titleEn="OFFLINE CHAPTERS"
      save={save}
      onBack={onBack}
      headerRightExtra={<ModeTogglePill mode={mode} onChange={onChangeMode} />}
    >
      <div className="grid grid-cols-3 gap-4 h-full min-h-0">
        {OFFLINE_CHAPTERS.map((ch) => {
          const chStages = STAGES.filter((s) => (s.chapter ?? 'MAIN') === ch.id);
          const clearedCount = chStages.filter((s) =>
            save.clearedStageIds.includes(s.id)
          ).length;
          const isMain = ch.id === 'MAIN';
          const isSub = ch.id === 'SUB';
          const isEmpty = chStages.length === 0;

          return (
            <button
              key={ch.id}
              type="button"
              onClick={() => {
                sound.playDeploy();
                onSelectChapter(ch.id);
              }}
              className={`rounded-2xl border-2 border-[#3E4856] p-4 flex flex-col items-center justify-between text-center cursor-pointer transition-all ${
                isMain
                  ? 'bg-gradient-to-b from-[#FDE3A7] to-[#F7C973] shadow-[0_4px_0_#C49D52] hover:brightness-102'
                  : isSub
                  ? 'bg-gradient-to-b from-[#E0E7FF] to-[#C7D2FE] shadow-[0_4px_0_#6366F1] hover:brightness-102'
                  : 'bg-[#E7EDF2] hover:bg-[#DCE5EC] shadow-[0_2px_0_#BAC4CF]'
              }`}
            >
              <div className="w-full flex items-center justify-between text-[10px] font-extrabold">
                <span className="tracking-wider text-[#475569]">{ch.englishTitle}</span>
                {isEmpty ? (
                  <span className="px-2 py-0.5 rounded bg-white/90 border border-[#94A3B8] text-[#64748B]">
                    準備中
                  </span>
                ) : (
                  <span className="px-2 py-0.5 rounded bg-white/90 border border-[#3E4856] font-num text-[#15803D]">
                    クリア {clearedCount}/{chStages.length}
                  </span>
                )}
              </div>

              <div className="my-2 flex flex-col items-center">
                <div
                  className={`w-13 h-13 rounded-2xl border-2 border-[#3E4856] flex items-center justify-center mb-2.5 ${
                    isMain || isSub ? 'bg-white' : 'bg-white/80'
                  }`}
                >
                  {isSub ? (
                    <BookOpen className="w-6 h-6 text-[#4338CA]" />
                  ) : isMain ? (
                    <Swords className="w-6 h-6 text-[#B45309]" />
                  ) : (
                    <Crown className="w-6 h-6 text-[#DC2626]" />
                  )}
                </div>
                <div className="text-xl font-extrabold text-[#0F172A] tracking-wide">
                  {ch.title}
                </div>
                <p className="text-xs font-semibold text-[#334155] mt-1.5 leading-relaxed">
                  {ch.description}
                </p>
                {isSub && (
                  <div className="mt-2 flex items-center justify-center gap-1.5 flex-wrap">
                    <span className="px-2 py-0.5 rounded bg-white/90 border border-[#4338CA] text-[10px] font-extrabold text-[#3730A3]">
                      所持敵キャラ {ownedEnemyCount}体
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded border text-[10px] font-extrabold ${
                        mainCleared
                          ? 'bg-[#FEF3C7] border-[#D97706] text-[#92400E]'
                          : 'bg-white/80 border-[#64748B] text-[#475569]'
                      }`}
                    >
                      {mainCleared ? '極ガチャ解放済' : 'メイン全クリアで極ガチャ解放'}
                    </span>
                  </div>
                )}
              </div>

              <div
                className={`w-full rounded-xl py-2 border-2 border-[#3E4856] text-xs font-extrabold ${
                  isMain || isSub ? 'bg-white text-[#0F172A]' : 'bg-white/75 text-[#475569]'
                }`}
              >
                {isEmpty ? '近日公開（中身準備中）' : `${chStages.length} ステージを選択 →`}
              </div>
            </button>
          );
        })}
      </div>
    </SubScreenShell>
  );
};

/* 1. STAGE SELECT */
export const StageSelectView: React.FC<{
  save: GameSaveState;
  mode: BattleMode;
  chapter?: OfflineChapter;
  onChangeMode: (mode: BattleMode) => void;
  initialStageId?: string;
  onStartBattle: (stage: StageData) => void;
  onToggleBoost: (key: ShopItem['id']) => void;
  onOpenDeck?: () => void;
  onOpenGacha?: () => void;
  onOpenPowerUp?: () => void;
  onBack: () => void;
}> = ({
  save,
  mode,
  chapter = 'MAIN',
  onChangeMode,
  initialStageId,
  onStartBattle,
  onToggleBoost,
  onOpenDeck,
  onOpenGacha,
  onOpenPowerUp,
  onBack,
}) => {
  const chapterMeta = OFFLINE_CHAPTERS.find((c) => c.id === chapter) ?? OFFLINE_CHAPTERS[1];
  const isSubStory = chapter === 'SUB';
  const chapterStages = STAGES.filter((s) => (s.chapter ?? 'MAIN') === chapter);
  const [selectedId, setSelectedId] = useState(
    initialStageId ?? chapterStages[0]?.id ?? ''
  );
  const selectedStage =
    chapterStages.find((s) => s.id === selectedId) ?? chapterStages[0] ?? null;
  const activeStageDeckIds = isSubStory
    ? getSubStoryDeckIds(save)
    : save.deckIds.filter((catId) => !CAT_UNITS.find((c) => c.id === catId)?.onlineOnly);
  const canLaunchSubStory = !isSubStory || activeStageDeckIds.length > 0;
  const uniqueEnemyIds = selectedStage
    ? Array.from(new Set(selectedStage.waves.map((w) => w.enemyId)))
    : [];
  const isSelectedCleared = selectedStage
    ? save.clearedStageIds.includes(selectedStage.id)
    : false;
  const hasRadar = save.activeBoosts.treasureRadar && save.items.treasureRadar > 0;
  const displayXp = selectedStage
    ? hasRadar
      ? Math.round(selectedStage.rewardXp * 1.5)
      : selectedStage.rewardXp
    : 0;
  const baseCatFood = selectedStage
    ? isSelectedCleared
      ? Math.floor(selectedStage.rewardCatFood / 2)
      : selectedStage.rewardCatFood
    : 0;
  const displayCatFood = hasRadar ? Math.round(baseCatFood * 1.5) : baseCatFood;

  const boostMeta: Record<
    ShopItem['id'],
    { label: string; effect: string; activeBg: string; icon: React.ReactNode }
  > = {
    speedUp: {
      label: 'スピードアップ',
      effect: '2倍速解放',
      activeBg: 'bg-[#BAE6FD] text-[#0F172A]',
      icon: <FastForward className="w-3.5 h-3.5 shrink-0" />,
    },
    richCat: {
      label: 'ネコボン',
      effect: '働きLvMAX',
      activeBg: 'bg-[#FCE09B] text-[#0F172A]',
      icon: <Coins className="w-3.5 h-3.5 shrink-0" />,
    },
    catCpu: {
      label: 'ニャンピュータ',
      effect: 'AI自動出撃',
      activeBg: 'bg-[#A7F3D0] text-[#0F172A]',
      icon: <Cpu className="w-3.5 h-3.5 shrink-0" />,
    },
    treasureRadar: {
      label: 'トレジャーレーダー',
      effect: '報酬1.5倍',
      activeBg: 'bg-[#FDE68A] text-[#92400E]',
      icon: <Sparkles className="w-3.5 h-3.5 shrink-0" />,
    },
  };

  return (
    <SubScreenShell
      titleJa={chapterMeta.title}
      titleEn={chapterMeta.englishTitle}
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
      ) : !selectedStage ? (
        <div className="h-full bg-[#E7EDF2] border-2 border-[#3E4856] rounded-2xl p-6 flex flex-col items-center justify-center text-center">
          <div className="w-14 h-14 rounded-2xl bg-white border-2 border-[#3E4856] flex items-center justify-center mb-3">
            <Lock className="w-7 h-7 text-[#64748B]" />
          </div>
          <h2 className="text-xl font-extrabold text-[#0F172A] mb-1">
            {chapterMeta.title}（準備中）
          </h2>
          <p className="text-xs font-semibold text-[#475569] max-w-md mb-5">
            この編のステージはまだ実装されていません。既存のオフラインステージは「メインストーリー編」でプレイできます。
          </p>
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onBack();
            }}
            className="shibu-cta rounded-xl px-6 py-2.5 text-sm font-extrabold cursor-pointer"
          >
            編選択に戻る
          </button>
        </div>
      ) : (
      <div className="grid grid-cols-12 gap-4 h-full min-h-0">
        {/* Left: Scrollable Stage List */}
        <div className="col-span-5 flex flex-col gap-2.5 min-h-0 overflow-y-auto pr-1">
          {chapterStages.map((st) => {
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
                className={`rounded-xl border-2 px-3.5 py-2.5 text-left cursor-pointer transition-all flex items-center justify-between shrink-0 ${
                  active
                    ? st.isExtreme
                      ? 'bg-[#FECACA] border-[#991B1B] shadow-[0_2px_0_#991B1B]'
                      : 'bg-[#FCE09B] border-[#3E4856] shadow-[0_2px_0_#C49D52]'
                    : st.isExtreme
                    ? 'bg-[#FFF1F2] border-[#DC2626] hover:bg-[#FFE4E6]'
                    : 'bg-[#E7EDF2] border-[#3E4856] hover:bg-[#DCE5EC]'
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
                    {st.isExtreme && (
                      <span className="text-[10px] font-extrabold text-[#DC2626] shrink-0">
                        ゲキムズ
                      </span>
                    )}
                  </div>
                  <div
                    className={`text-[11px] font-semibold mt-0.5 ${
                      st.isExtreme ? 'text-[#991B1B] font-bold' : 'text-[#475569]'
                    }`}
                  >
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
                  <span
                    className={`text-[11px] font-bold tracking-wider ${
                      selectedStage.isExtreme ? 'text-[#DC2626]' : 'text-[#475569]'
                    }`}
                  >
                    {selectedStage.englishTitle}
                  </span>
                  {selectedStage.isZombieOutbreak && (
                    <span className="text-[11px] font-extrabold text-[#6D28D9]">
                      · ゾンビ襲来イベント中
                    </span>
                  )}
                  {selectedStage.isExtreme && (
                    <span className="text-[11px] font-extrabold text-[#DC2626]">
                      · 超育成必須
                    </span>
                  )}
                </div>
                <h2 className="text-xl font-extrabold text-[#0F172A] leading-tight">
                  {selectedStage.title}
                </h2>
                <p className="text-xs text-[#334155] leading-snug mt-1">
                  {selectedStage.subtitle}
                </p>
                {selectedStage.recommendedNote && (
                  <p className="text-[11px] font-extrabold text-[#B91C1C] mt-1">
                    {selectedStage.recommendedNote}
                  </p>
                )}
              </div>

              {/* Appearing Enemies Preview */}
              <div className="bg-white/80 border border-[#CBD5E1] rounded-xl px-2.5 py-1.5 flex items-center gap-1.5 shrink-0">
                {uniqueEnemyIds.slice(0, 4).map((eid) => (
                  <EnemySprite key={eid} enemyId={eid} size={32} />
                ))}
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2.5 bg-white/85 border border-[#CBD5E1] rounded-xl p-2 text-center">
              <div>
                <div className="text-[11px] text-[#64748B] font-bold">敵城体力</div>
                <div className="font-num text-base font-extrabold text-[#0F172A]">
                  {selectedStage.castleHp.toLocaleString()}
                </div>
              </div>
              <div>
                <div className="text-[11px] text-[#64748B] font-bold">
                  クリアXP{hasRadar && <span className="text-[#D97706] ml-1">1.5x</span>}
                </div>
                <div
                  className={`font-num text-base font-extrabold ${
                    hasRadar ? 'text-[#B45309]' : 'text-[#0F172A]'
                  }`}
                >
                  +{displayXp.toLocaleString()}
                </div>
              </div>
              <div>
                <div className="text-[11px] text-[#64748B] font-bold">
                  {isSelectedCleared ? 'クリアネコカン' : '初回ネコカン'}
                  {hasRadar && <span className="text-[#D97706] ml-1">1.5x</span>}
                </div>
                <div className="font-num text-base font-extrabold text-[#B45309]">
                  +{displayCatFood}
                </div>
              </div>
            </div>

            {/* Active Deck Row */}
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-[11px] font-bold text-[#475569] mr-0.5">
                  {isSubStory ? '敵編成:' : '編成:'}
                </span>
                {activeStageDeckIds.length > 0 ? (
                  activeStageDeckIds.map((catId) => (
                    <div
                      key={catId}
                      className={`w-7 h-7 rounded-lg border flex items-center justify-center ${
                        isSubStory
                          ? 'bg-[#EEF2FF] border-[#6366F1]'
                          : 'bg-white border-[#94A3B8]'
                      }`}
                    >
                      <CatSprite catId={catId} size={23} />
                    </div>
                  ))
                ) : (
                  <span className="text-[11px] font-extrabold text-[#DC2626] bg-[#FEE2E2] border border-[#FCA5A5] rounded-lg px-2 py-0.5">
                    所持敵キャラが0体です（ガチャ・貯蔵庫で解放が必要）
                  </span>
                )}
              </div>
              <div className="flex items-center gap-1.5">
                {isSubStory && onOpenDeck && (
                  <button
                    type="button"
                    onClick={() => {
                      sound.playClick();
                      onOpenDeck();
                    }}
                    className="text-[10px] font-extrabold text-[#3730A3] bg-white border border-[#6366F1] rounded-md px-2 py-0.5 hover:bg-[#EEF2FF] cursor-pointer"
                  >
                    編成変更
                  </button>
                )}
                {isSubStory && onOpenPowerUp && (
                  <button
                    type="button"
                    onClick={() => {
                      sound.playClick();
                      onOpenPowerUp();
                    }}
                    className="text-[10px] font-extrabold text-[#B45309] bg-white border border-[#F59E0B] rounded-md px-2 py-0.5 hover:bg-[#FFFBEB] cursor-pointer"
                  >
                    敵強化
                  </button>
                )}
                {!isSubStory && (
                  <span className="text-[10px] font-bold text-[#64748B]">
                    出撃アイテムをタップでON/OFF
                  </span>
                )}
              </div>
            </div>

            {/* Pre-battle Shop Items Grid (All 4 items) */}
            <div className="grid grid-cols-4 gap-1.5">
              {SHOP_ITEMS.map((item) => {
                const meta = boostMeta[item.id];
                const count = save.items[item.id] ?? 0;
                const isActive = save.activeBoosts[item.id] && count > 0;
                const disabled = count <= 0 && !save.activeBoosts[item.id];
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      sound.playClick();
                      onToggleBoost(item.id);
                    }}
                    disabled={disabled}
                    title={item.description}
                    className={`rounded-xl px-1.5 py-1.5 border-2 border-[#3E4856] flex flex-col items-center justify-center text-center transition-all cursor-pointer ${
                      isActive
                        ? `${meta.activeBg} shadow-[0_2px_0_#3E4856]`
                        : 'bg-white text-[#475569] hover:bg-slate-50 disabled:opacity-45 disabled:cursor-not-allowed'
                    }`}
                  >
                    <div className="flex items-center gap-1 text-[10px] font-extrabold leading-tight w-full justify-center">
                      {meta.icon}
                      <span className="truncate">{meta.label}</span>
                    </div>
                    <div className="flex items-center justify-center gap-1 mt-0.5 text-[9px] font-bold">
                      <span className={isActive ? 'text-[#0F172A]' : 'text-[#64748B]'}>
                        {meta.effect}
                      </span>
                      <span className="font-num text-[#B45309]">({count})</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {canLaunchSubStory ? (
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
          ) : (
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                disabled
                className="rounded-xl py-3 border-2 border-[#94A3B8] bg-slate-200 text-slate-500 font-extrabold text-xs cursor-not-allowed"
              >
                敵キャラ未所持のため出陣不可
              </button>
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  onOpenGacha?.();
                }}
                className="shibu-cta rounded-xl py-3 font-extrabold text-sm cursor-pointer"
              >
                ガチャで敵キャラを獲得 →
              </button>
            </div>
          )}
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
                  <div className="flex items-center gap-1">
                    <span className="text-xs sm:text-sm font-extrabold truncate">{cat.name}</span>
                    {cat.onlineOnly && (
                      <span className="px-1 py-0.2 rounded bg-[#E0F2FE] border border-[#7DD3FC] text-[9px] font-extrabold text-[#0369A1] shrink-0">
                        敵・サブ/対人
                      </span>
                    )}
                  </div>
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
  onToggleDeckCat: (catId: string, deckTarget: 'OFFLINE' | 'ONLINE' | 'SUB') => void;
  onCopyNormalToOnline: () => void;
  onBack: () => void;
}> = ({ save, onToggleDeckCat, onCopyNormalToOnline, onBack }) => {
  const [deckTarget, setDeckTarget] = useState<'OFFLINE' | 'ONLINE' | 'SUB'>('OFFLINE');
  const activeDeckIds =
    deckTarget === 'ONLINE'
      ? getOnlineDeckIds(save)
      : deckTarget === 'SUB'
      ? getSubStoryDeckIds(save)
      : save.deckIds;

  const [selectedCatId, setSelectedCatId] = useState<string>(
    save.deckIds[0] ?? CAT_UNITS[0].id
  );

  const selectedCat =
    CAT_UNITS.find((c) => c.id === selectedCatId) ?? CAT_UNITS[0];
  const isSelectedUnlocked = save.unlockedCatIds.includes(selectedCat.id);
  const isSelectedInDeck = activeDeckIds.includes(selectedCat.id);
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

  const isRestrictedEnemyInMain =
    deckTarget === 'OFFLINE' && Boolean(selectedCat.onlineOnly);
  const isRestrictedAllyInSub =
    deckTarget === 'SUB' && !selectedCat.onlineOnly;
  const isRestrictedByMode = isRestrictedEnemyInMain || isRestrictedAllyInSub;
  const canRemoveFromDeck = isSelectedInDeck && activeDeckIds.length > 1;
  const canAddToDeck =
    !isSelectedInDeck && activeDeckIds.length < 5 && !isRestrictedByMode;

  const deckHeaderTabs = (
    <div className="flex items-center gap-1 p-1 rounded-xl bg-[#DCE4EC] border-2 border-[#3E4856]">
      <button
        type="button"
        onClick={() => {
          sound.playClick();
          setDeckTarget('OFFLINE');
        }}
        className={`px-2.5 py-1 rounded-lg text-xs font-extrabold transition-colors cursor-pointer ${
          deckTarget === 'OFFLINE'
            ? 'bg-[#FCE09B] text-[#0F172A] shadow-xs'
            : 'text-[#475569] hover:text-[#0F172A]'
        }`}
      >
        通常デッキ
      </button>
      <button
        type="button"
        onClick={() => {
          sound.playClick();
          setDeckTarget('SUB');
        }}
        className={`px-2.5 py-1 rounded-lg text-xs font-extrabold transition-colors cursor-pointer flex items-center gap-1 ${
          deckTarget === 'SUB'
            ? 'bg-[#C7D2FE] text-[#1E1B4B] shadow-xs'
            : 'text-[#475569] hover:text-[#0F172A]'
        }`}
      >
        <BookOpen className="w-3 h-3" />
        <span>サブストーリー</span>
      </button>
      <button
        type="button"
        onClick={() => {
          sound.playClick();
          setDeckTarget('ONLINE');
        }}
        className={`px-2.5 py-1 rounded-lg text-xs font-extrabold transition-colors cursor-pointer flex items-center gap-1 ${
          deckTarget === 'ONLINE'
            ? 'bg-[#38BDF8] text-[#0F172A] shadow-xs'
            : 'text-[#475569] hover:text-[#0F172A]'
        }`}
      >
        <Globe className="w-3 h-3" />
        <span>オンライン専用</span>
      </button>
    </div>
  );

  return (
    <SubScreenShell
      titleJa="キャラクター編成"
      titleEn="CHARACTER DECK"
      save={save}
      onBack={onBack}
      headerRightExtra={deckHeaderTabs}
    >
      <div className="grid grid-cols-12 gap-3 h-full min-h-0">
        {/* Left: Deck Slots + Character Roster */}
        <div className="col-span-7 flex flex-col gap-2.5 min-h-0">
          {/* Active Deck */}
          <div
            className={`border-2 border-[#3E4856] rounded-xl p-2.5 shrink-0 ${
              deckTarget === 'ONLINE'
                ? 'bg-[#E0F2FE]'
                : deckTarget === 'SUB'
                ? 'bg-[#E0E7FF]'
                : 'bg-[#E7EDF2]'
            }`}
          >
            <div className="flex items-center justify-between mb-1.5 gap-2">
              <span className="text-xs font-extrabold text-[#334155]">
                {deckTarget === 'ONLINE'
                  ? `オンライン対戦デッキ（${activeDeckIds.length}/5体 · 敵キャラ編成可）`
                  : deckTarget === 'SUB'
                  ? `サブストーリー専用デッキ（${activeDeckIds.length}/5体 · 所持敵キャラのみ）`
                  : `通常 / メインストーリーデッキ（${activeDeckIds.length}/5体）`}
              </span>
              {deckTarget === 'ONLINE' ? (
                <button
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    onCopyNormalToOnline();
                  }}
                  className="text-[10px] font-extrabold text-[#0369A1] bg-white border border-[#7DD3FC] rounded-md px-2 py-0.5 hover:bg-[#F0F9FF] cursor-pointer shrink-0"
                >
                  通常デッキをコピー
                </button>
              ) : (
                <span className="text-[10px] font-semibold text-[#64748B]">
                  タップで詳細 · ×で外す
                </span>
              )}
            </div>
            <div className="grid grid-cols-5 gap-1.5">
              {[0, 1, 2, 3, 4].map((slotIdx) => {
                const catId = activeDeckIds[slotIdx];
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
                        {activeDeckIds.length > 1 && (
                          <button
                            type="button"
                            aria-label={`${cat.name}をデッキから外す`}
                            onClick={(e) => {
                              e.stopPropagation();
                              sound.playClick();
                              onToggleDeckCat(cat.id, deckTarget);
                            }}
                            className="absolute -top-1.5 -right-1.5 w-4.5 h-4.5 rounded-full bg-[#EF4444] text-white border border-[#3E4856] flex items-center justify-center cursor-pointer hover:brightness-110"
                          >
                            <X className="w-2.5 h-2.5" />
                          </button>
                        )}
                      </>
                    ) : (
                      <span className="text-[10px] font-semibold text-[#94A3B8]">
                        {deckTarget === 'SUB' && slotIdx === 0 ? '敵未所持' : '空き枠'}
                      </span>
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
              const inDeck = activeDeckIds.includes(cat.id);
              const isInspected = cat.id === selectedCat.id;
              const lv = save.catLevels[cat.id] ?? 1;
              const blockedByMode =
                (deckTarget === 'OFFLINE' && Boolean(cat.onlineOnly)) ||
                (deckTarget === 'SUB' && !cat.onlineOnly);

              return (
                <div
                  key={cat.id}
                  className={`rounded-xl border-2 p-2 flex items-center gap-2 transition-all ${
                    isInspected
                      ? 'border-[#0284C7] ring-2 ring-[#38BDF8]/40 bg-[#F0F9FF]'
                      : !unlocked
                      ? 'border-[#94A3B8] bg-slate-200/75 opacity-75'
                      : inDeck
                      ? deckTarget === 'ONLINE'
                        ? 'border-[#3E4856] bg-[#BAE6FD]'
                        : deckTarget === 'SUB'
                        ? 'border-[#3E4856] bg-[#C7D2FE]'
                        : 'border-[#3E4856] bg-[#FCE09B]'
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
                      <div className="text-[10px] font-bold text-[#475569] flex items-center gap-1 flex-wrap">
                        <span>{unlocked ? `Lv.${lv}` : '未解放'}</span>
                        <span>·</span>
                        <span className="font-num">{cat.cost}円</span>
                        {cat.onlineOnly ? (
                          <span className="text-[#4338CA]">· 敵キャラ</span>
                        ) : cat.strongAgainst ? (
                          <span className="text-[#B45309]">· 特効</span>
                        ) : null}
                      </div>
                    </div>
                  </button>

                  {unlocked && (
                    blockedByMode ? (
                      <span
                        className={`px-1.5 py-1 rounded-lg border text-[9px] font-extrabold shrink-0 ${
                          deckTarget === 'SUB'
                            ? 'bg-slate-100 border-slate-300 text-slate-500'
                            : 'bg-[#E0F2FE] border-[#7DD3FC] text-[#0369A1]'
                        }`}
                      >
                        {deckTarget === 'SUB' ? '味方不可' : 'サブ/対人'}
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          sound.playClick();
                          setSelectedCatId(cat.id);
                          onToggleDeckCat(cat.id, deckTarget);
                        }}
                        disabled={
                          (inDeck && activeDeckIds.length <= 1) ||
                          (!inDeck && activeDeckIds.length >= 5)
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
                    )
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
                  {selectedCat.onlineOnly && (
                    <span className="px-1.5 py-0.5 rounded bg-[#E0E7FF] border border-[#4338CA] text-[10px] font-extrabold text-[#3730A3]">
                      オンライン・サブ専用
                    </span>
                  )}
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
                  selectedCat.onlineOnly
                    ? 'bg-[#E0E7FF] border-[#818CF8] text-[#3730A3]'
                    : traitInfo
                    ? traitInfo.colorClass
                    : 'bg-slate-50 border-slate-200 text-[#475569]'
                }`}
              >
                特性:{' '}
                {selectedCat.onlineOnly
                  ? 'オンライン対戦 ＆ サブストーリー専用（メイン編は出撃不可）'
                  : traitInfo
                  ? traitInfo.label
                  : '特殊属性なし（汎用ステータス型）'}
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
          ) : isRestrictedEnemyInMain ? (
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  setDeckTarget('SUB');
                }}
                className="w-full rounded-xl py-2 border-2 border-[#3E4856] bg-[#C7D2FE] hover:bg-[#A5B4FC] text-[11px] font-extrabold text-[#1E1B4B] cursor-pointer"
              >
                サブストーリーで編成 →
              </button>
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  setDeckTarget('ONLINE');
                }}
                className="w-full rounded-xl py-2 border-2 border-[#3E4856] bg-[#BAE6FD] hover:bg-[#7DD3FC] text-[11px] font-extrabold text-[#0F172A] cursor-pointer"
              >
                オンラインで編成 →
              </button>
            </div>
          ) : isRestrictedAllyInSub ? (
            <button
              type="button"
              onClick={() => {
                sound.playClick();
                setDeckTarget('OFFLINE');
              }}
              className="w-full rounded-xl py-2 border-2 border-[#3E4856] bg-[#FCE09B] hover:brightness-105 text-xs font-extrabold text-[#0F172A] cursor-pointer"
            >
              サブストーリーは敵キャラ専用（通常デッキへ切替 →）
            </button>
          ) : isSelectedInDeck ? (
            <button
              type="button"
              disabled={!canRemoveFromDeck}
              onClick={() => {
                sound.playClick();
                onToggleDeckCat(selectedCat.id, deckTarget);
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
                onToggleDeckCat(selectedCat.id, deckTarget);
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
  onPullGacha: (
    mode: 'CATFOOD' | 'RARE_TICKET' | 'NORMAL_TICKET',
    banner: GachaBannerId
  ) => { unitId: string; bonusXp: number } | null;
  onBack: () => void;
}> = ({ save, onPullGacha, onBack }) => {
  const [pulledResult, setPulledResult] = useState<{ unitId: string; bonusXp: number } | null>(null);

  const pulledUnit = pulledResult
    ? CAT_UNITS.find((c) => c.id === pulledResult.unitId)
    : undefined;
  const pulledBaseTicket =
    pulledResult &&
    (pulledResult.unitId === 'base_cannon' || pulledResult.unitId === 'base_wallet')
      ? BASE_UPGRADE_TICKETS[pulledResult.unitId]
      : undefined;
  const mainCleared = isMainStoryCleared(save);

  const triggerPull = (
    mode: 'CATFOOD' | 'RARE_TICKET' | 'NORMAL_TICKET',
    banner: GachaBannerId
  ) => {
    const res = onPullGacha(mode, banner);
    if (res) {
      sound.playVictory();
      setPulledResult(res);
    }
  };

  return (
    <SubScreenShell titleJa="渋にゃんガチャ" titleEn="GACHA" save={save} onBack={onBack}>
      <div className="grid grid-cols-12 gap-3 h-full min-h-0">
        {/* Left: Three Gacha Frames */}
        <div className="col-span-7 flex flex-col gap-2 h-full min-h-0 overflow-y-auto pr-1">
          {/* Frame 1: 渋にゃんガチャ (Normal Initial Allies + Base Power-up Tickets) */}
          <div className="bg-[#E7EDF2] border-2 border-[#3E4856] rounded-2xl p-2.5 flex flex-col justify-between shadow-[0_2px_0_#BAC4CF] shrink-0">
            <div>
              <div className="flex items-center justify-between gap-2 mb-0.5">
                <span className="text-[10px] font-extrabold text-[#475569]">
                  NORMAL CAPSULE · 初期味方 ＆ 城設備
                </span>
                <span className="px-1.5 py-0.5 rounded bg-white border border-[#3E4856] text-[9px] font-extrabold text-[#0F172A]">
                  初期味方・パワーアップ券のみ
                </span>
              </div>
              <h2 className="text-sm font-extrabold text-[#0F172A] leading-tight">
                渋にゃんガチャ
              </h2>
              <p className="text-[10px] text-[#334155] mt-0.5">
                通常の初期味方キャラと、渋にゃん砲・お財布のパワーアップ券のみが出現します。
              </p>
              <div className="flex items-center gap-1 flex-wrap mt-1">
                {GACHA_RATE_INFO.SHIBUNYAN.map((r) => (
                  <span
                    key={r.label}
                    className={`px-1.5 py-0.2 rounded border text-[9px] font-extrabold ${r.colorClass}`}
                  >
                    {r.label} <span className="font-num">{r.ratePct}%</span>
                  </span>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-1.5 mt-2">
              <button
                type="button"
                disabled={save.normalTickets < 1}
                onClick={() => triggerPull('NORMAL_TICKET', 'SHIBUNYAN')}
                className={`rounded-xl py-1.5 px-2 border-2 border-[#3E4856] flex flex-col items-center cursor-pointer ${
                  save.normalTickets >= 1
                    ? 'bg-white hover:bg-[#FFFBEB] shadow-[0_2px_0_#94A3B8]'
                    : 'bg-slate-200 text-slate-500 cursor-not-allowed'
                }`}
              >
                <span className="text-[11px] font-extrabold">にゃんチケ使用</span>
                <span className="font-num text-[10px] font-bold">所持 {save.normalTickets}枚</span>
              </button>

              <button
                type="button"
                disabled={save.catFood < 50}
                onClick={() => triggerPull('CATFOOD', 'SHIBUNYAN')}
                className={`rounded-xl py-1.5 px-2 border-2 border-[#3E4856] flex flex-col items-center cursor-pointer ${
                  save.catFood >= 50 ? 'shibu-cta' : 'bg-slate-200 text-slate-500 cursor-not-allowed'
                }`}
              >
                <span className="text-[11px] font-extrabold">通常ガチャ</span>
                <span className="font-num text-[10px] font-bold">ネコカン 50</span>
              </button>
            </div>
          </div>

          {/* Frame 2: 超激レア出現！渋猫祭ガチャ (All Ally Characters) */}
          <div className="bg-[#FEF3C7] border-2 border-[#3E4856] rounded-2xl p-2.5 flex flex-col justify-between shadow-[0_2px_0_#D97706] shrink-0">
            <div>
              <div className="flex items-center justify-between gap-2 mb-0.5">
                <span className="text-[10px] font-extrabold text-[#B45309]">
                  ALLY FESTIVAL · 味方限定フェス
                </span>
                <span className="px-1.5 py-0.5 rounded bg-white border border-[#D97706] text-[9px] font-extrabold text-[#92400E]">
                  味方キャラ全体
                </span>
              </div>
              <h2 className="text-sm font-extrabold text-[#0F172A] leading-tight">
                超激レア出現！渋猫祭ガチャ
              </h2>
              <p className="text-[10px] text-[#334155] mt-0.5">
                基本から超激レアまで、渋にゃん軍団の味方キャラクターが全体排出されます。
              </p>
              <div className="flex items-center gap-1 flex-wrap mt-1">
                {GACHA_RATE_INFO.SHIBUNYAN_FEST.map((r) => (
                  <span
                    key={r.label}
                    className={`px-1.5 py-0.2 rounded border text-[9px] font-extrabold ${r.colorClass}`}
                  >
                    {r.label} <span className="font-num">{r.ratePct}%</span>
                  </span>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-1.5 mt-2">
              <button
                type="button"
                disabled={save.catFood < 150}
                onClick={() => triggerPull('CATFOOD', 'SHIBUNYAN_FEST')}
                className={`rounded-xl py-1.5 px-2 border-2 border-[#3E4856] flex flex-col items-center cursor-pointer ${
                  save.catFood >= 150 ? 'shibu-cta' : 'bg-slate-200 text-slate-500 cursor-not-allowed'
                }`}
              >
                <span className="text-[11px] font-extrabold">渋猫祭ガチャ</span>
                <span className="font-num text-[10px] font-bold">ネコカン 150</span>
              </button>

              <button
                type="button"
                disabled={save.rareTickets < 1}
                onClick={() => triggerPull('RARE_TICKET', 'SHIBUNYAN_FEST')}
                className={`rounded-xl py-1.5 px-2 border-2 border-[#3E4856] flex flex-col items-center cursor-pointer ${
                  save.rareTickets >= 1
                    ? 'bg-white hover:bg-[#FFFBEB]'
                    : 'bg-slate-200 text-slate-500 cursor-not-allowed'
                }`}
              >
                <span className="text-[11px] font-extrabold">レアチケ使用</span>
                <span className="font-num text-[10px] font-bold">所持 {save.rareTickets}枚</span>
              </button>
            </div>
          </div>

          {/* Frame 3: 渋にゃんこ帝国軍ガチャ (All Characters: Allies + Enemies) */}
          <div className="bg-gradient-to-br from-[#E0E7FF] to-[#EDE9FE] border-2 border-[#3E4856] rounded-2xl p-2.5 flex flex-col justify-between shadow-[0_2px_0_#6366F1] shrink-0">
            <div>
              <div className="flex items-center justify-between gap-2 mb-0.5">
                <span className="text-[10px] font-extrabold text-[#4338CA]">
                  EMPIRE GRAND BANNER · 味方＆敵キャラ全排出
                </span>
                <span className="px-1.5 py-0.5 rounded bg-white border border-[#4338CA] text-[9px] font-extrabold text-[#3730A3]">
                  {mainCleared ? '全キャラ +1500XP付' : '全16キャラ対象'}
                </span>
              </div>
              <h2 className="text-sm font-extrabold text-[#0F172A] leading-tight">
                渋にゃんこ帝国軍 ガチャ
              </h2>
              <p className="text-[10px] text-[#334155] mt-0.5">
                味方キャラ＆敵キャラを含む全キャラクターが全体排出！敵キャラはサブストーリー・オンライン対戦で出撃可能。
              </p>
              <div className="flex items-center gap-1 flex-wrap mt-1">
                {GACHA_RATE_INFO.EMPIRE.map((r) => (
                  <span
                    key={r.label}
                    className={`px-1.5 py-0.2 rounded border text-[9px] font-extrabold ${r.colorClass}`}
                  >
                    {r.label} <span className="font-num">{r.ratePct}%</span>
                  </span>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-1.5 mt-2">
              <button
                type="button"
                disabled={save.catFood < 150}
                onClick={() => triggerPull('CATFOOD', 'EMPIRE')}
                className={`rounded-xl py-1.5 px-2 border-2 border-[#3E4856] flex flex-col items-center cursor-pointer ${
                  save.catFood >= 150
                    ? 'bg-[#818CF8] text-white shadow-[0_2px_0_#4338CA] hover:brightness-105'
                    : 'bg-slate-200 text-slate-500 cursor-not-allowed'
                }`}
              >
                <span className="text-[11px] font-extrabold">
                  {mainCleared ? '帝国軍ガチャ (+1500XP)' : '帝国軍ガチャ'}
                </span>
                <span className="font-num text-[10px] font-bold">ネコカン 150</span>
              </button>

              <button
                type="button"
                disabled={save.rareTickets < 1}
                onClick={() => triggerPull('RARE_TICKET', 'EMPIRE')}
                className={`rounded-xl py-1.5 px-2 border-2 border-[#3E4856] flex flex-col items-center cursor-pointer ${
                  save.rareTickets >= 1
                    ? 'bg-white text-[#3730A3] hover:bg-[#EEF2FF]'
                    : 'bg-slate-200 text-slate-500 cursor-not-allowed'
                }`}
              >
                <span className="text-[11px] font-extrabold">
                  {mainCleared ? 'レアチケ (+1500XP)' : 'レアチケ使用'}
                </span>
                <span className="font-num text-[10px] font-bold">所持 {save.rareTickets}枚</span>
              </button>
            </div>
          </div>
        </div>

        {/* Right: Pull Result Panel */}
        <div className="col-span-5 bg-white border-2 border-[#3E4856] rounded-2xl p-4 h-full flex flex-col items-center justify-center text-center">
          {pulledUnit ? (
            <>
              <div className="flex items-center gap-1.5 mb-1 flex-wrap justify-center">
                <span className="text-[11px] font-extrabold text-[#D97706]">
                  {pulledUnit.rarity} 獲得！
                </span>
                {pulledUnit.onlineOnly ? (
                  <span className="px-1.5 py-0.5 rounded bg-[#E0E7FF] border border-[#4338CA] text-[10px] font-extrabold text-[#3730A3]">
                    敵キャラ · オンライン/サブ用
                  </span>
                ) : (
                  <span className="px-1.5 py-0.5 rounded bg-[#FEF3C7] border border-[#D97706] text-[10px] font-extrabold text-[#92400E]">
                    味方キャラ
                  </span>
                )}
              </div>
              <CatSprite catId={pulledUnit.id} size={78} className="animate-float-slow mb-1.5" />
              <div className="text-base font-extrabold text-[#0F172A]">{pulledUnit.name}</div>
              {pulledResult && pulledResult.bonusXp > 0 && (
                <div className="mt-1 px-2.5 py-0.5 rounded-lg bg-[#EDE9FE] border border-[#7C3AED] font-num text-[11px] font-extrabold text-[#5B21B6]">
                  メイン攻略特典 +{pulledResult.bonusXp.toLocaleString()} XP 獲得！
                </div>
              )}
              <div className="text-[11px] text-[#475569] mt-1">
                {pulledUnit.onlineOnly
                  ? '貯蔵庫から「使う」で解放・強化後、サブストーリーやオンラインに出撃可能'
                  : '貯蔵庫に保管されました'}
              </div>
            </>
          ) : pulledBaseTicket ? (
            <>
              <div className="flex items-center gap-1.5 mb-2 flex-wrap justify-center">
                <span className="text-[11px] font-extrabold text-[#0369A1]">
                  {pulledBaseTicket.rarity} 獲得！
                </span>
                <span className="px-1.5 py-0.5 rounded bg-[#E0F2FE] border border-[#0284C7] text-[10px] font-extrabold text-[#0369A1]">
                  城設備パワーアップ券
                </span>
              </div>
              <div className="w-18 h-18 rounded-2xl bg-[#E0F2FE] border-2 border-[#3E4856] flex items-center justify-center mb-2 animate-float-slow">
                {pulledBaseTicket.id === 'base_cannon' ? (
                  <Zap className="w-9 h-9 text-[#0284C7]" />
                ) : (
                  <Coins className="w-9 h-9 text-[#D97706]" />
                )}
              </div>
              <div className="text-base font-extrabold text-[#0F172A]">
                {pulledBaseTicket.name}
              </div>
              <div className="text-[11px] text-[#475569] mt-1">
                {pulledBaseTicket.description}
              </div>
            </>
          ) : (
            <>
              <Sparkles className="w-9 h-9 text-[#D97706] mb-2" />
              <div className="text-sm font-bold text-[#334155]">カプセル待機中</div>
              <div className="text-xs text-[#64748B] mt-1">
                左の3種類のガチャから好きな枠を選んで回そう！
              </div>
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
          <p className="text-xs text-[#64748B] mt-1">ガチャで獲得したキャラやパワーアップ券が保管されます。</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {save.storageUnitIds.map((id, idx) => {
            if (id === 'base_cannon' || id === 'base_wallet') {
              const ticket = BASE_UPGRADE_TICKETS[id];
              return (
                <div
                  key={`${id}-${idx}`}
                  className="bg-[#F0F9FF] border-2 border-[#3E4856] rounded-xl p-3 flex items-center justify-between gap-2"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <div className="w-10.5 h-10.5 rounded-lg bg-white border border-[#7DD3FC] flex items-center justify-center shrink-0">
                      {id === 'base_cannon' ? (
                        <Zap className="w-5 h-5 text-[#0284C7]" />
                      ) : (
                        <Coins className="w-5 h-5 text-[#D97706]" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs sm:text-sm font-extrabold truncate text-[#0F172A]">
                        {ticket.name}
                      </div>
                      <div className="text-[10px] font-bold text-[#0369A1]">
                        {ticket.rarity} · 城設備Lv+1
                      </div>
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
            }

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
                    <div className="flex items-center gap-1">
                      <span className="text-xs sm:text-sm font-extrabold truncate">{cat.name}</span>
                      {cat.onlineOnly && (
                        <span className="px-1 py-0.2 rounded bg-[#E0E7FF] border border-[#818CF8] text-[9px] font-extrabold text-[#3730A3] shrink-0">
                          敵・サブ/対人
                        </span>
                      )}
                    </div>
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
const HELPER_RARITY_STYLE: Record<string, string> = {
  見習い: 'bg-white border-[#94A3B8] text-[#334155]',
  熟練: 'bg-[#F0F9FF] border-[#0284C7] text-[#0369A1]',
  達人: 'bg-[#FFFBEB] border-[#D97706] text-[#B45309]',
  伝説: 'bg-gradient-to-br from-[#FEF08A] to-[#FECDD3] border-[#BE123C] text-[#9F1239]',
};

export const GamatotoView: React.FC<{
  save: GameSaveState;
  onStartExpedition: (areaId: string) => void;
  onClaimExpedition: () => void;
  onRetireHelper: (index: number) => void;
  onClearLastReward: () => void;
  onBack: () => void;
}> = ({
  save,
  onStartExpedition,
  onClaimExpedition,
  onRetireHelper,
  onClearLastReward,
  onBack,
}) => {
  const [now, setNow] = useState(Date.now());
  const [selectedAreaId, setSelectedAreaId] = useState<string>(
    save.gamatoto.areaId ?? GAMATOTO_AREAS[0].id
  );

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(t);
  }, []);

  const gamatoto = save.gamatoto;
  const captainLevel = gamatoto.captainLevel ?? 1;
  const captainXp = gamatoto.captainXp ?? 0;
  const nextCapXp = getCaptainNextXp(captainLevel);
  const helpers = gamatoto.helpers ?? [];

  const xpBonusPct =
    helpers
      .filter((h) => h.bonusType === 'XP')
      .reduce((sum, h) => sum + h.bonusPct, 0) +
    (captainLevel - 1) * 10;
  const cfBonusPct =
    helpers
      .filter((h) => h.bonusType === 'CATFOOD')
      .reduce((sum, h) => sum + h.bonusPct, 0) +
    (captainLevel - 1) * 5;
  const itemBonusPct = helpers
    .filter((h) => h.bonusType === 'ITEM')
    .reduce((sum, h) => sum + h.bonusPct, 0);

  const activeArea =
    GAMATOTO_AREAS.find(
      (a) => a.id === gamatoto.areaId || a.name === gamatoto.areaName
    ) ?? GAMATOTO_AREAS[0];
  const selectedArea =
    GAMATOTO_AREAS.find((a) => a.id === selectedAreaId) ?? GAMATOTO_AREAS[0];

  const remainingSec =
    gamatoto.isExpeditionActive && gamatoto.endTimeMs
      ? Math.max(0, Math.ceil((gamatoto.endTimeMs - now) / 1000))
      : 0;
  const isReady = gamatoto.isExpeditionActive && remainingSec === 0;

  const totalDurationMs = activeArea.durationSec * 1000;
  const elapsedMs =
    gamatoto.isExpeditionActive && gamatoto.endTimeMs
      ? Math.max(0, totalDurationMs - (gamatoto.endTimeMs - now))
      : 0;
  const progressPct = gamatoto.isExpeditionActive
    ? isReady
      ? 100
      : Math.min(99, Math.round((elapsedMs / Math.max(1, totalDurationMs)) * 100))
    : 0;

  const liveStoryIndex = Math.floor(now / 4000) % GAMATOTO_STORIES.length;
  const lastReward = gamatoto.lastReward ?? null;

  return (
    <SubScreenShell titleJa="ガマトト探検隊" titleEn="GAMATOTO" save={save} onBack={onBack}>
      <div className="relative grid grid-cols-12 gap-3 h-full min-h-0">
        {/* Left: Captain Status + Helper Squad + Live Log */}
        <div className="col-span-5 flex flex-col gap-2 min-h-0">
          {/* Captain Card */}
          <div className="bg-[#E7EDF2] border-2 border-[#3E4856] rounded-xl p-2.5 flex items-center gap-3 shrink-0">
            <div className="w-16 h-16 rounded-xl bg-white border-2 border-[#3E4856] flex items-center justify-center shrink-0">
              <GamatotoSprite
                size={56}
                isExploring={gamatoto.isExpeditionActive && !isReady}
              />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-extrabold text-[#0F172A]">
                  ガマトト隊長
                </span>
                <span className="px-2 py-0.5 rounded-md bg-[#FCE09B] border border-[#3E4856] font-num text-xs font-extrabold text-[#0F172A]">
                  Lv.{captainLevel}
                </span>
              </div>

              {/* Captain XP Progress Bar */}
              <div className="mt-1">
                <div className="flex items-center justify-between text-[10px] font-bold text-[#475569] mb-0.5">
                  <span>隊長経験値</span>
                  <span className="font-num">
                    {captainXp}/{nextCapXp}
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-white border border-[#3E4856] overflow-hidden">
                  <div
                    className="h-full bg-[#F59E0B] transition-all"
                    style={{
                      width: `${Math.min(100, Math.round((captainXp / nextCapXp) * 100))}%`,
                    }}
                  />
                </div>
              </div>

              <div className="mt-1.5 flex items-center gap-2 text-[10px] font-bold text-[#334155] flex-wrap">
                <span>XP +{xpBonusPct}%</span>
                <span>·</span>
                <span>缶 +{cfBonusPct}%</span>
                <span>·</span>
                <span>お宝 +{itemBonusPct}%</span>
              </div>
            </div>
          </div>

          {/* Squad Helpers (Max 6) */}
          <div className="bg-white border-2 border-[#3E4856] rounded-xl p-2.5 flex-1 min-h-0 flex flex-col justify-between">
            <div className="flex items-center justify-between mb-1.5 shrink-0">
              <span className="flex items-center gap-1 text-xs font-extrabold text-[#0F172A]">
                <Users className="w-3.5 h-3.5 text-[#D97706]" />
                探検隊員（{helpers.length}/6名）
              </span>
              <span className="text-[10px] font-semibold text-[#64748B]">
                総探検 {gamatoto.expeditionsCompleted}回
              </span>
            </div>

            <div className="grid grid-cols-2 gap-1.5 flex-1 min-h-0 content-start overflow-y-auto pr-0.5">
              {[0, 1, 2, 3, 4, 5].map((slotIdx) => {
                const helper = helpers[slotIdx];
                if (!helper) {
                  return (
                    <div
                      key={`empty-${slotIdx}`}
                      className="rounded-lg border border-dashed border-[#CBD5E1] bg-[#F8FAFC] px-2 py-1.5 flex items-center justify-center text-[10px] font-semibold text-[#94A3B8] min-h-[42px]"
                    >
                      探検で発見
                    </div>
                  );
                }
                const style =
                  HELPER_RARITY_STYLE[helper.rarity] ?? HELPER_RARITY_STYLE['見習い'];
                const bonusLabel =
                  helper.bonusType === 'XP'
                    ? `XP+${helper.bonusPct}%`
                    : helper.bonusType === 'CATFOOD'
                    ? `缶+${helper.bonusPct}%`
                    : `宝+${helper.bonusPct}%`;
                return (
                  <div
                    key={helper.id}
                    className={`relative rounded-lg border-2 px-2 py-1 flex items-center justify-between gap-1 min-h-[42px] ${style}`}
                  >
                    <div className="min-w-0">
                      <div className="text-[11px] font-extrabold truncate leading-tight">
                        {helper.name}
                      </div>
                      <div className="text-[9px] font-bold opacity-85">
                        {helper.rarity} · <span className="font-num">{bonusLabel}</span>
                      </div>
                    </div>
                    {!gamatoto.isExpeditionActive && (
                      <button
                        type="button"
                        title="お見送り (+120 XP)"
                        onClick={() => {
                          sound.playClick();
                          onRetireHelper(slotIdx);
                        }}
                        className="w-4 h-4 rounded-full bg-white/80 border border-current flex items-center justify-center shrink-0 cursor-pointer hover:bg-rose-100"
                      >
                        <X className="w-2.5 h-2.5" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Live Story / Expedition Status Box */}
          <div className="bg-[#FFFBEB] border-2 border-[#3E4856] rounded-xl px-3 py-2 shrink-0">
            <div className="text-[10px] font-extrabold text-[#B45309] mb-0.5">
              {gamatoto.isExpeditionActive
                ? isReady
                  ? '帰還完了！'
                  : `実況：${activeArea.name}`
                : '探検メモ'}
            </div>
            <p className="text-[11px] font-bold text-[#334155] leading-snug truncate">
              {gamatoto.isExpeditionActive
                ? isReady
                  ? '戦利品を抱えて渋にゃん基地に帰ってきました！'
                  : GAMATOTO_STORIES[liveStoryIndex]
                : '隊員を増やすと報酬倍率やレア発見率がアップします！'}
            </p>
          </div>
        </div>

        {/* Right: Area Selection & Launch / Claim Bar */}
        <div className="col-span-7 flex flex-col gap-2.5 min-h-0">
          <div className="grid grid-cols-2 gap-2 flex-1 min-h-0 overflow-y-auto pr-0.5 content-start">
            {GAMATOTO_AREAS.map((area) => {
              const unlocked = captainLevel >= area.unlockCaptainLevel;
              const isSelected =
                (gamatoto.isExpeditionActive ? activeArea.id : selectedArea.id) === area.id;
              const itemNames = area.possibleItems
                .map((id) => SHOP_ITEMS.find((it) => it.id === id)?.name)
                .filter(Boolean)
                .slice(0, 2)
                .join(' / ');

              return (
                <button
                  key={area.id}
                  type="button"
                  disabled={!unlocked || gamatoto.isExpeditionActive}
                  onClick={() => {
                    sound.playClick();
                    setSelectedAreaId(area.id);
                  }}
                  className={`rounded-xl border-2 p-2.5 text-left transition-all flex flex-col justify-between min-h-[118px] ${
                    !unlocked
                      ? 'border-[#94A3B8] bg-slate-200/75 opacity-70 cursor-not-allowed'
                      : isSelected
                      ? 'border-[#3E4856] bg-[#FCE09B] shadow-[0_2px_0_#C49D52] cursor-pointer'
                      : gamatoto.isExpeditionActive
                      ? 'border-[#CBD5E1] bg-white/70 opacity-65 cursor-not-allowed'
                      : 'border-[#3E4856] bg-white hover:bg-[#F8FAFC] cursor-pointer'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-1.5">
                      <span className="text-xs font-extrabold text-[#0F172A] truncate">
                        {area.name}
                      </span>
                      <span className="px-1.5 py-0.5 rounded bg-white/90 border border-[#3E4856] font-num text-[10px] font-extrabold shrink-0">
                        {area.durationSec}秒
                      </span>
                    </div>
                    <p className="text-[10px] font-semibold text-[#475569] mt-1 leading-snug line-clamp-2">
                      {area.description}
                    </p>
                  </div>

                  {unlocked ? (
                    <div className="mt-2 pt-1.5 border-t border-black/10 flex flex-col gap-0.5 text-[10px] font-bold text-[#334155]">
                      <div className="flex items-center justify-between">
                        <span>基本XP {area.baseXp}+</span>
                        <span className="text-[#B45309]">缶 {area.baseCatFood}+</span>
                      </div>
                      <div className="text-[9px] text-[#475569] truncate">
                        お宝: {itemNames}
                        {area.rareTicketChance > 0 ? ' · レアチケ' : area.ticketChance > 0 ? ' · にゃんチケ' : ''}
                      </div>
                    </div>
                  ) : (
                    <div className="mt-2 pt-1.5 border-t border-black/10 flex items-center gap-1 text-[10px] font-extrabold text-[#DC2626]">
                      <Lock className="w-3 h-3" />
                      <span>隊長 Lv.{area.unlockCaptainLevel} で解放</span>
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          {/* Bottom Action Strip */}
          <div className="bg-[#E7EDF2] border-2 border-[#3E4856] rounded-xl p-3 flex items-center justify-between gap-3 shrink-0">
            {!gamatoto.isExpeditionActive ? (
              <>
                <div className="min-w-0">
                  <div className="text-xs font-extrabold text-[#0F172A] truncate">
                    選択エリア：{selectedArea.name}
                  </div>
                  <div className="text-[11px] font-semibold text-[#475569]">
                    予想報酬：XP約{Math.round(selectedArea.baseXp * (1 + xpBonusPct / 100)).toLocaleString()} / ネコカン約{Math.round(selectedArea.baseCatFood * (1 + cfBonusPct / 100))}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    sound.playDeploy();
                    onStartExpedition(selectedArea.id);
                  }}
                  className="shibu-cta rounded-xl px-5 py-2.5 text-sm font-extrabold flex items-center gap-1.5 cursor-pointer shrink-0"
                >
                  <Compass className="w-4 h-4" />
                  <span>出発する ({selectedArea.durationSec}秒)</span>
                </button>
              </>
            ) : !isReady ? (
              <div className="w-full flex items-center justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between text-xs font-extrabold text-[#0F172A] mb-1">
                    <span>{activeArea.name} を探索中…</span>
                    <span className="font-num text-[#B45309]">あと {remainingSec} 秒</span>
                  </div>
                  <div className="w-full h-3 rounded-full bg-white border-2 border-[#3E4856] overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-[#F59E0B] to-[#FBBF24] transition-all duration-200"
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>
                </div>
              </div>
            ) : (
              <>
                <div>
                  <div className="text-sm font-extrabold text-[#15803D]">
                    {activeArea.name} から探検隊が帰還！
                  </div>
                  <div className="text-[11px] font-semibold text-[#475569]">
                    戦利品レポートと報酬を受け取りましょう。
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    sound.playVictory();
                    onClaimExpedition();
                  }}
                  className="shibu-cta rounded-xl px-6 py-2.5 text-sm font-extrabold cursor-pointer shrink-0 animate-pulse"
                >
                  報酬を受け取る！
                </button>
              </>
            )}
          </div>
        </div>

        {/* Expedition Return Report Overlay */}
        {lastReward && (
          <div className="absolute inset-0 z-30 bg-slate-900/50 backdrop-blur-xs rounded-xl flex items-center justify-center p-3">
            <div className="bg-[#EFF3F6] border-2 border-[#3E4856] rounded-2xl p-4 max-w-md w-full shadow-2xl">
              <div className="flex items-center justify-between border-b border-[#CBD5E1] pb-2 mb-2.5">
                <div>
                  <span className="text-[10px] font-extrabold text-[#B45309]">
                    EXPEDITION REPORT
                  </span>
                  <h3 className="text-base font-extrabold text-[#0F172A]">
                    {lastReward.areaName} 帰還報告
                  </h3>
                </div>
                {lastReward.leveledUp && (
                  <span className="px-2.5 py-1 rounded-lg bg-[#22C55E] border-2 border-[#3E4856] text-xs font-extrabold text-white">
                    隊長 Lv.{lastReward.newCaptainLevel} UP!
                  </span>
                )}
              </div>

              <p className="text-xs font-bold text-[#334155] bg-white border border-[#CBD5E1] rounded-xl px-3 py-2 mb-2.5">
                「{lastReward.storyLog}」
              </p>

              <div className="grid grid-cols-3 gap-2 mb-2.5 text-center">
                <div className="bg-white border border-[#CBD5E1] rounded-xl py-2 px-1">
                  <div className="text-[10px] font-bold text-[#64748B]">獲得XP</div>
                  <div className="font-num text-sm font-extrabold text-[#0F172A]">
                    +{lastReward.xpEarned.toLocaleString()}
                  </div>
                </div>
                <div className="bg-white border border-[#CBD5E1] rounded-xl py-2 px-1">
                  <div className="text-[10px] font-bold text-[#64748B]">ネコカン</div>
                  <div className="font-num text-sm font-extrabold text-[#D97706]">
                    +{lastReward.catFoodEarned}
                  </div>
                </div>
                <div className="bg-white border border-[#CBD5E1] rounded-xl py-2 px-1">
                  <div className="text-[10px] font-bold text-[#64748B]">隊長XP</div>
                  <div className="font-num text-sm font-extrabold text-[#0284C7]">
                    +{lastReward.captainXpEarned}
                  </div>
                </div>
              </div>

              {(lastReward.droppedItems.length > 0 ||
                lastReward.normalTicketsEarned > 0 ||
                lastReward.rareTicketsEarned > 0 ||
                lastReward.newHelper ||
                (lastReward.dismissedHelperXp ?? 0) > 0) && (
                <div className="bg-[#FFFBEB] border border-[#FCD34D] rounded-xl px-3 py-2 mb-3 flex flex-col gap-1 text-xs font-bold text-[#78350F]">
                  {lastReward.droppedItems.map((it, idx) => (
                    <div key={`${it.id}-${idx}`} className="flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-[#D97706]" />
                      <span>お宝発見：{it.name} ×1</span>
                    </div>
                  ))}
                  {lastReward.normalTicketsEarned > 0 && (
                    <div className="flex items-center gap-1.5">
                      <Ticket className="w-3.5 h-3.5 text-[#3E4856]" />
                      <span>にゃんこチケット ×{lastReward.normalTicketsEarned} 獲得！</span>
                    </div>
                  )}
                  {lastReward.rareTicketsEarned > 0 && (
                    <div className="flex items-center gap-1.5 text-[#B45309]">
                      <Gift className="w-3.5 h-3.5" />
                      <span>レアチケット ×{lastReward.rareTicketsEarned} 獲得！！</span>
                    </div>
                  )}
                  {lastReward.newHelper && (
                    <div className="flex items-center gap-1.5 text-[#0369A1]">
                      <UserPlus className="w-3.5 h-3.5" />
                      <span>
                        新隊員加入：{lastReward.newHelper.name}（{lastReward.newHelper.rarity}）
                      </span>
                    </div>
                  )}
                  {(lastReward.dismissedHelperXp ?? 0) > 0 && !lastReward.newHelper && (
                    <div className="text-[11px] text-[#475569]">
                      ※隊員枠満員のためお礼XP +{lastReward.dismissedHelperXp} を獲得
                    </div>
                  )}
                </div>
              )}

              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  onClearLastReward();
                }}
                className="shibu-cta w-full rounded-xl py-2.5 font-extrabold text-sm cursor-pointer"
              >
                確認する / OK
              </button>
            </div>
          </div>
        )}
      </div>
    </SubScreenShell>
  );
};

/* 7. MISSIONS */
export const MissionsView: React.FC<{
  save: GameSaveState;
  onClaimMission: (missionId: string) => void;
  onClaimAllMissions: () => void;
  onBack: () => void;
}> = ({ save, onClaimMission, onClaimAllMissions, onBack }) => {
  const [category, setCategory] = useState<'ALL' | MissionCategory>('ALL');

  const categoryLabels: Record<'ALL' | MissionCategory, string> = {
    ALL: 'すべて',
    BATTLE: 'バトル',
    STAGE: 'ステージ',
    GROWTH: '育成・ガチャ',
    EXPEDITION: 'ガマトト',
  };

  const categoryBadgeStyle: Record<MissionCategory, string> = {
    BATTLE: 'bg-[#FEE2E2] text-[#991B1B] border-[#FCA5A5]',
    STAGE: 'bg-[#E0E7FF] text-[#3730A3] border-[#A5B4FC]',
    GROWTH: 'bg-[#FEF3C7] text-[#92400E] border-[#FCD34D]',
    EXPEDITION: 'bg-[#D1FAE5] text-[#065F46] border-[#6EE7B7]',
  };

  const formatReward = (m: MissionItem) => {
    switch (m.rewardType) {
      case 'XP':
        return `${m.rewardAmount.toLocaleString()} XP`;
      case 'CATFOOD':
        return `ネコカン ×${m.rewardAmount}`;
      case 'NORMAL_TICKET':
        return `にゃんチケ ×${m.rewardAmount}`;
      case 'TICKET':
        return `レアチケ ×${m.rewardAmount}`;
      case 'ITEM': {
        const itemName =
          SHOP_ITEMS.find((it) => it.id === m.rewardItemId)?.name ?? 'アイテム';
        return `${itemName} ×${m.rewardAmount}`;
      }
    }
  };

  const enriched = MISSIONS.map((m) => {
    const rawProgress = getMissionProgress(m, save);
    const progress = Math.min(m.targetCount, rawProgress);
    const claimed = save.claimedMissionIds.includes(m.id);
    const ready = progress >= m.targetCount && !claimed;
    const pct = Math.min(100, Math.round((progress / m.targetCount) * 100));
    return { m, progress, claimed, ready, pct };
  });

  const totalClaimable = enriched.filter((e) => e.ready).length;
  const totalClaimed = enriched.filter((e) => e.claimed).length;

  const filtered = enriched
    .filter((e) => category === 'ALL' || e.m.category === category)
    .sort((a, b) => {
      if (a.ready !== b.ready) return a.ready ? -1 : 1;
      if (a.claimed !== b.claimed) return a.claimed ? 1 : -1;
      return b.pct - a.pct;
    });

  return (
    <SubScreenShell titleJa="ミッション" titleEn="MISSIONS" save={save} onBack={onBack}>
      <div className="flex flex-col gap-2.5 h-full min-h-0">
        {/* Top Summary + Filter Tabs + Claim All */}
        <div className="bg-[#E7EDF2] border-2 border-[#3E4856] rounded-xl px-3 py-2 flex flex-wrap items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-1.5 flex-wrap">
            {(['ALL', 'BATTLE', 'STAGE', 'GROWTH', 'EXPEDITION'] as const).map((cat) => {
              const active = category === cat;
              const catReadyCount = enriched.filter(
                (e) => e.ready && (cat === 'ALL' || e.m.category === cat)
              ).length;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    setCategory(cat);
                  }}
                  className={`rounded-lg px-2.5 py-1 text-[11px] font-extrabold border-2 transition-colors cursor-pointer flex items-center gap-1 ${
                    active
                      ? 'bg-[#FCE09B] border-[#3E4856] text-[#0F172A]'
                      : 'bg-white border-[#CBD5E1] text-[#475569] hover:bg-slate-50'
                  }`}
                >
                  <span>{categoryLabels[cat]}</span>
                  {catReadyCount > 0 && (
                    <span className="bg-[#DC2626] text-white font-num text-[9px] px-1 rounded">
                      {catReadyCount}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2.5">
            <span className="font-num text-xs font-extrabold text-[#334155]">
              達成 {totalClaimed}/{MISSIONS.length}
            </span>
            <button
              type="button"
              disabled={totalClaimable === 0}
              onClick={() => {
                sound.playVictory();
                onClaimAllMissions();
              }}
              className={`rounded-lg px-3 py-1 border-2 border-[#3E4856] text-xs font-extrabold transition-colors ${
                totalClaimable > 0
                  ? 'shibu-cta cursor-pointer'
                  : 'bg-slate-200 text-slate-400 border-[#CBD5E1] cursor-not-allowed'
              }`}
            >
              一括受取 ({totalClaimable})
            </button>
          </div>
        </div>

        {/* Mission Grid */}
        <div className="flex-1 min-h-0 overflow-y-auto pr-1 grid grid-cols-1 sm:grid-cols-2 gap-2.5 content-start">
          {filtered.map(({ m, progress, claimed, ready, pct }) => (
            <div
              key={m.id}
              className={`border-2 rounded-xl p-3 flex items-center justify-between gap-2.5 transition-colors ${
                ready
                  ? 'bg-[#FFFBEB] border-[#D97706] shadow-[0_2px_0_#D97706]'
                  : claimed
                  ? 'bg-slate-50 border-[#CBD5E1] opacity-75'
                  : 'bg-white border-[#3E4856]'
              }`}
            >
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5 mb-0.5">
                  <span
                    className={`text-[9px] font-extrabold px-1.5 py-0.2 rounded border ${categoryBadgeStyle[m.category]}`}
                  >
                    {categoryLabels[m.category]}
                  </span>
                  <div className="text-sm font-extrabold text-[#0F172A] truncate">
                    {m.title}
                  </div>
                </div>
                <div className="text-[11px] text-[#475569] leading-snug">{m.description}</div>

                {/* Progress Bar */}
                <div className="mt-1.5 flex items-center gap-2">
                  <div className="flex-1 h-1.5 bg-slate-200 rounded-full overflow-hidden border border-slate-300">
                    <div
                      className={`h-full transition-all ${
                        claimed
                          ? 'bg-[#16A34A]'
                          : ready
                          ? 'bg-[#D97706]'
                          : 'bg-[#0284C7]'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <span className="font-num text-[10px] font-extrabold text-[#334155] shrink-0">
                    {progress}/{m.targetCount}
                  </span>
                </div>

                <div className="mt-1 flex items-center gap-1 text-[11px] font-extrabold text-[#B45309]">
                  <Gift className="w-3 h-3 shrink-0" />
                  <span>報酬: {formatReward(m)}</span>
                </div>
              </div>

              <button
                type="button"
                disabled={!ready}
                onClick={() => {
                  sound.playVictory();
                  onClaimMission(m.id);
                }}
                className={`rounded-xl px-3 py-2 border-2 text-xs font-extrabold shrink-0 ${
                  claimed
                    ? 'bg-slate-200 border-[#CBD5E1] text-slate-500 cursor-default'
                    : ready
                    ? 'shibu-cta border-[#3E4856] cursor-pointer'
                    : 'bg-slate-100 border-[#CBD5E1] text-slate-400 cursor-not-allowed'
                }`}
              >
                {claimed ? '受取済' : ready ? '受取' : '未達成'}
              </button>
            </div>
          ))}
        </div>
      </div>
    </SubScreenShell>
  );
};

/* 8. SHOP */
export const ShopView: React.FC<{
  save: GameSaveState;
  onBuyItem: (item: ShopItem) => void;
  onBack: () => void;
}> = ({ save, onBuyItem, onBack }) => (
  <SubScreenShell titleJa="アイテムショップ" titleEn="ITEM SHOP" save={save} onBack={onBack}>
    <div className="mb-2.5 bg-[#E7EDF2] border-2 border-[#3E4856] rounded-xl px-3 py-2 text-xs font-bold text-[#334155] flex items-center gap-2">
      <Sparkles className="w-4 h-4 text-[#D97706] shrink-0" />
      <span>購入したアイテムは「戦闘開始 → オフライン出撃ステージ選択」からON/OFFしてバトルに持ち込めます。</span>
    </div>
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

/* 9. PREMIUM, MENU */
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

export const MenuView: React.FC<{
  save: GameSaveState;
  onOpenEnemyGuide: () => void;
  onToggleSound: () => void;
  onResetSave: () => void;
  onBack: () => void;
}> = ({ save, onOpenEnemyGuide, onToggleSound, onResetSave, onBack }) => {
  const allEnemies = Object.values(ENEMY_UNITS);
  const defeatedMap = save.defeatedEnemyCounts ?? {};
  const discoveredCount = allEnemies.filter((e) => (defeatedMap[e.id] ?? 0) > 0).length;
  const totalDefeated = Object.values(defeatedMap).reduce((sum, n) => sum + n, 0);

  return (
    <SubScreenShell titleJa="メニュー" titleEn="MENU" save={save} onBack={onBack}>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {/* Enemy Mob Encyclopedia Entry */}
        <button
          type="button"
          onClick={() => {
            sound.playClick();
            onOpenEnemyGuide();
          }}
          className="sm:col-span-2 bg-[#FFFBEB] border-2 border-[#3E4856] rounded-xl p-4 flex items-center justify-between cursor-pointer hover:bg-[#FEF3C7] shadow-[0_2px_0_#D97706] transition-colors"
        >
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-[#FCE09B] border-2 border-[#3E4856] flex items-center justify-center shrink-0">
              <BookOpen className="w-6 h-6 text-[#92400E]" />
            </div>
            <div className="text-left">
              <div className="text-base font-extrabold text-[#0F172A]">倒した敵モブ図鑑</div>
              <div className="text-xs text-[#475569]">
                遭遇・撃破した敵キャラのHP・能力値・細かい設定や属性別の絞り込みを確認
              </div>
            </div>
          </div>
          <div className="flex flex-col items-end shrink-0 ml-2">
            <span className="font-num text-xs font-extrabold px-2.5 py-1 rounded-lg bg-white border-2 border-[#3E4856] text-[#0F172A]">
              解放 {discoveredCount}/{allEnemies.length} 種
            </span>
            <span className="font-num text-[10px] font-bold text-[#B45309] mt-1">
              累計討伐 {totalDefeated} 体
            </span>
          </div>
        </button>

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
};

/* 10. ENEMY MOB ENCYCLOPEDIA */
export const EnemyGuideView: React.FC<{
  save: GameSaveState;
  onBack: () => void;
}> = ({ save, onBack }) => {
  const allEnemies = Object.values(ENEMY_UNITS);
  const defeatedMap = save.defeatedEnemyCounts ?? {};

  const [traitFilter, setTraitFilter] = useState<'ALL' | Trait>('ALL');
  const [onlyDefeated, setOnlyDefeated] = useState(false);

  const traitMeta: Record<
    Trait,
    { label: string; shortLabel: string; badgeClass: string }
  > = {
    FLOATING: {
      label: '浮いている敵',
      shortLabel: '浮',
      badgeClass: 'bg-[#E0F2FE] text-[#0369A1] border-[#7DD3FC]',
    },
    ZOMBIE: {
      label: 'ゾンビ',
      shortLabel: 'ゾンビ',
      badgeClass: 'bg-[#EDE9FE] text-[#6D28D9] border-[#C4B5FD]',
    },
    RED: {
      label: '赤い敵',
      shortLabel: '赤',
      badgeClass: 'bg-[#FFE4E6] text-[#BE123C] border-[#FDA4AF]',
    },
    NORMAL: {
      label: '白い敵',
      shortLabel: '白',
      badgeClass: 'bg-[#F1F5F9] text-[#334155] border-[#CBD5E1]',
    },
  };

  const filterTabs: { key: 'ALL' | Trait; label: string }[] = [
    { key: 'ALL', label: 'すべて' },
    { key: 'FLOATING', label: '浮いている敵' },
    { key: 'ZOMBIE', label: 'ゾンビ' },
    { key: 'RED', label: '赤い敵' },
    { key: 'NORMAL', label: '白い敵' },
  ];

  const filteredEnemies = allEnemies.filter((enemy) => {
    if (traitFilter !== 'ALL' && !getEnemyTraits(enemy).includes(traitFilter)) return false;
    if (onlyDefeated && (defeatedMap[enemy.id] ?? 0) <= 0) return false;
    return true;
  });

  const [selectedId, setSelectedId] = useState<string>(allEnemies[0]?.id ?? 'wanko');
  const selectedEnemy =
    filteredEnemies.find((e) => e.id === selectedId) ?? filteredEnemies[0] ?? null;

  const discoveredTotal = allEnemies.filter((e) => (defeatedMap[e.id] ?? 0) > 0).length;

  const getSpeedLabel = (spd: number) =>
    spd >= 62 ? '速い' : spd >= 45 ? '普通' : '鈍足';
  const getSizeLabel = (sz: 'sm' | 'md' | 'lg') =>
    sz === 'lg' ? '大型' : sz === 'md' ? '中型' : '小型';

  const selectedDefeatedCount = selectedEnemy ? defeatedMap[selectedEnemy.id] ?? 0 : 0;
  const isSelectedDiscovered = selectedDefeatedCount > 0;
  const selectedDps = selectedEnemy
    ? Math.round((selectedEnemy.atk * 1000) / selectedEnemy.attackIntervalMs)
    : 0;
  const appearingStages = selectedEnemy
    ? STAGES.filter((st) => st.waves.some((w) => w.enemyId === selectedEnemy.id))
    : [];
  const counterCats = selectedEnemy
    ? CAT_UNITS.filter(
        (c) => c.strongAgainst && getEnemyTraits(selectedEnemy).includes(c.strongAgainst)
      )
    : [];

  return (
    <SubScreenShell titleJa="敵モブ図鑑" titleEn="ENEMY ENCYCLOPEDIA" save={save} onBack={onBack}>
      <div className="flex flex-col gap-2.5 h-full min-h-0">
        {/* Top Filter & Discovery Summary Bar */}
        <div className="bg-[#E7EDF2] border-2 border-[#3E4856] rounded-xl px-3 py-2 flex flex-wrap items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-1.5 flex-wrap">
            {filterTabs.map((tab) => {
              const active = traitFilter === tab.key;
              const count = allEnemies.filter(
                (e) =>
                  (tab.key === 'ALL' || getEnemyTraits(e).includes(tab.key)) &&
                  (!onlyDefeated || (defeatedMap[e.id] ?? 0) > 0)
              ).length;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    setTraitFilter(tab.key);
                  }}
                  className={`rounded-lg px-2.5 py-1 text-[11px] font-extrabold border-2 transition-colors cursor-pointer flex items-center gap-1 ${
                    active
                      ? 'bg-[#FCE09B] border-[#3E4856] text-[#0F172A]'
                      : 'bg-white border-[#CBD5E1] text-[#475569] hover:bg-slate-50'
                  }`}
                >
                  <span>{tab.label}</span>
                  <span className="font-num text-[10px] opacity-75">({count})</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                sound.playClick();
                setOnlyDefeated((v) => !v);
              }}
              className={`rounded-lg px-2.5 py-1 text-[11px] font-extrabold border-2 cursor-pointer transition-colors ${
                onlyDefeated
                  ? 'bg-[#A7F3D0] border-[#3E4856] text-[#0F172A]'
                  : 'bg-white border-[#CBD5E1] text-[#475569]'
              }`}
            >
              討伐済のみ
            </button>
            <span className="font-num text-xs font-extrabold text-[#334155]">
              図鑑 {discoveredTotal}/{allEnemies.length}
            </span>
          </div>
        </div>

        {/* Main 2-Column Content */}
        <div className="grid grid-cols-12 gap-3 flex-1 min-h-0">
          {/* Left: Enemy Grid */}
          <div className="col-span-6 flex flex-col min-h-0">
            {filteredEnemies.length === 0 ? (
              <div className="flex-1 bg-white border-2 border-[#CBD5E1] rounded-2xl p-6 flex flex-col items-center justify-center text-center">
                <Lock className="w-8 h-8 text-[#94A3B8] mb-2" />
                <div className="text-sm font-extrabold text-[#334155]">
                  該当する敵モブがまだいません
                </div>
                <div className="text-xs text-[#64748B] mt-1">
                  バトルで敵を倒すか、絞り込み条件を変更してください。
                </div>
              </div>
            ) : (
              <div className="flex-1 min-h-0 overflow-y-auto pr-1 grid grid-cols-2 gap-2 content-start">
                {filteredEnemies.map((enemy) => {
                  const defeatedCount = defeatedMap[enemy.id] ?? 0;
                  const discovered = defeatedCount > 0;
                  const isSelected = selectedEnemy?.id === enemy.id;
                  const eTraits = getEnemyTraits(enemy);

                  return (
                    <button
                      key={enemy.id}
                      type="button"
                      onClick={() => {
                        sound.playClick();
                        setSelectedId(enemy.id);
                      }}
                      className={`rounded-xl border-2 p-2 text-left flex items-center gap-2 transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-[#FFFBEB] border-[#D97706] shadow-[0_2px_0_#D97706]'
                          : discovered
                          ? 'bg-white border-[#3E4856] hover:bg-slate-50'
                          : 'bg-slate-100 border-[#CBD5E1] hover:bg-slate-200/70'
                      }`}
                    >
                      <div className="w-11 h-11 rounded-lg bg-[#E7EDF2] border border-[#CBD5E1] flex items-center justify-center shrink-0">
                        <EnemySprite
                          enemyId={enemy.id}
                          size={38}
                          className={discovered ? '' : 'brightness-0 opacity-25'}
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1 flex-wrap mb-0.5">
                          {eTraits.map((tr) => {
                            const tMeta = traitMeta[tr];
                            return (
                              <span
                                key={tr}
                                className={`text-[9px] font-extrabold px-1 rounded border ${tMeta.badgeClass}`}
                              >
                                {eTraits.length > 1 ? tMeta.shortLabel : tMeta.label}
                              </span>
                            );
                          })}
                          {enemy.isBoss && discovered && (
                            <span className="text-[9px] font-extrabold px-1 rounded bg-[#FEE2E2] text-[#DC2626] border border-[#FCA5A5]">
                              BOSS
                            </span>
                          )}
                        </div>
                        <div className="text-xs font-extrabold text-[#0F172A] truncate">
                          {discovered ? enemy.name : '？？？'}
                        </div>
                        <div className="font-num text-[10px] font-bold text-[#64748B]">
                          {discovered ? `討伐 ${defeatedCount}体` : '未討伐'}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Right: Detailed Enemy Inspector */}
          <div className="col-span-6 bg-white border-2 border-[#3E4856] rounded-2xl p-3 flex flex-col justify-between min-h-0 shadow-[0_2px_0_#BAC4CF]">
            {!selectedEnemy ? (
              <div className="h-full flex items-center justify-center text-xs font-bold text-[#64748B]">
                敵モブを選択してください
              </div>
            ) : !isSelectedDiscovered ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-4">
                <div className="w-20 h-20 rounded-2xl bg-[#E7EDF2] border-2 border-[#CBD5E1] flex items-center justify-center mb-3">
                  <EnemySprite
                    enemyId={selectedEnemy.id}
                    size={62}
                    className="brightness-0 opacity-25"
                  />
                </div>
                <div className="flex items-center justify-center gap-1 flex-wrap mb-1">
                  {getEnemyTraits(selectedEnemy).map((tr) => (
                    <span
                      key={tr}
                      className={`text-[10px] font-extrabold px-2 py-0.5 rounded border ${traitMeta[tr].badgeClass}`}
                    >
                      {traitMeta[tr].label}
                    </span>
                  ))}
                </div>
                <h2 className="text-lg font-extrabold text-[#0F172A]">？？？ (未討伐)</h2>
                <p className="text-xs text-[#475569] mt-1 max-w-xs">
                  バトルでこの敵を1体以上倒すと、HP・攻撃力・細かい設定が図鑑に登録されます。
                </p>
                {appearingStages.length > 0 && (
                  <div className="mt-3 bg-[#F8FAFC] border border-[#CBD5E1] rounded-xl px-3 py-2 text-[11px] font-bold text-[#334155]">
                    出現ステージ：{appearingStages.map((s) => s.title).join(' / ')}
                  </div>
                )}
              </div>
            ) : (
              <div className="flex flex-col gap-2 min-h-0 overflow-y-auto pr-0.5">
                {/* Header */}
                <div className="flex items-center gap-3 pb-2 border-b border-[#E2E8F0]">
                  <div className="w-15 h-15 rounded-xl bg-[#E7EDF2] border-2 border-[#3E4856] flex items-center justify-center shrink-0">
                    <EnemySprite enemyId={selectedEnemy.id} size={52} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {getEnemyTraits(selectedEnemy).map((tr) => (
                        <span
                          key={tr}
                          className={`px-1.5 py-0.5 rounded border text-[10px] font-extrabold ${traitMeta[tr].badgeClass}`}
                        >
                          {traitMeta[tr].label}
                        </span>
                      ))}
                      {selectedEnemy.isBoss && (
                        <span className="px-1.5 py-0.5 rounded bg-[#FEE2E2] border border-[#DC2626] text-[10px] font-extrabold text-[#DC2626]">
                          BOSS
                        </span>
                      )}
                      <span className="text-[10px] font-bold tracking-wider text-[#64748B] truncate">
                        {selectedEnemy.englishName}
                      </span>
                    </div>
                    <div className="flex items-baseline justify-between gap-2 mt-0.5">
                      <h2 className="text-base font-extrabold text-[#0F172A] truncate">
                        {selectedEnemy.name}
                      </h2>
                      <span className="font-num text-xs font-extrabold text-[#B45309] shrink-0">
                        討伐 {selectedDefeatedCount}体
                      </span>
                    </div>
                  </div>
                </div>

                {/* Lore / Description */}
                <p className="text-[11px] font-semibold text-[#334155] leading-snug bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg px-2.5 py-1.5">
                  {selectedEnemy.description}
                </p>

                {/* Detailed Stats Grid */}
                <div className="grid grid-cols-2 gap-1.5">
                  <div className="bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg px-2.5 py-1.5">
                    <div className="flex items-center gap-1 text-[10px] font-bold text-[#64748B]">
                      <Heart className="w-3 h-3 text-[#EF4444]" />
                      <span>体力 (HP)</span>
                    </div>
                    <div className="font-num text-sm font-extrabold text-[#0F172A]">
                      {selectedEnemy.hp.toLocaleString()}
                    </div>
                  </div>

                  <div className="bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg px-2.5 py-1.5">
                    <div className="flex items-center gap-1 text-[10px] font-bold text-[#64748B]">
                      <Swords className="w-3 h-3 text-[#D97706]" />
                      <span>攻撃力 (DPS {selectedDps})</span>
                    </div>
                    <div className="font-num text-sm font-extrabold text-[#0F172A]">
                      {selectedEnemy.atk.toLocaleString()}
                    </div>
                  </div>

                  <div className="bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg px-2.5 py-1.5">
                    <div className="flex items-center gap-1 text-[10px] font-bold text-[#64748B]">
                      <Crosshair className="w-3 h-3 text-[#0284C7]" />
                      <span>射程 / サイズ</span>
                    </div>
                    <div className="text-xs font-extrabold text-[#0F172A]">
                      <span className="font-num">{selectedEnemy.range}</span>
                      <span className="ml-1.5 text-[11px] text-[#334155]">
                        ({getSizeLabel(selectedEnemy.size)})
                      </span>
                    </div>
                  </div>

                  <div className="bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg px-2.5 py-1.5">
                    <div className="flex items-center gap-1 text-[10px] font-bold text-[#64748B]">
                      <Gauge className="w-3 h-3 text-[#16A34A]" />
                      <span>移動速度</span>
                    </div>
                    <div className="text-xs font-extrabold text-[#0F172A]">
                      <span className="font-num">{selectedEnemy.speed}</span>
                      <span className="ml-1.5 text-[11px] text-[#334155]">
                        ({getSpeedLabel(selectedEnemy.speed)})
                      </span>
                    </div>
                  </div>

                  <div className="bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg px-2.5 py-1.5">
                    <div className="flex items-center gap-1 text-[10px] font-bold text-[#64748B]">
                      <Timer className="w-3 h-3 text-[#475569]" />
                      <span>攻撃頻度</span>
                    </div>
                    <div className="font-num text-xs font-extrabold text-[#0F172A]">
                      {(selectedEnemy.attackIntervalMs / 1000).toFixed(2)} 秒ごと
                    </div>
                  </div>

                  <div className="bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg px-2.5 py-1.5">
                    <div className="flex items-center gap-1 text-[10px] font-bold text-[#64748B]">
                      <Coins className="w-3 h-3 text-[#B45309]" />
                      <span>撃破時お金ドロップ</span>
                    </div>
                    <div className="font-num text-xs font-extrabold text-[#15803D]">
                      +{selectedEnemy.rewardMoney.toLocaleString()} 円
                    </div>
                  </div>
                </div>

                {/* Appearing Stages & Effective Allies */}
                <div className="flex flex-col gap-1 text-[10px] font-bold text-[#334155] bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg px-2.5 py-1.5">
                  <div>
                    <span className="text-[#64748B]">出現ステージ：</span>
                    {appearingStages.length > 0
                      ? appearingStages.map((s) => s.title).join(' / ')
                      : 'イベント限定'}
                  </div>
                  {counterCats.length > 0 && (
                    <div className="text-[#B45309]">
                      <span className="text-[#64748B]">相性有利キャラ：</span>
                      {counterCats.map((c) => c.name).join('・')}（与ダメ1.8倍）
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </SubScreenShell>
  );
};
