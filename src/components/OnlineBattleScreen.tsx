import React, { useEffect, useRef, useState } from 'react';
import { Flag, Globe, Shield, Zap } from 'lucide-react';
import {
  onChildAdded,
  onDisconnect,
  onValue,
  push,
  ref,
  remove,
  update,
} from 'firebase/database';
import { CAT_UNITS, ENEMY_UNITS, getOnlineDeckIds } from '../data/gameData';
import { db } from '../firebase';
import {
  GameSaveState,
  OnlineActionEvent,
  OnlineRoomData,
} from '../types/game';
import { sound } from '../utils/sound';
import { CatSprite } from './CatSprite';
import { SlidableArena } from './SlidableArena';

interface OnlineBattleScreenProps {
  room: OnlineRoomData;
  myRole: 'host' | 'guest';
  save: GameSaveState;
  onFinish: (result: { won: boolean; xpEarned: number; catFoodEarned: number }) => void;
}

interface PvPUnit {
  uid: number;
  side: 'mine' | 'enemy';
  defId: string;
  x: number;
  hp: number;
  maxHp: number;
  atk: number;
  speed: number;
  range: number;
  isArea: boolean;
  strongAgainst?: string;
  attackCooldownMs: number;
  isAttackingUntil: number;
}

interface FloatingEffect {
  uid: number;
  x: number;
  text: string;
  color: string;
  expiresAt: number;
}

const LANE_LEFT = 95;
const LANE_RIGHT = 905;
const FAIR_UNIFIED_LEVEL = 10;

export const OnlineBattleScreen: React.FC<OnlineBattleScreenProps> = ({
  room,
  myRole,
  save,
  onFinish,
}) => {
  const oppRole = myRole === 'host' ? 'guest' : 'host';
  const myPlayer = myRole === 'host' ? room.host : room.guest!;
  const oppPlayer = myRole === 'host' ? room.guest! : room.host;

  const isFairMode = room.fairMode ?? room.rule === 'FAIR';

  // Effective levels based on rule (レベル統一 vs 育成反映)
  const myEffectiveWalletLv = isFairMode ? FAIR_UNIFIED_LEVEL : (myPlayer.walletLevel ?? save.walletLevel ?? 1);
  const oppEffectiveWalletLv = isFairMode ? FAIR_UNIFIED_LEVEL : (oppPlayer.walletLevel ?? 1);
  const myEffectiveCannonLv = isFairMode ? FAIR_UNIFIED_LEVEL : (myPlayer.cannonLevel ?? save.cannonLevel ?? 1);
  const oppEffectiveCannonLv = isFairMode ? FAIR_UNIFIED_LEVEL : (oppPlayer.cannonLevel ?? 1);

  const myCastleMaxHp = isFairMode
    ? 3000
    : 1200 + Math.max(0, myPlayer.userRank - 200) * 40 + (myEffectiveWalletLv - 1) * 150;
  const oppCastleMaxHp = isFairMode
    ? 3000
    : 1200 + Math.max(0, oppPlayer.userRank - 200) * 40 + (oppEffectiveWalletLv - 1) * 150;

  const myInitialMaxMoney = isFairMode ? 1200 : 850 + (myEffectiveWalletLv - 1) * 120;
  const myCannonDamage = 120 + myEffectiveCannonLv * 25;
  const oppCannonDamage = 120 + oppEffectiveCannonLv * 25;

  const [cannonBeam, setCannonBeam] = useState<'mine' | 'enemy' | null>(null);
  const [outcome, setOutcome] = useState<'WON' | 'LOST' | null>(null);
  const [disconnectWon, setDisconnectWon] = useState(false);
  const [exiting, setExiting] = useState(false);

  const [hud, setHud] = useState({
    money: 180,
    maxMoney: myInitialMaxMoney,
    workerLevel: 1,
    oppWorkerLevel: 1,
    myHp: myCastleMaxHp,
    oppHp: oppCastleMaxHp,
    cannonCharge: 25,
    cooldowns: {} as Record<string, number>,
    units: [] as PvPUnit[],
    effects: [] as FloatingEffect[],
  });

  const stateRef = useRef({
    money: 180,
    maxMoney: myInitialMaxMoney,
    workerLevel: 1,
    oppWorkerLevel: 1,
    myHp: myCastleMaxHp,
    oppHp: oppCastleMaxHp,
    cannonCharge: 25,
    cooldowns: {} as Record<string, number>,
    units: [] as PvPUnit[],
    effects: [] as FloatingEffect[],
    nextUid: 1,
    finished: false,
    battleStartedAtPerf: performance.now(),
    battleStartedAtWall: Date.now(),
  });

  const onlineDeckIds = getOnlineDeckIds(save);
  const deckDefs = onlineDeckIds
    .map((id) => CAT_UNITS.find((c) => c.id === id))
    .filter((c): c is NonNullable<typeof c> => Boolean(c));

  const workerUpgradeCost = (lvl: number) => (lvl >= 8 ? 0 : 120 + (lvl - 1) * 140);

  const addEffect = (x: number, text: string, color: string) => {
    const s = stateRef.current;
    s.effects.push({
      uid: s.nextUid++,
      x,
      text,
      color,
      expiresAt: performance.now() + 650,
    });
  };

  const createPvPUnit = (defId: string, side: 'mine' | 'enemy'): PvPUnit | null => {
    const def = CAT_UNITS.find((c) => c.id === defId);
    if (!def) return null;

    const lv = isFairMode
      ? FAIR_UNIFIED_LEVEL
      : side === 'mine'
      ? myPlayer.catLevels?.[defId] ?? save.catLevels[defId] ?? 1
      : oppPlayer.catLevels?.[defId] ?? 1;
    const mult = 1 + (lv - 1) * 0.18;

    return {
      uid: stateRef.current.nextUid++,
      side,
      defId: def.id,
      x: side === 'mine' ? LANE_LEFT + 12 : LANE_RIGHT - 12,
      hp: Math.round(def.baseHp * mult),
      maxHp: Math.round(def.baseHp * mult),
      atk: Math.round(def.baseAtk * mult),
      speed: def.speed,
      range: def.range,
      isArea: def.isAreaAttack,
      strongAgainst: def.strongAgainst,
      attackCooldownMs: 0,
      isAttackingUntil: 0,
    };
  };

  const pushAction = (payload: Omit<OnlineActionEvent, 'sender' | 'elapsedMs' | 'ts'>) => {
    const elapsedMs = Math.round(performance.now() - stateRef.current.battleStartedAtPerf);
    push(ref(db, `rooms/${room.roomId}/actions`), {
      ...payload,
      sender: myRole,
      elapsedMs,
      ts: Date.now(),
    }).catch(() => {});
  };

  // Subscribe to RTDB room presence and rooms/{roomId}/actions event stream
  useEffect(() => {
    const roomRef = ref(db, `rooms/${room.roomId}`);
    const myConnectedRef = ref(db, `rooms/${room.roomId}/${myRole}/connected`);
    const actionsRef = ref(db, `rooms/${room.roomId}/actions`);

    const disconnectConn = onDisconnect(myConnectedRef);
    disconnectConn.set(false).catch(() => {});

    const unsubRoom = onValue(roomRef, (snap) => {
      if (!snap.exists()) return;
      const data = snap.val() as OnlineRoomData;
      const s = stateRef.current;

      // Once result modal is shown, do not overwrite outcome
      if (s.finished) return;

      const oppConnected = myRole === 'host' ? data.guest?.connected : data.host?.connected;
      if (!oppConnected) {
        s.finished = true;
        setDisconnectWon(true);
        setOutcome('WON');
        sound.playVictory();
        return;
      }

      if (data.status === 'FINISHED' && data.winner) {
        s.finished = true;
        const won = data.winner === myRole;
        setOutcome(won ? 'WON' : 'LOST');
        if (won) sound.playVictory();
      }
    });

    const unsubActions = onChildAdded(actionsRef, (snap) => {
      const ev = snap.val() as OnlineActionEvent | null;
      if (!ev || ev.sender === myRole) return;
      if (ev.ts < stateRef.current.battleStartedAtWall - 4000) return;

      switch (ev.type) {
        case 'SPAWN_UNIT': {
          if (!ev.catId) break;
          const unit = createPvPUnit(ev.catId, 'enemy');
          if (unit) {
            stateRef.current.units.push(unit);
          }
          break;
        }
        case 'FIRE_CANNON': {
          setCannonBeam('enemy');
          setTimeout(() => setCannonBeam(null), 360);
          sound.playCannon();
          stateRef.current.units.forEach((u) => {
            if (u.side === 'mine') {
              u.hp -= oppCannonDamage;
              u.x = Math.max(LANE_LEFT + 10, u.x - 62);
              addEffect(u.x, `-${oppCannonDamage}`, '#DC2626');
            }
          });
          break;
        }
        case 'UPGRADE_WALLET': {
          const nextLv = ev.workerLevel ?? stateRef.current.oppWorkerLevel + 1;
          stateRef.current.oppWorkerLevel = nextLv;
          addEffect(LANE_RIGHT - 20, `敵働きネコ Lv.${nextLv}`, '#0284C7');
          break;
        }
      }
    });

    return () => {
      unsubRoom();
      unsubActions();
      disconnectConn.cancel().catch(() => {});
    };
  }, [room.roomId, myRole, oppCannonDamage]);

  // Clean up finished room automatically if tab is closed from the result modal
  useEffect(() => {
    if (!outcome) return;
    const roomRef = ref(db, `rooms/${room.roomId}`);
    const disconnectCleanup = onDisconnect(roomRef);
    disconnectCleanup.remove().catch(() => {});
    return () => {
      disconnectCleanup.cancel().catch(() => {});
    };
  }, [outcome, room.roomId]);

  // Deterministic Local Simulation Loop
  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(50, now - lastTime);
      lastTime = now;

      const s = stateRef.current;
      if (!s.finished) {
        const dtSec = dt / 1000;
        const incomePerSec = 32 + (s.workerLevel - 1) * 14 + (myEffectiveWalletLv - 1) * 2;
        s.money = Math.min(s.maxMoney, s.money + incomePerSec * dtSec);
        s.cannonCharge = Math.min(100, s.cannonCharge + (5.5 + (myEffectiveCannonLv - 1) * 0.25) * dtSec);

        Object.keys(s.cooldowns).forEach((k) => {
          if (s.cooldowns[k] > 0) {
            s.cooldowns[k] = Math.max(0, s.cooldowns[k] - dt);
          }
        });

        s.units.forEach((u) => {
          if (u.hp <= 0) return;
          if (u.attackCooldownMs > 0) {
            u.attackCooldownMs = Math.max(0, u.attackCooldownMs - dt);
          }

          if (u.side === 'mine') {
            const targets = s.units.filter(
              (e) => e.side === 'enemy' && e.hp > 0 && e.x >= u.x - 12 && e.x - u.x <= u.range
            );
            const atCastle = LANE_RIGHT - u.x <= u.range;

            if (targets.length > 0 || atCastle) {
              if (u.attackCooldownMs <= 0) {
                u.attackCooldownMs = 950;
                u.isAttackingUntil = now + 180;
                if (targets.length > 0) {
                  const hits = u.isArea ? targets : [targets[0]];
                  hits.forEach((t) => {
                    t.hp -= u.atk;
                    addEffect(t.x, `-${u.atk}`, '#0F172A');
                  });
                  sound.playHit();
                } else {
                  s.oppHp = Math.max(0, s.oppHp - u.atk);
                  addEffect(LANE_RIGHT - 20, `-${u.atk}`, '#DC2626');
                  sound.playHit();
                }
              }
            } else {
              u.x = Math.min(LANE_RIGHT - 28, u.x + u.speed * dtSec);
            }
          } else {
            const targets = s.units.filter(
              (m) => m.side === 'mine' && m.hp > 0 && m.x <= u.x + 12 && u.x - m.x <= u.range
            );
            const atCastle = u.x - LANE_LEFT <= u.range;

            if (targets.length > 0 || atCastle) {
              if (u.attackCooldownMs <= 0) {
                u.attackCooldownMs = 950;
                u.isAttackingUntil = now + 180;
                if (targets.length > 0) {
                  const hits = u.isArea ? targets : [targets[targets.length - 1]];
                  hits.forEach((t) => {
                    t.hp -= u.atk;
                    addEffect(t.x, `-${u.atk}`, '#DC2626');
                  });
                } else {
                  s.myHp = Math.max(0, s.myHp - u.atk);
                  addEffect(LANE_LEFT + 20, `-${u.atk}`, '#DC2626');
                }
              }
            } else {
              u.x = Math.max(LANE_LEFT + 28, u.x - u.speed * dtSec);
            }
          }
        });

        s.units = s.units.filter((u) => u.hp > 0);
        s.effects = s.effects.filter((ef) => ef.expiresAt > now);

        if (s.oppHp <= 0 && !s.finished) {
          s.finished = true;
          setOutcome('WON');
          sound.playVictory();
          update(ref(db, `rooms/${room.roomId}`), {
            status: 'FINISHED',
            winner: myRole,
            updatedAt: Date.now(),
          }).catch(() => {});
        } else if (s.myHp <= 0 && !s.finished) {
          s.finished = true;
          setOutcome('LOST');
          update(ref(db, `rooms/${room.roomId}`), {
            status: 'FINISHED',
            winner: oppRole,
            updatedAt: Date.now(),
          }).catch(() => {});
        }
      }

      setHud({
        money: Math.floor(s.money),
        maxMoney: s.maxMoney,
        workerLevel: s.workerLevel,
        oppWorkerLevel: s.oppWorkerLevel,
        myHp: s.myHp,
        oppHp: s.oppHp,
        cannonCharge: Math.floor(s.cannonCharge),
        cooldowns: { ...s.cooldowns },
        units: [...s.units],
        effects: [...s.effects],
      });

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [room.roomId, myRole, oppRole, myEffectiveWalletLv, myEffectiveCannonLv]);

  const handleSpawnCat = (catId: string) => {
    const s = stateRef.current;
    if (s.finished) return;
    const def = CAT_UNITS.find((c) => c.id === catId);
    if (!def || (s.cooldowns[catId] ?? 0) > 0 || s.money < def.cost) return;

    s.money -= def.cost;
    s.cooldowns[catId] = def.cooldownSec * 1000;
    const unit = createPvPUnit(catId, 'mine');
    if (unit) s.units.push(unit);
    sound.playDeploy();

    pushAction({ type: 'SPAWN_UNIT', catId });
  };

  const handleUpgradeWorker = () => {
    const s = stateRef.current;
    if (s.finished || s.workerLevel >= 8) return;
    const cost = workerUpgradeCost(s.workerLevel);
    if (s.money < cost) return;
    s.money -= cost;
    s.workerLevel += 1;
    s.maxMoney = myInitialMaxMoney + (s.workerLevel - 1) * 320;
    sound.playUpgrade();
    addEffect(LANE_LEFT + 20, `働きネコ Lv.${s.workerLevel}!`, '#D97706');

    pushAction({ type: 'UPGRADE_WALLET', workerLevel: s.workerLevel });
  };

  const handleFireCannon = () => {
    const s = stateRef.current;
    if (s.finished || s.cannonCharge < 100) return;
    s.cannonCharge = 0;
    setCannonBeam('mine');
    setTimeout(() => setCannonBeam(null), 360);
    sound.playCannon();

    s.units.forEach((u) => {
      if (u.side === 'enemy') {
        u.hp -= myCannonDamage;
        u.x = Math.min(LANE_RIGHT - 10, u.x + 62);
        addEffect(u.x, `-${myCannonDamage}`, '#2563EB');
      }
    });

    pushAction({ type: 'FIRE_CANNON' });
  };

  const handleSurrender = () => {
    if (stateRef.current.finished) return;
    sound.playClick();
    stateRef.current.finished = true;
    setOutcome('LOST');
    update(ref(db, `rooms/${room.roomId}`), {
      status: 'FINISHED',
      winner: oppRole,
      updatedAt: Date.now(),
    }).catch(() => {});
  };

  const handleReturnHome = async () => {
    if (exiting) return;
    setExiting(true);
    sound.playClick();
    try {
      await remove(ref(db, `rooms/${room.roomId}`));
    } catch {
      // ignore if already removed by opponent
    }
    onFinish({
      won: outcome === 'WON',
      xpEarned: outcome === 'WON' ? 350 : 80,
      catFoodEarned: outcome === 'WON' ? 25 : 5,
    });
  };

  const nowTs = performance.now();
  const nextWorkerCost = workerUpgradeCost(hud.workerLevel);

  return (
    <div className="w-full h-[100dvh] bg-[#E8EEF3] flex flex-col justify-between overflow-hidden select-none relative">
      {/* TOP HUD */}
      <div className="z-20 flex items-center justify-between py-2 pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] bg-[#EFF3F6]/95 border-b-2 border-[#3E4856] shrink-0">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={handleSurrender}
            className="shibu-btn rounded-lg px-2.5 py-1 flex items-center gap-1 text-xs font-bold text-[#DC2626] cursor-pointer"
          >
            <Flag className="w-3.5 h-3.5" />
            <span>降参</span>
          </button>

          <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#0369A1]">
            <Globe className="w-3.5 h-3.5" />
            <span>
              ROOM {room.roomId} · {isFairMode ? 'レベル統一 (Lv.10)' : '育成反映'}
            </span>
          </div>

          <span className="hidden sm:inline text-xs font-bold text-[#475569]">
            VS {oppPlayer.name} (働きネコ Lv.{hud.oppWorkerLevel})
          </span>
        </div>

        <div className="shibu-box rounded-xl px-3 py-1 flex items-center gap-1.5">
          <span className="text-xs font-bold text-[#475569]">所持金</span>
          <span className="font-num text-sm font-extrabold text-[#0F172A]">{hud.money}</span>
          <span className="font-num text-xs text-[#64748B]">/ {hud.maxMoney} 円</span>
        </div>
      </div>

      {/* ARENA (Unified Perspective: Self = Left, Opponent = Right, Horizontally Slidable Only) */}
      <SlidableArena gradientClassName="bg-gradient-to-b from-[#DBEAFE] via-[#EFF3F6] to-[#D6DFEA]">

        {/* My Castle (Left / 自陣) */}
        <div className="absolute bottom-[24%] left-[2.5%] flex flex-col items-center z-10 w-[78px]">
          <span className="text-[10px] font-extrabold text-[#334155] mb-0.5 truncate max-w-[90px]">
            {myPlayer.name}
          </span>
          <div className="mb-1 bg-white/95 border border-[#3E4856] rounded px-1.5 py-0.5 text-[10px] font-num font-bold text-[#0F172A] whitespace-nowrap">
            {hud.myHp}/{myCastleMaxHp}
          </div>
          <svg width="66" height="82" viewBox="0 0 72 90" aria-label="自陣城">
            <rect x="10" y="28" width="52" height="58" rx="4" fill="#F8FAFC" stroke="#3E4856" strokeWidth="3" />
            <polygon points="8,30 36,6 64,30" fill="#F8C973" stroke="#3E4856" strokeWidth="3" strokeLinejoin="round" />
            <circle cx="36" cy="48" r="10" fill="#FFFFFF" stroke="#3E4856" strokeWidth="2.5" />
            <rect x="28" y="64" width="16" height="22" rx="2" fill="#475569" stroke="#3E4856" strokeWidth="2" />
          </svg>
        </div>

        {/* Opponent Castle (Right / 敵陣) */}
        <div className="absolute bottom-[24%] right-[2.5%] flex flex-col items-center z-10 w-[78px]">
          <span className="text-[10px] font-extrabold text-[#0369A1] mb-0.5 truncate max-w-[90px]">
            {oppPlayer.name}
          </span>
          <div className="mb-1 bg-white/95 border border-[#3E4856] rounded px-1.5 py-0.5 text-[10px] font-num font-bold text-[#0284C7] whitespace-nowrap">
            {hud.oppHp}/{oppCastleMaxHp}
          </div>
          <svg width="66" height="82" viewBox="0 0 72 90" aria-label="相手城">
            <rect x="10" y="28" width="52" height="58" rx="4" fill="#E0F2FE" stroke="#0369A1" strokeWidth="3" />
            <polygon points="8,30 36,6 64,30" fill="#38BDF8" stroke="#0369A1" strokeWidth="3" strokeLinejoin="round" />
            <circle cx="36" cy="48" r="10" fill="#FFFFFF" stroke="#0369A1" strokeWidth="2.5" />
            <rect x="28" y="64" width="16" height="22" rx="2" fill="#0369A1" stroke="#0369A1" strokeWidth="2" />
          </svg>
        </div>

        {/* Cannon Beams */}
        {cannonBeam && (
          <div
            className={`absolute bottom-[34%] left-[8%] right-[8%] h-7 opacity-90 rounded-full border-2 z-20 animate-pulse ${
              cannonBeam === 'mine'
                ? 'bg-gradient-to-r from-[#38BDF8] via-white to-[#60A5FA] border-[#0284C7]'
                : 'bg-gradient-to-l from-[#FB7185] via-white to-[#F43F5E] border-[#BE123C]'
            }`}
          />
        )}

        {/* Active Units */}
        {hud.units.map((u) => {
          const def = CAT_UNITS.find((c) => c.id === u.defId);
          const eDef = def?.enemySpriteId ? ENEMY_UNITS[def.enemySpriteId] : undefined;
          const spriteSize =
            eDef?.size === 'lg' ? 60 : eDef?.size === 'md' ? 52 : eDef?.size === 'sm' ? 42 : 46;
          return (
            <div
              key={u.uid}
              className="absolute bottom-[25%] -translate-x-1/2 z-10 pointer-events-none flex flex-col items-center"
              style={{ left: `${(u.x / 1000) * 100}%` }}
            >
              <div className="w-8 h-1 bg-slate-300 rounded overflow-hidden mb-0.5 border border-slate-500">
                <div
                  className={`h-full ${u.side === 'mine' ? 'bg-emerald-500' : 'bg-sky-500'}`}
                  style={{ width: `${Math.max(0, (u.hp / u.maxHp) * 100)}%` }}
                />
              </div>
              <div className={u.side === 'enemy' ? '-scale-x-100' : ''}>
                <CatSprite
                  catId={u.defId}
                  size={spriteSize}
                  isAttacking={u.isAttackingUntil > nowTs}
                />
              </div>
            </div>
          );
        })}

        {/* Effects */}
        {hud.effects.map((ef) => (
          <div
            key={ef.uid}
            className="absolute bottom-[46%] -translate-x-1/2 font-num text-xs sm:text-sm font-extrabold pointer-events-none z-20"
            style={{ left: `${(ef.x / 1000) * 100}%`, color: ef.color }}
          >
            {ef.text}
          </div>
        ))}
      </SlidableArena>

      {/* BOTTOM TACTICAL BAR */}
      <div className="z-20 bg-[#DCE4EC] border-t-2 border-[#3E4856] py-2 pl-[max(0.75rem,env(safe-area-inset-left))] pr-[max(0.75rem,env(safe-area-inset-right))] flex items-center justify-between gap-2 shrink-0">
        <button
          type="button"
          onClick={handleUpgradeWorker}
          disabled={hud.workerLevel >= 8 || hud.money < nextWorkerCost}
          className={`rounded-xl px-3 py-1.5 border-2 border-[#3E4856] flex flex-col items-center justify-center min-w-[84px] cursor-pointer ${
            hud.workerLevel >= 8
              ? 'bg-slate-300 text-slate-600 cursor-default'
              : hud.money >= nextWorkerCost
              ? 'shibu-cta text-[#0F172A]'
              : 'bg-slate-200 text-slate-500 opacity-75 cursor-not-allowed'
          }`}
        >
          <span className="text-xs font-extrabold leading-tight">
            働きネコ Lv.{hud.workerLevel}
          </span>
          <span className="font-num text-[11px] font-bold">
            {hud.workerLevel >= 8 ? 'MAX' : `${nextWorkerCost}円`}
          </span>
        </button>

        <div className="flex items-center justify-center gap-2 flex-1 overflow-x-auto">
          {deckDefs.map((cat) => {
            const cd = hud.cooldowns[cat.id] ?? 0;
            const affordable = hud.money >= cat.cost && cd <= 0;
            const cdPct = Math.min(100, (cd / (cat.cooldownSec * 1000)) * 100);
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => handleSpawnCat(cat.id)}
                disabled={!affordable}
                className={`relative rounded-xl border-2 border-[#3E4856] px-2.5 py-1.5 flex items-center gap-1.5 min-w-[92px] overflow-hidden cursor-pointer ${
                  affordable
                    ? 'bg-white hover:bg-[#FFFBEB] active:scale-95 shadow-[0_2px_0_#94A3B8]'
                    : 'bg-slate-200 opacity-70 cursor-not-allowed'
                }`}
              >
                {cd > 0 && (
                  <div
                    className="absolute inset-0 bg-slate-900/35 pointer-events-none"
                    style={{ height: `${cdPct}%` }}
                  />
                )}
                <CatSprite catId={cat.id} size={30} className="shrink-0" />
                <div className="flex flex-col items-start text-left min-w-0">
                  <span className="text-[11px] font-bold text-[#0F172A] truncate max-w-[60px]">
                    {cat.name}
                  </span>
                  <span className="font-num text-[11px] font-extrabold text-[#B45309]">
                    {cat.cost}円
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={handleFireCannon}
          disabled={hud.cannonCharge < 100}
          className={`rounded-xl px-3 py-1.5 border-2 border-[#3E4856] flex flex-col items-center justify-center min-w-[84px] cursor-pointer ${
            hud.cannonCharge >= 100
              ? 'bg-[#38BDF8] text-[#0F172A] shadow-[0_2px_0_#0284C7] animate-pulse'
              : 'bg-slate-200 text-slate-600 cursor-not-allowed'
          }`}
        >
          <span className="flex items-center gap-1 text-xs font-extrabold leading-tight">
            <Zap className="w-3.5 h-3.5" />
            渋にゃん砲
          </span>
          <span className="font-num text-[11px] font-bold">{hud.cannonCharge}%</span>
        </button>
      </div>

      {/* WIN! / LOSE... RESULT MODAL */}
      {outcome && (
        <div className="absolute inset-0 z-40 bg-slate-900/55 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-[#EFF3F6] border-2 border-[#3E4856] rounded-2xl p-6 max-w-sm w-full text-center shadow-2xl">
            <div
              className={`inline-flex items-center justify-center w-12 h-12 rounded-full border-2 border-[#3E4856] mb-2 ${
                outcome === 'WON' ? 'bg-[#F8C973]' : 'bg-slate-300'
              }`}
            >
              <Shield className="w-6 h-6 text-[#0F172A]" />
            </div>
            <h2
              className={`text-3xl font-extrabold tracking-wider ${
                outcome === 'WON' ? 'text-[#B45309]' : 'text-[#475569]'
              }`}
            >
              {outcome === 'WON' ? 'WIN!' : 'LOSE...'}
            </h2>
            <p className="text-xs font-semibold text-[#475569] mt-1 mb-4">
              {disconnectWon
                ? '対戦相手が通信切断したため勝利となりました。'
                : outcome === 'WON'
                ? `${oppPlayer.name} とのオンライン対決に勝利！`
                : `${oppPlayer.name} に敗北した…`}
            </p>

            <div className="bg-white border-2 border-[#CBD5E1] rounded-xl p-3 mb-4 grid grid-cols-2 gap-2 text-sm">
              <div>
                <div className="text-[11px] text-[#64748B] font-bold">獲得XP</div>
                <div className="font-num font-extrabold text-[#0F172A]">
                  +{outcome === 'WON' ? 350 : 80}
                </div>
              </div>
              <div>
                <div className="text-[11px] text-[#64748B] font-bold">獲得ネコカン</div>
                <div className="font-num font-extrabold text-[#D97706]">
                  +{outcome === 'WON' ? 25 : 5}
                </div>
              </div>
            </div>

            <button
              type="button"
              disabled={exiting}
              onClick={handleReturnHome}
              className="shibu-cta w-full rounded-xl py-2.5 font-extrabold text-sm cursor-pointer disabled:opacity-60"
            >
              {exiting ? 'ルーム整理中...' : 'ホームに戻る / RETURN HOME'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
