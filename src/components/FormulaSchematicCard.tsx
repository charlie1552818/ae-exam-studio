import { useEffect, useState } from 'react';
import { Maximize2, X } from 'lucide-react';
import { FORMULA_VISUAL_MAP, type FormulaPlateId } from '../data/formulaVisualMap';
import { renderPlatePartA } from './formulaDiagrams/FormulaDiagramsPartA';
import { renderPlatePartB } from './formulaDiagrams/FormulaDiagramsPartB';
import { renderPlatePartC } from './formulaDiagrams/FormulaDiagramsPartC';
import { RichInline } from './RichExamContent';

export function FormulaPlateSvg({ plateId }: { plateId: FormulaPlateId }) {
  return (
    renderPlatePartA(plateId) ??
    renderPlatePartB(plateId) ??
    renderPlatePartC(plateId)
  );
}

interface FormulaSchematicCardProps {
  formulaId: string;
  compact?: boolean;
}

/**
 * Always-visible annotated circuit schematic + physical-quantity symbol legend
 * directly attached to every formula card so learners immediately see which
 * node, resistor, voltage, or current each letter in the equation denotes.
 */
export function FormulaSchematicCard({
  formulaId,
  compact = false,
}: FormulaSchematicCardProps) {
  const [zoomed, setZoomed] = useState(false);
  const entry = FORMULA_VISUAL_MAP[formulaId];

  useEffect(() => {
    if (!zoomed) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setZoomed(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [zoomed]);

  if (!entry) return null;

  return (
    <>
      <div
        className={compact ? 'fschem fschem--compact' : 'fschem'}
        aria-label={`公式物理量标注电路图：${entry.diagramTitle}`}
      >
        <div className="fschem__head">
          <span className="fschem__badge">物理量标注电路图</span>
          <span className="fschem__title">{entry.diagramTitle}</span>
          <button
            type="button"
            className="fschem__zoom-btn no-print"
            onClick={() => setZoomed(true)}
            aria-label={`放大查看 ${entry.diagramTitle}`}
            title="点击放大查看标注电路图"
          >
            <Maximize2 size={12} aria-hidden="true" />
            <span>放大</span>
          </button>
        </div>

        <div
          className="fschem__stage"
          role="button"
          tabIndex={0}
          aria-label={`放大查看 ${entry.diagramTitle}`}
          onClick={() => setZoomed(true)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              setZoomed(true);
            }
          }}
        >
          <FormulaPlateSvg plateId={entry.plateId} />
        </div>

        <div className="fschem__legend" role="list" aria-label="公式各物理量符号说明">
          {entry.quantities.map((q, idx) => (
            <div key={idx} className="fschem__legend-item" role="listitem">
              <span className="fschem__sym">
                <RichInline text={q.symbol} />
              </span>
              <span className="fschem__desc">
                <RichInline text={q.meaning} />
              </span>
            </div>
          ))}
        </div>
      </div>

      {zoomed && (
        <div
          className="fschem-modal"
          role="dialog"
          aria-modal="true"
          aria-label={entry.diagramTitle}
          onClick={() => setZoomed(false)}
        >
          <div className="fschem-modal__card" onClick={(e) => e.stopPropagation()}>
            <div className="fschem-modal__head">
              <div className="fschem-modal__titles">
                <span className="fschem__badge">物理量标注电路图</span>
                <strong>{entry.diagramTitle}</strong>
              </div>
              <button
                type="button"
                className="fschem-modal__close"
                onClick={() => setZoomed(false)}
                aria-label="关闭放大图"
              >
                <X size={16} aria-hidden="true" />
              </button>
            </div>
            <div className="fschem-modal__body">
              <FormulaPlateSvg plateId={entry.plateId} />
            </div>
            <div className="fschem__legend fschem__legend--modal">
              {entry.quantities.map((q, idx) => (
                <div key={idx} className="fschem__legend-item">
                  <span className="fschem__sym">
                    <RichInline text={q.symbol} />
                  </span>
                  <span className="fschem__desc">
                    <RichInline text={q.meaning} />
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
