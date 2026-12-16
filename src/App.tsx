import { useEffect, useMemo, useState } from 'react';
import { Smartphone } from 'lucide-react';
import { BattleScreen } from './components/BattleScreen';
import {
  BattleModeSelectView,
  DeckView,
  EnemyGuideView,
  GachaView,
  GamatotoView,
  MenuView,
  MissionsView,
  OfflineChapterSelectView,
  PowerUpView,
  PremiumView,
  ShopView,
  StageSelectView,
  StorageView,
} from './components/GameScreens';
import { HomeScreen } from './components/HomeScreen';
import { OnlineBattleScreen } from './components/OnlineBattleScreen';
import { OnlineLobbyScreen } from './components/OnlineLobbyScreen';
import { TitleScreen } from './components/TitleScreen';
import {
  CAT_UNITS,
  GachaBannerId,
  GAMATOTO_AREAS,
  GAMATOTO_HELPER_POOL,
  GAMATOTO_STORIES,
  getCaptainNextXp,
  getMissionProgress,
  getSubStoryDeckIds,
  getUserRank,
  INITIAL_SAVE_STATE,
  isMainStoryCleared,
  MISSIONS,
  rollGachaPool,
  SHOP_ITEMS,
  STAGES,
} from './data/gameData';
import {
  BattleMode,
  GameSaveState,
  MissionItem,
  OfflineChapter,
  OnlineRoomData,
  ScreenView,
  ShopItem,
  StageData,
} from './types/game';
import { sound } from './utils/sound';

const STORAGE_KEY = 'shibunyan_wars_save_v1';

export default function App() {
  const [save, setSave] = useState<GameSaveState>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<GameSaveState>;
        let seededDefeated = parsed.defeatedEnemyCounts;
        if (!seededDefeated) {
          seededDefeated = {};
          (parsed.clearedStageIds ?? []).forEach((stId) => {
            const st = STAGES.find((s) => s.id === stId);
            st?.waves.forEach((w) => {
              seededDefeated![w.enemyId] = (seededDefeated![w.enemyId] ?? 0) + w.count;
            });
          });
        }
        const unlockedSet = new Set(parsed.unlockedCatIds ?? INITIAL_SAVE_STATE.unlockedCatIds);
        const sanitizedDeckIds = (parsed.deckIds ?? INITIAL_SAVE_STATE.deckIds).filter(
          (id) => !CAT_UNITS.find((c) => c.id === id)?.onlineOnly
        );
        const sanitizedSubDeckIds = (parsed.subDeckIds ?? []).filter((id) => {
          const unit = CAT_UNITS.find((c) => c.id === id);
          return Boolean(unit?.onlineOnly) && unlockedSet.has(id);
        });
        return {
          ...INITIAL_SAVE_STATE,
          ...parsed,
          deckIds: sanitizedDeckIds.length > 0 ? sanitizedDeckIds : ['shibunyan'],
          subDeckIds: sanitizedSubDeckIds,
          defeatedEnemyCounts: seededDefeated,
          items: {
            ...INITIAL_SAVE_STATE.items,
            ...(parsed.items ?? {}),
          },
          activeBoosts: {
            ...INITIAL_SAVE_STATE.activeBoosts,
            ...(parsed.activeBoosts ?? {}),
          },
          stats: {
            ...INITIAL_SAVE_STATE.stats,
            ...(parsed.stats ?? {}),
          },
          gamatoto: {
            ...INITIAL_SAVE_STATE.gamatoto,
            ...(parsed.gamatoto ?? {}),
          },
        };
      }
    } catch {
      // ignore storage errors
    }
    return INITIAL_SAVE_STATE;
  });

  const [screen, setScreen] = useState<ScreenView>('HOME');
  const [battleMode, setBattleMode] = useState<BattleMode>('OFFLINE');
  const [selectedChapter, setSelectedChapter] = useState<OfflineChapter>('MAIN');
  const [selectedStageId, setSelectedStageId] = useState<string>(STAGES[0].id);
  const [activeBattleStage, setActiveBattleStage] = useState<StageData>(STAGES[0]);
  const [activeOnlineMatch, setActiveOnlineMatch] = useState<{
    room: OnlineRoomData;
    role: 'host' | 'guest';
  } | null>(null);
  const [isPortraitMobile, setIsPortraitMobile] = useState(false);
  const [ignoreOrientationGuard, setIgnoreOrientationGuard] = useState(false);

  useEffect(() => {
    sound.enabled = save.soundEnabled;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(save));
    } catch {
      // ignore storage errors
    }
  }, [save]);

  useEffect(() => {
    const checkOrientation = () => {
      const portrait = window.innerHeight > window.innerWidth && window.innerWidth < 768;
      setIsPortraitMobile(portrait);
    };
    checkOrientation();
    window.addEventListener('resize', checkOrientation);
    window.addEventListener('orientationchange', checkOrientation);
    return () => {
      window.removeEventListener('resize', checkOrientation);
      window.removeEventListener('orientationchange', checkOrientation);
    };
  }, []);

  const userRank = useMemo(() => getUserRank(save), [save]);

  const handleNavigate = (nextScreen: ScreenView, stageId?: string) => {
    if (stageId) {
      setSelectedStageId(stageId);
      const st = STAGES.find((s) => s.id === stageId);
      if (st) {
        setSelectedChapter(st.chapter ?? 'MAIN');
      }
      setBattleMode('OFFLINE');
    }
    if (nextScreen === 'BATTLE' && stageId) {
      const st = STAGES.find((s) => s.id === stageId) ?? STAGES[0];
      setActiveBattleStage(st);
    }
    setScreen(nextScreen);
  };

  const handleStartBattle = (stage: StageData) => {
    setActiveBattleStage(stage);
    setScreen('BATTLE');
  };

  const mergeDefeatedCounts = (
    prevCounts: Record<string, number> | undefined,
    addedCounts: Record<string, number>
  ): Record<string, number> => {
    const next = { ...(prevCounts ?? {}) };
    Object.entries(addedCounts).forEach(([id, cnt]) => {
      if (cnt > 0) {
        next[id] = (next[id] ?? 0) + cnt;
      }
    });
    return next;
  };

  const handleFinishBattle = (result: {
    won: boolean;
    xpEarned: number;
    catFoodEarned: number;
    enemiesDefeated: number;
    defeatedEnemyCounts: Record<string, number>;
  }) => {
    setSave((prev) => {
      const cleared =
        result.won && !prev.clearedStageIds.includes(activeBattleStage.id)
          ? [...prev.clearedStageIds, activeBattleStage.id]
          : prev.clearedStageIds;
      const items = { ...prev.items };
      let usedCount = 0;
      if (prev.activeBoosts.speedUp && items.speedUp > 0) {
        items.speedUp -= 1;
        usedCount += 1;
      }
      if (prev.activeBoosts.richCat && items.richCat > 0) {
        items.richCat -= 1;
        usedCount += 1;
      }
      if (prev.activeBoosts.catCpu && items.catCpu > 0) {
        items.catCpu -= 1;
        usedCount += 1;
      }
      if (result.won && prev.activeBoosts.treasureRadar && items.treasureRadar > 0) {
        items.treasureRadar -= 1;
        usedCount += 1;
      }

      return {
        ...prev,
        xp: prev.xp + result.xpEarned,
        catFood: prev.catFood + result.catFoodEarned,
        clearedStageIds: cleared,
        defeatedEnemyCounts: mergeDefeatedCounts(
          prev.defeatedEnemyCounts,
          result.defeatedEnemyCounts
        ),
        items,
        activeBoosts: {
          speedUp: false,
          richCat: false,
          catCpu: false,
          treasureRadar: false,
        },
        stats: {
          ...prev.stats,
          battlesCleared: prev.stats.battlesCleared + (result.won ? 1 : 0),
          enemiesDefeated: prev.stats.enemiesDefeated + result.enemiesDefeated,
          itemsUsed: (prev.stats.itemsUsed ?? 0) + usedCount,
        },
      };
    });
    setScreen('HOME');
  };

  const handleUpgradeCat = (catId: string, cost: number) => {
    setSave((prev) => {
      if (prev.xp < cost) return prev;
      return {
        ...prev,
        xp: prev.xp - cost,
        catLevels: {
          ...prev.catLevels,
          [catId]: (prev.catLevels[catId] ?? 1) + 1,
        },
        stats: {
          ...prev.stats,
          upgradesDone: prev.stats.upgradesDone + 1,
        },
      };
    });
  };

  const handleUpgradeBase = (target: 'cannon' | 'wallet', cost: number) => {
    setSave((prev) => {
      if (prev.xp < cost) return prev;
      return {
        ...prev,
        xp: prev.xp - cost,
        cannonLevel: target === 'cannon' ? prev.cannonLevel + 1 : prev.cannonLevel,
        walletLevel: target === 'wallet' ? prev.walletLevel + 1 : prev.walletLevel,
        stats: {
          ...prev.stats,
          upgradesDone: prev.stats.upgradesDone + 1,
        },
      };
    });
  };

  const handleToggleDeckCat = (
    catId: string,
    deckTarget: 'OFFLINE' | 'ONLINE' | 'SUB' = 'OFFLINE'
  ) => {
    const unitDef = CAT_UNITS.find((c) => c.id === catId);
    setSave((prev) => {
      if (deckTarget === 'ONLINE') {
        const currentOnline =
          prev.onlineDeckIds && prev.onlineDeckIds.length > 0
            ? prev.onlineDeckIds
            : prev.deckIds;
        const exists = currentOnline.includes(catId);
        if (exists) {
          if (currentOnline.length <= 1) return prev;
          return { ...prev, onlineDeckIds: currentOnline.filter((id) => id !== catId) };
        }
        if (currentOnline.length >= 5) return prev;
        return { ...prev, onlineDeckIds: [...currentOnline, catId] };
      }

      if (deckTarget === 'SUB') {
        if (!unitDef?.onlineOnly || !prev.unlockedCatIds.includes(catId)) return prev;
        const currentSub = getSubStoryDeckIds(prev);
        const exists = currentSub.includes(catId);
        if (exists) {
          if (currentSub.length <= 1) return prev;
          return { ...prev, subDeckIds: currentSub.filter((id) => id !== catId) };
        }
        if (currentSub.length >= 5) return prev;
        return { ...prev, subDeckIds: [...currentSub, catId] };
      }

      if (unitDef?.onlineOnly) return prev;
      const exists = prev.deckIds.includes(catId);
      if (exists) {
        if (prev.deckIds.length <= 1) return prev; // Keep at least 1 cat in deck
        return { ...prev, deckIds: prev.deckIds.filter((id) => id !== catId) };
      }
      if (prev.deckIds.length >= 5) return prev;
      return { ...prev, deckIds: [...prev.deckIds, catId] };
    });
  };

  const handleCopyNormalDeckToOnline = () => {
    setSave((prev) => ({
      ...prev,
      onlineDeckIds: [...prev.deckIds],
    }));
  };

  const handlePullGacha = (
    mode: 'CATFOOD' | 'RARE_TICKET' | 'NORMAL_TICKET',
    banner: GachaBannerId = 'SHIBUNYAN_FEST'
  ): { unitId: string; bonusXp: number } | null => {
    const catFoodCost = banner === 'SHIBUNYAN' ? 50 : 150;
    if (mode === 'CATFOOD' && save.catFood < catFoodCost) return null;
    if (mode === 'RARE_TICKET' && (banner === 'SHIBUNYAN' || save.rareTickets < 1)) return null;
    if (mode === 'NORMAL_TICKET' && (banner !== 'SHIBUNYAN' || save.normalTickets < 1)) return null;

    const chosenId = rollGachaPool(banner);
    const bonusXp = banner === 'EMPIRE' && isMainStoryCleared(save) ? 1500 : 0;

    setSave((prev) => ({
      ...prev,
      catFood: mode === 'CATFOOD' ? prev.catFood - catFoodCost : prev.catFood,
      rareTickets: mode === 'RARE_TICKET' ? prev.rareTickets - 1 : prev.rareTickets,
      normalTickets: mode === 'NORMAL_TICKET' ? prev.normalTickets - 1 : prev.normalTickets,
      xp: prev.xp + bonusXp,
      storageUnitIds: [...prev.storageUnitIds, chosenId],
      stats: {
        ...prev.stats,
        gachaPulled: prev.stats.gachaPulled + 1,
      },
    }));

    return { unitId: chosenId, bonusXp };
  };

  const handleUseStorageUnit = (index: number) => {
    setSave((prev) => {
      const unitId = prev.storageUnitIds[index];
      if (!unitId) return prev;
      const nextStorage = prev.storageUnitIds.filter((_, i) => i !== index);

      if (unitId === 'base_cannon' || unitId === 'base_wallet') {
        return {
          ...prev,
          storageUnitIds: nextStorage,
          cannonLevel: unitId === 'base_cannon' ? prev.cannonLevel + 1 : prev.cannonLevel,
          walletLevel: unitId === 'base_wallet' ? prev.walletLevel + 1 : prev.walletLevel,
          stats: {
            ...prev.stats,
            upgradesDone: prev.stats.upgradesDone + 1,
          },
        };
      }

      const unitDef = CAT_UNITS.find((c) => c.id === unitId);
      const isNew = !prev.unlockedCatIds.includes(unitId);
      const nextUnlocked = isNew ? [...prev.unlockedCatIds, unitId] : prev.unlockedCatIds;
      const nextLevels = {
        ...prev.catLevels,
        [unitId]: (prev.catLevels[unitId] ?? 0) + 1,
      };
      const nextDeck =
        !unitDef?.onlineOnly && isNew && prev.deckIds.length < 5
          ? [...prev.deckIds, unitId]
          : prev.deckIds;
      const currentOnline =
        prev.onlineDeckIds && prev.onlineDeckIds.length > 0 ? prev.onlineDeckIds : null;
      const nextOnlineDeck = unitDef?.onlineOnly
        ? (() => {
            const base = currentOnline ?? [...prev.deckIds];
            return isNew && base.length < 5 ? [...base, unitId] : base;
          })()
        : currentOnline && isNew && currentOnline.length < 5
        ? [...currentOnline, unitId]
        : prev.onlineDeckIds;
      const currentSub = getSubStoryDeckIds(prev);
      const nextSubDeck =
        unitDef?.onlineOnly && isNew && currentSub.length < 5 && !currentSub.includes(unitId)
          ? [...currentSub, unitId]
          : prev.subDeckIds;

      return {
        ...prev,
        storageUnitIds: nextStorage,
        unlockedCatIds: nextUnlocked,
        catLevels: nextLevels,
        deckIds: nextDeck,
        onlineDeckIds: nextOnlineDeck,
        subDeckIds: nextSubDeck,
      };
    });
  };

  const handleExchangeStorageUnit = (index: number) => {
    setSave((prev) => {
      if (!prev.storageUnitIds[index]) return prev;
      return {
        ...prev,
        storageUnitIds: prev.storageUnitIds.filter((_, i) => i !== index),
        xp: prev.xp + 200,
      };
    });
  };

  const handleStartExpedition = (areaId: string) => {
    const area = GAMATOTO_AREAS.find((a) => a.id === areaId) ?? GAMATOTO_AREAS[0];
    const now = Date.now();
    setSave((prev) => ({
      ...prev,
      gamatoto: {
        ...prev.gamatoto,
        isExpeditionActive: true,
        startTimeMs: now,
        endTimeMs: now + area.durationSec * 1000,
        areaId: area.id,
        areaName: area.name,
        lastReward: null,
      },
    }));
  };

  const handleClaimExpedition = () => {
    setSave((prev) => {
      const area =
        GAMATOTO_AREAS.find(
          (a) => a.id === prev.gamatoto.areaId || a.name === prev.gamatoto.areaName
        ) ?? GAMATOTO_AREAS[0];

      const currentHelpers = prev.gamatoto.helpers ?? [];
      const currentCapLv = prev.gamatoto.captainLevel ?? 1;
      const currentCapXp = prev.gamatoto.captainXp ?? 0;

      const xpBonusPct =
        currentHelpers
          .filter((h) => h.bonusType === 'XP')
          .reduce((sum, h) => sum + h.bonusPct, 0) +
        (currentCapLv - 1) * 10;
      const cfBonusPct =
        currentHelpers
          .filter((h) => h.bonusType === 'CATFOOD')
          .reduce((sum, h) => sum + h.bonusPct, 0) +
        (currentCapLv - 1) * 5;
      const itemBonusPct = currentHelpers
        .filter((h) => h.bonusType === 'ITEM')
        .reduce((sum, h) => sum + h.bonusPct, 0);

      const rollFactor = 0.92 + Math.random() * 0.28;
      const xpEarned = Math.round(area.baseXp * (1 + xpBonusPct / 100) * rollFactor);
      const catFoodEarned = Math.max(
        1,
        Math.round(area.baseCatFood * (1 + cfBonusPct / 100) * (0.9 + Math.random() * 0.25))
      );

      // Item drop roll
      const droppedItems: { id: ShopItem['id']; name: string }[] = [];
      const nextItems = { ...prev.items };
      const itemChance = Math.min(
        0.85,
        0.3 + itemBonusPct / 100 + (area.durationSec >= 60 ? 0.14 : 0)
      );
      if (area.possibleItems.length > 0 && Math.random() < itemChance) {
        const pickedId =
          area.possibleItems[Math.floor(Math.random() * area.possibleItems.length)];
        const itemDef = SHOP_ITEMS.find((it) => it.id === pickedId);
        if (itemDef) {
          nextItems[pickedId] = (nextItems[pickedId] ?? 0) + 1;
          droppedItems.push({ id: pickedId, name: itemDef.name });
        }
      }

      // Ticket rolls
      const normalTicketsEarned =
        Math.random() < area.ticketChance + itemBonusPct / 200 ? 1 : 0;
      const rareTicketsEarned =
        Math.random() < area.rareTicketChance + itemBonusPct / 400 ? 1 : 0;

      // Helper scout roll
      let nextHelpers = [...currentHelpers];
      let foundHelper: (typeof GAMATOTO_HELPER_POOL)[number] | null = null;
      let dismissedHelperXp = 0;

      if (Math.random() < area.helperChance) {
        const rarityRoll = Math.random() + Math.min(0.35, (currentCapLv - 1) * 0.06);
        const targetRarity =
          rarityRoll > 1.12
            ? '伝説'
            : rarityRoll > 0.85
            ? '達人'
            : rarityRoll > 0.52
            ? '熟練'
            : '見習い';
        const pool = GAMATOTO_HELPER_POOL.filter((h) => h.rarity === targetRarity);
        const picked = pool[Math.floor(Math.random() * pool.length)] ?? GAMATOTO_HELPER_POOL[0];
        foundHelper = {
          ...picked,
          id: `${picked.id}_${Date.now().toString(36)}`,
        };

        if (nextHelpers.length < 6) {
          nextHelpers.push(foundHelper);
        } else {
          // Replace weakest helper if newly found one is stronger; otherwise convert to XP
          let minIdx = 0;
          nextHelpers.forEach((h, i) => {
            if (h.bonusPct < nextHelpers[minIdx].bonusPct) minIdx = i;
          });
          if (foundHelper.bonusPct > nextHelpers[minIdx].bonusPct) {
            nextHelpers[minIdx] = foundHelper;
            dismissedHelperXp = 120;
          } else {
            dismissedHelperXp = 120;
            foundHelper = null;
          }
        }
      }

      // Captain Level Up
      const captainXpEarned = 35 + Math.round(area.durationSec * 1.1);
      let nextCapLv = currentCapLv;
      let nextCapXp = currentCapXp + captainXpEarned;
      let leveledUp = false;
      while (nextCapXp >= getCaptainNextXp(nextCapLv)) {
        nextCapXp -= getCaptainNextXp(nextCapLv);
        nextCapLv += 1;
        leveledUp = true;
      }

      const storyLog =
        GAMATOTO_STORIES[Math.floor(Math.random() * GAMATOTO_STORIES.length)];

      return {
        ...prev,
        xp: prev.xp + xpEarned + dismissedHelperXp,
        catFood: prev.catFood + catFoodEarned,
        normalTickets: prev.normalTickets + normalTicketsEarned,
        rareTickets: prev.rareTickets + rareTicketsEarned,
        items: nextItems,
        gamatoto: {
          ...prev.gamatoto,
          isExpeditionActive: false,
          startTimeMs: null,
          endTimeMs: null,
          expeditionsCompleted: prev.gamatoto.expeditionsCompleted + 1,
          captainLevel: nextCapLv,
          captainXp: nextCapXp,
          helpers: nextHelpers,
          lastReward: {
            areaName: area.name,
            xpEarned,
            catFoodEarned,
            captainXpEarned,
            leveledUp,
            newCaptainLevel: nextCapLv,
            droppedItems,
            normalTicketsEarned,
            rareTicketsEarned,
            newHelper: foundHelper,
            dismissedHelperXp,
            storyLog,
          },
        },
      };
    });
  };

  const handleRetireGamatotoHelper = (index: number) => {
    setSave((prev) => {
      const helpers = prev.gamatoto.helpers ?? [];
      if (!helpers[index]) return prev;
      return {
        ...prev,
        xp: prev.xp + 120,
        gamatoto: {
          ...prev.gamatoto,
          helpers: helpers.filter((_, i) => i !== index),
        },
      };
    });
  };

  const handleClearGamatotoReward = () => {
    setSave((prev) => ({
      ...prev,
      gamatoto: {
        ...prev.gamatoto,
        lastReward: null,
      },
    }));
  };

  const applyMissionReward = (prev: GameSaveState, mission: MissionItem): GameSaveState => {
    const nextItems = { ...prev.items };
    if (mission.rewardType === 'ITEM' && mission.rewardItemId) {
      nextItems[mission.rewardItemId] = (nextItems[mission.rewardItemId] ?? 0) + mission.rewardAmount;
    }
    return {
      ...prev,
      claimedMissionIds: [...prev.claimedMissionIds, mission.id],
      xp: mission.rewardType === 'XP' ? prev.xp + mission.rewardAmount : prev.xp,
      catFood:
        mission.rewardType === 'CATFOOD' ? prev.catFood + mission.rewardAmount : prev.catFood,
      normalTickets:
        mission.rewardType === 'NORMAL_TICKET'
          ? prev.normalTickets + mission.rewardAmount
          : prev.normalTickets,
      rareTickets:
        mission.rewardType === 'TICKET'
          ? prev.rareTickets + mission.rewardAmount
          : prev.rareTickets,
      items: nextItems,
    };
  };

  const handleClaimMission = (missionId: string) => {
    const mission = MISSIONS.find((m) => m.id === missionId);
    if (!mission) return;
    setSave((prev) => {
      if (prev.claimedMissionIds.includes(missionId)) return prev;
      if (getMissionProgress(mission, prev) < mission.targetCount) return prev;
      return applyMissionReward(prev, mission);
    });
  };

  const handleClaimAllMissions = () => {
    setSave((prev) => {
      let next = prev;
      MISSIONS.forEach((m) => {
        if (
          !next.claimedMissionIds.includes(m.id) &&
          getMissionProgress(m, next) >= m.targetCount
        ) {
          next = applyMissionReward(next, m);
        }
      });
      return next;
    });
  };

  const handleBuyItem = (item: ShopItem) => {
    setSave((prev) => {
      if (prev.catFood < item.priceCatFood) return prev;
      return {
        ...prev,
        catFood: prev.catFood - item.priceCatFood,
        items: {
          ...prev.items,
          [item.id]: prev.items[item.id] + 1,
        },
      };
    });
  };

  const handleToggleBoost = (key: ShopItem['id']) => {
    setSave((prev) => {
      if (!prev.activeBoosts[key] && prev.items[key] <= 0) return prev;
      return {
        ...prev,
        activeBoosts: {
          ...prev.activeBoosts,
          [key]: !prev.activeBoosts[key],
        },
      };
    });
  };

  const handleActivatePremium = () => {
    setSave((prev) => {
      if (prev.isPremiumPass) return prev;
      return {
        ...prev,
        isPremiumPass: true,
        catFood: prev.catFood + 100,
        rareTickets: prev.rareTickets + 1,
      };
    });
  };

  const renderScreen = () => {
    switch (screen) {
      case 'TITLE':
        return <TitleScreen onStart={() => setScreen('HOME')} />;
      case 'BATTLE_MODE':
        return (
          <BattleModeSelectView
            save={save}
            mode={battleMode}
            onSelectMode={setBattleMode}
            onProceedOffline={() => {
              setBattleMode('OFFLINE');
              setScreen('OFFLINE_CHAPTER_SELECT');
            }}
            onProceedOnline={() => {
              setBattleMode('ONLINE');
              setScreen('ONLINE_LOBBY');
            }}
            onBack={() => setScreen('HOME')}
          />
        );
      case 'OFFLINE_CHAPTER_SELECT':
        return (
          <OfflineChapterSelectView
            save={save}
            mode={battleMode}
            onChangeMode={(nextMode) => {
              setBattleMode(nextMode);
              if (nextMode === 'ONLINE') {
                setScreen('ONLINE_LOBBY');
              }
            }}
            onSelectChapter={(chapter) => {
              setSelectedChapter(chapter);
              setScreen('STAGE_SELECT');
            }}
            onBack={() => setScreen('BATTLE_MODE')}
          />
        );
      case 'STAGE_SELECT':
        return (
          <StageSelectView
            save={save}
            mode={battleMode}
            chapter={selectedChapter}
            onChangeMode={(nextMode) => {
              setBattleMode(nextMode);
              if (nextMode === 'ONLINE') {
                setScreen('ONLINE_LOBBY');
              }
            }}
            initialStageId={selectedStageId}
            onStartBattle={handleStartBattle}
            onToggleBoost={handleToggleBoost}
            onOpenDeck={() => setScreen('DECK')}
            onOpenGacha={() => setScreen('GACHA')}
            onOpenPowerUp={() => setScreen('POWER_UP')}
            onBack={() => setScreen('OFFLINE_CHAPTER_SELECT')}
          />
        );
      case 'ONLINE_LOBBY':
        return (
          <OnlineLobbyScreen
            save={save}
            userRank={userRank}
            mode={battleMode}
            onChangeMode={(nextMode) => {
              setBattleMode(nextMode);
              if (nextMode === 'OFFLINE') {
                setScreen('OFFLINE_CHAPTER_SELECT');
              }
            }}
            onEnterBattle={(room, role) => {
              setActiveOnlineMatch({ room, role });
              setScreen('ONLINE_BATTLE');
            }}
            onBack={() => setScreen('BATTLE_MODE')}
          />
        );
      case 'ONLINE_BATTLE':
        return activeOnlineMatch ? (
          <OnlineBattleScreen
            room={activeOnlineMatch.room}
            myRole={activeOnlineMatch.role}
            save={save}
            onFinish={(res) => {
              setSave((prev) => ({
                ...prev,
                xp: prev.xp + res.xpEarned,
                catFood: prev.catFood + res.catFoodEarned,
                stats: {
                  ...prev.stats,
                  battlesCleared: prev.stats.battlesCleared + (res.won ? 1 : 0),
                  onlineWins: (prev.stats.onlineWins ?? 0) + (res.won ? 1 : 0),
                },
              }));
              setActiveOnlineMatch(null);
              setScreen('HOME');
            }}
          />
        ) : (
          <HomeScreen save={save} userRank={userRank} onNavigate={handleNavigate} />
        );
      case 'BATTLE':
        return (
          <BattleScreen
            stage={activeBattleStage}
            save={save}
            onFinish={handleFinishBattle}
            onExit={(defeatedCounts) => {
              if (Object.keys(defeatedCounts).length > 0) {
                setSave((prev) => ({
                  ...prev,
                  defeatedEnemyCounts: mergeDefeatedCounts(
                    prev.defeatedEnemyCounts,
                    defeatedCounts
                  ),
                }));
              }
              setScreen('HOME');
            }}
          />
        );
      case 'POWER_UP':
        return (
          <PowerUpView
            save={save}
            onUpgradeCat={handleUpgradeCat}
            onUpgradeBase={handleUpgradeBase}
            onBack={() => setScreen('HOME')}
          />
        );
      case 'DECK':
        return (
          <DeckView
            save={save}
            onToggleDeckCat={handleToggleDeckCat}
            onCopyNormalToOnline={handleCopyNormalDeckToOnline}
            onBack={() => setScreen('HOME')}
          />
        );
      case 'GACHA':
        return (
          <GachaView
            save={save}
            onPullGacha={handlePullGacha}
            onBack={() => setScreen('HOME')}
          />
        );
      case 'STORAGE':
        return (
          <StorageView
            save={save}
            onUseStorageUnit={handleUseStorageUnit}
            onExchangeStorageUnit={handleExchangeStorageUnit}
            onBack={() => setScreen('HOME')}
          />
        );
      case 'GAMATOTO':
        return (
          <GamatotoView
            save={save}
            onStartExpedition={handleStartExpedition}
            onClaimExpedition={handleClaimExpedition}
            onRetireHelper={handleRetireGamatotoHelper}
            onClearLastReward={handleClearGamatotoReward}
            onBack={() => setScreen('HOME')}
          />
        );
      case 'MISSIONS':
        return (
          <MissionsView
            save={save}
            onClaimMission={handleClaimMission}
            onClaimAllMissions={handleClaimAllMissions}
            onBack={() => setScreen('HOME')}
          />
        );
      case 'SHOP':
        return (
          <ShopView
            save={save}
            onBuyItem={handleBuyItem}
            onBack={() => setScreen('HOME')}
          />
        );
      case 'PREMIUM':
        return (
          <PremiumView
            save={save}
            onActivatePremium={handleActivatePremium}
            onBack={() => setScreen('HOME')}
          />
        );
      case 'MENU':
        return (
          <MenuView
            save={save}
            onOpenEnemyGuide={() => setScreen('ENEMY_GUIDE')}
            onToggleSound={() =>
              setSave((prev) => ({ ...prev, soundEnabled: !prev.soundEnabled }))
            }
            onResetSave={() => {
              setSave(INITIAL_SAVE_STATE);
              setScreen('HOME');
            }}
            onBack={() => setScreen('HOME')}
          />
        );
      case 'ENEMY_GUIDE':
        return <EnemyGuideView save={save} onBack={() => setScreen('MENU')} />;
      case 'HOME':
      default:
        return (
          <HomeScreen
            save={save}
            userRank={userRank}
            onNavigate={handleNavigate}
          />
        );
    }
  };

  return (
    <div className="relative w-full h-[100dvh] overflow-hidden bg-[#EFF3F6]">
      {renderScreen()}

      {/* Mobile Portrait Orientation Guard (横画面専用) */}
      {isPortraitMobile && !ignoreOrientationGuard && (
        <div className="fixed inset-0 z-50 bg-[#EFF3F6]/98 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center">
          <div className="w-16 h-16 rounded-2xl bg-[#FCE09B] border-2 border-[#3E4856] flex items-center justify-center mb-4 animate-rotate-hint">
            <Smartphone className="w-8 h-8 text-[#0F172A]" />
          </div>
          <h2 className="text-xl font-extrabold text-[#0F172A] mb-1">
            渋にゃん戦争
          </h2>
          <p className="text-sm font-bold text-[#334155] mb-2">
            このゲームはスマホ横画面専用です
          </p>
          <p className="text-xs text-[#64748B] max-w-xs mb-6">
            端末を横向き（ランドスケープ）に回転させてプレイしてください。
          </p>
          <button
            type="button"
            onClick={() => setIgnoreOrientationGuard(true)}
            className="text-xs font-semibold text-[#475569] underline cursor-pointer"
          >
            このまま画面を確認する
          </button>
        </div>
      )}
    </div>
  );
}
