import { Link } from 'react-router-dom';
import { chapterLabel } from '../cards/catalog.ts';
import { useFold } from '../components/fold.ts';
import { SubjectHead } from '../components/SubjectHead.tsx';
import { useAppData } from '../data/AppData.tsx';
import { hasFiche } from '../fiches/fiches.ts';
import { subjects } from '../fiches/library.ts';
import { ScreenTitle } from '../components/ScreenTitle.tsx';

const plural = (n: number) => `${n} chapitre${n > 1 ? 's' : ''}`;

export function SubjectsScreen() {
  const { catalog } = useAppData();
  const list = subjects(catalog.tree, hasFiche);
  const fold = useFold('matieres');

  return (
    <main className="screen">
      <ScreenTitle eyebrow="À relire">Matières</ScreenTitle>
      {list.length === 0 && <p className="muted">Les matières apparaîtront ici avec leurs chapitres.</p>}
      {list.map((s) => {
        const open = fold.isOpen(s.ue);
        const panelId = `matiere-${s.ue}`;
        return (
          <section key={s.ue} className="panel subject">
            <SubjectHead ue={s.ue} ueTitre={s.ueTitre} count={plural(s.chapters.length)} open={open} controls={panelId} onToggle={() => fold.toggle(s.ue)} />
            {open && (
              <ul id={panelId} className="rows">
                {s.chapters.map((ch) => (
                  <li key={ch.deckId}>
                    <Link className="row" to={`/matieres/${ch.deckId}`}>
                      <span className="row-main">
                        <span className="label">{chapterLabel(ch.chapitre)}</span>
                        <span className="row-title subject-chapter">{ch.titre}</span>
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
