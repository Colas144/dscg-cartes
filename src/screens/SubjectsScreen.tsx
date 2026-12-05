import { useState } from 'react';
import { Link } from 'react-router-dom';
import { chapterLabel } from '../cards/catalog.ts';
import { ThemeDots } from '../components/ThemeDots.tsx';
import { useAppData } from '../data/AppData.tsx';
import { hasFiche } from '../fiches/fiches.ts';
import { subjects, toggleOpen } from '../fiches/library.ts';

// Which subjects are unfolded, kept for the visit so that coming back from a chapter finds them as left.
const OPEN_KEY = 'dscg-matieres-open';
function readOpen(): string[] {
  try {
    const value: unknown = JSON.parse(sessionStorage.getItem(OPEN_KEY) ?? '[]');
    return Array.isArray(value) ? value.filter((v): v is string => typeof v === 'string') : [];
  } catch {
    return [];
  }
}
function saveOpen(open: string[]): void {
  try {
    sessionStorage.setItem(OPEN_KEY, JSON.stringify(open));
  } catch {
    // Storage blocked: the subjects just start folded next time.
  }
}

const plural = (n: number) => `${n} chapitre${n > 1 ? 's' : ''}`;

export function SubjectsScreen() {
  const { catalog } = useAppData();
  const list = subjects(catalog.tree, hasFiche);
  const [open, setOpen] = useState(readOpen);

  const toggle = (ue: string) => {
    const next = toggleOpen(open, ue);
    setOpen(next);
    saveOpen(next);
  };

  return (
    <main className="screen">
      <h1 className="screen-title">Matières</h1>
      {list.length === 0 && <p className="muted">Les matières apparaîtront ici avec leurs chapitres.</p>}
      {list.map((s) => {
        const isOpen = open.includes(s.ue);
        const panelId = `matiere-${s.ue}`;
        return (
          <section key={s.ue} className="panel subject">
            <button className="subject-head" aria-expanded={isOpen} aria-controls={panelId} onClick={() => toggle(s.ue)}>
              <span className="row-main">
                <span className="label">{s.ue} · {plural(s.chapters.length)}</span>
                <span className="subject-title">{s.ueTitre}</span>
              </span>
              <span className="chevron subject-chevron" aria-hidden="true">›</span>
            </button>
            {isOpen && (
              <ul id={panelId} className="rows">
                {s.chapters.map((ch) => (
                  <li key={ch.deckId}>
                    <Link className="row" to={`/matieres/${ch.deckId}`}>
                      <span className="row-main">
                        <span className="label">{chapterLabel(ch.chapitre)}</span>
                        <span className="row-title subject-chapter">{ch.titre}</span>
                        <ThemeDots couleurs={ch.couleurs} />
                      </span>
                      <span className="chevron" aria-hidden="true">›</span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>
        );
      })}
    </main>
  );
}
