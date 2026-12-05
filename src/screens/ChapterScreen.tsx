import type { ReactNode } from 'react';
import { Link, useParams } from 'react-router-dom';
import { chapterLabel } from '../cards/catalog.ts';
import { ThemeDots } from '../components/ThemeDots.tsx';
import { useAppData } from '../data/AppData.tsx';
import { hasFiche } from '../fiches/fiches.ts';
import { findChapter, subjects } from '../fiches/library.ts';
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

/** One chapter: its course, its exercises and its fiche. */
export function ChapterScreen() {
  const { deckId = '' } = useParams();
  const { catalog } = useAppData();
  const chapter = findChapter(subjects(catalog.tree, hasFiche), deckId);
  if (!chapter) return <NotFound />;

  return (
    <main className="screen">
      <Link className="back" to="/matieres">‹ Matières</Link>
      <div className="label">{chapter.ue} · {chapterLabel(chapter.chapitre)}</div>
      <h1 className="screen-title chapter-title">{chapter.titre}</h1>
      <ThemeDots couleurs={chapter.couleurs} />
      <div className="folders">
        <Folder title="Cours" hint="Bientôt disponible" />
        <Folder title="Exercices" hint="Bientôt disponible" />
        {chapter.hasFiche ? (
          <Folder title="Fiche" hint="La fiche de révision du chapitre" to={`/matieres/${chapter.deckId}/fiche`} />
        ) : (
          <Folder title="Fiche" hint="Pas encore de fiche pour ce chapitre" />
        )}
      </div>
    </main>
  );
}
