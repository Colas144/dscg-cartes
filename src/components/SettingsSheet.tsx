import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { SettingsPages, type SettingsPage } from '../screens/SettingsScreen.tsx';

// Settings open in a sheet over the current tab, as in iOS apps: it rises from the bottom (about 0.4 s,
// fast then slowing down) while the page behind dims, and drops back down when closed (about 0.25 s).

const CLOSE_MS = 250;

const SheetContext = createContext<{ openSettings: (page?: SettingsPage) => void }>({ openSettings: () => {} });

/** Opens the settings sheet, on its home or on a sub-page: for the gear and the sync cloud. */
export function useSettingsSheet() {
  return useContext(SheetContext);
}

type Phase = 'closed' | 'open' | 'closing';

export function SettingsSheetProvider({ children }: { children: ReactNode }) {
  const [phase, setPhase] = useState<Phase>('closed');
  const [startPage, setStartPage] = useState<SettingsPage>('home');
  const opener = useRef<HTMLElement | null>(null);

  const openSettings = useCallback((page: SettingsPage = 'home') => {
    opener.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setStartPage(page);
    setPhase('open');
  }, []);
  const close = useCallback(() => setPhase((p) => (p === 'open' ? 'closing' : p)), []);

  // The drop animation plays, then the sheet goes away and focus returns to the button that opened it.
  useEffect(() => {
    if (phase !== 'closing') return;
    const timer = window.setTimeout(() => {
      setPhase('closed');
      opener.current?.focus();
    }, CLOSE_MS);
    return () => window.clearTimeout(timer);
  }, [phase]);

  // While the sheet is up (opening, open or closing), the page behind does not scroll, and Escape
  // closes it. Keyed on "shown" only: re-running between open and closing would save the locked state
  // as the one to restore, and leave the page frozen after the sheet is gone.
  const shown = phase !== 'closed';
  useEffect(() => {
    if (!shown) return;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close();
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [shown, close]);

  return (
    <SheetContext.Provider value={{ openSettings }}>
      {children}
      {phase !== 'closed' && <SettingsSheet startPage={startPage} closing={phase === 'closing'} onClose={close} />}
    </SheetContext.Provider>
  );
}

function SettingsSheet({ startPage, closing, onClose }: { startPage: SettingsPage; closing: boolean; onClose: () => void }) {
  const closeBtn = useRef<HTMLButtonElement>(null);
  useEffect(() => closeBtn.current?.focus(), []);

  return (
    <div className={`settings-layer${closing ? ' closing' : ''}`}>
      <button className="settings-backdrop" aria-label="Fermer les réglages" tabIndex={-1} onClick={onClose} />
      <section className="settings-sheet" role="dialog" aria-modal="true" aria-labelledby="settings-sheet-title">
        <SettingsPages
          startPage={startPage}
          closeButton={
            <button ref={closeBtn} className="settings-close" aria-label="Fermer" onClick={onClose}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
          }
        />
      </section>
    </div>
  );
}
