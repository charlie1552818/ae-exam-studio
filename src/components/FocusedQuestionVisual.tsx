import { useState } from 'react';
import {
  analyzeQuestionVisuals,
  type VisualQuestionInput,
} from '../utils/questionVisualAnalyzer';
import { QuestionVisualStudio } from './QuestionVisualStudio';

interface FocusedQuestionVisualProps {
  question: VisualQuestionInput;
}

/* ========================================================================== */
/* Bespoke Visual 1: 习题 2-6 · BJT 三区定量判别（V_BB = 0 / 1 / 3 V）         */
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

  const mx = (u: number) => 46 + (Math.max(0, Math.min(13, u)) / 13) * 238;
  const my = (ic: number) => 176 - (Math.max(0, Math.min(13.5, ic)) / 13.5) * 144;
  const qx = mx(uo);
  const qy = my(icMa);

  // V_BB -> u_O transfer curve on right panel (x: 332..560 for V_BB in [0, 4], y: 176..32 for u_O in [0, 13])
  const tx = (v: number) => 342 + (Math.max(0, Math.min(4, v)) / 4) * 214;
  const ty = (u: number) => 176 - (Math.max(0, Math.min(13, u)) / 13) * 144;
  const vbbSat = ube + (ibs / 1000) * rb; // 1.87 V

  return (
    <div className="fqv">
      <div className="fqv__bar">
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
        <label className="fqv__slider">
          <span>{vbb.toFixed(2)} V</span>
          <input
            type="range"
            min={0}
            max={4}
            step={0.05}
            value={vbb}
            onChange={(e) => setVbb(Number(e.target.value))}
            aria-label="调节基极电源电压"
          />
        </label>
      </div>

      <svg viewBox="0 0 580 218" className="fqv__svg" role="img" aria-label="习题 2-6 晶体管直流负载线与输入输出电压传输曲线">
        {/* Left: Output Characteristics & DC Load Line */}
        <rect x="46" y="34" width="14" height="142" fill="var(--color-error-soft)" />
        <rect x="46" y="164" width="238" height="12" fill="var(--color-warning-soft)" />
        <line x1="46" y1="176" x2="292" y2="176" stroke="var(--color-text)" strokeWidth="1.2" />
        <line x1="46" y1="176" x2="46" y2="24" stroke="var(--color-text)" strokeWidth="1.2" />
        <text x="46" y="17" fontSize="11" fontWeight="600" fill="var(--color-text)">输出特性与直流负载线</text>
        <text x="292" y="168" fontSize="10" textAnchor="end" fill="var(--color-text-3)">
          u<tspan dy="2.5" fontSize="7.5">CE</tspan><tspan dy="-2.5"> (V)</tspan>
        </text>
        <text x="16" y="34" fontSize="10" fill="var(--color-text-3)">
          i<tspan dy="2.5" fontSize="7.5">C</tspan>
        </text>

        {/* IB family curves */}
        {[2, 4.5, 7, 9.5, 11.7].map((icLev, idx) => {
          const y = my(icLev);
          return (
            <path
              key={idx}
              d={`M 46 176 Q 53 ${y} 66 ${y} L 280 ${y - 2}`}
              fill="none"
              stroke="var(--color-border-strong)"
              strokeWidth="0.9"
            />
          );
        })}

        {/* DC load line: (0, 12mA) to (12V, 0) */}
        <line x1={mx(0)} y1={my(12)} x2={mx(12)} y2={my(0)} stroke="var(--color-text)" strokeWidth="1.9" />
        <text x={mx(12)} y="192" fontSize="9.5" textAnchor="middle" fill="var(--color-text-2)">12 V</text>
        <text x="12" y={my(12) + 4} fontSize="9.5" fill="var(--color-text-2)">12 mA</text>

        {/* Operating point projections */}
        <line x1={qx} y1={qy} x2={qx} y2="176" stroke={regionTone} strokeWidth="1.2" strokeDasharray="3 2" />
        <line x1="46" y1={qy} x2={qx} y2={qy} stroke={regionTone} strokeWidth="1.2" strokeDasharray="3 2" />
        <circle cx={qx} cy={qy} r="5" fill={regionTone} stroke="var(--color-surface)" strokeWidth="1.5" />
        <text
          x={qx > 190 ? qx - 10 : qx + 8}
          y={qy < 54 ? qy + 16 : qy - 8}
          fontSize="11"
          fontWeight="700"
          textAnchor={qx > 190 ? 'end' : 'start'}
          fill={regionTone}
        >
          {regionLabel} {uo.toFixed(1)} V
        </text>

        {/* Vertical divider */}
        <line x1="306" y1="16" x2="306" y2="202" stroke="var(--color-border)" strokeWidth="1" />

        {/* Right: u_O vs V_BB Transfer Characteristic */}
        <text x="342" y="17" fontSize="11" fontWeight="600" fill="var(--color-text)">
          输出电压 u<tspan dy="2.5" fontSize="8">O</tspan><tspan dy="-2.5"> 随 V</tspan><tspan dy="2.5" fontSize="8">BB</tspan><tspan dy="-2.5"> 变化</tspan>
        </text>
        <line x1="342" y1="176" x2="566" y2="176" stroke="var(--color-text)" strokeWidth="1.2" />
        <line x1="342" y1="176" x2="342" y2="24" stroke="var(--color-text)" strokeWidth="1.2" />
        <text x="566" y="168" fontSize="10" textAnchor="end" fill="var(--color-text-3)">
          V<tspan dy="2.5" fontSize="7.5">BB</tspan><tspan dy="-2.5"> (V)</tspan>
        </text>
        <text x="316" y="34" fontSize="10" fill="var(--color-text-3)">
          u<tspan dy="2.5" fontSize="7.5">O</tspan>
        </text>

        {/* Region boundary vertical dashes at 0.7V and 1.87V */}
        <line x1={tx(0.7)} y1="32" x2={tx(0.7)} y2="176" stroke="var(--color-border-strong)" strokeWidth="1" strokeDasharray="3 3" />
        <line x1={tx(vbbSat)} y1="32" x2={tx(vbbSat)} y2="176" stroke="var(--color-border-strong)" strokeWidth="1" strokeDasharray="3 3" />
        <text x={tx(0.35)} y="62" fontSize="9.5" textAnchor="middle" fill="var(--color-warning)">截止</text>
        <text x={tx(1.28)} y="62" fontSize="9.5" textAnchor="middle" fill="var(--color-gold-accent)">放大</text>
        <text x={tx(2.9)} y="62" fontSize="9.5" textAnchor="middle" fill="var(--color-error)">饱和</text>
        <text x={tx(0.7)} y="192" fontSize="9.5" textAnchor="middle" fill="var(--color-text-3)">0.7</text>
        <text x={tx(vbbSat)} y="192" fontSize="9.5" textAnchor="middle" fill="var(--color-text-3)">1.87</text>
        <text x={tx(3)} y="192" fontSize="9.5" textAnchor="middle" fill="var(--color-text-3)">3.0</text>

        {/* Transfer polyline */}
        <polyline
          points={`${tx(0)},${ty(12)} ${tx(0.7)},${ty(12)} ${tx(vbbSat)},${ty(0.3)} ${tx(4)},${ty(0.3)}`}
          fill="none"
          stroke="var(--color-text)"
          strokeWidth="2.1"
        />
        <circle cx={tx(vbb)} cy={ty(uo)} r="5" fill={regionTone} stroke="var(--color-surface)" strokeWidth="1.5" />
      </svg>

      <div className="fqv__readout num">
        <span>状态 <strong>{regionLabel}</strong></span>
        <span><i>I</i><sub>B</sub> = <strong>{ibUa.toFixed(0)} μA</strong></span>
        <span><i>I</i><sub>C</sub> = <strong>{icMa.toFixed(2)} mA</strong></span>
        <span><i>u</i><sub>O</sub> = <strong>{uo.toFixed(1)} V</strong></span>
      </div>
    </div>
  );
}

/* ========================================================================== */
/* Bespoke Visual 2: 习题 5-9 & 5-10 · 四级共射极性链与负反馈补线              */
/* ========================================================================== */
function Ex59FeedbackWiringVisual({ is510 = false }: { is510?: boolean }) {
  const [caseIdx, setCaseIdx] = useState<1 | 2 | 3>(1);

  const isCurrentShunt = !is510 && caseIdx === 2;
  const titleMap: Record<1 | 2 | 3, string> = {
    1: '电压串联负反馈 · 接 c₄(+) 至 e₁(+)',
    2: '电流并联负反馈 · 接 e₄(-) 至 b₁(+)',
    3: '电压串联负反馈 · 接 c₄(+) 至 e₁(+)',
  };
  const effectText = is510
    ? '输入电阻增大 (1+AF) 倍，输出电阻减小 (1+AF) 倍，深度负反馈得 R_f = 19 R₂'
    : caseIdx === 1
      ? '输入电阻增大至 (1 + AF) R_i，满足提高输入阻抗指标'
      : caseIdx === 2
        ? '输出电阻增大至 (1 + AF) R_o，输出电流 i_c4 趋于恒定'
        : '输出电阻降至 R_o / (1 + AF)，减小 R_of C_L 时间常数并展宽高频带';

  const stages = [
    { x: 58, name: 'T₁ NPN', sub: '共射反相', inPol: 'b₁(+)', outPol: 'c₁(-)', extra: 'e₁(+)' },
    { x: 186, name: 'T₂ PNP', sub: '共射反相', inPol: 'b₂(-)', outPol: 'c₂(+)', extra: '' },
    { x: 314, name: 'T₃ NPN', sub: '共射反相', inPol: 'b₃(+)', outPol: 'c₃(-)', extra: '' },
    { x: 442, name: 'T₄ NPN', sub: '共射反相', inPol: 'b₄(-)', outPol: 'c₄(+)', extra: 'e₄(-)' },
  ];

  return (
    <div className="fqv">
      {!is510 && (
        <div className="fqv__bar">
          <div className="fqv__presets" role="group" aria-label="切换习题 5-9 三个小问">
            <button
              type="button"
              className={caseIdx === 1 ? 'fqv__chip fqv__chip--active' : 'fqv__chip'}
              onClick={() => setCaseIdx(1)}
            >
              第1问 增输入阻抗
            </button>
            <button
              type="button"
              className={caseIdx === 2 ? 'fqv__chip fqv__chip--active' : 'fqv__chip'}
              onClick={() => setCaseIdx(2)}
            >
              第2问 稳输出电流
            </button>
            <button
              type="button"
              className={caseIdx === 3 ? 'fqv__chip fqv__chip--active' : 'fqv__chip'}
              onClick={() => setCaseIdx(3)}
            >
              第3问 改善电容失真
            </button>
          </div>
        </div>
      )}

      <svg viewBox="0 0 580 218" className="fqv__svg" role="img" aria-label="四级直接耦合共射极性链与负反馈连线图">
        <text x="16" y="18" fontSize="11.5" fontWeight="700" fill="var(--color-text)">
          {is510 ? '电压串联负反馈 · 接 c₄(+) 至 e₁(+)' : titleMap[caseIdx]}
        </text>

        {/* Forward stages */}
        {stages.map((st, idx) => (
          <g key={st.name}>
            <rect
              x={st.x}
              y="46"
              width="94"
              height="68"
              fill="var(--color-surface)"
              stroke="var(--color-border-strong)"
              strokeWidth="1.2"
            />
            <text x={st.x + 47} y="66" fontSize="11.5" fontWeight="700" textAnchor="middle" fill="var(--color-text)">
              {st.name}
            </text>
            <text x={st.x + 47} y="82" fontSize="10" textAnchor="middle" fill="var(--color-text-3)">
              {st.sub}
            </text>
            <text x={st.x + 12} y="102" fontSize="10" fontWeight="600" fill="var(--color-text-2)">
              {st.inPol}
            </text>
            <text x={st.x + 82} y="102" fontSize="10" fontWeight="700" textAnchor="end" fill="var(--color-gold-accent)">
              {st.outPol}
            </text>
            {st.extra && (
              <g>
                <line x1={st.x + 47} y1="114" x2={st.x + 47} y2="136" stroke="var(--color-border-strong)" strokeWidth="1.2" />
                <circle
                  cx={st.x + 47}
                  cy="136"
                  r="4"
                  fill={
                    (!isCurrentShunt && idx === 0) || (isCurrentShunt && idx === 3)
                      ? 'var(--color-gold-accent)'
                      : 'var(--color-surface)'
                  }
                  stroke="var(--color-text)"
                  strokeWidth="1.3"
                />
                <text
                  x={st.x + 47}
                  y="153"
                  fontSize="10.5"
                  fontWeight="700"
                  textAnchor="middle"
                  fill={
                    (!isCurrentShunt && idx === 0) || (isCurrentShunt && idx === 3)
                      ? 'var(--color-gold-accent)'
                      : 'var(--color-text-2)'
                  }
                >
                  {st.extra} {idx === 0 ? 'R₂上端' : 'R₇上端'}
                </text>
              </g>
            )}
            {idx < 3 && (
              <g>
                <line x1={st.x + 94} y1="80" x2={st.x + 128} y2="80" stroke="var(--color-text)" strokeWidth="1.4" />
                <polygon points={`${st.x + 128},80 ${st.x + 121},76 ${st.x + 121},84`} fill="var(--color-text)" />
              </g>
            )}
          </g>
        ))}

        {/* Input arrow into b1 */}
        <line x1="16" y1="80" x2="58" y2="80" stroke="var(--color-text)" strokeWidth="1.5" />
        <circle
          cx="44"
          cy="80"
          r="4"
          fill={isCurrentShunt ? 'var(--color-gold-accent)' : 'var(--color-surface)'}
          stroke="var(--color-text)"
          strokeWidth="1.3"
        />
        <text x="16" y="70" fontSize="10.5" fontWeight="600" fill="var(--color-text)">u_s</text>

        {/* Output arrow from c4 */}
        <line x1="536" y1="80" x2="564" y2="80" stroke="var(--color-text)" strokeWidth="1.5" />
        <circle
          cx="552"
          cy="80"
          r="4"
          fill={!isCurrentShunt ? 'var(--color-gold-accent)' : 'var(--color-surface)'}
          stroke="var(--color-text)"
          strokeWidth="1.3"
        />
        <text x="552" y="68" fontSize="10.5" fontWeight="700" textAnchor="middle" fill={!isCurrentShunt ? 'var(--color-gold-accent)' : 'var(--color-text)'}>
          u_o(+)
        </text>

        {/* Active Feedback Loop Wire */}
        {!isCurrentShunt ? (
          <g>
            <path
              d="M 552 84 L 552 184 L 105 184 L 105 142"
              fill="none"
              stroke="var(--color-gold-accent)"
              strokeWidth="2.4"
            />
            <polygon points="105,140 100,149 110,149" fill="var(--color-gold-accent)" />
            <rect x="274" y="172" width="110" height="22" fill="var(--color-gold-soft)" stroke="var(--color-gold-accent)" strokeWidth="1.3" />
            <text x="329" y="187" fontSize="11" fontWeight="700" textAnchor="middle" fill="var(--color-gold-ink)">
              反馈支路 R_f
            </text>
            <text x="329" y="209" fontSize="10" textAnchor="middle" fill="var(--color-text-2)">
              c₄(+) 抬高 e₁(+) 削弱 u_be1 = u_b1 - u_e1，负反馈成立
            </text>
          </g>
        ) : (
          <g>
            <path
              d="M 489 140 L 489 184 L 44 184 L 44 86"
              fill="none"
              stroke="var(--color-gold-accent)"
              strokeWidth="2.4"
            />
            <polygon points="44,84 39,93 49,93" fill="var(--color-gold-accent)" />
            <rect x="218" y="172" width="110" height="22" fill="var(--color-gold-soft)" stroke="var(--color-gold-accent)" strokeWidth="1.3" />
            <text x="273" y="187" fontSize="11" fontWeight="700" textAnchor="middle" fill="var(--color-gold-ink)">
              反馈支路 R_f
            </text>
            <text x="290" y="209" fontSize="10" textAnchor="middle" fill="var(--color-text-2)">
              e₄(-) 从 b₁(+) 分流抽走输入电流 i_b1，负反馈成立
            </text>
          </g>
        )}
      </svg>

      <div className="fqv__readout">
        <span>{effectText}</span>
      </div>
    </div>
  );
}

/* ========================================================================== */
/* Bespoke Visual 3: 习题 6-16 · 五类电压比较器传输特性 (a)–(e)                */
/* ========================================================================== */
function Ex616ComparatorsVisual() {
  const [sub, setSub] = useState<'a' | 'b' | 'c' | 'd' | 'e'>('c');
  const [uiVal, setUiVal] = useState<number>(1.5);

  const meta: Record<'a' | 'b' | 'c' | 'd' | 'e', { name: string; uoh: number; uol: number; info: string }> = {
    a: { name: '图 a 同相单限', uoh: 8, uol: -8, info: '门限 U_T = -3 V，高于 -3 V 输出 +8 V' },
    b: { name: '图 b 不对称过零', uoh: 5, uol: -0.2, info: '过零翻转，正向稳压 +5 V，负向锗管钳位 -0.2 V' },
    c: { name: '图 c 反相滞回', uoh: 6, uol: -6, info: '顺时针滞回，下门限 0 V，上门限 +4 V，回差 4 V' },
    d: { name: '图 d 同相滞回', uoh: 6, uol: -6, info: '逆时针滞回，下门限 +1.5 V，上门限 +7.5 V，回差 6 V' },
    e: { name: '图 e 窗口比较器', uoh: 5, uol: -5, info: '双门限 ±3 V，窗内输出 +5 V，窗外输出 -5 V' },
  };

  const cur = meta[sub];
  const mx = (u: number) => 165 + (Math.max(-10, Math.min(10, u)) / 10) * 124;
  const my = (u: number) => 108 - (Math.max(-9.5, Math.min(9.5, u)) / 9.5) * 76;

  // Evaluate output for current uiVal (assuming rising branch in hysteresis zone)
  const evalOut = (u: number, rising: boolean): number => {
    if (sub === 'a') return u >= -3 ? 8 : -8;
    if (sub === 'b') return u >= 0 ? 5 : -0.2;
    if (sub === 'c') return u > 4 ? -6 : u < 0 ? 6 : rising ? 6 : -6;
    if (sub === 'd') return u > 7.5 ? 6 : u < 1.5 ? -6 : rising ? -6 : 6;
    return u > -3 && u < 3 ? 5 : -5;
  };

  const uoNow = evalOut(uiVal, true);

  // Right oscilloscope: sine wave u_I(t) = 9 sin(wt) -> square output u_O(t)
  const inPts: string[] = [];
  const outPts: string[] = [];
  let prevU = 0;
  let stateOut = evalOut(0, true);
  for (let i = 0; i <= 120; i += 1) {
    const t = i / 120;
    const x = 336 + t * 224;
    const u = 9 * Math.sin(t * Math.PI * 2);
    const rising = u >= prevU;
    if (sub === 'c') {
      if (u >= 4) stateOut = -6;
      else if (u <= 0) stateOut = 6;
    } else if (sub === 'd') {
      if (u >= 7.5) stateOut = 6;
      else if (u <= 1.5) stateOut = -6;
    } else {
      stateOut = evalOut(u, rising);
    }
    prevU = u;
    inPts.push(`${x.toFixed(1)},${(108 - (u / 10) * 66).toFixed(1)}`);
    outPts.push(`${x.toFixed(1)},${(108 - (stateOut / 10) * 66).toFixed(1)}`);
  }

  return (
    <div className="fqv">
      <div className="fqv__bar">
        <div className="fqv__presets" role="group" aria-label="切换习题 6-16 五幅子图">
          {(['a', 'b', 'c', 'd', 'e'] as const).map((k) => (
            <button
              key={k}
              type="button"
              className={sub === k ? 'fqv__chip fqv__chip--active' : 'fqv__chip'}
              onClick={() => setSub(k)}
            >
              图 {k}
            </button>
          ))}
        </div>
        <label className="fqv__slider">
          <span><i>u</i><sub>I</sub> = {uiVal.toFixed(1)} V</span>
          <input
            type="range"
            min={-9}
            max={9}
            step={0.5}
            value={uiVal}
            onChange={(e) => setUiVal(Number(e.target.value))}
            aria-label="调节比较器输入电压"
          />
        </label>
      </div>

      <svg viewBox="0 0 580 212" className="fqv__svg" role="img" aria-label="习题 6-16 电压比较器传输特性曲线与输出波形">
        {/* Left: Transfer Characteristic */}
        <text x="16" y="17" fontSize="11" fontWeight="700" fill="var(--color-text)">{cur.name} 传输特性</text>
        <line x1="34" y1="108" x2="294" y2="108" stroke="var(--color-border-strong)" strokeWidth="1.1" />
        <line x1="165" y1="24" x2="165" y2="192" stroke="var(--color-border-strong)" strokeWidth="1.1" />
        <text x="278" y="122" fontSize="9.5" fill="var(--color-text-3)">u_I</text>
        <text x="170" y="34" fontSize="9.5" fill="var(--color-text-3)">u_O</text>

        {sub === 'a' && (
          <polyline
            points={`${mx(-10)},${my(-8)} ${mx(-3)},${my(-8)} ${mx(-3)},${my(8)} ${mx(10)},${my(8)}`}
            fill="none"
            stroke="var(--color-gold-accent)"
            strokeWidth="2.3"
          />
        )}
        {sub === 'b' && (
          <polyline
            points={`${mx(-10)},${my(-0.2)} ${mx(0)},${my(-0.2)} ${mx(0)},${my(5)} ${mx(10)},${my(5)}`}
            fill="none"
            stroke="var(--color-gold-accent)"
            strokeWidth="2.3"
          />
        )}
        {sub === 'c' && (
          <g>
            <polyline
              points={`${mx(-10)},${my(6)} ${mx(4)},${my(6)} ${mx(4)},${my(-6)} ${mx(10)},${my(-6)}`}
              fill="none"
              stroke="var(--color-gold-accent)"
              strokeWidth="2.2"
            />
            <polyline
              points={`${mx(4)},${my(-6)} ${mx(0)},${my(-6)} ${mx(0)},${my(6)}`}
              fill="none"
              stroke="var(--color-text)"
              strokeWidth="1.9"
              strokeDasharray="4 2"
            />
            <text x={mx(2)} y={my(6) - 6} fontSize="9.5" textAnchor="middle" fill="var(--color-gold-accent)">顺时针</text>
          </g>
        )}
        {sub === 'd' && (
          <g>
            <polyline
              points={`${mx(-10)},${my(-6)} ${mx(7.5)},${my(-6)} ${mx(7.5)},${my(6)} ${mx(10)},${my(6)}`}
              fill="none"
              stroke="var(--color-gold-accent)"
              strokeWidth="2.2"
            />
            <polyline
              points={`${mx(7.5)},${my(6)} ${mx(1.5)},${my(6)} ${mx(1.5)},${my(-6)}`}
              fill="none"
              stroke="var(--color-text)"
              strokeWidth="1.9"
              strokeDasharray="4 2"
            />
            <text x={mx(4.5)} y={my(6) - 6} fontSize="9.5" textAnchor="middle" fill="var(--color-gold-accent)">逆时针</text>
          </g>
        )}
        {sub === 'e' && (
          <polyline
            points={`${mx(-10)},${my(-5)} ${mx(-3)},${my(-5)} ${mx(-3)},${my(5)} ${mx(3)},${my(5)} ${mx(3)},${my(-5)} ${mx(10)},${my(-5)}`}
            fill="none"
            stroke="var(--color-gold-accent)"
            strokeWidth="2.3"
          />
        )}

        <circle cx={mx(uiVal)} cy={my(uoNow)} r="4.8" fill="var(--color-text)" stroke="var(--color-surface)" strokeWidth="1.4" />

        {/* Divider */}
        <line x1="312" y1="16" x2="312" y2="196" stroke="var(--color-border)" strokeWidth="1" />

        {/* Right: Synchronized waveform */}
        <text x="336" y="17" fontSize="11" fontWeight="700" fill="var(--color-text)">正弦激励响应波形</text>
        <line x1="336" y1="108" x2="562" y2="108" stroke="var(--color-border-strong)" strokeWidth="1" strokeDasharray="3 3" />
        <polyline points={inPts.join(' ')} fill="none" stroke="var(--color-text-3)" strokeWidth="1.4" strokeDasharray="4 3" />
        <polyline points={outPts.join(' ')} fill="none" stroke="var(--color-gold-accent)" strokeWidth="2.2" />
        <text x="336" y="196" fontSize="9.8" fill="var(--color-text-3)">虚线 u_I(t) = 9sin(ωt) · 实线 u_O(t)</text>
      </svg>

      <div className="fqv__readout num">
        <span>{cur.info}</span>
        <span>当前 <i>u</i><sub>O</sub> = <strong>{uoNow > 0 ? `+${uoNow}` : uoNow} V</strong></span>
      </div>
    </div>
  );
}

/* ========================================================================== */
/* Bespoke Visual 4: 习题 7-4 & 7-6 · 文氏电桥选频频率与起振阈值               */
/* ========================================================================== */
function Ex76WienVisual({ is74 = false }: { is74?: boolean }) {
  const [r2, setR2] = useState<number>(is74 ? 6 : 20); // kOhm (for 7-6: 0..100, R_eff = 10 + r2; for 7-4: fixed 16 kOhm)
  const [rw, setRw] = useState<number>(2.4); // kOhm (for 7-6: 0..5.1, threshold = 2.0 kOhm)

  const rEff = is74 ? 16 : 10 + r2;
  const f0 = 1 / (2 * Math.PI * rEff * 1e3 * 0.01e-6); // Hz
  const auf = is74 ? 1 + rw : 1 + (18 + rw) / 10;
  const canStart = auf > 3.001;

  // Bell curve |F(f/f0)| & phase curve
  const magPts: string[] = [];
  const phPts: string[] = [];
  for (let i = 0; i <= 80; i += 1) {
    const ratio = Math.pow(10, -1 + (i / 80) * 2); // 0.1 to 10
    const diff = ratio - 1 / ratio;
    const mag = 1 / Math.sqrt(9 + diff * diff);
    const phi = -Math.atan(diff / 3); // rad in (-pi/2, pi/2)
    const x = 44 + (i / 80) * 234;
    const ym = 176 - (mag / 0.38) * 134;
    const yp = 109 - (phi / (Math.PI / 2)) * 62;
    magPts.push(`${x.toFixed(1)},${ym.toFixed(1)}`);
    phPts.push(`${x.toFixed(1)},${yp.toFixed(1)}`);
  }

  // Right: Startup envelope vs decay
  const envPts: string[] = [];
  for (let i = 0; i <= 110; i += 1) {
    const t = i / 110;
    const x = 330 + t * 230;
    const growth = auf < 2.95 ? Math.exp(-3.2 * t) : auf > 3.35 ? Math.min(1, 0.25 + 1.8 * t) : 0.22 + 0.78 * (1 - Math.exp(-4 * t));
    const raw = growth * Math.sin(t * Math.PI * 10);
    const clipped = auf > 3.35 ? Math.max(-0.76, Math.min(0.76, raw * 1.25)) : raw * 0.85;
    envPts.push(`${x.toFixed(1)},${(108 - clipped * 62).toFixed(1)}`);
  }

  return (
    <div className="fqv">
      <div className="fqv__bar">
        {!is74 && (
          <label className="fqv__slider">
            <span><i>R</i><sub>2</sub> = {r2} kΩ</span>
            <input
              type="range"
              min={0}
              max={100}
              step={2}
              value={r2}
              onChange={(e) => setR2(Number(e.target.value))}
              aria-label="调节同轴双联电阻"
            />
          </label>
        )}
        <label className="fqv__slider">
          <span>
            {is74 ? (
              <><i>R</i><sub>f</sub> = {rw.toFixed(1)} kΩ</>
            ) : (
              <><i>R</i>&apos;<sub>w</sub> = {rw.toFixed(1)} kΩ</>
            )}
          </span>
          <input
            type="range"
            min={0.5}
            max={5.1}
            step={0.1}
            value={rw}
            onChange={(e) => setRw(Number(e.target.value))}
            aria-label="调节反馈电阻判断起振"
          />
        </label>
      </div>

      <svg viewBox="0 0 580 210" className="fqv__svg" role="img" aria-label="文氏电桥选频幅频相频曲线与起振波形">
        <text x="16" y="17" fontSize="11" fontWeight="700" fill="var(--color-text)">选频网络 |F(f)| 与相移 φ_F(f)</text>
        <line x1="44" y1="176" x2="286" y2="176" stroke="var(--color-text)" strokeWidth="1.2" />
        <line x1="44" y1="176" x2="44" y2="28" stroke="var(--color-text)" strokeWidth="1.2" />
        <line x1="161" y1="32" x2="161" y2="176" stroke="var(--color-gold-accent)" strokeWidth="1.2" strokeDasharray="3 3" />
        <polyline points={magPts.join(' ')} fill="none" stroke="var(--color-gold-accent)" strokeWidth="2.3" />
        <polyline points={phPts.join(' ')} fill="none" stroke="var(--color-text-3)" strokeWidth="1.5" strokeDasharray="4 3" />
        <circle cx="161" cy={176 - (1 / 3 / 0.38) * 134} r="4.5" fill="var(--color-gold-accent)" />
        <text x="169" y="54" fontSize="10" fontWeight="700" fill="var(--color-gold-accent)">|F|_max = 1/3, φ = 0°</text>
        <text x="161" y="193" fontSize="10" fontWeight="700" textAnchor="middle" fill="var(--color-text)">
          f₀ = {f0 >= 1000 ? `${(f0 / 1000).toFixed(2)} kHz` : `${f0.toFixed(1)} Hz`}
        </text>

        <line x1="306" y1="16" x2="306" y2="196" stroke="var(--color-border)" strokeWidth="1" />

        <text x="330" y="17" fontSize="11" fontWeight="700" fill="var(--color-text)">
          起振判断 · A_uf = {auf.toFixed(2)} {canStart ? '> 3 可起振' : '≤ 3 停振'}
        </text>
        <line x1="330" y1="108" x2="562" y2="108" stroke="var(--color-border-strong)" strokeWidth="1" strokeDasharray="3 3" />
        <polyline
          points={envPts.join(' ')}
          fill="none"
          stroke={!canStart ? 'var(--color-error)' : auf > 3.35 ? 'var(--color-warning)' : 'var(--color-gold-accent)'}
          strokeWidth="2.1"
        />
        <text x="330" y="194" fontSize="10" fill="var(--color-text-2)">
          {!canStart
            ? '增益不足 3，振荡衰减停振'
            : auf > 3.35
              ? '增益过高，无稳幅元件时波形顶部削波'
              : '略大于临界值 3，稳定起振且正弦度良好'}
        </text>
      </svg>

      <div className="fqv__readout num">
        <span><i>R</i><sub>eff</sub> = <strong>{rEff} kΩ</strong></span>
        <span><i>f</i><sub>0</sub> = <strong>{f0 >= 1000 ? `${(f0 / 1000).toFixed(2)} kHz` : `${f0.toFixed(1)} Hz`}</strong></span>
        <span><i>A</i><sub>uf</sub> = <strong>{auf.toFixed(2)}</strong></span>
        <span>临界下限 <strong>2.0 kΩ</strong></span>
      </div>
    </div>
  );
}

/* ========================================================================== */
/* Bespoke Visual 5: 习题 7-13 · 方波-三角波-PWM 占空比同步波形                */
/* ========================================================================== */
function Ex713PwmVisual() {
  const [ui, setUi] = useState<number>(2.5);
  const um = 9; // +-9 V triangular wave
  const duty = Math.max(0.05, Math.min(0.95, (um + ui) / (2 * um)));

  const sqPts: string[] = [];
  const triPts: string[] = [];
  const pwmPts: string[] = [];

  for (let i = 0; i <= 160; i += 1) {
    const t = (i / 160) * 2; // 2 full periods
    const x = 58 + (i / 160) * 498;
    const phase = t % 1;
    // u_O2 square: +12 on [0, 0.5), -12 on [0.5, 1)
    const uo2 = phase < 0.5 ? 12 : -12;
    // u_O1 inverted integral of u_O2: falls from +9 to -9 on [0, 0.5), rises from -9 to +9 on [0.5, 1)
    const uo1 = phase < 0.5 ? 9 - 36 * phase : -9 + 36 * (phase - 0.5);
    // u_O3 PWM: +12 when u_I > u_O1, -12 otherwise
    const uo3 = ui > uo1 ? 12 : -12;

    sqPts.push(`${x.toFixed(1)},${(48 - (uo2 / 12) * 18).toFixed(1)}`);
    triPts.push(`${x.toFixed(1)},${(112 - (uo1 / 9) * 24).toFixed(1)}`);
    pwmPts.push(`${x.toFixed(1)},${(176 - (uo3 / 12) * 18).toFixed(1)}`);
  }

  const yUi = 112 - (ui / 9) * 24;

  return (
    <div className="fqv">
      <div className="fqv__bar">
        <label className="fqv__slider">
          <span>控制电压 <i>u</i><sub>I</sub> = {ui >= 0 ? `+${ui.toFixed(1)}` : ui.toFixed(1)} V</span>
          <input
            type="range"
            min={-8}
            max={8}
            step={0.5}
            value={ui}
            onChange={(e) => setUi(Number(e.target.value))}
            aria-label="调节 PWM 控制电压"
          />
        </label>
        <button type="button" className="fqv__chip" onClick={() => setUi(2.5)}>
          题设 2.5 V
        </button>
      </div>

      <svg viewBox="0 0 580 212" className="fqv__svg" role="img" aria-label="习题 7-13 方波、三角波与 PWM 脉宽调制三通道同步波形">
        {/* Track 1: u_O2 */}
        <text x="12" y="52" fontSize="10.5" fontWeight="700" fill="var(--color-text)">u_O2</text>
        <line x1="56" y1="48" x2="560" y2="48" stroke="var(--color-border)" strokeWidth="1" strokeDasharray="3 3" />
        <polyline points={sqPts.join(' ')} fill="none" stroke="var(--color-text-2)" strokeWidth="1.8" />
        <text x="58" y="24" fontSize="9.5" fill="var(--color-text-3)">方波 ±12 V</text>

        {/* Track 2: u_O1 + u_I slicing line */}
        <text x="12" y="116" fontSize="10.5" fontWeight="700" fill="var(--color-text)">u_O1</text>
        <line x1="56" y1="112" x2="560" y2="112" stroke="var(--color-border)" strokeWidth="1" strokeDasharray="3 3" />
        <polyline points={triPts.join(' ')} fill="none" stroke="var(--color-text)" strokeWidth="2" />
        <line x1="56" y1={yUi} x2="560" y2={yUi} stroke="var(--color-gold-accent)" strokeWidth="1.6" strokeDasharray="5 3" />
        <text x="58" y="84" fontSize="9.5" fill="var(--color-gold-accent)">三角波 ±9 V 被水平线 u_I 截切</text>

        {/* Track 3: u_O3 PWM */}
        <text x="12" y="180" fontSize="10.5" fontWeight="700" fill="var(--color-gold-accent)">u_O3</text>
        <line x1="56" y1="176" x2="560" y2="176" stroke="var(--color-border)" strokeWidth="1" strokeDasharray="3 3" />
        <polyline points={pwmPts.join(' ')} fill="none" stroke="var(--color-gold-accent)" strokeWidth="2.3" />
        <text x="58" y="152" fontSize="9.5" fill="var(--color-text-3)">PWM 输出 ±12 V · u_I 越大正脉宽越宽</text>
      </svg>

      <div className="fqv__readout num">
        <span>三角波峰值 <strong>±9 V</strong></span>
        <span>占空比 D = <strong>{(duty * 100).toFixed(1)}%</strong></span>
        <span>关系式 <strong>D = 0.5 + u_I / 18</strong></span>
      </div>
    </div>
  );
}

/* ========================================================================== */
/* Bespoke Visual 6: 习题 3-10 · JFET 平方律求 Q 点与剔除伪根                  */
/* ========================================================================== */
function Ex310JfetRootVisual() {
  const [rs, setRs] = useState<number>(2.0); // kOhm
  const idss = 4.5; // mA
  const uoff = -3.0; // V
  const ugq = 3.0; // 18 * 100 / 600 = 3 V

  // Solve id = idss * (1 - (ugq - id * rs)/uoff)^2
  // Let ugs = ugq - id * rs => id = (ugq - ugs)/rs = idss * (1 - ugs/uoff)^2
  // (idss / uoff^2) ugs^2 + (-2*idss/uoff + 1/rs) ugs + (idss - ugq/rs) = 0
  const a = idss / (uoff * uoff); // 0.5
  const b = (-2 * idss) / uoff + 1 / rs; // 3 + 1/rs
  const c = idss - ugq / rs;
  const disc = Math.max(0, b * b - 4 * a * c);
  const r1 = (-b + Math.sqrt(disc)) / (2 * a); // physical root in (-3, 0)
  const r2 = (-b - Math.sqrt(disc)) / (2 * a); // spurious root < -3
  const id1 = (ugq - r1) / rs;
  const id2 = (ugq - r2) / rs;
  const gm = (-2 * idss / uoff) * (1 - r1 / uoff);

  // Map u_GS in [-6.5, 3.5] -> x in [38, 540], i_D in [0, 6] -> y in [182, 28]
  const mx = (u: number) => 38 + ((u + 6.5) / 10) * 502;
  const my = (id: number) => 182 - (Math.max(0, Math.min(6, id)) / 6) * 154;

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

  return (
    <div className="fqv">
      <div className="fqv__bar">
        <label className="fqv__slider">
          <span>源极电阻 <i>R</i><sub>s</sub> = {rs.toFixed(1)} kΩ</span>
          <input
            type="range"
            min={1.0}
            max={4.0}
            step={0.2}
            value={rs}
            onChange={(e) => setRs(Number(e.target.value))}
            aria-label="调节源极电阻观察双根变化"
          />
        </label>
        <button type="button" className="fqv__chip" onClick={() => setRs(2.0)}>
          题设 2 kΩ
        </button>
      </div>

      <svg viewBox="0 0 580 212" className="fqv__svg" role="img" aria-label="习题 3-10 转移特性曲线与偏置直线双交点去伪根图示">
        {/* Valid region highlight */}
        <rect x={mx(-3)} y="28" width={mx(0) - mx(-3)} height="154" fill="var(--color-gold-soft)" opacity="0.45" />
        <line x1="34" y1="182" x2="554" y2="182" stroke="var(--color-text)" strokeWidth="1.2" />
        <line x1={mx(0)} y1="188" x2={mx(0)} y2="24" stroke="var(--color-text)" strokeWidth="1.2" />

        {/* Dashed spurious left parabola branch */}
        <polyline points={fakePts.join(' ')} fill="none" stroke="var(--color-text-3)" strokeWidth="1.4" strokeDasharray="4 3" />
        {/* Solid physical transfer curve */}
        <polyline points={validPts.join(' ')} fill="none" stroke="var(--color-text)" strokeWidth="2.2" />
        {/* Bias load line u_GS = U_GQ - i_D R_s */}
        <line x1={mx(ugq)} y1={my(0)} x2={mx(ugq - 5.6 * rs)} y2={my(5.6)} stroke="var(--color-gold-accent)" strokeWidth="1.9" />

        {/* Spurious root */}
        {r2 >= -6.4 && id2 <= 5.9 && (
          <g>
            <circle cx={mx(r2)} cy={my(id2)} r="4.5" fill="var(--color-surface)" stroke="var(--color-error)" strokeWidth="1.8" />
            <text x={mx(r2) - 4} y={my(id2) - 9} fontSize="10" fontWeight="600" textAnchor="end" fill="var(--color-error)">
              伪根 {r2.toFixed(2)}V 舍去
            </text>
          </g>
        )}

        {/* Valid physical root Q */}
        <circle cx={mx(r1)} cy={my(id1)} r="5.2" fill="var(--color-gold-accent)" stroke="var(--color-surface)" strokeWidth="1.5" />
        <text x={mx(r1) + 8} y={my(id1) - 8} fontSize="11" fontWeight="700" fill="var(--color-gold-ink)">
          合法根 Q ({r1.toFixed(2)}V, {id1.toFixed(2)}mA)
        </text>

        <text x={mx(-3)} y="198" fontSize="9.5" textAnchor="middle" fill="var(--color-text-2)">U_GS(off) = -3V</text>
        <text x={mx(0)} y="198" fontSize="9.5" textAnchor="middle" fill="var(--color-text-2)">0</text>
        <text x={mx(3)} y="198" fontSize="9.5" textAnchor="middle" fill="var(--color-text-2)">U_GQ = +3V</text>
        <text x={mx(-1.5)} y="43" fontSize="10" fontWeight="600" textAnchor="middle" fill="var(--color-gold-ink)">
          合法区间 (-3V, 0V)
        </text>
      </svg>

      <div className="fqv__readout num">
        <span><i>U</i><sub>GSQ</sub> = <strong>{r1.toFixed(2)} V</strong></span>
        <span><i>I</i><sub>DQ</sub> = <strong>{id1.toFixed(2)} mA</strong></span>
        <span>跨导 <i>g</i><sub>m</sub> = <strong>{gm.toFixed(2)} mS</strong></span>
      </div>
    </div>
  );
}

/* ========================================================================== */
/* Unified Dispatcher: Bespoke visuals for flagship problems + clean fallback */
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

  // Clean borderless fallback using the 29-family engine in bare single-view mode
  const spec = analyzeQuestionVisuals(question);
  return (
    <div className="fqv fqv--engine">
      <QuestionVisualStudio key={question.id} question={question} bare />
      <div className="fqv__readout">
        <span>{spec.familyLabel}</span>
        {spec.equivModel.gainFormula && <span>{spec.equivModel.gainFormula}</span>}
      </div>
    </div>
  );
}
