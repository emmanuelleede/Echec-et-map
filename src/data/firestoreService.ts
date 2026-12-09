import {
  collection,
  deleteDoc,
  deleteField,
  doc,
  getDoc,
  getDocs,
  getDocsFromServer,
  limit,
  onSnapshot,
  query,
  runTransaction,
  setDoc,
  updateDoc,
  where,
  type Unsubscribe,
} from 'firebase/firestore';
import { Chess } from 'chess.js';
import {
  CampaignMap,
  CountryChallenge,
  CountryState,
  LiveChessMatch,
  MatchOutcome,
  PendingRemiseEnJeu,
  ShootoutRecord,
  TeamId,
} from '../types/game';
import { COUNTRIES_BY_ID } from './countries';
import {
  checkFirestoreDatabaseStatus,
  db,
  ensureFirestoreOnline,
  handleFirestoreError,
  OperationType,
  withTimeout,
} from '../firebase';

const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

async function assertFirestoreReadyForOnline(): Promise<void> {
  const status = await checkFirestoreDatabaseStatus();
  if (status === 'missing_database') {
    throw new Error(
      'La base Firestore n’est pas encore créée dans votre projet Firebase (echec-et-map). Ouvrez « Config Firebase » puis cliquez sur « Créer une base de données » dans Firestore.'
    );
  }
  if (status === 'offline') {
    throw new Error(
      'Impossible de joindre le serveur Firestore pour le moment. Vérifiez votre connexion Internet.'
    );
  }
  await ensureFirestoreOnline();
}

export function generateJoinCode(): string {
  let out = '';
  for (let i = 0; i < 6; i++) {
    out += CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)];
  }
  return out;
}

export function subscribeUserOnlineCampaigns(
  uid: string,
  onData: (campaigns: CampaignMap[]) => void,
  onError: (err: unknown) => void
): Unsubscribe {
  const path = 'campaigns';
  const q = query(
    collection(db, path),
    where('memberUids', 'array-contains', uid),
    limit(30)
  );
  return onSnapshot(
    q,
    (snap) => {
      const list: CampaignMap[] = snap.docs.map((d) => ({
        ...(d.data() as CampaignMap),
        id: d.id,
        isOnline: true,
      }));
      list.sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || ''));
      onData(list);
    },
    (err) => {
      onError(err);
      try {
        handleFirestoreError(err, OperationType.LIST, path);
      } catch {
        // Surfaced via onError callback
      }
    }
  );
}

export async function publishCampaignOnline(
  campaign: CampaignMap,
  uid: string,
  pseudo: string
): Promise<CampaignMap> {
  const path = `campaigns/${campaign.id}`;
  const joinCode = campaign.joinCode || generateJoinCode();
  const now = new Date().toISOString();

  const onlineCampaign: CampaignMap = {
    ...campaign,
    isOnline: true,
    joinCode,
    ownerUid: campaign.ownerUid || uid,
    memberUids: Array.from(new Set([...(campaign.memberUids ?? []), uid])),
    updatedAt: now,
    teamA: {
      ...campaign.teamA,
      uid: campaign.teamA.uid ?? uid,
      members:
        campaign.teamA.members.length > 0
          ? campaign.teamA.members
          : [pseudo || campaign.teamA.name],
    },
    teamB: {
      ...campaign.teamB,
      uid: campaign.teamB.isBot ? null : campaign.teamB.uid ?? null,
    },
  };

  await assertFirestoreReadyForOnline();

  try {
    await withTimeout(
      setDoc(doc(db, 'campaigns', campaign.id), onlineCampaign),
      12000,
      'Délai dépassé pour créer le challenge sur Firebase. Vérifiez les règles Firestore dans « Config Firebase ».'
    );
    return onlineCampaign;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function joinOnlineCampaignByCode(
  rawCode: string,
  uid: string,
  pseudo: string
): Promise<CampaignMap> {
  const cleanCode = rawCode.trim().toUpperCase();
  if (!cleanCode) {
    throw new Error('Veuillez saisir un code d’invitation valide.');
  }

  const path = 'campaigns';
  let snap;
  const q = query(
    collection(db, path),
    where('joinCode', '==', cleanCode),
    limit(1)
  );
  await assertFirestoreReadyForOnline();

  try {
    snap = await withTimeout(
      getDocsFromServer(q),
      10000,
      'Délai dépassé lors de la recherche du code sur Firebase.'
    );
  } catch (serverError) {
    const msg =
      serverError instanceof Error ? serverError.message : String(serverError);
    if (
      msg.includes('Failed to get document') ||
      msg.includes('offline') ||
      msg.includes('unavailable') ||
      msg.includes('Délai dépassé')
    ) {
      try {
        await new Promise((resolve) => window.setTimeout(resolve, 350));
        await ensureFirestoreOnline();
        snap = await withTimeout(
          getDocs(q),
          8000,
          'Délai dépassé lors de la connexion au serveur Firestore.'
        );
      } catch (fallbackError) {
        handleFirestoreError(fallbackError, OperationType.LIST, path);
      }
    } else {
      handleFirestoreError(serverError, OperationType.LIST, path);
    }
  }

  if (snap.empty) {
    throw new Error(`Aucun challenge en ligne trouvé avec le code « ${cleanCode} ».`);
  }

  const docSnap = snap.docs[0];
  const camp = { ...(docSnap.data() as CampaignMap), id: docSnap.id };

  if (camp.memberUids?.includes(uid)) {
    return { ...camp, isOnline: true };
  }

  if (camp.teamB.isBot) {
    throw new Error('Ce challenge est une partie contre un Bot IA.');
  }

  if (camp.teamB.uid && camp.teamB.uid !== uid) {
    throw new Error('Ce challenge possède déjà un adversaire connecté.');
  }

  const cleanPseudo = pseudo.trim() || 'Adversaire';
  const nextMembers = Array.from(new Set([...(camp.memberUids ?? []), uid]));
  const nextTeamBMembers = Array.from(
    new Set(
      camp.teamB.members.filter((m) => m !== 'Adversaire').concat(cleanPseudo)
    )
  );

  const docPath = `campaigns/${camp.id}`;
  try {
    await withTimeout(
      updateDoc(doc(db, 'campaigns', camp.id), {
        memberUids: nextMembers,
        'teamB.uid': uid,
        'teamB.name':
          camp.teamB.name === 'Adversaire' ? cleanPseudo : camp.teamB.name,
        'teamB.members': nextTeamBMembers,
        updatedAt: new Date().toISOString(),
      }),
      12000,
      'Délai dépassé pour rejoindre le challenge sur Firebase.'
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, docPath);
  }

  return {
    ...camp,
    isOnline: true,
    memberUids: nextMembers,
    teamB: {
      ...camp.teamB,
      uid,
      name: camp.teamB.name === 'Adversaire' ? cleanPseudo : camp.teamB.name,
      members: nextTeamBMembers,
    },
  };
}

export async function recordOnlineCountryResult(
  campaignId: string,
  countryId: string,
  outcome: MatchOutcome,
  record: Omit<ShootoutRecord, 'id' | 'dateIso' | 'winner'>
): Promise<void> {
  const path = `campaigns/${campaignId}`;
  const ref = doc(db, 'campaigns', campaignId);
  const info = COUNTRIES_BY_ID[countryId];
  const requiredWins = info?.requiredWins ?? 1;

  try {
    await runTransaction(db, async (tx) => {
      const snap = await tx.get(ref);
      if (!snap.exists()) return;
      const camp = snap.data() as CampaignMap;
      const existing: CountryState = camp.countries?.[countryId] ?? {
        countryId,
        occupant: null,
        teamAWins: 0,
        teamBWins: 0,
        draws: 0,
        history: [],
        contested: false,
      };

      const fullRecord: ShootoutRecord = {
        ...record,
        id: `match-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        dateIso: new Date().toISOString(),
        winner: outcome,
      };

      let teamAWins = existing.teamAWins;
      let teamBWins = existing.teamBWins;
      let draws = existing.draws;
      if (outcome === 'teamA') teamAWins += 1;
      else if (outcome === 'teamB') teamBWins += 1;
      else draws += 1;

      let occupant = existing.occupant;
      let contested = existing.contested;
      if (teamAWins >= requiredWins) {
        occupant = 'teamA';
        contested = false;
      } else if (teamBWins >= requiredWins) {
        occupant = 'teamB';
        contested = false;
      }

      tx.update(ref, {
        updatedAt: new Date().toISOString(),
        [`countries.${countryId}`]: {
          ...existing,
          occupant,
          teamAWins,
          teamBWins,
          draws,
          contested,
          history: [...existing.history, fullRecord],
        },
        [`activeMatchIds.${countryId}`]: deleteField(),
      });
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function requestOnlineRemiseEnJeu(
  campaignId: string,
  countryId: string,
  requesterTeam: TeamId,
  requesterName: string,
  requesterUid: string,
  occupantTeam: TeamId
): Promise<void> {
  const path = `campaigns/${campaignId}`;
  const pending: PendingRemiseEnJeu = {
    id: `remise-${Date.now()}`,
    countryId,
    requesterTeam,
    requesterName,
    requesterUid,
    occupantTeam,
    createdAt: new Date().toISOString(),
  };

  try {
    await updateDoc(doc(db, 'campaigns', campaignId), {
      [`pendingRemises.${countryId}`]: pending,
      updatedAt: new Date().toISOString(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function resolveOnlineRemiseEnJeu(
  campaignId: string,
  countryId: string,
  requesterTeam: TeamId,
  occupantTeam: TeamId,
  decision: 'accepted' | 'refused',
  note?: string
): Promise<void> {
  const path = `campaigns/${campaignId}`;
  const ref = doc(db, 'campaigns', campaignId);
  const now = new Date().toISOString();

  try {
    await runTransaction(db, async (tx) => {
      const snap = await tx.get(ref);
      if (!snap.exists()) return;
      const camp = snap.data() as CampaignMap;
      const existing = camp.countries?.[countryId];
      if (!existing) return;

      const challenge: CountryChallenge = {
        id: `chal-${Date.now()}`,
        countryId,
        requesterTeam,
        occupantTeam,
        status: decision,
        createdAt: now,
        decidedAt: now,
        note,
      };

      const updatedCountry: CountryState =
        decision === 'accepted'
          ? {
              countryId,
              occupant: null,
              teamAWins: 0,
              teamBWins: 0,
              draws: 0,
              history: [],
              contested: true,
              lastChallengeStatus: 'accepted',
              lastChallengeNote:
                note || 'L’occupant a accepté de remettre le pays en jeu.',
            }
          : {
              ...existing,
              lastChallengeStatus: 'refused',
              lastChallengeNote:
                note || 'L’occupant a refusé de remettre le pays en jeu.',
            };

      tx.update(ref, {
        updatedAt: now,
        [`countries.${countryId}`]: updatedCountry,
        [`pendingRemises.${countryId}`]: deleteField(),
        challenges: [challenge, ...(camp.challenges ?? [])].slice(0, 50),
      });
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function createOrOpenLiveMatch(params: {
  campaign: CampaignMap;
  countryId: string;
  whiteTeam: TeamId;
  playerWhiteName: string;
  playerBlackName: string;
}): Promise<LiveChessMatch> {
  const { campaign, countryId, whiteTeam, playerWhiteName, playerBlackName } = params;
  const existingMatchId = campaign.activeMatchIds?.[countryId];
  if (existingMatchId) {
    const existingPath = `matches/${existingMatchId}`;
    try {
      const snap = await getDoc(doc(db, 'matches', existingMatchId));
      if (snap.exists()) {
        const data = snap.data() as LiveChessMatch;
        if (data.status === 'playing') {
          return { ...data, id: snap.id };
        }
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, existingPath);
    }
  }

  const blackTeam: TeamId = whiteTeam === 'teamA' ? 'teamB' : 'teamA';
  const whiteUid =
    whiteTeam === 'teamA' ? campaign.teamA.uid ?? null : campaign.teamB.uid ?? null;
  const blackUid =
    blackTeam === 'teamA' ? campaign.teamA.uid ?? null : campaign.teamB.uid ?? null;
  const matchId = `match-${campaign.id}-${countryId}-${Date.now()}`;
  const now = new Date().toISOString();

  const liveMatch: LiveChessMatch = {
    id: matchId,
    campaignId: campaign.id,
    countryId,
    fen: new Chess().fen(),
    moves: [],
    lastMove: null,
    whiteTeam,
    blackTeam,
    whiteUid,
    blackUid,
    whiteName: playerWhiteName,
    blackName: playerBlackName,
    status: 'playing',
    outcome: null,
    reason: null,
    createdAt: now,
    updatedAt: now,
    memberUids: campaign.memberUids ?? [],
  };

  const matchPath = `matches/${matchId}`;
  try {
    await setDoc(doc(db, 'matches', matchId), liveMatch);
    await updateDoc(doc(db, 'campaigns', campaign.id), {
      [`activeMatchIds.${countryId}`]: matchId,
      updatedAt: now,
    });
    return liveMatch;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, matchPath);
  }
}

export async function fetchLiveMatch(matchId: string): Promise<LiveChessMatch | null> {
  const path = `matches/${matchId}`;
  try {
    const snap = await getDoc(doc(db, 'matches', matchId));
    if (!snap.exists()) return null;
    return { ...(snap.data() as LiveChessMatch), id: snap.id };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export function subscribeLiveMatch(
  matchId: string,
  onData: (match: LiveChessMatch) => void,
  onError: (err: unknown) => void
): Unsubscribe {
  const path = `matches/${matchId}`;
  return onSnapshot(
    doc(db, 'matches', matchId),
    (snap) => {
      if (snap.exists()) {
        onData({ ...(snap.data() as LiveChessMatch), id: snap.id });
      }
    },
    (err) => {
      onError(err);
      try {
        handleFirestoreError(err, OperationType.GET, path);
      } catch {
        // Surfaced via onError callback
      }
    }
  );
}

export async function submitLiveChessMove(
  matchId: string,
  payload: {
    fen: string;
    moves: string[];
    lastMove: { from: string; to: string } | null;
    outcome?: MatchOutcome;
    reason?: string;
  }
): Promise<void> {
  const path = `matches/${matchId}`;
  const updatePayload: Record<string, unknown> = {
    fen: payload.fen,
    moves: payload.moves,
    lastMove: payload.lastMove,
    updatedAt: new Date().toISOString(),
  };

  if (payload.outcome) {
    updatePayload.status = 'finished';
    updatePayload.outcome = payload.outcome;
    updatePayload.reason = payload.reason ?? 'Fin de partie';
  }

  try {
    await updateDoc(doc(db, 'matches', matchId), updatePayload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteOrLeaveOnlineCampaign(
  camp: CampaignMap,
  currentUid: string
): Promise<'deleted' | 'left'> {
  const path = `campaigns/${camp.id}`;
  const ref = doc(db, 'campaigns', camp.id);

  await assertFirestoreReadyForOnline();

  if (camp.ownerUid === currentUid) {
    try {
      await withTimeout(
        deleteDoc(ref),
        12000,
        'Délai dépassé pour supprimer le challenge sur Firebase.'
      );
      return 'deleted';
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  }

  const remainingMembers = (camp.memberUids ?? []).filter(
    (u) => u !== currentUid
  );
  const updatePayload: Record<string, unknown> = {
    memberUids: remainingMembers,
    updatedAt: new Date().toISOString(),
  };

  if (camp.teamB.uid === currentUid) {
    updatePayload['teamB.uid'] = null;
    updatePayload['teamB.name'] = 'Adversaire';
    updatePayload['teamB.members'] = ['Adversaire'];
  }

  try {
    await withTimeout(
      updateDoc(ref, updatePayload),
      12000,
      'Délai dépassé pour quitter le challenge sur Firebase.'
    );
    return 'left';
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function cancelActiveLiveMatch(
  campaignId: string,
  countryId: string,
  matchId: string
): Promise<void> {
  const campaignPath = `campaigns/${campaignId}`;
  try {
    await updateDoc(doc(db, 'campaigns', campaignId), {
      [`activeMatchIds.${countryId}`]: deleteField(),
      updatedAt: new Date().toISOString(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, campaignPath);
  }

  try {
    await updateDoc(doc(db, 'matches', matchId), {
      status: 'finished',
      outcome: 'draw',
      reason: 'Partie annulée',
      updatedAt: new Date().toISOString(),
    });
  } catch {
    // Non-critical if match was already finished or inaccessible
  }
}
