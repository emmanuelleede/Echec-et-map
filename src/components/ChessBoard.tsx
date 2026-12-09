import React, { useMemo, useState } from 'react';
import { Chess, PieceSymbol, Square } from 'chess.js';
import { BoardPaletteId, ChessThemeId, CustomBoardColors } from '../types/game';
import { CHESS_THEMES, resolveBoardColors } from '../data/themes';
import { ChessPieceSvg } from './ChessPieceSvg';

interface ChessBoardProps {
  fen: string;
  themeId: ChessThemeId;
  boardPaletteId?: BoardPaletteId;
  customBoardColors?: CustomBoardColors;
  flipped?: boolean;
  interactive?: boolean;
  lastMove?: { from: Square; to: Square } | null;
  onMoveAttempt: (from: Square, to: Square, promotion?: PieceSymbol) => void;
}

const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'] as const;
const RANKS = ['8', '7', '6', '5', '4', '3', '2', '1'] as const;

export const ChessBoard: React.FC<ChessBoardProps> = ({
  fen,
  themeId,
  boardPaletteId = 'theme',
  customBoardColors = { lightSquare: '#F1F5F9', darkSquare: '#3B82F6' },
  flipped = false,
  interactive = true,
  lastMove = null,
  onMoveAttempt,
}) => {
  const [selectedSquare, setSelectedSquare] = useState<Square | null>(null);
  const [pendingPromotion, setPendingPromotion] = useState<{
    from: Square;
    to: Square;
    color: 'w' | 'b';
  } | null>(null);

  const theme = CHESS_THEMES[themeId];
  const resolvedColors = resolveBoardColors(themeId, boardPaletteId, customBoardColors);
  const chess = useMemo(() => new Chess(fen), [fen]);
  const board = chess.board();
  const currentTurn = chess.turn();
  const inCheck = chess.inCheck();

  const legalMovesForSelected = useMemo(() => {
    if (!selectedSquare) return new Map<Square, boolean>();
    const moves = chess.moves({ square: selectedSquare, verbose: true });
    const map = new Map<Square, boolean>();
    for (const m of moves) {
      map.set(m.to as Square, Boolean(m.captured));
    }
    return map;
  }, [chess, selectedSquare]);

  const orderedRanks = flipped ? [...RANKS].reverse() : RANKS;
  const orderedFiles = flipped ? [...FILES].reverse() : FILES;

  const handleSquareClick = (sq: Square) => {
    if (!interactive || pendingPromotion) return;

    if (selectedSquare && legalMovesForSelected.has(sq)) {
      const piece = chess.get(selectedSquare);
      const isPawn = piece?.type === 'p';
      const targetRank = sq[1];
      const needsPromotion =
        isPawn && ((piece.color === 'w' && targetRank === '8') || (piece.color === 'b' && targetRank === '1'));

      if (needsPromotion) {
        setPendingPromotion({ from: selectedSquare, to: sq, color: piece.color });
      } else {
        onMoveAttempt(selectedSquare, sq);
      }
      setSelectedSquare(null);
      return;
    }

    const clickedPiece = chess.get(sq);
    if (clickedPiece && clickedPiece.color === currentTurn) {
      setSelectedSquare((prev) => (prev === sq ? null : sq));
    } else {
      setSelectedSquare(null);
    }
  };

  return (
    <div
      className="relative w-full max-w-[540px] mx-auto select-none rounded-xl p-3 sm:p-4 shadow-2xl"
      style={{
        backgroundColor: resolvedColors.boardFrameBg,
        border: `2px solid ${resolvedColors.boardBorder}`,
        boxShadow:
          themeId === 'hazbin_hotel' && boardPaletteId === 'theme'
            ? '0 20px 50px rgba(225, 29, 72, 0.22)'
            : themeId === 'love_is_war' && boardPaletteId === 'theme'
            ? '0 20px 50px rgba(212, 175, 55, 0.16)'
            : undefined,
      }}
    >
      {theme.frameHeaderText && (
        <div
          className="pointer-events-none flex items-center justify-between px-1 pb-2 text-[11px] font-medium"
          style={{ color: theme.coordColor }}
        >
          <span>{theme.whiteLabel}</span>
          <span className="opacity-90">{theme.frameHeaderText}</span>
          <span>{theme.blackLabel}</span>
        </div>
      )}

      <div
        className="relative aspect-square w-full overflow-hidden rounded-lg"
        style={{ border: `1.5px solid ${resolvedColors.boardBorder}` }}
      >
        <div className="grid grid-cols-8 grid-rows-8 w-full h-full">
          {orderedRanks.map((rank) =>
            orderedFiles.map((file) => {
              const sq = `${file}${rank}` as Square;
              const fileIdx = FILES.indexOf(file);
              const rankIdx = RANKS.indexOf(rank);
              const isLight = (fileIdx + rankIdx) % 2 === 0;
              const piece = board[rankIdx]?.[fileIdx] ?? null;

              const isSelected = selectedSquare === sq;
              const isLastMove =
                lastMove && (lastMove.from === sq || lastMove.to === sq);
              const isKingInCheck =
                inCheck && piece?.type === 'k' && piece.color === currentTurn;
              const isLegalTarget = legalMovesForSelected.has(sq);
              const isCaptureTarget = legalMovesForSelected.get(sq) === true;

              const baseBg = isLight
                ? resolvedColors.lightSquare
                : resolvedColors.darkSquare;

              const tileBackground =
                boardPaletteId === 'theme' && themeId === 'hazbin_hotel' && !isLight
                  ? `repeating-linear-gradient(90deg, ${baseBg}, ${baseBg} 5px, #2A1931 5px, #2A1931 7px)`
                  : boardPaletteId === 'theme' && themeId === 'love_is_war' && !isLight
                  ? `radial-gradient(circle at 30% 30%, #991B30 0%, ${baseBg} 85%)`
                  : undefined;

              return (
                <button
                  key={sq}
                  type="button"
                  onClick={() => handleSquareClick(sq)}
                  aria-label={`Case ${sq}${piece ? ` ${piece.color === 'w' ? 'Blanc' : 'Noir'} ${piece.type}` : ''}`}
                  className="relative flex items-center justify-center focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-inset transition-transform duration-100"
                  style={{
                    backgroundColor: baseBg,
                    backgroundImage: tileBackground,
                  }}
                >
                  {isLastMove && (
                    <span
                      className="absolute inset-0 pointer-events-none"
                      style={{ backgroundColor: theme.lastMoveSquare }}
                    />
                  )}

                  {isSelected && (
                    <span
                      className="absolute inset-0 pointer-events-none"
                      style={{ backgroundColor: theme.selectedSquare }}
                    />
                  )}

                  {isKingInCheck && (
                    <span
                      className="absolute inset-0 pointer-events-none"
                      style={{
                        background: `radial-gradient(circle, ${theme.checkSquare} 35%, transparent 80%)`,
                      }}
                    />
                  )}

                  {file === orderedFiles[0] && (
                    <span
                      className="absolute top-0.5 left-1 text-[10px] font-mono font-semibold leading-none pointer-events-none opacity-80"
                      style={{
                        color: isLight
                          ? resolvedColors.darkSquare
                          : resolvedColors.lightSquare,
                      }}
                    >
                      {rank}
                    </span>
                  )}

                  {rank === orderedRanks[7] && (
                    <span
                      className="absolute bottom-0.5 right-1 text-[10px] font-mono font-semibold leading-none pointer-events-none opacity-80"
                      style={{
                        color: isLight
                          ? resolvedColors.darkSquare
                          : resolvedColors.lightSquare,
                      }}
                    >
                      {file}
                    </span>
                  )}

                  {piece && (
                    <div
                      className={`relative z-10 w-[86%] h-[86%] transition-transform duration-150 drop-shadow-sm ${
                        isSelected ? 'scale-105' : 'hover:scale-105'
                      }`}
                    >
                      <ChessPieceSvg
                        type={piece.type}
                        color={piece.color}
                        theme={themeId}
                      />
                    </div>
                  )}

                  {isLegalTarget && !isCaptureTarget && (
                    <span className="relative z-20 w-3 h-3 sm:w-3.5 sm:h-3.5 rounded-full bg-slate-950/35 ring-2 ring-white/50 pointer-events-none" />
                  )}

                  {isLegalTarget && isCaptureTarget && (
                    <span className="absolute inset-1 z-20 rounded-full border-[3px] border-amber-400/90 pointer-events-none" />
                  )}
                </button>
              );
            })
          )}
        </div>

        {/* Pawn Promotion Modal */}
        {pendingPromotion && (
          <div className="absolute inset-0 z-30 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl p-4 shadow-2xl max-w-xs w-full text-center">
              <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-3">
                Choisir la promotion du pion
              </p>
              <div className="grid grid-cols-4 gap-2">
                {(['q', 'r', 'b', 'n'] as PieceSymbol[]).map((promo) => (
                  <button
                    key={promo}
                    type="button"
                    onClick={() => {
                      onMoveAttempt(pendingPromotion.from, pendingPromotion.to, promo);
                      setPendingPromotion(null);
                    }}
                    className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-300 dark:border-slate-700 hover:border-amber-400 transition-colors flex flex-col items-center gap-1"
                  >
                    <div className="w-10 h-10">
                      <ChessPieceSvg
                        type={promo}
                        color={pendingPromotion.color}
                        theme={themeId}
                      />
                    </div>
                    <span className="text-[11px] text-slate-700 dark:text-slate-300">
                      {promo === 'q' ? 'Dame' : promo === 'r' ? 'Tour' : promo === 'b' ? 'Fou' : 'Cavalier'}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
