import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { CheckCircle2, HelpCircle, RotateCcw, XCircle } from 'lucide-react';
import { RichInline } from '../components/RichExamContent';
import { ECHARTS_LABS_PART1, getEngColors, type EChartsLabConfig } from './echartsLabsPart1';
import { ECHARTS_LABS_PART2 } from './echartsLabsPart2';

const LazyEChartsPlot = lazy(() =>
  import('./EChartsPlot').then((m) => ({ default: m.EChartsPlot })),
);

const REGISTRY: Record<string, EChartsLabConfig> = {
  ...ECHARTS_LABS_PART1,
  ...ECHARTS_LABS_PART2,
};

function defaultParams(cfg: EChartsLabConfig): Record<string, number> {
  const out: Record<string, number> = {};
  for (const s of cfg.sliders) out[s.key] = s.defaultValue;
  return out;
}

export function AeAnalogLabShell({
  plateId,
  height = 290,
}: {
  plateId: string;
  height?: number;
}) {
  const cfg = REGISTRY[plateId] ?? REGISTRY.pn_ui;
  const [params, setParams] = useState<Record<string, number>>(() => defaultParams(cfg));
  const [themeTick, setThemeTick] = useState(0);
  const [quizOpen, setQuizOpen] = useState(false);
  const [pickedChoice, setPickedChoice] = useState<number | null>(null);

  useEffect(() => {
    setParams(defaultParams(cfg));
    setQuizOpen(false);
    setPickedChoice(null);
  }, [plateId, cfg]);

  useEffect(() => {
    const obs = new MutationObserver(() => setThemeTick((t) => t + 1));
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    return () => obs.disconnect();
  }, []);

  const option = useMemo(() => {
    void themeTick;
    return cfg.buildOption(params, getEngColors());
  }, [cfg, params, themeTick]);

  const metrics = useMemo(() => cfg.metrics(params), [cfg, params]);
  const liveLatex = useMemo(() => cfg.liveLatex(params), [cfg, params]);
  const statusText = useMemo(() => cfg.statusLine(params), [cfg, params]);

  const isPresetActive = (values: Record<string, number>) =>
    Object.entries(values).every(([k, v]) => Math.abs((params[k] ?? 0) - v) < 1e-4);

  return (
    <div className="ae-elab">
      <div className="ae-elab__bar">
        <div className="ae-elab__bar-left">
          <span className="ae-elab__badge">{cfg.badge}</span>
          <strong className="ae-elab__title">{cfg.title}</strong>
        </div>
        <div className="ae-elab__bar-actions">
          {cfg.prediction && (
            <button
              type="button"
              className="ae-elab__btn"
              onClick={() => setQuizOpen((v) => !v)}
            >
              <HelpCircle size={12} aria-hidden="true" />
              <span>{quizOpen ? '收起自测' : '预测自测'}</span>
            </button>
          )}
          <button
            type="button"
            className="ae-elab__btn"
            onClick={() => setParams(defaultParams(cfg))}
          >
            <RotateCcw size={12} aria-hidden="true" />
            <span>重置</span>
          </button>
        </div>
      </div>

      {quizOpen && cfg.prediction && (
        <div className="ae-elab__quiz">
          <p className="ae-elab__quiz-q">{cfg.prediction.prompt}</p>
          <div className="ae-elab__quiz-opts">
            {cfg.prediction.choices.map((ch, idx) => {
              const chosen = pickedChoice === idx;
              const isAns = idx === cfg.prediction!.correctIndex;
              let cls = 'ae-elab__quiz-opt';
              if (pickedChoice !== null) {
                if (isAns) cls += ' ae-elab__quiz-opt--ok';
                else if (chosen) cls += ' ae-elab__quiz-opt--bad';
              }
              return (
                <button key={idx} type="button" className={cls} onClick={() => setPickedChoice(idx)}>
                  {ch}
                </button>
              );
            })}
          </div>
          {pickedChoice !== null && (
            <p className="ae-elab__quiz-fb">
              {pickedChoice === cfg.prediction.correctIndex ? (
                <CheckCircle2 size={13} style={{ display: 'inline', verticalAlign: '-2px', marginRight: 4 }} />
              ) : (
                <XCircle size={13} style={{ display: 'inline', verticalAlign: '-2px', marginRight: 4 }} />
              )}
              {cfg.prediction.feedback}
            </p>
          )}
        </div>
      )}

      {cfg.presets && cfg.presets.length > 0 && (
        <div className="ae-elab__presets">
          {cfg.presets.map((pr, idx) => (
            <button
              key={idx}
              type="button"
              className={
                isPresetActive(pr.values)
                  ? 'ae-elab__preset ae-elab__preset--active'
                  : 'ae-elab__preset'
              }
              onClick={() => setParams((prev) => ({ ...prev, ...pr.values }))}
            >
              {pr.label}
            </button>
          ))}
        </div>
      )}

      <div className="ae-elab__screen">
        <Suspense
          fallback={
            <div className="ae-elab__loading" style={{ height: `${height}px` }}>
              正在加载高精度交互绘图引擎...
            </div>
          }
        >
          <LazyEChartsPlot option={option} height={height} ariaLabel={cfg.title} />
        </Suspense>
      </div>

      <div className="ae-elab__status" aria-live="polite">
        {statusText}
      </div>

      <div className="ae-elab__eq">
        <span className="ae-elab__eq-tag">实时代入</span>
        <div className="ae-elab__eq-math">
          <RichInline text={`$${liveLatex}$`} />
        </div>
      </div>

      <div className="ae-elab__meters">
        {metrics.map((m, idx) => (
          <div key={idx} className={`ae-elab__meter ae-elab__meter--${m.tone ?? 'normal'}`}>
            <span className="ae-elab__meter-k">{m.label}</span>
            <strong className="ae-elab__meter-v">{m.value}</strong>
          </div>
        ))}
      </div>

      {cfg.sliders.length > 0 && (
        <div className="ae-elab__sliders">
          {cfg.sliders.map((s) => {
            const val = params[s.key] ?? s.defaultValue;
            return (
              <label key={s.key} className="ae-elab__slider">
                <span className="ae-elab__slider-head">
                  <span>{s.label}</span>
                  <strong>
                    {Number(val.toFixed(2))} {s.unit}
                  </strong>
                </span>
                <input
                  type="range"
                  min={s.min}
                  max={s.max}
                  step={s.step}
                  value={val}
                  onChange={(e) => setParams((prev) => ({ ...prev, [s.key]: Number(e.target.value) }))}
                />
              </label>
            );
          })}
        </div>
      )}
    </div>
  );
}
