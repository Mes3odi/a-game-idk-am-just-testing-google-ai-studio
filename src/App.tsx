import { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { CheckCircle2 } from 'lucide-react';
import { auth, db, googleProvider, handleFirestoreError, OperationType, testConnection } from './firebase';
import {
  AvatarColor,
  AvatarId,
  clampScore,
  GAME_IDS,
  GameId,
  isValidAvatarColor,
  isValidAvatarId,
  LIMITS,
  sanitizeDisplayName,
  sanitizeMetricLabel,
  sanitizeMode,
} from './config/validation';
import {
  BestScoresMap,
  ChannelId,
  GameResultPayload,
  GameRunRecord,
  PlayerProfile,
} from './types';
import { CHANNELS, evaluateNewBadges, formatScore } from './data/channels';
import {
  clearGuestProgress,
  createDefaultProfile,
  getXpLevel,
  isBetterScore,
  loadGuestProfile,
  loadGuestRuns,
  mergeBestScores,
  saveGuestProfile,
  saveGuestRuns,
} from './lib/storage';
import { setSoundEnabled, sfx } from './lib/audio';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ChannelArt } from './components/ChannelArt';
import { BottomDock } from './components/BottomDock';
import { ChannelPreviewModal } from './components/ChannelPreviewModal';
import { ResultSummary } from './components/ResultSummary';
import { ProfileModal } from './components/ProfileModal';
import { TriviaGame } from './components/games/TriviaGame';
import { MemoryGame } from './components/games/MemoryGame';
import { SpeedMathGame } from './components/games/SpeedMathGame';
import { WordScrambleGame } from './components/games/WordScrambleGame';
import { ReflexGame } from './components/games/ReflexGame';
import { ColorEchoGame } from './components/games/ColorEchoGame';
import { TrophyCaseView } from './components/channels/TrophyCaseView';
import { LeaderboardView } from './components/channels/LeaderboardView';

function parseCloudProfile(uid: string, data: Record<string, unknown>): PlayerProfile {
  const bestScores: BestScoresMap = {};
  const rawBest = data.bestScores as Record<string, unknown> | undefined;
  if (rawBest && typeof rawBest === 'object') {
    for (const gid of GAME_IDS) {
      const val = rawBest[gid];
      if (typeof val === 'number' && Number.isFinite(val) && val >= 0) {
        bestScores[gid] = clampScore(val);
      }
    }
  }

  return {
    userId: uid,
    displayName: sanitizeDisplayName(typeof data.displayName === 'string' ? data.displayName : 'Player'),
    avatarId:
      typeof data.avatarId === 'string' && isValidAvatarId(data.avatarId) ? data.avatarId : 'star',
    avatarColor:
      typeof data.avatarColor === 'string' && isValidAvatarColor(data.avatarColor)
        ? data.avatarColor
        : 'sky',
    soundEnabled: typeof data.soundEnabled === 'boolean' ? data.soundEnabled : true,
    clock24h: typeof data.clock24h === 'boolean' ? data.clock24h : false,
    totalXp:
      typeof data.totalXp === 'number' && data.totalXp >= 0
        ? Math.min(LIMITS.maxXp, Math.round(data.totalXp))
        : 0,
    gamesPlayed:
      typeof data.gamesPlayed === 'number' && data.gamesPlayed >= 0
        ? Math.min(LIMITS.maxGamesPlayed, Math.round(data.gamesPlayed))
        : 0,
    unlockedBadges: Array.isArray(data.unlockedBadges)
      ? data.unlockedBadges
          .filter((b): b is string => typeof b === 'string' && b.length > 0 && b.length <= 40)
          .slice(0, LIMITS.maxBadges)
      : [],
    bestScores,
  };
}

function BreezeBoxShell() {
  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [authBusy, setAuthBusy] = useState(false);

  const [profile, setProfile] = useState<PlayerProfile>(() => loadGuestProfile());
  const [runs, setRuns] = useState<GameRunRecord[]>(() => loadGuestRuns());

  const [previewChannelId, setPreviewChannelId] = useState<ChannelId | null>(null);
  const [activeChannelId, setActiveChannelId] = useState<ChannelId | null>(null);
  const [activeModeId, setActiveModeId] = useState<string>('standard');
  const [gameRunKey, setGameRunKey] = useState(0);

  const [summaryData, setSummaryData] = useState<{
    result: GameResultPayload;
    isNewBest: boolean;
    newlyUnlockedBadges: string[];
  } | null>(null);

  const [profileOpen, setProfileOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 2800);
    return () => window.clearTimeout(t);
  }, [toast]);

  // Keep Web Audio engine mute state synced with profile
  useEffect(() => {
    setSoundEnabled(profile.soundEnabled);
  }, [profile.soundEnabled]);

  // Startup Firestore connectivity check
  useEffect(() => {
    testConnection();
  }, []);

  // Load or bootstrap cloud profile on sign-in
  const syncSignedInUser = useCallback(
    async (user: User) => {
      const uid = user.uid;
      const userRef = doc(db, 'users', uid);
      const guestSnapshot = loadGuestProfile();
      const hasGuestProgress = guestSnapshot.gamesPlayed > 0 || guestSnapshot.totalXp > 0;

      try {
        const snap = await getDoc(userRef);
        let resolved: PlayerProfile;

        if (!snap.exists()) {
          const initialName = sanitizeDisplayName(
            hasGuestProgress && guestSnapshot.displayName !== 'Guest Player'
              ? guestSnapshot.displayName
              : user.displayName || 'Player'
          );
          resolved = {
            userId: uid,
            displayName: initialName,
            avatarId: guestSnapshot.avatarId,
            avatarColor: guestSnapshot.avatarColor,
            soundEnabled: guestSnapshot.soundEnabled,
            clock24h: guestSnapshot.clock24h,
            totalXp: Math.min(LIMITS.maxXp, guestSnapshot.totalXp),
            gamesPlayed: Math.min(LIMITS.maxGamesPlayed, guestSnapshot.gamesPlayed),
            unlockedBadges: guestSnapshot.unlockedBadges.slice(0, LIMITS.maxBadges),
            bestScores: guestSnapshot.bestScores,
          };
          await setDoc(userRef, {
            ...resolved,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          if (hasGuestProgress) {
            // Publish merged guest high scores to the leaderboard
            for (const gid of GAME_IDS) {
              const best = resolved.bestScores[gid];
              if (best !== undefined) {
                const entryId = `${uid}_${gid}`;
                await setDoc(doc(db, 'leaderboards', entryId), {
                  userId: uid,
                  gameId: gid,
                  displayName: resolved.displayName,
                  avatarId: resolved.avatarId,
                  avatarColor: resolved.avatarColor,
                  score: clampScore(best),
                  isLowerBetter: gid === 'reflex',
                  metricLabel: sanitizeMetricLabel(`Best: ${formatScore(gid, best)}`),
                  updatedAt: serverTimestamp(),
                });
              }
            }
            clearGuestProgress();
            showToast('Progress synced to your account.');
          }
        } else {
          const cloud = parseCloudProfile(uid, snap.data() as Record<string, unknown>);
          if (hasGuestProgress) {
            const mergedBadges = Array.from(
              new Set([...cloud.unlockedBadges, ...guestSnapshot.unlockedBadges])
            ).slice(0, LIMITS.maxBadges);
            const mergedBest = mergeBestScores(cloud.bestScores, guestSnapshot.bestScores);
            const mergedXp = Math.min(LIMITS.maxXp, cloud.totalXp + guestSnapshot.totalXp);
            const mergedPlayed = Math.min(
              LIMITS.maxGamesPlayed,
              cloud.gamesPlayed + guestSnapshot.gamesPlayed
            );
            await updateDoc(userRef, {
              totalXp: mergedXp,
              gamesPlayed: mergedPlayed,
              unlockedBadges: mergedBadges,
              bestScores: mergedBest,
              updatedAt: serverTimestamp(),
            });
            resolved = {
              ...cloud,
              totalXp: mergedXp,
              gamesPlayed: mergedPlayed,
              unlockedBadges: mergedBadges,
              bestScores: mergedBest,
            };
            for (const gid of GAME_IDS) {
              const newVal = mergedBest[gid];
              const oldVal = cloud.bestScores[gid];
              if (newVal !== undefined && isBetterScore(gid, newVal, oldVal)) {
                const entryId = `${uid}_${gid}`;
                const entryRef = doc(db, 'leaderboards', entryId);
                const entrySnap = await getDoc(entryRef);
                if (!entrySnap.exists()) {
                  await setDoc(entryRef, {
                    userId: uid,
                    gameId: gid,
                    displayName: resolved.displayName,
                    avatarId: resolved.avatarId,
                    avatarColor: resolved.avatarColor,
                    score: clampScore(newVal),
                    isLowerBetter: gid === 'reflex',
                    metricLabel: sanitizeMetricLabel(`Best: ${formatScore(gid, newVal)}`),
                    updatedAt: serverTimestamp(),
                  });
                } else {
                  await updateDoc(entryRef, {
                    score: clampScore(newVal),
                    metricLabel: sanitizeMetricLabel(`Best: ${formatScore(gid, newVal)}`),
                    displayName: resolved.displayName,
                    avatarId: resolved.avatarId,
                    avatarColor: resolved.avatarColor,
                    updatedAt: serverTimestamp(),
                  });
                }
              }
            }
            clearGuestProgress();
            showToast('Guest scores merged with your account.');
          } else {
            resolved = cloud;
          }
        }

        setProfile(resolved);

        // Fetch recent runs (owner-scoped query with limit)
        const runsQuery = query(
          collection(db, 'users', uid, 'runs'),
          where('userId', '==', uid),
          limit(LIMITS.maxRunsQuery)
        );
        const runsSnap = await getDocs(runsQuery);
        const cloudRuns: GameRunRecord[] = [];
        runsSnap.forEach((docSnap) => {
          const d = docSnap.data();
          const gid = GAME_IDS.includes(d.gameId as GameId) ? (d.gameId as GameId) : 'trivia';
          cloudRuns.push({
            id: docSnap.id,
            userId: uid,
            gameId: gid,
            mode: String(d.mode || 'Standard'),
            score: typeof d.score === 'number' ? d.score : 0,
            metricLabel: String(d.metricLabel || ''),
            createdAtMs:
              d.createdAt && typeof d.createdAt.toMillis === 'function'
                ? d.createdAt.toMillis()
                : Date.now(),
          });
        });
        cloudRuns.sort((a, b) => b.createdAtMs - a.createdAtMs);
        setRuns(cloudRuns);
      } catch (err) {
        try {
          handleFirestoreError(err, OperationType.GET, `users/${uid}`);
        } catch {
          showToast('Unable to sync right now. Using local mode.');
        }
      }
    },
    [showToast]
  );

  // Auth readiness listener
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      if (user) {
        await syncSignedInUser(user);
      } else {
        setProfile(loadGuestProfile());
        setRuns(loadGuestRuns());
      }
      setAuthReady(true);
    });
    return unsub;
  }, [syncSignedInUser]);

  const handleSignIn = async () => {
    if (authBusy) return;
    setAuthBusy(true);
    try {
      await signInWithPopup(auth, googleProvider);
      sfx.win();
      setProfileOpen(false);
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code || '';
      if (code !== 'auth/popup-closed-by-user' && code !== 'auth/cancelled-popup-request') {
        showToast('Sign-in did not complete. Please try again.');
      }
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSignOut = async () => {
    if (authBusy) return;
    setAuthBusy(true);
    try {
      await signOut(auth);
      setProfile(createDefaultProfile());
      setRuns([]);
      setProfileOpen(false);
      showToast('Signed out.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSaveProfile = async (
    displayName: string,
    avatarId: AvatarId,
    avatarColor: AvatarColor
  ) => {
    const cleanName = sanitizeDisplayName(displayName);
    const updated: PlayerProfile = {
      ...profile,
      displayName: cleanName,
      avatarId,
      avatarColor,
    };
    setProfile(updated);

    if (!firebaseUser) {
      saveGuestProfile(updated);
      showToast('Profile saved locally.');
      return;
    }

    try {
      await updateDoc(doc(db, 'users', firebaseUser.uid), {
        displayName: cleanName,
        avatarId,
        avatarColor,
        updatedAt: serverTimestamp(),
      });
      // Keep existing leaderboard rows updated with the new nickname/avatar
      for (const gid of GAME_IDS) {
        if (updated.bestScores[gid] !== undefined) {
          const entryRef = doc(db, 'leaderboards', `${firebaseUser.uid}_${gid}`);
          const existingSnap = await getDoc(entryRef);
          if (existingSnap.exists()) {
            await updateDoc(entryRef, {
              displayName: cleanName,
              avatarId,
              avatarColor,
              updatedAt: serverTimestamp(),
            });
          }
        }
      }
      showToast('Profile synced.');
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.UPDATE, `users/${firebaseUser.uid}`);
      } catch {
        showToast('Profile saved on this device.');
      }
    }
  };

  const handleToggleSound = async () => {
    const next = !profile.soundEnabled;
    setSoundEnabled(next);
    if (next) sfx.click();
    const updated = { ...profile, soundEnabled: next };
    setProfile(updated);

    if (!firebaseUser) {
      saveGuestProfile(updated);
      return;
    }

    try {
      await updateDoc(doc(db, 'users', firebaseUser.uid), {
        soundEnabled: next,
        clock24h: updated.clock24h,
        updatedAt: serverTimestamp(),
      });
    } catch {
      // Quietly ignore preference sync hiccup
    }
  };

  const handleToggleClockFormat = async () => {
    const next = !profile.clock24h;
    const updated = { ...profile, clock24h: next };
    setProfile(updated);

    if (!firebaseUser) {
      saveGuestProfile(updated);
      return;
    }

    try {
      await updateDoc(doc(db, 'users', firebaseUser.uid), {
        soundEnabled: updated.soundEnabled,
        clock24h: next,
        updatedAt: serverTimestamp(),
      });
    } catch {
      // Quietly ignore preference sync hiccup
    }
  };

  const handleChannelTileClick = (channelId: ChannelId) => {
    const channel = CHANNELS.find((c) => c.id === channelId);
    if (!channel) return;
    sfx.openChannel();
    setSummaryData(null);
    if (channel.isGame) {
      setPreviewChannelId(channelId);
    } else {
      setActiveChannelId(channelId);
    }
  };

  const handleStartGame = (modeId: string) => {
    if (!previewChannelId) return;
    setActiveModeId(modeId);
    setActiveChannelId(previewChannelId);
    setPreviewChannelId(null);
    setSummaryData(null);
    setGameRunKey((k) => k + 1);
  };

  const handleGameComplete = useCallback(
    async (rawResult: GameResultPayload) => {
      const cleanScore = clampScore(rawResult.score);
      const cleanMode = sanitizeMode(rawResult.mode);
      const cleanMetric = sanitizeMetricLabel(rawResult.metricLabel);
      const result: GameResultPayload = {
        ...rawResult,
        score: cleanScore,
        mode: cleanMode,
        metricLabel: cleanMetric,
      };

      const prevBest = profile.bestScores[result.gameId];
      const isNewBest = isBetterScore(result.gameId, cleanScore, prevBest);
      if (isNewBest) {
        sfx.newBest();
      } else {
        sfx.win();
      }

      const nextBestScores: BestScoresMap = {
        ...profile.bestScores,
        ...(isNewBest ? { [result.gameId]: cleanScore } : {}),
      };
      const nextXp = Math.min(LIMITS.maxXp, profile.totalXp + Math.max(0, Math.round(result.xpEarned)));
      const nextPlayed = Math.min(LIMITS.maxGamesPlayed, profile.gamesPlayed + 1);

      const tempProfile: PlayerProfile = {
        ...profile,
        totalXp: nextXp,
        gamesPlayed: nextPlayed,
        bestScores: nextBestScores,
      };
      const newlyUnlocked = evaluateNewBadges(
        tempProfile,
        result.gameId,
        cleanScore,
        result.extraBadges
      );
      const nextBadges = Array.from(
        new Set([...profile.unlockedBadges, ...newlyUnlocked])
      ).slice(0, LIMITS.maxBadges);

      const nextProfile: PlayerProfile = {
        ...tempProfile,
        unlockedBadges: nextBadges,
      };
      setProfile(nextProfile);

      const localRun: GameRunRecord = {
        id: `run_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
        userId: profile.userId,
        gameId: result.gameId,
        mode: cleanMode,
        score: cleanScore,
        metricLabel: cleanMetric,
        createdAtMs: Date.now(),
      };
      const nextRuns = [localRun, ...runs].slice(0, LIMITS.maxRunsQuery);
      setRuns(nextRuns);

      setSummaryData({
        result,
        isNewBest,
        newlyUnlockedBadges: newlyUnlocked,
      });

      if (!firebaseUser) {
        saveGuestProfile(nextProfile);
        saveGuestRuns(nextRuns);
        return;
      }

      const uid = firebaseUser.uid;
      try {
        await updateDoc(doc(db, 'users', uid), {
          totalXp: nextXp,
          gamesPlayed: nextPlayed,
          unlockedBadges: nextBadges,
          bestScores: nextBestScores,
          updatedAt: serverTimestamp(),
        });

        await setDoc(doc(db, 'users', uid, 'runs', localRun.id), {
          userId: uid,
          gameId: result.gameId,
          mode: cleanMode,
          score: cleanScore,
          metricLabel: cleanMetric,
          createdAt: serverTimestamp(),
        });

        if (isNewBest) {
          const entryId = `${uid}_${result.gameId}`;
          const entryRef = doc(db, 'leaderboards', entryId);
          const existingEntry = await getDoc(entryRef);
          if (!existingEntry.exists()) {
            await setDoc(entryRef, {
              userId: uid,
              gameId: result.gameId,
              displayName: nextProfile.displayName,
              avatarId: nextProfile.avatarId,
              avatarColor: nextProfile.avatarColor,
              score: cleanScore,
              isLowerBetter: result.gameId === 'reflex',
              metricLabel: cleanMetric,
              updatedAt: serverTimestamp(),
            });
          } else {
            await updateDoc(entryRef, {
              score: cleanScore,
              metricLabel: cleanMetric,
              displayName: nextProfile.displayName,
              avatarId: nextProfile.avatarId,
              avatarColor: nextProfile.avatarColor,
              updatedAt: serverTimestamp(),
            });
          }
        }
      } catch (err) {
        try {
          handleFirestoreError(err, OperationType.WRITE, `users/${uid}`);
        } catch {
          showToast('Score saved locally; cloud sync will retry later.');
        }
      }
    },
    [firebaseUser, profile, runs, showToast]
  );

  const exitToMenu = () => {
    setActiveChannelId(null);
    setSummaryData(null);
    setPreviewChannelId(null);
  };

  const previewChannel = previewChannelId
    ? CHANNELS.find((c) => c.id === previewChannelId) || null
    : null;

  const lvl = getXpLevel(profile.totalXp);

  return (
    <div className="min-h-screen breeze-canvas flex flex-col justify-between">
      {/* Subtle minimal top brand strip */}
      <header className="w-full px-5 sm:px-8 pt-4 pb-2 shrink-0">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => {
              if (activeChannelId || summaryData) sfx.back();
              exitToMenu();
            }}
            className="font-display text-2xl sm:text-[26px] font-bold tracking-tight text-slate-700 hover:text-sky-600 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            BreezeBox
          </button>

          <div className="flex items-center gap-4 text-xs font-medium text-slate-500 whitespace-nowrap">
            <span>Lv. {lvl.level}</span>
            <span aria-hidden="true" className="text-slate-300">·</span>
            <span className="font-mono tabular-nums text-slate-700">
              {profile.totalXp.toLocaleString()} XP
            </span>
          </div>
        </div>
      </header>

      {/* Main viewport stage */}
      <main className="flex-1 w-full px-4 sm:px-8 py-4 flex flex-col justify-center">
        {!authReady ? (
          <div className="max-w-6xl w-full mx-auto grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {Array.from({ length: 8 }).map((_, i) => (
              <div
                key={i}
                className="aspect-[16/10] rounded-[24px] bg-white/70 border border-slate-200 animate-pulse"
              />
            ))}
          </div>
        ) : summaryData ? (
          <ResultSummary
            result={summaryData.result}
            isNewBest={summaryData.isNewBest}
            newlyUnlockedBadges={summaryData.newlyUnlockedBadges}
            isSignedIn={Boolean(firebaseUser)}
            onPlayAgain={() => {
              setSummaryData(null);
              setGameRunKey((k) => k + 1);
            }}
            onReturnMenu={exitToMenu}
            onPromptSignIn={() => setProfileOpen(true)}
          />
        ) : activeChannelId === 'trivia' ? (
          <TriviaGame
            key={gameRunKey}
            modeId={activeModeId}
            onExit={exitToMenu}
            onComplete={handleGameComplete}
          />
        ) : activeChannelId === 'memory' ? (
          <MemoryGame
            key={gameRunKey}
            modeId={activeModeId}
            onExit={exitToMenu}
            onComplete={handleGameComplete}
          />
        ) : activeChannelId === 'math' ? (
          <SpeedMathGame
            key={gameRunKey}
            modeId={activeModeId}
            onExit={exitToMenu}
            onComplete={handleGameComplete}
          />
        ) : activeChannelId === 'scramble' ? (
          <WordScrambleGame
            key={gameRunKey}
            modeId={activeModeId}
            onExit={exitToMenu}
            onComplete={handleGameComplete}
          />
        ) : activeChannelId === 'reflex' ? (
          <ReflexGame
            key={gameRunKey}
            modeId={activeModeId}
            onExit={exitToMenu}
            onComplete={handleGameComplete}
          />
        ) : activeChannelId === 'echo' ? (
          <ColorEchoGame
            key={gameRunKey}
            modeId={activeModeId}
            onExit={exitToMenu}
            onComplete={handleGameComplete}
          />
        ) : activeChannelId === 'trophies' ? (
          <TrophyCaseView profile={profile} runs={runs} onExit={exitToMenu} />
        ) : activeChannelId === 'leaderboard' ? (
          <LeaderboardView
            profile={profile}
            isSignedIn={Boolean(firebaseUser)}
            onExit={exitToMenu}
            onPromptSignIn={() => setProfileOpen(true)}
          />
        ) : (
          /* Signature 4x2 glossy porcelain Console Channel Grid */
          <div className="max-w-6xl w-full mx-auto">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-5">
              {CHANNELS.map((channel) => {
                const best = channel.isGame
                  ? profile.bestScores[channel.id as GameId]
                  : undefined;
                return (
                  <button
                    key={channel.id}
                    type="button"
                    onMouseEnter={() => sfx.hover()}
                    onFocus={() => sfx.hover()}
                    onClick={() => handleChannelTileClick(channel.id)}
                    className="channel-tile group aspect-[16/10] w-full overflow-hidden flex flex-col text-left cursor-pointer"
                    aria-label={`Open ${channel.title}`}
                  >
                    <div className="relative flex-1 w-full overflow-hidden">
                      <ChannelArt
                        channel={channel}
                        className="group-hover:scale-[1.04] transition-transform duration-300"
                      />
                      {/* Delicate glossy specular sweep on top half of every channel */}
                      <div className="absolute inset-0 bg-gradient-to-b from-white/32 via-transparent to-transparent pointer-events-none" />
                      {/* Quiet bottom scrim for crisp title legibility */}
                      <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-slate-900/65 via-slate-900/25 to-transparent pointer-events-none" />
                      <div className="absolute inset-x-3 sm:inset-x-4 bottom-2.5 flex items-end justify-between gap-2">
                        <div className="min-w-0">
                          <div className="font-display text-sm sm:text-base font-bold text-white leading-tight truncate drop-shadow-sm">
                            {channel.title}
                          </div>
                          <div className="text-[11px] text-sky-100/90 leading-tight truncate">
                            {channel.subtitle}
                          </div>
                        </div>
                        {channel.isGame && best !== undefined && (
                          <span className="font-mono tabular-nums text-[11px] font-semibold text-white/95 shrink-0 drop-shadow-sm">
                            {formatScore(channel.id as GameId, best)}
                          </span>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </main>

      {/* Sculpted console bottom dock */}
      <BottomDock
        profile={profile}
        isSignedIn={Boolean(firebaseUser)}
        onOpenProfile={() => setProfileOpen(true)}
        onOpenChannel={handleChannelTileClick}
        onToggleSound={handleToggleSound}
        onToggleClockFormat={handleToggleClockFormat}
      />

      {/* Preview stage overlay */}
      {previewChannel && (
        <ChannelPreviewModal
          channel={previewChannel}
          bestScore={
            previewChannel.isGame
              ? profile.bestScores[previewChannel.id as GameId]
              : undefined
          }
          onBack={() => setPreviewChannelId(null)}
          onStart={handleStartGame}
        />
      )}

      {/* Profile / Account Sync modal */}
      {profileOpen && (
        <ProfileModal
          profile={profile}
          isSignedIn={Boolean(firebaseUser)}
          authBusy={authBusy}
          userEmail={firebaseUser?.email || null}
          onClose={() => setProfileOpen(false)}
          onSignIn={handleSignIn}
          onSignOut={handleSignOut}
          onSaveProfile={handleSaveProfile}
        />
      )}

      {/* Subtle porcelain toast notification */}
      {toast && (
        <div
          role="status"
          className="fixed top-5 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-full bg-white/95 border border-sky-300 shadow-[0_12px_28px_-10px_rgba(14,165,233,0.35)] text-xs font-semibold text-slate-800 flex items-center gap-2 animate-soft-pop"
        >
          <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <BreezeBoxShell />
    </ErrorBoundary>
  );
}
