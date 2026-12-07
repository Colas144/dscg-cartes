import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import { useAppData } from '../data/AppData.tsx';
import { fichePdfUrl } from '../fiches/fiches.ts';
import { placeBubble, watchDownloadGesture } from '../fiches/gesture.ts';

const BUBBLE_W = 168;
const BUBBLE_H = 44;

/** A touch screen (iPhone): the PDF goes to the share sheet; on a computer it is downloaded and opened. */
const touchScreen = () => window.matchMedia('(pointer: coarse)').matches;

/** Fetches the fiche's PDF (through the service worker cache once seen), or null if there is none. */
async function loadPdf(deckId: string, title: string): Promise<File | null> {
  const url = fichePdfUrl(deckId);
  if (!url) return null;
  try {
    const r = await fetch(url);
    if (!r.ok) return null;
    return new File([await r.blob()], `Fiche - ${title}.pdf`, { type: 'application/pdf' });
  } catch {
    return null;
  }
}

function save(file: File): void {
  if (touchScreen() && navigator.canShare?.({ files: [file] })) {
    // iOS: the share sheet previews the PDF and offers "Enregistrer dans Fichiers", Livres, etc.
    navigator.share({ files: [file] }).catch(() => {});
    return;
  }
  // Mac: Safari downloads the file and opens it in Aperçu (a "safe" file, opened after download).
  const href = URL.createObjectURL(file);
  const a = document.createElement('a');
  a.href = href;
  a.download = file.name;
  document.body.append(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(href), 60_000);
}

/**
 * The "Télécharger" bubble of a fiche: opened by a long press on its background or a right click.
 * `attach` is called with the iframe's document once loaded. Without a PDF (not published yet, or
 * offline the first time), the fiche is printed instead: the print dialog can save it as PDF.
 */
export function useFicheDownload(frame: RefObject<HTMLIFrameElement | null>, deckId: string) {
  const { catalog } = useAppData();
  const deck = catalog.tree.flatMap((ue) => ue.chapters).find((ch) => ch.deck.id === deckId)?.deck;
  const title = deck ? `${deck.ue} ${deck.titre}` : deckId;
  const [at, setAt] = useState<{ left: number; top: number } | null>(null);
  const pdf = useRef<Promise<File | null> | null>(null);
  const stop = useRef<(() => void) | null>(null);

  const attach = useCallback(
    (doc: Document) => {
      stop.current?.();
      stop.current = watchDownloadGesture(doc, (x, y) => {
        const box = frame.current?.getBoundingClientRect();
        // Ready before the tap: iOS only opens the share sheet right after a touch, not after a wait.
        pdf.current = loadPdf(deckId, title);
        setAt(placeBubble(x + (box?.left ?? 0), y + (box?.top ?? 0), BUBBLE_W, BUBBLE_H, window.innerWidth, window.innerHeight));
      });
    },
    [frame, deckId, title],
  );
  useEffect(() => () => stop.current?.(), []);

  const close = useCallback(() => setAt(null), []);
  useEffect(() => {
    if (!at) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [at, close]);

  const download = async () => {
    close();
    const file = await pdf.current;
    if (file) save(file);
    else frame.current?.contentWindow?.print();
  };

  // In a portal: a transformed ancestor (the sheet's animation) would otherwise shift a fixed layer.
  const bubble = at && createPortal(
    <div className="dl-layer">
      <button className="dl-backdrop" aria-label="Fermer" tabIndex={-1} onClick={close} onContextMenu={(e) => { e.preventDefault(); close(); }} />
      <button className="dl-bubble" style={{ left: at.left, top: at.top, width: BUBBLE_W }} onClick={download} autoFocus>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 4v11M7.5 10.5 12 15l4.5-4.5M5 19h14" />
        </svg>
        Télécharger
      </button>
    </div>,
    document.body,
  );
  return { attach, bubble };
}
