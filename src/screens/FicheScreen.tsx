import { useCallback, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { DocReader } from '../components/DocReader.tsx';
import { useAppData } from '../data/AppData.tsx';
import { loadFichePdf, saveFichePdf } from '../fiches/download.ts';
import { exosUrl, ficheUrl, flashUrl } from '../fiches/fiches.ts';
import { NotFound } from './NotFound.tsx';

/** What the reader shows: the course fiche, its one-page flash version, or the teacher's exercises. */
export type FicheMode = 'fiche' | 'flash' | 'exos';
const URLS: Record<FicheMode, (deckId: string) => string | undefined> = { fiche: ficheUrl, flash: flashUrl, exos: exosUrl };
const KIND: Record<FicheMode, string> = { fiche: 'Fiche', flash: 'Fiche flash', exos: 'Exercices' };

/** A fiche (or its flash version, or the exercises) read for itself, full screen, with its table of contents. */
export function FicheScreen({ mode = 'fiche' }: { mode?: FicheMode }) {
  const { deckId = '' } = useParams();
  const { catalog } = useAppData();
  const url = URLS[mode](deckId);
  // File stem of the document: fiches/<stem>.html, and its PDF fiches/<stem>.pdf when published.
  const stem = mode === 'fiche' ? deckId : `${deckId}-${mode}`;
  const deck = useMemo(() => catalog.tree.flatMap((ue) => ue.chapters).find((ch) => ch.deck.id === deckId)?.deck, [catalog, deckId]);
  // The PDF is fetched as soon as the contents open, so the tap can hand it over at once.
  const [pdf, setPdf] = useState<File | null>(null);

  // Read through the service worker cache, so it works offline.
  const load = useCallback(
    () => (url ? fetch(url).then((r) => (r.ok ? r.text() : Promise.reject(new Error(String(r.status))))) : Promise.resolve(null)),
    [url],
  );

  const onTocOpen = useCallback(() => {
    if (pdf) return;
    void loadFichePdf(stem, `${KIND[mode]} ${deck ? `${deck.ue} ${deck.titre}` : deckId}`).then(setPdf);
  }, [pdf, stem, mode, deck, deckId]);

  if (!url) return <NotFound />;
  return (
    <DocReader
      deckId={deckId}
      deck={deck}
      kind={KIND[mode]}
      scrollKey={`dscg-fiche-scroll:${stem}`}
      load={load}
      failedText={`${mode === 'exos' ? 'Les exercices n’ont' : 'La fiche n’a'} pas pu s’ouvrir. Réessaie une fois connecté.`}
      onTocOpen={onTocOpen}
      onDownload={(frame) => (pdf ? saveFichePdf(pdf) : frame?.contentWindow?.print())}
    />
  );
}
