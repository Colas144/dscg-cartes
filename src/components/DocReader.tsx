import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { chapterLabel } from '../cards/catalog.ts';
import type { Deck } from '../cards/types.ts';
import { prepareFiche, shareTheme } from '../fiches/frame.ts';
import { ficheSections } from '../fiches/library.ts';
import { themeStyle } from './themeStyle.ts';

// The document's own sections get a little room under the reader's header when jumped to.
const READER_CSS = `.stage{scroll-margin-top:12px}html{scroll-behavior:auto}`;

// Where each document was left, on this device only: a convenience, not synced.
function readScroll(key: string): number {
  try {
    return Number(localStorage.getItem(key)) || 0;
  } catch {
    return 0;
  }
}
function saveScroll(key: string, y: number): void {
  try {
    localStorage.setItem(key, String(Math.round(y)));
  } catch {
    // Private browsing or storage blocked: the document just opens at the top next time.
  }
}

export interface DocReaderProps {
  deckId: string;
  deck: Deck | undefined;
  /** "Fiche" or "Cours": used in the iframe title and the error message. */
  kind: string;
  /** localStorage key remembering the scroll position. */
  scrollKey: string;
  /** Fetches the document's HTML; rejects or resolves null when it can't. */
  load: () => Promise<string | null>;
  failedText: string;
  /** Optional "Télécharger en PDF" action, shown under the contents. */
  onDownload?: (frame: HTMLIFrameElement | null) => void;
  /** Called once the contents open (to prefetch what the download needs). */
  onTocOpen?: () => void;
}

/** A fiche or a course read for itself, full screen, with its table of contents. */
export function DocReader({ deckId, deck, kind, scrollKey, load, failedText, onDownload, onTocOpen }: DocReaderProps) {
  const frame = useRef<HTMLIFrameElement>(null);
  const [raw, setRaw] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  const [ready, setReady] = useState(false);
  const [tocOpen, setTocOpen] = useState(false);
  const sections = useMemo(() => (raw ? ficheSections(raw) : []), [raw]);
  const html = useMemo(() => (raw ? prepareFiche(raw, READER_CSS) : null), [raw]);

  useEffect(() => {
    let alive = true;
    load()
      .then((text) => {
        if (!alive) return;
        if (text) setRaw(text);
        else setFailed(true);
      })
      .catch(() => alive && setFailed(true));
    return () => {
      alive = false;
    };
  }, [load]);

  useEffect(() => {
    if (tocOpen) onTocOpen?.();
  }, [tocOpen, onTocOpen]);

  useEffect(() => {
    if (!tocOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setTocOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [tocOpen]);

  const title = deck ? deck.titre : deckId;

  const onLoad = () => {
    const win = frame.current?.contentWindow;
    const doc = frame.current?.contentDocument;
    if (!win || !doc) return;
    shareTheme(doc);
    win.scrollTo(0, readScroll(scrollKey));
    let timer = 0;
    win.addEventListener('scroll', () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => saveScroll(scrollKey, win.scrollY), 250);
    });
    setReady(true);
  };

  const jump = (id: string) => {
    setTocOpen(false);
    frame.current?.contentDocument?.getElementById(id)?.scrollIntoView({ block: 'start' });
  };

  return (
    <div className="reader">
      <header className="reader-top">
        <Link className="back" to={`/matieres/${deckId}`}>‹ Chapitre</Link>
        <div className="reader-title">
          {deck && <span className="label">{deck.ue} · {chapterLabel(deck.chapitre)}</span>}
          <span className="ellipsis">{title}</span>
        </div>
        {sections.length > 0 && (
          <button className="toc-btn" aria-expanded={tocOpen} onClick={() => setTocOpen((o) => !o)}>
            Sommaire
          </button>
        )}
      </header>
      <div className="reader-body">
        {failed ? (
          <p className="muted sheet-error">{failedText}</p>
        ) : (
          html && <iframe ref={frame} className={`reader-frame${ready ? ' ready' : ''}`} srcDoc={html} title={`${kind} : ${title}`} onLoad={onLoad} />
        )}
        {tocOpen && (
          <>
            <button className="toc-backdrop" aria-label="Fermer le sommaire" onClick={() => setTocOpen(false)} />
            <div className="toc-stack">
              <nav className="toc panel" aria-label="Sommaire">
                <ul className="rows">
                  {sections.map((s) => (
                    <li key={s.id}>
                      <button className="row toc-row" style={themeStyle(s.couleur)} onClick={() => jump(s.id)}>
                        <span className="toc-n">{s.n}</span>
                        <span className="row-main row-title">{s.title}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </nav>
              {onDownload && (
                <div className="panel toc-actions">
                  <button
                    className="row toc-row toc-download"
                    onClick={() => {
                      setTocOpen(false);
                      onDownload(frame.current);
                    }}
                  >
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M12 4v11M7.5 10.5 12 15l4.5-4.5M5 19h14" />
                    </svg>
                    <span className="row-main row-title">Télécharger en PDF</span>
                  </button>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
