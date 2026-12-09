import React, { useState } from 'react';
import {
  Bell,
  BellOff,
  Check,
  ChevronDown,
  Copy,
  KeyRound,
  LogIn,
  Play,
  Plus,
  Share2,
  ShieldCheck,
  Trash2,
  Users,
} from 'lucide-react';
import { CampaignMap, CountryChallenge, TeamId } from '../types/game';
import { COUNTRIES_BY_ID } from '../data/countries';
import { CountryFlagBadge } from '../data/countryFlags';

interface ChallengesHubProps {
  campaigns: CampaignMap[];
  activeCampaign?: CampaignMap;
  currentUserUid?: string | null;
  isSignedIn: boolean;
  authBusy: boolean;
  copiedCodeId: string | null;
  confirmDeleteCampaignId: string | null;
  deletingCampaignId: string | null;
  onGoogleSignIn: () => void;
  onOpenNewCampaign: () => void;
  onJoinByCode: (code: string) => Promise<void>;
  onSelectAndPlay: (campaignId: string) => void;
  onCopyJoinCode: (camp: CampaignMap) => void;
  onPublishOnline: (camp: CampaignMap) => void;
  onRequestDelete: (campaignId: string | null) => void;
  onConfirmDelete: (camp: CampaignMap) => Promise<void>;
  onAddTeamMember: (team: TeamId, name: string) => void;
  onRemoveTeamMember: (team: TeamId, name: string) => void;
  onOpenFirebaseGuide: () => void;
  notifSupported: boolean;
  notifPermission: 'unsupported' | NotificationPermission;
  notifActive: boolean;
  onToggleNotifications: () => void;
}

export const ChallengesHub: React.FC<ChallengesHubProps> = ({
  campaigns,
  activeCampaign,
  currentUserUid,
  isSignedIn,
  authBusy,
  copiedCodeId,
  confirmDeleteCampaignId,
  deletingCampaignId,
  onGoogleSignIn,
  onOpenNewCampaign,
  onJoinByCode,
  onSelectAndPlay,
  onCopyJoinCode,
  onPublishOnline,
  onRequestDelete,
  onConfirmDelete,
  onAddTeamMember,
  onRemoveTeamMember,
  onOpenFirebaseGuide,
  notifSupported,
  notifPermission,
  notifActive,
  onToggleNotifications,
}) => {
  const [joinCodeInput, setJoinCodeInput] = useState('');
  const [joining, setJoining] = useState(false);
  const [joinError, setJoinError] = useState<string | null>(null);

  const handleJoinSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = joinCodeInput.trim().toUpperCase();
    if (!clean || joining) return;
    setJoining(true);
    setJoinError(null);
    try {
      await onJoinByCode(clean);
      setJoinCodeInput('');
    } catch (err) {
      setJoinError(err instanceof Error ? err.message : String(err));
    } finally {
      setJoining(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            Challenges
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Créez un challenge pour obtenir un code, rejoignez celui d’un ami, puis lancez vos parties.
          </p>
        </div>

        {notifSupported && (
          <button
            type="button"
            onClick={onToggleNotifications}
            disabled={notifPermission === 'denied'}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border text-xs font-semibold transition-colors shrink-0 ${
              notifPermission === 'denied'
                ? 'border-slate-200 dark:border-slate-800 text-slate-400 cursor-not-allowed'
                : notifActive
                  ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                  : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 hover:border-amber-500'
            }`}
          >
            {notifActive ? (
              <Bell className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            ) : (
              <BellOff className="w-3.5 h-3.5 text-slate-400" />
            )}
            <span>
              {notifPermission === 'denied'
                ? 'Notifications bloquées dans Chrome'
                : notifActive
                  ? 'Notifications activées'
                  : 'Activer les notifications'}
            </span>
          </button>
        )}
      </div>

      {/* Step 1 & Step 2: Create or Join */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Card A: Create Challenge */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/65 p-5 flex flex-col justify-between gap-4 shadow-xs dark:shadow-none">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-600 dark:text-amber-400">
              <Plus className="w-4 h-4" />
              <span>1 · Créer un challenge</span>
            </div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Lancer une nouvelle carte et obtenir un code
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {isSignedIn
                ? 'Créez un challenge en ligne : un code à 6 caractères sera généré pour inviter votre adversaire.'
                : 'Connectez-vous avec Google pour obtenir un code à partager à distance (ou jouez en local sur le même appareil).'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onOpenNewCampaign}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-sm font-semibold transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>Créer un challenge</span>
            </button>

            {!isSignedIn && (
              <button
                type="button"
                disabled={authBusy}
                onClick={onGoogleSignIn}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-950 text-xs font-semibold hover:opacity-90 disabled:opacity-50 transition-opacity"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>{authBusy ? 'Connexion...' : 'Connexion Google'}</span>
              </button>
            )}
          </div>
        </div>

        {/* Card B: Join by Code */}
        <form
          onSubmit={handleJoinSubmit}
          className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/65 p-5 flex flex-col justify-between gap-4 shadow-xs dark:shadow-none"
        >
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
              <KeyRound className="w-4 h-4" />
              <span>2 · Rejoindre un challenge</span>
            </div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Entrer le code d’invitation d’un ami
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Saisissez le code à 6 caractères reçu par votre adversaire pour accéder à sa carte.
            </p>
          </div>

          <div className="space-y-2.5">
            <div className="flex items-center gap-2">
              <input
                type="text"
                maxLength={10}
                value={joinCodeInput}
                onChange={(e) => {
                  setJoinCodeInput(e.target.value.toUpperCase());
                  if (joinError) setJoinError(null);
                }}
                placeholder="Code (ex. K7M9P2)"
                className="flex-1 min-w-0 px-3.5 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 font-mono text-sm tracking-widest uppercase text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-emerald-500"
              />
              {isSignedIn ? (
                <button
                  type="submit"
                  disabled={joining || !joinCodeInput.trim()}
                  className="px-4 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
                >
                  {joining ? 'Connexion...' : 'Rejoindre'}
                </button>
              ) : (
                <button
                  type="button"
                  disabled={authBusy}
                  onClick={onGoogleSignIn}
                  className="px-3.5 py-2.5 rounded-lg bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-950 text-xs font-semibold hover:opacity-90 disabled:opacity-50 whitespace-nowrap shrink-0"
                >
                  {authBusy ? 'Connexion...' : 'Connexion Google'}
                </button>
              )}
            </div>

            {joinError && (
              <div className="rounded-lg border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/60 px-3 py-2 text-xs text-rose-700 dark:text-rose-200 break-words">
                {joinError}
              </div>
            )}
          </div>
        </form>
      </div>

      {/* Step 3: Clean List of Challenges */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 p-5 space-y-4 shadow-xs dark:shadow-none">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            Vos challenges ({campaigns.length})
          </h2>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Choisissez un challenge pour jouer sur la carte ou le quitter
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {campaigns.length === 0 ? (
            <div className="col-span-full rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-6 text-center text-sm text-slate-500 dark:text-slate-400">
              Aucun challenge pour le moment. Créez un challenge ou entrez le code d’un ami ci-dessus.
            </div>
          ) : (
            campaigns.map((camp) => {
            const isCurrent = camp.id === activeCampaign?.id;
            const isGuest =
              Boolean(camp.isOnline) &&
              Boolean(currentUserUid) &&
              camp.ownerUid !== currentUserUid;
            const countA = Object.values(camp.countries).filter(
              (c) => c.occupant === 'teamA'
            ).length;
            const countB = Object.values(camp.countries).filter(
              (c) => c.occupant === 'teamB'
            ).length;

            return (
              <div
                key={camp.id}
                className={`rounded-xl border p-4 flex flex-col justify-between gap-4 transition-colors ${
                  isCurrent
                    ? 'border-amber-500 dark:border-amber-400 bg-amber-500/5 dark:bg-slate-800/70'
                    : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="font-bold text-slate-900 dark:text-white text-sm truncate">
                        {camp.name}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 flex items-center gap-1.5 tabular-nums">
                        <span
                          className="w-2 h-2 rounded-full shrink-0"
                          style={{ backgroundColor: camp.teamA.colorHex }}
                        />
                        <span className="truncate">
                          {camp.teamA.name} ({countA})
                        </span>
                        <span>vs</span>
                        <span
                          className="w-2 h-2 rounded-full shrink-0"
                          style={{ backgroundColor: camp.teamB.colorHex }}
                        />
                        <span className="truncate">
                          {camp.teamB.name} ({countB})
                        </span>
                      </div>
                    </div>

                    <span
                      className={`px-2 py-0.5 rounded-md text-[11px] font-medium shrink-0 ${
                        camp.isOnline
                          ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                          : 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {camp.isOnline ? 'En ligne' : 'Local'}
                    </span>
                  </div>

                  {/* Invite Code Strip */}
                  {camp.isOnline && camp.joinCode ? (
                    <div className="flex items-center justify-between gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2">
                      <span className="text-xs text-emerald-800 dark:text-emerald-200">
                        Code :{' '}
                        <strong className="font-mono text-sm tracking-widest">
                          {camp.joinCode}
                        </strong>
                      </span>
                      <button
                        type="button"
                        onClick={() => onCopyJoinCode(camp)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300 hover:underline"
                      >
                        {copiedCodeId === camp.id ? (
                          <>
                            <Check className="w-3.5 h-3.5" />
                            <span>Copié</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            <span>Copier</span>
                          </>
                        )}
                      </button>
                    </div>
                  ) : (
                    isSignedIn &&
                    !camp.teamB.isBot && (
                      <button
                        type="button"
                        onClick={() => onPublishOnline(camp)}
                        className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 transition-colors"
                      >
                        <Share2 className="w-3.5 h-3.5 text-emerald-500" />
                        <span>Obtenir un code en ligne</span>
                      </button>
                    )
                  )}
                </div>

                {/* Clear Card Actions: Jouer + Quitter/Supprimer */}
                <div className="flex items-center justify-between gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => onSelectAndPlay(camp.id)}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-semibold transition-colors"
                  >
                    <Play className="w-3.5 h-3.5" />
                    <span>{isCurrent ? 'Jouer' : 'Jouer ce challenge'}</span>
                  </button>

                  {confirmDeleteCampaignId === camp.id ? (
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-2 rounded-lg border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/60 text-xs shrink-0">
                      <button
                        type="button"
                        disabled={deletingCampaignId === camp.id}
                        onClick={() => void onConfirmDelete(camp)}
                        className="font-semibold text-rose-700 dark:text-rose-200 hover:underline disabled:opacity-50"
                      >
                        {deletingCampaignId === camp.id ? '...' : 'Confirmer'}
                      </button>
                      <span className="text-rose-300 dark:text-rose-700">|</span>
                      <button
                        type="button"
                        onClick={() => onRequestDelete(null)}
                        className="text-slate-600 dark:text-slate-300 hover:underline"
                      >
                        Annuler
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onRequestDelete(camp.id)}
                      className="inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-rose-300 dark:hover:border-rose-800 text-slate-600 dark:text-slate-300 hover:text-rose-600 dark:hover:text-rose-400 text-xs font-medium transition-colors shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>{isGuest ? 'Quitter' : 'Supprimer'}</span>
                    </button>
                  )}
                </div>
              </div>
            );
          }))}
        </div>
      </section>

      {/* Secondary collapsible details: Teams, Remise History & Firebase Setup */}
      <details className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 p-4 group">
        <summary className="flex items-center justify-between cursor-pointer list-none text-sm font-semibold text-slate-800 dark:text-slate-200">
          <span className="inline-flex items-center gap-2">
            <Users className="w-4 h-4 text-slate-500" />
            <span>
              Équipes, historique des remises en jeu &amp; configuration Firebase
              {activeCampaign ? ` (${activeCampaign.name})` : ''}
            </span>
          </span>
          <ChevronDown className="w-4 h-4 text-slate-400 transition-transform group-open:rotate-180" />
        </summary>

        <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-800 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span>
              {activeCampaign ? (
                <>
                  Gestion des membres du challenge actif :{' '}
                  <strong className="text-slate-800 dark:text-slate-200">
                    {activeCampaign.name}
                  </strong>
                </>
              ) : (
                'Paramètres Firebase'
              )}
            </span>
            <button
              type="button"
              onClick={onOpenFirebaseGuide}
              className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white underline underline-offset-2"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Configuration &amp; Règles Firebase</span>
            </button>
          </div>

          {activeCampaign && (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {(['teamA', 'teamB'] as const).map((teamKey) => (
                  <TeamMiniCard
                    key={teamKey}
                    title={teamKey === 'teamA' ? 'Votre camp' : 'Camp adverse'}
                    team={activeCampaign[teamKey]}
                    readOnly={Boolean(activeCampaign.isOnline)}
                    onAdd={(name) => onAddTeamMember(teamKey, name)}
                    onRemove={(name) => onRemoveTeamMember(teamKey, name)}
                  />
                ))}
              </div>

              {activeCampaign.challenges.length > 0 && (
                <div className="space-y-2">
                  <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Demandes de remise en jeu ({activeCampaign.challenges.length})
                  </div>
                  <div className="divide-y divide-slate-200 dark:divide-slate-800 rounded-lg border border-slate-200 dark:border-slate-800 px-3">
                    {activeCampaign.challenges.map((ch: CountryChallenge) => {
                      const cInfo = COUNTRIES_BY_ID[ch.countryId];
                      const reqTeam =
                        ch.requesterTeam === 'teamA'
                          ? activeCampaign.teamA
                          : activeCampaign.teamB;
                      return (
                        <div
                          key={ch.id}
                          className="py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs"
                        >
                          <div className="flex items-center gap-2 text-slate-800 dark:text-slate-200">
                            {cInfo && (
                              <CountryFlagBadge
                                countryId={cInfo.id}
                                className="w-4 h-3 shrink-0"
                              />
                            )}
                            <span>
                              {cInfo?.nameFr ?? ch.countryId} · demandé par{' '}
                              <strong style={{ color: reqTeam.colorHex }}>
                                {reqTeam.name}
                              </strong>
                            </span>
                          </div>
                          <span
                            className={`font-semibold ${
                              ch.status === 'accepted'
                                ? 'text-emerald-600 dark:text-emerald-400'
                                : 'text-rose-600 dark:text-rose-400'
                            }`}
                          >
                            {ch.status === 'accepted' ? 'Remis en jeu' : 'Refusé'}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </details>
    </div>
  );
};

interface TeamMiniCardProps {
  title: string;
  team: CampaignMap['teamA'];
  readOnly: boolean;
  onAdd: (name: string) => void;
  onRemove: (name: string) => void;
}

const TeamMiniCard: React.FC<TeamMiniCardProps> = ({
  title,
  team,
  readOnly,
  onAdd,
  onRemove,
}) => {
  const [draft, setDraft] = useState('');
  return (
    <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/50 p-3.5 space-y-2.5">
      <div className="flex items-center gap-2 text-xs font-semibold text-slate-900 dark:text-white">
        <span
          className="w-2.5 h-2.5 rounded-full shrink-0"
          style={{ backgroundColor: team.colorHex }}
        />
        <span>
          {title} : {team.name}
        </span>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {team.members.map((m) => (
          <span
            key={m}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-200"
          >
            <span>{m}</span>
            {!readOnly && team.members.length > 1 && (
              <button
                type="button"
                onClick={() => onRemove(m)}
                className="text-slate-400 hover:text-rose-500"
              >
                ×
              </button>
            )}
          </span>
        ))}
      </div>
      {!readOnly && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!draft.trim()) return;
            onAdd(draft);
            setDraft('');
          }}
          className="flex gap-2"
        >
          <input
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Ajouter un coéquipier..."
            className="flex-1 min-w-0 px-2.5 py-1 rounded-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs"
          />
          <button
            type="submit"
            className="px-2.5 py-1 rounded-md bg-slate-200 dark:bg-slate-800 text-xs font-medium"
          >
            Ajouter
          </button>
        </form>
      )}
    </div>
  );
};
