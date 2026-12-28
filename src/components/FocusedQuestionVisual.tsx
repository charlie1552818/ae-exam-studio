import { useState } from 'react';
import {
  analyzeQuestionVisuals,
  type VisualQuestionInput,
} from '../utils/questionVisualAnalyzer';
import { QuestionVisualStudio } from './QuestionVisualStudio';

interface FocusedQuestionVisualProps {
  question: VisualQuestionInput;
}

interface StepItem {
  head: string;
  body: string;
}

function DeductionStepsStrip({ steps }: { steps: StepItem[] }) {
  return (
    <div className="fqv__steps" aria-label="四步解题推导流程">
      {steps.slice(0, 4).map((st, idx) => (
        <div key={idx} className="fqv__step-slot">
          <div className="fqv__step-box">
            <div className="fqv__step-head">{st.head}</div>
            <div className="fqv__step-body">{st.body}</div>
          </div>
          {idx < 3 && (
            <svg width="14" height="12" viewBox="0 0 14 12" className="fqv__step-arrow" aria-hidden="true">
              <path d="M1 6H11M8 2.5L12 6L8 9.5" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          )}
        </div>
      ))}
    </div>
  );
}

/* ========================================================================== */
/* 1. 习题 2-6 · BJT 三区定量判别（上下双全宽图 + 滑块 + 四步推导）            */
/* ========================================================================== */
function Ex26BjtRegionVisual() {
  const [vbb, setVbb] = useState<number>(1.0);
  const vcc = 12;
  const rc = 1; // kOhm
  const rb = 5; // kOhm
  const beta = 50;
  const ube = 0.7;
  const uces = 0.3;
  const ics = (vcc - uces) / rc; // 11.7 mA
  const ibs = (ics / beta) * 1000; // 234 uA

  const isCutoff = vbb <= ube;
  const ibUa = isCutoff ? 0 : ((vbb - ube) / rb) * 1000;
  const isSat = !isCutoff && ibUa >= ibs;
  const icMa = isCutoff ? 0 : isSat ? ics : (beta * ibUa) / 1000;
  const uo = isCutoff ? vcc : isSat ? uces : vcc - icMa * rc;

  const regionLabel = isCutoff ? '截止区' : isSat ? '饱和区' : '放大区';
  const regionTone = isCutoff ? 'var(--color-warning)' : isSat ? 'var(--color-error)' : 'var(--color-gold-accent)';

  const mx = (u: number) => 56 + (Math.max(0, Math.min(13, u)) / 13) * 442;
  const my = (ic: number) => 130 - (Math.max(0, Math.min(13.5, ic)) / 13.5) * 102;
  const qx = mx(uo);
  const qy = my(icMa);

  const tx = (v: number) => 56 + (Math.max(0, Math.min(4, v)) / 4) * 442;
  const ty = (u: number) => 118 - (Math.max(0, Math.min(13, u)) / 13) * 92;
  const vbbSat = ube + (ibs / 1000) * rb; // 1.87 V

  return (
    <div className="fqv">
      <div className="fqv__box">
        <svg viewBox="0 0 540 156" className="fqv__svg" role="img" aria-label="BJT 输出特性曲线与直流负载线">
          <rect x="56" y="28" width="24" height="102" fill="var(--color-error-soft)" />
          <rect x="56" y="121" width="442" height="9" fill="var(--color-warning-soft)" />
          <line x1="56" y1="130" x2="512" y2="130" stroke="var(--color-text)" strokeWidth="1.2" />
          <line x1="56" y1="130" x2="56" y2="18" stroke="var(--color-text)" strokeWidth="1.2" />
          <text x="64" y="17" fontSize="11" fontWeight="600" fill="var(--color-text)">输出特性曲线与直流负载线</text>
          <text x="512" y="123" fontSize="10" textAnchor="end" fill="var(--color-text-3)">
            u<tspan dy="2.5" fontSize="7.5">CE</tspan><tspan dy="-2.5"> (V)</tspan>
          </text>
          <text x="20" y="26" fontSize="10" fill="var(--color-text-3)">
            i<tspan dy="2.5" fontSize="7.5">C</tspan>
          </text>
          <text x="16" y={my(12) + 4} fontSize="9.5" fill="var(--color-text-2)">12 mA</text>
          <text x={mx(12)} y="145" fontSize="9.5" textAnchor="middle" fill="var(--color-text-2)">12 V</text>

          {[2, 4.5, 7, 9.5, 11.7].map((icLev, idx) => {
            const y = my(icLev);
            return (
              <path
                key={idx}
                d={`M 56 130 Q 67 ${y} 88 ${y} L 490 ${y - 2}`}
                fill="none"
                stroke="var(--color-border-strong)"
                strokeWidth="0.9"
              />
            );
          })}

          <line x1={mx(0)} y1={my(12)} x2={mx(12)} y2={my(0)} stroke="var(--color-text)" strokeWidth="2" />
          <line x1={qx} y1={qy} x2={qx} y2="130" stroke={regionTone} strokeWidth="1.2" strokeDasharray="4 3" />
          <line x1="56" y1={qy} x2={qx} y2={qy} stroke={regionTone} strokeWidth="1.2" strokeDasharray="4 3" />
          <circle cx={qx} cy={qy} r="5.2" fill={regionTone} stroke="var(--color-surface)" strokeWidth="1.6" />
          <text
            x={qx > 460 ? qx - 9 : qx + 9}
            y={qy < 48 ? qy + 14 : qy - 8}
            fontSize="10.5"
            fontWeight="700"
            textAnchor={qx > 460 ? 'end' : 'start'}
            fill={regionTone}
          >
            Q
          </text>
          <text x="508" y="34" fontSize="11" fontWeight="700" textAnchor="end" fill={regionTone}>
            {regionLabel} · {uo.toFixed(1)} V / {icMa.toFixed(2)} mA
          </text>
        </svg>
      </div>

      <div className="fqv__box">
        <svg viewBox="0 0 540 144" className="fqv__svg" role="img" aria-label="输出电压随基极电源变化曲线">
          <line x1="56" y1="118" x2="512" y2="118" stroke="var(--color-text)" strokeWidth="1.2" />
          <line x1="56" y1="118" x2="56" y2="18" stroke="var(--color-text)" strokeWidth="1.2" />
          <text x="64" y="17" fontSize="11" fontWeight="600" fill="var(--color-text)">
            输出电压 u<tspan dy="2.5" fontSize="8">O</tspan><tspan dy="-2.5"> 随 V</tspan><tspan dy="2.5" fontSize="8">BB</tspan><tspan dy="-2.5"> 分段传输特性</tspan>
          </text>
          <text x="512" y="111" fontSize="10" textAnchor="end" fill="var(--color-text-3)">
            V<tspan dy="2.5" fontSize="7.5">BB</tspan><tspan dy="-2.5"> (V)</tspan>
          </text>
          <text x="20" y="26" fontSize="10" fill="var(--color-text-3)">
            u<tspan dy="2.5" fontSize="7.5">O</tspan>
          </text>

          <line x1={tx(0.7)} y1="24" x2={tx(0.7)} y2="118" stroke="var(--color-border-strong)" strokeWidth="1" strokeDasharray="3 3" />
          <line x1={tx(vbbSat)} y1="24" x2={tx(vbbSat)} y2="118" stroke="var(--color-border-strong)" strokeWidth="1" strokeDasharray="3 3" />
          <text x={tx(0.35)} y="50" fontSize="10" fontWeight="600" textAnchor="middle" fill="var(--color-warning)">截止区</text>
          <text x={tx(1.28)} y="50" fontSize="10" fontWeight="600" textAnchor="middle" fill="var(--color-gold-accent)">线性放大区</text>
          <text x={tx(2.94)} y="50" fontSize="10" fontWeight="600" textAnchor="middle" fill="var(--color-error)">饱和区</text>
          <text x={tx(0.7)} y="133" fontSize="9.5" textAnchor="middle" fill="var(--color-text-3)">0.7 V</text>
          <text x={tx(vbbSat)} y="133" fontSize="9.5" textAnchor="middle" fill="var(--color-text-3)">1.87 V</text>
          <text x={tx(3)} y="133" fontSize="9.5" textAnchor="middle" fill="var(--color-text-3)">3.0 V</text>

          <polyline
            points={`${tx(0)},${ty(12)} ${tx(0.7)},${ty(12)} ${tx(vbbSat)},${ty(0.3)} ${tx(4)},${ty(0.3)}`}
            fill="none"
            stroke="var(--color-text)"
            strokeWidth="2.1"
          />
          <circle cx={tx(vbb)} cy={ty(uo)} r="5.2" fill={regionTone} stroke="var(--color-surface)" strokeWidth="1.6" />
        </svg>
      </div>

      <div className="fqv__slider-box">
        <div className="fqv__slider-meta num">
          <div className="fqv__presets" role="group" aria-label="切换题目三档输入电压">
            {[0, 1, 3].map((v) => (
              <button
                key={v}
                type="button"
                className={Math.abs(vbb - v) < 0.06 ? 'fqv__chip fqv__chip--active' : 'fqv__chip'}
                onClick={() => setVbb(v)}
              >
                <i>V</i><sub>BB</sub> = {v} V
              </button>
            ))}
          </div>
          <span>
            <i>I</i><sub>B</sub> = <strong>{ibUa.toFixed(0)} μA</strong> · <i>u</i><sub>O</sub> = <strong>{uo.toFixed(1)} V</strong>
          </span>
        </div>
        <input
          type="range"
          min={0}
          max={4}
          step={0.05}
          value={vbb}
          onChange={(e) => setVbb(Number(e.target.value))}
          aria-label="调节基极电源电压"
        />
      </div>

      <DeductionStepsStrip
        steps={[
          { head: '已知参数', body: 'VCC=12V, Rc=1kΩ, Rb=5kΩ' },
          { head: '临界电流', body: 'IBS = (VCC-0.3)/βRc = 234μA' },
          { head: '分档判区', body: '对比 IB 与 0 和 IBS' },
          { head: '输出核对', body: '放大算减压，饱和取 0.3V' },
        ]}
      />
    </div>
  );
}

/* ========================================================================== */
/* 2. 习题 5-9 & 5-10 · 四级共射极性链 + 负反馈性能柱状图 + 四步推导           */
/* ========================================================================== */
function Ex59FeedbackWiringVisual({ is510 = false }: { is510?: boolean }) {
  const [caseIdx, setCaseIdx] = useState<1 | 2 | 3>(1);
  const [depth, setDepth] = useState<number>(10);

  const isCurrentShunt = !is510 && caseIdx === 2;
  const stages = [
    { x: 48, name: 'T₁ NPN', inPol: 'b₁(+)', outPol: 'c₁(-)', extra: 'e₁(+)' },
    { x: 168, name: 'T₂ PNP', inPol: 'b₂(-)', outPol: 'c₂(+)', extra: '' },
    { x: 288, name: 'T₃ NPN', inPol: 'b₃(+)', outPol: 'c₃(-)', extra: '' },
    { x: 408, name: 'T₄ NPN', inPol: 'b₄(-)', outPol: 'c₄(+)', extra: 'e₄(-)' },
  ];

  const metrics = isCurrentShunt
    ? [
        { label: '输入电阻 Rif', dir: '减小', pct: Math.max(12, Math.round(90 / Math.sqrt(depth))), tone: 'var(--color-text-3)', val: `÷ ${depth}` },
        { label: '输出电阻 Rof', dir: '增大', pct: Math.min(96, 36 + depth * 2), tone: 'var(--color-gold-accent)', val: `× ${depth}` },
        { label: '输出电流稳定度', dir: '提高', pct: Math.min(96, 40 + depth * 2), tone: 'var(--color-success)', val: `× ${depth}` },
      ]
    : [
        { label: '输入电阻 Rif', dir: '增大', pct: Math.min(96, 36 + depth * 2), tone: 'var(--color-gold-accent)', val: `× ${depth}` },
        { label: '输出电阻 Rof', dir: '减小', pct: Math.max(12, Math.round(90 / Math.sqrt(depth))), tone: 'var(--color-success)', val: `÷ ${depth}` },
        { label: '上限频率 fHf', dir: '展宽', pct: Math.min(96, 40 + depth * 2), tone: 'var(--color-gold-accent)', val: `× ${depth}` },
      ];

  return (
    <div className="fqv">
      <div className="fqv__box">
        <svg viewBox="0 0 540 168" className="fqv__svg" role="img" aria-label="四级直接耦合共射极性链与负反馈连线">
          <text x="14" y="16" fontSize="11" fontWeight="700" fill="var(--color-text)">
            {isCurrentShunt ? (
              <>
                电流并联负反馈 · e₄(-) 经 R<tspan dy="2.5" fontSize="8">f</tspan><tspan dy="-2.5"> 接回 b₁(+)</tspan>
              </>
            ) : (
              <>
                电压串联负反馈 · c₄(+) 经 R<tspan dy="2.5" fontSize="8">f</tspan><tspan dy="-2.5"> 接回 e₁(+)</tspan>
              </>
            )}
          </text>

          {stages.map((st, idx) => (
            <g key={st.name}>
              <rect x={st.x} y="30" width="90" height="58" fill="var(--color-surface-2)" stroke="var(--color-border-strong)" strokeWidth="1.2" />
              <text x={st.x + 45} y="49" fontSize="11" fontWeight="700" textAnchor="middle" fill="var(--color-text)">{st.name}</text>
              <text x={st.x + 45} y="63" fontSize="9.5" textAnchor="middle" fill="var(--color-text-3)">共射反相</text>
              <text x={st.x + 10} y="80" fontSize="9.5" fill="var(--color-text-2)">{st.inPol}</text>
              <text x={st.x + 80} y="80" fontSize="9.5" fontWeight="700" textAnchor="end" fill="var(--color-gold-accent)">{st.outPol}</text>
              {st.extra && (
                <g>
                  <line x1={st.x + 45} y1="88" x2={st.x + 45} y2="108" stroke="var(--color-border-strong)" strokeWidth="1.2" />
                  <circle
                    cx={st.x + 45}
                    cy="108"
                    r="3.8"
                    fill={(!isCurrentShunt && idx === 0) || (isCurrentShunt && idx === 3) ? 'var(--color-gold-accent)' : 'var(--color-surface)'}
                    stroke="var(--color-text)"
                    strokeWidth="1.2"
                  />
                  <text
                    x={idx === 0 ? st.x + 54 : st.x + 36}
                    y="112"
                    fontSize="9.5"
                    fontWeight="700"
                    textAnchor={idx === 0 ? 'start' : 'end'}
                    fill="var(--color-text-2)"
                  >
                    {st.extra} {idx === 0 ? 'R₂上端' : 'R₇上端'}
                  </text>
                </g>
              )}
              {idx < 3 && (
                <g>
                  <line x1={st.x + 90} y1="59" x2={st.x + 120} y2="59" stroke="var(--color-text)" strokeWidth="1.3" />
                  <polygon points={`${st.x + 120},59 ${st.x + 114},55.5 ${st.x + 114},62.5`} fill="var(--color-text)" />
                </g>
              )}
            </g>
          ))}

          <line x1="12" y1="59" x2="48" y2="59" stroke="var(--color-text)" strokeWidth="1.4" />
          <circle cx="34" cy="59" r="3.8" fill={isCurrentShunt ? 'var(--color-gold-accent)' : 'var(--color-surface)'} stroke="var(--color-text)" strokeWidth="1.2" />
          <line x1="498" y1="59" x2="528" y2="59" stroke="var(--color-text)" strokeWidth="1.4" />
          <circle cx="514" cy="59" r="3.8" fill={!isCurrentShunt ? 'var(--color-gold-accent)' : 'var(--color-surface)'} stroke="var(--color-text)" strokeWidth="1.2" />

          {!isCurrentShunt ? (
            <g>
              <path d="M 514 63 L 514 146 L 93 146 L 93 114" fill="none" stroke="var(--color-gold-accent)" strokeWidth="2.3" />
              <polygon points="93,112 88.5,120 97.5,120" fill="var(--color-gold-accent)" />
              <rect x="246" y="135" width="110" height="22" fill="var(--color-gold-soft)" stroke="var(--color-gold-accent)" strokeWidth="1.2" />
              <text x="301" y="150" fontSize="10.5" fontWeight="700" textAnchor="middle" fill="var(--color-gold-ink)">
                反馈支路 R<tspan dy="2" fontSize="7.8">f</tspan>
              </text>
            </g>
          ) : (
            <g>
              <path d="M 453 112 L 453 146 L 34 146 L 34 65" fill="none" stroke="var(--color-gold-accent)" strokeWidth="2.3" />
              <polygon points="34,63 29.5,71 38.5,71" fill="var(--color-gold-accent)" />
              <rect x="196" y="135" width="110" height="22" fill="var(--color-gold-soft)" stroke="var(--color-gold-accent)" strokeWidth="1.2" />
              <text x="251" y="150" fontSize="10.5" fontWeight="700" textAnchor="middle" fill="var(--color-gold-ink)">
                反馈支路 R<tspan dy="2" fontSize="7.8">f</tspan>
              </text>
            </g>
          )}
        </svg>
      </div>

      <div className="fqv__box">
        <svg viewBox="0 0 540 124" className="fqv__svg" role="img" aria-label="负反馈深度对阻抗与频带定量影响">
          <text x="14" y="18" fontSize="11" fontWeight="600" fill="var(--color-text)">
            反馈深度 1 + AF = {depth} 倍时的阻抗与频带变化
          </text>
          {metrics.map((m, idx) => {
            const y = 38 + idx * 29;
            return (
              <g key={m.label}>
                <text x="14" y={y + 11} fontSize="10.5" fontWeight="600" fill="var(--color-text-2)">{m.label}</text>
                <rect x="128" y={y} width="320" height="14" fill="var(--color-surface-2)" stroke="var(--color-border)" strokeWidth="1" />
                <rect x="128" y={y} width={(320 * m.pct) / 100} height="14" fill={m.tone} />
                <text x="458" y={y + 11} fontSize="10.5" fontWeight="700" fill="var(--color-text)">{m.dir} {m.val}</text>
              </g>
            );
          })}
        </svg>
      </div>

      <div className="fqv__slider-box">
        <div className="fqv__slider-meta num">
          {!is510 ? (
            <div className="fqv__presets" role="group" aria-label="切换习题 5-9 三个小问">
              <button type="button" className={caseIdx === 1 ? 'fqv__chip fqv__chip--active' : 'fqv__chip'} onClick={() => setCaseIdx(1)}>第1问 增输入阻抗</button>
              <button type="button" className={caseIdx === 2 ? 'fqv__chip fqv__chip--active' : 'fqv__chip'} onClick={() => setCaseIdx(2)}>第2问 稳输出电流</button>
              <button type="button" className={caseIdx === 3 ? 'fqv__chip fqv__chip--active' : 'fqv__chip'} onClick={() => setCaseIdx(3)}>第3问 改善电容失真</button>
            </div>
          ) : (
            <span>深度负反馈目标 <strong>|<i>A</i><sub>uf</sub>| = 20</strong> · <strong><i>R</i><sub>f</sub> = 19 <i>R</i><sub>2</sub></strong></span>
          )}
          <span>深度 <strong>1 + AF = {depth}</strong></span>
        </div>
        <input
          type="range"
          min={2}
          max={25}
          step={1}
          value={depth}
          onChange={(e) => setDepth(Number(e.target.value))}
          aria-label="调节负反馈深度"
        />
      </div>

      <DeductionStepsStrip
        steps={[
          { head: '定组态', body: isCurrentShunt ? '稳电流取电流反馈' : '增阻降阻选电压串联' },
          { head: '标极性', body: '四级共射累计四次反相' },
          { head: '选节点', body: isCurrentShunt ? 'e₄(-) 连回 b₁(+)' : 'c₄(+) 连回 e₁(+)' },
          is510
            ? { head: '求电阻', body: '1+Rf/R2=20 得 Rf=19R2' }
            : { head: '查隔直', body: '保静态时串隔直电容' },
        ]}
      />
    </div>
  );
}

/* ========================================================================== */
/* 3. 习题 6-16 · 五类电压比较器（上：传输特性 | 下：同步波形）                */
/* ========================================================================== */
function Ex616ComparatorsVisual() {
  const [sub, setSub] = useState<'a' | 'b' | 'c' | 'd' | 'e'>('c');
  const [uiVal, setUiVal] = useState<number>(1.5);
  // Stateful hysteresis memory so dragging left follows the lower/upper return branch
  const [outState, setOutState] = useState<number>(6);

  const meta: Record<'a' | 'b' | 'c' | 'd' | 'e', { name: string; info: string; dir: string }> = {
    a: { name: '图 a 同相单限比较器', info: '门限 -3 V，输出 ±8 V', dir: '过 -3 V 上跳' },
    b: { name: '图 b 不对称限幅过零', info: '门限 0 V，+5 V / -0.2 V', dir: '锗管负向钳位' },
    c: { name: '图 c 反相滞回比较器', info: '下限 0 V，上限 +4 V', dir: '顺时针滞回环' },
    d: { name: '图 d 同相滞回比较器', info: '下限 +1.5 V，上限 +7.5 V', dir: '逆时针滞回环' },
    e: { name: '图 e 窗口比较器', info: '双门限 ±3 V，输出 ±5 V', dir: '窗内 +5 V' },
  };

  const cur = meta[sub];
  const mx = (u: number) => 270 + (Math.max(-10, Math.min(10, u)) / 10) * 214;
  const my = (u: number) => 82 - (Math.max(-9.5, Math.min(9.5, u)) / 9.5) * 52;

  const evalStateless = (k: 'a' | 'b' | 'c' | 'd' | 'e', u: number, rising: boolean): number => {
    if (k === 'a') return u >= -3 ? 8 : -8;
    if (k === 'b') return u >= 0 ? 5 : -0.2;
    if (k === 'c') return u >= 4 ? -6 : u <= 0 ? 6 : rising ? 6 : -6;
    if (k === 'd') return u >= 7.5 ? 6 : u <= 1.5 ? -6 : rising ? -6 : 6;
    return u > -3 && u < 3 ? 5 : -5;
  };

  const handleSelectSub = (nextSub: 'a' | 'b' | 'c' | 'd' | 'e') => {
    setSub(nextSub);
    setOutState(evalStateless(nextSub, uiVal, true));
  };

  const handleDragUi = (nextUi: number) => {
    setUiVal(nextUi);
    if (sub === 'c') {
      if (nextUi >= 4) setOutState(-6);
      else if (nextUi <= 0) setOutState(6);
    } else if (sub === 'd') {
      if (nextUi >= 7.5) setOutState(6);
      else if (nextUi <= 1.5) setOutState(-6);
    } else {
      setOutState(evalStateless(sub, nextUi, nextUi >= uiVal));
    }
  };

  const uoNow = sub === 'c' || sub === 'd' ? outState : evalStateless(sub, uiVal, true);

  const inPts: string[] = [];
  const outPts: string[] = [];
  let stateOut = evalStateless(sub, 0, true);
  for (let i = 0; i <= 140; i += 1) {
    const t = i / 140;
    const x = 44 + t * 468;
    const u = 9 * Math.sin(t * Math.PI * 2);
    if (sub === 'c') {
      if (u >= 4) stateOut = -6;
      else if (u <= 0) stateOut = 6;
    } else if (sub === 'd') {
      if (u >= 7.5) stateOut = 6;
      else if (u <= 1.5) stateOut = -6;
    } else {
      stateOut = evalStateless(sub, u, true);
    }
    inPts.push(`${x.toFixed(1)},${(74 - (u / 10) * 48).toFixed(1)}`);
    outPts.push(`${x.toFixed(1)},${(74 - (stateOut / 10) * 48).toFixed(1)}`);
  }

  return (
    <div className="fqv">
      <div className="fqv__box">
        <svg viewBox="0 0 540 166" className="fqv__svg" role="img" aria-label="电压比较器传输特性曲线">
          <text x="14" y="16" fontSize="11" fontWeight="700" fill="var(--color-text)">{cur.name} · 电压传输特性</text>
          {(sub === 'c' || sub === 'd') && (
            <text x="524" y="16" fontSize="9.5" textAnchor="end" fill="var(--color-text-3)">
              实线：uI 增大路径 · 虚线：uI 减小路径
            </text>
          )}
          <line x1="44" y1="82" x2="500" y2="82" stroke="var(--color-border-strong)" strokeWidth="1.1" />
          <line x1="270" y1="24" x2="270" y2="148" stroke="var(--color-border-strong)" strokeWidth="1.1" />
          <text x="514" y="85" fontSize="10" textAnchor="end" fill="var(--color-text-3)">
            u<tspan dy="2.5" fontSize="7.5">I</tspan>
          </text>
          <text x="278" y="31" fontSize="10" fill="var(--color-text-3)">
            u<tspan dy="2.5" fontSize="7.5">O</tspan>
          </text>

          {sub === 'a' && (
            <g>
              <polyline points={`${mx(-10)},${my(-8)} ${mx(-3)},${my(-8)} ${mx(-3)},${my(8)} ${mx(10)},${my(8)}`} fill="none" stroke="var(--color-gold-accent)" strokeWidth="2.4" />
              <text x={mx(-3)} y="97" fontSize="9.5" fontWeight="700" textAnchor="middle" fill="var(--color-text-2)">-3 V</text>
              <text x="262" y={my(8) + 4} fontSize="9.2" textAnchor="end" fill="var(--color-text-2)">+8 V</text>
              <text x="262" y={my(-8) + 4} fontSize="9.2" textAnchor="end" fill="var(--color-text-2)">-8 V</text>
            </g>
          )}
          {sub === 'b' && (
            <g>
              <polyline points={`${mx(-10)},${my(-0.2)} ${mx(0)},${my(-0.2)} ${mx(0)},${my(5)} ${mx(10)},${my(5)}`} fill="none" stroke="var(--color-gold-accent)" strokeWidth="2.4" />
              <text x={mx(0) + 8} y="96" fontSize="9.5" fontWeight="700" fill="var(--color-text-2)">0 V</text>
              <text x="262" y={my(5) + 4} fontSize="9.2" textAnchor="end" fill="var(--color-text-2)">+5 V</text>
              <text x="262" y={my(-0.2) + 12} fontSize="9.2" textAnchor="end" fill="var(--color-text-2)">-0.2 V</text>
            </g>
          )}
          {sub === 'c' && (
            <g>
              {/* Rising branch (solid gold): left -> UT+(+4V) -> down to -6V -> right */}
              <polyline points={`${mx(-10)},${my(6)} ${mx(4)},${my(6)} ${mx(4)},${my(-6)} ${mx(10)},${my(-6)}`} fill="none" stroke="var(--color-gold-accent)" strokeWidth="2.3" />
              {/* Falling branch (dashed ink): UT+(+4V) -> UT-(0V) -> up to +6V */}
              <polyline points={`${mx(4)},${my(-6)} ${mx(0)},${my(-6)} ${mx(0)},${my(6)}`} fill="none" stroke="var(--color-text)" strokeWidth="2.0" strokeDasharray="4 3" />
              {/* CW directional arrowheads on all 4 edges */}
              <polygon points={`${mx(2.2)},${my(6)} ${mx(1.5)},${my(6) - 4} ${mx(1.5)},${my(6) + 4}`} fill="var(--color-gold-accent)" />
              <polygon points={`${mx(4)},${my(-0.5)} ${mx(4) - 4},${my(1.2)} ${mx(4) + 4},${my(1.2)}`} fill="var(--color-gold-accent)" />
              <polygon points={`${mx(1.8)},${my(-6)} ${mx(2.5)},${my(-6) - 4} ${mx(2.5)},${my(-6) + 4}`} fill="var(--color-text)" />
              <polygon points={`${mx(0)},${my(1.2)} ${mx(0) - 4},${my(-0.5)} ${mx(0) + 4},${my(-0.5)}`} fill="var(--color-text)" />
              {/* Threshold & rail ticks */}
              <text x={mx(0) - 10} y="96" fontSize="9.5" fontWeight="700" textAnchor="end" fill="var(--color-text)">0 V</text>
              <text x={mx(4) + 6} y="96" fontSize="9.5" fontWeight="700" fill="var(--color-gold-accent)">+4 V</text>
              <text x="260" y={my(6) - 4} fontSize="9.2" textAnchor="end" fill="var(--color-text-2)">+6 V</text>
              <text x="260" y={my(-6) + 12} fontSize="9.2" textAnchor="end" fill="var(--color-text-2)">-6 V</text>
              <text x={mx(2)} y="76" fontSize="9.5" fontWeight="700" textAnchor="middle" fill="var(--color-gold-ink)">顺时针 CW</text>
            </g>
          )}
          {sub === 'd' && (
            <g>
              {/* Rising branch (solid gold): left -> UT+(+7.5V) -> up to +6V -> right */}
              <polyline points={`${mx(-10)},${my(-6)} ${mx(7.5)},${my(-6)} ${mx(7.5)},${my(6)} ${mx(10)},${my(6)}`} fill="none" stroke="var(--color-gold-accent)" strokeWidth="2.3" />
              {/* Falling branch (dashed ink): UT+(+7.5V) -> UT-(+1.5V) -> down to -6V */}
              <polyline points={`${mx(7.5)},${my(6)} ${mx(1.5)},${my(6)} ${mx(1.5)},${my(-6)}`} fill="none" stroke="var(--color-text)" strokeWidth="2.0" strokeDasharray="4 3" />
              {/* CCW directional arrowheads on all 4 edges */}
              <polygon points={`${mx(5.0)},${my(-6)} ${mx(4.2)},${my(-6) - 4} ${mx(4.2)},${my(-6) + 4}`} fill="var(--color-gold-accent)" />
              <polygon points={`${mx(7.5)},${my(1.2)} ${mx(7.5) - 4},${my(-0.5)} ${mx(7.5) + 4},${my(-0.5)}`} fill="var(--color-gold-accent)" />
              <polygon points={`${mx(4.0)},${my(6)} ${mx(4.8)},${my(6) - 4} ${mx(4.8)},${my(6) + 4}`} fill="var(--color-text)" />
              <polygon points={`${mx(1.5)},${my(-0.5)} ${mx(1.5) - 4},${my(1.2)} ${mx(1.5) + 4},${my(1.2)}`} fill="var(--color-text)" />
              {/* Threshold & rail ticks */}
              <text x={mx(1.5)} y="96" fontSize="9.5" fontWeight="700" textAnchor="middle" fill="var(--color-text)">+1.5 V</text>
              <text x={mx(7.5)} y="96" fontSize="9.5" fontWeight="700" textAnchor="middle" fill="var(--color-gold-accent)">+7.5 V</text>
              <text x="262" y={my(6) + 4} fontSize="9.2" textAnchor="end" fill="var(--color-text-2)">+6 V</text>
              <text x="262" y={my(-6) + 4} fontSize="9.2" textAnchor="end" fill="var(--color-text-2)">-6 V</text>
              <text x={mx(4.5)} y="76" fontSize="9.5" fontWeight="700" textAnchor="middle" fill="var(--color-gold-ink)">逆时针 CCW</text>
            </g>
          )}
          {sub === 'e' && (
            <g>
              <polyline points={`${mx(-10)},${my(-5)} ${mx(-3)},${my(-5)} ${mx(-3)},${my(5)} ${mx(3)},${my(5)} ${mx(3)},${my(-5)} ${mx(10)},${my(-5)}`} fill="none" stroke="var(--color-gold-accent)" strokeWidth="2.4" />
              <text x={mx(-3)} y="97" fontSize="9.5" fontWeight="700" textAnchor="middle" fill="var(--color-text-2)">-3 V</text>
              <text x={mx(3)} y="97" fontSize="9.5" fontWeight="700" textAnchor="middle" fill="var(--color-text-2)">+3 V</text>
              <text x="262" y={my(5) - 4} fontSize="9.2" textAnchor="end" fill="var(--color-text-2)">+5 V</text>
              <text x="262" y={my(-5) + 12} fontSize="9.2" textAnchor="end" fill="var(--color-text-2)">-5 V</text>
            </g>
          )}
          <circle cx={mx(uiVal)} cy={my(uoNow)} r="5.2" fill="var(--color-text)" stroke="var(--color-surface)" strokeWidth="1.6" />
        </svg>
      </div>

      <div className="fqv__box">
        <svg viewBox="0 0 540 138" className="fqv__svg" role="img" aria-label="正弦输入与比较器输出同步波形">
          <text x="14" y="17" fontSize="11" fontWeight="600" fill="var(--color-text)">正弦激励响应波形 · 虚线输入 / 实线输出</text>
          <line x1="44" y1="74" x2="512" y2="74" stroke="var(--color-border-strong)" strokeWidth="1" strokeDasharray="3 3" />
          <polyline points={inPts.join(' ')} fill="none" stroke="var(--color-text-3)" strokeWidth="1.5" strokeDasharray="4 3" />
          <polyline points={outPts.join(' ')} fill="none" stroke="var(--color-gold-accent)" strokeWidth="2.3" />
        </svg>
      </div>

      <div className="fqv__slider-box">
        <div className="fqv__slider-meta num">
          <div className="fqv__presets" role="group" aria-label="切换习题 6-16 五幅子图">
            {(['a', 'b', 'c', 'd', 'e'] as const).map((k) => (
              <button key={k} type="button" className={sub === k ? 'fqv__chip fqv__chip--active' : 'fqv__chip'} onClick={() => handleSelectSub(k)}>
                图 {k}
              </button>
            ))}
          </div>
          <span><i>u</i><sub>I</sub> = <strong>{uiVal.toFixed(1)} V</strong> · <i>u</i><sub>O</sub> = <strong>{uoNow > 0 ? `+${uoNow}` : uoNow} V</strong></span>
        </div>
        <input type="range" min={-9} max={9} step={0.5} value={uiVal} onChange={(e) => handleDragUi(Number(e.target.value))} aria-label="调节比较器输入电压" />
      </div>

      <DeductionStepsStrip
        steps={[
          { head: '定电平', body: '稳压管或锗管定限幅' },
          { head: '列平衡', body: '令 u+ = u- 解门限' },
          { head: '判转向', body: cur.dir },
          { head: '画特性', body: cur.info },
        ]}
      />
    </div>
  );
}

/* ========================================================================== */
/* 4. 习题 7-4 & 7-6 · 文氏电桥（上：选频幅频相频 | 下：起振波形）             */
/* ========================================================================== */
function Ex76WienVisual({ is74 = false }: { is74?: boolean }) {
  const [r2, setR2] = useState<number>(20);
  // Ex 7-4 starts cleanly at Rf = 2.15 kOhm (Auf = 3.15, inside stable startup range)
  const [rw, setRw] = useState<number>(is74 ? 2.15 : 2.4);

  const rEff = is74 ? 16 : 10 + r2;
  const f0 = 1 / (2 * Math.PI * rEff * 1e3 * 0.01e-6);
  const auf = is74 ? 1 + rw : 1 + (18 + rw) / 10;
  const canStart = auf > 3.001;

  const magPts: string[] = [];
  const phPts: string[] = [];
  for (let i = 0; i <= 90; i += 1) {
    const ratio = Math.pow(10, -1 + (i / 90) * 2);
    const diff = ratio - 1 / ratio;
    const mag = 1 / Math.sqrt(9 + diff * diff);
    const phi = -Math.atan(diff / 3);
    const x = 52 + (i / 90) * 432;
    magPts.push(`${x.toFixed(1)},${(128 - (mag / 0.38) * 96).toFixed(1)}`);
    phPts.push(`${x.toFixed(1)},${(80 - (phi / (Math.PI / 2)) * 44).toFixed(1)}`);
  }

  const envPts: string[] = [];
  for (let i = 0; i <= 120; i += 1) {
    const t = i / 120;
    const x = 44 + t * 468;
    // Aligned strictly with !canStart so status banner and plotted envelope match everywhere
    const growth = !canStart
      ? Math.exp(-3.2 * t)
      : auf > 3.35
        ? Math.min(1, 0.25 + 1.8 * t)
        : 0.22 + 0.78 * (1 - Math.exp(-4 * t));
    const raw = growth * Math.sin(t * Math.PI * 12);
    const clipped = canStart && auf > 3.35 ? Math.max(-0.76, Math.min(0.76, raw * 1.25)) : raw * 0.85;
    envPts.push(`${x.toFixed(1)},${(74 - clipped * 46).toFixed(1)}`);
  }

  const xF0 = 52 + 0.5 * 432;

  return (
    <div className="fqv">
      <div className="fqv__box">
        <svg viewBox="0 0 540 154" className="fqv__svg" role="img" aria-label="文氏电桥选频网络幅频与相频曲线">
          <text x="14" y="17" fontSize="11" fontWeight="700" fill="var(--color-text)">RC 串并联选频网络 · |F(f)| 实线 / φ(f) 虚线</text>
          <line x1="52" y1="128" x2="488" y2="128" stroke="var(--color-text)" strokeWidth="1.2" />
          <line x1="52" y1="128" x2="52" y2="24" stroke="var(--color-text)" strokeWidth="1.2" />
          {/* Explicit 0 deg horizontal reference baseline for phase */}
          <line x1="52" y1="80" x2="488" y2="80" stroke="var(--color-border-strong)" strokeWidth="1" strokeDasharray="3 3" />
          {/* Right-hand phase axis ticks */}
          <line x1="488" y1="128" x2="488" y2="28" stroke="var(--color-border-strong)" strokeWidth="1" />
          <text x="494" y="40" fontSize="9.2" fill="var(--color-text-3)">+90°</text>
          <text x="494" y="83" fontSize="9.2" fontWeight="700" fill="var(--color-text-2)">0°</text>
          <text x="494" y="126" fontSize="9.2" fill="var(--color-text-3)">-90°</text>

          <line x1={xF0} y1="26" x2={xF0} y2="128" stroke="var(--color-gold-accent)" strokeWidth="1.2" strokeDasharray="3 3" />
          <polyline points={magPts.join(' ')} fill="none" stroke="var(--color-gold-accent)" strokeWidth="2.3" />
          <polyline points={phPts.join(' ')} fill="none" stroke="var(--color-text-3)" strokeWidth="1.5" strokeDasharray="4 3" />
          <circle cx={xF0} cy={128 - (1 / 3 / 0.38) * 96} r="4.6" fill="var(--color-gold-accent)" />
          <circle cx={xF0} cy="80" r="3.4" fill="var(--color-text-2)" />
          <text x={xF0 + 10} y="42" fontSize="10.2" fontWeight="700" fill="var(--color-gold-accent)">|F|max = 1/3</text>
          <text x={xF0 + 10} y="75" fontSize="9.5" fontWeight="600" fill="var(--color-text-2)">φ(f₀) = 0°</text>
          <text x={xF0} y="145" fontSize="10.5" fontWeight="700" textAnchor="middle" fill="var(--color-text)">
            f₀ = {f0 >= 1000 ? `${(f0 / 1000).toFixed(2)} kHz` : `${f0.toFixed(1)} Hz`}
          </text>
        </svg>
      </div>

      <div className="fqv__box">
        <svg viewBox="0 0 540 134" className="fqv__svg" role="img" aria-label="正弦波起振与稳幅波形">
          <text x="14" y="17" fontSize="11" fontWeight="600" fill="var(--color-text)">
            闭环增益 Auf = {auf.toFixed(2)} · {!canStart ? '不足 3 衰减停振' : auf > 3.35 ? '过高出现削波失真' : '略大于 3 稳定起振'}
          </text>
          <line x1="44" y1="74" x2="512" y2="74" stroke="var(--color-border-strong)" strokeWidth="1" strokeDasharray="3 3" />
          <polyline
            points={envPts.join(' ')}
            fill="none"
            stroke={!canStart ? 'var(--color-error)' : auf > 3.35 ? 'var(--color-warning)' : 'var(--color-gold-accent)'}
            strokeWidth="2.2"
          />
        </svg>
      </div>

      <div className="fqv__slider-box">
        <div className="fqv__slider-meta num">
          <span>
            {!is74 && <><i>R</i><sub>2</sub> = <strong>{r2} kΩ</strong> · </>}
            {is74 ? <><i>R</i><sub>f</sub></> : <><i>R</i>&apos;<sub>w</sub></>} = <strong>{rw.toFixed(2)} kΩ</strong>
          </span>
          <span><i>f</i><sub>0</sub> = <strong>{f0 >= 1000 ? `${(f0 / 1000).toFixed(2)} kHz` : `${f0.toFixed(1)} Hz`}</strong></span>
        </div>
        <div className="fqv__dual-sliders">
          {!is74 && (
            <input type="range" min={0} max={100} step={2} value={r2} onChange={(e) => setR2(Number(e.target.value))} aria-label="调节双联电阻 R2" />
          )}
          <input type="range" min={0.5} max={5.1} step={0.05} value={rw} onChange={(e) => setRw(Number(e.target.value))} aria-label="调节反馈电阻" />
        </div>
      </div>

      <DeductionStepsStrip
        steps={
          is74
            ? [
                { head: '判极性', body: '①同相 ③反相' },
                { head: '接电桥', body: '④-⑤ ⑥-① ⑦-②' },
                { head: '定起振', body: 'Rf > 2R1 = 2kΩ' },
                { head: '核频率', body: 'f0 ≈ 995 Hz' },
              ]
            : [
                { head: '核相位', body: '同相放大配 0° 选频' },
                { head: '起振限', body: '1+(Rf+R\'w)/R > 3' },
                { head: '算极值', body: 'Reff 取 10 至 110 kΩ' },
                { head: '频段核', body: '144.7 Hz 至 1.59 kHz' },
              ]
        }
      />
    </div>
  );
}

/* ========================================================================== */
/* 5. 习题 7-13 · 方波-三角波-PWM 占空比                                      */
/* ========================================================================== */
function Ex713PwmVisual() {
  const [ui, setUi] = useState<number>(2.5);
  const um = 9;
  const duty = Math.max(0.05, Math.min(0.95, (um + ui) / (2 * um)));

  const sqPts: string[] = [];
  const triPts: string[] = [];
  const pwmPts: string[] = [];

  for (let i = 0; i <= 160; i += 1) {
    const t = (i / 160) * 2;
    const x = 52 + (i / 160) * 460;
    // Avoid right-border modulo wrap spike at i = 160
    const phase = i === 160 ? 0.9999 : t % 1;
    const uo2 = phase < 0.5 ? 12 : -12;
    const uo1 = phase < 0.5 ? 9 - 36 * phase : -9 + 36 * (phase - 0.5);
    const uo3 = ui > uo1 ? 12 : -12;

    sqPts.push(`${x.toFixed(1)},${(42 - (uo2 / 12) * 16).toFixed(1)}`);
    triPts.push(`${x.toFixed(1)},${(104 - (uo1 / 9) * 26).toFixed(1)}`);
    pwmPts.push(`${x.toFixed(1)},${(68 - (uo3 / 12) * 28).toFixed(1)}`);
  }

  const yUi = 104 - (ui / 9) * 26;

  return (
    <div className="fqv">
      <div className="fqv__box">
        <svg viewBox="0 0 540 150" className="fqv__svg" role="img" aria-label="方波与三角波截切图示">
          <text x="12" y="46" fontSize="10.5" fontWeight="700" fill="var(--color-text-2)">uO2</text>
          <line x1="50" y1="42" x2="516" y2="42" stroke="var(--color-border)" strokeWidth="1" strokeDasharray="3 3" />
          <polyline points={sqPts.join(' ')} fill="none" stroke="var(--color-text-2)" strokeWidth="1.8" />

          <text x="12" y="108" fontSize="10.5" fontWeight="700" fill="var(--color-text)">uO1</text>
          <line x1="50" y1="104" x2="516" y2="104" stroke="var(--color-border)" strokeWidth="1" strokeDasharray="3 3" />
          <polyline points={triPts.join(' ')} fill="none" stroke="var(--color-text)" strokeWidth="2.1" />
          <line x1="50" y1={yUi} x2="516" y2={yUi} stroke="var(--color-gold-accent)" strokeWidth="1.7" strokeDasharray="5 3" />
          <text x="54" y="72" fontSize="9.8" fontWeight="600" fill="var(--color-gold-accent)">三角波 ±9 V 被控制电压 uI 截切</text>
        </svg>
      </div>

      <div className="fqv__box">
        <svg viewBox="0 0 540 124" className="fqv__svg" role="img" aria-label="PWM 矩形波输出波形">
          <text x="14" y="18" fontSize="11" fontWeight="700" fill="var(--color-gold-accent)">
            PWM 输出 uO3 ±12 V · 实时占空比 D = {(duty * 100).toFixed(1)}%
          </text>
          <line x1="50" y1="68" x2="516" y2="68" stroke="var(--color-border)" strokeWidth="1" strokeDasharray="3 3" />
          <polyline points={pwmPts.join(' ')} fill="none" stroke="var(--color-gold-accent)" strokeWidth="2.4" />
        </svg>
      </div>

      <div className="fqv__slider-box">
        <div className="fqv__slider-meta num">
          <span>控制电压 <i>u</i><sub>I</sub> = <strong>{ui >= 0 ? `+${ui.toFixed(1)}` : ui.toFixed(1)} V</strong></span>
          <button type="button" className="fqv__chip fqv__chip--active" onClick={() => setUi(2.5)}>题设 2.5 V</button>
        </div>
        <input type="range" min={-8} max={8} step={0.5} value={ui} onChange={(e) => setUi(Number(e.target.value))} aria-label="调节控制电压" />
      </div>

      <DeductionStepsStrip
        steps={[
          { head: '求峰值', body: 'Um = (R2/R3)UOM = 9V' },
          { head: '定截切', body: 'uI > uO1 时输出 +12V' },
          { head: '算占空', body: 'D = 0.5 + uI / 18' },
          { head: '查故障', body: 'R2开或C短断使 A2 停振锁死' },
        ]}
      />
    </div>
  );
}

/* ========================================================================== */
/* 6. 习题 3-10 · JFET 平方律求 Q 点与剔除伪根                                 */
/* ========================================================================== */
function Ex310JfetRootVisual() {
  const [rs, setRs] = useState<number>(2.0);
  const idss = 4.5;
  const uoff = -3.0;
  const ugq = 3.0;
  const vdd = 18.0;
  const rd = 4.0;

  const a = idss / (uoff * uoff);
  const b = (-2 * idss) / uoff + 1 / rs;
  const c = idss - ugq / rs;
  const disc = Math.max(0, b * b - 4 * a * c);
  const r1 = (-b + Math.sqrt(disc)) / (2 * a);
  const r2 = (-b - Math.sqrt(disc)) / (2 * a);
  const id1 = (ugq - r1) / rs;
  const id2 = (ugq - r2) / rs;
  const gm = ((-2 * idss) / uoff) * (1 - r1 / uoff);

  // Check constant-current saturation boundary: U_DSQ >= U_GSQ - U_GS(off)
  const udsq = vdd - id1 * (rd + rs);
  const pinchoff = r1 - uoff;
  const inOhmic = udsq < pinchoff;

  const mx = (u: number) => 42 + ((u + 6.5) / 10) * 466;
  const my = (id: number) => 132 - (Math.max(0, Math.min(6, id)) / 6) * 102;

  const validPts: string[] = [];
  const fakePts: string[] = [];
  for (let i = 0; i <= 60; i += 1) {
    const u = -6 + (i / 60) * 6;
    const id = idss * Math.pow(1 - u / uoff, 2);
    if (id <= 6) {
      if (u >= uoff) validPts.push(`${mx(u).toFixed(1)},${my(id).toFixed(1)}`);
      else fakePts.push(`${mx(u).toFixed(1)},${my(id).toFixed(1)}`);
    }
  }

  const wIn: string[] = [];
  const wOut: string[] = [];
  for (let i = 0; i <= 100; i += 1) {
    const t = i / 100;
    const x = 44 + t * 468;
    const s = Math.sin(t * Math.PI * 4);
    const outRaw = -s * Math.min(44, gm * 18);
    // In ohmic region, gain drops and negative output clips severely
    const outDisp = inOhmic ? Math.max(-18, outRaw * 0.45) : outRaw;
    wIn.push(`${x.toFixed(1)},${(66 - s * 22).toFixed(1)}`);
    wOut.push(`${x.toFixed(1)},${(66 - outDisp).toFixed(1)}`);
  }

  return (
    <div className="fqv">
      <div className="fqv__box">
        <svg viewBox="0 0 540 160" className="fqv__svg" role="img" aria-label="JFET 转移特性与偏置直线交点去伪根">
          <rect x={mx(-3)} y="28" width={mx(0) - mx(-3)} height="104" fill="var(--color-gold-soft)" opacity="0.48" />
          <line x1="36" y1="132" x2="518" y2="132" stroke="var(--color-text)" strokeWidth="1.2" />
          <line x1={mx(0)} y1="138" x2={mx(0)} y2="20" stroke="var(--color-text)" strokeWidth="1.2" />
          {/* Axis labels & IDSS tick */}
          <text x="518" y="124" fontSize="9.8" textAnchor="end" fill="var(--color-text-3)">
            u<tspan dy="2.5" fontSize="7.4">GS</tspan><tspan dy="-2.5"> (V)</tspan>
          </text>
          <text x={mx(0) + 8} y="24" fontSize="9.8" fill="var(--color-text-3)">
            i<tspan dy="2.5" fontSize="7.4">D</tspan><tspan dy="-2.5"> (mA)</tspan>
          </text>
          <line x1={mx(0) - 4} y1={my(idss)} x2={mx(0) + 4} y2={my(idss)} stroke="var(--color-text)" strokeWidth="1.2" />
          <text x={mx(0) + 8} y={my(idss) + 3} fontSize="9.4" fontWeight="700" fill="var(--color-text-2)">
            I<tspan dy="2" fontSize="7">DSS</tspan><tspan dy="-2"> = 4.5 mA</tspan>
          </text>

          <polyline points={fakePts.join(' ')} fill="none" stroke="var(--color-text-3)" strokeWidth="1.4" strokeDasharray="4 3" />
          <polyline points={validPts.join(' ')} fill="none" stroke="var(--color-text)" strokeWidth="2.2" />
          <line x1={mx(ugq)} y1={my(0)} x2={mx(ugq - 5.6 * rs)} y2={my(5.6)} stroke="var(--color-gold-accent)" strokeWidth="2" />

          {r2 >= -6.4 && id2 <= 5.9 && (
            <g>
              <circle cx={mx(r2)} cy={my(id2)} r="4.5" fill="var(--color-surface)" stroke="var(--color-error)" strokeWidth="1.8" />
              <text x={mx(r2) - 6} y={my(id2) - 8} fontSize="10" fontWeight="600" textAnchor="end" fill="var(--color-error)">
                伪根 {r2.toFixed(2)}V 舍去
              </text>
            </g>
          )}
          <circle cx={mx(r1)} cy={my(id1)} r="5.2" fill={inOhmic ? 'var(--color-error)' : 'var(--color-gold-accent)'} stroke="var(--color-surface)" strokeWidth="1.5" />
          <text x={mx(r1) + 8} y={my(id1) - 8} fontSize="10.5" fontWeight="700" fill={inOhmic ? 'var(--color-error)' : 'var(--color-gold-ink)'}>
            {inOhmic ? `可变电阻区 (${r1.toFixed(2)}V, ${id1.toFixed(2)}mA)` : `合法根 Q (${r1.toFixed(2)}V, ${id1.toFixed(2)}mA)`}
          </text>
          <text x={mx(-3)} y="148" fontSize="9.5" textAnchor="middle" fill="var(--color-text-2)">-3 V</text>
          <text x={mx(0)} y="148" fontSize="9.5" textAnchor="middle" fill="var(--color-text-2)">0</text>
          <text x={mx(3)} y="148" fontSize="9.5" textAnchor="middle" fill="var(--color-text-2)">UGQ = +3 V</text>
        </svg>
      </div>

      <div className="fqv__box">
        <svg viewBox="0 0 540 124" className="fqv__svg" role="img" aria-label="共源放大输入输出反相波形">
          <text x="14" y="17" fontSize="10.8" fontWeight="700" fill={inOhmic ? 'var(--color-error)' : 'var(--color-text)'}>
            {inOhmic
              ? `警告：UDSQ = ${udsq.toFixed(2)} V < 夹断边界 ${pinchoff.toFixed(2)} V · 进入可变电阻区`
              : `恒流放大区：UDSQ = ${udsq.toFixed(2)} V ≥ ${pinchoff.toFixed(2)} V · 跨导 gm = ${gm.toFixed(2)} mS`}
          </text>
          <line x1="44" y1="68" x2="512" y2="68" stroke="var(--color-border-strong)" strokeWidth="1" strokeDasharray="3 3" />
          <polyline points={wIn.join(' ')} fill="none" stroke="var(--color-text-3)" strokeWidth="1.5" strokeDasharray="4 3" />
          <polyline points={wOut.join(' ')} fill="none" stroke={inOhmic ? 'var(--color-error)' : 'var(--color-gold-accent)'} strokeWidth="2.3" />
        </svg>
      </div>

      <div className="fqv__slider-box">
        <div className="fqv__slider-meta num">
          <span>
            <i>R</i><sub>s</sub> = <strong>{rs.toFixed(1)} kΩ</strong> · <i>U</i><sub>DSQ</sub> = <strong style={{ color: inOhmic ? 'var(--color-error)' : undefined }}>{udsq.toFixed(2)} V</strong> · <i>g</i><sub>m</sub> = <strong>{gm.toFixed(2)} mS</strong>
          </span>
          <button type="button" className="fqv__chip fqv__chip--active" onClick={() => setRs(2.0)}>题设 2 kΩ</button>
        </div>
        <input type="range" min={1.0} max={4.0} step={0.2} value={rs} onChange={(e) => setRs(Number(e.target.value))} aria-label="调节源极电阻" />
      </div>

      <DeductionStepsStrip
        steps={[
          { head: '列分压', body: 'UGQ = VDD·R2/(R1+R2)' },
          { head: '解方程', body: '联立平方律得两个根' },
          { head: '去伪根', body: '保留 (-3V, 0V) 并验恒流区' },
          { head: '求动态', body: 'gm 与 Au = -gmR\'L' },
        ]}
      />
    </div>
  );
}

/* ========================================================================== */
/* Unified Dispatcher: Bespoke dual-panel visuals + clean fallback            */
/* ========================================================================== */
export function FocusedQuestionVisual({ question }: FocusedQuestionVisualProps) {
  const id = question.id;

  if (id === 'AE-TB-C02-Q16') return <Ex26BjtRegionVisual />;
  if (id === 'AE-TB-C05-Q16') return <Ex59FeedbackWiringVisual is510={false} />;
  if (id === 'AE-TB-C05-Q17') return <Ex59FeedbackWiringVisual is510={true} />;
  if (id === 'AE-TB-C06-Q23') return <Ex616ComparatorsVisual />;
  if (id === 'AE-TB-C07-Q12') return <Ex76WienVisual is74={false} />;
  if (id === 'AE-TB-C07-Q10') return <Ex76WienVisual is74={true} />;
  if (id === 'AE-TB-C07-Q19') return <Ex713PwmVisual />;
  if (id === 'AE-TB-C03-Q28') return <Ex310JfetRootVisual />;

  const spec = analyzeQuestionVisuals(question);
  const steps: StepItem[] =
    spec.flowSteps.length >= 4
      ? spec.flowSteps.slice(0, 4).map((s) => ({ head: s.tag, body: s.title }))
      : [
          { head: '已知对象', body: spec.familyLabel },
          { head: '等效模型', body: spec.equivModel.title },
          { head: '核心方程', body: spec.equivModel.gainFormula },
          { head: '结果核对', body: '检查单位、相位与工作区' },
        ];

  return (
    <div className="fqv fqv--engine">
      <div className="fqv__box fqv__box--engine">
        <QuestionVisualStudio key={question.id} question={question} bare />
      </div>
      <DeductionStepsStrip steps={steps} />
    </div>
  );
}
