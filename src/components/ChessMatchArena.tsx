import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Chess, PieceSymbol, Square } from 'chess.js';
import {
  ArrowLeft,
  Bot,
  Check,
  Equal,
  Flag,
  Handshake,
  Moon,
  RefreshCw,
  RotateCcw,
  Sun,
  Undo2,
  Volume2,
  VolumeX,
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
  UiTheme,
} from '../types/game';
import { COUNTRIES_BY_ID, formatArea, formatPopulation } from '../data/countries';
import { CountryFlagBadge } from '../data/countryFlags';
import { CHESS_THEMES } from '../data/themes';
import {
  submitLiveChessMove,
  subscribeLiveMatch,
} from '../data/firestoreService';
import { chooseBotMove } from '../engine/chessBot';
import { soundFX } from '../utils/sound';
import { ChessBoard } from './ChessBoard';
import { ChessPieceSvg } from './ChessPieceSvg';
import { ThemePickerBar } from './ThemePickerBar';
import { BoardColorPicker } from './BoardColorPicker';
import { ShootoutTracker } from './ShootoutTracker';

interface ChessMatchArenaProps {
  context: ActiveMatchContext;
  campaign?: CampaignMap;
  themeId: ChessThemeId;
  boardPaletteId: BoardPaletteId;
  customBoardColors: CustomBoardColors;
  uiTheme: UiTheme;
  onToggleUiTheme: () => void;
  onChangeTheme: (t: ChessThemeId) => void;
  onSelectBoardPalette: (id: BoardPaletteId) => void;
  onChangeCustomBoardColors: (colors: CustomBoardColors) => void;
  onMatchFinished: (outcome: MatchOutcome, reason: string, movesCount: number) => void;
  onExitArena: () => void;
  onChangeBotSettings?: (difficulty: BotDifficulty, playerColor: 'w' | 'b') => void;
}

interface MatchResultBanner {
  outcome: MatchOutcome;
  reason: string;
  movesCount: number;
}

const PIECE_SCORE: Record<PieceSymbol, number> = {
  p: 1,
  n: 3,
  b: 3,
  r: 5,
  q: 9,
  k: 0,
};

export const ChessMatchArena: React.FC<ChessMatchArenaProps> = ({
  context,
  campaign,
  themeId,
  boardPaletteId,
  customBoardColors,
  uiTheme,
  onToggleUiTheme,
  onChangeTheme,
  onSelectBoardPalette,
  onChangeCustomBoardColors,
  onMatchFinished,
  onExitArena,
  onChangeBotSettings,
}) => {
  const [fen, setFen] = useState<string>(() => new Chess().fen());
  const [moveHistory, setMoveHistory] = useState<string[]>([]);
  const [lastMove, setLastMove] = useState<{ from: Square; to: Square } | null>(null);
  const [flipped, setFlipped] = useState<boolean>(
    context.botSide === 'w' || context.localControlledColor === 'b'
  );
  const [muted, setMuted] = useState<boolean>(soundFX.muted);
  const [botThinking, setBotThinking] = useState<boolean>(false);
  const [matchResult, setMatchResult] = useState<MatchResultBanner | null>(null);
  const [liveSyncError, setLiveSyncError] = useState<string | null>(null);
  const recordedRef = useRef<boolean>(false);
  const prevMoveCountRef = useRef<number>(0);

  const chess = useMemo(() => new Chess(fen), [fen]);
  const theme = CHESS_THEMES[themeId];
  const country = context.countryId ? COUNTRIES_BY_ID[context.countryId] : undefined;
  const countryState =
    campaign && context.countryId ? campaign.countries[context.countryId] : undefined;
  const isLiveOnline = Boolean(context.liveMatchId);

  const finishGame = (outcome: MatchOutcome, reason: string, totalMoves: number) => {
    if (recordedRef.current) return;
    recordedRef.current = true;
    if (outcome === 'draw') {
      soundFX.playDraw();
    } else {
      soundFX.playWin();
    }
    setMatchResult({ outcome, reason, movesCount: totalMoves });
    onMatchFinished(outcome, reason, totalMoves);
  };

  // Subscribe to real-time Firestore chess match when liveMatchId is active
  useEffect(() => {
    if (!context.liveMatchId) return;
    recordedRef.current = false;
    prevMoveCountRef.current = 0;

    const unsub = subscribeLiveMatch(
      context.liveMatchId,
      (live) => {
        setLiveSyncError(null);
        setFen(live.fen);
        setMoveHistory(live.moves ?? []);
        setLastMove(
          live.lastMove
            ? { from: live.lastMove.from as Square, to: live.lastMove.to as Square }
            : null
        );

        const nextLen = live.moves?.length ?? 0;
        if (nextLen > prevMoveCountRef.current) {
          prevMoveCountRef.current = nextLen;
          const boardAfter = new Chess(live.fen);
          if (boardAfter.inCheck()) {
            soundFX.playCheck(themeId);
          } else {
            soundFX.playMove(themeId);
          }
        }

        if (live.status === 'finished' && live.outcome && !recordedRef.current) {
          finishGame(live.outcome, live.reason || 'Fin de partie', nextLen);
        }
      },
      (err) => {
        setLiveSyncError(err instanceof Error ? err.message : String(err));
      }
    );

    return () => unsub();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [context.liveMatchId]);

  const { capturedByWhite, capturedByBlack, advantage } = useMemo(() => {
    const startCounts: Record<'w' | 'b', Record<PieceSymbol, number>> = {
      w: { p: 8, n: 2, b: 2, r: 2, q: 1, k: 1 },
      b: { p: 8, n: 2, b: 2, r: 2, q: 1, k: 1 },
    };
    const currentCounts: Record<'w' | 'b', Record<PieceSymbol, number>> = {
      w: { p: 0, n: 0, b: 0, r: 0, q: 0, k: 0 },
      b: { p: 0, n: 0, b: 0, r: 0, q: 0, k: 0 },
    };

    const board = chess.board();
    for (const row of board) {
      for (const cell of row) {
        if (cell) {
          currentCounts[cell.color][cell.type] += 1;
        }
      }
    }

    const capW: PieceSymbol[] = [];
    const capB: PieceSymbol[] = [];
    const order: PieceSymbol[] = ['q', 'r', 'b', 'n', 'p'];
    let whiteMat = 0;
    let blackMat = 0;

    for (const p of order) {
      whiteMat += currentCounts.w[p] * PIECE_SCORE[p];
      blackMat += currentCounts.b[p] * PIECE_SCORE[p];

      const lostBlack = Math.max(0, startCounts.b[p] - currentCounts.b[p]);
      for (let i = 0; i < lostBlack; i++) capW.push(p);

      const lostWhite = Math.max(0, startCounts.w[p] - currentCounts.w[p]);
      for (let i = 0; i < lostWhite; i++) capB.push(p);
    }

    return {
      capturedByWhite: capW,
      capturedByBlack: capB,
      advantage: whiteMat - blackMat,
    };
  }, [chess]);

  const detectGameEnd = (
    instance: Chess
  ): { outcome: MatchOutcome; reason: string } | null => {
    if (!instance.isGameOver()) return null;

    if (instance.isCheckmate()) {
      const winnerColor = instance.turn() === 'w' ? 'b' : 'w';
      const outcome: MatchOutcome =
        winnerColor === 'w' ? context.whiteTeam : context.blackTeam;
      return { outcome, reason: 'Échec et mat' };
    }
    if (instance.isStalemate()) {
      return { outcome: 'draw', reason: 'Pat (aucun coup légal)' };
    }
    if (instance.isInsufficientMaterial()) {
      return { outcome: 'draw', reason: 'Matériel insuffisant (Nul)' };
    }
    if (instance.isThreefoldRepetition()) {
      return { outcome: 'draw', reason: 'Triple répétition (Nul)' };
    }
    return { outcome: 'draw', reason: 'Partie nulle' };
  };

  const applyMove = (from: Square, to: Square, promotion?: PieceSymbol) => {
    if (matchResult) return;
    const next = new Chess(fen);
    try {
      const moved = next.move({ from, to, promotion: promotion ?? 'q' });
      if (!moved) return;

      if (next.inCheck()) {
        soundFX.playCheck(themeId);
      } else if (moved.captured) {
        soundFX.playCapture(themeId);
      } else {
        soundFX.playMove(themeId);
      }

      const nextHistory = [...moveHistory, moved.san];
      const nextLastMove = { from: moved.from, to: moved.to };
      prevMoveCountRef.current = nextHistory.length;
      setFen(next.fen());
      setMoveHistory(nextHistory);
      setLastMove(nextLastMove);

      const endResult = detectGameEnd(next);

      if (context.liveMatchId) {
        void submitLiveChessMove(context.liveMatchId, {
          fen: next.fen(),
          moves: nextHistory,
          lastMove: nextLastMove,
          outcome: endResult?.outcome,
          reason: endResult?.reason,
        }).catch((err) => {
          setLiveSyncError(err instanceof Error ? err.message : String(err));
        });
      }

      if (endResult) {
        finishGame(endResult.outcome, endResult.reason, nextHistory.length);
      }
    } catch {
      // Illegal move ignored
    }
  };

  useEffect(() => {
    if (matchResult || chess.isGameOver() || isLiveOnline) return;
    if (!context.botSide || chess.turn() !== context.botSide) return;

    setBotThinking(true);
    const timer = window.setTimeout(() => {
      const botMove = chooseBotMove(fen, context.botDifficulty);
      setBotThinking(false);
      if (botMove) {
        applyMove(botMove.from, botMove.to, botMove.promotion);
      }
    }, 550);

    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fen, context.botSide, context.botDifficulty, matchResult, isLiveOnline]);

  const handleRestartMatch = () => {
    recordedRef.current = false;
    prevMoveCountRef.current = 0;
    setFen(new Chess().fen());
    setMoveHistory([]);
    setLastMove(null);
    setMatchResult(null);
  };

  const handleResign = () => {
    if (matchResult) return;
    const resigningColor =
      isLiveOnline &&
      (context.localControlledColor === 'w' || context.localControlledColor === 'b')
        ? context.localControlledColor
        : chess.turn();
    const outcome: MatchOutcome =
      resigningColor === 'w' ? context.blackTeam : context.whiteTeam;

    if (context.liveMatchId) {
      void submitLiveChessMove(context.liveMatchId, {
        fen,
        moves: moveHistory,
        lastMove,
        outcome,
        reason: 'Abandon',
      });
    }
    finishGame(outcome, 'Abandon', moveHistory.length);
  };

  const handleAgreeDraw = () => {
    if (matchResult) return;
    if (context.liveMatchId) {
      void submitLiveChessMove(context.liveMatchId, {
        fen,
        moves: moveHistory,
        lastMove,
        outcome: 'draw',
        reason: 'Pat / Nul convenu',
      });
    }
    finishGame('draw', 'Pat / Nul convenu', moveHistory.length);
  };

  const handleUndoTraining = () => {
    if (context.mode !== 'training' || matchResult || botThinking) return;
    const temp = new Chess();
    const stepsBack = context.botSide ? 2 : 1;
    if (moveHistory.length < stepsBack) return;
    const targetMoves = moveHistory.slice(0, moveHistory.length - stepsBack);
    for (const san of targetMoves) {
      temp.move(san);
    }
    setFen(temp.fen());
    setMoveHistory(targetMoves);
    setLastMove(null);
  };

  const toggleMute = () => {
    soundFX.muted = !muted;
    setMuted(soundFX.muted);
  };

  const currentTurnTeam = chess.turn() === 'w' ? context.whiteTeam : context.blackTeam;
  const currentTurnColorHex =
    campaign && context.mode === 'campaign'
      ? currentTurnTeam === 'teamA'
        ? campaign.teamA.colorHex
        : campaign.teamB.colorHex
      : chess.turn() === 'w'
      ? '#E2E8F0'
      : '#475569';

  const currentTurnPlayerName =
    chess.turn() === 'w' ? context.playerWhiteName : context.playerBlackName;

  const isBotTurn = Boolean(context.botSide && chess.turn() === context.botSide);
  const isLocalColorTurn =
    !isLiveOnline ||
    !context.localControlledColor ||
    context.localControlledColor === 'both' ||
    chess.turn() === context.localControlledColor;

  const isBoardInteractive =
    !isBotTurn && isLocalColorTurn && !matchResult && !botThinking;

  return (
    <div className="space-y-6">
      {/* Top Arena Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/75 px-4 py-3 shadow-xs dark:shadow-none">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onExitArena}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-medium transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{context.mode === 'campaign' ? 'Retour à la carte' : 'Quitter'}</span>
          </button>

          <div>
            {context.mode === 'campaign' && country ? (
              <>
                <div className="flex flex-wrap items-center gap-2">
                  <CountryFlagBadge countryId={country.id} className="w-5 h-3.5 shrink-0" />
                  <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                    Duel pour {country.nameFr}
                  </h2>
                  {isLiveOnline && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                      <Wifi className="w-3.5 h-3.5" />
                      <span>En direct</span>
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums mt-0.5">
                  {country.continent} · {formatPopulation(country.population)} ·{' '}
                  {formatArea(country.areaKm2)} · Objectif : {country.requiredWins}{' '}
                  {country.requiredWins > 1 ? 'victoires' : 'victoire'}
                </p>
              </>
            ) : (
              <>
                <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                  Entraînement contre Bot
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Mode libre indépendant de la carte · Style : {theme.name}
                </p>
              </>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleUiTheme}
            aria-label={uiTheme === 'dark' ? 'Passer en mode clair' : 'Passer en mode sombre'}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-medium transition-colors"
          >
            {uiTheme === 'dark' ? (
              <>
                <Sun className="w-3.5 h-3.5 text-amber-400" />
                <span>Clair</span>
              </>
            ) : (
              <>
                <Moon className="w-3.5 h-3.5 text-slate-700" />
                <span>Sombre</span>
              </>
            )}
          </button>
          <button
            type="button"
            onClick={() => setFlipped((f) => !f)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-medium transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Retourner</span>
          </button>
          <button
            type="button"
            onClick={toggleMute}
            aria-label={muted ? 'Activer le son' : 'Couper le son'}
            className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 transition-colors"
          >
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {liveSyncError && (
        <div className="rounded-xl border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/60 px-4 py-2.5 text-xs text-rose-700 dark:text-rose-200">
          Synchronisation temps réel : {liveSyncError}
        </div>
      )}

      {/* Main Split: Board + Side Control Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Chess Board Column */}
        <div className="lg:col-span-7 space-y-3">
          <div className="max-w-[540px] mx-auto flex items-center justify-between px-3 py-2 rounded-lg bg-white dark:bg-slate-900/75 border border-slate-200 dark:border-slate-800 text-xs shadow-xs dark:shadow-none">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-6 h-6 shrink-0">
                <ChessPieceSvg type="k" color={flipped ? 'w' : 'b'} theme={themeId} />
              </div>
              <span className="font-semibold text-slate-900 dark:text-slate-100 truncate">
                {flipped ? context.playerWhiteName : context.playerBlackName}
              </span>
              <span className="text-slate-500 dark:text-slate-400">
                ({flipped ? theme.whiteLabel : theme.blackLabel})
              </span>
            </div>
            <div className="flex items-center gap-1">
              {(flipped ? capturedByWhite : capturedByBlack).slice(0, 8).map((p, i) => (
                <div key={i} className="w-4 h-4">
                  <ChessPieceSvg type={p} color={flipped ? 'b' : 'w'} theme={themeId} />
                </div>
              ))}
              {((flipped && advantage > 0) || (!flipped && advantage < 0)) && (
                <span className="ml-1 font-mono tabular-nums text-amber-600 dark:text-amber-400 font-semibold">
                  +{Math.abs(advantage)}
                </span>
              )}
            </div>
          </div>

          <ChessBoard
            fen={fen}
            themeId={themeId}
            boardPaletteId={boardPaletteId}
            customBoardColors={customBoardColors}
            flipped={flipped}
            interactive={isBoardInteractive}
            lastMove={lastMove}
            onMoveAttempt={applyMove}
          />

          <div className="max-w-[540px] mx-auto flex items-center justify-between px-3 py-2 rounded-lg bg-white dark:bg-slate-900/75 border border-slate-200 dark:border-slate-800 text-xs shadow-xs dark:shadow-none">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-6 h-6 shrink-0">
                <ChessPieceSvg type="k" color={flipped ? 'b' : 'w'} theme={themeId} />
              </div>
              <span className="font-semibold text-slate-900 dark:text-slate-100 truncate">
                {flipped ? context.playerBlackName : context.playerWhiteName}
              </span>
              <span className="text-slate-500 dark:text-slate-400">
                ({flipped ? theme.blackLabel : theme.whiteLabel})
              </span>
            </div>
            <div className="flex items-center gap-1">
              {(flipped ? capturedByBlack : capturedByWhite).slice(0, 8).map((p, i) => (
                <div key={i} className="w-4 h-4">
                  <ChessPieceSvg type={p} color={flipped ? 'w' : 'b'} theme={themeId} />
                </div>
              ))}
              {((!flipped && advantage > 0) || (flipped && advantage < 0)) && (
                <span className="ml-1 font-mono tabular-nums text-amber-600 dark:text-amber-400 font-semibold">
                  +{Math.abs(advantage)}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Right Control Column */}
        <div className="lg:col-span-5 space-y-4">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/75 p-4 space-y-3 shadow-xs dark:shadow-none">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div
                  className="w-3.5 h-3.5 rounded-full shrink-0 border border-black/15"
                  style={{ backgroundColor: currentTurnColorHex }}
                />
                <div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">Trait aux</div>
                  <div className="text-sm font-semibold text-slate-900 dark:text-white">
                    {chess.turn() === 'w' ? theme.whiteLabel : theme.blackLabel} ·{' '}
                    {currentTurnPlayerName}
                  </div>
                </div>
              </div>
              {botThinking && (
                <div className="inline-flex items-center gap-1.5 text-xs text-amber-600 dark:text-amber-300 font-medium">
                  <Bot className="w-4 h-4" />
                  <span>Le Bot réfléchit...</span>
                </div>
              )}
              {isLiveOnline && !isLocalColorTurn && !matchResult && (
                <span className="text-xs font-medium text-sky-600 dark:text-sky-400">
                  En attente de l’adversaire...
                </span>
              )}
              {!botThinking && chess.inCheck() && !matchResult && (
                <span className="text-xs font-semibold text-rose-600 dark:text-rose-400">
                  Échec !
                </span>
              )}
            </div>

            {isLiveOnline &&
              (context.localControlledColor === 'w' ||
                context.localControlledColor === 'b') && (
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  Vous jouez les{' '}
                  <strong className="text-slate-800 dark:text-slate-200">
                    {context.localControlledColor === 'w'
                      ? theme.whiteLabel
                      : theme.blackLabel}
                  </strong>{' '}
                  sur cette partie en direct.
                </div>
              )}

            <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
              {context.mode === 'training' && (
                <button
                  type="button"
                  onClick={handleUndoTraining}
                  disabled={moveHistory.length < (context.botSide ? 2 : 1) || botThinking}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-40 text-slate-800 dark:text-slate-200 text-xs font-medium transition-colors"
                >
                  <Undo2 className="w-3.5 h-3.5" />
                  <span>Annuler coup</span>
                </button>
              )}
              <button
                type="button"
                onClick={handleAgreeDraw}
                disabled={Boolean(matchResult)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-40 text-slate-800 dark:text-slate-200 text-xs font-medium transition-colors"
              >
                <Handshake className="w-3.5 h-3.5" />
                <span>Déclarer Pat (Neutre)</span>
              </button>
              <button
                type="button"
                onClick={handleResign}
                disabled={Boolean(matchResult)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-50 dark:bg-rose-950/60 hover:bg-rose-100 dark:hover:bg-rose-900/70 disabled:opacity-40 text-rose-700 dark:text-rose-200 border border-rose-200 dark:border-rose-900/60 text-xs font-medium transition-colors"
              >
                <Flag className="w-3.5 h-3.5" />
                <span>Abandonner</span>
              </button>
              {context.mode === 'training' && (
                <button
                  type="button"
                  onClick={handleRestartMatch}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-semibold transition-colors"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Nouvelle partie</span>
                </button>
              )}
            </div>
          </div>

          {/* Training Bot Controls */}
          {context.mode === 'training' && onChangeBotSettings && (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/75 p-4 space-y-3 shadow-xs dark:shadow-none">
              <div className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                Configuration de l’entraînement Bot
              </div>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    { id: 'novice', label: 'Novice' },
                    { id: 'tactician', label: 'Tacticien' },
                    { id: 'master', label: 'Maître' },
                  ] as const
                ).map((lvl) => (
                  <button
                    key={lvl.id}
                    type="button"
                    onClick={() => {
                      onChangeBotSettings(lvl.id, context.botSide === 'w' ? 'b' : 'w');
                    }}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                      context.botDifficulty === lvl.id
                        ? 'bg-amber-500 text-slate-950 border-amber-400'
                        : 'bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-slate-400 dark:hover:border-slate-600'
                    }`}
                  >
                    {lvl.label}
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onChangeBotSettings(context.botDifficulty, 'w');
                    setFlipped(false);
                    handleRestartMatch();
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                    context.botSide === 'b'
                      ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-950 border-slate-900 dark:border-white'
                      : 'bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800'
                  }`}
                >
                  Jouer les Blancs
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onChangeBotSettings(context.botDifficulty, 'b');
                    setFlipped(true);
                    handleRestartMatch();
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                    context.botSide === 'w'
                      ? 'bg-slate-900 text-white dark:bg-slate-800 dark:text-white border-slate-900 dark:border-slate-500'
                      : 'bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800'
                  }`}
                >
                  Jouer les Noirs
                </button>
              </div>
            </div>
          )}

          {/* Country Match Progression */}
          {context.mode === 'campaign' && campaign && country && (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/75 p-4 shadow-xs dark:shadow-none">
              <div className="text-xs font-semibold text-slate-800 dark:text-slate-200 mb-3">
                Progression · {country.nameFr}
              </div>
              <ShootoutTracker
                country={country}
                countryState={countryState}
                campaign={campaign}
              />
            </div>
          )}

          {/* Move History */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/75 p-4 shadow-xs dark:shadow-none">
            <div className="flex items-center justify-between text-xs mb-2">
              <span className="font-semibold text-slate-800 dark:text-slate-200">
                Coups joués
              </span>
              <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
                {moveHistory.length} {moveHistory.length > 1 ? 'demi-coups' : 'demi-coup'}
              </span>
            </div>
            {moveHistory.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Cliquez sur une pièce pour commencer la partie.
              </p>
            ) : (
              <div className="max-h-40 overflow-y-auto grid grid-cols-2 gap-x-4 gap-y-1 text-xs font-mono tabular-nums">
                {Array.from({ length: Math.ceil(moveHistory.length / 2) }, (_, idx) => {
                  const wMove = moveHistory[idx * 2];
                  const bMove = moveHistory[idx * 2 + 1];
                  return (
                    <div
                      key={idx}
                      className="flex items-center gap-2 text-slate-700 dark:text-slate-300"
                    >
                      <span className="text-slate-400 dark:text-slate-500 w-6">
                        {idx + 1}.
                      </span>
                      <span className="text-slate-900 dark:text-slate-100">{wMove}</span>
                      {bMove && (
                        <span className="text-slate-600 dark:text-slate-300">{bMove}</span>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Independent Live Style & Board Colors Switcher */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 p-4 space-y-4 shadow-xs dark:shadow-none">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Style d’échiquier &amp; couleurs des cases (modifiables à tout moment)
          </h3>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Indépendant de l’adversaire
          </span>
        </div>
        <ThemePickerBar activeTheme={themeId} onSelectTheme={onChangeTheme} compact />
        <div className="pt-2 border-t border-slate-200 dark:border-slate-800">
          <BoardColorPicker
            paletteId={boardPaletteId}
            customColors={customBoardColors}
            onSelectPalette={onSelectBoardPalette}
            onChangeCustomColors={onChangeCustomBoardColors}
          />
        </div>
      </div>

      {/* Post-Match Result Modal */}
      {matchResult && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-6 shadow-2xl space-y-5">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
                {context.mode === 'campaign' && country && (
                  <CountryFlagBadge countryId={country.id} className="w-5 h-3.5" />
                )}
                <span>
                  {context.mode === 'campaign' && country
                    ? `Résultat · ${country.nameFr}`
                    : 'Fin de la partie d’entraînement'}
                </span>
              </div>
              <h3 className="text-2xl font-bold text-slate-900 dark:text-white">
                {matchResult.outcome === 'draw'
                  ? 'Pat / Match nul — Couleur neutre'
                  : context.mode === 'campaign' && campaign
                  ? `Victoire de ${
                      matchResult.outcome === 'teamA'
                        ? campaign.teamA.name
                        : campaign.teamB.name
                    }`
                  : matchResult.outcome === 'teamA'
                  ? 'Victoire !'
                  : 'Victoire du Bot'}
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-300">
                {matchResult.reason} en{' '}
                <span className="font-mono tabular-nums">{matchResult.movesCount}</span>{' '}
                coups.
              </p>
            </div>

            {matchResult.outcome === 'draw' ? (
              <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 p-4 flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-slate-500 flex items-center justify-center text-white shrink-0">
                  <Equal className="w-5 h-5" />
                </div>
                <div className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                  <strong className="block text-slate-900 dark:text-slate-100">
                    Pastille neutre · 0 point attribué
                  </strong>
                  En cas de pat ou de partie nulle, personne ne marque de point vers la
                  conquête du pays.
                </div>
              </div>
            ) : (
              context.mode === 'campaign' &&
              campaign && (
                <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 p-4 flex items-center gap-3">
                  <div
                    className="w-10 h-10 rounded-full flex items-center justify-center text-white shrink-0"
                    style={{
                      backgroundColor:
                        matchResult.outcome === 'teamA'
                          ? campaign.teamA.colorHex
                          : campaign.teamB.colorHex,
                    }}
                  >
                    <Check className="w-5 h-5" strokeWidth={3} />
                  </div>
                  <div className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                    <strong className="block text-slate-900 dark:text-slate-100">
                      +1 victoire pour{' '}
                      {matchResult.outcome === 'teamA'
                        ? campaign.teamA.name
                        : campaign.teamB.name}
                    </strong>
                    {countryState?.occupant
                      ? `${country?.nameFr} est désormais conquis par ${
                          countryState.occupant === 'teamA'
                            ? campaign.teamA.name
                            : campaign.teamB.name
                        } !`
                      : `La conquête continue sur ce territoire.`}
                  </div>
                </div>
              )
            )}

            {context.mode === 'campaign' && campaign && country && (
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 p-4">
                <ShootoutTracker
                  country={country}
                  countryState={countryState}
                  campaign={campaign}
                />
              </div>
            )}

            <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={onExitArena}
                className="px-4 py-2 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-sm font-medium transition-colors"
              >
                {context.mode === 'campaign' ? 'Retour à la carte' : 'Fermer'}
              </button>
              {!isLiveOnline && (!countryState?.occupant || context.mode === 'training') && (
                <button
                  type="button"
                  onClick={handleRestartMatch}
                  className="px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-sm font-semibold transition-colors"
                >
                  {context.mode === 'campaign' ? 'Manche suivante' : 'Rejouer'}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
