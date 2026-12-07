// The teacher's courses: private, so never bundled with the public site. Each one lives in the
// Supabase Storage bucket "cours", at <user_id>/<deckId>.html, readable only by its owner. A copy is
// kept on the device (meta table) so a course opened once still opens offline.
import { db } from '../data/db.ts';
import { supabase } from '../sync/supabase.ts';

const BUCKET = 'cours';
const LIST_KEY = 'cours:list';
const htmlKey = (deckId: string) => `cours:html:${deckId}`;

async function userId(): Promise<string | null> {
  if (!supabase) return null;
  const { data } = await supabase.auth.getSession();
  return data.session?.user.id ?? null;
}

/** Deck ids with a course, as last seen on this device (null if never fetched). */
export async function cachedCoursList(): Promise<string[] | null> {
  const row = await db.meta.get(LIST_KEY);
  return row ? (JSON.parse(row.value) as string[]) : null;
}

/** Asks the server which chapters have a course, and remembers the answer. Null when it can't. */
export async function refreshCoursList(): Promise<string[] | null> {
  const uid = await userId();
  if (!supabase || !uid) return null;
  const { data, error } = await supabase.storage.from(BUCKET).list(uid, { limit: 1000 });
  if (error || !data) return null;
  const ids = data.map((f) => f.name).filter((n) => n.endsWith('.html')).map((n) => n.slice(0, -'.html'.length));
  await db.meta.put({ key: LIST_KEY, value: JSON.stringify(ids) });
  return ids;
}

/** The course's HTML: fresh from the server when possible, else the copy kept on the device. */
export async function loadCours(deckId: string): Promise<string | null> {
  const uid = await userId();
  if (supabase && uid) {
    const { data } = await supabase.storage.from(BUCKET).download(`${uid}/${deckId}.html`);
    if (data) {
      const html = await data.text();
      await db.meta.put({ key: htmlKey(deckId), value: html });
      return html;
    }
  }
  return (await db.meta.get(htmlKey(deckId)))?.value ?? null;
}

/** Forgets every course kept on the device (on sign-out: they belong to the account). */
export async function forgetCours(): Promise<void> {
  await db.meta.where('key').startsWith('cours:').delete();
}
