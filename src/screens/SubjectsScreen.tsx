import { useState } from 'react';
import { Link } from 'react-router-dom';
import { chapterLabel, type UeNode } from '../cards/catalog.ts';
import { ueLabel, ueStyle } from '../components/ueColor.ts';
import { useAppData } from '../data/AppData.tsx';
import { flashUrl } from '../fiches/fiches.ts';
import { ScreenTitle } from '../components/ScreenTitle.tsx';

// The subjects tab, laid out like the friend's fiches tab: per UE a colored tag and title, then the
// chapters (grouped by the deck's part: Audit, Fusions…) in a rounded list, each with its number
// badge and, when there is one, a Flash button. Touching a UE's header folds or unfolds it.

const FOLDED_KEY = 'dscg-matieres-reduites';

function readFolded(): string[] {
  try {
    const v: unknown = JSON.parse(localStorage.getItem(FOLDED_KEY) ?? '[]');
    return Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

interface Group {
  partie?: string;
  chapters: UeNode['chapters'];
}

/** The chapters of a UE grouped by part, groups in the order of their first chapter. */
function groups(ue: UeNode): Group[] {
  const map = new Map<string | undefined, Group>();
  for (const ch of ue.chapters) {
    const key = ch.deck.partie?.trim() || undefined;
    if (!map.has(key)) map.set(key, key ? { partie: key, chapters: [] } : { chapters: [] });
    map.get(key)!.chapters.push(ch);
  }
  return [...map.values()];
}

export function SubjectsScreen() {
  const { catalog } = useAppData();
  const [folded, setFolded] = useState<string[]>(readFolded);
  const toggle = (ue: string) => {
    const next = folded.includes(ue) ? folded.filter((u) => u !== ue) : [...folded, ue];
    setFolded(next);
    try {
      localStorage.setItem(FOLDED_KEY, JSON.stringify(next));
    } catch {
      // Storage blocked: the UE just opens unfolded next time.
    }
  };
  const tree = catalog.tree.filter((ue) => ue.chapters.length > 0);

  return (
    <main className="screen">
      <ScreenTitle>Matières</ScreenTitle>
      {tree.length === 0 && <p className="muted">Les matières apparaîtront ici avec leurs chapitres.</p>}
      {tree.map((ue) => {
        const open = !folded.includes(ue.ue);
        const panelId = `matiere-${ue.ue}`;
        return (
          <section key={ue.ue} className="ue" style={ueStyle(catalog.tree, ue.ue)}>
            <button type="button" className="ue-head plain ue-fold" aria-expanded={open} aria-controls={panelId} onClick={() => toggle(ue.ue)}>
              <span className="ue-fold-top">
                <span className="ue-tag">{ueLabel(ue.ue)}</span>
                <span className="chevron ue-fold-chevron" aria-hidden="true">›</span>
              </span>
              <h2>{ue.ueTitre}</h2>
            </button>
            {open && (
              <div id={panelId}>
                {groups(ue).map((group) => (
                  <div key={group.partie ?? ''} className="fiche-group">
                    {group.partie && <h3 className="label fiche-group-title">{group.partie}</h3>}
                    <ul className="panel rows fiche-list">
                      {group.chapters.map(({ deck }) => (
                        <li key={deck.id} className="row-split">
                          <Link className="row" to={`/matieres/${deck.id}`}>
                            <span className="fiche-badge" aria-hidden="true">{deck.chapitre < 0 ? '★' : deck.chapitre}</span>
                            <span className="row-main">
                              <span className="label">{chapterLabel(deck.chapitre)}</span>
                              <span className="row-title">{deck.titre}</span>
                            </span>
                            <span className="chevron" aria-hidden="true">›</span>
                          </Link>
                          {flashUrl(deck.id) && (
                            <Link className="flash-btn" to={`/matieres/${deck.id}/flash`} aria-label={`Fiche flash : ${deck.titre}`}>
                              <span aria-hidden="true">⚡</span>Flash
                            </Link>
                          )}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            )}
          </section>
        );
      })}
    </main>
  );
}
