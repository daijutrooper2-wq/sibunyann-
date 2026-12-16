import React, { useEffect, useRef, useState } from 'react';
import { Cpu, FastForward, Lock, Pause, Play, RotateCcw, Shield, Sparkles, Zap } from 'lucide-react';
import { CAT_UNITS, ENEMY_UNITS, getEnemyTraits, getSubStoryDeckIds } from '../data/gameData';
import { GameSaveState, StageData, Trait } from '../types/game';
import { sound } from '../utils/sound';
import { CatSprite, EnemySprite } from './CatSprite';
import { SlidableArena } from './SlidableArena';

interface BattleScreenProps {
  stage: StageData;
  save: GameSaveState;
  onFinish: (result: {
    won: boolean;
    xpEarned: number;
    catFoodEarned: number;
    enemiesDefeated: number;
    defeatedEnemyCounts: Record<string, number>;
  }) => void;
  onExit: (defeatedEnemyCounts: Record<string, number>) => void;
}

interface ActiveCat {
  uid: number;
  defId: string;
  x: number; // 80 (left castle) -> 920 (right castle)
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

interface ActiveEnemy {
  uid: number;
  defId: string;
  x: number;
  hp: number;
  maxHp: number;
  atk: number;
  speed: number;
  range: number;
  traits: Trait[];
  attackIntervalMs: number;
  attackCooldownMs: number;
  rewardMoney: number;
  isAttackingUntil: number;
  size: 'sm' | 'md' | 'lg';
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

export const BattleScreen: React.FC<BattleScreenProps> = ({
  stage,
  save,
  onFinish,
  onExit,
}) => {
  const isSubStory = stage.chapter === 'SUB';
  const hasSpeedUp = save.activeBoosts.speedUp && save.items.speedUp > 0;
  const hasRichCat = save.activeBoosts.richCat && save.items.richCat > 0;
  const hasCatCpu = save.activeBoosts.catCpu && save.items.catCpu > 0;
  const hasTreasureRadar = save.activeBoosts.treasureRadar && save.items.treasureRadar > 0;

  const [paused, setPaused] = useState(false);
  const [speed2x, setSpeed2x] = useState(hasSpeedUp);
  const [catCpuOn, setCatCpuOn] = useState(hasCatCpu);
  const [cannonLaserActive, setCannonLaserActive] = useState(false);
  const [outcome, setOutcome] = useState<'WON' | 'LOST' | null>(null);

  const walletBonus = Math.max(0, save.walletLevel - 1);
  const playerCastleMaxHp = 1000 + (save.userRankBase - 200) * 50 + walletBonus * 250;
  const baseMaxMoney = 800 + walletBonus * 140;
  const initialMaxMoney = hasRichCat ? baseMaxMoney + 7 * 320 : baseMaxMoney;

  const [hud, setHud] = useState({
    money: hasRichCat ? 1500 : 120,
    maxMoney: initialMaxMoney,
    workerLevel: hasRichCat ? 8 : 1,
    playerHp: playerCastleMaxHp,
    enemyHp: stage.castleHp,
    cannonCharge: 0,
    cooldowns: {} as Record<string, number>,
    cats: [] as ActiveCat[],
    enemies: [] as ActiveEnemy[],
    effects: [] as FloatingEffect[],
  });

  const stateRef = useRef({
    money: hasRichCat ? 1500 : 120,
    maxMoney: initialMaxMoney,
    workerLevel: hasRichCat ? 8 : 1,
    playerHp: playerCastleMaxHp,
    enemyHp: stage.castleHp,
    cannonCharge: 25,
    cooldowns: {} as Record<string, number>,
    cats: [] as ActiveCat[],
    enemies: [] as ActiveEnemy[],
    effects: [] as FloatingEffect[],
    elapsedMs: 0,
    cpuTimerMs: 0,
    nextUid: 1,
    spawnedCounts: stage.waves.map(() => 0),
    enemiesDefeated: 0,
    defeatedById: {} as Record<string, number>,
    finished: false,
  });

  const pausedRef = useRef(paused);
  pausedRef.current = paused;
  const isSpeed2xActive = hasSpeedUp && speed2x;
  const speedRef = useRef(isSpeed2xActive ? 2 : 1);
  speedRef.current = isSpeed2xActive ? 2 : 1;
  const catCpuOnRef = useRef(catCpuOn);
  catCpuOnRef.current = catCpuOn;

  const deckDefs = (
    isSubStory
      ? getSubStoryDeckIds(save).map((id) =>
          CAT_UNITS.find((c) => c.id === id && Boolean(c.onlineOnly))
        )
      : save.deckIds.map((id) => CAT_UNITS.find((c) => c.id === id && !c.onlineOnly))
  ).filter((c): c is NonNullable<typeof c> => Boolean(c));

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

  const spawnCat = (catId: string) => {
    const s = stateRef.current;
    if (s.finished || pausedRef.current) return;
    const def = CAT_UNITS.find((c) => c.id === catId);
    if (!def) return;
    if (isSubStory ? !def.onlineOnly : Boolean(def.onlineOnly)) return;
    if ((s.cooldowns[catId] ?? 0) > 0) return;
    if (s.money < def.cost) return;

    const lv = save.catLevels[catId] ?? 1;
    const mult = 1 + (lv - 1) * 0.18;

    s.money -= def.cost;
    s.cooldowns[catId] = def.cooldownSec * 1000;
    s.cats.push({
      uid: s.nextUid++,
      defId: def.id,
      x: LANE_LEFT + 10,
      hp: Math.round(def.baseHp * mult),
      maxHp: Math.round(def.baseHp * mult),
      atk: Math.round(def.baseAtk * mult),
      speed: def.speed,
      range: def.range,
      isArea: def.isAreaAttack,
      strongAgainst: def.strongAgainst,
      attackCooldownMs: 0,
      isAttackingUntil: 0,
    });
    sound.playDeploy();
  };

  const handleUpgradeWorker = () => {
    const s = stateRef.current;
    if (s.finished || pausedRef.current || s.workerLevel >= 8) return;
    const cost = workerUpgradeCost(s.workerLevel);
    if (s.money < cost) return;
    s.money -= cost;
    s.workerLevel += 1;
    s.maxMoney = baseMaxMoney + (s.workerLevel - 1) * 320;
    sound.playUpgrade();
    addEffect(LANE_LEFT + 20, `働きネコ Lv.${s.workerLevel}!`, '#D97706');
  };

  const handleFireCannon = () => {
    const s = stateRef.current;
    if (s.finished || pausedRef.current || s.cannonCharge < 100) return;
    s.cannonCharge = 0;
    setCannonLaserActive(true);
    setTimeout(() => setCannonLaserActive(false), 360);
    sound.playCannon();

    const cannonDmg = 140 + save.cannonLevel * 45;
    s.enemies.forEach((e) => {
      e.hp -= cannonDmg;
      e.x = Math.min(LANE_RIGHT, e.x + 65);
      addEffect(e.x, `-${cannonDmg}`, '#2563EB');
    });
  };

  const actionsRef = useRef({
    spawnCat,
    handleUpgradeWorker,
    handleFireCannon,
    deckDefs,
  });
  actionsRef.current = {
    spawnCat,
    handleUpgradeWorker,
    handleFireCannon,
    deckDefs,
  };

  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const rawDt = Math.min(50, now - lastTime);
      lastTime = now;

      const s = stateRef.current;
      if (!pausedRef.current && !s.finished) {
        const dt = rawDt * speedRef.current;
        const dtSec = dt / 1000;
        s.elapsedMs += dt;

        // Money & cannon generation
        const incomePerSec = 28 + (s.workerLevel - 1) * 14;
        s.money = Math.min(s.maxMoney, s.money + incomePerSec * dtSec);
        s.cannonCharge = Math.min(100, s.cannonCharge + 5.5 * dtSec);

        // Cooldowns
        Object.keys(s.cooldowns).forEach((k) => {
          if (s.cooldowns[k] > 0) {
            s.cooldowns[k] = Math.max(0, s.cooldowns[k] - dt);
          }
        });

        // Wave spawns
        stage.waves.forEach((wave, idx) => {
          if (s.spawnedCounts[idx] >= wave.count) return;
          const nextSpawnTime = wave.delayMs + s.spawnedCounts[idx] * wave.intervalMs;
          if (s.elapsedMs >= nextSpawnTime) {
            const edef = ENEMY_UNITS[wave.enemyId];
            if (edef) {
              s.enemies.push({
                uid: s.nextUid++,
                defId: edef.id,
                x: LANE_RIGHT - 10,
                hp: edef.hp,
                maxHp: edef.hp,
                atk: edef.atk,
                speed: edef.speed,
                range: edef.range,
                traits: getEnemyTraits(edef),
                attackIntervalMs: edef.attackIntervalMs,
                attackCooldownMs: 200,
                rewardMoney: edef.rewardMoney,
                isAttackingUntil: 0,
                size: edef.size,
              });
            }
            s.spawnedCounts[idx] += 1;
          }
        });

        // Cat CPU (ニャンピュータ) Auto-Battle Support
        if (catCpuOnRef.current) {
          s.cpuTimerMs += dt;
          if (s.cpuTimerMs >= 240) {
            s.cpuTimerMs = 0;

            // 1. Fire Shibunyan Cannon when ready and enemies exist
            if (s.cannonCharge >= 100 && s.enemies.length > 0) {
              actionsRef.current.handleFireCannon();
            }

            // 2. Check danger near player base
            const dangerNearBase = s.enemies.some((e) => e.x < LANE_LEFT + 220);

            // 3. Upgrade Worker Cat when safe and economical
            const wCost = workerUpgradeCost(s.workerLevel);
            if (
              !dangerNearBase &&
              s.workerLevel < 8 &&
              s.money >= wCost &&
              (s.cats.length >= 2 ||
                s.enemies.length === 0 ||
                (s.workerLevel <= 3 && s.money >= wCost + 100))
            ) {
              actionsRef.current.handleUpgradeWorker();
            }

            // 4. Smart Unit Deployment
            const readyUnits = actionsRef.current.deckDefs.filter(
              (def) => (s.cooldowns[def.id] ?? 0) <= 0 && s.money >= def.cost
            );
            if (readyUnits.length > 0) {
              if (dangerNearBase) {
                const cheapest = [...readyUnits].sort((a, b) => a.cost - b.cost)[0];
                actionsRef.current.spawnCat(cheapest.id);
              } else {
                const enemyTraits = new Set<string>();
                s.enemies.forEach((e) => e.traits.forEach((t) => enemyTraits.add(t)));
                let bestUnit = readyUnits[0];
                let bestScore = -1;
                readyUnits.forEach((def) => {
                  let score = def.cost;
                  if (def.strongAgainst && enemyTraits.has(def.strongAgainst)) {
                    score += 400;
                  }
                  if (def.cost <= 225) {
                    const activeCount = s.cats.filter((c) => c.defId === def.id).length;
                    if (activeCount < 3) {
                      score += 280;
                    }
                  }
                  if (score > bestScore) {
                    bestScore = score;
                    bestUnit = def;
                  }
                });
                actionsRef.current.spawnCat(bestUnit.id);
              }
            }
          }
        }

        // Update Cats
        s.cats.forEach((cat) => {
          if (cat.attackCooldownMs > 0) {
            cat.attackCooldownMs = Math.max(0, cat.attackCooldownMs - dt);
          }

          const targets = s.enemies.filter(
            (e) => e.hp > 0 && e.x >= cat.x - 12 && e.x - cat.x <= cat.range
          );
          const inRangeOfCastle = LANE_RIGHT - cat.x <= cat.range;

          if (targets.length > 0 || inRangeOfCastle) {
            if (cat.attackCooldownMs <= 0) {
              cat.attackCooldownMs = 950;
              cat.isAttackingUntil = now + 180;

              if (targets.length > 0) {
                const hitList = cat.isArea ? targets : [targets[0]];
                hitList.forEach((enemy) => {
                  const isStrong = Boolean(
                    cat.strongAgainst && enemy.traits.includes(cat.strongAgainst as Trait)
                  );
                  const dmg = isStrong ? Math.round(cat.atk * 1.8) : cat.atk;
                  enemy.hp -= dmg;
                  addEffect(enemy.x, `-${dmg}`, isStrong ? '#D97706' : '#0F172A');
                });
                sound.playHit();
              } else if (inRangeOfCastle) {
                s.enemyHp = Math.max(0, s.enemyHp - cat.atk);
                addEffect(LANE_RIGHT - 20, `-${cat.atk}`, '#DC2626');
                sound.playHit();
              }
            }
          } else {
            cat.x = Math.min(LANE_RIGHT - 28, cat.x + cat.speed * dtSec);
          }
        });

        // Update Enemies
        s.enemies.forEach((enemy) => {
          if (enemy.hp <= 0) return;
          if (enemy.attackCooldownMs > 0) {
            enemy.attackCooldownMs = Math.max(0, enemy.attackCooldownMs - dt);
          }

          const targets = s.cats.filter(
            (c) => c.hp > 0 && c.x <= enemy.x + 12 && enemy.x - c.x <= enemy.range
          );
          const inRangeOfCastle = enemy.x - LANE_LEFT <= enemy.range;

          if (targets.length > 0 || inRangeOfCastle) {
            if (enemy.attackCooldownMs <= 0) {
              enemy.attackCooldownMs = enemy.attackIntervalMs;
              enemy.isAttackingUntil = now + 180;

              if (targets.length > 0) {
                const target = targets[targets.length - 1];
                target.hp -= enemy.atk;
                addEffect(target.x, `-${enemy.atk}`, '#DC2626');
              } else if (inRangeOfCastle) {
                s.playerHp = Math.max(0, s.playerHp - enemy.atk);
                addEffect(LANE_LEFT + 18, `-${enemy.atk}`, '#DC2626');
              }
            }
          } else {
            enemy.x = Math.max(LANE_LEFT + 28, enemy.x - enemy.speed * dtSec);
          }
        });

        // Resolve deaths
        const defeated = s.enemies.filter((e) => e.hp <= 0);
        if (defeated.length > 0) {
          defeated.forEach((e) => {
            s.money = Math.min(s.maxMoney, s.money + e.rewardMoney);
            s.enemiesDefeated += 1;
            s.defeatedById[e.defId] = (s.defeatedById[e.defId] ?? 0) + 1;
            addEffect(e.x, `+${e.rewardMoney}円`, '#16A34A');
          });
        }
        s.enemies = s.enemies.filter((e) => e.hp > 0);
        s.cats = s.cats.filter((c) => c.hp > 0);
        s.effects = s.effects.filter((ef) => ef.expiresAt > now);

        // Check end state
        if (s.enemyHp <= 0 && !s.finished) {
          s.finished = true;
          setOutcome('WON');
          sound.playVictory();
        } else if (s.playerHp <= 0 && !s.finished) {
          s.finished = true;
          setOutcome('LOST');
        }
      }

      setHud({
        money: Math.floor(s.money),
        maxMoney: s.maxMoney,
        workerLevel: s.workerLevel,
        playerHp: s.playerHp,
        enemyHp: s.enemyHp,
        cannonCharge: Math.floor(s.cannonCharge),
        cooldowns: { ...s.cooldowns },
        cats: [...s.cats],
        enemies: [...s.enemies],
        effects: [...s.effects],
      });

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [stage, save.cannonLevel]);

  const nowTs = performance.now();
  const nextWorkerCost = workerUpgradeCost(hud.workerLevel);
  const xpReward = hasTreasureRadar ? Math.round(stage.rewardXp * 1.5) : stage.rewardXp;
  const baseCatFoodReward = save.clearedStageIds.includes(stage.id)
    ? Math.floor(stage.rewardCatFood / 2)
    : stage.rewardCatFood;
  const catFoodReward = hasTreasureRadar
    ? Math.round(baseCatFoodReward * 1.5)
    : baseCatFoodReward;

  return (
    <div className="w-full h-[100dvh] bg-[#E8EEF3] flex flex-col justify-between overflow-hidden select-none relative">
      {/* TOP HUD */}
      <div className="z-20 flex items-center justify-between py-2 sm:py-2.5 pl-[max(0.75rem,env(safe-area-inset-left))] pr-[max(0.75rem,env(safe-area-inset-right))] sm:px-5 bg-[#EFF3F6]/90 border-b-2 border-[#3E4856] shrink-0">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              setPaused((p) => !p);
            }}
            className="shibu-btn rounded-lg px-2.5 py-1 flex items-center gap-1 text-xs font-bold cursor-pointer"
          >
            {paused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
            <span>{paused ? '再開' : '停止'}</span>
          </button>

          <button
            type="button"
            disabled={!hasSpeedUp}
            onClick={() => {
              if (!hasSpeedUp) return;
              sound.playClick();
              setSpeed2x((v) => !v);
            }}
            title={
              hasSpeedUp
                ? '戦闘スピード切り替え（2倍速 / 1倍速）'
                : '出撃前に「スピードアップ」をONにすると使用可能'
            }
            className={`rounded-lg px-2.5 py-1 flex items-center gap-1 text-xs font-bold border-2 transition-colors ${
              !hasSpeedUp
                ? 'bg-slate-200 text-slate-400 border-[#94A3B8] opacity-75 cursor-not-allowed'
                : isSpeed2xActive
                ? 'bg-[#F8C973] text-[#0F172A] border-[#3E4856] cursor-pointer'
                : 'bg-[#E7EDF2] text-[#334155] border-[#3E4856] cursor-pointer'
            }`}
          >
            {hasSpeedUp ? (
              <FastForward className="w-3.5 h-3.5" />
            ) : (
              <Lock className="w-3 h-3" />
            )}
            <span>2倍速</span>
          </button>

          {hasCatCpu && (
            <button
              type="button"
              onClick={() => {
                sound.playClick();
                setCatCpuOn((v) => !v);
              }}
              className={`rounded-lg px-2.5 py-1 flex items-center gap-1 text-xs font-bold border-2 border-[#3E4856] cursor-pointer transition-colors ${
                catCpuOn ? 'bg-[#A7F3D0] text-[#0F172A]' : 'bg-[#E7EDF2] text-[#334155]'
              }`}
            >
              <Cpu className="w-3.5 h-3.5" />
              <span>CPU {catCpuOn ? 'ON' : 'OFF'}</span>
            </button>
          )}

          <div className="hidden sm:flex items-center gap-2 ml-2">
            <span className="text-xs font-extrabold text-[#1E293B]">{stage.title}</span>
            <span className="text-[11px] font-semibold text-[#64748B]">{stage.difficulty}</span>
            {hasRichCat && (
              <span className="text-[10px] font-extrabold text-[#B45309] bg-[#FEF3C7] border border-[#F59E0B] rounded px-1.5 py-0.5">
                ネコボン
              </span>
            )}
            {hasTreasureRadar && (
              <span className="text-[10px] font-extrabold text-[#92400E] bg-[#FDE68A] border border-[#D97706] rounded px-1.5 py-0.5">
                レーダー1.5x
              </span>
            )}
          </div>
        </div>

        {/* Money Counter */}
        <div className="shibu-box rounded-xl px-3 py-1 flex items-center gap-1.5">
          <span className="text-xs font-bold text-[#475569]">所持金</span>
          <span className="font-num text-sm sm:text-base font-extrabold text-[#0F172A]">
            {hud.money}
          </span>
          <span className="font-num text-xs text-[#64748B]">/ {hud.maxMoney} 円</span>
        </div>
      </div>

      {/* BATTLE ARENA (Horizontally Slidable Only) */}
      <SlidableArena
        gradientClassName={
          isSubStory
            ? 'bg-gradient-to-b from-[#1E1B4B] via-[#4C1D95] to-[#E2E8F0]'
            : stage.isExtreme
            ? 'bg-gradient-to-b from-[#3B0764] via-[#7F1D1D] to-[#E2E8F0]'
            : 'bg-gradient-to-b from-[#DCE5EE] via-[#EFF3F6] to-[#D6DFEA]'
        }
        backdrop={
          <svg
            viewBox="0 0 1000 180"
            preserveAspectRatio="none"
            className={`absolute bottom-[28%] left-0 w-full h-28 sm:h-36 pointer-events-none ${
              stage.isExtreme || isSubStory ? 'opacity-40' : 'opacity-25'
            }`}
            aria-hidden="true"
          >
            <path
              d="M0 180 L0 110 L45 110 L45 70 L95 70 L95 125 L140 125 L140 50 L190 50 L190 120 L260 120 L260 85 L320 85 L320 130 L410 130 L410 40 L455 40 L455 115 L540 115 L540 75 L610 75 L610 125 L690 125 L690 60 L750 60 L750 130 L840 130 L840 48 L890 48 L890 110 L950 110 L950 85 L1000 85 L1000 180 Z"
              fill={stage.isExtreme || isSubStory ? '#1E1B4B' : '#64748B'}
            />
          </svg>
        }
      >

        {/* Left Player Castle */}
        <div
          className="absolute bottom-[24%] left-[2%] sm:left-[3%] flex flex-col items-center z-10"
          style={{ width: '74px' }}
        >
          <div className="mb-1 bg-white/95 border border-[#3E4856] rounded px-1.5 py-0.5 text-[10px] font-num font-bold text-[#0F172A] whitespace-nowrap">
            {hud.playerHp}/{playerCastleMaxHp}
          </div>
          {isSubStory ? (
            <svg width="68" height="86" viewBox="0 0 72 90" aria-label="敵軍団の城">
              <rect x="10" y="26" width="52" height="60" rx="4" fill="#312E81" stroke="#1E293B" strokeWidth="3" />
              <polygon
                points="10,26 20,10 30,26 42,10 52,26 62,10 62,26"
                fill="#EF4444"
                stroke="#1E293B"
                strokeWidth="2.5"
                strokeLinejoin="round"
              />
              <circle cx="36" cy="46" r="9" fill="#1E1B4B" stroke="#F43F5E" strokeWidth="2.2" />
              <circle cx="33" cy="45" r="2" fill="#FDE047" />
              <circle cx="39" cy="45" r="2" fill="#FDE047" />
              <rect x="26" y="60" width="20" height="26" rx="3" fill="#0F172A" />
            </svg>
          ) : (
            <svg width="68" height="86" viewBox="0 0 72 90" aria-label="渋にゃん城">
              <rect x="10" y="28" width="52" height="58" rx="4" fill="#F8FAFC" stroke="#3E4856" strokeWidth="3" />
              <polygon points="8,30 36,6 64,30" fill="#F8C973" stroke="#3E4856" strokeWidth="3" strokeLinejoin="round" />
              <circle cx="36" cy="48" r="10" fill="#FFFFFF" stroke="#3E4856" strokeWidth="2.5" />
              <rect x="29" y="45" width="6" height="4" fill="#1E293B" />
              <rect x="37" y="45" width="6" height="4" fill="#1E293B" />
              <rect x="28" y="64" width="16" height="22" rx="2" fill="#475569" stroke="#3E4856" strokeWidth="2" />
            </svg>
          )}
        </div>

        {/* Right Enemy Castle */}
        <div
          className="absolute bottom-[24%] right-[2%] sm:right-[3%] flex flex-col items-center z-10"
          style={{ width: '74px' }}
        >
          <div className="mb-1 bg-white/95 border border-[#3E4856] rounded px-1.5 py-0.5 text-[10px] font-num font-bold text-[#DC2626] whitespace-nowrap">
            {hud.enemyHp}/{stage.castleHp}
          </div>
          {isSubStory ? (
            <svg width="68" height="86" viewBox="0 0 72 90" aria-label="渋にゃん防衛城">
              <rect x="10" y="28" width="52" height="58" rx="4" fill="#F8FAFC" stroke="#3E4856" strokeWidth="3" />
              <polygon points="8,30 36,6 64,30" fill="#F8C973" stroke="#3E4856" strokeWidth="3" strokeLinejoin="round" />
              <circle cx="36" cy="48" r="10" fill="#FFFFFF" stroke="#3E4856" strokeWidth="2.5" />
              <rect x="29" y="45" width="6" height="4" fill="#1E293B" />
              <rect x="37" y="45" width="6" height="4" fill="#1E293B" />
              <rect x="28" y="64" width="16" height="22" rx="2" fill="#475569" stroke="#3E4856" strokeWidth="2" />
            </svg>
          ) : (
            <svg width="68" height="86" viewBox="0 0 72 90" aria-label="敵の城">
              <rect
                x="10"
                y="26"
                width="52"
                height="60"
                rx="4"
                fill={stage.isExtreme ? '#1E1B4B' : stage.isZombieOutbreak ? '#5B21B6' : '#475569'}
                stroke="#1E293B"
                strokeWidth="3"
              />
              <polygon
                points="10,26 20,10 30,26 42,10 52,26 62,10 62,26"
                fill={stage.isExtreme ? '#DC2626' : stage.isZombieOutbreak ? '#7C3AED' : '#EF4444'}
                stroke="#1E293B"
                strokeWidth="2.5"
                strokeLinejoin="round"
              />
              <rect x="26" y="58" width="20" height="28" rx="3" fill="#0F172A" />
            </svg>
          )}
        </div>

        {/* Cannon Laser Beam */}
        {cannonLaserActive && (
          <div className="absolute bottom-[34%] left-[8%] right-[8%] h-7 bg-gradient-to-r from-[#38BDF8] via-[#FFFFFF] to-[#60A5FA] opacity-90 rounded-full border-2 border-[#0284C7] z-20 animate-pulse" />
        )}

        {/* Active Cats */}
        {hud.cats.map((cat) => (
          <div
            key={cat.uid}
            className="absolute bottom-[25%] -translate-x-1/2 z-10 pointer-events-none flex flex-col items-center"
            style={{ left: `${(cat.x / 1000) * 100}%` }}
          >
            <div className="w-8 h-1 bg-slate-300 rounded overflow-hidden mb-0.5 border border-slate-500">
              <div
                className="h-full bg-emerald-500"
                style={{ width: `${Math.max(0, (cat.hp / cat.maxHp) * 100)}%` }}
              />
            </div>
            <CatSprite
              catId={cat.defId}
              size={48}
              className="w-10 h-10 sm:w-12 sm:h-12"
              isAttacking={cat.isAttackingUntil > nowTs}
            />
          </div>
        ))}

        {/* Active Enemies */}
        {hud.enemies.map((enemy) => {
          const isFloating = enemy.traits.includes('FLOATING');
          const pxSize = isFloating
            ? enemy.size === 'lg'
              ? 78
              : 62
            : enemy.size === 'lg'
            ? 68
            : enemy.size === 'md'
            ? 54
            : 44;
          return (
            <div
              key={enemy.uid}
              className="absolute bottom-[25%] -translate-x-1/2 z-10 pointer-events-none flex flex-col items-center"
              style={{ left: `${(enemy.x / 1000) * 100}%` }}
            >
              <div className="w-8 h-1 bg-slate-300 rounded overflow-hidden mb-0.5 border border-slate-500">
                <div
                  className="h-full bg-rose-500"
                  style={{ width: `${Math.max(0, (enemy.hp / enemy.maxHp) * 100)}%` }}
                />
              </div>
              <EnemySprite
                enemyId={enemy.defId}
                size={pxSize}
                isAttacking={enemy.isAttackingUntil > nowTs}
              />
            </div>
          );
        })}

        {/* Floating Damage / Money Effects */}
        {hud.effects.map((ef) => (
          <div
            key={ef.uid}
            className="absolute bottom-[46%] -translate-x-1/2 font-num text-xs sm:text-sm font-extrabold pointer-events-none z-20 drop-shadow-sm"
            style={{ left: `${(ef.x / 1000) * 100}%`, color: ef.color }}
          >
            {ef.text}
          </div>
        ))}
      </SlidableArena>

      {/* BOTTOM TACTICAL BAR */}
      <div className="z-20 bg-[#DCE4EC] border-t-2 border-[#3E4856] py-2 sm:py-2.5 pl-[max(0.625rem,env(safe-area-inset-left))] pr-[max(0.625rem,env(safe-area-inset-right))] sm:px-4 flex items-center justify-between gap-2 shrink-0">
        {/* Worker Cat Upgrade */}
        <button
          type="button"
          onClick={handleUpgradeWorker}
          disabled={hud.workerLevel >= 8 || hud.money < nextWorkerCost}
          className={`rounded-xl px-2.5 py-1.5 sm:px-3.5 sm:py-2 border-2 border-[#3E4856] flex flex-col items-center justify-center min-w-[76px] sm:min-w-[96px] cursor-pointer transition-all ${
            hud.workerLevel >= 8
              ? 'bg-slate-300 text-slate-600 cursor-default'
              : hud.money >= nextWorkerCost
              ? 'shibu-cta text-[#0F172A]'
              : 'bg-slate-200 text-slate-500 opacity-75 cursor-not-allowed'
          }`}
        >
          <span className="text-[11px] sm:text-xs font-extrabold leading-tight">
            働きネコ Lv.{hud.workerLevel}
          </span>
          <span className="font-num text-[10px] sm:text-xs font-bold">
            {hud.workerLevel >= 8 ? 'MAX' : `${nextWorkerCost}円`}
          </span>
        </button>

        {/* Unit Deploy Deck */}
        <div className="flex items-center justify-center gap-1.5 sm:gap-2.5 flex-1 overflow-x-auto">
          {deckDefs.map((cat) => {
            const cd = hud.cooldowns[cat.id] ?? 0;
            const affordable = hud.money >= cat.cost && cd <= 0;
            const cdPct = Math.min(100, (cd / (cat.cooldownSec * 1000)) * 100);
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => spawnCat(cat.id)}
                disabled={!affordable}
                className={`relative rounded-xl border-2 border-[#3E4856] px-2 py-1 sm:px-3 sm:py-1.5 flex items-center gap-1.5 min-w-[82px] sm:min-w-[104px] overflow-hidden cursor-pointer transition-transform ${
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
                <CatSprite catId={cat.id} size={32} className="w-7 h-7 sm:w-8 sm:h-8 shrink-0" />
                <div className="flex flex-col items-start text-left min-w-0">
                  <span className="text-[10px] sm:text-[11px] font-bold text-[#0F172A] truncate max-w-[54px] sm:max-w-[66px]">
                    {cat.name}
                  </span>
                  <span className="font-num text-[10px] sm:text-xs font-extrabold text-[#B45309]">
                    {cat.cost}円
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Shibunyan Cannon */}
        <button
          type="button"
          onClick={handleFireCannon}
          disabled={hud.cannonCharge < 100}
          className={`rounded-xl px-2.5 py-1.5 sm:px-3.5 sm:py-2 border-2 border-[#3E4856] flex flex-col items-center justify-center min-w-[78px] sm:min-w-[96px] cursor-pointer transition-all ${
            hud.cannonCharge >= 100
              ? 'bg-[#38BDF8] text-[#0F172A] shadow-[0_2px_0_#0284C7] animate-pulse'
              : 'bg-slate-200 text-slate-600 cursor-not-allowed'
          }`}
        >
          <span className="flex items-center gap-1 text-[11px] sm:text-xs font-extrabold leading-tight">
            <Zap className="w-3.5 h-3.5" />
            渋にゃん砲
          </span>
          <span className="font-num text-[10px] sm:text-xs font-bold">{hud.cannonCharge}%</span>
        </button>
      </div>

      {/* PAUSE OVERLAY */}
      {paused && !outcome && (
        <div className="absolute inset-0 z-30 bg-slate-900/45 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-[#EFF3F6] border-2 border-[#3E4856] rounded-2xl p-5 max-w-xs w-full text-center shadow-xl">
            <h2 className="text-lg font-extrabold text-[#0F172A] mb-1">戦闘一時停止</h2>
            <p className="text-xs text-[#475569] mb-4">{stage.title}</p>
            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={() => setPaused(false)}
                className="shibu-cta rounded-xl py-2 font-bold text-sm cursor-pointer"
              >
                戦闘を再開する
              </button>
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  onExit({ ...stateRef.current.defeatedById });
                }}
                className="shibu-btn rounded-xl py-2 font-bold text-sm text-[#DC2626] cursor-pointer"
              >
                撤退して基地に戻る
              </button>
            </div>
          </div>
        </div>
      )}

      {/* VICTORY / DEFEAT MODAL */}
      {outcome && (
        <div className="absolute inset-0 z-40 bg-slate-900/55 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-[#EFF3F6] border-2 border-[#3E4856] rounded-2xl p-5 sm:p-6 max-w-sm w-full text-center shadow-2xl">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-[#F8C973] border-2 border-[#3E4856] mb-2">
              {outcome === 'WON' ? (
                <Shield className="w-6 h-6 text-[#0F172A]" />
              ) : (
                <RotateCcw className="w-6 h-6 text-[#0F172A]" />
              )}
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#0F172A]">
              {outcome === 'WON' ? '完全勝利！' : '敗北…'}
            </h2>
            <p className="text-xs font-semibold text-[#475569] mt-0.5 mb-3">
              {outcome === 'WON' ? `${stage.title} を制圧した！` : 'キャラクターを強化して再挑戦しよう'}
            </p>

            {outcome === 'WON' && (
              <div className="mb-4">
                {hasTreasureRadar && (
                  <div className="mb-2 bg-[#FEF3C7] border border-[#D97706] rounded-lg px-2.5 py-1 text-[11px] font-extrabold text-[#92400E] flex items-center justify-center gap-1">
                    <Sparkles className="w-3.5 h-3.5 text-[#D97706]" />
                    <span>トレジャーレーダー発動！報酬 1.5倍</span>
                  </div>
                )}
                <div className="bg-white border-2 border-[#CBD5E1] rounded-xl p-3 grid grid-cols-2 gap-2 text-sm">
                  <div>
                    <div className="text-[11px] text-[#64748B] font-semibold">獲得XP</div>
                    <div className="font-num font-extrabold text-[#0F172A]">
                      +{xpReward.toLocaleString()}
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] text-[#64748B] font-semibold">獲得ネコカン</div>
                    <div className="font-num font-extrabold text-[#D97706]">+{catFoodReward}</div>
                  </div>
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={() => {
                sound.playClick();
                onFinish({
                  won: outcome === 'WON',
                  xpEarned: outcome === 'WON' ? xpReward : Math.floor(xpReward * 0.15),
                  catFoodEarned: outcome === 'WON' ? catFoodReward : 0,
                  enemiesDefeated: stateRef.current.enemiesDefeated,
                  defeatedEnemyCounts: { ...stateRef.current.defeatedById },
                });
              }}
              className="shibu-cta w-full rounded-xl py-2.5 font-extrabold text-sm cursor-pointer"
            >
              基地に戻る / RETURN HOME
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
