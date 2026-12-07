// "Télécharger en PDF" from a fiche: the A4 PDF published next to it (fiches/<deckId>.pdf), or,
// without one, the fiche printed (the print dialog can save it as PDF).

import { fichePdfUrl } from './fiches.ts';

/** Fetches the fiche's PDF (kept by the service worker once seen), or null if there is none. */
export async function loadFichePdf(deckId: string, name: string): Promise<File | null> {
  const url = fichePdfUrl(deckId);
  if (!url) return null;
  try {
    const r = await fetch(url);
    if (!r.ok) return null;
    return new File([await r.blob()], `${name}.pdf`, { type: 'application/pdf' });
  } catch {
    return null;
  }
}

/**
 * Hands the PDF over. Must run right in the tap's handler: iOS only opens the share sheet then.
 * iPhone: the share sheet (preview, "Enregistrer dans Fichiers", Livres…), since opening the PDF in
 * the installed app would replace the app with no way back. Computer: a download, which Safari
 * opens in Aperçu.
 */
export function saveFichePdf(file: File): void {
  if (window.matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [file] })) {
    navigator.share({ files: [file] }).catch(() => {});
    return;
  }
  const href = URL.createObjectURL(file);
  const a = document.createElement('a');
  a.href = href;
  a.download = file.name;
  document.body.append(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(href), 60_000);
}
