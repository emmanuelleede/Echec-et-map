import React from 'react';
import { Check, Equal, CircleDashed } from 'lucide-react';
import { CampaignMap, CountryInfo, CountryState } from '../types/game';

interface ShootoutTrackerProps {
  country: CountryInfo;
  countryState?: CountryState;
  campaign: CampaignMap;
  compact?: boolean;
}

export const ShootoutTracker: React.FC<ShootoutTrackerProps> = ({
  country,
  countryState,
  campaign,
  compact = false,
}) => {
  const teamAWins = countryState?.teamAWins ?? 0;
  const teamBWins = countryState?.teamBWins ?? 0;
  const draws = countryState?.draws ?? 0;
  const history = countryState?.history ?? [];
  const target = country.requiredWins;

  const renderTeamTrack = (
    teamName: string,
    colorHex: string,
    wins: number
  ) => {
    const slots = Array.from({ length: target }, (_, i) => i < wins);
    return (
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-xs">
          <span className="font-medium text-slate-800 dark:text-slate-200 truncate">
            {teamName}
          </span>
          <span className="font-mono tabular-nums text-slate-600 dark:text-slate-300">
            {wins} / {target}
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {slots.map((filled, idx) => (
            <div
              key={idx}
              className={`${
                compact ? 'w-4 h-4' : 'w-6 h-6'
              } rounded-full flex items-center justify-center transition-all ${
                filled
                  ? 'text-white'
                  : 'bg-slate-100 dark:bg-slate-950/70 border border-dashed border-slate-400 dark:border-slate-600'
              }`}
              style={filled ? { backgroundColor: colorHex } : undefined}
              title={
                filled
                  ? `${teamName} — Victoire ${idx + 1}`
                  : `Victoire ${idx + 1} restante`
              }
            >
              {filled && (
                <Check
                  className={compact ? 'w-2.5 h-2.5' : 'w-3.5 h-3.5'}
                  strokeWidth={3}
                />
              )}
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-4">
      <div className="space-y-3">
        {renderTeamTrack(campaign.teamA.name, campaign.teamA.colorHex, teamAWins)}
        {renderTeamTrack(campaign.teamB.name, campaign.teamB.colorHex, teamBWins)}
      </div>

      {!compact && (
        <div className="pt-3 border-t border-slate-200 dark:border-slate-800/80">
          <div className="flex items-center justify-between text-xs mb-2">
            <span className="font-medium text-slate-700 dark:text-slate-300">
              Tableau des manches
            </span>
            <span className="text-slate-500 dark:text-slate-400 tabular-nums">
              {history.length} {history.length > 1 ? 'parties' : 'partie'} · {draws}{' '}
              {draws > 1 ? 'pats neutres' : 'pat neutre'}
            </span>
          </div>

          {history.length === 0 ? (
            <div className="flex items-center gap-2 text-xs text-slate-500 py-1">
              <CircleDashed className="w-4 h-4" />
              <span>Aucune partie disputée sur ce territoire pour le moment.</span>
            </div>
          ) : (
            <div className="flex flex-wrap items-center gap-2">
              {history.map((rec, idx) => {
                const isA = rec.winner === 'teamA';
                const isB = rec.winner === 'teamB';
                const isDraw = rec.winner === 'draw';
                const bg = isA
                  ? campaign.teamA.colorHex
                  : isB
                  ? campaign.teamB.colorHex
                  : '#64748B';

                const title = isDraw
                  ? `Manche ${idx + 1} : Pat / Nul — Couleur neutre (+0 point)`
                  : `Manche ${idx + 1} : Victoire ${
                      isA ? campaign.teamA.name : campaign.teamB.name
                    } (${rec.reason})`;

                return (
                  <div
                    key={rec.id}
                    title={title}
                    className="flex flex-col items-center gap-1"
                  >
                    <div
                      className="w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-bold shadow-xs"
                      style={{ backgroundColor: bg }}
                    >
                      {isDraw ? (
                        <Equal className="w-3.5 h-3.5" strokeWidth={2.5} />
                      ) : (
                        <Check className="w-3.5 h-3.5" strokeWidth={3} />
                      )}
                    </div>
                    <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                      M{idx + 1}
                    </span>
                  </div>
                );
              })}
            </div>
          )}

          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-2">
            Pat / Nul : pastille grise neutre — personne ne gagne de point.
          </p>
        </div>
      )}
    </div>
  );
};
