import { useEffect, useState, type ReactNode } from 'react';
import { Link, useParams } from 'react-router-dom';
import { chapterLabel } from '../cards/catalog.ts';
import { cachedCoursList, refreshCoursList } from '../cours/cours.ts';
import { useAppData } from '../data/AppData.tsx';
import { exosUrl, flashUrl, hasFiche } from '../fiches/fiches.ts';
import { findChapter, subjects } from '../fiches/library.ts';
import { useSync } from '../sync/SyncProvider.tsx';
import { NotFound } from './NotFound.tsx';

const FOLDER = 'M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z';

function Folder({ title, hint, to }: { title: string; hint: ReactNode; to?: string }) {
  const body = (
    <>
      <svg className="folder-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden="true">
        <path d={FOLDER} />
      </svg>
      <span className="row-main">
        <span className="folder-title">{title}</span>
        <span className="muted small">{hint}</span>
      </span>
      {to && <span className="chevron" aria-hidden="true">›</span>}
    </>
  );
  return to ? (
    <Link className="panel folder" to={to}>{body}</Link>
  ) : (
    <div className="panel folder disabled" aria-disabled="true">{body}</div>
  );
}

/** Whether the chapter has a course: the list kept on the device first, then the server's answer. */
function useHasCours(deckId: string, signedIn: boolean): boolean | null {
  const [has, setHas] = useState<boolean | null>(null);
  useEffect(() => {
    let alive = true;
    void cachedCoursList().then((ids) => alive && ids && setHas(ids.includes(deckId)));
    if (signedIn) void refreshCoursList().then((ids) => alive && ids && setHas(ids.includes(deckId)));
    return () => {
      alive = false;
    };
  }, [deckId, signedIn]);
  return has;
}

/** One chapter: its course, its exercises and its fiche. */
export function ChapterScreen() {
  const { deckId = '' } = useParams();
  const { catalog } = useAppData();
  const { email } = useSync();
  const hasCours = useHasCours(deckId, email !== null);
  const chapter = findChapter(subjects(catalog.tree, hasFiche), deckId);
  if (!chapter) return <NotFound />;

  return (
    <main className="screen">
      <Link className="back" to="/matieres">‹ Matières</Link>
      <div className="label chapter-label">{chapter.ue} · {chapterLabel(chapter.chapitre)}</div>
      <h1 className="screen-title chapter-title">{chapter.titre}</h1>
      <div className="folders">
        {hasCours ? (
          <Folder title="Cours" hint="Le cours du professeur, remis en page" to={`/matieres/${chapter.deckId}/cours`} />
        ) : (
          <Folder title="Cours" hint={email ? 'Pas encore de cours pour ce chapitre' : 'Connecte-toi (Réglages) pour voir le cours'} />
        )}
        {exosUrl(chapter.deckId) ? (
          <Folder title="Exercices" hint="Les exercices du professeur, avec leurs corrigés" to={`/matieres/${chapter.deckId}/exos`} />
        ) : (
          <Folder title="Exercices" hint="Pas encore d’exercices pour ce chapitre" />
        )}
        {chapter.hasFiche ? (
          <Folder title="Fiche" hint="La fiche de révision du chapitre" to={`/matieres/${chapter.deckId}/fiche`} />
        ) : (
          <Folder title="Fiche" hint="Pas encore de fiche pour ce chapitre" />
        )}
        {flashUrl(chapter.deckId) && (
          <Folder title="Fiche flash" hint="L’essentiel en une page, à relire avant l’examen" to={`/matieres/${chapter.deckId}/flash`} />
        )}
      </div>
    </main>
  );
}
