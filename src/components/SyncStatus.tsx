import { useEffect, useState } from 'react';
import { useSettingsSheet } from '../components/SettingsSheet.tsx';
import { useSync, type SyncState } from '../sync/SyncProvider.tsx';

const plural = (n: number) => `${n} révision${n > 1 ? 's' : ''}`;

function ago(date: Date, now: Date): string {
  const min = Math.round((now.getTime() - date.getTime()) / 60_000);
  if (min < 1) return 'à l’instant';
  if (min < 60) return `il y a ${min} min`;
  const h = Math.round(min / 60);
  if (h < 24) return `il y a ${h} h`;
  return `il y a ${Math.round(h / 24)} j`;
}

export function describeSync(state: SyncState, now = new Date()): { text: string; tone: 'ok' | 'wait' | 'bad' } {
  switch (state.kind) {
    case 'local':
      return { text: 'Synchronisation non configurée', tone: 'wait' };
    case 'signedOut':
      return { text: 'Non connecté : ta progression reste sur cet appareil', tone: 'wait' };
    case 'syncing':
      return { text: 'Synchronisation…', tone: 'wait' };
    case 'offline':
      return { text: state.pending ? `Hors ligne : ${plural(state.pending)} en attente` : 'Hors ligne', tone: 'wait' };
    case 'error':
      return { text: `Erreur de synchronisation : ${state.message}`, tone: 'bad' };
    case 'pending':
      return { text: `En attente : ${plural(state.pending)}`, tone: 'wait' };
    case 'ok':
      return { text: state.lastSyncAt ? `Synchronisé ${ago(state.lastSyncAt, now)}` : 'Synchronisé', tone: 'ok' };
  }
}

// Shown only while syncing (after a short delay, so a quick sync does not flicker) or when the
// progress is not synced; nothing when all is well, nor when sync is not set up.
const SHOW_SYNCING_AFTER_MS = 700;

const CLOUD = 'M7 18.5a4.5 4.5 0 0 1-.55-8.97A6 6 0 0 1 17.6 8.6a4.75 4.75 0 0 1-.1 9.9H7z';

/** A small cloud beside the gear, iOS-style: arrow while syncing, crossed out when not synced. Opens Compte. */
export function SyncCloud() {
  const { state } = useSync();
  const { openSettings } = useSettingsSheet();
  const syncing = state.kind === 'syncing';
  const [showSyncing, setShowSyncing] = useState(false);
  useEffect(() => {
    if (!syncing) return setShowSyncing(false);
    const timer = window.setTimeout(() => setShowSyncing(true), SHOW_SYNCING_AFTER_MS);
    return () => window.clearTimeout(timer);
  }, [syncing]);

  if (state.kind === 'local' || state.kind === 'ok' || (syncing && !showSyncing)) return null;
  const { text, tone } = describeSync(state);
  return (
    <button className={`sync-cloud ${syncing ? 'syncing' : tone}`} aria-label={text} title={text} aria-haspopup="dialog" onClick={() => openSettings('compte')}>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d={CLOUD} />
        {syncing ? <path d="M12 16.5v-5.5M9.6 13.4 12 11l2.4 2.4" /> : <path d="M4 4l16 16" />}
      </svg>
    </button>
  );
}
