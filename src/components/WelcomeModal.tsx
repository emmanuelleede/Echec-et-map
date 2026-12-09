import React, { useState } from 'react';
import { BotDifficulty } from '../types/game';
import { TEAM_COLOR_PRESETS } from '../data/campaigns';

interface WelcomeModalProps {
  onComplete: (params: {
    playerPseudo: string;
    opponentPseudo: string;
    opponentIsBot: boolean;
    botDifficulty: BotDifficulty;
    playerColorHex: string;
    opponentColorHex: string;
  }) => void;
}

export const WelcomeModal: React.FC<WelcomeModalProps> = ({ onComplete }) => {
  const [playerPseudo, setPlayerPseudo] = useState('');
  const [opponentPseudo, setOpponentPseudo] = useState('');
  const [opponentIsBot, setOpponentIsBot] = useState(false);
  const [botDifficulty, setBotDifficulty] = useState<BotDifficulty>('tactician');
  const [playerColor, setPlayerColor] = useState(TEAM_COLOR_PRESETS[0]);
  const [opponentColor, setOpponentColor] = useState(TEAM_COLOR_PRESETS[1]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanPlayer = playerPseudo.trim();
    if (!cleanPlayer) return;
    onComplete({
      playerPseudo: cleanPlayer,
      opponentPseudo: opponentIsBot
        ? opponentPseudo.trim() || 'Bot Stratège'
        : opponentPseudo.trim() || 'Adversaire',
      opponentIsBot,
      botDifficulty,
      playerColorHex: playerColor.hex,
      opponentColorHex: opponentColor.hex,
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-lg rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-6 sm:p-7 shadow-2xl space-y-6 my-auto"
      >
        <div className="space-y-1.5">
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            Bienvenue sur Échecs &amp; Conquête
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Entrez votre nom ou pseudo pour commencer votre première carte et lancer des challenges contre différents adversaires.
          </p>
        </div>

        <div className="space-y-4">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 p-4 space-y-3">
            <label className="block text-xs font-semibold text-slate-800 dark:text-slate-200">
              Votre nom ou pseudo
            </label>
            <input
              type="text"
              required
              autoFocus
              value={playerPseudo}
              onChange={(e) => setPlayerPseudo(e.target.value)}
              placeholder="Ex. : Emmanuelle, Alex, Team Nord..."
              className="w-full px-3.5 py-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-amber-500"
            />
            <div>
              <span className="block text-[11px] text-slate-500 dark:text-slate-400 mb-1.5">
                Votre couleur sur la carte
              </span>
              <div className="flex flex-wrap gap-2">
                {TEAM_COLOR_PRESETS.map((c) => (
                  <button
                    key={c.hex}
                    type="button"
                    onClick={() => setPlayerColor(c)}
                    className={`w-6 h-6 rounded-full border-2 transition-transform ${
                      playerColor.hex === c.hex
                        ? 'border-slate-900 dark:border-white scale-110'
                        : 'border-transparent opacity-70 hover:opacity-100'
                    }`}
                    style={{ backgroundColor: c.hex }}
                    title={c.name}
                  />
                ))}
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                Premier adversaire (vous pourrez en ajouter d’autres)
              </label>
              <div className="flex items-center gap-1 bg-white dark:bg-slate-900 p-0.5 rounded-md border border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setOpponentIsBot(false)}
                  className={`px-2.5 py-1 text-[11px] rounded-sm ${
                    !opponentIsBot
                      ? 'bg-slate-800 text-white dark:bg-slate-700'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  Joueur / Équipe
                </button>
                <button
                  type="button"
                  onClick={() => setOpponentIsBot(true)}
                  className={`px-2.5 py-1 text-[11px] rounded-sm ${
                    opponentIsBot
                      ? 'bg-amber-500 text-slate-950 font-semibold'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  Bot IA
                </button>
              </div>
            </div>

            <input
              type="text"
              value={opponentPseudo}
              onChange={(e) => setOpponentPseudo(e.target.value)}
              placeholder={
                opponentIsBot
                  ? 'Nom du Bot (ex. : Bot Titan)'
                  : 'Pseudo de l’adversaire (ex. : Lucas, Camille...)'
              }
              className="w-full px-3.5 py-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-amber-500"
            />

            {opponentIsBot && (
              <div>
                <span className="block text-[11px] text-slate-500 dark:text-slate-400 mb-1">
                  Niveau du Bot
                </span>
                <select
                  value={botDifficulty}
                  onChange={(e) => setBotDifficulty(e.target.value as BotDifficulty)}
                  className="w-full px-3 py-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs text-slate-800 dark:text-slate-200"
                >
                  <option value="novice">Novice</option>
                  <option value="tactician">Tacticien</option>
                  <option value="master">Maître</option>
                </select>
              </div>
            )}

            <div>
              <span className="block text-[11px] text-slate-500 dark:text-slate-400 mb-1.5">
                Couleur de l’adversaire
              </span>
              <div className="flex flex-wrap gap-2">
                {TEAM_COLOR_PRESETS.map((c) => (
                  <button
                    key={c.hex}
                    type="button"
                    onClick={() => setOpponentColor(c)}
                    className={`w-6 h-6 rounded-full border-2 transition-transform ${
                      opponentColor.hex === c.hex
                        ? 'border-slate-900 dark:border-white scale-110'
                        : 'border-transparent opacity-70 hover:opacity-100'
                    }`}
                    style={{ backgroundColor: c.hex }}
                    title={c.name}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>

        <button
          type="submit"
          disabled={!playerPseudo.trim()}
          className="w-full py-2.5 rounded-lg bg-amber-500 hover:bg-amber-400 disabled:opacity-40 text-slate-950 text-sm font-semibold transition-colors"
        >
          Commencer la conquête
        </button>
      </form>
    </div>
  );
};
