import React, { useEffect, useState } from 'react';
import { ChevronRight, RefreshCw, Ticket, Undo2 } from 'lucide-react';
import { MESSAGE_NOTIFICATIONS, MISSIONS } from '../data/gameData';
import { GameSaveState, ScreenView } from '../types/game';
import { sound } from '../utils/sound';
import { CatSprite } from './CatSprite';

interface HomeScreenProps {
  save: GameSaveState;
  userRank: number;
  onNavigate: (screen: ScreenView, stageId?: string) => void;
}

const BASE_DESIGN_W = 960;
const BASE_DESIGN_H = 540;

export const HomeScreen: React.FC<HomeScreenProps> = ({
  save,
  userRank,
  onNavigate,
}) => {
  const [msgIndex, setMsgIndex] = useState(0);
  const [catQuote, setCatQuote] = useState<string | null>(null);
  const [updating, setUpdating] = useState(false);
  const [layoutMetrics, setLayoutMetrics] = useState(() => ({
    scale: 1,
    stageW: BASE_DESIGN_W,
    stageH: BASE_DESIGN_H,
  }));

  useEffect(() => {
    const updateScale = () => {
      const vw = window.visualViewport?.width ?? window.innerWidth;
      const vh = window.visualViewport?.height ?? window.innerHeight;
      if (vw <= 0 || vh <= 0) return;

      const scale = Math.min(vw / BASE_DESIGN_W, vh / BASE_DESIGN_H);
      const safeScale = Math.max(0.35, scale);

      setLayoutMetrics({
        scale: safeScale,
        stageW: Math.max(BASE_DESIGN_W, vw / safeScale),
        stageH: Math.max(BASE_DESIGN_H, vh / safeScale),
      });
    };

    updateScale();
    window.addEventListener('resize', updateScale);
    window.addEventListener('orientationchange', updateScale);
    window.visualViewport?.addEventListener('resize', updateScale);
    return () => {
      window.removeEventListener('resize', updateScale);
      window.removeEventListener('orientationchange', updateScale);
      window.visualViewport?.removeEventListener('resize', updateScale);
    };
  }, []);

  const currentMsg = MESSAGE_NOTIFICATIONS[msgIndex % MESSAGE_NOTIFICATIONS.length];

  const claimableMissionsCount = MISSIONS.filter(
    (m) => !save.claimedMissionIds.includes(m.id) && save.stats[m.progressKey] >= m.targetCount
  ).length;

  const isGamatotoReady =
    save.gamatoto.isExpeditionActive &&
    save.gamatoto.endTimeMs !== null &&
    Date.now() >= save.gamatoto.endTimeMs;

  const handleNav = (screen: ScreenView, stageId?: string) => {
    sound.playClick();
    onNavigate(screen, stageId);
  };

  const handleNextMessage = () => {
    sound.playClick();
    setCatQuote(null);
    setMsgIndex((prev) => (prev + 1) % MESSAGE_NOTIFICATIONS.length);
  };

  const handleTapMascot = () => {
    sound.playMeow();
    const quotes = [
      '渋さとは、背中と珈琲で語るものニャ。',
      '茨城県でゾンビが騒いでるらしいニャ。行くか？',
      '今日もいい天気だニャ。たまにはガチャでも引くか？',
      '働きネコのレベル上げを忘れるなニャ！',
    ];
    setCatQuote(quotes[Math.floor(Math.random() * quotes.length)]);
  };

  const handleAppUpdate = async () => {
    if (updating) return;
    sound.playClick();
    setUpdating(true);
    try {
      if ('serviceWorker' in navigator) {
        const regs = await navigator.serviceWorker.getRegistrations();
        await Promise.all(regs.map((r) => r.update().catch(() => {})));
      }
      if ('caches' in window) {
        const keys = await caches.keys();
        await Promise.all(keys.map((k) => caches.delete(k).catch(() => false)));
      }
    } catch {
      // ignore cache/SW errors and proceed to reload
    }
    const url = new URL(window.location.href);
    url.searchParams.set('v', String(Date.now()));
    window.location.replace(url.toString());
  };

  return (
    <div className="relative w-full h-[100dvh] bg-[#EFF3F6] text-[#111827] overflow-hidden flex items-center justify-center">
      {/* Full-bleed subtle architectural ambient backdrop */}
      <div
        className="pointer-events-none absolute inset-0 opacity-45"
        style={{
          backgroundImage:
            'radial-gradient(circle at 50% 45%, #FFFFFF 0%, #EFF3F6 65%, #E4EBF1 100%)',
        }}
      />

      {/* Proportionally scaled landscape stage matching smartphone size while keeping exact button layout */}
      <div
        className="relative shrink-0 flex flex-col justify-between px-6 py-4 safe-area-pad"
        style={{
          width: `${layoutMetrics.stageW}px`,
          height: `${layoutMetrics.stageH}px`,
          transform: `scale(${layoutMetrics.scale})`,
          transformOrigin: 'center center',
        }}
      >
        {/* TOP BAR ROW */}
        <header className="relative z-10 flex items-start justify-between gap-4 shrink-0">
          {/* Top-Left: 基地 / HOME -> ユーザーランク / USER RANK + Ticket */}
          <div className="flex flex-col items-start">
            <div className="shibu-box rounded-xl px-3.5 py-1.5 flex items-center gap-1.5">
              <span className="text-sm font-bold tracking-tight">基地</span>
              <span className="text-xs font-semibold text-[#475569]">/ HOME</span>
            </div>

            {/* Vertical connector line */}
            <div className="w-[2px] h-2.5 bg-[#3E4856] ml-8" />

            {/* User Rank + Horizontal connector + Ticket button */}
            <div className="flex items-center">
              <div className="shibu-box rounded-xl px-3.5 py-1.5 flex items-center gap-1.5">
                <span className="text-sm font-bold">ユーザーランク</span>
                <span className="text-xs font-semibold text-[#475569]">/ USER RANK:</span>
                <span className="font-num text-base font-bold text-[#0F172A]">
                  {userRank}
                </span>
              </div>

              {/* Horizontal connector line */}
              <div className="w-3.5 h-[2px] bg-[#3E4856]" />

              <button
                type="button"
                onClick={() => handleNav('TICKETS')}
                title="にゃんこチケット"
                aria-label="チケットを確認"
                className="shibu-btn rounded-xl px-3 py-1.5 flex items-center justify-center relative cursor-pointer"
              >
                <Ticket className="w-5 h-5 text-[#3E4856]" strokeWidth={2} />
                {save.normalTickets + save.rareTickets > 0 && (
                  <span className="ml-1 font-num text-xs font-bold text-[#3E4856]">
                    {save.normalTickets + save.rareTickets}
                  </span>
                )}
              </button>
            </div>
          </div>

          {/* Top-Center: Clean Title Emblem */}
          <div className="flex flex-col items-center pt-0.5 select-none">
            <h1 className="text-lg font-extrabold tracking-wider text-[#1E293B]">
              渋にゃん戦争
            </h1>
            <span className="text-[10px] font-semibold tracking-[0.22em] text-[#64748B]">
              SHIBUNYAN WARS
            </span>
          </div>

          {/* Top-Right: 経験値 / XP + プレミアム / PREMIUM */}
          <div className="flex items-center gap-2.5 shrink-0">
            <div className="shibu-box rounded-xl px-4 py-1.5 flex items-center gap-1.5">
              <span className="text-sm font-bold">経験値</span>
              <span className="text-xs font-semibold text-[#475569]">/ XP:</span>
              <span className="font-num text-base font-bold text-[#0F172A]">
                {save.xp.toLocaleString()}
              </span>
            </div>

            <button
              type="button"
              onClick={() => handleNav('PREMIUM')}
              className="shibu-btn rounded-xl px-4 py-1.5 flex items-center gap-1.5 cursor-pointer"
            >
              <span className="text-sm font-bold">プレミアム</span>
              <span className="text-xs font-semibold text-[#475569]">/ PREMIUM</span>
            </button>
          </div>
        </header>

        {/* MIDDLE MAIN STAGE */}
        <main className="relative z-10 flex-1 min-h-0 flex items-center justify-between gap-6 py-2">
          {/* Left Navigation Column */}
          <div className="flex flex-col justify-center gap-2.5 w-[290px] shrink-0">
            {/* 3 Primary Amber CTAs */}
            <button
              type="button"
              onClick={() => handleNav('BATTLE_MODE')}
              className="shibu-cta rounded-xl py-2.5 px-4 flex flex-col items-center justify-center cursor-pointer"
            >
              <span className="text-2xl font-extrabold leading-tight tracking-wide text-[#0F172A]">
                戦闘開始
              </span>
              <span className="text-[11px] font-bold tracking-wider text-[#334155]">
                BATTLE START
              </span>
            </button>

            <button
              type="button"
              onClick={() => handleNav('POWER_UP')}
              className="shibu-cta rounded-xl py-2.5 px-4 flex flex-col items-center justify-center cursor-pointer"
            >
              <span className="text-2xl font-extrabold leading-tight tracking-wide text-[#0F172A]">
                パワーアップ
              </span>
              <span className="text-[11px] font-bold tracking-wider text-[#334155]">
                POWER UP
              </span>
            </button>

            <button
              type="button"
              onClick={() => handleNav('DECK')}
              className="shibu-cta rounded-xl py-2.5 px-4 flex flex-col items-center justify-center cursor-pointer"
            >
              <span className="text-2xl font-extrabold leading-tight tracking-wide text-[#0F172A]">
                キャラクター編成
              </span>
              <span className="text-[11px] font-bold tracking-wider text-[#334155]">
                CHARACTER DECK
              </span>
            </button>

            {/* 3 Compact Sub Buttons */}
            <div className="grid grid-cols-3 gap-2 pt-0.5">
              <button
                type="button"
                onClick={() => handleNav('MENU')}
                className="shibu-btn rounded-xl py-2 px-1.5 flex flex-col items-center justify-center cursor-pointer"
              >
                <span className="text-sm font-bold leading-tight">メニュー</span>
                <span className="text-[10px] font-semibold text-[#475569]">MENU</span>
              </button>

              <button
                type="button"
                onClick={() => handleNav('GAMATOTO')}
                className="shibu-btn rounded-xl py-2 px-1.5 flex flex-col items-center justify-center relative cursor-pointer"
              >
                {isGamatotoReady && (
                  <span className="absolute -top-1.5 -right-1 bg-[#D97706] text-white text-[9px] font-bold px-1.5 rounded border border-[#3E4856]">
                    帰還
                  </span>
                )}
                <span className="text-sm font-bold leading-tight">ガマトト</span>
                <span className="text-[10px] font-semibold text-[#475569]">GAMATOTO</span>
              </button>

              <button
                type="button"
                onClick={() => handleNav('MISSIONS')}
                className="shibu-btn rounded-xl py-2 px-1.5 flex flex-col items-center justify-center relative cursor-pointer"
              >
                {claimableMissionsCount > 0 && (
                  <span className="absolute -top-1.5 -right-1 bg-[#DC2626] text-white font-num text-[9px] font-bold px-1.5 rounded border border-[#3E4856]">
                    {claimableMissionsCount}
                  </span>
                )}
                <span className="text-sm font-bold leading-tight">ミッション</span>
                <span className="text-[10px] font-semibold text-[#475569]">MISSIONS</span>
              </button>
            </div>
          </div>

          {/* Center-Bottom-Left Tray: 貯蔵庫 / STORAGE & ガチャ / GACHA */}
          <div className="self-end mb-2 shrink-0">
            <div className="rounded-2xl border-2 border-[#94A3B8]/80 bg-[#E6ECF1]/75 p-2 flex items-center gap-2 shadow-sm">
              <button
                type="button"
                onClick={() => handleNav('STORAGE')}
                className="shibu-btn rounded-xl px-4 py-2 flex flex-col items-center justify-center min-w-[82px] cursor-pointer relative"
              >
                {save.storageUnitIds.length > 0 && (
                  <span className="absolute -top-1.5 -right-1 bg-[#3E4856] text-white font-num text-[9px] font-bold px-1.5 rounded">
                    {save.storageUnitIds.length}
                  </span>
                )}
                <span className="text-sm font-bold leading-tight">貯蔵庫</span>
                <span className="text-[10px] font-semibold text-[#475569]">STORAGE</span>
              </button>

              <button
                type="button"
                onClick={() => handleNav('GACHA')}
                className="shibu-btn rounded-xl px-4 py-2 flex flex-col items-center justify-center min-w-[82px] cursor-pointer"
              >
                <span className="text-sm font-bold leading-tight">ガチャ</span>
                <span className="text-[10px] font-semibold text-[#475569]">GACHA</span>
              </button>
            </div>
          </div>

          {/* Right Side: Speech Bubble Message Box + Mascot */}
          <div className="flex-1 h-full flex flex-col items-end justify-center relative pr-8">
            {/* Speech Bubble Container */}
            <div className="relative w-full max-w-[380px]">
              <div className="relative bg-[#E3E9EF] border-2 border-[#3E4856] rounded-2xl px-5 py-4 shadow-[0_2px_0_#BAC4CF]">
                <div className="text-xs font-semibold text-[#334155] mb-2.5">
                  メッセージ / MESSAGE BOX
                </div>

                <button
                  type="button"
                  onClick={() => {
                    if (currentMsg.targetScreen) {
                      handleNav(currentMsg.targetScreen, currentMsg.stageId);
                    }
                  }}
                  className="w-full py-3 flex flex-col items-center justify-center text-center rounded-xl hover:bg-white/40 transition-colors cursor-pointer"
                >
                  <p className="text-lg font-extrabold text-[#0F172A] leading-snug px-1">
                    {catQuote ?? currentMsg.headline}
                  </p>
                  <span className="mt-1 text-xs font-semibold tracking-wider text-[#475569]">
                    {catQuote ? 'SHIBUNYAN COMMENT' : currentMsg.sublabel}
                  </span>
                </button>

                {/* Speech bubble tail pointing down-right */}
                <svg
                  width="26"
                  height="20"
                  viewBox="0 0 26 20"
                  className="absolute -bottom-[19px] right-16 pointer-events-none"
                  aria-hidden="true"
                >
                  <polygon points="2,0 22,0 24,18" fill="#E3E9EF" />
                  <polyline
                    points="2,0 24,18 22,0"
                    fill="none"
                    stroke="#3E4856"
                    strokeWidth="2.2"
                    strokeLinejoin="round"
                  />
                  <line x1="3" y1="0" x2="21" y2="0" stroke="#E3E9EF" strokeWidth="3" />
                </svg>
              </div>
            </div>

            {/* Shibunyan Mascot sitting right below the speech bubble tail */}
            <button
              type="button"
              onClick={handleTapMascot}
              aria-label="渋にゃんに話しかける"
              className="mt-3 mr-10 animate-float-slow cursor-pointer group focus:outline-none"
            >
              <CatSprite
                catId="shibunyan"
                size={64}
                className="w-16 h-16 drop-shadow-sm group-hover:scale-105 transition-transform"
              />
            </button>
          </div>
        </main>

        {/* Far-Right Edge '>' Message Pager Tab */}
        <button
          type="button"
          onClick={handleNextMessage}
          aria-label="次のメッセージを表示"
          className="shibu-btn absolute right-0 top-1/2 -translate-y-1/2 rounded-l-xl border-r-0 px-2 py-3.5 flex items-center justify-center cursor-pointer z-20"
        >
          <ChevronRight className="w-5 h-5 text-[#3E4856]" strokeWidth={2.5} />
        </button>

        {/* BOTTOM BAR ROW */}
        <footer className="relative z-10 flex items-center justify-between gap-2 shrink-0">
          {/* Bottom-Left: 戻る / BACK [←] & Compact Update Button */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => handleNav('TITLE')}
              className="flex items-center gap-2 group cursor-pointer py-1 pr-2 rounded-xl hover:bg-white/50 transition-colors"
            >
              <span className="shibu-btn w-9 h-9 rounded-full flex items-center justify-center">
                <Undo2 className="w-4.5 h-4.5 text-[#3E4856]" strokeWidth={2.2} />
              </span>
              <span className="text-sm font-bold text-[#1E293B]">
                戻る <span className="font-semibold text-[#475569]">/ BACK [←]</span>
              </span>
            </button>

            <button
              type="button"
              onClick={handleAppUpdate}
              disabled={updating}
              title="キャッシュをクリアして最新バージョンに更新"
              className="shibu-btn rounded-lg px-2.5 py-1 flex items-center gap-1 text-[11px] font-bold text-[#334155] cursor-pointer disabled:opacity-60"
            >
              <RefreshCw className={`w-3 h-3 text-[#0284C7] ${updating ? 'animate-spin' : ''}`} />
              <span>{updating ? '更新中...' : '最新に更新'}</span>
            </button>
          </div>

          {/* Bottom-Right: アイテムショップ / ITEM SHOP & ネコカン / CURRENCY */}
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => handleNav('SHOP')}
              className="shibu-btn rounded-xl px-4 py-2 flex items-center gap-1.5 cursor-pointer"
            >
              <span className="text-sm font-bold">アイテムショップ</span>
              <span className="text-xs font-semibold text-[#475569]">/ ITEM SHOP</span>
            </button>

            <button
              type="button"
              onClick={() => handleNav('SHOP')}
              className="shibu-btn rounded-xl px-4 py-2 flex items-center gap-1.5 cursor-pointer"
            >
              <span className="text-sm font-bold">ネコカン</span>
              <span className="text-xs font-semibold text-[#475569]">/ CURRENCY:</span>
              <span className="font-num text-base font-bold text-[#0F172A]">
                {save.catFood.toLocaleString()}
              </span>
            </button>
          </div>
        </footer>
      </div>
    </div>
  );
};
