import { useEffect, useMemo, useState } from 'react';
import { Smartphone } from 'lucide-react';
import { BattleScreen } from './components/BattleScreen';
import {
  BattleModeSelectView,
  DeckView,
  GachaView,
  GamatotoView,
  MenuView,
  MissionsView,
  PowerUpView,
  PremiumView,
  ShopView,
  StageSelectView,
  StorageView,
  TicketsView,
} from './components/GameScreens';
import { HomeScreen } from './components/HomeScreen';
import { OnlineBattleScreen } from './components/OnlineBattleScreen';
import { OnlineLobbyScreen } from './components/OnlineLobbyScreen';
import { TitleScreen } from './components/TitleScreen';
import {
  CAT_UNITS,
  GAMATOTO_AREAS,
  GAMATOTO_HELPER_POOL,
  GAMATOTO_STORIES,
  getCaptainNextXp,
  INITIAL_SAVE_STATE,
  MISSIONS,
  SHOP_ITEMS,
  STAGES,
} from './data/gameData';
import {
  BattleMode,
  GameSaveState,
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
        return {
          ...INITIAL_SAVE_STATE,
          ...parsed,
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

  const userRank = useMemo(() => {
    const catLvSum = Object.values(save.catLevels).reduce((acc, v) => acc + v, 0);
    return save.userRankBase + catLvSum + (save.cannonLevel - 1) + (save.walletLevel - 1);
  }, [save.userRankBase, save.catLevels, save.cannonLevel, save.walletLevel]);

  const handleNavigate = (nextScreen: ScreenView, stageId?: string) => {
    if (stageId) {
      setSelectedStageId(stageId);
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

  const handleFinishBattle = (result: {
    won: boolean;
    xpEarned: number;
    catFoodEarned: number;
    enemiesDefeated: number;
  }) => {
    setSave((prev) => {
      const cleared =
        result.won && !prev.clearedStageIds.includes(activeBattleStage.id)
          ? [...prev.clearedStageIds, activeBattleStage.id]
          : prev.clearedStageIds;
      const items = { ...prev.items };
      if (prev.activeBoosts.speedUp && items.speedUp > 0) items.speedUp -= 1;
      if (prev.activeBoosts.richCat && items.richCat > 0) items.richCat -= 1;

      return {
        ...prev,
        xp: prev.xp + result.xpEarned,
        catFood: prev.catFood + result.catFoodEarned,
        clearedStageIds: cleared,
        items,
        activeBoosts: { speedUp: false, richCat: false },
        stats: {
          ...prev.stats,
          battlesCleared: prev.stats.battlesCleared + (result.won ? 1 : 0),
          enemiesDefeated: prev.stats.enemiesDefeated + result.enemiesDefeated,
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

  const handleToggleDeckCat = (catId: string) => {
    setSave((prev) => {
      const exists = prev.deckIds.includes(catId);
      if (exists) {
        if (prev.deckIds.length <= 1) return prev; // Keep at least 1 cat in deck
        return { ...prev, deckIds: prev.deckIds.filter((id) => id !== catId) };
      }
      if (prev.deckIds.length >= 5) return prev;
      return { ...prev, deckIds: [...prev.deckIds, catId] };
    });
  };

  const handlePullGacha = (mode: 'CATFOOD' | 'RARE_TICKET' | 'NORMAL_TICKET'): string | null => {
    if (mode === 'CATFOOD' && save.catFood < 150) return null;
    if (mode === 'RARE_TICKET' && save.rareTickets < 1) return null;
    if (mode === 'NORMAL_TICKET' && save.normalTickets < 1) return null;

    const pool =
      mode === 'NORMAL_TICKET'
        ? CAT_UNITS.filter((c) => c.rarity === '基本' || c.rarity === 'EX')
        : CAT_UNITS.filter((c) => c.rarity !== '基本');
    const chosen = pool[Math.floor(Math.random() * pool.length)] ?? CAT_UNITS[0];

    setSave((prev) => ({
      ...prev,
      catFood: mode === 'CATFOOD' ? prev.catFood - 150 : prev.catFood,
      rareTickets: mode === 'RARE_TICKET' ? prev.rareTickets - 1 : prev.rareTickets,
      normalTickets: mode === 'NORMAL_TICKET' ? prev.normalTickets - 1 : prev.normalTickets,
      storageUnitIds: [...prev.storageUnitIds, chosen.id],
      stats: {
        ...prev.stats,
        gachaPulled: prev.stats.gachaPulled + 1,
      },
    }));

    return chosen.id;
  };

  const handleUseStorageUnit = (index: number) => {
    setSave((prev) => {
      const unitId = prev.storageUnitIds[index];
      if (!unitId) return prev;
      const nextStorage = prev.storageUnitIds.filter((_, i) => i !== index);
      const isNew = !prev.unlockedCatIds.includes(unitId);
      const nextUnlocked = isNew ? [...prev.unlockedCatIds, unitId] : prev.unlockedCatIds;
      const nextLevels = {
        ...prev.catLevels,
        [unitId]: (prev.catLevels[unitId] ?? 0) + 1,
      };
      const nextDeck =
        isNew && prev.deckIds.length < 5 ? [...prev.deckIds, unitId] : prev.deckIds;
      return {
        ...prev,
        storageUnitIds: nextStorage,
        unlockedCatIds: nextUnlocked,
        catLevels: nextLevels,
        deckIds: nextDeck,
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

  const handleClaimMission = (missionId: string) => {
    const mission = MISSIONS.find((m) => m.id === missionId);
    if (!mission) return;
    setSave((prev) => {
      if (prev.claimedMissionIds.includes(missionId)) return prev;
      return {
        ...prev,
        claimedMissionIds: [...prev.claimedMissionIds, missionId],
        xp: mission.rewardType === 'XP' ? prev.xp + mission.rewardAmount : prev.xp,
        catFood:
          mission.rewardType === 'CATFOOD' ? prev.catFood + mission.rewardAmount : prev.catFood,
        rareTickets:
          mission.rewardType === 'TICKET'
            ? prev.rareTickets + mission.rewardAmount
            : prev.rareTickets,
      };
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

  const handleToggleBoost = (key: 'speedUp' | 'richCat') => {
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
              setScreen('STAGE_SELECT');
            }}
            onProceedOnline={() => {
              setBattleMode('ONLINE');
              setScreen('ONLINE_LOBBY');
            }}
            onBack={() => setScreen('HOME')}
          />
        );
      case 'STAGE_SELECT':
        return (
          <StageSelectView
            save={save}
            mode={battleMode}
            onChangeMode={(nextMode) => {
              setBattleMode(nextMode);
              if (nextMode === 'ONLINE') {
                setScreen('ONLINE_LOBBY');
              }
            }}
            initialStageId={selectedStageId}
            onStartBattle={handleStartBattle}
            onToggleBoost={handleToggleBoost}
            onBack={() => setScreen('BATTLE_MODE')}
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
                setScreen('STAGE_SELECT');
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
            onExit={() => setScreen('HOME')}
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
      case 'TICKETS':
        return (
          <TicketsView
            save={save}
            onGoGacha={() => setScreen('GACHA')}
            onBack={() => setScreen('HOME')}
          />
        );
      case 'MENU':
        return (
          <MenuView
            save={save}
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
