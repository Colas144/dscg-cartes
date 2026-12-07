import { useCallback, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { DocReader } from '../components/DocReader.tsx';
import { useAppData } from '../data/AppData.tsx';
import { loadFichePdf, saveFichePdf } from '../fiches/download.ts';
import { ficheUrl } from '../fiches/fiches.ts';
import { NotFound } from './NotFound.tsx';

/** A fiche read for itself, full screen, with its table of contents. */
export function FicheScreen() {
  const { deckId = '' } = useParams();
  const { catalog } = useAppData();
  const url = ficheUrl(deckId);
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
    void loadFichePdf(deckId, `Fiche ${deck ? `${deck.ue} ${deck.titre}` : deckId}`).then(setPdf);
  }, [pdf, deckId, deck]);

  if (!url) return <NotFound />;
  return (
    <DocReader
      deckId={deckId}
      deck={deck}
      kind="Fiche"
      scrollKey={`dscg-fiche-scroll:${deckId}`}
      load={load}
      failedText="La fiche n’a pas pu s’ouvrir. Réessaie une fois connecté."
      onTocOpen={onTocOpen}
      onDownload={(frame) => (pdf ? saveFichePdf(pdf) : frame?.contentWindow?.print())}
    />
  );
}
