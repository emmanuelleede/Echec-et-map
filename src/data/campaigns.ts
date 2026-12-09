import {
  BoardPaletteId,
  BotDifficulty,
  CampaignMap,
  ChallengeStatus,
  ChessThemeId,
  CountryChallenge,
  CountryState,
  CustomBoardColors,
  MatchOutcome,
  ShootoutRecord,
  TeamConfig,
  TeamId,
  UiTheme,
} from '../types/game';
import { COUNTRIES_BY_ID } from './countries';

const CAMPAIGNS_STORAGE_KEY = 'echecs_conquete_campaigns_v2';
const ACTIVE_CAMPAIGN_KEY = 'echecs_conquete_active_campaign_v2';
const ACTIVE_THEME_KEY = 'echecs_conquete_theme_v2';
const PLAYER_PSEUDO_KEY = 'echecs_conquete_pseudo_v2';
const UI_THEME_KEY = 'echecs_conquete_ui_theme_v1';
const BOARD_PALETTE_KEY = 'echecs_conquete_board_palette_v1';
const CUSTOM_BOARD_COLORS_KEY = 'echecs_conquete_custom_board_colors_v1';

export const TEAM_COLOR_PRESETS = [
  { name: 'Cobalt', hex: '#2563EB' },
  { name: 'Carmin', hex: '#E11D48' },
  { name: 'Émeraude', hex: '#059669' },
  { name: 'Ambre', hex: '#D97706' },
  { name: 'Indigo', hex: '#4F46E5' },
  { name: 'Turquoise', hex: '#0D9488' },
];

export function loadUiTheme(): UiTheme {
  try {
    const val = localStorage.getItem(UI_THEME_KEY);
    if (val === 'light' || val === 'dark') return val;
  } catch {
    // Ignore
  }
  return 'light'; // Crisp daylight cartographer mode or dark choice — let's default light or dark? Let's default 'dark' or 'light'? Wait: user said "changer le thème sombre de l'appli en clair si besoin", so keeping 'dark' as default with 1-click toggle to 'light' matches their mental model!
}

export function saveUiTheme(theme: UiTheme): void {
  try {
    localStorage.setItem(UI_THEME_KEY, theme);
  } catch {
    // Ignore
  }
}

export function loadBoardPalette(): BoardPaletteId {
  try {
    const val = localStorage.getItem(BOARD_PALETTE_KEY) as BoardPaletteId | null;
    if (val) return val;
  } catch {
    // Ignore
  }
  return 'theme';
}

export function saveBoardPalette(id: BoardPaletteId): void {
  try {
    localStorage.setItem(BOARD_PALETTE_KEY, id);
  } catch {
    // Ignore
  }
}

export function loadCustomBoardColors(): CustomBoardColors {
  try {
    const raw = localStorage.getItem(CUSTOM_BOARD_COLORS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed.lightSquare && parsed.darkSquare) return parsed;
    }
  } catch {
    // Ignore
  }
  return { lightSquare: '#F1F5F9', darkSquare: '#3B82F6' };
}

export function saveCustomBoardColors(colors: CustomBoardColors): void {
  try {
    localStorage.setItem(CUSTOM_BOARD_COLORS_KEY, JSON.stringify(colors));
  } catch {
    // Ignore
  }
}

export function loadPlayerPseudo(): string {
  try {
    return localStorage.getItem(PLAYER_PSEUDO_KEY) ?? '';
  } catch {
    return '';
  }
}

export function savePlayerPseudo(pseudo: string): void {
  try {
    localStorage.setItem(PLAYER_PSEUDO_KEY, pseudo.trim());
  } catch {
    // Ignore
  }
}

export function createStarterCampaignsForPlayer(
  playerPseudo: string,
  opponentPseudo: string,
  opponentIsBot: boolean,
  botDifficulty: BotDifficulty = 'tactician',
  playerColorHex = '#2563EB',
  opponentColorHex = '#E11D48'
): CampaignMap[] {
  const now = new Date().toISOString();
  const cleanPlayer = playerPseudo.trim() || 'Joueur 1';
  const cleanOpponent = opponentIsBot
    ? opponentPseudo.trim() || 'Bot Stratège'
    : opponentPseudo.trim() || 'Adversaire';

  const mainChallenge: CampaignMap = {
    id: `camp-${Date.now()}`,
    name: `${cleanPlayer} vs ${cleanOpponent}`,
    createdAt: now,
    updatedAt: now,
    teamA: {
      name: cleanPlayer,
      colorHex: playerColorHex,
      colorName: 'Couleur joueur',
      members: [cleanPlayer],
      isBot: false,
      botDifficulty: 'tactician',
    },
    teamB: {
      name: cleanOpponent,
      colorHex: opponentColorHex,
      colorName: 'Couleur adversaire',
      members: [cleanOpponent],
      isBot: opponentIsBot,
      botDifficulty,
    },
    countries: {},
    challenges: [],
  };

  return [mainChallenge];
}

export function loadCampaigns(): CampaignMap[] {
  try {
    const raw = localStorage.getItem(CAMPAIGNS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch {
    // Fallback
  }
  return [];
}

export function saveCampaigns(campaigns: CampaignMap[]): void {
  try {
    localStorage.setItem(CAMPAIGNS_STORAGE_KEY, JSON.stringify(campaigns));
  } catch {
    // Ignore
  }
}

export function loadActiveCampaignId(campaigns: CampaignMap[]): string {
  try {
    const id = localStorage.getItem(ACTIVE_CAMPAIGN_KEY);
    if (id && campaigns.some((c) => c.id === id)) return id;
  } catch {
    // Ignore
  }
  return campaigns[0]?.id ?? '';
}

export function saveActiveCampaignId(id: string): void {
  try {
    localStorage.setItem(ACTIVE_CAMPAIGN_KEY, id);
  } catch {
    // Ignore
  }
}

export function loadActiveTheme(): ChessThemeId {
  try {
    const t = localStorage.getItem(ACTIVE_THEME_KEY) as ChessThemeId | null;
    if (
      t === 'classic' ||
      t === 'pokemon' ||
      t === 'hollow_knight' ||
      t === 'love_is_war' ||
      t === 'hazbin_hotel' ||
      t === 'imperial'
    ) {
      return t;
    }
  } catch {
    // Ignore
  }
  return 'classic';
}

export function saveActiveTheme(theme: ChessThemeId): void {
  try {
    localStorage.setItem(ACTIVE_THEME_KEY, theme);
  } catch {
    // Ignore
  }
}

export function createCampaignMap(params: {
  name: string;
  teamA: TeamConfig;
  teamB: TeamConfig;
}): CampaignMap {
  const now = new Date().toISOString();
  return {
    id: `camp-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
    name: params.name.trim() || `${params.teamA.name} vs ${params.teamB.name}`,
    createdAt: now,
    updatedAt: now,
    teamA: params.teamA,
    teamB: params.teamB,
    countries: {},
    challenges: [],
  };
}

export function recordCountryMatchResult(
  campaign: CampaignMap,
  countryId: string,
  outcome: MatchOutcome,
  record: Omit<ShootoutRecord, 'id' | 'dateIso' | 'winner'>
): CampaignMap {
  const info = COUNTRIES_BY_ID[countryId];
  const requiredWins = info?.requiredWins ?? 1;

  const existing: CountryState = campaign.countries[countryId] ?? {
    countryId,
    occupant: null,
    teamAWins: 0,
    teamBWins: 0,
    draws: 0,
    history: [],
    contested: false,
  };

  const fullRecord: ShootoutRecord = {
    ...record,
    id: `match-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    dateIso: new Date().toISOString(),
    winner: outcome,
  };

  let teamAWins = existing.teamAWins;
  let teamBWins = existing.teamBWins;
  let draws = existing.draws;

  if (outcome === 'teamA') teamAWins += 1;
  else if (outcome === 'teamB') teamBWins += 1;
  else draws += 1;

  let occupant = existing.occupant;
  let contested = existing.contested;

  if (teamAWins >= requiredWins) {
    occupant = 'teamA';
    contested = false;
  } else if (teamBWins >= requiredWins) {
    occupant = 'teamB';
    contested = false;
  }

  return {
    ...campaign,
    updatedAt: new Date().toISOString(),
    countries: {
      ...campaign.countries,
      [countryId]: {
        ...existing,
        occupant,
        teamAWins,
        teamBWins,
        draws,
        contested,
        history: [...existing.history, fullRecord],
      },
    },
  };
}

export function resolveRemiseEnJeu(
  campaign: CampaignMap,
  countryId: string,
  requesterTeam: TeamId,
  decision: Exclude<ChallengeStatus, 'pending'>,
  note?: string
): CampaignMap {
  const existing = campaign.countries[countryId];
  if (!existing || !existing.occupant) return campaign;

  const now = new Date().toISOString();
  const challenge: CountryChallenge = {
    id: `chal-${Date.now()}`,
    countryId,
    requesterTeam,
    occupantTeam: existing.occupant,
    status: decision,
    createdAt: now,
    decidedAt: now,
    note,
  };

  const updatedCountry: CountryState =
    decision === 'accepted'
      ? {
          countryId,
          occupant: null,
          teamAWins: 0,
          teamBWins: 0,
          draws: 0,
          history: [],
          contested: true,
          lastChallengeStatus: 'accepted',
          lastChallengeNote:
            note || 'L’occupant a accepté de remettre le pays en jeu.',
        }
      : {
          ...existing,
          lastChallengeStatus: 'refused',
          lastChallengeNote:
            note || 'L’occupant a refusé de remettre le pays en jeu.',
        };

  return {
    ...campaign,
    updatedAt: now,
    countries: {
      ...campaign.countries,
      [countryId]: updatedCountry,
    },
    challenges: [challenge, ...campaign.challenges],
  };
}

export function evaluateBotChallengeDecision(
  campaign: CampaignMap,
  countryId: string,
  botDifficulty: BotDifficulty
): { decision: 'accepted' | 'refused'; note: string } {
  const info = COUNTRIES_BY_ID[countryId];
  const req = info?.requiredWins ?? 1;
  const botHeldCount = Object.values(campaign.countries).filter(
    (c) => c.occupant === 'teamB'
  ).length;

  const acceptChance =
    botDifficulty === 'novice'
      ? 0.72
      : botDifficulty === 'tactician'
      ? req >= 7
        ? 0.38
        : 0.58
      : req >= 7
      ? 0.25
      : botHeldCount > 3
      ? 0.55
      : 0.35;

  const accepted = Math.random() < acceptChance;
  if (accepted) {
    return {
      decision: 'accepted',
      note: 'Le Bot accepte le défi et remet ce territoire en jeu.',
    };
  }
  return {
    decision: 'refused',
    note: `Le Bot refuse de remettre ${info?.nameFr ?? 'ce pays'} en jeu pour préserver son avantage stratégique.`,
  };
}
