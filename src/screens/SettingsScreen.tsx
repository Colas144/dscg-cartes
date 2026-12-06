import { useEffect, useState, type ReactNode } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { AccountPanel } from '../components/AccountPanel.tsx';
import { BackupPanel } from '../components/BackupPanel.tsx';
import { useAppData } from '../data/AppData.tsx';
import type { Appearance } from '../scheduler/types.ts';

const buildDate = new Date(__BUILD_DATE__).toLocaleString('fr-FR', { dateStyle: 'long', timeStyle: 'short' });
const APPEARANCES: { value: Appearance; label: string }[] = [
  { value: 'auto', label: 'Auto' },
  { value: 'light', label: 'Clair' },
  { value: 'dark', label: 'Sombre' },
];

function Stepper({ value, min, max, step, onChange, label }: { value: number; min: number; max: number; step: number; onChange: (v: number) => void; label: string }) {
  const set = (v: number) => onChange(Math.min(max, Math.max(min, v)));
  return (
    <div className="stepper" role="group" aria-label={label}>
      <button type="button" onClick={() => set(value - step)} disabled={value <= min} aria-label={`Diminuer : ${label}`}>−</button>
      <output>{value}</output>
      <button type="button" onClick={() => set(value + step)} disabled={value >= max} aria-label={`Augmenter : ${label}`}>+</button>
    </div>
  );
}

/** The settings page, for a direct link to #/reglages: the tabs open the same pages in a sheet. */
export function SettingsScreen() {
  const navigate = useNavigate();
  const here = useLocation();
  // Back to the tab it was opened from; opened directly (no history in the app), back to the home tab.
  const back = () => (here.key === 'default' ? navigate('/') : navigate(-1));
  return (
    <main className="screen settings-page">
      <button className="back" onClick={back}>‹ Retour</button>
      <SettingsPages />
    </main>
  );
}

export type SettingsPage = 'home' | 'compte' | 'revisions' | 'affichage' | 'sauvegarde' | 'apropos';

const TITLES: Record<SettingsPage, string> = {
  home: 'Réglages',
  compte: 'Compte',
  revisions: 'Révisions',
  affichage: 'Affichage',
  sauvegarde: 'Sauvegarde',
  apropos: 'À propos',
};

const CHEVRON = (
  <svg className="ios-chevron" viewBox="0 0 8 14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M1 1l6 6-6 6" />
  </svg>
);

function NavRow({ page, onOpen }: { page: Exclude<SettingsPage, 'home'>; onOpen: (p: SettingsPage) => void }) {
  return (
    <button type="button" className="ios-row nav" onClick={() => onOpen(page)}>
      <span className="ios-label">{TITLES[page]}</span>
      {CHEVRON}
    </button>
  );
}

/** The settings home: only the names of the sub-pages, as sober as iOS settings. */
function Home({ onOpen }: { onOpen: (p: SettingsPage) => void }) {
  return (
    <>
      <div className="ios-group">
        <NavRow page="compte" onOpen={onOpen} />
      </div>
      <div className="ios-group">
        <NavRow page="revisions" onOpen={onOpen} />
        <NavRow page="affichage" onOpen={onOpen} />
        <NavRow page="sauvegarde" onOpen={onOpen} />
      </div>
      <div className="ios-group">
        <NavRow page="apropos" onOpen={onOpen} />
      </div>
    </>
  );
}

function Row({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <div className="ios-row">
      <span className="ios-label">
        {label}
        {hint && <span className="ios-hint">{hint}</span>}
      </span>
      {children}
    </div>
  );
}

function Revisions() {
  const { settings, updateSettings } = useAppData();
  return (
    <div className="ios-group">
      <Row label="Nouvelles cartes / jour">
        <Stepper label="Nouvelles cartes par jour" value={settings.newPerDay} min={0} max={100} step={5} onChange={(v) => void updateSettings({ newPerDay: v })} />
      </Row>
      <Row label="Révisions max / jour">
        <Stepper label="Plafond de révisions par jour" value={settings.reviewCap} min={10} max={500} step={10} onChange={(v) => void updateSettings({ reviewCap: v })} />
      </Row>
      <Row label="Jours / semaine" hint="Le jour de repos est libre">
        <Stepper label="Jours de révision par semaine" value={settings.daysPerWeek} min={3} max={7} step={1} onChange={(v) => void updateSettings({ daysPerWeek: v })} />
      </Row>
      <Row label="Fin des nouvelles" hint="Jours avant l’examen">
        <Stepper label="Jours avant l’examen pour avoir vu toutes les cartes" value={settings.introBufferDays} min={0} max={180} step={15} onChange={(v) => void updateSettings({ introBufferDays: v })} />
      </Row>
      <label className="ios-row">
        <span className="ios-label">Date de l’examen</span>
        <input className="date" type="date" value={settings.examDate} onChange={(e) => e.target.value && void updateSettings({ examDate: e.target.value })} />
      </label>
    </div>
  );
}

function Display() {
  const { settings, updateSettings } = useAppData();
  return (
    <div className="ios-group">
      <Row label="Thème">
        <div className="segmented" role="radiogroup" aria-label="Thème">
          {APPEARANCES.map((a) => (
            <button
              key={a.value}
              type="button"
              role="radio"
              aria-checked={settings.appearance === a.value}
              className={settings.appearance === a.value ? 'on' : undefined}
              onClick={() => void updateSettings({ appearance: a.value })}
            >
              {a.label}
            </button>
          ))}
        </div>
      </Row>
    </div>
  );
}

function About() {
  const [persisted, setPersisted] = useState<boolean | null>(null);
  useEffect(() => {
    if (navigator.storage?.persisted) void navigator.storage.persisted().then(setPersisted);
    else setPersisted(false);
  }, []);
  return (
    <div className="ios-group">
      <Row label="Version"><span className="ios-value">{__APP_VERSION__}</span></Row>
      <Row label="Mise en ligne"><span className="ios-value">{buildDate}</span></Row>
      <Row label="Stockage protégé"><span className="ios-value">{persisted === null ? '…' : persisted ? 'oui' : 'non'}</span></Row>
    </div>
  );
}

function PageBody({ page, onOpen }: { page: SettingsPage; onOpen: (p: SettingsPage) => void }) {
  switch (page) {
    case 'home':
      return <Home onOpen={onOpen} />;
    case 'compte':
      return <AccountPanel />;
    case 'revisions':
      return <Revisions />;
    case 'affichage':
      return <Display />;
    case 'sauvegarde':
      return <BackupPanel />;
    case 'apropos':
      return <About />;
  }
}

/**
 * The settings, as iOS settings: a sober home listing the sub-pages; a sub-page slides in from the
 * right, with "‹ Réglages" to come back. `closeButton` is the sheet's ✕, when shown in a sheet.
 */
export function SettingsPages({ closeButton, startPage = 'home' }: { closeButton?: ReactNode; startPage?: SettingsPage }) {
  const [page, setPage] = useState<SettingsPage>(startPage);
  const [move, setMove] = useState<'push' | 'pop' | null>(null);
  const open = (p: SettingsPage) => {
    setMove('push');
    setPage(p);
  };
  const back = () => {
    setMove('pop');
    setPage('home');
  };
  const sub = page !== 'home';

  return (
    <div className="settings-pages">
      <header className={`settings-sheet-top${sub ? ' sub' : ''}`}>
        {sub ? (
          <button type="button" className="settings-back" onClick={back}>
            <svg viewBox="0 0 8 14" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M7 1L1 7l6 6" />
            </svg>
            Réglages
          </button>
        ) : (
          <span />
        )}
        <h2 id="settings-sheet-title">{TITLES[page]}</h2>
        {closeButton ?? <span />}
      </header>
      <div key={page} className={`settings-sheet-body${move ? ` ${move}` : ''}`}>
        <PageBody page={page} onOpen={open} />
      </div>
    </div>
  );
}
