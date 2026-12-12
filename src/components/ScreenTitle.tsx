import type { ReactNode } from 'react';
import { useSettingsSheet } from './SettingsSheet.tsx';
import { SyncCloud } from './SyncStatus.tsx';

// A gear, drawn like the tab bar icons.
const GEAR =
  'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z' +
  'M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z';

/**
 * The title of a tab's screen, in the home screen's style (small mono eyebrow above a large display
 * title), with the sync cloud and the round settings button on its right (settings left the tab bar).
 */
export function ScreenTitle({ children, eyebrow }: { children: ReactNode; eyebrow?: ReactNode }) {
  const { openSettings } = useSettingsSheet();
  return (
    <div className="screen-head">
      <div className="screen-head-text">
        {eyebrow && <p className="page-eyebrow">{eyebrow}</p>}
        <h1 className="screen-title page-title">{children}</h1>
      </div>
      <div className="screen-actions">
        <SyncCloud />
        <button className="settings-btn" aria-label="Réglages" aria-haspopup="dialog" onClick={() => openSettings()}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d={GEAR} />
          </svg>
        </button>
      </div>
    </div>
  );
}
