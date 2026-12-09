import React from 'react';
import { ChessThemeId } from '../types/game';
import { CHESS_THEME_LIST } from '../data/themes';
import { ChessPieceSvg } from './ChessPieceSvg';

interface ThemePickerBarProps {
  activeTheme: ChessThemeId;
  onSelectTheme: (theme: ChessThemeId) => void;
  compact?: boolean;
}

export const ThemePickerBar: React.FC<ThemePickerBarProps> = ({
  activeTheme,
  onSelectTheme,
  compact = false,
}) => {
  return (
    <div
      className={
        compact
          ? 'grid grid-cols-2 sm:grid-cols-3 gap-2'
          : 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5'
      }
    >
      {CHESS_THEME_LIST.map((theme) => {
        const isActive = activeTheme === theme.id;
        return (
          <button
            key={theme.id}
            type="button"
            onClick={() => onSelectTheme(theme.id)}
            className={`group text-left rounded-xl border transition-all overflow-hidden focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
              isActive
                ? 'border-amber-500 bg-amber-500/10 dark:bg-slate-800/90 shadow-md'
                : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 hover:border-slate-400 dark:hover:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-800/50'
            }`}
          >
            {!compact && (
              <div className="relative h-28 w-full overflow-hidden bg-slate-200 dark:bg-slate-950">
                <img
                  src={theme.previewImage}
                  alt={theme.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/20 to-transparent" />
                <div className="absolute bottom-2 right-2 flex items-center gap-1.5">
                  <div
                    className="w-8 h-8 rounded-lg border border-white/25 p-1"
                    style={{ backgroundColor: theme.lightSquare }}
                  >
                    <ChessPieceSvg type="k" color="w" theme={theme.id} />
                  </div>
                  <div
                    className="w-8 h-8 rounded-lg border border-white/25 p-1"
                    style={{ backgroundColor: theme.darkSquare }}
                  >
                    <ChessPieceSvg type="q" color="b" theme={theme.id} />
                  </div>
                </div>
              </div>
            )}
            <div
              className={
                compact
                  ? 'p-2.5 flex items-center gap-2.5'
                  : 'p-3.5 flex items-center justify-between gap-2'
              }
            >
              {compact && (
                <div
                  className="w-8 h-8 rounded-md p-1 shrink-0 border border-slate-300 dark:border-slate-700"
                  style={{ backgroundColor: theme.boardFrameBg }}
                >
                  <ChessPieceSvg type="k" color="w" theme={theme.id} />
                </div>
              )}
              <div className="min-w-0">
                <div className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                  {theme.name}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                  {theme.subtitle}
                </div>
              </div>
            </div>
          </button>
        );
      })}
    </div>
  );
};
