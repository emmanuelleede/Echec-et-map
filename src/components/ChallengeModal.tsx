import React, { useState } from 'react';
import { Bot, Check, ShieldAlert, Wifi, X } from 'lucide-react';
import { CampaignMap, CountryInfo, CountryState, TeamId } from '../types/game';
import { evaluateBotChallengeDecision } from '../data/campaigns';
import { CountryFlagBadge } from '../data/countryFlags';

interface ChallengeModalProps {
  campaign: CampaignMap;
  country: CountryInfo;
  countryState: CountryState;
  currentUserUid?: string | null;
  onSendRemoteRequest?: (requesterTeam: TeamId) => Promise<void>;
  onResolve: (
    requesterTeam: TeamId,
    decision: 'accepted' | 'refused',
    note: string
  ) => void;
  onClose: () => void;
}

export const ChallengeModal: React.FC<ChallengeModalProps> = ({
  campaign,
  country,
  countryState,
  currentUserUid,
  onSendRemoteRequest,
  onResolve,
  onClose,
}) => {
  const occupantTeam = countryState.occupant ?? 'teamA';
  const challengerTeam: TeamId = occupantTeam === 'teamA' ? 'teamB' : 'teamA';
  const occupantConfig = occupantTeam === 'teamA' ? campaign.teamA : campaign.teamB;
  const challengerConfig =
    challengerTeam === 'teamA' ? campaign.teamA : campaign.teamB;

  const isOnlineHumanDuel =
    Boolean(campaign.isOnline) && !occupantConfig.isBot && Boolean(onSendRemoteRequest);
  const currentUserIsOccupant = Boolean(
    currentUserUid && occupantConfig.uid && currentUserUid === occupantConfig.uid
  );

  const pendingRequest = campaign.pendingRemises?.[country.id];

  const [step, setStep] = useState<'confirm_send' | 'occupant_decision'>(() =>
    pendingRequest && currentUserIsOccupant ? 'occupant_decision' : 'confirm_send'
  );
  const [customNote, setCustomNote] = useState('');
  const [sending, setSending] = useState(false);

  const handleSendToOccupant = async () => {
    if (occupantConfig.isBot) {
      const botResult = evaluateBotChallengeDecision(
        campaign,
        country.id,
        occupantConfig.botDifficulty
      );
      onResolve(challengerTeam, botResult.decision, botResult.note);
      return;
    }

    if (isOnlineHumanDuel && onSendRemoteRequest && !currentUserIsOccupant) {
      setSending(true);
      try {
        await onSendRemoteRequest(challengerTeam);
      } finally {
        setSending(false);
      }
      return;
    }

    setStep('occupant_decision');
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-6 shadow-2xl space-y-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                Demande de remise en jeu
              </h3>
              <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                <CountryFlagBadge countryId={country.id} className="w-4 h-3" />
                <span>
                  {country.nameFr} · {country.requiredWins}{' '}
                  {country.requiredWins > 1 ? 'victoires requises' : 'victoire requise'}
                </span>
              </div>
            </div>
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

        {step === 'confirm_send' ? (
          <div className="space-y-4">
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 p-4 text-sm text-slate-700 dark:text-slate-300 space-y-2">
              <p>
                Ce pays est actuellement occupé par{' '}
                <strong style={{ color: occupantConfig.colorHex }}>
                  {occupantConfig.name}
                </strong>
                .
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                <strong style={{ color: challengerConfig.colorHex }}>
                  {challengerConfig.name}
                </strong>{' '}
                peut demander à l’occupant de remettre {country.nameFr} en jeu.
                L’occupant est libre d’accepter ou de refuser ce défi.
              </p>
              {pendingRequest && !currentUserIsOccupant && (
                <p className="text-xs font-medium text-amber-600 dark:text-amber-300 pt-1">
                  Demande déjà envoyée en ligne — en attente de la réponse de{' '}
                  {occupantConfig.name}.
                </p>
              )}
            </div>

            <div className="flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-sm font-medium"
              >
                {pendingRequest && !currentUserIsOccupant ? 'Fermer' : 'Annuler'}
              </button>
              {!(pendingRequest && !currentUserIsOccupant) && (
                <button
                  type="button"
                  disabled={sending}
                  onClick={handleSendToOccupant}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 text-sm font-semibold"
                >
                  {occupantConfig.isBot && <Bot className="w-4 h-4" />}
                  {isOnlineHumanDuel && !currentUserIsOccupant && (
                    <Wifi className="w-4 h-4" />
                  )}
                  <span>
                    {sending
                      ? 'Envoi...'
                      : `Envoyer la demande à ${occupantConfig.name}`}
                  </span>
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-slate-800 dark:text-slate-200 space-y-1.5">
              <div className="text-xs font-semibold text-amber-700 dark:text-amber-300">
                Décision requise de l’occupant ({occupantConfig.name})
              </div>
              <p className="text-xs text-slate-700 dark:text-slate-300">
                {challengerConfig.name} vous demande de remettre{' '}
                <strong>{country.nameFr}</strong> en jeu. Si vous acceptez, le compteur
                du territoire est réinitialisé pour un nouveau duel. Si vous refusez,
                vous conservez le pays.
              </p>
            </div>

            <div>
              <label className="block text-xs text-slate-600 dark:text-slate-400 mb-1.5">
                Message diplomatique (optionnel)
              </label>
              <input
                type="text"
                value={customNote}
                onChange={(e) => setCustomNote(e.target.value)}
                placeholder="Ex. : Défi accepté, à vous les Blancs !"
                className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-amber-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-3 pt-1">
              <button
                type="button"
                onClick={() =>
                  onResolve(
                    challengerTeam,
                    'refused',
                    customNote.trim() ||
                      `${occupantConfig.name} refuse de remettre ${country.nameFr} en jeu.`
                  )
                }
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-rose-50 dark:bg-rose-950/70 hover:bg-rose-100 dark:hover:bg-rose-900/80 border border-rose-300 dark:border-rose-800 text-rose-700 dark:text-rose-100 text-sm font-medium transition-colors"
              >
                <X className="w-4 h-4" />
                <span>Refuser le défi</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  onResolve(
                    challengerTeam,
                    'accepted',
                    customNote.trim() ||
                      `${occupantConfig.name} accepte de remettre ${country.nameFr} en jeu.`
                  )
                }
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold transition-colors"
              >
                <Check className="w-4 h-4" />
                <span>Accepter</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
