import React, { useState } from 'react';
import { Swords, X } from 'lucide-react';
import {
  BoardPaletteId,
  CampaignMap,
  ChessThemeId,
  CountryInfo,
  CustomBoardColors,
  TeamId,
} from '../types/game';
import { CountryFlagBadge } from '../data/countryFlags';
import { ThemePickerBar } from './ThemePickerBar';
import { BoardColorPicker } from './BoardColorPicker';

interface MatchSetupModalProps {
  campaign: CampaignMap;
  country: CountryInfo;
  activeTheme: ChessThemeId;
  boardPaletteId: BoardPaletteId;
  customBoardColors: CustomBoardColors;
  onSelectTheme: (theme: ChessThemeId) => void;
  onSelectBoardPalette: (id: BoardPaletteId) => void;
  onChangeCustomBoardColors: (colors: CustomBoardColors) => void;
  onLaunch: (params: {
    whiteTeam: TeamId;
    playerWhiteName: string;
    playerBlackName: string;
  }) => void;
  onClose: () => void;
}

export const MatchSetupModal: React.FC<MatchSetupModalProps> = ({
  campaign,
  country,
  activeTheme,
  boardPaletteId,
  customBoardColors,
  onSelectTheme,
  onSelectBoardPalette,
  onChangeCustomBoardColors,
  onLaunch,
  onClose,
}) => {
  const [whiteTeam, setWhiteTeam] = useState<TeamId>('teamA');
  const [playerA, setPlayerA] = useState(campaign.teamA.members[0] ?? campaign.teamA.name);
  const [playerB, setPlayerB] = useState(campaign.teamB.members[0] ?? campaign.teamB.name);

  const handleStart = (e: React.FormEvent) => {
    e.preventDefault();
    onLaunch({
      whiteTeam,
      playerWhiteName: whiteTeam === 'teamA' ? playerA : playerB,
      playerBlackName: whiteTeam === 'teamA' ? playerB : playerA,
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <form
        onSubmit={handleStart}
        className="w-full max-w-2xl rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-6 shadow-2xl space-y-5 my-auto"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              <CountryFlagBadge countryId={country.id} className="w-5 h-3.5" />
              <span>
                {country.continent} · {country.sizeTierLabel} · {country.requiredWins}{' '}
                {country.requiredWins > 1 ? 'victoires requises' : 'victoire requise'}
              </span>
            </div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white mt-1">
              Préparer le duel pour {country.nameFr}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer"
            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 p-4 space-y-2.5">
            <div className="flex items-center justify-between">
              <span
                className="text-xs font-semibold"
                style={{ color: campaign.teamA.colorHex }}
              >
                {campaign.teamA.name}
              </span>
              <button
                type="button"
                onClick={() => setWhiteTeam('teamA')}
                className={`px-2.5 py-1 rounded-md text-[11px] font-medium border transition-colors ${
                  whiteTeam === 'teamA'
                    ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-950 border-slate-900 dark:border-white'
                    : 'bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-800 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {whiteTeam === 'teamA' ? 'Joue les Blancs' : 'Joue les Noirs'}
              </button>
            </div>
            <select
              value={playerA}
              onChange={(e) => setPlayerA(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm text-slate-900 dark:text-slate-100"
            >
              {campaign.teamA.members.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 p-4 space-y-2.5">
            <div className="flex items-center justify-between">
              <span
                className="text-xs font-semibold"
                style={{ color: campaign.teamB.colorHex }}
              >
                {campaign.teamB.name}
              </span>
              <button
                type="button"
                onClick={() => setWhiteTeam('teamB')}
                className={`px-2.5 py-1 rounded-md text-[11px] font-medium border transition-colors ${
                  whiteTeam === 'teamB'
                    ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-950 border-slate-900 dark:border-white'
                    : 'bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-800 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {whiteTeam === 'teamB' ? 'Joue les Blancs' : 'Joue les Noirs'}
              </button>
            </div>
            {campaign.teamB.isBot ? (
              <div className="px-3 py-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm text-slate-700 dark:text-slate-300">
                Automate IA ({campaign.teamB.botDifficulty})
              </div>
            ) : (
              <select
                value={playerB}
                onChange={(e) => setPlayerB(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm text-slate-900 dark:text-slate-100"
              >
                {campaign.teamB.members.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            )}
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-800 dark:text-slate-200">
              Style des pièces &amp; thème
            </span>
            <span className="text-slate-500 dark:text-slate-400">
              Indépendant de l’adversaire
            </span>
          </div>
          <ThemePickerBar
            activeTheme={activeTheme}
            onSelectTheme={onSelectTheme}
            compact
          />
        </div>

        <BoardColorPicker
          paletteId={boardPaletteId}
          customColors={customBoardColors}
          onSelectPalette={onSelectBoardPalette}
          onChangeCustomColors={onChangeCustomBoardColors}
        />

        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-sm font-medium"
          >
            Annuler
          </button>
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-5 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-sm font-semibold"
          >
            <Swords className="w-4 h-4" />
            <span>Commencer la partie</span>
          </button>
        </div>
      </form>
    </div>
  );
};
