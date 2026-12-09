import { BoardPaletteId, ChessThemeId, CustomBoardColors } from '../types/game';

export interface ChessThemeConfig {
  id: ChessThemeId;
  name: string;
  subtitle: string;
  previewImage: string;
  lightSquare: string;
  darkSquare: string;
  selectedSquare: string;
  lastMoveSquare: string;
  checkSquare: string;
  boardFrameBg: string;
  boardBorder: string;
  coordColor: string;
  whiteLabel: string;
  blackLabel: string;
  accentColor: string;
  frameHeaderText?: string;
}

export const CHESS_THEMES: Record<ChessThemeId, ChessThemeConfig> = {
  classic: {
    id: 'classic',
    name: 'Classique Staunton',
    subtitle: 'Noyer & érable de tournoi',
    previewImage: './src/assets/images/theme_classic_staunton_1796799714218.jpg',
    lightSquare: '#F2E3C6',
    darkSquare: '#8B5A3C',
    selectedSquare: 'rgba(245, 158, 11, 0.52)',
    lastMoveSquare: 'rgba(234, 179, 8, 0.34)',
    checkSquare: 'rgba(220, 38, 38, 0.68)',
    boardFrameBg: '#3A2214',
    boardBorder: '#7D4E2D',
    coordColor: '#DEC8A4',
    whiteLabel: 'Blancs',
    blackLabel: 'Noirs',
    accentColor: '#D97706',
  },
  love_is_war: {
    id: 'love_is_war',
    name: 'Love Is War',
    subtitle: 'Conseil des élèves & velours pourpre',
    previewImage: './src/assets/images/theme_love_is_war_1796801120452.jpg',
    lightSquare: '#FAF0DC',
    darkSquare: '#7C1628',
    selectedSquare: 'rgba(251, 191, 36, 0.52)',
    lastMoveSquare: 'rgba(244, 63, 94, 0.34)',
    checkSquare: 'rgba(225, 29, 72, 0.72)',
    boardFrameBg: '#3B0A14',
    boardBorder: '#D4AF37',
    coordColor: '#FDE68A',
    whiteLabel: 'Ivoire Royal',
    blackLabel: 'Velours Pourpre',
    accentColor: '#F43F5E',
    frameHeaderText: 'Académie Shuchiin · Guerre Stratégique',
  },
  hazbin_hotel: {
    id: 'hazbin_hotel',
    name: 'Hazbin Hotel',
    subtitle: 'Art Déco infernal, or & néon carmin',
    previewImage: './src/assets/images/theme_hazbin_hotel_1796801120428.jpg',
    lightSquare: '#EAD2A4',
    darkSquare: '#1C1321',
    selectedSquare: 'rgba(251, 113, 133, 0.50)',
    lastMoveSquare: 'rgba(234, 179, 8, 0.36)',
    checkSquare: 'rgba(244, 63, 94, 0.78)',
    boardFrameBg: '#140B16',
    boardBorder: '#E11D48',
    coordColor: '#FDA4AF',
    whiteLabel: 'Étoiles Dorées',
    blackLabel: 'Ombres de l’Hôtel',
    accentColor: '#E11D48',
    frameHeaderText: 'Hazbin Hotel · Salon Art Déco',
  },
  pokemon: {
    id: 'pokemon',
    name: 'Pokémon · Arène',
    subtitle: 'Stade élémentaire & créatures',
    previewImage: './src/assets/images/theme_pokemon_arena_1796799714751.jpg',
    lightSquare: '#F5E79E',
    darkSquare: '#2F7D4C',
    selectedSquare: 'rgba(56, 189, 248, 0.55)',
    lastMoveSquare: 'rgba(250, 204, 21, 0.45)',
    checkSquare: 'rgba(239, 68, 68, 0.72)',
    boardFrameBg: '#163B28',
    boardBorder: '#EAB308',
    coordColor: '#FDE047',
    whiteLabel: 'Ciel Azur',
    blackLabel: 'Braise Écarlate',
    accentColor: '#EAB308',
    frameHeaderText: 'Arène Tactique Élémentaire',
  },
  hollow_knight: {
    id: 'hollow_knight',
    name: 'Hollow Knight',
    subtitle: 'Ruines d’Hallownest & Âme',
    previewImage: './src/assets/images/theme_hollow_knight_1796799715013.jpg',
    lightSquare: '#9FB1C4',
    darkSquare: '#1C2433',
    selectedSquare: 'rgba(125, 211, 252, 0.45)',
    lastMoveSquare: 'rgba(56, 189, 248, 0.28)',
    checkSquare: 'rgba(249, 115, 22, 0.72)',
    boardFrameBg: '#0D131F',
    boardBorder: '#475569',
    coordColor: '#94A3B8',
    whiteLabel: 'Engeance Pâle',
    blackLabel: 'Chevaliers du Vide',
    accentColor: '#38BDF8',
    frameHeaderText: 'Sanctuaire d’Hallownest',
  },
  imperial: {
    id: 'imperial',
    name: 'Cartographe Impérial',
    subtitle: 'Parchemin, laiton & ardoise',
    previewImage: './src/assets/images/world_cartographer_banner_1796799715492.jpg',
    lightSquare: '#DFD2B5',
    darkSquare: '#334155',
    selectedSquare: 'rgba(217, 119, 6, 0.45)',
    lastMoveSquare: 'rgba(148, 163, 184, 0.35)',
    checkSquare: 'rgba(225, 29, 72, 0.65)',
    boardFrameBg: '#1E293B',
    boardBorder: '#B45309',
    coordColor: '#CBD5E1',
    whiteLabel: 'Flotte Ivoire',
    blackLabel: 'Garde d’Ardoise',
    accentColor: '#F59E0B',
  },
};

export const CHESS_THEME_LIST: ChessThemeConfig[] = [
  CHESS_THEMES.classic,
  CHESS_THEMES.love_is_war,
  CHESS_THEMES.hazbin_hotel,
  CHESS_THEMES.pokemon,
  CHESS_THEMES.hollow_knight,
  CHESS_THEMES.imperial,
];

export interface BoardPaletteOption {
  id: BoardPaletteId;
  name: string;
  lightSquare: string;
  darkSquare: string;
  frameBg?: string;
  borderColor?: string;
}

export const BOARD_PALETTES: BoardPaletteOption[] = [
  {
    id: 'theme',
    name: 'Couleurs du thème',
    lightSquare: '#F2E3C6',
    darkSquare: '#8B5A3C',
  },
  {
    id: 'emerald_ivory',
    name: 'Émeraude & Ivoire',
    lightSquare: '#EFF6EF',
    darkSquare: '#2D6A4F',
    frameBg: '#1B4332',
    borderColor: '#52B788',
  },
  {
    id: 'slate_ice',
    name: 'Glacier & Ardoise',
    lightSquare: '#E2E8F0',
    darkSquare: '#475569',
    frameBg: '#1E293B',
    borderColor: '#94A3B8',
  },
  {
    id: 'sakura_cream',
    name: 'Cerisier & Crème',
    lightSquare: '#FDF2F8',
    darkSquare: '#9D174D',
    frameBg: '#500724',
    borderColor: '#F472B6',
  },
  {
    id: 'ocean_sand',
    name: 'Lagon & Sable',
    lightSquare: '#F5EFE6',
    darkSquare: '#0E7490',
    frameBg: '#164E63',
    borderColor: '#22D3EE',
  },
  {
    id: 'amethyst_pearl',
    name: 'Améthyste & Perle',
    lightSquare: '#F3E8FF',
    darkSquare: '#6D28D9',
    frameBg: '#3B0764',
    borderColor: '#C084FC',
  },
  {
    id: 'midnight_gold',
    name: 'Nuit & Laiton',
    lightSquare: '#EAE0CC',
    darkSquare: '#1E293B',
    frameBg: '#0F172A',
    borderColor: '#D97706',
  },
];

export function resolveBoardColors(
  themeId: ChessThemeId,
  paletteId: BoardPaletteId,
  custom: CustomBoardColors
): {
  lightSquare: string;
  darkSquare: string;
  boardFrameBg: string;
  boardBorder: string;
} {
  const theme = CHESS_THEMES[themeId];
  if (paletteId === 'theme') {
    return {
      lightSquare: theme.lightSquare,
      darkSquare: theme.darkSquare,
      boardFrameBg: theme.boardFrameBg,
      boardBorder: theme.boardBorder,
    };
  }
  if (paletteId === 'custom') {
    return {
      lightSquare: custom.lightSquare,
      darkSquare: custom.darkSquare,
      boardFrameBg: theme.boardFrameBg,
      boardBorder: theme.boardBorder,
    };
  }
  const preset = BOARD_PALETTES.find((p) => p.id === paletteId);
  return {
    lightSquare: preset?.lightSquare ?? theme.lightSquare,
    darkSquare: preset?.darkSquare ?? theme.darkSquare,
    boardFrameBg: preset?.frameBg ?? theme.boardFrameBg,
    boardBorder: preset?.borderColor ?? theme.boardBorder,
  };
}
