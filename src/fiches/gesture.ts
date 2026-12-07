// The "download" gesture on a document shown in an iframe: a long press on the background (iPhone),
// or a right click (computer). Pressing on text keeps iOS text selection; a right click with text
// selected keeps the usual menu, to copy.

export const LONG_PRESS_MS = 600;
const MOVE_TOLERANCE = 10;

/** True when (x, y) is on a character of the document, not on its background. */
function isOverText(doc: Document, x: number, y: number): boolean {
  const range = doc.caretRangeFromPoint?.(x, y);
  const node = range?.startContainer;
  if (!range || !node || node.nodeType !== Node.TEXT_NODE) return false;
  const text = node.textContent ?? '';
  // The caret falls between two characters: check the ones on both sides.
  for (const offset of [range.startOffset - 1, range.startOffset]) {
    if (offset < 0 || !text[offset]?.trim()) continue;
    const r = doc.createRange();
    r.setStart(node, offset);
    r.setEnd(node, offset + 1);
    const box = r.getBoundingClientRect();
    if (x >= box.left - 2 && x <= box.right + 2 && y >= box.top - 2 && y <= box.bottom + 2) return true;
  }
  return false;
}

/** Calls `onOpen` with the point, in the iframe's own coordinates. Returns a function that stops watching. */
export function watchDownloadGesture(doc: Document, onOpen: (x: number, y: number) => void): () => void {
  let timer = 0;
  let start: { x: number; y: number } | null = null;
  let lastTouch = 0;
  const cancel = () => {
    window.clearTimeout(timer);
    start = null;
  };

  const onTouchStart = (e: TouchEvent) => {
    lastTouch = Date.now();
    cancel();
    const t = e.touches[0];
    if (e.touches.length !== 1 || !t) return;
    if (isOverText(doc, t.clientX, t.clientY)) return;
    start = { x: t.clientX, y: t.clientY };
    timer = window.setTimeout(() => {
      if (start) onOpen(start.x, start.y);
      start = null;
    }, LONG_PRESS_MS);
  };
  const onTouchMove = (e: TouchEvent) => {
    const t = e.touches[0];
    if (start && t && Math.hypot(t.clientX - start.x, t.clientY - start.y) > MOVE_TOLERANCE) cancel();
  };
  const onContextMenu = (e: MouseEvent) => {
    if (Date.now() - lastTouch < 1000) return; // a touch device: the long press already handles it
    if (doc.getSelection()?.toString().trim()) return;
    e.preventDefault();
    onOpen(e.clientX, e.clientY);
  };

  doc.addEventListener('touchstart', onTouchStart, { passive: true });
  doc.addEventListener('touchmove', onTouchMove, { passive: true });
  doc.addEventListener('touchend', cancel);
  doc.addEventListener('touchcancel', cancel);
  doc.addEventListener('scroll', cancel, true);
  doc.addEventListener('contextmenu', onContextMenu);
  return () => {
    cancel();
    doc.removeEventListener('touchstart', onTouchStart);
    doc.removeEventListener('touchmove', onTouchMove);
    doc.removeEventListener('touchend', cancel);
    doc.removeEventListener('touchcancel', cancel);
    doc.removeEventListener('scroll', cancel, true);
    doc.removeEventListener('contextmenu', onContextMenu);
  };
}

/**
 * Where the bubble goes: centred above the finger (so the finger does not hide it), kept inside the
 * screen with a margin. Returns its top-left corner.
 */
export function placeBubble(x: number, y: number, w: number, h: number, vw: number, vh: number, margin = 12, lift = 56): { left: number; top: number } {
  const left = Math.min(Math.max(x - w / 2, margin), vw - w - margin);
  const above = y - lift - h / 2;
  const top = above >= margin ? above : Math.min(y + lift - h / 2, vh - h - margin);
  return { left: Math.round(left), top: Math.round(top) };
}
