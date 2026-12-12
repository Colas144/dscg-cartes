// Revision fiches bundled with the app, one per deck: fiches/<deckId>.html. Emitted as assets and
// precached by the service worker, so they open offline like the cards.
const urls = import.meta.glob('/fiches/*.html', { query: '?url', import: 'default', eager: true }) as Record<string, string>;

const byDeck = new Map(Object.entries(urls).map(([path, url]) => [path.slice('/fiches/'.length, -'.html'.length), url]));

export function ficheUrl(deckId: string): string | undefined {
  return byDeck.get(deckId);
}

export function hasFiche(deckId: string): boolean {
  return byDeck.has(deckId);
}

// The fiche as an A4 PDF, when one was published next to it: fiches/<deckId>.pdf. Not precached (it
// would weigh the app down): the service worker keeps it after the first download.
const pdfUrls = import.meta.glob('/fiches/*.pdf', { query: '?url', import: 'default', eager: true }) as Record<string, string>;

const pdfByDeck = new Map(Object.entries(pdfUrls).map(([path, url]) => [path.slice('/fiches/'.length, -'.pdf'.length), url]));

export function fichePdfUrl(deckId: string): string | undefined {
  return pdfByDeck.get(deckId);
}

/** The teacher's exercises of a deck, with hidden corrigés (fiches/<deckId>-exos.html). */
export function exosUrl(deckId: string): string | undefined {
  return byDeck.get(`${deckId}-exos`);
}

/** The one-page "fiche flash" of a deck (fiches/<deckId>-flash.html): the essentials, to reread before the exam. */
export function flashUrl(deckId: string): string | undefined {
  return byDeck.get(`${deckId}-flash`);
}
