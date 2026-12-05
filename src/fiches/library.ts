// The subjects tab: every chapter by UE, with what it offers (fiche for now), and the outline of one fiche.
// Pure: no DOM, no storage, so it is covered by tests.
import type { UeNode } from '../cards/catalog.ts';
import type { ThemeColor } from '../cards/types.ts';

export interface ChapterEntry {
  deckId: string;
  ue: string;
  chapitre: number;
  titre: string;
  /** Colors of the chapter's themes, in theme order: the same colors as in its fiche. */
  couleurs: ThemeColor[];
  hasFiche: boolean;
}

export interface Subject {
  ue: string;
  ueTitre: string;
  chapters: ChapterEntry[];
}

/** The subjects tab: every UE with all its chapters, in catalog order, each telling whether it has a fiche. */
export function subjects(tree: readonly UeNode[], hasFiche: (deckId: string) => boolean): Subject[] {
  return tree
    .map((ue) => ({
      ue: ue.ue,
      ueTitre: ue.ueTitre,
      chapters: ue.chapters.map((ch) => ({
        deckId: ch.deck.id,
        ue: ch.deck.ue,
        chapitre: ch.deck.chapitre,
        titre: ch.deck.titre,
        couleurs: ch.themes.map((t) => t.theme.couleur),
        hasFiche: hasFiche(ch.deck.id),
      })),
    }))
    .filter((s) => s.chapters.length > 0);
}

/** One chapter of the subjects tab, or undefined if no deck has this id. */
export function findChapter(list: readonly Subject[], deckId: string): ChapterEntry | undefined {
  for (const s of list) {
    const found = s.chapters.find((ch) => ch.deckId === deckId);
    if (found) return found;
  }
  return undefined;
}

/** Adds the UE to the open ones, or removes it if it was open. */
export function toggleOpen(open: readonly string[], ue: string): string[] {
  return open.includes(ue) ? open.filter((u) => u !== ue) : [...open, ue];
}

export interface FicheSection {
  /** Element id of the section in the fiche, to scroll to. */
  id: string;
  /** Its number as printed in the fiche ("1", "2"…). */
  n: string;
  title: string;
  /** Same color as the section in the fiche. */
  couleur: ThemeColor;
}

// The fiche template colors its sections with t0…t5, in this order.
const STAGE_COLORS: readonly ThemeColor[] = ['ardoise', 'sarcelle', 'bleu', 'violet', 'vert', 'rouge'];

const ENTITIES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'", apos: "'", nbsp: ' ' };
const text = (html: string) =>
  html
    .replace(/<[^>]*>/g, '')
    .replace(/&(amp|lt|gt|quot|#39|apos|nbsp);/g, (_, e: string) => ENTITIES[e] ?? '')
    .replace(/\s+/g, ' ')
    .trim();

/** The sections of a fiche (`<section class="stage tN" id="…"><h2><span class="n">N</span>Title</h2>`), in order. */
export function ficheSections(html: string): FicheSection[] {
  const sections: FicheSection[] = [];
  const re = /<section\s+class="stage(?:\s+t(\d))?[^"]*"\s+id="([^"]+)"[^>]*>\s*<h2[^>]*>([\s\S]*?)<\/h2>/g;
  for (const m of html.matchAll(re)) {
    const [, t, id = '', h2 = ''] = m;
    const n = /<span class="n">([\s\S]*?)<\/span>/.exec(h2)?.[1] ?? '';
    sections.push({
      id,
      n: text(n),
      title: text(h2.replace(/<span class="n">[\s\S]*?<\/span>/, '')),
      couleur: STAGE_COLORS[Number(t ?? 0)] ?? 'ardoise',
    });
  }
  return sections;
}
