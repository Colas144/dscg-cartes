import { useCallback, useMemo } from 'react';
import { useParams } from 'react-router-dom';
import { DocReader } from '../components/DocReader.tsx';
import { loadCours } from '../cours/cours.ts';
import { useAppData } from '../data/AppData.tsx';
import { NotFound } from './NotFound.tsx';

/** The teacher's course, restyled, read full screen. Private: it comes from the signed-in account. */
export function CoursScreen() {
  const { deckId = '' } = useParams();
  const { catalog } = useAppData();
  const deck = useMemo(() => catalog.tree.flatMap((ue) => ue.chapters).find((ch) => ch.deck.id === deckId)?.deck, [catalog, deckId]);
  const load = useCallback(() => loadCours(deckId), [deckId]);

  if (!deck) return <NotFound />;
  return (
    <DocReader
      deckId={deckId}
      deck={deck}
      kind="Cours"
      scrollKey={`dscg-cours-scroll:${deckId}`}
      load={load}
      failedText="Le cours n’a pas pu s’ouvrir. Vérifie que tu es connecté (Réglages), puis réessaie avec du réseau."
    />
  );
}
