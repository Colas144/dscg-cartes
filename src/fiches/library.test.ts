import { describe, expect, it } from 'vitest';
import type { UeNode } from '../cards/catalog.ts';
import type { Deck, Theme, ThemeColor } from '../cards/types.ts';
import { ficheSections, findChapter, subjects, toggleOpen } from './library.ts';

const deck = (id: string, ue: string, chapitre: number, titre: string) =>
  ({ id, ue, ueTitre: `Titre ${ue}`, chapitre, titre, themes: [] }) as unknown as Deck;
const ue = (name: string, decks: Deck[], couleurs: ThemeColor[] = []): UeNode => ({
  ue: name,
  ueTitre: `Titre ${name}`,
  cardCount: 0,
  chapters: decks.map((d) => ({
    deck: d,
    themes: couleurs.map((couleur) => ({ deck: d, theme: { couleur } as Theme, cards: [] })),
    cardCount: 0,
  })),
});

describe('subjects', () => {
  const tree = [
    ue('UE1', [deck('ue1-ch01', 'UE1', 1, 'Contrats'), deck('ue1-ch02', 'UE1', 2, 'Contrats spéciaux')], ['bleu', 'rouge']),
    ue('UE4', [deck('ue4-ch02', 'UE4', 2, 'Intro conso')]),
    ue('UE9', []),
  ];
  const has = (id: string) => id !== 'ue1-ch02';

  it('lists every chapter by UE, in catalog order, with its theme colors and whether it has a fiche', () => {
    expect(subjects(tree, has)).toEqual([
      {
        ue: 'UE1',
        ueTitre: 'Titre UE1',
        chapters: [
          { deckId: 'ue1-ch01', ue: 'UE1', chapitre: 1, titre: 'Contrats', couleurs: ['bleu', 'rouge'], hasFiche: true },
          { deckId: 'ue1-ch02', ue: 'UE1', chapitre: 2, titre: 'Contrats spéciaux', couleurs: ['bleu', 'rouge'], hasFiche: false },
        ],
      },
      {
        ue: 'UE4',
        ueTitre: 'Titre UE4',
        chapters: [{ deckId: 'ue4-ch02', ue: 'UE4', chapitre: 2, titre: 'Intro conso', couleurs: [], hasFiche: true }],
      },
    ]);
  });

  it('keeps a chapter without a fiche, but leaves out a UE without any chapter', () => {
    expect(subjects(tree, () => false).map((s) => s.ue)).toEqual(['UE1', 'UE4']);
  });

  it('finds a chapter by its deck id', () => {
    const list = subjects(tree, has);
    expect(findChapter(list, 'ue4-ch02')?.titre).toBe('Intro conso');
    expect(findChapter(list, 'ue4-ch99')).toBeUndefined();
  });
});

describe('toggleOpen', () => {
  it('opens a closed UE and closes an open one, leaving the others', () => {
    expect(toggleOpen([], 'UE1')).toEqual(['UE1']);
    expect(toggleOpen(['UE1', 'UE4'], 'UE1')).toEqual(['UE4']);
  });
});

describe('ficheSections', () => {
  const html = `
<section class="stage t4" id="groupe">
  <h2><span class="n">1</span>La notion de groupe</h2>
  <p>…</p>
</section>
<section class="stage t2" id="obligation">
  <h2><span class="n">2</span>L'obligation &amp; les <b>seuils</b></h2>
</section>
<section class="stage" id="reciter"><h2><span class="n">3</span>À réciter</h2></section>`;

  it('reads id, number, plain title and color of each section, in order', () => {
    expect(ficheSections(html)).toEqual([
      { id: 'groupe', n: '1', title: 'La notion de groupe', couleur: 'vert' },
      { id: 'obligation', n: '2', title: "L'obligation & les seuils", couleur: 'bleu' },
      { id: 'reciter', n: '3', title: 'À réciter', couleur: 'ardoise' },
    ]);
  });

  it('returns nothing for a page without sections', () => {
    expect(ficheSections('<p>Rien</p>')).toEqual([]);
  });
});
