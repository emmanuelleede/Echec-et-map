import React, { useState } from 'react';
import { LogIn, Wifi, X } from 'lucide-react';
import { BotDifficulty, CampaignMap, TeamConfig } from '../types/game';
import { TEAM_COLOR_PRESETS, createCampaignMap } from '../data/campaigns';

interface CampaignModalProps {
  defaultPlayerPseudo: string;
  isSignedIn: boolean;
  authBusy?: boolean;
  onGoogleSignIn?: () => void;
  onCreate: (campaign: CampaignMap, publishOnline: boolean) => Promise<void> | void;
  onOpenFirebaseGuide?: () => void;
  onClose: () => void;
}

export const CampaignModal: React.FC<CampaignModalProps> = ({
  defaultPlayerPseudo,
  isSignedIn,
  authBusy = false,
  onGoogleSignIn,
  onCreate,
  onOpenFirebaseGuide,
  onClose,
}) => {
  const [opponentName, setOpponentName] = useState('');
  const [teamBIsBot, setTeamBIsBot] = useState(false);
  const [botDifficulty, setBotDifficulty] = useState<BotDifficulty>('tactician');
  const [publishOnline, setPublishOnline] = useState(isSignedIn);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    const cleanPlayer = defaultPlayerPseudo.trim() || 'Moi';
    const cleanOpponent = opponentName.trim() || (teamBIsBot ? 'Bot Stratège' : 'Adversaire');

    const teamA: TeamConfig = {
      name: cleanPlayer,
      colorHex: TEAM_COLOR_PRESETS[0].hex,
      colorName: TEAM_COLOR_PRESETS[0].name,
      members: [cleanPlayer],
      isBot: false,
      botDifficulty: 'tactician',
    };

    const teamB: TeamConfig = {
      name: cleanOpponent,
      colorHex: TEAM_COLOR_PRESETS[1].hex,
      colorName: TEAM_COLOR_PRESETS[1].name,
      members: teamBIsBot ? [`Bot (${botDifficulty})`] : [cleanOpponent],
      isBot: teamBIsBot,
      botDifficulty,
    };

    const newCamp = createCampaignMap({
      name: `${cleanPlayer} vs ${cleanOpponent}`,
      teamA,
      teamB,
    });

    const shouldPublishOnline = publishOnline && isSignedIn && !teamBIsBot;

    setSubmitting(true);
    setErrorMsg(null);
    try {
      await onCreate(newCamp, shouldPublishOnline);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : String(err));
      setSubmitting(false);
    }
  };

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget && !submitting) onClose();
      }}
      className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-start sm:items-center justify-center p-4 overflow-y-auto"
    >
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-5 sm:p-6 shadow-2xl space-y-4 my-2 sm:my-auto"
      >
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white">
              Créer un challenge
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {isSignedIn
                ? 'Un code à 6 caractères sera généré pour inviter votre adversaire.'
                : 'Connectez-vous avec Google pour obtenir un code en ligne, ou jouez en local.'}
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

        {/* Connection prompt if not signed in */}
        {!isSignedIn && !teamBIsBot && onGoogleSignIn && (
          <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 flex items-center justify-between gap-3">
            <span className="text-xs text-amber-900 dark:text-amber-100">
              Pour générer un code d’invitation en ligne, connectez votre compte Google :
            </span>
            <button
              type="button"
              disabled={authBusy}
              onClick={onGoogleSignIn}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-950 text-xs font-semibold hover:opacity-90 disabled:opacity-50 shrink-0"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>{authBusy ? 'Connexion...' : 'Connexion'}</span>
            </button>
          </div>
        )}

        {/* Online vs Local Toggle */}
        {isSignedIn && !teamBIsBot && (
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 p-3 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs">
              <Wifi
                className={`w-4 h-4 ${
                  publishOnline
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-slate-400'
                }`}
              />
              <span className="font-semibold text-slate-800 dark:text-slate-200">
                {publishOnline ? 'En ligne (génère un code)' : 'Local (même appareil)'}
              </span>
            </div>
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
          </div>
        )}

        <div className="space-y-3 pt-1">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold text-slate-800 dark:text-slate-200">
              Type d’adversaire
            </label>
            <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-0.5 rounded-md border border-slate-200 dark:border-slate-700">
              <button
                type="button"
                onClick={() => {
                  setTeamBIsBot(false);
                  if (isSignedIn) setPublishOnline(true);
                }}
                className={`px-2.5 py-1 text-xs rounded-sm ${
                  !teamBIsBot
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white font-semibold shadow-xs'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                Humain (Ami)
              </button>
              <button
                type="button"
                onClick={() => {
                  setTeamBIsBot(true);
                  setPublishOnline(false);
                }}
                className={`px-2.5 py-1 text-xs rounded-sm ${
                  teamBIsBot
                    ? 'bg-amber-500 text-slate-950 font-semibold'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                Bot IA
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              {teamBIsBot ? 'Nom du Bot (optionnel)' : 'Nom ou pseudo de l’adversaire (optionnel)'}
            </label>
            <input
              type="text"
              value={opponentName}
              onChange={(e) => setOpponentName(e.target.value)}
              placeholder={teamBIsBot ? 'Ex. : Bot Maître' : 'Ex. : Lucas, Camille...'}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-amber-500"
            />
          </div>

          {teamBIsBot && (
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Niveau du Bot
              </label>
              <select
                value={botDifficulty}
                onChange={(e) => setBotDifficulty(e.target.value as BotDifficulty)}
                className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-amber-500"
              >
                <option value="novice">Novice</option>
                <option value="tactician">Tacticien</option>
                <option value="master">Maître</option>
              </select>
            </div>
          )}
        </div>

        {errorMsg && (
          <div className="rounded-xl border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/60 px-3.5 py-2.5 text-xs text-rose-700 dark:text-rose-200 space-y-2 break-words">
            <p>{errorMsg}</p>
            <div className="flex flex-wrap items-center gap-2">
              {onOpenFirebaseGuide && (
                <button
                  type="button"
                  onClick={onOpenFirebaseGuide}
                  className="px-2.5 py-1 rounded-md bg-rose-600 text-white font-semibold hover:bg-rose-500"
                >
                  Ouvrir Config Firebase
                </button>
              )}
              {publishOnline && (
                <button
                  type="button"
                  onClick={() => {
                    setPublishOnline(false);
                    setErrorMsg(null);
                  }}
                  className="px-2.5 py-1 rounded-md border border-rose-300 dark:border-rose-700 bg-white dark:bg-slate-900 text-rose-800 dark:text-rose-200 font-medium"
                >
                  Passer en mode Local
                </button>
              )}
            </div>
          </div>
        )}

        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-sm font-medium"
          >
            Annuler
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 text-sm font-semibold transition-colors shadow-sm"
          >
            {submitting ? 'Création...' : 'Créer le challenge'}
          </button>
        </div>
      </form>
    </div>
  );
};
