export type UiTheme = 'light' | 'dark';

export type ChessThemeId =
  | 'classic'
  | 'pokemon'
  | 'hollow_knight'
  | 'love_is_war'
  | 'hazbin_hotel'
  | 'imperial';

export type BoardPaletteId =
  | 'theme'
  | 'emerald_ivory'
  | 'slate_ice'
  | 'sakura_cream'
  | 'ocean_sand'
  | 'amethyst_pearl'
  | 'midnight_gold'
  | 'custom';

export interface CustomBoardColors {
  lightSquare: string;
  darkSquare: string;
}

export type ContinentId =
  | 'Europe'
  | 'Asie'
  | 'Afrique'
  | 'Amériques'
  | 'Océanie'
  | 'Antarctique';

export type TeamId = 'teamA' | 'teamB';

export type MatchOutcome = 'teamA' | 'teamB' | 'draw';

export type BotDifficulty = 'novice' | 'tactician' | 'master';

export type ChallengeStatus = 'pending' | 'accepted' | 'refused';

export interface CountryInfo {
  id: string;
  rawName: string;
  nameFr: string;
  continent: ContinentId;
  requiredWins: number; // 1 to 10
  sizeTierLabel: string;
  population: number; // inhabitants
  areaKm2: number; // km²
}

export interface ShootoutRecord {
  id: string;
  winner: MatchOutcome; // 'draw' = Pat / Nul (neutral color, 0 points)
  reason: string;
  dateIso: string;
  movesCount: number;
  whiteTeam: TeamId;
  themeId: ChessThemeId;
  playerWhite?: string;
  playerBlack?: string;
}

export interface CountryChallenge {
  id: string;
  countryId: string;
  requesterTeam: TeamId;
  occupantTeam: TeamId;
  status: ChallengeStatus;
  createdAt: string;
  decidedAt?: string;
  note?: string;
}

export interface PendingRemiseEnJeu {
  id: string;
  countryId: string;
  requesterTeam: TeamId;
  requesterName: string;
  requesterUid?: string;
  occupantTeam: TeamId;
  createdAt: string;
}

export interface CountryState {
  countryId: string;
  occupant: TeamId | null;
  teamAWins: number;
  teamBWins: number;
  draws: number;
  history: ShootoutRecord[];
  contested: boolean;
  lastChallengeStatus?: ChallengeStatus;
  lastChallengeNote?: string;
}

export interface TeamConfig {
  name: string;
  colorHex: string;
  colorName: string;
  members: string[];
  isBot: boolean;
  botDifficulty: BotDifficulty;
  uid?: string | null;
}

export interface CampaignMap {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
  teamA: TeamConfig;
  teamB: TeamConfig;
  countries: Record<string, CountryState>;
  challenges: CountryChallenge[];
  isOnline?: boolean;
  joinCode?: string;
  ownerUid?: string;
  memberUids?: string[];
  pendingRemises?: Record<string, PendingRemiseEnJeu>;
  activeMatchIds?: Record<string, string>;
}

export interface LiveChessMatch {
  id: string;
  campaignId: string;
  countryId: string;
  fen: string;
  moves: string[];
  lastMove?: { from: string; to: string } | null;
  whiteTeam: TeamId;
  blackTeam: TeamId;
  whiteUid: string | null;
  blackUid: string | null;
  whiteName: string;
  blackName: string;
  status: 'playing' | 'finished';
  outcome?: MatchOutcome | null;
  reason?: string | null;
  createdAt: string;
  updatedAt: string;
  memberUids: string[];
}

export interface ActiveMatchContext {
  mode: 'campaign' | 'training';
  campaignId?: string;
  countryId?: string;
  whiteTeam: TeamId;
  blackTeam: TeamId;
  playerWhiteName: string;
  playerBlackName: string;
  botSide: 'w' | 'b' | null;
  botDifficulty: BotDifficulty;
  liveMatchId?: string;
  localControlledColor?: 'w' | 'b' | 'both';
}
