import React, { useState } from 'react';
import { Wifi, X } from 'lucide-react';
import { BotDifficulty, CampaignMap, TeamConfig } from '../types/game';
import { TEAM_COLOR_PRESETS, createCampaignMap } from '../data/campaigns';

interface CampaignModalProps {
  defaultPlayerPseudo: string;
  isSignedIn: boolean;
  onCreate: (campaign: CampaignMap, publishOnline: boolean) => Promise<void> | void;
  onClose: () => void;
}

export const CampaignModal: React.FC<CampaignModalProps> = ({
  defaultPlayerPseudo,
  isSignedIn,
  onCreate,
  onClose,
}) => {
  const [opponentName, setOpponentName] = useState('');
  const [challengeTitle, setChallengeTitle] = useState('');
  const [teamAName, setTeamAName] = useState(defaultPlayerPseudo || '');
  const [teamAColor, setTeamAColor] = useState(TEAM_COLOR_PRESETS[0]);
  const [teamAMembers, setTeamAMembers] = useState(defaultPlayerPseudo || '');

  const [teamBColor, setTeamBColor] = useState(TEAM_COLOR_PRESETS[1]);
  const [teamBMembers, setTeamBMembers] = useState('');
  const [teamBIsBot, setTeamBIsBot] = useState(false);
  const [teamBBotDifficulty, setTeamBBotDifficulty] = useState<BotDifficulty>('tactician');
  const [publishOnline, setPublishOnline] = useState(isSignedIn);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    const parseMembers = (raw: string, fallback: string[]) => {
      const list = raw
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      return list.length > 0 ? list : fallback;
    };

    const cleanA = teamAName.trim() || defaultPlayerPseudo || 'Moi';
    const cleanB = opponentName.trim() || (teamBIsBot ? 'Bot Stratège' : 'Adversaire');

    const teamA: TeamConfig = {
      name: cleanA,
      colorHex: teamAColor.hex,
      colorName: teamAColor.name,
      members: parseMembers(teamAMembers, [cleanA]),
      isBot: false,
      botDifficulty: 'tactician',
    };

    const teamB: TeamConfig = {
      name: cleanB,
      colorHex: teamBColor.hex,
      colorName: teamBColor.name,
      members: teamBIsBot
        ? [`Bot (${teamBBotDifficulty})`]
        : parseMembers(teamBMembers, [cleanB]),
      isBot: teamBIsBot,
      botDifficulty: teamBBotDifficulty,
    };

    const newCamp = createCampaignMap({
      name: challengeTitle.trim() || `${cleanA} vs ${cleanB}`,
      teamA,
      teamB,
    });

    setSubmitting(true);
    setErrorMsg(null);
    try {
      await onCreate(newCamp, publishOnline && isSignedIn);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : String(err));
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-xl rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-6 shadow-2xl space-y-5 my-auto"
      >
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white">
              Créer un challenge
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {isSignedIn
                ? 'En mode en ligne, un code d’invitation à 6 caractères est généré automatiquement.'
                : 'Créez un duel contre un ami ou contre le Bot.'}
            </p>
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

        {/* Online vs Local Toggle */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 p-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs">
            <Wifi
              className={`w-4 h-4 ${
                publishOnline && isSignedIn
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : 'text-slate-400'
              }`}
            />
            <div>
              <div className="font-semibold text-slate-800 dark:text-slate-200">
                {isSignedIn
                  ? publishOnline
                    ? 'En ligne sur Firebase (code d’invitation)'
                    : 'Local uniquement (même appareil)'
                  : 'Mode local (connectez Google pour jouer à distance)'}
              </div>
            </div>
          </div>
          {isSignedIn && (
            <div className="flex items-center gap-1 bg-white dark:bg-slate-900 p-0.5 rounded-lg border border-slate-200 dark:border-slate-800 text-xs">
              <button
                type="button"
                onClick={() => setPublishOnline(true)}
                className={`px-2.5 py-1 rounded-md font-medium ${
                  publishOnline
                    ? 'bg-emerald-600 text-white'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                En ligne
              </button>
              <button
                type="button"
                onClick={() => setPublishOnline(false)}
                className={`px-2.5 py-1 rounded-md font-medium ${
                  !publishOnline
                    ? 'bg-slate-800 text-white'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                Local
              </button>
            </div>
          )}
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
            Nom du challenge (optionnel)
          </label>
          <input
            type="text"
            value={challengeTitle}
            onChange={(e) => setChallengeTitle(e.target.value)}
            placeholder={
              opponentName.trim()
                ? `${teamAName || defaultPlayerPseudo} vs ${opponentName}`
                : 'Ex. : Revanche contre Lucas'
            }
            className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-amber-500"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 p-4 space-y-3">
            <div className="text-xs font-semibold text-slate-800 dark:text-slate-200">
              Votre camp
            </div>
            <input
              type="text"
              required
              value={teamAName}
              onChange={(e) => setTeamAName(e.target.value)}
              placeholder="Votre pseudo ou nom d’équipe"
              className="w-full px-3 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:border-amber-500"
            />
            <div>
              <span className="block text-[11px] text-slate-500 dark:text-slate-400 mb-1">
                Coéquipiers (séparés par virgule)
              </span>
              <input
                type="text"
                value={teamAMembers}
                onChange={(e) => setTeamAMembers(e.target.value)}
                placeholder="Ex. : Vous, Coéquipier"
                className="w-full px-3 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs text-slate-800 dark:text-slate-200 focus:outline-none focus:border-amber-500"
              />
            </div>
            <div>
              <span className="block text-[11px] text-slate-500 dark:text-slate-400 mb-1.5">
                Couleur
              </span>
              <div className="flex flex-wrap gap-2">
                {TEAM_COLOR_PRESETS.map((c) => (
                  <button
                    key={c.hex}
                    type="button"
                    onClick={() => setTeamAColor(c)}
                    className={`w-6 h-6 rounded-full border-2 transition-transform ${
                      teamAColor.hex === c.hex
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
              <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                Adversaire
              </span>
              <div className="flex items-center gap-1 bg-white dark:bg-slate-900 p-0.5 rounded-md border border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setTeamBIsBot(false)}
                  className={`px-2 py-0.5 text-[11px] rounded-sm ${
                    !teamBIsBot
                      ? 'bg-slate-800 text-white dark:bg-slate-700'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  Humain
                </button>
                <button
                  type="button"
                  onClick={() => setTeamBIsBot(true)}
                  className={`px-2 py-0.5 text-[11px] rounded-sm ${
                    teamBIsBot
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
              required={!publishOnline || teamBIsBot}
              value={opponentName}
              onChange={(e) => setOpponentName(e.target.value)}
              placeholder={
                teamBIsBot
                  ? 'Ex. : Bot Maître'
                  : publishOnline
                  ? 'Pseudo (ou laissé libre jusqu’à connexion)'
                  : 'Pseudo de l’adversaire'
              }
              className="w-full px-3 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-amber-500"
            />

            {teamBIsBot ? (
              <div>
                <span className="block text-[11px] text-slate-500 dark:text-slate-400 mb-1">
                  Niveau du Bot
                </span>
                <select
                  value={teamBBotDifficulty}
                  onChange={(e) =>
                    setTeamBBotDifficulty(e.target.value as BotDifficulty)
                  }
                  className="w-full px-3 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs text-slate-800 dark:text-slate-200"
                >
                  <option value="novice">Novice</option>
                  <option value="tactician">Tacticien</option>
                  <option value="master">Maître</option>
                </select>
              </div>
            ) : (
              <div>
                <span className="block text-[11px] text-slate-500 dark:text-slate-400 mb-1">
                  Coéquipiers adverses (optionnel)
                </span>
                <input
                  type="text"
                  value={teamBMembers}
                  onChange={(e) => setTeamBMembers(e.target.value)}
                  placeholder="Séparés par virgule"
                  className="w-full px-3 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs text-slate-800 dark:text-slate-200 focus:outline-none focus:border-amber-500"
                />
              </div>
            )}

            <div>
              <span className="block text-[11px] text-slate-500 dark:text-slate-400 mb-1.5">
                Couleur
              </span>
              <div className="flex flex-wrap gap-2">
                {TEAM_COLOR_PRESETS.map((c) => (
                  <button
                    key={c.hex}
                    type="button"
                    onClick={() => setTeamBColor(c)}
                    className={`w-6 h-6 rounded-full border-2 transition-transform ${
                      teamBColor.hex === c.hex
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

        {errorMsg && (
          <div className="rounded-lg border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/60 px-3 py-2 text-xs text-rose-700 dark:text-rose-200">
            {errorMsg}
          </div>
        )}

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
            disabled={submitting}
            className="px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 text-sm font-semibold"
          >
            {submitting ? 'Création...' : 'Créer le challenge'}
          </button>
        </div>
      </form>
    </div>
  );
};
