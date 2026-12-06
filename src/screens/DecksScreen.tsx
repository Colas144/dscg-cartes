import { Link } from 'react-router-dom';
import { chapterLabel, type ChapterNode } from '../cards/catalog.ts';
import { useFold } from '../components/fold.ts';
import { MasteryCounts } from '../components/MasteryCounts.tsx';
import { PauseToggle } from '../components/PauseToggle.tsx';
import { SubjectHead } from '../components/SubjectHead.tsx';
import { themeStyle } from '../components/themeStyle.ts';
import { useAppData } from '../data/AppData.tsx';
import { QUIZ_MIN, QUIZ_SIZE, quizCards, subjectQuizCards } from '../scheduler/quiz.ts';
import { countMastery } from '../scheduler/stats.ts';
import { ScreenTitle } from '../components/ScreenTitle.tsx';

const cards = (n: number) => `${n} carte${n > 1 ? 's' : ''}`;
const chapters = (n: number) => `${n} chapitre${n > 1 ? 's' : ''}`;
const toggle = (list: string[], key: string) => (list.includes(key) ? list.filter((k) => k !== key) : [...list, key]);

/** The blue "Faire un quiz" band, for a chapter or a whole subject. */
function QuizLink({ to, title, hint }: { to: string; title: string; hint: string }) {
  return (
    <Link className="row quiz-row" to={to}>
      <span className="row-main">
        <span className="row-title">{title}</span>
        <span className="mastery">{hint}</span>
      </span>
      <span className="chevron" aria-hidden="true">›</span>
    </Link>
  );
}

/** One chapter: a header that folds onto the quiz and the chapter's themes. */
function Chapter({ ch, open, onToggle }: { ch: ChapterNode; open: boolean; onToggle: () => void }) {
  const { memory, settings, updateSettings } = useAppData();
  const deckPaused = settings.pausedDecks.includes(ch.deck.id);
  const quizCount = quizCards(ch.themes.flatMap((t) => t.cards)).length;
  const panelId = `tests-${ch.deck.id}`;

  return (
    <li className={deckPaused ? 'paused' : undefined}>
      <div className={`row-split${open ? ' open' : ''}`}>
        <button className="row fold-row" aria-expanded={open} aria-controls={panelId} onClick={onToggle}>
          <span className="row-main">
            <span className="label">{chapterLabel(ch.deck.chapitre)} · {cards(ch.cardCount)}</span>
            <span className="row-title subject-chapter">{ch.deck.titre}</span>
          </span>
          <span className="chevron fold-chevron" aria-hidden="true">›</span>
        </button>
        <PauseToggle
          paused={deckPaused}
          label={ch.deck.titre}
          onToggle={() => void updateSettings({ pausedDecks: toggle(settings.pausedDecks, ch.deck.id) })}
        />
      </div>
      {open && (
        <ul id={panelId} className="rows fold-body">
          {quizCount >= QUIZ_MIN && (
            <li>
              <QuizLink to={`/quiz/${ch.deck.id}`} title="Faire un quiz" hint={`${Math.min(quizCount, QUIZ_SIZE)} questions`} />
            </li>
          )}
          {ch.themes.map(({ theme, cards: themeCards }) => {
            const key = `${ch.deck.id}/${theme.id}`;
            const paused = deckPaused || settings.pausedThemes.includes(key);
            return (
              <li key={theme.id} className={`row-split${paused ? ' paused' : ''}`}>
                <Link className="row" to={`/paquets/${ch.deck.id}/${theme.id}`} style={themeStyle(theme.couleur)}>
                  <span className="dot" />
                  <span className="row-main">
                    <span className="row-title">{theme.titre}</span>
                    {paused ? (
                      <span className="mastery paused-tag">En pause · {cards(themeCards.length)}</span>
                    ) : (
                      <MasteryCounts counts={countMastery(themeCards.map((c) => c.id), memory)} />
                    )}
                  </span>
                  <span className="chevron" aria-hidden="true">›</span>
                </Link>
                {!deckPaused && (
                  <PauseToggle
                    paused={paused}
                    label={theme.titre}
                    onToggle={() => void updateSettings({ pausedThemes: toggle(settings.pausedThemes, key) })}
                  />
                )}
              </li>
            );
          })}
        </ul>
      )}
    </li>
  );
}

export function DecksScreen() {
  const { catalog, settings } = useAppData();
  const subjectFold = useFold('tests');
  const chapterFold = useFold('tests-chapitre');

  return (
    <main className="screen">
      <ScreenTitle>Tests</ScreenTitle>
      {catalog.tree.map((ue) => {
        const open = subjectFold.isOpen(ue.ue);
        const panelId = `tests-${ue.ue}`;
        // The subject's quiz shows while no chapter of it is unfolded.
        const chapterOpen = ue.chapters.some((ch) => chapterFold.isOpen(ch.deck.id));
        const quizCount = subjectQuizCards(ue, settings.pausedDecks).length;
        return (
          <section key={ue.ue} className="panel subject">
            <SubjectHead
              ue={ue.ue}
              ueTitre={ue.ueTitre}
              count={`${chapters(ue.chapters.length)} · ${cards(ue.cardCount)}`}
              open={open}
              controls={panelId}
              onToggle={() => subjectFold.toggle(ue.ue)}
            />
            {open && (
              <ul id={panelId} className="rows">
                {!chapterOpen && quizCount >= QUIZ_MIN && (
                  <li>
                    <QuizLink to={`/quiz/matiere/${encodeURIComponent(ue.ue)}`} title="Faire un quiz sur toute la matière" hint={`${Math.min(quizCount, QUIZ_SIZE)} questions · chapitres actifs`} />
                  </li>
                )}
                {ue.chapters.map((ch) => (
                  <Chapter key={ch.deck.id} ch={ch} open={chapterFold.isOpen(ch.deck.id)} onToggle={() => chapterFold.toggle(ch.deck.id)} />
                ))}
              </ul>
            )}
          </section>
        );
      })}
      {/* The explanation floats as a bubble until a subject is unfolded, so the list starts at the same height as the other tabs. */}
      {!catalog.tree.some((ue) => subjectFold.isOpen(ue.ue)) && (
        <aside className="hint-bubble small">Coupe l’interrupteur pour mettre un chapitre ou un thème en pause : il ne donne plus de nouvelles cartes, mais ses révisions continuent.</aside>
      )}
    </main>
  );
}
