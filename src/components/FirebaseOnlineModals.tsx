import React, { useState } from 'react';
import { Check, Copy, ExternalLink, KeyRound, ShieldCheck, X } from 'lucide-react';

export const FIRESTORE_RULES_SNIPPET = `rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if false;
    }

    function isSignedIn() {
      return request.auth != null;
    }

    function isValidId(id) {
      return id is string && id.size() <= 160 && id.matches('^[a-zA-Z0-9_\\\\-]+$');
    }

    function incoming() {
      return request.resource.data;
    }

    function existing() {
      return resource.data;
    }

    function isCampaignMember(data) {
      return isSignedIn()
        && data.memberUids is list
        && data.memberUids.size() <= 4
        && request.auth.uid in data.memberUids;
    }

    function isValidCampaign(data) {
      return data.keys().hasAll(['id', 'name', 'ownerUid', 'memberUids', 'teamA', 'teamB'])
        && data.name is string && data.name.size() >= 1 && data.name.size() <= 120
        && data.ownerUid is string && data.ownerUid.size() <= 128
        && data.memberUids is list && data.memberUids.size() >= 1 && data.memberUids.size() <= 4
        && data.teamA is map && data.teamB is map;
    }

    function isValidLiveMatch(data) {
      return data.keys().hasAll(['id', 'campaignId', 'countryId', 'fen', 'status', 'memberUids'])
        && data.campaignId is string && data.campaignId.size() <= 128
        && data.countryId is string && data.countryId.size() <= 32
        && data.fen is string && data.fen.size() <= 200
        && data.moves is list && data.moves.size() <= 500
        && (data.status == 'playing' || data.status == 'finished')
        && data.memberUids is list && data.memberUids.size() >= 1 && data.memberUids.size() <= 4;
    }

    match /test/connection {
      allow read: if true;
    }

    match /campaigns/{campaignId} {
      allow get: if isValidId(campaignId) && isCampaignMember(existing());

      allow list: if isSignedIn() && (
        isCampaignMember(existing()) ||
        (existing().joinCode is string && existing().teamB.uid == null && existing().teamB.isBot == false)
      );

      allow create: if isSignedIn()
        && isValidId(campaignId)
        && isValidCampaign(incoming())
        && incoming().ownerUid == request.auth.uid
        && request.auth.uid in incoming().memberUids;

      allow update: if isSignedIn()
        && isValidId(campaignId)
        && isValidCampaign(incoming())
        && incoming().ownerUid == existing().ownerUid
        && (
          isCampaignMember(existing()) ||
          (
            existing().teamB.uid == null
            && existing().teamB.isBot == false
            && request.auth.uid in incoming().memberUids
            && incoming().teamB.uid == request.auth.uid
            && incoming().diff(existing()).affectedKeys().hasOnly(['memberUids', 'teamB', 'updatedAt'])
          )
        );

      allow delete: if isSignedIn()
        && isValidId(campaignId)
        && existing().ownerUid == request.auth.uid;
    }

    match /matches/{matchId} {
      allow get: if isValidId(matchId) && isCampaignMember(existing());
      allow list: if isSignedIn() && isCampaignMember(existing());

      allow create: if isSignedIn()
        && isValidId(matchId)
        && isValidLiveMatch(incoming())
        && request.auth.uid in incoming().memberUids
        && incoming().status == 'playing';

      allow update: if isSignedIn()
        && isValidId(matchId)
        && isCampaignMember(existing())
        && existing().status == 'playing'
        && isValidLiveMatch(incoming())
        && incoming().campaignId == existing().campaignId
        && incoming().countryId == existing().countryId
        && incoming().memberUids == existing().memberUids
        && incoming().diff(existing()).affectedKeys().hasOnly(['fen', 'moves', 'lastMove', 'status', 'outcome', 'reason', 'updatedAt']);
    }
  }
}`;

interface JoinChallengeModalProps {
  onJoin: (code: string) => Promise<void>;
  onClose: () => void;
}

export const JoinChallengeModal: React.FC<JoinChallengeModalProps> = ({
  onJoin,
  onClose,
}) => {
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim() || loading) return;
    setLoading(true);
    setErrorMsg(null);
    try {
      await onJoin(code);
      onClose();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : String(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-6 shadow-2xl space-y-4"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
              <KeyRound className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                Rejoindre un challenge en ligne
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Entrez le code à 6 caractères partagé par votre adversaire.
              </p>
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

        <input
          type="text"
          required
          autoFocus
          maxLength={10}
          value={code}
          onChange={(e) => setCode(e.target.value.toUpperCase())}
          placeholder="Ex. : K7M9P2"
          className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-center font-mono text-xl tracking-[0.25em] uppercase text-slate-900 dark:text-white focus:outline-none focus:border-amber-500"
        />

        {errorMsg && (
          <div className="rounded-lg border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/60 px-3 py-2 text-xs text-rose-700 dark:text-rose-200 break-words">
            {errorMsg}
          </div>
        )}

        <div className="flex items-center justify-end gap-2.5 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-sm font-medium"
          >
            Annuler
          </button>
          <button
            type="submit"
            disabled={loading || !code.trim()}
            className="px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 text-sm font-semibold"
          >
            {loading ? 'Connexion...' : 'Rejoindre la carte'}
          </button>
        </div>
      </form>
    </div>
  );
};

interface FirestoreGuideModalProps {
  onClose: () => void;
}

export const FirestoreGuideModal: React.FC<FirestoreGuideModalProps> = ({
  onClose,
}) => {
  const [copied, setCopied] = useState(false);

  const handleCopyRules = async () => {
    try {
      await navigator.clipboard.writeText(FIRESTORE_RULES_SNIPPET);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback ignored
    }
  };

  const currentHost =
    typeof window !== 'undefined' ? window.location.hostname : '';

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="w-full max-w-2xl rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-6 shadow-2xl space-y-5 my-auto">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                Configuration Firebase · Projet echec-et-map-2
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Liens directs vers les menus de votre console Firebase (même sur mobile).
              </p>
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

        <div className="space-y-3 text-xs text-slate-700 dark:text-slate-300">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 p-4 space-y-2">
            <div className="font-semibold text-slate-900 dark:text-white">
              1. Activer la connexion Google (Authentication)
            </div>
            <p>
              Dans <strong>Sign-in method</strong>, activez <strong>Google</strong>.
              Pensez aussi à vérifier dans <strong>Paramètres → Domaines autorisés</strong> que{' '}
              <code className="px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-800 font-mono text-[11px]">
                {currentHost}
              </code>{' '}
              est bien ajouté.
            </p>
            <a
              href="https://console.firebase.google.com/project/echec-et-map-2/authentication"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-amber-600 dark:text-amber-400 font-semibold hover:underline"
            >
              <span>Ouvrir Authentication sur echec-et-map-2</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 p-4 space-y-2">
            <div className="font-semibold text-slate-900 dark:text-white">
              2. Créer Firestore Database &amp; coller les règles de sécurité
            </div>
            <p>
              Créez la base <strong>Firestore</strong>, puis allez dans l’onglet{' '}
              <strong>Règles</strong>, remplacez le contenu par ces règles et cliquez sur{' '}
              <strong>Publier</strong> :
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <a
                href="https://console.firebase.google.com/project/echec-et-map-2/firestore"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-amber-600 dark:text-amber-400 font-semibold hover:underline"
              >
                <span>Ouvrir Firestore sur echec-et-map-2</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
              <button
                type="button"
                onClick={handleCopyRules}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-950 font-semibold"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Règles copiées !' : 'Copier les règles Firestore'}</span>
              </button>
            </div>
          </div>
        </div>

        <pre className="max-h-48 overflow-auto rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-950 text-slate-200 p-3 text-[11px] font-mono leading-relaxed">
          {FIRESTORE_RULES_SNIPPET}
        </pre>

        <div className="flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-sm font-semibold"
          >
            J’ai compris
          </button>
        </div>
      </div>
    </div>
  );
};
