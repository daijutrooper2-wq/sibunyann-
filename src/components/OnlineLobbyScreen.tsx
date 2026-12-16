import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  Copy,
  Globe,
  LogOut,
  PlusCircle,
  Radio,
  Scale,
  ShieldCheck,
  Sparkles,
  Undo2,
  UserPlus,
  WifiOff,
  Zap,
} from 'lucide-react';
import {
  get,
  onDisconnect,
  onValue,
  ref,
  remove,
  runTransaction,
  set,
  update,
} from 'firebase/database';
import { getOnlineDeckIds } from '../data/gameData';
import { db } from '../firebase';
import {
  BattleMode,
  GameSaveState,
  OnlineRoomData,
  OnlineRule,
  RoomPlayer,
} from '../types/game';
import { sound } from '../utils/sound';
import { CatSprite } from './CatSprite';
import { LandscapeStage } from './LandscapeStage';

interface OnlineLobbyScreenProps {
  save: GameSaveState;
  userRank: number;
  mode: BattleMode;
  onChangeMode: (mode: BattleMode) => void;
  onEnterBattle: (room: OnlineRoomData, role: 'host' | 'guest') => void;
  onBack: () => void;
}

const PLAYER_ID_KEY = 'shibunyan_online_pid_v1';
const PLAYER_NAME_KEY = 'shibunyan_online_name_v1';

function createFreshPlayerId(): string {
  const id = `p_${Math.random().toString(36).slice(2, 10)}`;
  try {
    sessionStorage.setItem(PLAYER_ID_KEY, id);
  } catch {
    // ignore
  }
  return id;
}

function getOrCreatePlayerId(): string {
  try {
    const existing = sessionStorage.getItem(PLAYER_ID_KEY);
    if (existing) return existing;
    return createFreshPlayerId();
  } catch {
    return `p_${Math.random().toString(36).slice(2, 10)}`;
  }
}

export const OnlineLobbyScreen: React.FC<OnlineLobbyScreenProps> = ({
  save,
  userRank,
  mode,
  onChangeMode,
  onEnterBattle,
  onBack,
}) => {
  const [playerId, setPlayerId] = useState<string>(() => getOrCreatePlayerId());
  const playerIdRef = useRef(playerId);
  playerIdRef.current = playerId;
  const tabInstanceIdRef = useRef(`tab_${Math.random().toString(36).slice(2, 10)}`);
  const battleEnteredRef = useRef(false);

  const [playerName, setPlayerName] = useState<string>(() => {
    try {
      return localStorage.getItem(PLAYER_NAME_KEY) || '渋にゃん司令官';
    } catch {
      return '渋にゃん司令官';
    }
  });

  const [selectedRule, setSelectedRule] = useState<OnlineRule>('FAIR');
  const [isPrivateRoom, setIsPrivateRoom] = useState(false);
  const [joinCode, setJoinCode] = useState('');
  const [activeRoomId, setActiveRoomId] = useState<string | null>(null);
  const [myRole, setMyRole] = useState<'host' | 'guest' | null>(null);
  const [roomData, setRoomData] = useState<OnlineRoomData | null>(null);
  const [busy, setBusy] = useState(false);
  const [quickStatus, setQuickStatus] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  // Deduplicate playerId even if a browser tab is cloned via "Duplicate Tab"
  useEffect(() => {
    if (typeof BroadcastChannel === 'undefined') return;
    let channel: BroadcastChannel | null = null;
    try {
      channel = new BroadcastChannel('shibunyan_online_pid_sync_v1');
      const myInst = tabInstanceIdRef.current;

      channel.onmessage = (event: MessageEvent) => {
        const msg = event.data as
          | { type: 'HELLO' | 'IN_USE'; pid: string; instanceId: string; targetId?: string }
          | undefined;
        if (!msg) return;

        if (msg.type === 'HELLO' && msg.instanceId !== myInst && msg.pid === playerIdRef.current) {
          channel?.postMessage({
            type: 'IN_USE',
            pid: playerIdRef.current,
            instanceId: myInst,
            targetId: msg.instanceId,
          });
        } else if (
          msg.type === 'IN_USE' &&
          msg.targetId === myInst &&
          msg.pid === playerIdRef.current
        ) {
          const fresh = createFreshPlayerId();
          playerIdRef.current = fresh;
          setPlayerId(fresh);
        }
      };

      channel.postMessage({
        type: 'HELLO',
        pid: playerIdRef.current,
        instanceId: myInst,
      });
    } catch {
      // ignore if BroadcastChannel is restricted
    }

    return () => {
      try {
        channel?.close();
      } catch {
        // ignore
      }
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(PLAYER_NAME_KEY, playerName);
    } catch {
      // ignore
    }
  }, [playerName]);

  const onlineDeckIds = getOnlineDeckIds(save);

  const buildPlayerPayload = (): RoomPlayer => ({
    id: playerIdRef.current,
    name: playerName.trim() || '渋にゃん司令官',
    userRank,
    deckIds: onlineDeckIds,
    catLevels: save.catLevels,
    cannonLevel: save.cannonLevel,
    walletLevel: save.walletLevel,
    ready: false,
    connected: true,
  });

  // Real-time room subscription + onDisconnect management
  useEffect(() => {
    if (!activeRoomId || !myRole) return;
    battleEnteredRef.current = false;

    const roomRef = ref(db, `rooms/${activeRoomId}`);
    const myConnectedRef = ref(db, `rooms/${activeRoomId}/${myRole}/connected`);

    // Register disconnect handlers
    const disconnectConn = onDisconnect(myConnectedRef);
    disconnectConn.set(false).catch(() => {});

    const guestRef = ref(db, `rooms/${activeRoomId}/guest`);
    const disconnectRoom = myRole === 'host' ? onDisconnect(roomRef) : null;
    const disconnectGuest = myRole === 'guest' ? onDisconnect(guestRef) : null;

    if (disconnectRoom) {
      disconnectRoom.remove().catch(() => {});
    }
    if (disconnectGuest) {
      disconnectGuest.remove().catch(() => {});
    }

    const unsubscribe = onValue(
      roomRef,
      (snapshot) => {
        if (!snapshot.exists()) {
          setErrorMsg('ルームが解散されました。');
          setRoomData(null);
          setActiveRoomId(null);
          setMyRole(null);
          return;
        }
        const data = snapshot.val() as OnlineRoomData;
        setRoomData(data);

        if (data.status === 'CLOSED' || !data.host?.connected) {
          setErrorMsg('ホストが退出または切断しました。');
          setRoomData(null);
          setActiveRoomId(null);
          setMyRole(null);
          return;
        }

        // If host had ready=true and guest disconnected/left, reset host ready
        if (myRole === 'host' && data.status === 'WAITING' && data.host?.ready && !data.guest?.connected) {
          update(roomRef, { 'host/ready': false, updatedAt: Date.now() }).catch(() => {});
        }

        // If both players are present, connected, and ready -> Host transitions room to BATTLE
        if (
          myRole === 'host' &&
          data.status === 'WAITING' &&
          data.host?.connected &&
          data.guest?.connected &&
          data.host?.ready &&
          data.guest?.ready
        ) {
          update(roomRef, {
            status: 'BATTLE',
            updatedAt: Date.now(),
          }).catch(() => {});
        }

        // Launch battle view once status flips to BATTLE
        if (data.status === 'BATTLE' && data.guest && !battleEnteredRef.current) {
          battleEnteredRef.current = true;
          // Cancel waiting-room disconnect cleanup before battle takes over
          disconnectRoom?.cancel().catch(() => {});
          disconnectGuest?.cancel().catch(() => {});
          onEnterBattle(data, myRole);
        }
      },
      (err) => {
        setErrorMsg(`通信エラー: ${err.message}`);
      }
    );

    return () => {
      unsubscribe();
      disconnectConn.cancel().catch(() => {});
      disconnectRoom?.cancel().catch(() => {});
      disconnectGuest?.cancel().catch(() => {});
    };
  }, [activeRoomId, myRole, onEnterBattle]);

  const createRoomWithCode = async (isPublic: boolean): Promise<OnlineRoomData | null> => {
    const roomsSnap = await get(ref(db, 'rooms'));
    const existingMap: Record<string, OnlineRoomData> = roomsSnap.exists()
      ? (roomsSnap.val() as Record<string, OnlineRoomData>)
      : {};

    let chosenCode = '';
    for (let attempt = 0; attempt < 30; attempt++) {
      const candidate = String(Math.floor(1000 + Math.random() * 9000));
      if (!(candidate in existingMap)) {
        chosenCode = candidate;
        break;
      }
    }

    if (!chosenCode) {
      for (let codeNum = 1000; codeNum <= 9999; codeNum++) {
        const candidate = String(codeNum);
        if (!(candidate in existingMap)) {
          chosenCode = candidate;
          break;
        }
      }
    }

    if (!chosenCode) {
      const now = Date.now();
      for (const [key, r] of Object.entries(existingMap)) {
        const age = now - (r?.updatedAt || r?.createdAt || 0);
        if (!r || r.status === 'CLOSED' || r.status === 'FINISHED' || age > 60 * 60 * 1000) {
          chosenCode = key;
          break;
        }
      }
    }

    if (!chosenCode) {
      return null;
    }

    const initialRoom: OnlineRoomData = {
      roomId: chosenCode,
      rule: selectedRule,
      fairMode: selectedRule === 'FAIR',
      isPublic,
      status: 'WAITING',
      createdAt: Date.now(),
      updatedAt: Date.now(),
      host: buildPlayerPayload(),
      guest: null,
      winner: null,
    };

    await set(ref(db, `rooms/${chosenCode}`), initialRoom);
    return initialRoom;
  };

  const handleCreateRoom = async () => {
    if (busy) return;
    sound.playClick();
    setBusy(true);
    setErrorMsg(null);
    setQuickStatus(null);

    try {
      const created = await createRoomWithCode(!isPrivateRoom);
      if (!created) {
        setErrorMsg('空きルームコードの生成に失敗しました。もう一度お試しください。');
        return;
      }

      setMyRole('host');
      setActiveRoomId(created.roomId);
      setRoomData(created);
      sound.playUpgrade();
    } catch (err) {
      setErrorMsg(
        `ルーム作成に失敗しました（Realtime Database接続またはルールを確認してください）: ${
          err instanceof Error ? err.message : ''
        }`
      );
    } finally {
      setBusy(false);
    }
  };

  const handleQuickMatch = async () => {
    if (busy) return;
    sound.playClick();
    setBusy(true);
    setErrorMsg(null);
    setQuickStatus('空いている対戦ルームを検索中...');

    try {
      const roomsSnap = await get(ref(db, 'rooms'));
      const now = Date.now();
      const candidates: OnlineRoomData[] = [];

      if (roomsSnap.exists()) {
        const allRooms = roomsSnap.val() as Record<string, OnlineRoomData>;
        Object.values(allRooms).forEach((r) => {
          if (!r || !r.roomId) return;
          if (r.status !== 'WAITING') return;
          if (!r.host?.connected) return;
          if (r.host.id === playerId) return;
          if (r.guest && r.guest.connected) return;
          if (r.isPublic === false) return;
          const ageMs = now - (r.updatedAt || r.createdAt || 0);
          if (ageMs > 30 * 60 * 1000) return;
          candidates.push(r);
        });
      }

      // Prefer same rule first, then newest rooms
      candidates.sort((a, b) => {
        const aSame = a.rule === selectedRule ? 1 : 0;
        const bSame = b.rule === selectedRule ? 1 : 0;
        if (aSame !== bSame) return bSame - aSame;
        return (b.createdAt || 0) - (a.createdAt || 0);
      });

      for (const cand of candidates) {
        const roomRef = ref(db, `rooms/${cand.roomId}`);
        const guestRef = ref(db, `rooms/${cand.roomId}/guest`);
        const txResult = await runTransaction(guestRef, (currentGuest: RoomPlayer | null) => {
          if (currentGuest && currentGuest.id !== playerId && currentGuest.connected) {
            return undefined;
          }
          return buildPlayerPayload();
        });

        if (txResult.committed) {
          const updatedSnap = await get(roomRef);
          if (updatedSnap.exists()) {
            const latestRoom = updatedSnap.val() as OnlineRoomData;
            if (latestRoom.status === 'WAITING' && latestRoom.host?.connected) {
              await update(roomRef, { updatedAt: Date.now() }).catch(() => {});
              setMyRole('guest');
              setActiveRoomId(cand.roomId);
              setRoomData(latestRoom);
              setQuickStatus(null);
              sound.playUpgrade();
              return;
            }
          }
          // Room became unavailable while claiming guest slot -> clean up and try next
          await remove(guestRef).catch(() => {});
        }
      }

      // No open rooms found -> create a public quick-match room automatically and wait
      setQuickStatus('新規公開ルームを作成して対戦相手を待機中...');
      const created = await createRoomWithCode(true);
      if (!created) {
        setErrorMsg('クイック参加用ルームの作成に失敗しました。もう一度お試しください。');
        setQuickStatus(null);
        return;
      }

      setMyRole('host');
      setActiveRoomId(created.roomId);
      setRoomData(created);
      setQuickStatus(null);
      sound.playUpgrade();
    } catch (err) {
      setQuickStatus(null);
      setErrorMsg(
        `クイック参加に失敗しました: ${err instanceof Error ? err.message : ''}`
      );
    } finally {
      setBusy(false);
    }
  };

  const handleJoinRoom = async () => {
    if (busy) return;
    const code = joinCode.trim();
    if (!/^\d{4}$/.test(code)) {
      setErrorMsg('4桁の数字コードを入力してください。');
      return;
    }

    sound.playClick();
    setBusy(true);
    setErrorMsg(null);

    try {
      const roomRef = ref(db, `rooms/${code}`);
      const initialSnap = await get(roomRef);

      if (!initialSnap.exists()) {
        setErrorMsg(`ルーム「${code}」が見つかりません。`);
        return;
      }

      const existing = initialSnap.val() as OnlineRoomData;

      if (existing.status === 'CLOSED' || existing.status === 'FINISHED') {
        setErrorMsg('このルームはすでに終了しています。');
        return;
      }

      // Case 1: Rejoin as Host if playerId matches host.id
      if (existing.host?.id === playerId) {
        const refreshedHost: RoomPlayer = {
          ...buildPlayerPayload(),
          ready: existing.host.ready ?? false,
          connected: true,
        };
        await update(roomRef, {
          updatedAt: Date.now(),
          host: refreshedHost,
        });
        const updatedRoom: OnlineRoomData = { ...existing, host: refreshedHost };
        if (existing.status === 'BATTLE' && existing.guest) {
          onEnterBattle(updatedRoom, 'host');
        } else {
          setMyRole('host');
          setActiveRoomId(code);
          setRoomData(updatedRoom);
          sound.playUpgrade();
        }
        return;
      }

      // Case 2: Rejoin as Guest if playerId matches guest.id
      if (existing.guest?.id === playerId) {
        if (!existing.host?.connected) {
          setErrorMsg('このルームのホストが切断されています。');
          return;
        }
        const refreshedGuest: RoomPlayer = {
          ...buildPlayerPayload(),
          ready: existing.guest.ready ?? false,
          connected: true,
        };
        await update(roomRef, {
          updatedAt: Date.now(),
          guest: refreshedGuest,
        });
        const updatedRoom: OnlineRoomData = { ...existing, guest: refreshedGuest };
        if (existing.status === 'BATTLE') {
          onEnterBattle(updatedRoom, 'guest');
        } else {
          setMyRole('guest');
          setActiveRoomId(code);
          setRoomData(updatedRoom);
          sound.playUpgrade();
        }
        return;
      }

      // Case 3: New Guest joining an open room
      if (existing.status !== 'WAITING') {
        setErrorMsg('このルームはすでに対戦中です。');
        return;
      }
      if (!existing.host?.connected) {
        setErrorMsg('このルームのホストが切断されています。');
        return;
      }

      const guestRef = ref(db, `rooms/${code}/guest`);
      const txResult = await runTransaction(guestRef, (currentGuest: RoomPlayer | null) => {
        if (currentGuest && currentGuest.id !== playerId && currentGuest.connected) {
          return undefined;
        }
        return buildPlayerPayload();
      });

      if (!txResult.committed) {
        const checkSnap = await get(roomRef);
        if (!checkSnap.exists()) {
          setErrorMsg(`ルーム「${code}」が見つかりません。`);
        } else {
          const d = checkSnap.val() as OnlineRoomData;
          if (d.status !== 'WAITING') {
            setErrorMsg('このルームはすでに対戦中または終了しています。');
          } else if (!d.host?.connected) {
            setErrorMsg('このルームのホストが切断されています。');
          } else if (d.guest && d.guest.id !== playerId && d.guest.connected) {
            setErrorMsg('このルームはすでに満員です。');
          } else {
            setErrorMsg('ルームへの入室に失敗しました。もう一度お試しください。');
          }
        }
        return;
      }

      const updatedSnap = await get(roomRef);
      if (!updatedSnap.exists()) {
        setErrorMsg(`ルーム「${code}」が見つかりません。`);
        return;
      }
      const latestRoom = updatedSnap.val() as OnlineRoomData;
      if (latestRoom.status !== 'WAITING' || !latestRoom.host?.connected) {
        await remove(guestRef).catch(() => {});
        setErrorMsg(
          !latestRoom.host?.connected
            ? 'このルームのホストが切断されています。'
            : 'このルームはすでに対戦中または終了しています。'
        );
        return;
      }

      await update(roomRef, { updatedAt: Date.now() }).catch(() => {});
      setMyRole('guest');
      setActiveRoomId(code);
      setRoomData(latestRoom);
      sound.playUpgrade();
    } catch (err) {
      setErrorMsg(
        `ルーム参加に失敗しました: ${err instanceof Error ? err.message : ''}`
      );
    } finally {
      setBusy(false);
    }
  };

  const handleToggleReady = async () => {
    if (!activeRoomId || !myRole || !roomData) return;
    sound.playClick();
    const currentReady =
      myRole === 'host' ? roomData.host.ready : Boolean(roomData.guest?.ready);
    await update(ref(db, `rooms/${activeRoomId}/${myRole}`), {
      ready: !currentReady,
      deckIds: onlineDeckIds,
      catLevels: save.catLevels,
      cannonLevel: save.cannonLevel,
      walletLevel: save.walletLevel,
      userRank,
    });
  };

  const handleChangeRule = async (nextRule: OnlineRule) => {
    if (!activeRoomId || myRole !== 'host' || !roomData || roomData.status !== 'WAITING') return;
    sound.playClick();
    const updates: Record<string, unknown> = {
      rule: nextRule,
      fairMode: nextRule === 'FAIR',
      updatedAt: Date.now(),
      'host/ready': false,
    };
    if (roomData.guest) {
      updates['guest/ready'] = false;
    }
    await update(ref(db, `rooms/${activeRoomId}`), updates);
  };

  const handleLeaveRoom = async () => {
    sound.playClick();
    const rid = activeRoomId;
    const role = myRole;
    setActiveRoomId(null);
    setMyRole(null);
    setRoomData(null);

    if (!rid || !role) return;
    try {
      if (role === 'host') {
        await remove(ref(db, `rooms/${rid}`));
      } else {
        await update(ref(db, `rooms/${rid}`), {
          guest: null,
          'host/ready': false,
          updatedAt: Date.now(),
        });
      }
    } catch {
      // ignore cleanup error
    }
  };

  const handleCopyCode = () => {
    if (!activeRoomId) return;
    sound.playClick();
    navigator.clipboard?.writeText(activeRoomId).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const myPlayer =
    roomData && myRole
      ? myRole === 'host'
        ? roomData.host
        : roomData.guest
      : null;

  return (
    <LandscapeStage>
      {/* Header */}
      <header className="relative z-10 flex items-center justify-between gap-3 shrink-0 pb-2.5 border-b-2 border-[#CBD5E1]">
        <div className="flex items-center gap-2.5">
          <div className="shibu-box rounded-xl px-4 py-1.5 flex items-center gap-2">
            <Globe className="w-4 h-4 text-[#0284C7]" />
            <span className="text-base font-extrabold">オンライン対戦</span>
            <span className="text-xs font-semibold text-[#475569]">/ ONLINE MATCH</span>
          </div>

          {!activeRoomId && (
            <div className="flex items-center gap-1 p-1 rounded-xl bg-[#DCE4EC] border-2 border-[#3E4856]">
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  onChangeMode('OFFLINE');
                }}
                className={`px-3 py-1 rounded-lg text-xs font-extrabold transition-colors cursor-pointer ${
                  mode === 'OFFLINE'
                    ? 'bg-[#FCE09B] text-[#0F172A]'
                    : 'text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                オフライン
              </button>
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  onChangeMode('ONLINE');
                }}
                className={`px-3 py-1 rounded-lg text-xs font-extrabold transition-colors cursor-pointer ${
                  mode === 'ONLINE'
                    ? 'bg-[#38BDF8] text-[#0F172A]'
                    : 'text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                オンライン
              </button>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2.5">
          <div className="shibu-box rounded-xl px-3.5 py-1.5 flex items-center gap-1.5 text-sm">
            <span className="font-bold text-[#475569]">ランク:</span>
            <span className="font-num font-bold">{userRank}</span>
          </div>
          <div className="shibu-box rounded-xl px-3.5 py-1.5 flex items-center gap-1.5 text-sm">
            <span className="font-bold text-[#475569]">ネコカン:</span>
            <span className="font-num font-bold">{save.catFood.toLocaleString()}</span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 flex-1 min-h-0 py-3 flex flex-col gap-2.5">
        {errorMsg && (
          <div className="bg-rose-50 border-2 border-[#DC2626] text-[#991B1B] rounded-xl px-4 py-2 text-xs font-bold flex items-center justify-between shrink-0">
            <span className="flex items-center gap-2">
              <WifiOff className="w-4 h-4 shrink-0" />
              {errorMsg}
            </span>
            <button
              type="button"
              onClick={() => setErrorMsg(null)}
              className="underline cursor-pointer ml-4"
            >
              閉じる
            </button>
          </div>
        )}

        {!activeRoomId || !roomData ? (
          /* QUICK MATCH BANNER + CREATE / JOIN SPLIT */
          <div className="flex flex-col gap-2.5 flex-1 min-h-0">
            {/* Quick Match Bar */}
            <div className="bg-white border-2 border-[#3E4856] rounded-2xl px-4 py-2.5 flex items-center justify-between gap-4 shrink-0 shadow-[0_2px_0_#BAC4CF]">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-[#FCE09B] border-2 border-[#3E4856] flex items-center justify-center shrink-0">
                  <Zap className="w-5 h-5 text-[#B45309]" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h2 className="text-sm font-extrabold text-[#0F172A]">
                      クイック参加 / QUICK MATCH
                    </h2>
                    {quickStatus && (
                      <span className="text-[11px] font-bold text-[#0284C7]">{quickStatus}</span>
                    )}
                  </div>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-[10px] font-bold text-[#475569] shrink-0">
                      オンライン編成:
                    </span>
                    <div className="flex items-center gap-1">
                      {onlineDeckIds.map((cid) => (
                        <CatSprite key={cid} catId={cid} size={22} />
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <button
                type="button"
                disabled={busy}
                onClick={handleQuickMatch}
                className="shibu-cta rounded-xl px-5 py-2 text-sm font-extrabold flex items-center gap-1.5 cursor-pointer shrink-0 disabled:opacity-60"
              >
                <Zap className="w-4 h-4" />
                <span>{busy ? 'マッチング中...' : 'クイック参加'}</span>
              </button>
            </div>

            <div className="grid grid-cols-12 gap-4 flex-1 min-h-0">
              {/* Left: Create Room */}
              <div className="col-span-6 bg-[#E7EDF2] border-2 border-[#3E4856] rounded-2xl p-3.5 flex flex-col justify-between shadow-[0_2px_0_#BAC4CF]">
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="flex items-center gap-2">
                      <PlusCircle className="w-4.5 h-4.5 text-[#B45309]" />
                      <h2 className="text-sm font-extrabold text-[#0F172A]">
                        ルーム作成（ホスト）
                      </h2>
                    </div>
                    <label className="flex items-center gap-1.5 text-[11px] font-bold text-[#334155] cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={isPrivateRoom}
                        onChange={(e) => setIsPrivateRoom(e.target.checked)}
                        className="accent-[#3E4856] w-3.5 h-3.5"
                      />
                      フレンド限定
                    </label>
                  </div>

                  {/* Player Name */}
                  <label className="block mb-2">
                    <span className="text-[11px] font-bold text-[#475569] block mb-1">
                      プレイヤー名
                    </span>
                    <input
                      type="text"
                      maxLength={12}
                      value={playerName}
                      onChange={(e) => setPlayerName(e.target.value)}
                      placeholder="渋にゃん司令官"
                      className="w-full bg-white border-2 border-[#3E4856] rounded-xl px-3 py-1 text-sm font-bold text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#F59E0B]"
                    />
                  </label>

                  {/* Rule Selection */}
                  <div>
                    <span className="text-[11px] font-bold text-[#475569] block mb-1">
                      対戦ルールを選択
                    </span>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          sound.playClick();
                          setSelectedRule('UPGRADED');
                        }}
                        className={`rounded-xl border-2 border-[#3E4856] p-2 text-left cursor-pointer transition-all ${
                          selectedRule === 'UPGRADED'
                            ? 'bg-[#FCE09B] shadow-[0_2px_0_#C49D52]'
                            : 'bg-white hover:bg-slate-50'
                        }`}
                      >
                        <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#0F172A]">
                          <Sparkles className="w-3.5 h-3.5 text-[#B45309]" />
                          育成反映
                        </div>
                        <div className="text-[10px] font-semibold text-[#475569] mt-0.5">
                          自分の強化Lvで勝負
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          sound.playClick();
                          setSelectedRule('FAIR');
                        }}
                        className={`rounded-xl border-2 border-[#3E4856] p-2 text-left cursor-pointer transition-all ${
                          selectedRule === 'FAIR'
                            ? 'bg-[#BAE6FD] shadow-[0_2px_0_#38BDF8]'
                            : 'bg-white hover:bg-slate-50'
                        }`}
                      >
                        <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#0F172A]">
                          <Scale className="w-3.5 h-3.5 text-[#0284C7]" />
                          レベル統一
                        </div>
                        <div className="text-[10px] font-semibold text-[#475569] mt-0.5">
                          フェアモード（全員Lv.10）
                        </div>
                      </button>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={busy}
                  onClick={handleCreateRoom}
                  className="shibu-cta w-full rounded-xl py-2.5 font-extrabold text-sm cursor-pointer disabled:opacity-60"
                >
                  {busy ? '作成中...' : '4桁コードを発行してルーム作成'}
                </button>
              </div>

              {/* Right: Join Room */}
              <div className="col-span-6 bg-[#E7EDF2] border-2 border-[#3E4856] rounded-2xl p-3.5 flex flex-col justify-between shadow-[0_2px_0_#BAC4CF]">
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="flex items-center gap-2">
                      <UserPlus className="w-4.5 h-4.5 text-[#0284C7]" />
                      <h2 className="text-sm font-extrabold text-[#0F172A]">
                        ルーム参加（コード入力）
                      </h2>
                    </div>
                    <span className="text-[11px] font-bold text-[#475569]">JOIN ROOM</span>
                  </div>

                  <p className="text-xs text-[#334155] mb-2.5 leading-relaxed">
                    ホストから共有された4桁の数字コードを入力して対戦ルームに参加します。
                  </p>

                  <label className="block mb-2">
                    <span className="text-[11px] font-bold text-[#475569] block mb-1">
                      4桁のルームコード
                    </span>
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={4}
                      value={joinCode}
                      onChange={(e) => setJoinCode(e.target.value.replace(/\D/g, '').slice(0, 4))}
                      placeholder="0000"
                      className="w-full bg-white border-2 border-[#3E4856] rounded-2xl px-4 py-2.5 font-num text-3xl font-extrabold text-center tracking-[0.45em] text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#38BDF8]"
                    />
                  </label>
                </div>

                <button
                  type="button"
                  disabled={busy || joinCode.length !== 4}
                  onClick={handleJoinRoom}
                  className={`w-full rounded-xl py-2.5 border-2 border-[#3E4856] font-extrabold text-sm transition-all ${
                    joinCode.length === 4 && !busy
                      ? 'bg-[#38BDF8] text-[#0F172A] shadow-[0_3px_0_#0284C7] hover:brightness-105 cursor-pointer'
                      : 'bg-slate-200 text-slate-500 cursor-not-allowed'
                  }`}
                >
                  {busy ? '接続中...' : 'コードで参加する / JOIN ROOM'}
                </button>
              </div>
            </div>
          </div>
        ) : (
          /* ROOM LOBBY WAITING SCREEN */
          <div className="flex-1 min-h-0 flex flex-col justify-between gap-3">
            {/* Top Room Info Bar */}
            <div className="bg-white border-2 border-[#3E4856] rounded-2xl px-4 py-2.5 flex items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2">
                  <Radio className="w-4 h-4 text-[#16A34A]" />
                  <span className="text-xs font-bold text-[#475569]">ルームコード</span>
                </div>
                <div className="font-num text-2xl font-extrabold tracking-[0.25em] text-[#0F172A] bg-[#FCE09B] border-2 border-[#3E4856] rounded-xl px-3.5 py-0.5">
                  {roomData.roomId}
                </div>
                <button
                  type="button"
                  onClick={handleCopyCode}
                  className="shibu-btn rounded-lg px-2.5 py-1.5 text-xs font-bold flex items-center gap-1 cursor-pointer"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-[#16A34A]" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? 'コピー済' : 'コピー'}</span>
                </button>
              </div>

              {/* Rule Indicator / Host Rule Switcher */}
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-[#475569]">ルール:</span>
                {myRole === 'host' ? (
                  <div className="flex items-center gap-1 p-1 rounded-xl bg-[#E7EDF2] border border-[#3E4856]">
                    <button
                      type="button"
                      onClick={() => handleChangeRule('UPGRADED')}
                      className={`px-2.5 py-1 rounded-lg text-xs font-extrabold cursor-pointer ${
                        roomData.rule === 'UPGRADED'
                          ? 'bg-[#FCE09B] text-[#0F172A]'
                          : 'text-[#475569]'
                      }`}
                    >
                      育成反映
                    </button>
                    <button
                      type="button"
                      onClick={() => handleChangeRule('FAIR')}
                      className={`px-2.5 py-1 rounded-lg text-xs font-extrabold cursor-pointer ${
                        roomData.rule === 'FAIR'
                          ? 'bg-[#BAE6FD] text-[#0F172A]'
                          : 'text-[#475569]'
                      }`}
                    >
                      レベル統一（フェア）
                    </button>
                  </div>
                ) : (
                  <span className="px-3 py-1 rounded-xl border border-[#3E4856] bg-[#E7EDF2] text-xs font-extrabold">
                    {roomData.rule === 'UPGRADED' ? '育成反映モード' : 'レベル統一（フェアモード）'}
                  </span>
                )}
              </div>
            </div>

            {/* 2 Player Slots */}
            <div className="grid grid-cols-2 gap-4 flex-1 min-h-0">
              {/* Host Slot */}
              <div
                className={`rounded-2xl border-2 border-[#3E4856] p-4 flex flex-col justify-between ${
                  roomData.host.ready ? 'bg-[#ECFDF5]' : 'bg-[#E7EDF2]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-[11px] font-extrabold text-[#B45309]">
                      HOST {myRole === 'host' ? '(あなた)' : ''}
                    </span>
                    <h3 className="text-lg font-extrabold text-[#0F172A]">
                      {roomData.host.name}
                    </h3>
                    <div className="font-num text-xs font-bold text-[#475569]">
                      ユーザーランク: {roomData.host.userRank}
                    </div>
                  </div>
                  <div
                    className={`px-3 py-1.5 rounded-xl border-2 border-[#3E4856] text-xs font-extrabold ${
                      roomData.host.ready
                        ? 'bg-[#22C55E] text-white'
                        : 'bg-white text-[#475569]'
                    }`}
                  >
                    {roomData.host.ready ? '準備完了！' : '待機中'}
                  </div>
                </div>

                <div className="flex items-center gap-2 bg-white/80 border border-[#CBD5E1] rounded-xl p-2.5">
                  <span className="text-[11px] font-bold text-[#475569] shrink-0">編成:</span>
                  <div className="flex items-center gap-1.5">
                    {(roomData.host.deckIds || []).map((cid) => (
                      <CatSprite key={cid} catId={cid} size={32} />
                    ))}
                  </div>
                </div>
              </div>

              {/* Guest Slot */}
              <div
                className={`rounded-2xl border-2 border-[#3E4856] p-4 flex flex-col justify-between ${
                  roomData.guest?.ready ? 'bg-[#ECFDF5]' : 'bg-[#E7EDF2]'
                }`}
              >
                {roomData.guest && roomData.guest.connected ? (
                  <>
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="text-[11px] font-extrabold text-[#0284C7]">
                          GUEST {myRole === 'guest' ? '(あなた)' : ''}
                        </span>
                        <h3 className="text-lg font-extrabold text-[#0F172A]">
                          {roomData.guest.name}
                        </h3>
                        <div className="font-num text-xs font-bold text-[#475569]">
                          ユーザーランク: {roomData.guest.userRank}
                        </div>
                      </div>
                      <div
                        className={`px-3 py-1.5 rounded-xl border-2 border-[#3E4856] text-xs font-extrabold ${
                          roomData.guest.ready
                            ? 'bg-[#22C55E] text-white'
                            : 'bg-white text-[#475569]'
                        }`}
                      >
                        {roomData.guest.ready ? '準備完了！' : '待機中'}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 bg-white/80 border border-[#CBD5E1] rounded-xl p-2.5">
                      <span className="text-[11px] font-bold text-[#475569] shrink-0">編成:</span>
                      <div className="flex items-center gap-1.5">
                        {(roomData.guest.deckIds || []).map((cid) => (
                          <CatSprite key={cid} catId={cid} size={32} />
                        ))}
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="h-full flex flex-col items-center justify-center text-center">
                    <p className="text-sm font-extrabold text-[#334155]">
                      対戦相手の参加を待っています...
                    </p>
                    <p className="text-xs text-[#64748B] mt-1">
                      コード「<span className="font-num font-bold text-[#0F172A]">{roomData.roomId}</span>」を相手に伝えてください
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Ready / Leave Action Bar */}
            <div className="flex items-center justify-between gap-3 shrink-0">
              <button
                type="button"
                onClick={handleLeaveRoom}
                className="shibu-btn rounded-xl px-4 py-2.5 text-sm font-extrabold text-[#DC2626] flex items-center gap-1.5 cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>{myRole === 'host' ? 'ルームを解散する' : 'ルームから退出'}</span>
              </button>

              <button
                type="button"
                disabled={!roomData.guest?.connected}
                onClick={handleToggleReady}
                className={`rounded-xl px-8 py-2.5 border-2 border-[#3E4856] text-sm font-extrabold flex items-center gap-2 transition-all ${
                  !roomData.guest?.connected
                    ? 'bg-slate-200 text-slate-500 cursor-not-allowed'
                    : myPlayer?.ready
                    ? 'bg-[#22C55E] text-white shadow-[0_2px_0_#15803D] cursor-pointer'
                    : 'shibu-cta cursor-pointer'
                }`}
              >
                <ShieldCheck className="w-4.5 h-4.5" />
                <span>
                  {!roomData.guest?.connected
                    ? '2人揃うと準備可能'
                    : myPlayer?.ready
                    ? '準備完了を解除'
                    : '準備完了！ / READY'}
                </span>
              </button>
            </div>
          </div>
        )}
      </main>

      {/* Footer Back */}
      <footer className="relative z-10 flex items-center justify-between pt-2 border-t-2 border-[#CBD5E1] shrink-0">
        <button
          type="button"
          onClick={() => {
            if (activeRoomId) {
              handleLeaveRoom().finally(onBack);
            } else {
              sound.playClick();
              onBack();
            }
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

        {activeRoomId && (
          <span className="text-xs font-bold text-[#475569]">
            双方が「準備完了」すると自動でバトル開始します
          </span>
        )}
      </footer>
    </LandscapeStage>
  );
};
