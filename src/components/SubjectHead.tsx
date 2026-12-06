/** The header of a subject (UE) that folds onto its chapters. */
export function SubjectHead({ ue, ueTitre, count, open, controls, onToggle }: {
  ue: string;
  ueTitre: string;
  count: string;
  open: boolean;
  controls: string;
  onToggle: () => void;
}) {
  return (
    <button className="subject-head" aria-expanded={open} aria-controls={controls} onClick={onToggle}>
      <span className="row-main">
        <span className="label">{ue} · <span className="label-count">{count}</span></span>
        <span className="subject-title">{ueTitre}</span>
      </span>
      <span className="chevron subject-chevron" aria-hidden="true">›</span>
    </button>
  );
}
