import React, { useId } from 'react';
import { PieceSymbol } from 'chess.js';
import { ChessThemeId } from '../types/game';

interface ChessPieceSvgProps {
  type: PieceSymbol;
  color: 'w' | 'b';
  theme: ChessThemeId;
  className?: string;
}

export const ChessPieceSvg: React.FC<ChessPieceSvgProps> = ({
  type,
  color,
  theme,
  className = 'w-full h-full',
}) => {
  if (theme === 'love_is_war') {
    return <LoveIsWarPiece type={type} color={color} className={className} />;
  }
  if (theme === 'hazbin_hotel') {
    return <HazbinHotelPiece type={type} color={color} className={className} />;
  }
  if (theme === 'pokemon') {
    return <PokemonPiece type={type} color={color} className={className} />;
  }
  if (theme === 'hollow_knight') {
    return <HollowKnightPiece type={type} color={color} className={className} />;
  }
  if (theme === 'imperial') {
    return <ImperialPiece type={type} color={color} className={className} />;
  }
  return <ClassicStauntonPiece type={type} color={color} className={className} />;
};

/* ============================================================================
 * 1. CLASSIC STAUNTON PIECES (with sculptural shading)
 * ============================================================================ */
const ClassicStauntonPiece: React.FC<{
  type: PieceSymbol;
  color: 'w' | 'b';
  className: string;
}> = ({ type, color, className }) => {
  const uid = useId().replace(/:/g, '');
  const fill = `url(#classic-grad-${uid})`;
  const stroke = color === 'w' ? '#27201A' : '#090D14';
  const detail = color === 'w' ? '#4A3828' : '#D4B98C';

  return (
    <svg viewBox="0 0 45 45" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`classic-grad-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={color === 'w' ? '#FFFFFF' : '#353E4D'} />
          <stop offset="100%" stopColor={color === 'w' ? '#E4D5B7' : '#141922'} />
        </linearGradient>
      </defs>
      {type === 'p' && (
        <g stroke={stroke} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <path
            d="M22.5 9c-2.2 0-4 1.8-4 4 0 .9.3 1.7.8 2.4-2 1.1-3.3 3.2-3.3 5.6 0 2 .9 3.8 2.4 5-3 1.1-5.9 5.5-5.9 12.5h20c0-7-2.9-11.4-5.9-12.5 1.5-1.2 2.4-3 2.4-5 0-2.4-1.3-4.5-3.3-5.6.5-.7.8-1.5.8-2.4 0-2.2-1.8-4-4-4z"
            fill={fill}
          />
          <path d="M12.5 38.5h20" stroke={detail} strokeWidth="1.3" />
        </g>
      )}
      {type === 'r' && (
        <g stroke={stroke} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" fill={fill}>
          <path d="M9 39h27v-3H9v3zM12 36v-4h21v4H12zM11 14V9h4v2h5V9h5v2h5V9h4v5" />
          <path d="M34 14l-3 3H14l-3-3" />
          <path d="M31 17v12.5H14V17" />
          <path d="M31 29.5l1.5 2.5h-20l1.5-2.5" />
          <path d="M14 29.5h17M14 17h17" stroke={detail} strokeWidth="1.1" fill="none" />
        </g>
      )}
      {type === 'n' && (
        <g stroke={stroke} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" fill={fill}>
          <path d="M22 10c10.5 1 16.5 8 16 29H15c0-9 10-6.5 8-21" />
          <path d="M24 18c.38 2.91-5.55 7.37-8 9-3 2-2.82 4.34-5 4-1.04-.94 1.41-3.04 0-3-1 0 .19 1.23-1 2-1 0-4 1-4-4 0-2 6-12 6-12s1.89-1.9 2-3.5c-.73-.99-.5-2-.5-3 1-1 3 2.5 3 2.5h2s.78-1.99 2.5-3c1 0 1 3 1 3" />
          <circle cx="15" cy="15.5" r="1" fill={detail} stroke="none" />
        </g>
      )}
      {type === 'b' && (
        <g stroke={stroke} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" fill={fill}>
          <path d="M9 36c3.39-.97 10.11.43 13.5-2 3.39 2.43 10.11 1.03 13.5 2 0 0 1.65.54 3 2-.68.97-1.65.99-3 .5-3.39-.97-10.11.46-13.5-1-3.39 1.46-10.11.03-13.5 1-1.35.49-2.32.47-3-.5 1.35-1.94 3-2 3-2z" />
          <path d="M15 32c2.5 2.5 12.5 2.5 15 0 .5-1.5 0-2 0-2 0-2.5-2.5-4-2.5-4 5.5-1.5 6-11.5-5-15.5-11 4-10.5 14-5 15.5 0 0-2.5 1.5-2.5 4 0 0-.5.5 0 2z" />
          <circle cx="22.5" cy="8" r="2.2" />
          <path d="M17.5 26h10M15 30h15M22.5 15.5v5M20 18h5" stroke={detail} strokeWidth="1.2" fill="none" />
        </g>
      )}
      {type === 'q' && (
        <g stroke={stroke} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" fill={fill}>
          <circle cx="6" cy="12" r="2.3" />
          <circle cx="14" cy="9" r="2.3" />
          <circle cx="22.5" cy="8" r="2.3" />
          <circle cx="31" cy="9" r="2.3" />
          <circle cx="39" cy="12" r="2.3" />
          <path d="M9 26c8.5-1.5 21-1.5 27 0l2.5-12.5L31 25l-.3-14.1-5.2 13.6-3-14.5-3 14.5-5.2-13.6L14 25 6.5 13.5 9 26z" />
          <path d="M9 26c0 2 1.5 2 2.5 4 1 1.5 1 1 .5 3.5-1.5 1-1.5 2.5-1.5 2.5-1.5 1.5.5 2.5.5 2.5 6.5 1 16.5 1 23 0 0 0 1.5-1 0-2.5 0 0 .5-1.5-1-2.5-.5-2.5-.5-2 .5-3.5 1-2 2.5-2 2.5-4-8.5-1.5-18.5-1.5-27 0z" />
          <path d="M11.5 30c3.5-1 18.5-1 22 0M12 33.5c6-1 15-1 21 0" stroke={detail} strokeWidth="1.1" fill="none" />
        </g>
      )}
      {type === 'k' && (
        <g stroke={stroke} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" fill={fill}>
          <path d="M22.5 11.63V6M20 8h5" stroke={stroke} strokeWidth="1.8" />
          <path d="M22.5 25s4.5-7.5 3-10.5c0 0-1-2.5-3-2.5s-3 2.5-3 2.5c-1.5 3 3 10.5 3 10.5" />
          <path d="M11.5 37c5.5 3.5 15.5 3.5 21 0v-7s9-4.5 6-10.5c-4-6.5-13.5-3.5-16 4V27v-3.5c-3.5-7.5-13-10.5-16-4-3 6 5 10 5 10V37z" />
          <path d="M11.5 30c5.5-3 15.5-3 21 0M11.5 33.5c5.5-3 15.5-3 21 0M11.5 37c5.5-3 15.5-3 21 0" stroke={detail} strokeWidth="1.1" fill="none" />
        </g>
      )}
    </svg>
  );
};

/* ============================================================================
 * 2. LOVE IS WAR — SHUCHIIN STUDENT COUNCIL PIECES
 * ============================================================================ */
const LoveIsWarPiece: React.FC<{
  type: PieceSymbol;
  color: 'w' | 'b';
  className: string;
}> = ({ type, color, className }) => {
  const uid = useId().replace(/:/g, '');
  const isWhite = color === 'w';
  const bodyGrad = `url(#liw-body-${uid})`;
  const trim = isWhite ? '#D4AF37' : '#F43F5E';
  const gold = '#FBBF24';
  const stroke = isWhite ? '#3F121E' : '#12070B';
  const ruby = isWhite ? '#E11D48' : '#FDA4AF';

  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`liw-body-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={isWhite ? '#FFFBF0' : '#4C0D1E'} />
          <stop offset="100%" stopColor={isWhite ? '#EADBC0' : '#1F050D'} />
        </linearGradient>
      </defs>

      {/* Filigree Velvet & Gold Pedestal */}
      <ellipse cx="24" cy="41.5" rx="14" ry="3.2" fill={isWhite ? '#D9C29C' : '#2D0711'} stroke={stroke} strokeWidth="1.4" />
      <rect x="13" y="37" width="22" height="4" rx="2" fill={gold} stroke={stroke} strokeWidth="1.3" />

      {type === 'p' && (
        /* Heart Wax Seal Crest */
        <g stroke={stroke} strokeWidth="1.5" strokeLinejoin="round">
          <path d="M17 37l3-12h8l3 12z" fill={bodyGrad} />
          <circle cx="24" cy="19" r="9.5" fill={ruby} />
          <circle cx="24" cy="19" r="7.2" fill="none" stroke={gold} strokeWidth="1.1" />
          <path
            d="M24 23.8s-4.5-2.8-4.5-5.6c0-1.4 1.1-2.5 2.4-2.5.9 0 1.6.5 2.1 1.2.5-.7 1.2-1.2 2.1-1.2 1.3 0 2.4 1.1 2.4 2.5 0 2.8-4.5 5.6-4.5 5.6z"
            fill={gold}
            stroke={stroke}
            strokeWidth="1"
          />
        </g>
      )}

      {type === 'r' && (
        /* Shuchiin Academy Clocktower */
        <g stroke={stroke} strokeWidth="1.5" strokeLinejoin="round">
          <path d="M14 37l2-18h16l2 18z" fill={bodyGrad} />
          <path d="M13 19l11-11 11 11z" fill={trim} />
          <circle cx="24" cy="24" r="4.5" fill="#FFFDF7" stroke={gold} strokeWidth="1.4" />
          <path d="M24 21.5v2.7l1.8 1.2" stroke={stroke} strokeWidth="1.4" fill="none" strokeLinecap="round" />
          <path d="M24 5v4" stroke={gold} strokeWidth="1.8" strokeLinecap="round" />
        </g>
      )}

      {type === 'n' && (
        /* Aristocratic Ribboned Knight */
        <g stroke={stroke} strokeWidth="1.5" strokeLinejoin="round">
          <path d="M15 37c1-8 5-12 6-15-3 1-6 0-7-2 0-3 4-7 7-10l1-4 4 3 4-2-1 5c5 3 7 9 7 15 0 4-1.5 7-3.5 10z" fill={bodyGrad} />
          <path d="M20 26l4-3 4 3-4 4z" fill={ruby} />
          <circle cx="21" cy="14" r="1.5" fill={gold} stroke="none" />
        </g>
      )}

      {type === 'b' && (
        /* Kaguya Ribbon & Bow Emblem */
        <g stroke={stroke} strokeWidth="1.5" strokeLinejoin="round">
          <path d="M16 37l4-16h8l4 16z" fill={bodyGrad} />
          <path d="M24 16l-8-5 2 7 6-2 6 2 2-7z" fill={ruby} />
          <circle cx="24" cy="16" r="3" fill={gold} />
          <path d="M21 19l-3 9M27 19l3 9" stroke={ruby} strokeWidth="2.2" strokeLinecap="round" />
        </g>
      )}

      {type === 'q' && (
        /* Vice-President Rose & Heart Crown */
        <g stroke={stroke} strokeWidth="1.5" strokeLinejoin="round">
          <path d="M14 37c1-7 4-13 5-17h10c1 4 4 10 5 17z" fill={bodyGrad} />
          <path d="M13 20l4-9 7 5 7-5 4 9z" fill={gold} />
          <path
            d="M24 31s-4.5-2.8-4.5-5.6c0-1.4 1.1-2.4 2.4-2.4.9 0 1.6.5 2.1 1.2.5-.7 1.2-1.2 2.1-1.2 1.3 0 2.4 1 2.4 2.4 0 2.8-4.5 5.6-4.5 5.6z"
            fill={ruby}
          />
          <circle cx="24" cy="8.5" r="2.2" fill={ruby} />
        </g>
      )}

      {type === 'k' && (
        /* Student Council President Golden Aiguillette Crown */
        <g stroke={stroke} strokeWidth="1.5" strokeLinejoin="round">
          <path d="M13 37c1-9 3-15 5-18h12c2 3 4 9 5 18z" fill={bodyGrad} />
          <path d="M15 19l-2-8 6 4 5-7 5 7 6-4-2 8z" fill={gold} />
          <path d="M18 22c2 5 10 5 12 0" fill="none" stroke={gold} strokeWidth="2" />
          <path d="M19 25c2 4 8 4 10 0" fill="none" stroke={ruby} strokeWidth="1.6" />
          <polygon points="24,27 26.5,31 24,35 21.5,31" fill={ruby} />
        </g>
      )}
    </svg>
  );
};

/* ============================================================================
 * 3. HAZBIN HOTEL — ART DECO CABARET PIECES
 * ============================================================================ */
const HazbinHotelPiece: React.FC<{
  type: PieceSymbol;
  color: 'w' | 'b';
  className: string;
}> = ({ type, color, className }) => {
  const uid = useId().replace(/:/g, '');
  const isWhite = color === 'w';
  const bodyGrad = `url(#hh-body-${uid})`;
  const gold = '#F5C451';
  const crimson = '#E11D48';
  const stroke = isWhite ? '#1F101A' : '#0B060D';
  const highlight = isWhite ? '#E11D48' : '#FB7185';

  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`hh-body-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={isWhite ? '#FFF5D6' : '#311D38'} />
          <stop offset="100%" stopColor={isWhite ? '#D6B16A' : '#120A16'} />
        </linearGradient>
      </defs>

      {/* Art Deco Stepped Base */}
      <path d="M11 41h26l-2-3.5H13z" fill={crimson} stroke={stroke} strokeWidth="1.3" />
      <rect x="14" y="34.5" width="20" height="3" fill={gold} stroke={stroke} strokeWidth="1.2" />

      {type === 'p' && (
        /* Brass Hotel Key */
        <g stroke={stroke} strokeWidth="1.5" strokeLinejoin="round">
          <rect x="21.5" y="19" width="5" height="15.5" fill={bodyGrad} />
          <rect x="26.5" y="26" width="5" height="2.6" fill={gold} />
          <rect x="26.5" y="30" width="3.5" height="2.4" fill={gold} />
          <circle cx="24" cy="14" r="6.8" fill={bodyGrad} />
          <circle cx="24" cy="14" r="3" fill={crimson} />
        </g>
      )}

      {type === 'r' && (
        /* Art Deco Hotel Spire */
        <g stroke={stroke} strokeWidth="1.5" strokeLinejoin="round">
          <path d="M14 34.5l2-18h16l2 18z" fill={bodyGrad} />
          <path d="M16 16.5V10l4 3 4-6 4 6 4-3v6.5z" fill={gold} />
          <polygon points="24,18 28,25 24,32 20,25" fill={crimson} />
          <line x1="24" y1="20" x2="24" y2="30" stroke={gold} strokeWidth="1.2" />
        </g>
      )}

      {type === 'n' && (
        /* Winged Demon-Imp Crest */
        <g stroke={stroke} strokeWidth="1.5" strokeLinejoin="round">
          <path d="M15 34.5c2-7 5-12 6-15-3 0-6-2-6-5 2 1 4 0 6-2l2-5 3 4 4-4-1 6c5 3 7 10 6 21.5z" fill={bodyGrad} />
          <path d="M12 18l8-2-3 8z" fill={crimson} />
          <circle cx="22" cy="14.5" r="1.6" fill={gold} stroke="none" />
          <path d="M23 23l5-3-2 6z" fill={gold} />
        </g>
      )}

      {type === 'b' && (
        /* Vintage Broadcast Microphone & Radio Halo */
        <g stroke={stroke} strokeWidth="1.5" strokeLinejoin="round">
          <path d="M18 34.5l4-12h4l4 12z" fill={bodyGrad} />
          <rect x="19" y="9" width="10" height="14" rx="5" fill={crimson} />
          <line x1="20" y1="13.5" x2="28" y2="13.5" stroke={gold} strokeWidth="1.2" />
          <line x1="20" y1="16.5" x2="28" y2="16.5" stroke={gold} strokeWidth="1.2" />
          <line x1="20" y1="19.5" x2="28" y2="19.5" stroke={gold} strokeWidth="1.2" />
          <path d="M16 16a8 8 0 0 0 16 0" fill="none" stroke={gold} strokeWidth="1.6" />
        </g>
      )}

      {type === 'q' && (
        /* Art Deco Star-Crown of the Hotel */
        <g stroke={stroke} strokeWidth="1.5" strokeLinejoin="round">
          <path d="M14 34.5c2-7 4-12 6-15h8c2 3 4 8 6 15z" fill={bodyGrad} />
          <polygon points="24,5 26.5,12 34,11 28,16.5 31,23 24,19 17,23 20,16.5 14,11 21.5,12" fill={gold} />
          <polygon points="24,11 26.5,15.5 24,20 21.5,15.5" fill={highlight} />
        </g>
      )}

      {type === 'k' && (
        /* Golden Apple & Serpent Top-Hat Crown */
        <g stroke={stroke} strokeWidth="1.5" strokeLinejoin="round">
          <path d="M14 34.5c1-7 3-11 6-14h8c3 3 5 7 6 14z" fill={bodyGrad} />
          <path d="M24 22c-5.5 0-8.5-3.5-8.5-8 0-3.5 3-6 6-5.5 1 .2 1.8.8 2.5 1.5.7-.7 1.5-1.3 2.5-1.5 3-.5 6 2 6 5.5 0 4.5-3 8-8.5 8z" fill={gold} />
          <path d="M24 9c0-2.5 2-4 4.5-4" fill="none" stroke={crimson} strokeWidth="2" strokeLinecap="round" />
          <polygon points="24,24 27,28 24,32 21,28" fill={crimson} />
        </g>
      )}
    </svg>
  );
};

/* ============================================================================
 * 4. POKÉMON ARENA THEME PIECES (Azur Sky vs Braise Crimson)
 * ============================================================================ */
const PokemonPiece: React.FC<{
  type: PieceSymbol;
  color: 'w' | 'b';
  className: string;
}> = ({ type, color, className }) => {
  const uid = useId().replace(/:/g, '');
  const isWhite = color === 'w';
  const primary = `url(#poke-grad-${uid})`;
  const accent = isWhite ? '#0284C7' : '#DC2626';
  const highlight = isWhite ? '#FACC15' : '#FB923C';
  const outline = isWhite ? '#0F172A' : '#090D16';
  const baseFill = isWhite ? '#E0F2FE' : '#451A23';

  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`poke-grad-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={isWhite ? '#FFFFFF' : '#3B2835'} />
          <stop offset="100%" stopColor={isWhite ? '#DBEAFE' : '#191118'} />
        </linearGradient>
      </defs>
      <ellipse cx="24" cy="41.5" rx="14" ry="3.5" fill={baseFill} stroke={outline} strokeWidth="1.5" />
      <rect x="13" y="37" width="22" height="4" rx="2" fill={accent} stroke={outline} strokeWidth="1.4" />

      {type === 'p' && (
        <g stroke={outline} strokeWidth="1.7" strokeLinejoin="round">
          <circle cx="24" cy="23" r="11" fill={primary} />
          <path d="M13 23a11 11 0 0 1 22 0z" fill={accent} />
          <line x1="13" y1="23" x2="35" y2="23" strokeWidth="2.2" />
          <circle cx="24" cy="23" r="3.6" fill="#FFFFFF" />
          <circle cx="24" cy="23" r="1.6" fill={highlight} stroke="none" />
        </g>
      )}

      {type === 'r' && (
        <g stroke={outline} strokeWidth="1.6" strokeLinejoin="round">
          <path d="M14 37l2-20 4-5h8l4 5 2 20z" fill={primary} />
          <path d="M15 17h18l-2-5h-12z" fill={accent} />
          <rect x="16" y="8" width="4" height="5" rx="1" fill={accent} />
          <rect x="22" y="7" width="4" height="6" rx="1" fill={highlight} />
          <rect x="28" y="8" width="4" height="5" rx="1" fill={accent} />
          <path d="M18 24l6-3 6 3-2 7h-8z" fill={accent} />
          <circle cx="21" cy="25" r="1.4" fill={highlight} stroke="none" />
          <circle cx="27" cy="25" r="1.4" fill={highlight} stroke="none" />
        </g>
      )}

      {type === 'n' && (
        <g stroke={outline} strokeWidth="1.6" strokeLinejoin="round">
          <path
            d="M16 37c0-7 4-10 5-14-3 1-6 1-7-1-1-2 3-7 7-10l-1-4 4 2 5-3-1 5c5 2 8 8 8 15 0 5-2 9-4 14z"
            fill={primary}
          />
          <path d="M27 11l6-3-2 6 4 2-5 3" fill={highlight} />
          <circle cx="21" cy="15.5" r="1.6" fill={accent} stroke="none" />
          <path d="M19 26l7-4-2 5 5-2-6 7z" fill={accent} />
        </g>
      )}

      {type === 'b' && (
        <g stroke={outline} strokeWidth="1.6" strokeLinejoin="round">
          <ellipse cx="24" cy="11" rx="9" ry="2.8" fill="none" stroke={highlight} strokeWidth="1.8" />
          <path d="M16 37c1-8 3-13 4-17-2-2-2-6 4-10 6 4 6 8 4 10 1 4 3 9 4 17z" fill={primary} />
          <path d="M19 20c3-2 7-2 10 0l-5 10z" fill={accent} />
          <polygon points="24,13 26.5,17 24,21 21.5,17" fill={highlight} />
        </g>
      )}

      {type === 'q' && (
        <g stroke={outline} strokeWidth="1.6" strokeLinejoin="round">
          <path d="M10 18l8 5 6-13 6 13 8-5-4 19H14z" fill={accent} />
          <path d="M15 37c1-8 4-13 9-16 5 3 8 8 9 16z" fill={primary} />
          <polygon points="24,6 26,11 31,11.5 27,15 28,20 24,17.5 20,20 21,15 17,11.5 22,11" fill={highlight} />
          <circle cx="24" cy="28" r="3" fill={highlight} />
        </g>
      )}

      {type === 'k' && (
        <g stroke={outline} strokeWidth="1.6" strokeLinejoin="round">
          <path d="M14 14l4-7 6 5 6-5 4 7-3 5H17z" fill={highlight} />
          <path d="M13 37c1-9 3-15 6-18h10c3 3 5 9 6 18z" fill={primary} />
          <path d="M18 19l6 7 6-7v11H18z" fill={accent} />
          <circle cx="24" cy="29" r="3.5" fill="#FFFFFF" />
          <path d="M20.5 29h7" stroke={outline} strokeWidth="1.5" />
          <circle cx="24" cy="29" r="1.4" fill={highlight} stroke="none" />
        </g>
      )}
    </svg>
  );
};

/* ============================================================================
 * 5. HOLLOW KNIGHT — HALLOWNEST PIECES
 * ============================================================================ */
const HollowKnightPiece: React.FC<{
  type: PieceSymbol;
  color: 'w' | 'b';
  className: string;
}> = ({ type, color, className }) => {
  const isWhite = color === 'w';
  const shell = isWhite ? '#F1F5F9' : '#181E2B';
  const cloak = isWhite ? '#94A3B8' : '#090D16';
  const outline = isWhite ? '#0F172A' : '#CBD5E1';
  const eyeGlow = isWhite ? '#0F172A' : '#38BDF8';
  const soulGlow = isWhite ? '#38BDF8' : '#7DD3FC';

  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      <path d="M12 41h24l-2-4H14z" fill={cloak} stroke={outline} strokeWidth="1.3" />

      {type === 'p' && (
        <g stroke={outline} strokeWidth="1.5" strokeLinejoin="round">
          <path d="M16 37l2-13h12l2 13-4-2-4 2-4-2z" fill={cloak} />
          <path
            d="M17 16c-1-4-1-8 1-10 1 3 3 5 6 5s5-2 6-5c2 2 2 6 1 10 1 4-1 8-7 8s-8-4-7-8z"
            fill={shell}
          />
          <ellipse cx="20.5" cy="18.5" rx="2.1" ry="2.8" fill={eyeGlow} stroke="none" />
          <ellipse cx="27.5" cy="18.5" rx="2.1" ry="2.8" fill={eyeGlow} stroke="none" />
        </g>
      )}

      {type === 'r' && (
        <g stroke={outline} strokeWidth="1.5" strokeLinejoin="round">
          <path d="M15 37l2-21h14l2 21z" fill={cloak} />
          <path d="M17 16V9l3 3 4-5 4 5 3-3v7c0 3-3 5-7 5s-7-2-7-5z" fill={shell} />
          <path d="M19 25l5 3 5-3v7l-5 3-5-3z" fill={shell} />
          <circle cx="21" cy="15.5" r="1.5" fill={eyeGlow} stroke="none" />
          <circle cx="27" cy="15.5" r="1.5" fill={eyeGlow} stroke="none" />
        </g>
      )}

      {type === 'n' && (
        <g stroke={outline} strokeWidth="1.5" strokeLinejoin="round">
          <path d="M15 37c1-7 4-13 6-16-4-1-6-4-5-8 2 2 5 2 7 0l1-5 3 4 4-3-1 6c4 3 6 10 5 22z" fill={shell} />
          <path d="M18 25c4-2 8-1 12 2v10H16z" fill={cloak} />
          <ellipse cx="22" cy="16" rx="1.6" ry="2.2" fill={eyeGlow} stroke="none" />
          <path d="M14 10c2 2 4 3 6 3" stroke={soulGlow} strokeWidth="1.6" fill="none" />
        </g>
      )}

      {type === 'b' && (
        <g stroke={outline} strokeWidth="1.5" strokeLinejoin="round">
          <line x1="35" y1="7" x2="15" y2="35" stroke={soulGlow} strokeWidth="2.1" strokeLinecap="round" />
          <path d="M16 37l4-14h8l4 14z" fill={cloak} />
          <path d="M18 19c-2-5-2-10 0-13 2 4 4 6 6 6s4-2 6-6c2 3 2 8 0 13-1 3-3 4-6 4s-5-1-6-4z" fill={shell} />
          <ellipse cx="21" cy="18.5" rx="1.7" ry="2.6" transform="rotate(-12 21 18.5)" fill={eyeGlow} stroke="none" />
          <ellipse cx="27" cy="18.5" rx="1.7" ry="2.6" transform="rotate(12 27 18.5)" fill={eyeGlow} stroke="none" />
        </g>
      )}

      {type === 'q' && (
        <g stroke={outline} strokeWidth="1.5" strokeLinejoin="round">
          <path d="M14 37c2-9 4-14 6-17h8c2 3 4 8 6 17z" fill={cloak} />
          <path d="M24 21c-5 0-8-3-8-7l-4-6 5 3 2-6 5 5 5-5 2 6 5-3-4 6c0 4-3 7-8 7z" fill={shell} />
          <circle cx="24" cy="15" r="2.2" fill={soulGlow} stroke="none" />
          <ellipse cx="20.5" cy="17" rx="1.3" ry="2" fill={eyeGlow} stroke="none" />
          <ellipse cx="27.5" cy="17" rx="1.3" ry="2" fill={eyeGlow} stroke="none" />
        </g>
      )}

      {type === 'k' && (
        <g stroke={outline} strokeWidth="1.5" strokeLinejoin="round">
          <path d="M15 37l2-14h14l2 14z" fill={cloak} />
          <path
            d="M17 23l-3-12 5 4 2-8 3 6 3-6 2 8 5-4-3 12c-2 2-4 3-7 3s-5-1-7-3z"
            fill={shell}
          />
          <ellipse cx="21" cy="20" rx="1.5" ry="2.3" fill={eyeGlow} stroke="none" />
          <ellipse cx="27" cy="20" rx="1.5" ry="2.3" fill={eyeGlow} stroke="none" />
          <circle cx="24" cy="13" r="1.6" fill={soulGlow} stroke="none" />
        </g>
      )}
    </svg>
  );
};

/* ============================================================================
 * 6. IMPERIAL CARTOGRAPHER PIECES
 * ============================================================================ */
const ImperialPiece: React.FC<{
  type: PieceSymbol;
  color: 'w' | 'b';
  className: string;
}> = ({ type, color, className }) => {
  const fill = color === 'w' ? '#F8F0DC' : '#1E293B';
  const rim = color === 'w' ? '#92400E' : '#D97706';
  const stroke = color === 'w' ? '#1E293B' : '#090D16';

  return (
    <svg viewBox="0 0 46 46" className={className} aria-hidden="true">
      <rect x="11" y="36" width="24" height="4" rx="1.5" fill={rim} stroke={stroke} strokeWidth="1.3" />
      {type === 'p' && (
        <g stroke={stroke} strokeWidth="1.5" fill={fill}>
          <circle cx="23" cy="15" r="5" />
          <path d="M16 36l4-15h6l4 15z" />
        </g>
      )}
      {type === 'r' && (
        <g stroke={stroke} strokeWidth="1.5" fill={fill}>
          <path d="M14 36V12h4v4h3v-4h4v4h3v-4h4v24z" />
          <line x1="14" y1="21" x2="32" y2="21" stroke={rim} strokeWidth="1.4" />
        </g>
      )}
      {type === 'n' && (
        <g stroke={stroke} strokeWidth="1.5" fill={fill}>
          <path d="M15 36l2-13-4-2 5-10 8-2 5 6-3 7 3 14z" />
          <circle cx="21" cy="14" r="1.5" fill={rim} stroke="none" />
        </g>
      )}
      {type === 'b' && (
        <g stroke={stroke} strokeWidth="1.5" fill={fill}>
          <polygon points="23,7 30,18 27,36 19,36 16,18" />
          <circle cx="23" cy="18" r="2.2" fill={rim} stroke="none" />
        </g>
      )}
      {type === 'q' && (
        <g stroke={stroke} strokeWidth="1.5" fill={fill}>
          <polygon points="11,14 18,22 23,8 28,22 35,14 31,36 15,36" />
          <circle cx="23" cy="24" r="2.6" fill={rim} stroke="none" />
        </g>
      )}
      {type === 'k' && (
        <g stroke={stroke} strokeWidth="1.5" fill={fill}>
          <path d="M23 6v7M19.5 9.5h7" stroke={rim} strokeWidth="2.2" strokeLinecap="round" />
          <polygon points="14,16 23,13 32,16 30,36 16,36" />
        </g>
      )}
    </svg>
  );
};
