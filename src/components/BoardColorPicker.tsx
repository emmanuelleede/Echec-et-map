import React from 'react';
import { BoardPaletteId, CustomBoardColors } from '../types/game';
import { BOARD_PALETTES } from '../data/themes';

interface BoardColorPickerProps {
  paletteId: BoardPaletteId;
  customColors: CustomBoardColors;
  onSelectPalette: (id: BoardPaletteId) => void;
  onChangeCustomColors: (colors: CustomBoardColors) => void;
}

export const BoardColorPicker: React.FC<BoardColorPickerProps> = ({
  paletteId,
  customColors,
  onSelectPalette,
  onChangeCustomColors,
}) => {
  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
          Couleurs des cases du plateau
        </span>
        <span className="text-[11px] text-slate-500 dark:text-slate-400">
          Personnalisable indépendamment du style des pièces
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {BOARD_PALETTES.map((pal) => {
          const isActive = paletteId === pal.id;
          return (
            <button
              key={pal.id}
              type="button"
              onClick={() => onSelectPalette(pal.id)}
              className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap shrink-0 ${
                isActive
                  ? 'border-amber-500 bg-amber-500/10 text-slate-900 dark:text-white'
                  : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 text-slate-700 dark:text-slate-300 hover:border-slate-400 dark:hover:border-slate-600'
              }`}
            >
              {pal.id !== 'theme' && (
                <span className="flex items-center rounded-xs overflow-hidden border border-black/15 shrink-0">
                  <span className="w-3 h-3" style={{ backgroundColor: pal.lightSquare }} />
                  <span className="w-3 h-3" style={{ backgroundColor: pal.darkSquare }} />
                </span>
              )}
              <span>{pal.name}</span>
            </button>
          );
        })}

        {/* Custom Color Pickers */}
        <div
          className={`inline-flex items-center gap-2 px-3 py-1 rounded-lg border text-xs ${
            paletteId === 'custom'
              ? 'border-amber-500 bg-amber-500/10 text-slate-900 dark:text-white'
              : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 text-slate-700 dark:text-slate-300'
          }`}
        >
          <button
            type="button"
            onClick={() => onSelectPalette('custom')}
            className="font-medium whitespace-nowrap"
          >
            Sur mesure
          </button>
          <label className="flex items-center gap-1 cursor-pointer" title="Case claire">
            <input
              type="color"
              value={customColors.lightSquare}
              onChange={(e) => {
                onSelectPalette('custom');
                onChangeCustomColors({
                  ...customColors,
                  lightSquare: e.target.value,
                });
              }}
              className="w-5 h-5 rounded-xs border-0 bg-transparent cursor-pointer p-0"
            />
          </label>
          <label className="flex items-center gap-1 cursor-pointer" title="Case foncée">
            <input
              type="color"
              value={customColors.darkSquare}
              onChange={(e) => {
                onSelectPalette('custom');
                onChangeCustomColors({
                  ...customColors,
                  darkSquare: e.target.value,
                });
              }}
              className="w-5 h-5 rounded-xs border-0 bg-transparent cursor-pointer p-0"
            />
          </label>
        </div>
      </div>
    </div>
  );
};
