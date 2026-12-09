import React, { useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  Bot,
  Check,
  ChevronRight,
  Copy,
  Globe2,
  KeyRound,
  ListChecks,
  LogIn,
  LogOut,
  Moon,
  Pencil,
  Plus,
  Share2,
  ShieldAlert,
  ShieldCheck,
  Sun,
  Swords,
  Trash2,
  Users,
  Wifi,
} from 'lucide-react';
import {
  ActiveMatchContext,
  BoardPaletteId,
  BotDifficulty,
  CampaignMap,
  ChessThemeId,
  CustomBoardColors,
  MatchOutcome,
  TeamId,
  UiTheme,
} from './types/game';
import {
  COUNTRIES_BY_ID,
  COUNTRIES_LIST,
  formatArea,
  formatPopulation,
} from './data/countries';
import { CountryFlagBadge } from './data/countryFlags';
import { CHESS_THEMES } from './data/themes';
import {
  createStarterCampaignsForPlayer,
  loadActiveCampaignId,
  loadActiveTheme,
  loadBoardPalette,
  loadCampaigns,
  loadCustomBoardColors,
  loadPlayerPseudo,
  loadUiTheme,
  recordCountryMatchResult,
  resolveRemiseEnJeu,
  saveActiveCampaignId,
  saveActiveTheme,
  saveBoardPalette,
  saveCampaigns,
  saveCustomBoardColors,
  savePlayerPseudo,
  saveUiTheme,
} from './data/campaigns';
import {
  auth,
  formatFirebaseHelpError,
  signInWithGooglePopup,
  signOutFirebase,
  testFirestoreConnection,
} from './firebase';
import {
  createOrOpenLiveMatch,
  fetchLiveMatch,
  joinOnlineCampaignByCode,
  publishCampaignOnline,
  recordOnlineCountryResult,
  requestOnlineRemiseEnJeu,
  resolveOnlineRemiseEnJeu,
  subscribeUserOnlineCampaigns,
} from './data/firestoreService';
import { WorldRiskMap } from './components/WorldRiskMap';
import { CountryListView } from './components/CountryListView';
import { ShootoutTracker } from './components/ShootoutTracker';
import { ThemePickerBar } from './components/ThemePickerBar';
import { BoardColorPicker } from './components/BoardColorPicker';
import { ChessMatchArena } from './components/ChessMatchArena';
import { ChallengeModal } from './components/ChallengeModal';
import { CampaignModal } from './components/CampaignModal';
import { MatchSetupModal } from './components/MatchSetupModal';
import { WelcomeModal } from './components/WelcomeModal';
import {
  FirestoreGuideModal,
  JoinChallengeModal,
} from './components/FirebaseOnlineModals';
import {
  OfflineIndicator,
  PWAInstallButton,
} from './components/PWAInstallControls';

type NavTab = 'map' | 'countries' | 'training' | 'teams';

export function App() {
  const [playerPseudo, setPlayerPseudo] = useState<string>(() => loadPlayerPseudo());
  const [localCampaigns, setLocalCampaigns] = useState<CampaignMap[]>(() =>
    loadCampaigns()
  );
  const [onlineCampaigns, setOnlineCampaigns] = useState<CampaignMap[]>([]);
  const [activeCampaignId, setActiveCampaignId] = useState<string>(() =>
    loadActiveCampaignId(loadCampaigns())
  );
  const [activeTheme, setActiveTheme] = useState<ChessThemeId>(() =>
    loadActiveTheme()
  );
  const [uiTheme, setUiTheme] = useState<UiTheme>(() => loadUiTheme());
  const [boardPaletteId, setBoardPaletteId] = useState<BoardPaletteId>(() =>
    loadBoardPalette()
  );
  const [customBoardColors, setCustomBoardColors] = useState<CustomBoardColors>(() =>
    loadCustomBoardColors()
  );
  const [activeTab, setActiveTab] = useState<NavTab>('map');
  const [selectedCountryId, setSelectedCountryId] = useState<string>('250');

  // Firebase Auth & Cloud state
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [copiedCodeId, setCopiedCodeId] = useState<string | null>(null);

  // Modals & Active Match
  const [showNewCampaignModal, setShowNewCampaignModal] = useState(false);
  const [showJoinModal, setShowJoinModal] = useState(false);
  const [showFirestoreGuideModal, setShowFirestoreGuideModal] = useState(false);
  const [setupMatchCountryId, setSetupMatchCountryId] = useState<string | null>(null);
  const [challengeCountryId, setChallengeCountryId] = useState<string | null>(null);
  const [activeMatch, setActiveMatch] = useState<ActiveMatchContext | null>(null);
  const [editingPseudo, setEditingPseudo] = useState(false);
  const [pseudoDraft, setPseudoDraft] = useState(playerPseudo);

  // Bot training preferences (independent of any campaign map)
  const [trainingDifficulty, setTrainingDifficulty] = useState<BotDifficulty>('tactician');
  const [trainingPlayerColor, setTrainingPlayerColor] = useState<'w' | 'b'>('w');

  // Notice banner
  const [noticeBanner, setNoticeBanner] = useState<string | null>(null);

  useEffect(() => {
    saveUiTheme(uiTheme);
    document.documentElement.classList.toggle('dark', uiTheme === 'dark');
  }, [uiTheme]);

  useEffect(() => {
    saveBoardPalette(boardPaletteId);
  }, [boardPaletteId]);

  useEffect(() => {
    saveCustomBoardColors(customBoardColors);
  }, [customBoardColors]);

  useEffect(() => {
    saveCampaigns(localCampaigns);
  }, [localCampaigns]);

  useEffect(() => {
    if (activeCampaignId) saveActiveCampaignId(activeCampaignId);
  }, [activeCampaignId]);

  useEffect(() => {
    saveActiveTheme(activeTheme);
  }, [activeTheme]);

  // Firebase Auth Readiness Gate + startup connection validation
  useEffect(() => {
    void testFirestoreConnection();
    const unsub = onAuthStateChanged(auth, (user) => {
      setFirebaseUser(user);
      setAuthReady(true);
      if (user?.displayName && !loadPlayerPseudo()) {
        const cleanName = user.displayName.split(' ')[0] || user.displayName;
        savePlayerPseudo(cleanName);
        setPlayerPseudo(cleanName);
        setPseudoDraft(cleanName);
      }
    });
    return () => unsub();
  }, []);

  // Subscribe to user's online Firebase campaigns when signed in
  useEffect(() => {
    if (!authReady || !firebaseUser?.uid) {
      setOnlineCampaigns([]);
      return;
    }
    const unsub = subscribeUserOnlineCampaigns(
      firebaseUser.uid,
      (list) => {
        setOnlineCampaigns(list);
      },
      (err) => {
        setNoticeBanner(formatFirebaseHelpError(err));
      }
    );
    return () => unsub();
  }, [authReady, firebaseUser?.uid]);

  // Merge online Firebase campaigns + local offline campaigns cleanly
  const campaigns = useMemo(() => {
    const onlineIds = new Set(onlineCampaigns.map((c) => c.id));
    const localOnly = localCampaigns.filter((c) => !onlineIds.has(c.id));
    return [...onlineCampaigns, ...localOnly];
  }, [onlineCampaigns, localCampaigns]);

  const activeCampaign = useMemo(
    () => campaigns.find((c) => c.id === activeCampaignId) ?? campaigns[0],
    [campaigns, activeCampaignId]
  );

  const campaignStats = useMemo(() => {
    if (!activeCampaign)
      return { teamACount: 0, teamBCount: 0, contestedCount: 0, totalMatches: 0 };
    let teamACount = 0;
    let teamBCount = 0;
    let contestedCount = 0;
    let totalMatches = 0;
    for (const st of Object.values(activeCampaign.countries)) {
      if (st.occupant === 'teamA') teamACount += 1;
      else if (st.occupant === 'teamB') teamBCount += 1;
      else if (st.history.length > 0 || st.contested) contestedCount += 1;
      totalMatches += st.history.length;
    }
    return { teamACount, teamBCount, contestedCount, totalMatches };
  }, [activeCampaign]);

  const incomingRemisesForCurrentUser = useMemo(() => {
    if (!activeCampaign?.pendingRemises || !firebaseUser?.uid) return [];
    return Object.values(activeCampaign.pendingRemises).filter((remise) => {
      const occConfig =
        remise.occupantTeam === 'teamA'
          ? activeCampaign.teamA
          : activeCampaign.teamB;
      return occConfig.uid === firebaseUser.uid;
    });
  }, [activeCampaign, firebaseUser?.uid]);

  const selectedCountry = COUNTRIES_BY_ID[selectedCountryId] ?? COUNTRIES_LIST[0];
  const selectedCountryState = activeCampaign?.countries[selectedCountry.id];

  const handleToggleUiTheme = () => {
    setUiTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const handleGoogleSignIn = async () => {
    if (authBusy) return;
    setAuthBusy(true);
    try {
      const user = await signInWithGooglePopup();
      const label = user.displayName || user.email || 'Joueur connecté';
      setNoticeBanner(`Connecté à Firebase (echec-et-map) : ${label}`);
    } catch (err) {
      setNoticeBanner(formatFirebaseHelpError(err));
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSignOut = async () => {
    await signOutFirebase();
    setNoticeBanner('Déconnecté de Firebase (vos parties locales restent disponibles).');
  };

  const handleCompleteWelcome = (params: {
    playerPseudo: string;
    opponentPseudo: string;
    opponentIsBot: boolean;
    botDifficulty: BotDifficulty;
    playerColorHex: string;
    opponentColorHex: string;
  }) => {
    savePlayerPseudo(params.playerPseudo);
    setPlayerPseudo(params.playerPseudo);
    setPseudoDraft(params.playerPseudo);

    const starter = createStarterCampaignsForPlayer(
      params.playerPseudo,
      params.opponentPseudo,
      params.opponentIsBot,
      params.botDifficulty,
      params.playerColorHex,
      params.opponentColorHex
    );
    setLocalCampaigns(starter);
    setActiveCampaignId(starter[0].id);
  };

  const handleSavePseudo = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = pseudoDraft.trim();
    if (!clean) return;
    savePlayerPseudo(clean);
    setPlayerPseudo(clean);
    setEditingPseudo(false);
    setNoticeBanner(`Pseudo mis à jour : ${clean}`);
  };

  const handleCreateCampaign = async (
    newCamp: CampaignMap,
    publishOnline: boolean
  ) => {
    if (publishOnline && firebaseUser) {
      try {
        const published = await publishCampaignOnline(
          newCamp,
          firebaseUser.uid,
          playerPseudo
        );
        setActiveCampaignId(published.id);
        setShowNewCampaignModal(false);
        setActiveTab('map');
        setNoticeBanner(
          `Challenge en ligne créé ! Partagez le code « ${published.joinCode} » à votre adversaire.`
        );
      } catch (err) {
        throw new Error(formatFirebaseHelpError(err));
      }
      return;
    }

    setLocalCampaigns((prev) => [newCamp, ...prev]);
    setActiveCampaignId(newCamp.id);
    setShowNewCampaignModal(false);
    setActiveTab('map');
    setNoticeBanner(`Nouveau challenge créé : ${newCamp.name}`);
  };

  const handlePublishExistingCampaign = async (camp: CampaignMap) => {
    if (!firebaseUser) {
      setNoticeBanner('Connectez-vous avec Google pour partager un challenge en ligne.');
      return;
    }
    try {
      const published = await publishCampaignOnline(
        camp,
        firebaseUser.uid,
        playerPseudo
      );
      setLocalCampaigns((prev) => prev.filter((c) => c.id !== camp.id));
      setActiveCampaignId(published.id);
      setNoticeBanner(
        `Challenge publié sur Firebase ! Code à partager : ${published.joinCode}`
      );
    } catch (err) {
      setNoticeBanner(formatFirebaseHelpError(err));
    }
  };

  const handleJoinByCode = async (code: string) => {
    if (!firebaseUser) {
      throw new Error('Veuillez d’abord vous connecter avec Google.');
    }
    try {
      const joined = await joinOnlineCampaignByCode(
        code,
        firebaseUser.uid,
        playerPseudo || firebaseUser.displayName || 'Adversaire'
      );
      setActiveCampaignId(joined.id);
      setActiveTab('map');
      setNoticeBanner(`Vous avez rejoint le challenge « ${joined.name} » !`);
    } catch (err) {
      throw new Error(formatFirebaseHelpError(err));
    }
  };

  const handleCopyJoinCode = async (camp: CampaignMap) => {
    if (!camp.joinCode) return;
    try {
      await navigator.clipboard.writeText(camp.joinCode);
      setCopiedCodeId(camp.id);
      window.setTimeout(() => setCopiedCodeId(null), 2200);
    } catch {
      setNoticeBanner(`Code d’invitation : ${camp.joinCode}`);
    }
  };

  const handleDeleteCampaign = (id: string) => {
    if (campaigns.length <= 1) return;
    const remaining = localCampaigns.filter((c) => c.id !== id);
    setLocalCampaigns(remaining);
    if (activeCampaignId === id && campaigns.find((c) => c.id !== id)) {
      setActiveCampaignId(campaigns.find((c) => c.id !== id)!.id);
    }
  };

  const handleLaunchCampaignMatch = async (params: {
    whiteTeam: TeamId;
    playerWhiteName: string;
    playerBlackName: string;
  }) => {
    if (!activeCampaign || !setupMatchCountryId) return;
    const blackTeam: TeamId = params.whiteTeam === 'teamA' ? 'teamB' : 'teamA';
    const botSide = activeCampaign.teamB.isBot
      ? params.whiteTeam === 'teamB'
        ? 'w'
        : 'b'
      : null;

    if (activeCampaign.isOnline && !activeCampaign.teamB.isBot) {
      try {
        const live = await createOrOpenLiveMatch({
          campaign: activeCampaign,
          countryId: setupMatchCountryId,
          whiteTeam: params.whiteTeam,
          playerWhiteName: params.playerWhiteName,
          playerBlackName: params.playerBlackName,
        });
        const myUid = firebaseUser?.uid;
        let localControlledColor: 'w' | 'b' | 'both' = 'both';
        if (myUid) {
          if (live.whiteUid === myUid && live.blackUid !== myUid) {
            localControlledColor = 'w';
          } else if (live.blackUid === myUid && live.whiteUid !== myUid) {
            localControlledColor = 'b';
          }
        }
        setActiveMatch({
          mode: 'campaign',
          campaignId: activeCampaign.id,
          countryId: setupMatchCountryId,
          whiteTeam: live.whiteTeam,
          blackTeam: live.blackTeam,
          playerWhiteName: live.whiteName,
          playerBlackName: live.blackName,
          botSide: null,
          botDifficulty: activeCampaign.teamB.botDifficulty,
          liveMatchId: live.id,
          localControlledColor,
        });
        setSetupMatchCountryId(null);
      } catch (err) {
        setNoticeBanner(formatFirebaseHelpError(err));
      }
      return;
    }

    setActiveMatch({
      mode: 'campaign',
      campaignId: activeCampaign.id,
      countryId: setupMatchCountryId,
      whiteTeam: params.whiteTeam,
      blackTeam,
      playerWhiteName: params.playerWhiteName,
      playerBlackName: params.playerBlackName,
      botSide,
      botDifficulty: activeCampaign.teamB.botDifficulty,
    });
    setSetupMatchCountryId(null);
  };

  const handleJoinActiveLiveMatch = async (countryId: string) => {
    if (!activeCampaign?.activeMatchIds?.[countryId]) return;
    const matchId = activeCampaign.activeMatchIds[countryId];
    try {
      const live = await fetchLiveMatch(matchId);
      if (!live) {
        setNoticeBanner('Cette partie en direct est déjà terminée.');
        return;
      }
      const myUid = firebaseUser?.uid;
      let localControlledColor: 'w' | 'b' | 'both' = 'both';
      if (myUid) {
        if (live.whiteUid === myUid && live.blackUid !== myUid) {
          localControlledColor = 'w';
        } else if (live.blackUid === myUid && live.whiteUid !== myUid) {
          localControlledColor = 'b';
        }
      }
      setActiveMatch({
        mode: 'campaign',
        campaignId: activeCampaign.id,
        countryId,
        whiteTeam: live.whiteTeam,
        blackTeam: live.blackTeam,
        playerWhiteName: live.whiteName,
        playerBlackName: live.blackName,
        botSide: null,
        botDifficulty: activeCampaign.teamB.botDifficulty,
        liveMatchId: live.id,
        localControlledColor,
      });
    } catch (err) {
      setNoticeBanner(formatFirebaseHelpError(err));
    }
  };

  const handleStartTrainingMatch = (
    diff: BotDifficulty = trainingDifficulty,
    playerCol: 'w' | 'b' = trainingPlayerColor
  ) => {
    setTrainingDifficulty(diff);
    setTrainingPlayerColor(playerCol);
    const botSide: 'w' | 'b' = playerCol === 'w' ? 'b' : 'w';
    const me = playerPseudo || 'Vous';
    setActiveMatch({
      mode: 'training',
      whiteTeam: playerCol === 'w' ? 'teamA' : 'teamB',
      blackTeam: playerCol === 'w' ? 'teamB' : 'teamA',
      playerWhiteName: playerCol === 'w' ? me : `Bot (${diff})`,
      playerBlackName: playerCol === 'b' ? me : `Bot (${diff})`,
      botSide,
      botDifficulty: diff,
    });
  };

  const handleMatchFinished = (
    outcome: MatchOutcome,
    reason: string,
    movesCount: number
  ) => {
    if (!activeMatch || activeMatch.mode !== 'campaign') return;
    if (!activeMatch.campaignId || !activeMatch.countryId) return;

    const targetCamp = campaigns.find((c) => c.id === activeMatch.campaignId);
    if (targetCamp?.isOnline) {
      // Only one player (or the finishing player) writes the result atomically if not yet recorded
      const isWinnerOrFirst =
        !activeMatch.liveMatchId ||
        activeMatch.localControlledColor === 'both' ||
        (outcome === 'teamA' &&
          ((activeMatch.whiteTeam === 'teamA' &&
            activeMatch.localControlledColor === 'w') ||
            (activeMatch.blackTeam === 'teamA' &&
              activeMatch.localControlledColor === 'b'))) ||
        (outcome === 'teamB' &&
          ((activeMatch.whiteTeam === 'teamB' &&
            activeMatch.localControlledColor === 'w') ||
            (activeMatch.blackTeam === 'teamB' &&
              activeMatch.localControlledColor === 'b'))) ||
        outcome === 'draw';

      // Avoid double writes from both clients: white client commits draw/finished when online
      const shouldCommitOnline =
        !activeMatch.liveMatchId ||
        activeMatch.localControlledColor === 'both' ||
        (outcome === 'draw'
          ? activeMatch.localControlledColor === 'w'
          : isWinnerOrFirst);

      if (shouldCommitOnline) {
        void recordOnlineCountryResult(
          activeMatch.campaignId,
          activeMatch.countryId,
          outcome,
          {
            reason,
            movesCount,
            whiteTeam: activeMatch.whiteTeam,
            themeId: activeTheme,
            playerWhite: activeMatch.playerWhiteName,
            playerBlack: activeMatch.playerBlackName,
          }
        ).catch((err) => {
          setNoticeBanner(formatFirebaseHelpError(err));
        });
      }
      return;
    }

    setLocalCampaigns((prev) =>
      prev.map((camp) => {
        if (camp.id !== activeMatch.campaignId) return camp;
        return recordCountryMatchResult(camp, activeMatch.countryId!, outcome, {
          reason,
          movesCount,
          whiteTeam: activeMatch.whiteTeam,
          themeId: activeTheme,
          playerWhite: activeMatch.playerWhiteName,
          playerBlack: activeMatch.playerBlackName,
        });
      })
    );
  };

  const handleSendRemoteRemiseRequest = async (requesterTeam: TeamId) => {
    if (!activeCampaign || !challengeCountryId || !firebaseUser) return;
    const countryState = activeCampaign.countries[challengeCountryId];
    if (!countryState?.occupant) return;
    const requesterName =
      requesterTeam === 'teamA'
        ? activeCampaign.teamA.name
        : activeCampaign.teamB.name;

    try {
      await requestOnlineRemiseEnJeu(
        activeCampaign.id,
        challengeCountryId,
        requesterTeam,
        requesterName,
        firebaseUser.uid,
        countryState.occupant
      );
      setChallengeCountryId(null);
      setNoticeBanner('Demande de remise en jeu envoyée à l’occupant !');
    } catch (err) {
      setNoticeBanner(formatFirebaseHelpError(err));
    }
  };

  const handleResolveChallenge = (
    requesterTeam: TeamId,
    decision: 'accepted' | 'refused',
    note: string
  ) => {
    if (!activeCampaign || !challengeCountryId) return;
    const countryState = activeCampaign.countries[challengeCountryId];

    if (activeCampaign.isOnline && countryState?.occupant) {
      void resolveOnlineRemiseEnJeu(
        activeCampaign.id,
        challengeCountryId,
        requesterTeam,
        countryState.occupant,
        decision,
        note
      )
        .then(() => {
          setChallengeCountryId(null);
          setNoticeBanner(note);
        })
        .catch((err) => {
          setNoticeBanner(formatFirebaseHelpError(err));
        });
      return;
    }

    setLocalCampaigns((prev) =>
      prev.map((camp) =>
        camp.id === activeCampaign.id
          ? resolveRemiseEnJeu(camp, challengeCountryId, requesterTeam, decision, note)
          : camp
      )
    );
    setChallengeCountryId(null);
    setNoticeBanner(note);
  };

  const handleAddTeamMember = (team: TeamId, memberName: string) => {
    const clean = memberName.trim();
    if (!clean || !activeCampaign) return;
    setLocalCampaigns((prev) =>
      prev.map((camp) => {
        if (camp.id !== activeCampaign.id) return camp;
        const target = camp[team];
        if (target.members.includes(clean)) return camp;
        return {
          ...camp,
          [team]: { ...target, members: [...target.members, clean] },
        };
      })
    );
  };

  const handleRemoveTeamMember = (team: TeamId, memberName: string) => {
    if (!activeCampaign) return;
    setLocalCampaigns((prev) =>
      prev.map((camp) => {
        if (camp.id !== activeCampaign.id) return camp;
        const target = camp[team];
        if (target.members.length <= 1) return camp;
        return {
          ...camp,
          [team]: {
            ...target,
            members: target.members.filter((m) => m !== memberName),
          },
        };
      })
    );
  };

  const challengeTargetCountry = challengeCountryId
    ? COUNTRIES_BY_ID[challengeCountryId]
    : undefined;
  const challengeTargetState =
    challengeTargetCountry && activeCampaign
      ? activeCampaign.countries[challengeTargetCountry.id]
      : undefined;

  const needsOnboarding = !playerPseudo || campaigns.length === 0;
  const activeLiveMatchOnSelected =
    activeCampaign?.isOnline && activeCampaign.activeMatchIds?.[selectedCountry.id];

  return (
    <div className="min-h-screen bg-[#F4F6FA] dark:bg-[#0B111E] text-slate-900 dark:text-slate-100 flex flex-col transition-colors">
      {/* Top Bar Contract: strictly 3 zones separated by gap-8 */}
      <header className="border-b border-slate-200 dark:border-slate-800/90 bg-white/95 dark:bg-[#0B111E]/95 sticky top-0 z-40 backdrop-blur-xs">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between gap-8">
          {/* Zone 1: Single text element Brand Wordmark */}
          <button
            type="button"
            onClick={() => {
              setActiveMatch(null);
              setActiveTab('map');
            }}
            className="font-display text-lg sm:text-xl font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0 text-left focus:outline-none"
          >
            Échecs &amp; Conquête
          </button>

          {/* Zone 2: 4 clean single-line navigation links */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
            {(
              [
                { id: 'map', label: 'Carte du Monde' },
                { id: 'countries', label: 'Liste des Pays' },
                { id: 'training', label: 'Entraînement Bot' },
                { id: 'teams', label: 'Challenges & Équipes' },
              ] as const
            ).map((item) => {
              const active = !activeMatch && activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    if (item.id === 'training') {
                      handleStartTrainingMatch(trainingDifficulty, trainingPlayerColor);
                    } else {
                      setActiveMatch(null);
                    }
                    setActiveTab(item.id);
                  }}
                  className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                    active || (activeMatch?.mode === 'training' && item.id === 'training')
                      ? 'border-amber-500 dark:border-amber-400 text-slate-900 dark:text-white'
                      : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Primary action + PWA install prompt */}
          <div className="flex items-center gap-2 shrink-0">
            <PWAInstallButton />
            <button
              type="button"
              onClick={() => setShowNewCampaignModal(true)}
              className="px-4 py-2 text-xs font-semibold text-slate-950 bg-amber-500 rounded-lg hover:bg-amber-400 transition-colors whitespace-nowrap shrink-0"
            >
              Nouveau Challenge
            </button>
          </div>
        </div>

        {/* Mobile Nav Bar */}
        <div className="md:hidden border-t border-slate-200 dark:border-slate-800/80 px-4 py-2 flex items-center gap-3 overflow-x-auto text-xs font-medium">
          {(
            [
              { id: 'map', label: 'Carte' },
              { id: 'countries', label: 'Pays' },
              { id: 'training', label: 'Bot' },
              { id: 'teams', label: 'Challenges' },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                if (item.id === 'training') {
                  handleStartTrainingMatch(trainingDifficulty, trainingPlayerColor);
                } else {
                  setActiveMatch(null);
                }
                setActiveTab(item.id);
              }}
              className={`px-2.5 py-1 rounded-md whitespace-nowrap shrink-0 ${
                activeTab === item.id && !activeMatch
                  ? 'bg-slate-200 dark:bg-slate-800 text-amber-700 dark:text-amber-300'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-[1400px] w-full mx-auto px-4 sm:px-6 py-6 space-y-6">
        {noticeBanner && (
          <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 flex items-center justify-between gap-4 text-xs text-amber-900 dark:text-amber-100">
            <span>{noticeBanner}</span>
            <button
              type="button"
              onClick={() => setNoticeBanner(null)}
              className="text-amber-700 dark:text-amber-300 hover:text-slate-900 dark:hover:text-white font-medium shrink-0"
            >
              Fermer
            </button>
          </div>
        )}

        {/* Incoming Remote Remise en Jeu Alert */}
        {!activeMatch && incomingRemisesForCurrentUser.length > 0 && (
          <div className="rounded-xl border border-amber-400 bg-amber-50 dark:bg-amber-950/40 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-xs text-amber-950 dark:text-amber-100">
              <ShieldAlert className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
              <span>
                <strong>
                  {incomingRemisesForCurrentUser[0].requesterName}
                </strong>{' '}
                demande la remise en jeu de{' '}
                <strong>
                  {COUNTRIES_BY_ID[incomingRemisesForCurrentUser[0].countryId]
                    ?.nameFr ?? incomingRemisesForCurrentUser[0].countryId}
                </strong>
                .
              </span>
            </div>
            <button
              type="button"
              onClick={() =>
                setChallengeCountryId(incomingRemisesForCurrentUser[0].countryId)
              }
              className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-semibold"
            >
              Répondre au défi
            </button>
          </div>
        )}

        {activeMatch ? (
          <ChessMatchArena
            context={activeMatch}
            campaign={
              activeMatch.mode === 'campaign'
                ? campaigns.find((c) => c.id === activeMatch.campaignId)
                : undefined
            }
            themeId={activeTheme}
            boardPaletteId={boardPaletteId}
            customBoardColors={customBoardColors}
            uiTheme={uiTheme}
            onToggleUiTheme={handleToggleUiTheme}
            onChangeTheme={setActiveTheme}
            onSelectBoardPalette={setBoardPaletteId}
            onChangeCustomBoardColors={setCustomBoardColors}
            onMatchFinished={handleMatchFinished}
            onExitArena={() => setActiveMatch(null)}
            onChangeBotSettings={
              activeMatch.mode === 'training'
                ? (diff, playerCol) => handleStartTrainingMatch(diff, playerCol)
                : undefined
            }
          />
        ) : (
          <>
            {/* Multi-Challenge Switcher & Workspace Toolbar */}
            {activeCampaign && activeTab !== 'training' && (
              <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/55 p-4 space-y-3 shadow-xs dark:shadow-none">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600 dark:text-slate-400">
                    <span>
                      Pseudo :{' '}
                      <strong className="text-slate-900 dark:text-slate-100">
                        {playerPseudo}
                      </strong>
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setPseudoDraft(playerPseudo);
                        setEditingPseudo((v) => !v);
                      }}
                      className="inline-flex items-center gap-1 text-amber-600 dark:text-amber-400 hover:text-amber-500 dark:hover:text-amber-300 font-medium"
                    >
                      <Pencil className="w-3 h-3" />
                      <span>Modifier</span>
                    </button>

                    <span className="text-slate-300 dark:text-slate-700">|</span>

                    {/* Firebase Account & Online Controls */}
                    {firebaseUser ? (
                      <div className="inline-flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400 font-medium">
                          <Wifi className="w-3.5 h-3.5" />
                          <span>
                            {firebaseUser.displayName || firebaseUser.email}
                          </span>
                        </span>
                        <button
                          type="button"
                          onClick={() => setShowJoinModal(true)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-emerald-600 hover:bg-emerald-500 text-white font-semibold transition-colors"
                        >
                          <KeyRound className="w-3 h-3" />
                          <span>Rejoindre par code</span>
                        </button>
                        <button
                          type="button"
                          onClick={handleSignOut}
                          title="Se déconnecter"
                          className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300"
                        >
                          <LogOut className="w-3 h-3" />
                          <span>Déconnexion</span>
                        </button>
                      </div>
                    ) : (
                      <div className="inline-flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          disabled={authBusy}
                          onClick={handleGoogleSignIn}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-950 font-semibold hover:opacity-90 disabled:opacity-50 transition-opacity"
                        >
                          <LogIn className="w-3.5 h-3.5" />
                          <span>
                            {authBusy
                              ? 'Connexion...'
                              : 'Connexion Google (Jeu en ligne)'}
                          </span>
                        </button>
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={() => setShowFirestoreGuideModal(true)}
                      className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white underline underline-offset-2"
                    >
                      <ShieldCheck className="w-3.5 h-3.5" />
                      <span>Config Firebase</span>
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    {/* Light / Dark Mode Switcher */}
                    <div
                      role="group"
                      aria-label="Apparence de l'application"
                      className="inline-flex items-center rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-950 p-0.5 text-xs"
                    >
                      <button
                        type="button"
                        onClick={() => setUiTheme('light')}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md font-medium transition-colors ${
                          uiTheme === 'light'
                            ? 'bg-white text-slate-900 shadow-xs'
                            : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                        }`}
                      >
                        <Sun className="w-3.5 h-3.5 text-amber-500" />
                        <span>Clair</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setUiTheme('dark')}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md font-medium transition-colors ${
                          uiTheme === 'dark'
                            ? 'bg-slate-800 text-white shadow-xs'
                            : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                        }`}
                      >
                        <Moon className="w-3.5 h-3.5 text-sky-400" />
                        <span>Sombre</span>
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        handleStartTrainingMatch(trainingDifficulty, trainingPlayerColor)
                      }
                      className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 text-xs font-medium transition-colors"
                    >
                      <Bot className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                      <span>S’entraîner contre le Bot</span>
                    </button>
                  </div>
                </div>

                {editingPseudo && (
                  <form
                    onSubmit={handleSavePseudo}
                    className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-200 dark:border-slate-800"
                  >
                    <input
                      type="text"
                      value={pseudoDraft}
                      onChange={(e) => setPseudoDraft(e.target.value)}
                      placeholder="Votre nouveau pseudo..."
                      className="px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-amber-500"
                    />
                    <button
                      type="submit"
                      className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-semibold"
                    >
                      Enregistrer
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingPseudo(false)}
                      className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs"
                    >
                      Annuler
                    </button>
                  </form>
                )}

                {/* 1-Click Switch Between Opponent Challenges + Invite Code */}
                <div className="pt-2 border-t border-slate-200 dark:border-slate-800/80 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-medium text-slate-500 dark:text-slate-400 mr-1">
                      Mes challenges :
                    </span>
                    {campaigns.map((camp) => {
                      const isSelected = camp.id === activeCampaign.id;
                      const countA = Object.values(camp.countries).filter(
                        (c) => c.occupant === 'teamA'
                      ).length;
                      const countB = Object.values(camp.countries).filter(
                        (c) => c.occupant === 'teamB'
                      ).length;

                      return (
                        <button
                          key={camp.id}
                          type="button"
                          onClick={() => setActiveCampaignId(camp.id)}
                          className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap shrink-0 ${
                            isSelected
                              ? 'bg-amber-500/10 dark:bg-slate-800 border-amber-500 dark:border-amber-400 text-slate-900 dark:text-white shadow-xs'
                              : 'bg-slate-50 dark:bg-slate-950/60 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-slate-400 dark:hover:border-slate-600 hover:text-slate-900 dark:hover:text-white'
                          }`}
                        >
                          {camp.isOnline && (
                            <Wifi className="w-3 h-3 text-emerald-500 shrink-0" />
                          )}
                          <span
                            className="w-2 h-2 rounded-full shrink-0"
                            style={{ backgroundColor: camp.teamA.colorHex }}
                          />
                          <span>{camp.teamA.name}</span>
                          <span className="text-slate-400 dark:text-slate-500">vs</span>
                          <span
                            className="w-2 h-2 rounded-full shrink-0"
                            style={{ backgroundColor: camp.teamB.colorHex }}
                          />
                          <span>{camp.teamB.name}</span>
                          <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400 ml-1">
                            ({countA}–{countB})
                          </span>
                        </button>
                      );
                    })}

                    <button
                      type="button"
                      onClick={() => setShowNewCampaignModal(true)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium border border-dashed border-slate-300 dark:border-slate-700 text-amber-700 dark:text-amber-300 hover:border-amber-500 dark:hover:border-amber-400 hover:bg-amber-500/5 dark:hover:bg-slate-800/50 transition-colors whitespace-nowrap shrink-0"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Ajouter un adversaire</span>
                    </button>
                  </div>

                  {/* Share / Invite Code for Active Challenge */}
                  <div className="flex items-center gap-2 shrink-0">
                    {activeCampaign.isOnline && activeCampaign.joinCode ? (
                      <button
                        type="button"
                        onClick={() => handleCopyJoinCode(activeCampaign)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 text-xs font-medium"
                      >
                        {copiedCodeId === activeCampaign.id ? (
                          <Check className="w-3.5 h-3.5" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                        <span>
                          Code :{' '}
                          <strong className="font-mono tracking-wider">
                            {activeCampaign.joinCode}
                          </strong>
                        </span>
                      </button>
                    ) : (
                      firebaseUser &&
                      !activeCampaign.teamB.isBot && (
                        <button
                          type="button"
                          onClick={() => handlePublishExistingCampaign(activeCampaign)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-medium transition-colors"
                        >
                          <Share2 className="w-3.5 h-3.5 text-emerald-500" />
                          <span>Partager en ligne</span>
                        </button>
                      )
                    )}
                  </div>
                </div>
              </section>
            )}

            {/* TAB 1: WORLD RISK MAP + SELECTED COUNTRY PANEL */}
            {activeTab === 'map' && activeCampaign && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
                  {/* Left: Interactive World Map */}
                  <div className="xl:col-span-8">
                    <WorldRiskMap
                      campaign={activeCampaign}
                      selectedCountryId={selectedCountryId}
                      uiTheme={uiTheme}
                      onSelectCountry={(id) => setSelectedCountryId(id)}
                    />
                  </div>

                  {/* Right: Selected Country Inspector */}
                  <aside className="xl:col-span-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/75 p-5 space-y-5 shadow-xs dark:shadow-none">
                    <div className="space-y-2">
                      <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                        {selectedCountry.continent} · {selectedCountry.sizeTierLabel}
                      </div>
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <CountryFlagBadge
                            countryId={selectedCountry.id}
                            className="w-6 h-4 shrink-0"
                          />
                          <h2 className="text-xl font-bold text-slate-900 dark:text-white truncate">
                            {selectedCountry.nameFr}
                          </h2>
                        </div>
                        <span className="font-mono text-sm font-bold text-amber-600 dark:text-amber-400 tabular-nums shrink-0">
                          {selectedCountry.requiredWins}{' '}
                          {selectedCountry.requiredWins > 1 ? 'victoires' : 'victoire'}
                        </span>
                      </div>

                      {/* Population & Area Info Strip */}
                      <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-200 dark:border-slate-800/80 text-xs">
                        <div>
                          <div className="text-slate-500 dark:text-slate-400">Population</div>
                          <div className="font-mono font-semibold text-slate-900 dark:text-slate-100 tabular-nums mt-0.5">
                            {formatPopulation(selectedCountry.population)}
                          </div>
                        </div>
                        <div>
                          <div className="text-slate-500 dark:text-slate-400">Superficie</div>
                          <div className="font-mono font-semibold text-slate-900 dark:text-slate-100 tabular-nums mt-0.5">
                            {formatArea(selectedCountry.areaKm2)}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Occupant Status */}
                    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/70 p-4 space-y-2">
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        Statut d’occupation
                      </div>
                      {selectedCountryState?.occupant ? (
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className="text-sm font-bold"
                            style={{
                              color:
                                selectedCountryState.occupant === 'teamA'
                                  ? activeCampaign.teamA.colorHex
                                  : activeCampaign.teamB.colorHex,
                            }}
                          >
                            Conquis par{' '}
                            {selectedCountryState.occupant === 'teamA'
                              ? activeCampaign.teamA.name
                              : activeCampaign.teamB.name}
                          </span>
                        </div>
                      ) : selectedCountryState?.contested ? (
                        <div className="text-sm font-semibold text-amber-600 dark:text-amber-300">
                          Remis en jeu — Duel ouvert !
                        </div>
                      ) : (
                        <div className="text-sm font-medium text-slate-700 dark:text-slate-200">
                          Territoire libre — À conquérir
                        </div>
                      )}

                      {selectedCountryState?.lastChallengeNote && (
                        <p className="text-xs text-slate-500 dark:text-slate-400 pt-1 border-t border-slate-200 dark:border-slate-800/80">
                          {selectedCountryState.lastChallengeNote}
                        </p>
                      )}
                    </div>

                    {/* Visual Match Scoreboard */}
                    <ShootoutTracker
                      country={selectedCountry}
                      countryState={selectedCountryState}
                      campaign={activeCampaign}
                    />

                    {/* Primary Action */}
                    <div className="pt-2 space-y-2.5">
                      {activeLiveMatchOnSelected && (
                        <button
                          type="button"
                          onClick={() => handleJoinActiveLiveMatch(selectedCountry.id)}
                          className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold transition-colors"
                        >
                          <Wifi className="w-4 h-4" />
                          <span>Rejoindre la partie en direct</span>
                        </button>
                      )}

                      {selectedCountryState?.occupant ? (
                        <button
                          type="button"
                          onClick={() => setChallengeCountryId(selectedCountry.id)}
                          className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-amber-50 dark:bg-slate-800 hover:bg-amber-100 dark:hover:bg-slate-700 border border-amber-400 dark:border-amber-500/40 text-amber-800 dark:text-amber-300 text-sm font-semibold transition-colors"
                        >
                          <ShieldAlert className="w-4 h-4" />
                          <span>Demander la remise en jeu</span>
                        </button>
                      ) : (
                        !activeLiveMatchOnSelected && (
                          <button
                            type="button"
                            onClick={() => setSetupMatchCountryId(selectedCountry.id)}
                            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-sm font-semibold transition-colors"
                          >
                            <Swords className="w-4 h-4" />
                            <span>Jouer une partie pour ce pays</span>
                          </button>
                        )
                      )}

                      <button
                        type="button"
                        onClick={() => setActiveTab('countries')}
                        className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/70 transition-colors"
                      >
                        <ListChecks className="w-3.5 h-3.5" />
                        <span>Voir la liste complète des {COUNTRIES_LIST.length} pays</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </aside>
                </div>

                {/* Independent Chess Style & Board Colors Showcase */}
                <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/45 p-5 space-y-5 shadow-xs dark:shadow-none">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <div>
                      <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                        Styles d’Échiquier &amp; Couleurs du Plateau
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Choisissez votre style graphique (Love Is War, Hazbin Hotel, Pokémon, Hollow Knight, Classique ou Cartographe) et personnalisez les couleurs des cases indépendamment de votre adversaire.
                      </p>
                    </div>
                    <span className="text-xs text-amber-700 dark:text-amber-300 font-medium">
                      Style actif : {CHESS_THEMES[activeTheme].name}
                    </span>
                  </div>

                  <ThemePickerBar
                    activeTheme={activeTheme}
                    onSelectTheme={setActiveTheme}
                  />

                  <div className="pt-4 border-t border-slate-200 dark:border-slate-800">
                    <BoardColorPicker
                      paletteId={boardPaletteId}
                      customColors={customBoardColors}
                      onSelectPalette={setBoardPaletteId}
                      onChangeCustomColors={setCustomBoardColors}
                    />
                  </div>
                </section>
              </div>
            )}

            {/* TAB 2: ALL COUNTRIES LIST */}
            {activeTab === 'countries' && activeCampaign && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
                      Liste des Pays du Monde
                    </h1>
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                      Consultez la population, la superficie et le nombre de victoires requises (1 à 10) de chaque territoire.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab('map')}
                    className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 text-xs font-medium"
                  >
                    <Globe2 className="w-4 h-4" />
                    <span>Voir sur la carte</span>
                  </button>
                </div>

                <CountryListView
                  campaign={activeCampaign}
                  selectedCountryId={selectedCountryId}
                  onSelectAndInspect={(id) => {
                    setSelectedCountryId(id);
                    setActiveTab('map');
                  }}
                  onStartMatch={(id) => {
                    setSelectedCountryId(id);
                    setSetupMatchCountryId(id);
                  }}
                  onRequestChallenge={(id) => {
                    setSelectedCountryId(id);
                    setChallengeCountryId(id);
                  }}
                />
              </div>
            )}

            {/* TAB 4: CHALLENGES, TEAMS & LOG */}
            {activeTab === 'teams' && activeCampaign && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
                      Challenges, Équipes &amp; Journal des Défis
                    </h1>
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                      Basculez entre vos différents adversaires, gérez les coéquipiers et suivez les demandes de remise en jeu.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {(['teamA', 'teamB'] as const).map((teamKey) => {
                    const team = activeCampaign[teamKey];
                    return (
                      <TeamRosterCard
                        key={teamKey}
                        title={teamKey === 'teamA' ? 'Votre camp' : 'Camp adverse'}
                        team={team}
                        conqueredCount={
                          teamKey === 'teamA'
                            ? campaignStats.teamACount
                            : campaignStats.teamBCount
                        }
                        readOnly={Boolean(activeCampaign.isOnline)}
                        onAddMember={(name) => handleAddTeamMember(teamKey, name)}
                        onRemoveMember={(name) => handleRemoveTeamMember(teamKey, name)}
                      />
                    );
                  })}
                </div>

                <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 p-5 space-y-4 shadow-xs dark:shadow-none">
                  <div className="flex items-center justify-between">
                    <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                      Historique des remises en jeu
                    </h2>
                    <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                      {activeCampaign.challenges.length}{' '}
                      {activeCampaign.challenges.length > 1 ? 'demandes' : 'demande'}
                    </span>
                  </div>
                  {activeCampaign.challenges.length === 0 ? (
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                      Aucune demande de remise en jeu enregistrée sur cette carte. Cliquez sur un pays occupé pour défier son occupant.
                    </p>
                  ) : (
                    <div className="divide-y divide-slate-200 dark:divide-slate-800">
                      {activeCampaign.challenges.map((ch) => {
                        const cInfo = COUNTRIES_BY_ID[ch.countryId];
                        const reqTeam =
                          ch.requesterTeam === 'teamA'
                            ? activeCampaign.teamA
                            : activeCampaign.teamB;
                        const occTeam =
                          ch.occupantTeam === 'teamA'
                            ? activeCampaign.teamA
                            : activeCampaign.teamB;
                        return (
                          <div
                            key={ch.id}
                            className="py-3 flex flex-wrap items-center justify-between gap-3 text-sm"
                          >
                            <div>
                              <div className="font-medium text-slate-900 dark:text-slate-100 flex items-center gap-2">
                                {cInfo && (
                                  <CountryFlagBadge
                                    countryId={cInfo.id}
                                    className="w-4 h-3 shrink-0"
                                  />
                                )}
                                <span>
                                  {cInfo?.nameFr ?? ch.countryId} · demandé par{' '}
                                  <span style={{ color: reqTeam.colorHex }}>
                                    {reqTeam.name}
                                  </span>{' '}
                                  à{' '}
                                  <span style={{ color: occTeam.colorHex }}>
                                    {occTeam.name}
                                  </span>
                                </span>
                              </div>
                              {ch.note && (
                                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                                  {ch.note}
                                </p>
                              )}
                            </div>
                            <span
                              className={`text-xs font-semibold ${
                                ch.status === 'accepted'
                                  ? 'text-emerald-600 dark:text-emerald-400'
                                  : 'text-rose-600 dark:text-rose-400'
                              }`}
                            >
                              {ch.status === 'accepted'
                                ? 'Accepté (Remis en jeu)'
                                : 'Refusé'}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </section>

                <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 p-5 space-y-4 shadow-xs dark:shadow-none">
                  <div className="flex items-center justify-between">
                    <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                      Tous vos challenges ({campaigns.length})
                    </h2>
                    <button
                      type="button"
                      onClick={() => setShowNewCampaignModal(true)}
                      className="text-xs font-semibold text-amber-600 dark:text-amber-400 hover:text-amber-500 dark:hover:text-amber-300"
                    >
                      + Nouveau challenge
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {campaigns.map((camp) => {
                      const isCurrent = camp.id === activeCampaign.id;
                      const countA = Object.values(camp.countries).filter(
                        (c) => c.occupant === 'teamA'
                      ).length;
                      const countB = Object.values(camp.countries).filter(
                        (c) => c.occupant === 'teamB'
                      ).length;
                      return (
                        <div
                          key={camp.id}
                          className={`rounded-xl border p-4 flex flex-col justify-between gap-3 ${
                            isCurrent
                              ? 'border-amber-500 dark:border-amber-400 bg-amber-500/5 dark:bg-slate-800/70'
                              : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60'
                          }`}
                        >
                          <div>
                            <div className="flex items-center justify-between gap-2">
                              <div className="font-semibold text-slate-900 dark:text-white text-sm">
                                {camp.name}
                              </div>
                              {camp.isOnline && (
                                <span className="text-[11px] font-mono text-emerald-600 dark:text-emerald-400">
                                  {camp.joinCode || 'En ligne'}
                                </span>
                              )}
                            </div>
                            <div className="text-xs text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
                              {camp.teamA.name} ({countA}) vs {camp.teamB.name} ({countB})
                            </div>
                          </div>
                          <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
                            <button
                              type="button"
                              onClick={() => {
                                setActiveCampaignId(camp.id);
                                setActiveTab('map');
                              }}
                              className="text-xs font-medium text-amber-700 dark:text-amber-300 hover:text-amber-600 dark:hover:text-amber-200"
                            >
                              {isCurrent ? 'Challenge actif' : 'Basculer sur ce challenge'}
                            </button>
                            {!camp.isOnline && campaigns.length > 1 && (
                              <button
                                type="button"
                                onClick={() => handleDeleteCampaign(camp.id)}
                                aria-label="Supprimer le challenge"
                                className="p-1 text-slate-400 hover:text-rose-500 dark:text-slate-500 dark:hover:text-rose-400"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>
              </div>
            )}
          </>
        )}
      </main>

      {/* Modals */}
      {needsOnboarding && <WelcomeModal onComplete={handleCompleteWelcome} />}

      {showNewCampaignModal && (
        <CampaignModal
          defaultPlayerPseudo={playerPseudo}
          isSignedIn={Boolean(firebaseUser)}
          onCreate={handleCreateCampaign}
          onClose={() => setShowNewCampaignModal(false)}
        />
      )}

      {showJoinModal && (
        <JoinChallengeModal
          onJoin={handleJoinByCode}
          onClose={() => setShowJoinModal(false)}
        />
      )}

      {showFirestoreGuideModal && (
        <FirestoreGuideModal onClose={() => setShowFirestoreGuideModal(false)} />
      )}

      {setupMatchCountryId && activeCampaign && COUNTRIES_BY_ID[setupMatchCountryId] && (
        <MatchSetupModal
          campaign={activeCampaign}
          country={COUNTRIES_BY_ID[setupMatchCountryId]}
          activeTheme={activeTheme}
          boardPaletteId={boardPaletteId}
          customBoardColors={customBoardColors}
          onSelectTheme={setActiveTheme}
          onSelectBoardPalette={setBoardPaletteId}
          onChangeCustomBoardColors={setCustomBoardColors}
          onLaunch={handleLaunchCampaignMatch}
          onClose={() => setSetupMatchCountryId(null)}
        />
      )}

      {challengeTargetCountry && challengeTargetState && activeCampaign && (
        <ChallengeModal
          campaign={activeCampaign}
          country={challengeTargetCountry}
          countryState={challengeTargetState}
          currentUserUid={firebaseUser?.uid}
          onSendRemoteRequest={
            activeCampaign.isOnline ? handleSendRemoteRemiseRequest : undefined
          }
          onResolve={handleResolveChallenge}
          onClose={() => setChallengeCountryId(null)}
        />
      )}

      <OfflineIndicator />
    </div>
  );
}

interface TeamRosterCardProps {
  title: string;
  team: CampaignMap['teamA'];
  conqueredCount: number;
  readOnly?: boolean;
  onAddMember: (name: string) => void;
  onRemoveMember: (name: string) => void;
}

const TeamRosterCard: React.FC<TeamRosterCardProps> = ({
  title,
  team,
  conqueredCount,
  readOnly = false,
  onAddMember,
  onRemoveMember,
}) => {
  const [newName, setNewName] = useState('');

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 p-5 space-y-4 shadow-xs dark:shadow-none">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div
            className="w-4 h-4 rounded-xs shrink-0"
            style={{ backgroundColor: team.colorHex }}
          />
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">{title}</div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              {team.name}
            </h3>
          </div>
        </div>
        <div className="text-right">
          <div className="font-mono text-lg font-bold text-slate-900 dark:text-white tabular-nums">
            {conqueredCount}
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400">pays conquis</div>
        </div>
      </div>

      {team.isBot ? (
        <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 p-3 flex items-center gap-2.5 text-xs text-slate-700 dark:text-slate-300">
          <Bot className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
          <span>
            Adversaire géré par l’Automate IA · Niveau :{' '}
            <strong className="text-slate-900 dark:text-white">
              {team.botDifficulty}
            </strong>
          </span>
        </div>
      ) : (
        <>
          <div className="space-y-2">
            <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
              <Users className="w-3.5 h-3.5" />
              <span>Joueurs dans ce camp</span>
            </div>
            <div className="divide-y divide-slate-200 dark:divide-slate-800/80 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/40">
              {team.members.map((member) => (
                <div
                  key={member}
                  className="px-3 py-2 flex items-center justify-between text-sm text-slate-800 dark:text-slate-200"
                >
                  <span>{member}</span>
                  {!readOnly && team.members.length > 1 && (
                    <button
                      type="button"
                      onClick={() => onRemoveMember(member)}
                      className="text-xs text-slate-400 hover:text-rose-500 dark:text-slate-500 dark:hover:text-rose-400"
                    >
                      Retirer
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {!readOnly && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!newName.trim()) return;
                onAddMember(newName);
                setNewName('');
              }}
              className="flex gap-2"
            >
              <input
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Ajouter un coéquipier..."
                className="flex-1 px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-amber-500"
              />
              <button
                type="submit"
                className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-medium text-slate-800 dark:text-slate-100"
              >
                Ajouter
              </button>
            </form>
          )}
        </>
      )}
    </div>
  );
};

export default App;
