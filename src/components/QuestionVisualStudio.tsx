import { useMemo, useState } from 'react';
import { Activity, Cpu, GitBranch, Grid2x2, Layers, SlidersHorizontal } from 'lucide-react';
import {
  analyzeQuestionVisuals,
  type EquivModelSpec,
  type FlowStepNode,
  type MagnitudeBarItem,
  type QuestionVisualSpec,
  type SignalFlowSpec,
  type VisualQuestionInput,
} from '../utils/questionVisualAnalyzer';
import { RichInline } from './RichExamContent';

type VisualTabId = 'curve' | 'flow' | 'equiv' | 'metrics';

interface QuestionVisualStudioProps {
  question: VisualQuestionInput;
  compact?: boolean;
  bare?: boolean;
}

/* -------------------------------------------------------------------------- */
/* 1. Interactive Curve + Synchronized Dual-Trace Oscilloscope                */
/* -------------------------------------------------------------------------- */

function CurveAndWavePanel({ spec }: { spec: QuestionVisualSpec }) {
  const { curveKind, family, params } = spec;

  // Shared interactive slider states (seeded from extracted question params)
  const initV = params.vcc ?? 12;
  const initRc = params.rc ?? 3;
  const initBeta = params.beta ?? 50;
  const initIbq = params.icq ? Math.round((params.icq * 1000) / initBeta) : 40;
  const [ibq, setIbq] = useState<number>(Math.max(10, Math.min(80, initIbq)));
  const [fetSlider, setFetSlider] = useState<number>(
    family === 'fet_emos' ? 4.2 : family === 'fet_dmos' ? -0.5 : -1.8,
  );
  const [diodeUs, setDiodeUs] = useState<number>(params.vcc ? Math.min(12, Math.max(2, params.vcc)) : 6);
  const [fbDepth, setFbDepth] = useState<number>(10); // 1 + AF
  const [compRatio, setCompRatio] = useState<number>(0.35); // R1 / (R1 + R2)
  const [oscR, setOscR] = useState<number>(16); // kOhm
  const [oclRatio, setOclRatio] = useState<number>(0.64); // Uom / VCC
  const [psuTau, setPsuTau] = useState<number>(40); // RLC in ms
  const [diffRe, setDiffRe] = useState<number>(20); // kOhm

  if (curveKind === 'bjt_loadline') {
    const vcc = Math.max(6, Math.min(24, initV));
    const rc = Math.max(1, Math.min(10, initRc));
    const beta = Math.max(20, Math.min(150, initBeta));
    const icMax = vcc / rc; // mA
    const icq = Math.min(icMax * 0.96, (beta * ibq) / 1000);
    const uceq = Math.max(0.3, vcc - icq * rc);
    const rl = params.rl ?? rc;
    const rlEff = (rc * rl) / (rc + rl);
    const icAcMax = icq + uceq / rlEff;
    const uceAcMax = uceq + icq * rlEff;

    const clipSat = uceq < vcc * 0.24;
    const clipCut = uceq > vcc * 0.78;
    const stateText = clipSat ? '趋近饱和区 · 底部削波风险' : clipCut ? '趋近截止区 · 顶部削波风险' : '线性放大区 · 动态余量均衡';

    // Map coordinates: x in [50, 310] for U_CE in [0, vcc], y in [180, 26] for I_C in [0, icMax * 1.15]
    const yMaxVal = icMax * 1.15;
    const mx = (u: number) => 50 + (Math.max(0, Math.min(vcc, u)) / vcc) * 255;
    const my = (i: number) => 180 - (Math.max(0, Math.min(yMaxVal, i)) / yMaxVal) * 150;
    const qx = mx(uceq);
    const qy = my(icq);

    // Synchronized output waveform
    const waveIn: string[] = [];
    const waveOut: string[] = [];
    const inv = family === 'bjt_ce' || family === 'bjt_distortion' ? -1 : 1;
    const swing = vcc * 0.34;
    for (let k = 0; k <= 90; k += 1) {
      const t = k / 90;
      const x = 358 + t * 246;
      const s = Math.sin(t * Math.PI * 4);
      const yIn = 104 - s * 28;
      const rawUce = uceq + inv * s * swing;
      const clippedUce = Math.max(0.3, Math.min(vcc, rawUce));
      const acOut = clippedUce - uceq;
      const yOut = 104 - (acOut / swing) * 46;
      waveIn.push(`${x.toFixed(1)},${yIn.toFixed(1)}`);
      waveOut.push(`${x.toFixed(1)},${yOut.toFixed(1)}`);
    }

    return (
      <div className="qviz-panel">
        <div className="qviz-controls">
          <label className="qviz-slider-label">
            <span>拖动基极静态电流 I_BQ：</span>
            <strong>{ibq} μA</strong>
            <input
              type="range"
              min={10}
              max={80}
              step={2}
              value={ibq}
              onChange={(e) => setIbq(Number(e.target.value))}
            />
          </label>
          <span className={`qviz-status ${clipSat || clipCut ? 'qviz-status--warn' : 'qviz-status--ok'}`}>
            {stateText}
          </span>
        </div>
        <svg viewBox="0 0 640 218" className="qviz-svg" role="img" aria-label="BJT 输出特性负载线与同步输出波形">
          <rect x="0" y="0" width="640" height="218" fill="var(--color-surface)" />
          {/* Left: Output Characteristics + DC/AC Load Line */}
          <rect x="12" y="10" width="318" height="198" fill="var(--color-surface-2)" stroke="var(--color-border)" strokeWidth="1" />
          {/* Saturation & cutoff zones */}
          <rect x="50" y="26" width="22" height="154" fill="var(--color-error-soft)" opacity="0.7" />
          <rect x="50" y="164" width="255" height="16" fill="var(--color-warning-soft)" opacity="0.6" />
          {/* Axes */}
          <line x1="50" y1="180" x2="314" y2="180" stroke="var(--color-text)" strokeWidth="1.3" />
          <line x1="50" y1="180" x2="50" y2="20" stroke="var(--color-text)" strokeWidth="1.3" />
          <text x="294" y="196" fontSize="10.5" fill="var(--color-text-2)">u_CE (V)</text>
          <text x="18" y="30" fontSize="10.5" fill="var(--color-text-2)">i_C</text>
          {/* Family of IB curves */}
          {[0.2, 0.4, 0.6, 0.8].map((frac, idx) => {
            const icLev = icMax * frac;
            const y = my(icLev);
            return (
              <path
                key={idx}
                d={`M 50 180 Q 60 ${y} 76 ${y} L 304 ${y - 4}`}
                fill="none"
                stroke="var(--color-border-strong)"
                strokeWidth="1"
              />
            );
          })}
          {/* DC Load Line */}
          <line x1={mx(0)} y1={my(icMax)} x2={mx(vcc)} y2={my(0)} stroke="var(--color-text)" strokeWidth="1.8" />
          {/* AC Load Line */}
          <line
            x1={mx(Math.max(0, uceq - (yMaxVal - icq) * rlEff))}
            y1={my(Math.min(yMaxVal, icAcMax))}
            x2={mx(Math.min(vcc, uceAcMax))}
            y2={my(Math.max(0, icq - (Math.min(vcc, uceAcMax) - uceq) / rlEff))}
            stroke="var(--color-gold-accent)"
            strokeWidth="1.7"
            strokeDasharray="5 3"
          />
          {/* Q-Point */}
          <line x1={qx} y1={qy} x2={qx} y2="180" stroke="var(--color-gold-accent)" strokeWidth="1" strokeDasharray="3 2" />
          <line x1="50" y1={qy} x2={qx} y2={qy} stroke="var(--color-gold-accent)" strokeWidth="1" strokeDasharray="3 2" />
          <circle cx={qx} cy={qy} r="4.5" fill="var(--color-gold-accent)" stroke="var(--color-surface)" strokeWidth="1.4" />
          <text x={Math.min(242, qx + 7)} y={Math.max(38, qy - 8)} fontSize="11" fontWeight="700" fill="var(--color-text)">
            Q({uceq.toFixed(1)}V, {icq.toFixed(2)}mA)
          </text>
          <text x="58" y="39" fontSize="9.5" fill="var(--color-error)">饱和区</text>
          <text x="260" y="175" fontSize="9.5" fill="var(--color-warning)">截止区</text>
          <text x="155" y="24" fontSize="10" fill="var(--color-text-2)">实线直流负载线 · 虚线交流负载线</text>

          {/* Right: Dual-Trace Oscilloscope */}
          <rect x="342" y="10" width="286" height="198" fill="var(--color-surface-2)" stroke="var(--color-border)" strokeWidth="1" />
          <text x="356" y="28" fontSize="11" fontWeight="700" fill="var(--color-text)">
            同步波形对照 · {inv < 0 ? '180° 反相' : '0° 同相'}
          </text>
          <line x1="354" y1="104" x2="612" y2="104" stroke="var(--color-border-strong)" strokeWidth="1" strokeDasharray="3 3" />
          <polyline points={waveIn.join(' ')} fill="none" stroke="var(--color-text-3)" strokeWidth="1.4" strokeDasharray="4 3" />
          <polyline
            points={waveOut.join(' ')}
            fill="none"
            stroke={clipSat || clipCut ? 'var(--color-error)' : 'var(--color-gold-accent)'}
            strokeWidth="2.3"
          />
          <text x="356" y="182" fontSize="10" fill="var(--color-text-3)">虚线：输入 ui(t)</text>
          <text x="356" y="197" fontSize="10" fontWeight="600" fill={clipSat || clipCut ? 'var(--color-error)' : 'var(--color-gold-accent)'}>
            实线：输出 uo(t) {clipSat ? '· 出现饱和削底' : clipCut ? '· 出现截止削顶' : '· 线性无失真'}
          </text>
        </svg>
      </div>
    );
  }

  if (curveKind === 'fet_transfer') {
    const isEmos = family === 'fet_emos';
    const isDmos = family === 'fet_dmos';
    const uTh = params.ugsTh ?? 2.0;
    const uOff = params.ugsOff ?? -4.0;
    const idss = params.idss ?? 8.0;
    const uMin = isEmos ? 0 : uOff;
    const uMax = isEmos ? 6 : isDmos ? 2 : 0;
    const uq = Math.max(uMin + 0.3, Math.min(uMax - 0.1, fetSlider));

    const calcId = (u: number) => {
      if (isEmos) return u <= uTh ? 0 : 0.65 * (u - uTh) * (u - uTh);
      return u <= uOff ? 0 : idss * Math.pow(1 - u / uOff, 2);
    };
    const idq = calcId(uq);
    const gmCalc = isEmos
      ? uq <= uTh
        ? 0
        : 1.3 * (uq - uTh)
      : uq <= uOff
        ? 0
        : (-2 * idss) / uOff * (1 - uq / uOff);

    const maxId = Math.max(calcId(uMax), idss, 6) * 1.15;
    const xOrigin = isEmos ? 54 : isDmos ? 225 : 292;
    const xSpan = 240;
    const mapX = (u: number) => {
      if (isEmos) return xOrigin + (u / 6) * xSpan;
      if (isDmos) return xOrigin + (u / 6) * xSpan;
      return xOrigin + (u / Math.abs(uOff)) * 226;
    };
    const mapY = (id: number) => 178 - (Math.min(maxId, id) / maxId) * 144;

    const curvePts: string[] = [];
    for (let i = 0; i <= 60; i += 1) {
      const u = uMin + (i / 60) * (uMax - uMin);
      curvePts.push(`${mapX(u).toFixed(1)},${mapY(calcId(u)).toFixed(1)}`);
    }

    const qx = mapX(uq);
    const qy = mapY(idq);

    // Output wave (CD in-phase vs CS inverted)
    const inv = family === 'fet_cd' ? 1 : -1;
    const wIn: string[] = [];
    const wOut: string[] = [];
    for (let i = 0; i <= 80; i += 1) {
      const t = i / 80;
      const x = 358 + t * 246;
      const s = Math.sin(t * Math.PI * 4);
      wIn.push(`${x.toFixed(1)},${(104 - s * 28).toFixed(1)}`);
      wOut.push(`${x.toFixed(1)},${(104 - inv * s * (family === 'fet_cd' ? 24 : 44)).toFixed(1)}`);
    }

    return (
      <div className="qviz-panel">
        <div className="qviz-controls">
          <label className="qviz-slider-label">
            <span>拖动栅源电压 U_GSQ：</span>
            <strong>{uq.toFixed(2)} V</strong>
            <input
              type="range"
              min={isEmos ? uTh + 0.3 : uOff + 0.4}
              max={isEmos ? 5.6 : isDmos ? 1.6 : -0.2}
              step={0.1}
              value={uq}
              onChange={(e) => setFetSlider(Number(e.target.value))}
            />
          </label>
          <span className="qviz-status qviz-status--ok">
            I_DQ = {idq.toFixed(2)} mA · 跨导 g_m = {gmCalc.toFixed(2)} mS
          </span>
        </div>
        <svg viewBox="0 0 640 218" className="qviz-svg" role="img" aria-label="场效应管转移特性曲线与同步相位波形">
          <rect x="0" y="0" width="640" height="218" fill="var(--color-surface)" />
          <rect x="12" y="10" width="318" height="198" fill="var(--color-surface-2)" stroke="var(--color-border)" strokeWidth="1" />
          <line x1="42" y1="178" x2="316" y2="178" stroke="var(--color-text)" strokeWidth="1.2" />
          <line x1={xOrigin} y1="184" x2={xOrigin} y2="24" stroke="var(--color-text)" strokeWidth="1.2" />
          <text x="276" y="196" fontSize="10" fill="var(--color-text-2)">u_GS (V)</text>
          <text x={xOrigin - 24} y="32" fontSize="10" fill="var(--color-text-2)">i_D</text>
          <polyline points={curvePts.join(' ')} fill="none" stroke="var(--color-text)" strokeWidth="2.1" />
          {/* Tangent slope line at Q */}
          <line
            x1={Math.max(46, qx - 28)}
            y1={Math.min(176, qy + gmCalc * 8)}
            x2={Math.min(312, qx + 28)}
            y2={Math.max(26, qy - gmCalc * 8)}
            stroke="var(--color-gold-accent)"
            strokeWidth="1.6"
            strokeDasharray="4 2"
          />
          <circle cx={qx} cy={qy} r="4.5" fill="var(--color-gold-accent)" stroke="var(--color-surface)" strokeWidth="1.3" />
          <text x="24" y="28" fontSize="10.5" fontWeight="700" fill="var(--color-text)">
            {isEmos ? '增强型 NMOS 转移特性' : isDmos ? '耗尽型 NMOS 转移特性' : 'N 沟道 JFET 平方律曲线'}
          </text>
          <text x="24" y="45" fontSize="9.8" fill="var(--color-gold-accent)">
            切线斜率 = 跨导 g_m = ∂i_D / ∂u_GS
          </text>

          <rect x="342" y="10" width="286" height="198" fill="var(--color-surface-2)" stroke="var(--color-border)" strokeWidth="1" />
          <text x="356" y="28" fontSize="11" fontWeight="700" fill="var(--color-text)">
            {family === 'fet_cd' ? '共漏源极跟随 · 0° 同相输出' : '共源放大 · 180° 反相输出'}
          </text>
          <line x1="354" y1="104" x2="612" y2="104" stroke="var(--color-border-strong)" strokeWidth="1" strokeDasharray="3 3" />
          <polyline points={wIn.join(' ')} fill="none" stroke="var(--color-text-3)" strokeWidth="1.4" strokeDasharray="4 3" />
          <polyline points={wOut.join(' ')} fill="none" stroke="var(--color-gold-accent)" strokeWidth="2.3" />
          <text x="356" y="182" fontSize="10" fill="var(--color-text-3)">虚线：栅极输入 ui(t)</text>
          <text x="356" y="197" fontSize="10" fontWeight="600" fill="var(--color-gold-accent)">
            实线：{family === 'fet_cd' ? '源极输出 uo(t) 同相跟随 (0 < Au < 1)' : '漏极输出 uo(t) 反相放大 (-gmR\'L)'}
          </text>
        </svg>
      </div>
    );
  }

  if (curveKind === 'fb_impact' && spec.feedbackImpact) {
    const fb = spec.feedbackImpact;
    const depth = fbDepth;
    const quadrants = [
      { idx: 0, title: '电压串联', sub: 'Rif ↑ · Rof ↓ · 稳压', x: 24, y: 42 },
      { idx: 1, title: '电压并联', sub: 'Rif ↓ · Rof ↓ · 稳压', x: 170, y: 42 },
      { idx: 2, title: '电流串联', sub: 'Rif ↑ · Rof ↑ · 恒流', x: 24, y: 122 },
      { idx: 3, title: '电流并联', sub: 'Rif ↓ · Rof ↑ · 恒流', x: 170, y: 122 },
    ];

    return (
      <div className="qviz-panel">
        <div className="qviz-controls">
          <label className="qviz-slider-label">
            <span>拖动反馈深度 (1 + AF)：</span>
            <strong>{depth} 倍</strong>
            <input
              type="range"
              min={2}
              max={30}
              step={1}
              value={depth}
              onChange={(e) => setFbDepth(Number(e.target.value))}
            />
          </label>
          <span className={`qviz-status ${fb.isPositive ? 'qviz-status--warn' : 'qviz-status--ok'}`}>
            {fb.topologyName} · 闭环相对误差缩至 {(100 / depth).toFixed(1)}%
          </span>
        </div>
        <svg viewBox="0 0 640 220" className="qviz-svg" role="img" aria-label="负反馈四组态矩阵与六项性能影响图">
          <rect x="0" y="0" width="640" height="220" fill="var(--color-surface)" />
          {/* Left: 2x2 Quadrant Matrix */}
          <rect x="12" y="10" width="314" height="200" fill="var(--color-surface-2)" stroke="var(--color-border)" strokeWidth="1" />
          <text x="24" y="30" fontSize="11" fontWeight="700" fill="var(--color-text)">
            四组态定位矩阵 · 取样 × 比较
          </text>
          {quadrants.map((qd) => {
            const active = !fb.isPositive && qd.idx === fb.quadrant;
            return (
              <g key={qd.idx}>
                <rect
                  x={qd.x}
                  y={qd.y}
                  width="138"
                  height="70"
                  fill={active ? 'var(--color-gold-soft)' : 'var(--color-surface)'}
                  stroke={active ? 'var(--color-gold-accent)' : 'var(--color-border)'}
                  strokeWidth={active ? '2' : '1'}
                />
                <text x={qd.x + 10} y={qd.y + 26} fontSize="12" fontWeight="700" fill="var(--color-text)">
                  {qd.title}
                </text>
                <text x={qd.x + 10} y={qd.y + 46} fontSize="10" fill={active ? 'var(--color-gold-ink)' : 'var(--color-text-3)'}>
                  {qd.sub}
                </text>
                {active && (
                  <text x={qd.x + 10} y={qd.y + 62} fontSize="9.5" fontWeight="700" fill="var(--color-gold-accent)">
                    ★ 当前题目匹配组态
                  </text>
                )}
              </g>
            );
          })}

          {/* Right: 6-Metric Dynamic Bar Shifts */}
          <rect x="338" y="10" width="290" height="200" fill="var(--color-surface-2)" stroke="var(--color-border)" strokeWidth="1" />
          <text x="350" y="30" fontSize="11" fontWeight="700" fill="var(--color-text)">
            性能变换方向 · 深度 {depth}×
          </text>
          {fb.metrics.map((m, idx) => {
            const y = 44 + idx * 27;
            const scale =
              m.direction === 'up'
                ? Math.min(1, 0.35 + (depth / 30) * 0.65)
                : m.direction === 'down'
                  ? Math.max(0.12, 0.72 - (depth / 30) * 0.56)
                  : 0.55;
            const fill =
              m.direction === 'up'
                ? 'var(--color-success)'
                : m.direction === 'down'
                  ? 'var(--color-gold-accent)'
                  : 'var(--color-text-3)';
            return (
              <g key={m.name}>
                <text x="350" y={y + 12} fontSize="10.2" fill="var(--color-text)">
                  {m.name}
                </text>
                <rect x="442" y={y + 3} width="104" height="11" fill="var(--color-surface)" stroke="var(--color-border)" strokeWidth="0.8" />
                <rect x="442" y={y + 3} width={Math.round(104 * scale)} height="11" fill={fill} />
                <text x="552" y={y + 12} fontSize="9.5" fontWeight="600" fill={fill}>
                  {m.direction === 'up' ? '↑ ' : m.direction === 'down' ? '↓ ' : '· '}
                  {m.factor}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    );
  }

  if (curveKind === 'opamp_vtc') {
    const isHyst = family === 'opamp_comp_hyst';
    const isSingle = family === 'opamp_comp_single';
    const uz = params.uz ?? 6;
    const ut = isHyst ? +(uz * compRatio).toFixed(2) : 0;
    const mapX = (u: number) => 170 + (u / 8) * 124;
    const mapY = (u: number) => 108 - (u / 8) * 72;

    // Synchronized wave on right
    const wIn: string[] = [];
    const wOut: string[] = [];
    let stateHigh = true;
    for (let i = 0; i <= 100; i += 1) {
      const t = i / 100;
      const x = 356 + t * 250;
      const ui = 5.5 * Math.sin(t * Math.PI * 3);
      wIn.push(`${x.toFixed(1)},${(108 - (ui / 8) * 62).toFixed(1)}`);
      let uo: number;
      if (isHyst) {
        if (stateHigh && ui >= ut) stateHigh = false;
        if (!stateHigh && ui <= -ut) stateHigh = true;
        uo = stateHigh ? uz : -uz;
      } else if (isSingle) {
        uo = ui >= 0 ? -uz : uz;
      } else {
        const gain = params.inverting ? -1.5 : 1.5;
        uo = Math.max(-uz, Math.min(uz, gain * ui));
      }
      wOut.push(`${x.toFixed(1)},${(108 - (uo / 8) * 62).toFixed(1)}`);
    }

    return (
      <div className="qviz-panel">
        <div className="qviz-controls">
          <label className="qviz-slider-label">
            <span>{isHyst ? '拖动反馈分压比 F = R1/(R1+R2)：' : '拖动门限 / 比例参考：'}</span>
            <strong>{isHyst ? `${compRatio.toFixed(2)} (UT = ±${ut} V)` : `UZ = ±${uz} V`}</strong>
            <input
              type="range"
              min={0.15}
              max={0.65}
              step={0.05}
              value={compRatio}
              onChange={(e) => setCompRatio(Number(e.target.value))}
            />
          </label>
          <span className="qviz-status qviz-status--ok">
            {isHyst ? `回差宽度 ΔUT = ${(2 * ut).toFixed(2)} V` : isSingle ? '单门限过零翻转' : '线性区受限于 ±UOM'}
          </span>
        </div>
        <svg viewBox="0 0 640 218" className="qviz-svg" role="img" aria-label="运放电压传输特性与输入输出波形">
          <rect x="0" y="0" width="640" height="218" fill="var(--color-surface)" />
          <rect x="12" y="10" width="318" height="198" fill="var(--color-surface-2)" stroke="var(--color-border)" strokeWidth="1" />
          <line x1="36" y1="108" x2="306" y2="108" stroke="var(--color-text)" strokeWidth="1.1" />
          <line x1="170" y1="192" x2="170" y2="26" stroke="var(--color-text)" strokeWidth="1.1" />
          <text x="278" y="122" fontSize="10" fill="var(--color-text-2)">u_I (V)</text>
          <text x="176" y="34" fontSize="10" fill="var(--color-text-2)">u_O (V)</text>
          {isHyst ? (
            <>
              <polyline
                points={`${mapX(-7.5)},${mapY(uz)} ${mapX(ut)},${mapY(uz)} ${mapX(ut)},${mapY(-uz)} ${mapX(7.5)},${mapY(-uz)}`}
                fill="none"
                stroke="var(--color-gold-accent)"
                strokeWidth="2.2"
              />
              <polyline
                points={`${mapX(7.5)},${mapY(-uz)} ${mapX(-ut)},${mapY(-uz)} ${mapX(-ut)},${mapY(uz)} ${mapX(-7.5)},${mapY(uz)}`}
                fill="none"
                stroke="var(--color-text)"
                strokeWidth="2.2"
                strokeDasharray="5 3"
              />
              <circle cx={mapX(ut)} cy="108" r="3.5" fill="var(--color-gold-accent)" />
              <circle cx={mapX(-ut)} cy="108" r="3.5" fill="var(--color-text)" />
              <text x={mapX(ut) + 4} y="102" fontSize="9.8" fill="var(--color-gold-accent)" fontWeight="700">UT+</text>
              <text x={mapX(-ut) - 24} y="122" fontSize="9.8" fill="var(--color-text)" fontWeight="700">UT-</text>
            </>
          ) : isSingle ? (
            <polyline
              points={`${mapX(-7.5)},${mapY(uz)} ${mapX(0)},${mapY(uz)} ${mapX(0)},${mapY(-uz)} ${mapX(7.5)},${mapY(-uz)}`}
              fill="none"
              stroke="var(--color-gold-accent)"
              strokeWidth="2.3"
            />
          ) : (
            <polyline
              points={`${mapX(-7.5)},${mapY(params.inverting ? uz : -uz)} ${mapX(-4)},${mapY(params.inverting ? uz : -uz)} ${mapX(4)},${mapY(params.inverting ? -uz : uz)} ${mapX(7.5)},${mapY(params.inverting ? -uz : uz)}`}
              fill="none"
              stroke="var(--color-gold-accent)"
              strokeWidth="2.3"
            />
          )}
          <text x="24" y="28" fontSize="10.5" fontWeight="700" fill="var(--color-text)">
            电压传输特性 u_O(u_I)
          </text>

          <rect x="342" y="10" width="286" height="198" fill="var(--color-surface-2)" stroke="var(--color-border)" strokeWidth="1" />
          <text x="356" y="28" fontSize="11" fontWeight="700" fill="var(--color-text)">
            时域波形响应对照
          </text>
          <line x1="354" y1="108" x2="612" y2="108" stroke="var(--color-border-strong)" strokeWidth="1" strokeDasharray="3 3" />
          {isHyst && (
            <>
              <line x1="354" y1={108 - (ut / 8) * 62} x2="612" y2={108 - (ut / 8) * 62} stroke="var(--color-gold-border)" strokeWidth="0.9" strokeDasharray="3 3" />
              <line x1="354" y1={108 + (ut / 8) * 62} x2="612" y2={108 + (ut / 8) * 62} stroke="var(--color-gold-border)" strokeWidth="0.9" strokeDasharray="3 3" />
            </>
          )}
          <polyline points={wIn.join(' ')} fill="none" stroke="var(--color-text-3)" strokeWidth="1.4" strokeDasharray="4 3" />
          <polyline points={wOut.join(' ')} fill="none" stroke="var(--color-gold-accent)" strokeWidth="2.2" />
          <text x="356" y="196" fontSize="10" fill="var(--color-text-2)">
            虚线：输入正弦 ui(t) · 实线：输出 uo(t)
          </text>
        </svg>
      </div>
    );
  }

  if (curveKind === 'osc_wien_bode' || curveKind === 'osc_nonsine_wave') {
    const isNonSine = curveKind === 'osc_nonsine_wave';
    const cUf = 0.01; // uF
    const f0 = 1 / (2 * Math.PI * oscR * 1e3 * cUf * 1e-6);

    const magPts: string[] = [];
    const phPts: string[] = [];
    for (let i = 0; i <= 80; i += 1) {
      const ratio = Math.pow(10, -1 + (i / 80) * 2); // f/f0 in [0.1, 10]
      const x = 44 + (i / 80) * 264;
      const denom = Math.sqrt(9 + Math.pow(ratio - 1 / ratio, 2));
      const fMag = 1 / denom; // peak 1/3 at ratio=1
      const yMag = 178 - (fMag / 0.38) * 136;
      const phiDeg = -Math.atan((ratio - 1 / ratio) / 3) * (180 / Math.PI);
      const yPh = 108 - (phiDeg / 90) * 64;
      magPts.push(`${x.toFixed(1)},${yMag.toFixed(1)}`);
      phPts.push(`${x.toFixed(1)},${yPh.toFixed(1)}`);
    }

    // Non-sine triangle + square wave
    const sqPts: string[] = [];
    const triPts: string[] = [];
    for (let i = 0; i <= 80; i += 1) {
      const t = i / 80;
      const x = 356 + t * 252;
      const cyc = (t * 2) % 1;
      const sq = cyc < 0.5 ? 1 : -1;
      const tri = cyc < 0.5 ? -1 + 4 * cyc : 3 - 4 * cyc;
      sqPts.push(`${x.toFixed(1)},${(108 - sq * 52).toFixed(1)}`);
      triPts.push(`${x.toFixed(1)},${(108 - tri * 34).toFixed(1)}`);
    }

    return (
      <div className="qviz-panel">
        <div className="qviz-controls">
          <label className="qviz-slider-label">
            <span>拖动选频 / 定时电阻 R (C = 0.01 μF)：</span>
            <strong>{oscR} kΩ</strong>
            <input
              type="range"
              min={4}
              max={40}
              step={1}
              value={oscR}
              onChange={(e) => setOscR(Number(e.target.value))}
            />
          </label>
          <span className="qviz-status qviz-status--ok">
            {isNonSine ? `周期 T ∝ RC · 对应频率量级 ~ ${Math.round(f0)} Hz` : `谐振频率 f0 = ${f0 >= 1000 ? `${(f0 / 1000).toFixed(2)} kHz` : `${Math.round(f0)} Hz`}`}
          </span>
        </div>
        <svg viewBox="0 0 640 218" className="qviz-svg" role="img" aria-label="选频特性与振荡波形图">
          <rect x="0" y="0" width="640" height="218" fill="var(--color-surface)" />
          <rect x="12" y="10" width="318" height="198" fill="var(--color-surface-2)" stroke="var(--color-border)" strokeWidth="1" />
          <line x1="44" y1="178" x2="312" y2="178" stroke="var(--color-text)" strokeWidth="1.2" />
          <line x1="44" y1="178" x2="44" y2="28" stroke="var(--color-text)" strokeWidth="1.2" />
          <line x1="176" y1="178" x2="176" y2="38" stroke="var(--color-gold-accent)" strokeWidth="1.2" strokeDasharray="4 3" />
          <polyline points={magPts.join(' ')} fill="none" stroke="var(--color-gold-accent)" strokeWidth="2.3" />
          <polyline points={phPts.join(' ')} fill="none" stroke="var(--color-text-3)" strokeWidth="1.5" strokeDasharray="4 3" />
          <circle cx="176" cy={178 - (1 / 3 / 0.38) * 136} r="4.5" fill="var(--color-gold-accent)" />
          <text x="24" y="26" fontSize="10.5" fontWeight="700" fill="var(--color-text)">
            RC 串并联选频特性 |F(f)| 与 φF(f)
          </text>
          <text x="182" y="54" fontSize="10" fontWeight="700" fill="var(--color-gold-accent)">
            f0 处 |F|=1/3, φF=0°
          </text>
          <text x="166" y="195" fontSize="10" fill="var(--color-text-2)">f0</text>

          <rect x="342" y="10" width="286" height="198" fill="var(--color-surface-2)" stroke="var(--color-border)" strokeWidth="1" />
          <text x="356" y="28" fontSize="11" fontWeight="700" fill="var(--color-text)">
            {isNonSine ? '方波 uO1 与三角波 uO2 同步波形' : '起振与等幅正弦输出波形'}
          </text>
          <line x1="354" y1="108" x2="614" y2="108" stroke="var(--color-border-strong)" strokeWidth="1" strokeDasharray="3 3" />
          {isNonSine ? (
            <>
              <polyline points={sqPts.join(' ')} fill="none" stroke="var(--color-gold-accent)" strokeWidth="2.1" />
              <polyline points={triPts.join(' ')} fill="none" stroke="var(--color-text)" strokeWidth="1.9" />
              <text x="356" y="196" fontSize="10" fill="var(--color-text-2)">金线：比较器方波 · 墨线：积分器三角波</text>
            </>
          ) : (
            <>
              <polyline
                points={Array.from({ length: 85 }, (_, i) => {
                  const t = i / 84;
                  const env = Math.min(1, 0.25 + t * 1.4);
                  const x = 356 + t * 252;
                  const y = 108 - env * 52 * Math.sin(t * Math.PI * 8);
                  return `${x.toFixed(1)},${y.toFixed(1)}`;
                }).join(' ')}
                fill="none"
                stroke="var(--color-gold-accent)"
                strokeWidth="2.2"
              />
              <text x="356" y="196" fontSize="10" fill="var(--color-text-2)">|AF| &gt; 1 起振建立，稳幅后 |AF| = 1 等幅输出</text>
            </>
          )}
        </svg>
      </div>
    );
  }

  if (curveKind === 'power_ocl_eff') {
    const vcc = params.vcc ?? 12;
    const rl = params.rl ?? 8;
    const k = oclRatio; // Uom / VCC in [0.1, 0.95]
    const pomMax = (vcc * vcc) / (2 * rl);
    const po = pomMax * k * k;
    const pv = (2 * vcc * (vcc * k)) / (Math.PI * rl);
    const pt = Math.max(0, pv - po);
    const eta = pv > 0 ? (po / pv) * 100 : 0;

    const etaPts: string[] = [];
    const ptPts: string[] = [];
    for (let i = 0; i <= 50; i += 1) {
      const r = i / 50;
      const x = 48 + r * 256;
      const eVal = (Math.PI / 4) * r; // up to 0.785
      const ptNorm = (4 / Math.PI) * r - r * r; // peak 0.405 at r = 2/pi
      etaPts.push(`${x.toFixed(1)},${(178 - eVal * 175).toFixed(1)}`);
      ptPts.push(`${x.toFixed(1)},${(178 - ptNorm * 280).toFixed(1)}`);
    }
    const cx = 48 + k * 256;

    return (
      <div className="qviz-panel">
        <div className="qviz-controls">
          <label className="qviz-slider-label">
            <span>拖动输出幅值比 U_om / V_CC：</span>
            <strong>{k.toFixed(2)}</strong>
            <input
              type="range"
              min={0.1}
              max={0.95}
              step={0.03}
              value={k}
              onChange={(e) => setOclRatio(Number(e.target.value))}
            />
          </label>
          <span className="qviz-status qviz-status--ok">
            η = {eta.toFixed(1)}% · Po = {po.toFixed(2)} W · 双管总耗 PT = {pt.toFixed(2)} W
          </span>
        </div>
        <svg viewBox="0 0 640 218" className="qviz-svg" role="img" aria-label="OCL 效率与管耗特性曲线">
          <rect x="0" y="0" width="640" height="218" fill="var(--color-surface)" />
          <rect x="12" y="10" width="318" height="198" fill="var(--color-surface-2)" stroke="var(--color-border)" strokeWidth="1" />
          <line x1="48" y1="178" x2="312" y2="178" stroke="var(--color-text)" strokeWidth="1.2" />
          <line x1="48" y1="178" x2="48" y2="26" stroke="var(--color-text)" strokeWidth="1.2" />
          {/* Peak PT line at 2/pi = 0.637 */}
          <line x1={48 + (2 / Math.PI) * 256} y1="178" x2={48 + (2 / Math.PI) * 256} y2="34" stroke="var(--color-error)" strokeWidth="1" strokeDasharray="3 3" />
          <polyline points={etaPts.join(' ')} fill="none" stroke="var(--color-success)" strokeWidth="2.2" />
          <polyline points={ptPts.join(' ')} fill="none" stroke="var(--color-error)" strokeWidth="2.2" />
          <line x1={cx} y1="178" x2={cx} y2="30" stroke="var(--color-gold-accent)" strokeWidth="1.4" />
          <text x="54" y="28" fontSize="10.5" fontWeight="700" fill="var(--color-text)">效率 η (绿) 与管耗 PT (红)</text>
          <text x={48 + (2 / Math.PI) * 256 - 24} y="195" fontSize="9.5" fill="var(--color-error)">0.637 最坏管耗</text>

          <rect x="342" y="10" width="286" height="198" fill="var(--color-surface-2)" stroke="var(--color-border)" strokeWidth="1" />
          <text x="356" y="30" fontSize="11" fontWeight="700" fill="var(--color-text)">
            能量分配实时核算 (VCC={vcc}V, RL={rl}Ω)
          </text>
          {[
            { label: '电源供给 PV', val: pv, pct: Math.min(1, pv / Math.max(0.1, pomMax * 1.3)), color: 'var(--color-text)' },
            { label: '负载输出 Po', val: po, pct: Math.min(1, po / Math.max(0.1, pomMax * 1.3)), color: 'var(--color-success)' },
            { label: '单管管耗 PT1', val: pt / 2, pct: Math.min(1, pt / 2 / Math.max(0.1, pomMax * 1.3)), color: 'var(--color-error)' },
          ].map((row, idx) => (
            <g key={row.label}>
              <text x="356" y={62 + idx * 42} fontSize="10.5" fill="var(--color-text)">{row.label}</text>
              <text x="552" y={62 + idx * 42} fontSize="10.5" fontWeight="700" fill={row.color}>{row.val.toFixed(2)} W</text>
              <rect x="356" y={70 + idx * 42} width="252" height="12" fill="var(--color-surface)" stroke="var(--color-border)" strokeWidth="0.8" />
              <rect x="356" y={70 + idx * 42} width={Math.max(8, Math.round(252 * row.pct))} height="12" fill={row.color} />
            </g>
          ))}
          <text x="356" y="196" fontSize="9.8" fill="var(--color-text-3)">PV = Po + 2·PT1，理想最大效率 π/4 ≈ 78.5%</text>
        </svg>
      </div>
    );
  }

  if (curveKind === 'psu_4stage') {
    const ripple = Math.max(4, 34 - psuTau * 0.48);
    const acPts: string[] = [];
    const rectPts: string[] = [];
    const filtPts: string[] = [];
    for (let i = 0; i <= 90; i += 1) {
      const t = i / 90;
      const x = 32 + t * 576;
      const s = Math.sin(t * Math.PI * 6);
      acPts.push(`${x.toFixed(1)},${(62 - s * 22).toFixed(1)}`);
      rectPts.push(`${x.toFixed(1)},${(126 - Math.abs(s) * 28).toFixed(1)}`);
      const halfPhase = (t * 6) % 1;
      const env = Math.max(Math.abs(s), 1 - halfPhase * (ripple / 42));
      filtPts.push(`${x.toFixed(1)},${(190 - env * 28).toFixed(1)}`);
    }
    return (
      <div className="qviz-panel">
        <div className="qviz-controls">
          <label className="qviz-slider-label">
            <span>拖动滤波时间常数 R_L·C (工频半周期 10 ms)：</span>
            <strong>{psuTau} ms</strong>
            <input
              type="range"
              min={10}
              max={60}
              step={5}
              value={psuTau}
              onChange={(e) => setPsuTau(Number(e.target.value))}
            />
          </label>
          <span className={`qviz-status ${psuTau >= 30 ? 'qviz-status--ok' : 'qviz-status--warn'}`}>
            {psuTau >= 30 ? '满足 (3~5)T/2，UL ≈ 1.2 U2 纹波平滑' : '时间常数偏小，纹波明显增大'}
          </span>
        </div>
        <svg viewBox="0 0 640 218" className="qviz-svg" role="img" aria-label="直流电源整流滤波稳压波形演变">
          <rect x="0" y="0" width="640" height="218" fill="var(--color-surface)" />
          <text x="20" y="24" fontSize="10.5" fontWeight="700" fill="var(--color-text-2)">1. 变压器副边交流 u2(t)</text>
          <line x1="28" y1="62" x2="614" y2="62" stroke="var(--color-border)" strokeWidth="1" />
          <polyline points={acPts.join(' ')} fill="none" stroke="var(--color-text-3)" strokeWidth="1.6" />

          <text x="20" y="96" fontSize="10.5" fontWeight="700" fill="var(--color-text-2)">2. 桥式全波整流输出 (均值 0.9 U2)</text>
          <line x1="28" y1="126" x2="614" y2="126" stroke="var(--color-border)" strokeWidth="1" />
          <polyline points={rectPts.join(' ')} fill="none" stroke="var(--color-text)" strokeWidth="1.8" />

          <text x="20" y="154" fontSize="10.5" fontWeight="700" fill="var(--color-gold-accent)">
            3. 电容滤波纹波 (金线) 与稳压输出 UO (绿虚线)
          </text>
          <line x1="28" y1="190" x2="614" y2="190" stroke="var(--color-border)" strokeWidth="1" />
          <polyline points={filtPts.join(' ')} fill="none" stroke="var(--color-gold-accent)" strokeWidth="2.1" />
          <line x1="32" y1="176" x2="608" y2="176" stroke="var(--color-success)" strokeWidth="2" strokeDasharray="6 3" />
        </svg>
      </div>
    );
  }

  if (curveKind === 'diff_cmrr') {
    const aud = 80;
    const auc = Math.max(0.05, 4 / (1 + diffRe * 0.45));
    const cmrrDb = 20 * Math.log10(aud / auc);
    return (
      <div className="qviz-panel">
        <div className="qviz-controls">
          <label className="qviz-slider-label">
            <span>拖动尾电阻 / 恒流源内阻 R_e：</span>
            <strong>{diffRe} kΩ</strong>
            <input
              type="range"
              min={2}
              max={100}
              step={2}
              value={diffRe}
              onChange={(e) => setDiffRe(Number(e.target.value))}
            />
          </label>
          <span className="qviz-status qviz-status--ok">
            共模抑制比 K_CMR ≈ {cmrrDb.toFixed(1)} dB
          </span>
        </div>
        <svg viewBox="0 0 640 212" className="qviz-svg" role="img" aria-label="差分放大差模与共模半电路对比">
          <rect x="0" y="0" width="640" height="212" fill="var(--color-surface)" />
          <rect x="12" y="12" width="298" height="188" fill="var(--color-surface-2)" stroke="var(--color-border)" strokeWidth="1" />
          <text x="26" y="34" fontSize="11.5" fontWeight="700" fill="var(--color-text)">差模半电路 · 公共发射极交流虚地</text>
          <rect x="28" y="48" width="266" height="44" fill="var(--color-surface)" stroke="var(--color-success-border)" strokeWidth="1.2" />
          <text x="40" y="66" fontSize="10.5" fill="var(--color-success)" fontWeight="700">ΔiE1 + ΔiE2 = 0，尾端电位恒定为 0</text>
          <text x="40" y="83" fontSize="10" fill="var(--color-text-2)">放大有用差模信号：|Aud| 保持高增益</text>
          <rect x="28" y="106" width="266" height="78" fill="var(--color-surface)" stroke="var(--color-border)" strokeWidth="1" />
          <text x="40" y="128" fontSize="10.5" fontWeight="700" fill="var(--color-text)">输出方式对比</text>
          <text x="40" y="148" fontSize="10" fill="var(--color-text-2)">• 双端输出：|Aud| = βR'L / (Rb + rbe)，Auc = 0</text>
          <text x="40" y="168" fontSize="10" fill="var(--color-text-2)">• 单端输出：|Aud| 减半，Rod = Rc</text>

          <rect x="326" y="12" width="302" height="188" fill="var(--color-surface-2)" stroke="var(--color-border)" strokeWidth="1" />
          <text x="340" y="34" fontSize="11.5" fontWeight="700" fill="var(--color-text)">共模半电路 · 2Re 深度负反馈抑漂</text>
          <text x="340" y="62" fontSize="10.5" fill="var(--color-text)">差模增益 |Aud|</text>
          <rect x="340" y="70" width="264" height="14" fill="var(--color-surface)" stroke="var(--color-border)" strokeWidth="0.8" />
          <rect x="340" y="70" width="240" height="14" fill="var(--color-success)" />
          <text x="340" y="110" fontSize="10.5" fill="var(--color-text)">共模增益 |Auc| ∝ 1 / (1 + 2βRe/rbe)</text>
          <rect x="340" y="118" width="264" height="14" fill="var(--color-surface)" stroke="var(--color-border)" strokeWidth="0.8" />
          <rect x="340" y="118" width={Math.max(10, Math.round(140 / (1 + diffRe * 0.14)))} height="14" fill="var(--color-error)" />
          <text x="340" y="160" fontSize="10.5" fontWeight="700" fill="var(--color-gold-accent)">
            K_CMR = 20 lg|Aud / Auc| = {cmrrDb.toFixed(1)} dB
          </text>
          <text x="340" y="180" fontSize="9.8" fill="var(--color-text-3)">恒流源等效内阻趋近无穷，可把共模温漂压至极低</text>
        </svg>
      </div>
    );
  }

  // Default: Diode I-V & Limiter / Zener interactive panel
  const uOn = params.isGe ? 0.2 : 0.7;
  const uz = params.uz ?? 5.1;
  const isZener = family === 'diode_zener';
  const wIn: string[] = [];
  const wOut: string[] = [];
  for (let i = 0; i <= 84; i += 1) {
    const t = i / 84;
    const x = 356 + t * 252;
    const vi = diodeUs * Math.sin(t * Math.PI * 4);
    let vo = vi;
    if (family === 'diode_rectifier') vo = Math.abs(vi) > uOn ? Math.abs(vi) - uOn : 0;
    else if (isZener) vo = Math.max(-uOn, Math.min(uz, vi));
    else vo = vi > uOn ? uOn : vi;
    wIn.push(`${x.toFixed(1)},${(108 - (vi / 12) * 58).toFixed(1)}`);
    wOut.push(`${x.toFixed(1)},${(108 - (vo / 12) * 58).toFixed(1)}`);
  }

  return (
    <div className="qviz-panel">
      <div className="qviz-controls">
        <label className="qviz-slider-label">
          <span>拖动输入信号幅值 U_im：</span>
          <strong>{diodeUs.toFixed(1)} V</strong>
          <input
            type="range"
            min={2}
            max={12}
            step={0.5}
            value={diodeUs}
            onChange={(e) => setDiodeUs(Number(e.target.value))}
          />
        </label>
        <span className="qviz-status qviz-status--ok">
          {isZener ? `稳压击穿 UZ = ${uz} V` : `导通门限 ${uOn} V (${params.isGe ? '锗管' : '硅管'})`}
        </span>
      </div>
      <svg viewBox="0 0 640 214" className="qviz-svg" role="img" aria-label="二极管伏安特性与输出波形">
        <rect x="0" y="0" width="640" height="214" fill="var(--color-surface)" />
        <rect x="12" y="10" width="318" height="194" fill="var(--color-surface-2)" stroke="var(--color-border)" strokeWidth="1" />
        <line x1="28" y1="128" x2="312" y2="128" stroke="var(--color-text)" strokeWidth="1.2" />
        <line x1="196" y1="194" x2="196" y2="26" stroke="var(--color-text)" strokeWidth="1.2" />
        {/* Forward knee + reverse breakdown */}
        <path
          d="M 196 128 L 222 128 Q 238 126 244 82 L 248 34"
          fill="none"
          stroke="var(--color-gold-accent)"
          strokeWidth="2.3"
        />
        <path
          d="M 196 128 L 88 128 L 84 190"
          fill="none"
          stroke={isZener ? 'var(--color-error)' : 'var(--color-text-3)'}
          strokeWidth={isZener ? '2.3' : '1.6'}
        />
        <text x="206" y="42" fontSize="10" fontWeight="700" fill="var(--color-gold-accent)">正向导通 ({uOn} V)</text>
        <text x="34" y="152" fontSize="10" fontWeight="700" fill={isZener ? 'var(--color-error)' : 'var(--color-text-3)'}>
          {isZener ? `稳压反向击穿 (-${uz} V)` : '反向截止区'}
        </text>
        <text x="284" y="142" fontSize="10" fill="var(--color-text-2)">u_D</text>

        <rect x="342" y="10" width="286" height="194" fill="var(--color-surface-2)" stroke="var(--color-border)" strokeWidth="1" />
        <text x="356" y="28" fontSize="11" fontWeight="700" fill="var(--color-text)">
          {family === 'diode_rectifier' ? '整流前后波形对照' : '限幅 / 稳压输出波形'}
        </text>
        <line x1="354" y1="108" x2="614" y2="108" stroke="var(--color-border-strong)" strokeWidth="1" strokeDasharray="3 3" />
        <polyline points={wIn.join(' ')} fill="none" stroke="var(--color-text-3)" strokeWidth="1.4" strokeDasharray="4 3" />
        <polyline points={wOut.join(' ')} fill="none" stroke="var(--color-gold-accent)" strokeWidth="2.3" />
        <text x="356" y="192" fontSize="10" fill="var(--color-text-2)">虚线：输入正弦 ui(t) · 实线：输出 uo(t)</text>
      </svg>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 2. Stage-by-Stage Signal Flow & Instantaneous Polarity SVG                 */
/* -------------------------------------------------------------------------- */

function SignalFlowPanel({ flow, formulas }: { flow: SignalFlowSpec; formulas: Array<{ label: string; latex: string }> }) {
  const n = flow.nodes.length;
  const boxW = n === 3 ? 168 : 132;
  const gap = n === 3 ? 44 : 26;
  const totalW = n * boxW + (n - 1) * gap;
  const startX = Math.round((640 - totalW) / 2);
  const yBox = 40;
  const boxH = 68;
  const fb = flow.feedbackLoop;
  const svgH = fb ? 186 : 132;

  return (
    <div className="qviz-panel">
      <svg viewBox={`0 0 640 ${svgH}`} className="qviz-svg" role="img" aria-label={flow.title}>
        <defs>
          <marker id="qviz-arrow-ink" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="var(--color-text)" />
          </marker>
          <marker id="qviz-arrow-gold" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="var(--color-gold-accent)" />
          </marker>
          <marker id="qviz-arrow-red" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="var(--color-error)" />
          </marker>
        </defs>
        <rect x="0" y="0" width="640" height={svgH} fill="var(--color-surface)" />
        <text x="18" y="22" fontSize="11.5" fontWeight="700" fill="var(--color-text)">
          {flow.title}
        </text>
        {flow.nodes.map((node, idx) => {
          const x = startX + idx * (boxW + gap);
          const isEdge = node.role === 'input' || node.role === 'output';
          const borderCol = isEdge ? 'var(--color-border-strong)' : 'var(--color-border)';
          return (
            <g key={idx}>
              <rect
                x={x}
                y={yBox}
                width={boxW}
                height={boxH}
                fill={isEdge ? 'var(--color-surface-2)' : 'var(--color-surface)'}
                stroke={borderCol}
                strokeWidth={isEdge ? '1.5' : '1.2'}
              />
              {/* Top crisp accent hairline */}
              <line
                x1={x}
                y1={yBox}
                x2={x + boxW}
                y2={yBox}
                stroke={node.role === 'output' ? 'var(--color-gold-accent)' : 'var(--color-text)'}
                strokeWidth="2.4"
              />
              <text x={x + 10} y={yBox + 24} fontSize="11.5" fontWeight="700" fill="var(--color-text)">
                {node.label}
              </text>
              <text x={x + 10} y={yBox + 43} fontSize="9.8" fill="var(--color-text-2)">
                {node.sub}
              </text>
              {node.polarity && (
                <g>
                  <rect
                    x={x + boxW - 26}
                    y={yBox + 8}
                    width="18"
                    height="18"
                    fill={node.polarity === '-' ? 'var(--color-error-soft)' : 'var(--color-gold-soft)'}
                    stroke={node.polarity === '-' ? 'var(--color-error)' : 'var(--color-gold-accent)'}
                    strokeWidth="1"
                  />
                  <text
                    x={x + boxW - 17}
                    y={yBox + 21}
                    fontSize="11"
                    fontWeight="700"
                    textAnchor="middle"
                    fill={node.polarity === '-' ? 'var(--color-error)' : 'var(--color-gold-ink)'}
                  >
                    {node.polarity}
                  </text>
                </g>
              )}
              {node.phase && (
                <text x={x + 10} y={yBox + 60} fontSize="9.2" fontWeight="600" fill="var(--color-gold-accent)">
                  {node.phase}
                </text>
              )}
              {idx < n - 1 && (
                <line
                  x1={x + boxW}
                  y1={yBox + boxH / 2}
                  x2={x + boxW + gap - 3}
                  y2={yBox + boxH / 2}
                  stroke="var(--color-text)"
                  strokeWidth="1.5"
                  markerEnd="url(#qviz-arrow-ink)"
                />
              )}
            </g>
          );
        })}

        {/* Feedback return loop */}
        {fb && (() => {
          const outX = startX + (n - 1) * (boxW + gap) + boxW / 2;
          const inX = startX + boxW / 2;
          const yLoop = yBox + boxH + 46;
          const col = fb.kind === 'positive' ? 'var(--color-error)' : 'var(--color-gold-accent)';
          const marker = fb.kind === 'positive' ? 'url(#qviz-arrow-red)' : 'url(#qviz-arrow-gold)';
          return (
            <g>
              <polyline
                points={`${outX},${yBox + boxH} ${outX},${yLoop} ${inX},${yLoop} ${inX},${yBox + boxH + 3}`}
                fill="none"
                stroke={col}
                strokeWidth="1.8"
                strokeDasharray={fb.kind === 'dc' ? '5 3' : undefined}
                markerEnd={marker}
              />
              <rect
                x={(inX + outX) / 2 - 140}
                y={yLoop - 14}
                width="280"
                height="26"
                fill="var(--color-surface)"
                stroke={col}
                strokeWidth="1.2"
              />
              <text
                x={(inX + outX) / 2}
                y={yLoop + 3}
                fontSize="10.5"
                fontWeight="700"
                textAnchor="middle"
                fill={col}
              >
                {fb.label} · {fb.sampling} / {fb.mixing}
              </text>
            </g>
          );
        })()}
      </svg>

      {formulas.length > 0 && (
        <div className="qviz-formula-strip">
          {formulas.map((f) => (
            <div key={f.label} className="qviz-formula-chip">
              <span className="qviz-formula-chip__label">{f.label}</span>
              <span className="qviz-formula-chip__math">
                <RichInline text={`$${f.latex}$`} />
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 3. Small-Signal / Equivalent Circuit Schematic SVG                         */
/* -------------------------------------------------------------------------- */

function EquivModelPanel({ model }: { model: EquivModelSpec }) {
  const isFet = model.kind === 'fet_cs' || model.kind === 'fet_cd';
  const isBjt = model.kind === 'bjt_ce' || model.kind === 'bjt_cc' || model.kind === 'bjt_cb';
  const isFb = model.kind === 'feedback_block';

  return (
    <div className="qviz-panel">
      <svg viewBox="0 0 640 206" className="qviz-svg" role="img" aria-label={model.title}>
        <defs>
          <marker id="qviz-eq-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="var(--color-gold-accent)" />
          </marker>
        </defs>
        <rect x="0" y="0" width="640" height="206" fill="var(--color-surface)" />
        <text x="16" y="22" fontSize="11.5" fontWeight="700" fill="var(--color-text)">
          {model.title}
        </text>

        {/* Left Schematic Canvas */}
        <rect x="14" y="32" width="388" height="162" fill="var(--color-surface-2)" stroke="var(--color-border)" strokeWidth="1" />

        {isBjt || isFet ? (
          <g>
            {/* Common ground bus */}
            <line x1="36" y1="168" x2="380" y2="168" stroke="var(--color-text)" strokeWidth="1.5" />
            {/* Input port */}
            <circle cx="44" cy="74" r="3.5" fill="var(--color-surface)" stroke="var(--color-text)" strokeWidth="1.4" />
            <circle cx="44" cy="168" r="3.5" fill="var(--color-surface)" stroke="var(--color-text)" strokeWidth="1.4" />
            <text x="24" y="124" fontSize="11" fill="var(--color-text)">ui</text>
            {/* Look-in Ri arrow */}
            <line x1="56" y1="54" x2="88" y2="54" stroke="var(--color-gold-accent)" strokeWidth="1.4" markerEnd="url(#qviz-eq-arrow)" />
            <text x="54" y="47" fontSize="10" fontWeight="700" fill="var(--color-gold-accent)">
              Ri {model.riValue ? `= ${model.riValue}` : ''}
            </text>
            {/* Input bias resistor Rb/Rg */}
            <line x1="48" y1="74" x2="178" y2="74" stroke="var(--color-text)" strokeWidth="1.4" />
            <rect x="92" y="96" width="16" height="44" fill="var(--color-surface)" stroke="var(--color-text)" strokeWidth="1.3" />
            <line x1="100" y1="74" x2="100" y2="96" stroke="var(--color-text)" strokeWidth="1.3" />
            <line x1="100" y1="140" x2="100" y2="168" stroke="var(--color-text)" strokeWidth="1.3" />
            <text x="68" y="122" fontSize="10" fill="var(--color-text-2)">{isFet ? 'Rg' : 'Rb'}</text>
            {/* rbe or open gate */}
            {isBjt ? (
              <>
                <rect x="134" y="66" width="38" height="16" fill="var(--color-surface)" stroke="var(--color-text)" strokeWidth="1.3" />
                <text x="142" y="59" fontSize="10" fill="var(--color-text)">rbe</text>
                <line x1="178" y1="74" x2="178" y2="168" stroke="var(--color-text)" strokeWidth="1.3" />
              </>
            ) : (
              <>
                <circle cx="178" cy="74" r="3" fill="var(--color-surface)" stroke="var(--color-text)" strokeWidth="1.3" />
                <text x="146" y="114" fontSize="10" fill="var(--color-gold-accent)" fontWeight="600">ig = 0</text>
                <text x="142" y="129" fontSize="10" fill="var(--color-text-2)">ugs</text>
              </>
            )}
            {/* Controlled Current Source */}
            <line x1="232" y1="74" x2="232" y2="96" stroke="var(--color-text)" strokeWidth="1.3" />
            <polygon points="232,96 250,118 232,140 214,118" fill="var(--color-surface)" stroke="var(--color-gold-accent)" strokeWidth="1.6" />
            <line x1="232" y1="106" x2="232" y2="128" stroke="var(--color-gold-accent)" strokeWidth="1.5" markerEnd="url(#qviz-eq-arrow)" />
            <line x1="232" y1="140" x2="232" y2="168" stroke="var(--color-text)" strokeWidth="1.3" />
            <text x="254" y="122" fontSize="10.5" fontWeight="700" fill="var(--color-gold-accent)">
              {isFet ? 'gm·ugs' : 'β·ib'}
            </text>
            {/* Output resistor Rc/Rd/Rs */}
            <line x1="232" y1="74" x2="368" y2="74" stroke="var(--color-text)" strokeWidth="1.4" />
            <rect x="304" y="96" width="16" height="44" fill="var(--color-surface)" stroke="var(--color-text)" strokeWidth="1.3" />
            <line x1="312" y1="74" x2="312" y2="96" stroke="var(--color-text)" strokeWidth="1.3" />
            <line x1="312" y1="140" x2="312" y2="168" stroke="var(--color-text)" strokeWidth="1.3" />
            <text x="325" y="122" fontSize="10" fill="var(--color-text-2)">
              {model.kind === 'fet_cd' ? 'Rs' : model.kind === 'bjt_cc' ? 'Re' : isFet ? 'Rd' : 'Rc'}
            </text>
            {/* Dashed RL */}
            <rect x="348" y="96" width="14" height="44" fill="var(--color-surface)" stroke="var(--color-text-3)" strokeWidth="1.1" strokeDasharray="3 2" />
            <line x1="355" y1="74" x2="355" y2="96" stroke="var(--color-text-3)" strokeWidth="1" strokeDasharray="3 2" />
            <line x1="355" y1="140" x2="355" y2="168" stroke="var(--color-text-3)" strokeWidth="1" strokeDasharray="3 2" />
            <text x="366" y="122" fontSize="9.5" fill="var(--color-text-3)">RL</text>
            {/* Look-back Ro arrow */}
            <line x1="344" y1="54" x2="316" y2="54" stroke="var(--color-gold-accent)" strokeWidth="1.4" markerEnd="url(#qviz-eq-arrow)" />
            <text x="278" y="47" fontSize="10" fontWeight="700" fill="var(--color-gold-accent)">
              Ro {model.roValue ? `= ${model.roValue}` : '(断RL)'}
            </text>
          </g>
        ) : isFb ? (
          <g>
            {/* Closed-loop block diagram */}
            <line x1="28" y1="84" x2="78" y2="84" stroke="var(--color-text)" strokeWidth="1.5" markerEnd="url(#qviz-eq-arrow)" />
            <text x="32" y="76" fontSize="10.5" fill="var(--color-text)">Xi</text>
            <circle cx="94" cy="84" r="14" fill="var(--color-surface)" stroke="var(--color-text)" strokeWidth="1.5" />
            <text x="94" y="88" fontSize="13" textAnchor="middle" fill="var(--color-text)">Σ</text>
            <line x1="108" y1="84" x2="160" y2="84" stroke="var(--color-text)" strokeWidth="1.5" markerEnd="url(#qviz-eq-arrow)" />
            <text x="122" y="75" fontSize="10" fill="var(--color-text-2)">Xid</text>
            <rect x="164" y="60" width="96" height="48" fill="var(--color-surface)" stroke="var(--color-text)" strokeWidth="1.6" />
            <text x="212" y="88" fontSize="12" fontWeight="700" textAnchor="middle" fill="var(--color-text)">基本放大 A</text>
            <line x1="260" y1="84" x2="378" y2="84" stroke="var(--color-text)" strokeWidth="1.5" markerEnd="url(#qviz-eq-arrow)" />
            <text x="348" y="75" fontSize="10.5" fontWeight="700" fill="var(--color-text)">Xo</text>
            {/* Return F block */}
            <polyline points="322,84 322,152 262,152" fill="none" stroke="var(--color-gold-accent)" strokeWidth="1.6" />
            <rect x="164" y="130" width="96" height="42" fill="var(--color-gold-soft)" stroke="var(--color-gold-accent)" strokeWidth="1.5" />
            <text x="212" y="155" fontSize="11.5" fontWeight="700" textAnchor="middle" fill="var(--color-gold-ink)">反馈网络 F</text>
            <polyline points="164,152 94,152 94,102" fill="none" stroke="var(--color-gold-accent)" strokeWidth="1.6" markerEnd="url(#qviz-eq-arrow)" />
            <text x="104" y="144" fontSize="10" fontWeight="700" fill="var(--color-gold-accent)">Xf</text>
            <text x="76" y="112" fontSize="11" fontWeight="700" fill="var(--color-gold-accent)">−</text>
          </g>
        ) : (
          <g>
            {/* Op-amp / Diff / Diode / Power / PSU clean schematic block */}
            <rect x="34" y="54" width="96" height="58" fill="var(--color-surface)" stroke="var(--color-text)" strokeWidth="1.4" />
            <text x="82" y="79" fontSize="11" fontWeight="700" textAnchor="middle" fill="var(--color-text)">输入侧</text>
            <text x="82" y="97" fontSize="9.5" textAnchor="middle" fill="var(--color-text-2)">
              {model.kind === 'opamp_virtual' ? '虚断 i± = 0' : model.kind === 'diff_half' ? '对称半电路' : '激励源'}
            </text>
            <line x1="130" y1="83" x2="162" y2="83" stroke="var(--color-gold-accent)" strokeWidth="1.6" markerEnd="url(#qviz-eq-arrow)" />
            <rect x="166" y="48" width="110" height="70" fill="var(--color-gold-soft)" stroke="var(--color-gold-accent)" strokeWidth="1.6" />
            <text x="221" y="76" fontSize="11.5" fontWeight="700" textAnchor="middle" fill="var(--color-text)">
              {model.kind === 'opamp_virtual'
                ? '理想运放核心'
                : model.kind === 'diff_half'
                  ? '虚地 / 2Re 分解'
                  : model.kind === 'power_pushpull'
                    ? '互补推挽功放'
                    : model.kind === 'psu_series'
                      ? '整流滤波稳压'
                      : '分段线性模型'}
            </text>
            <text x="221" y="96" fontSize="9.5" textAnchor="middle" fill="var(--color-gold-ink)">
              {model.kind === 'opamp_virtual' ? '线性区 u+ = u-' : model.gainValue ? `指标 ${model.gainValue}` : '能量 / 信号变换'}
            </text>
            <line x1="276" y1="83" x2="306" y2="83" stroke="var(--color-gold-accent)" strokeWidth="1.6" markerEnd="url(#qviz-eq-arrow)" />
            <rect x="310" y="54" width="76" height="58" fill="var(--color-surface)" stroke="var(--color-text)" strokeWidth="1.4" />
            <text x="348" y="79" fontSize="11" fontWeight="700" textAnchor="middle" fill="var(--color-text)">输出端</text>
            <text x="348" y="97" fontSize="9.5" textAnchor="middle" fill="var(--color-text-2)">带载 / 空载</text>
            <text x="34" y="156" fontSize="10.2" fontWeight="600" fill="var(--color-text)">
              核心关系：{model.gainFormula}
            </text>
          </g>
        )}

        {/* Right Formulas & Key Notes Card */}
        <rect x="414" y="32" width="214" height="162" fill="var(--color-surface-2)" stroke="var(--color-border)" strokeWidth="1" />
        <text x="426" y="52" fontSize="10.5" fontWeight="700" fill="var(--color-gold-accent)">核心公式速览</text>
        <text x="426" y="70" fontSize="9.8" fill="var(--color-text)">增益：{model.gainFormula.slice(0, 28)}</text>
        <text x="426" y="88" fontSize="9.8" fill="var(--color-text)">输入：{model.riFormula.slice(0, 28)}</text>
        <text x="426" y="106" fontSize="9.8" fill="var(--color-text)">输出：{model.roFormula.slice(0, 28)}</text>
        <line x1="426" y1="116" x2="616" y2="116" stroke="var(--color-border)" strokeWidth="1" />
        {model.keyNotes.slice(0, 3).map((note, idx) => (
          <text key={idx} x="426" y={134 + idx * 19} fontSize="9.4" fill="var(--color-text-2)">
            · {note.slice(0, 24)}
          </text>
        ))}
      </svg>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 4. 4-Step Solution Flow + Quantitative Magnitude Bars                      */
/* -------------------------------------------------------------------------- */

function MetricsAndStepsPanel({ steps, bars }: { steps: FlowStepNode[]; bars: MagnitudeBarItem[] }) {
  const n = steps.length;
  const w = n <= 3 ? 186 : 138;
  const gap = n <= 3 ? 24 : 18;
  const startX = Math.round((640 - (n * w + (n - 1) * gap)) / 2);

  return (
    <div className="qviz-panel">
      <svg viewBox="0 0 640 108" className="qviz-svg" role="img" aria-label="分步解题路径图">
        <defs>
          <marker id="qviz-step-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="var(--color-text-2)" />
          </marker>
        </defs>
        <rect x="0" y="0" width="640" height="108" fill="var(--color-surface)" />
        <text x="16" y="20" fontSize="11" fontWeight="700" fill="var(--color-text)">解题推理路径</text>
        {steps.map((st, idx) => {
          const x = startX + idx * (w + gap);
          return (
            <g key={st.index}>
              <rect x={x} y="30" width={w} height="66" fill="var(--color-surface-2)" stroke="var(--color-border)" strokeWidth="1.1" />
              <rect x={x} y="30" width={w} height="18" fill="var(--color-surface-3)" />
              <text x={x + 8} y="43" fontSize="9.5" fontWeight="700" fill="var(--color-text-2)">{st.tag}</text>
              <text x={x + 8} y="64" fontSize="11" fontWeight="700" fill="var(--color-text)">{st.title.slice(0, 12)}</text>
              <text x={x + 8} y="83" fontSize="9.5" fill="var(--color-text-3)">{st.detail.slice(0, 14)}</text>
              {idx < n - 1 && (
                <line
                  x1={x + w}
                  y1="63"
                  x2={x + w + gap - 2}
                  y2="63"
                  stroke="var(--color-text-2)"
                  strokeWidth="1.4"
                  markerEnd="url(#qviz-step-arrow)"
                />
              )}
            </g>
          );
        })}
      </svg>

      <div className="qviz-bars">
        <div className="qviz-bars__head">关键物理量量级对照</div>
        {bars.map((bar) => (
          <div key={bar.label} className="qviz-bar-row">
            <div className="qviz-bar-row__meta">
              <span className="qviz-bar-row__label">{bar.label}</span>
              <strong className="qviz-bar-row__val num">{bar.valueText}</strong>
              <span className="qviz-bar-row__note">{bar.note}</span>
            </div>
            <div className="qviz-bar-track">
              <div
                className={`qviz-bar-fill qviz-bar-fill--${bar.tone}`}
                style={{ width: `${Math.round(bar.ratio * 100)}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Main Studio Wrapper                                                        */
/* -------------------------------------------------------------------------- */

export function QuestionVisualStudio({
  question,
  compact = false,
  bare = false,
}: QuestionVisualStudioProps) {
  const spec = useMemo(() => analyzeQuestionVisuals(question), [question]);
  const [activeTab, setActiveTab] = useState<VisualTabId>('curve');
  const [showAll, setShowAll] = useState<boolean>(false);

  if (bare) {
    return (
      <div className="qviz-bare">
        <div className="qviz-bare__switch" role="tablist" aria-label="切换图解模式">
          <button
            type="button"
            role="tab"
            className={activeTab === 'curve' ? 'qviz-bare__btn qviz-bare__btn--active' : 'qviz-bare__btn'}
            aria-selected={activeTab === 'curve'}
            onClick={() => setActiveTab('curve')}
          >
            特性与波形
          </button>
          <button
            type="button"
            role="tab"
            className={activeTab === 'equiv' ? 'qviz-bare__btn qviz-bare__btn--active' : 'qviz-bare__btn'}
            aria-selected={activeTab === 'equiv'}
            onClick={() => setActiveTab('equiv')}
          >
            等效模型
          </button>
        </div>
        {activeTab === 'curve' ? (
          <CurveAndWavePanel key={`${spec.questionId}-bare-c`} spec={spec} />
        ) : (
          <EquivModelPanel model={spec.equivModel} />
        )}
      </div>
    );
  }

  const tabs: Array<{ id: VisualTabId; label: string; icon: typeof Activity }> = [
    { id: 'curve', label: '特性与波形', icon: Activity },
    { id: 'flow', label: '信号与极性', icon: GitBranch },
    { id: 'equiv', label: '微变等效模型', icon: Cpu },
    { id: 'metrics', label: '路径与量级', icon: Layers },
  ];

  return (
    <section
      className={compact ? 'qviz-studio qviz-studio--compact' : 'qviz-studio'}
      aria-label="当前题目交互可视化图解"
    >
      <header className="qviz-studio__head">
        <div className="qviz-studio__title-wrap">
          <SlidersHorizontal size={14} aria-hidden="true" />
          <span className="qviz-studio__title">交互图解</span>
          <span className="qviz-studio__family">{spec.familyLabel}</span>
        </div>

        <div className="qviz-studio__tabs" role="tablist" aria-label="切换图解视角">
          {!showAll &&
            tabs.map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  className={activeTab === t.id ? 'qviz-tab qviz-tab--active' : 'qviz-tab'}
                  aria-selected={activeTab === t.id}
                  onClick={() => setActiveTab(t.id)}
                >
                  <Icon size={13} aria-hidden="true" />
                  <span>{t.label}</span>
                </button>
              );
            })}
          <button
            type="button"
            className={showAll ? 'qviz-tab qviz-tab--active' : 'qviz-tab'}
            aria-pressed={showAll}
            onClick={() => setShowAll((v) => !v)}
            title="同时平铺展示当前题目全部四组图解"
          >
            <Grid2x2 size={13} aria-hidden="true" />
            <span>{showAll ? '单图聚焦' : '展开全四图'}</span>
          </button>
        </div>
      </header>

      <div className={showAll ? 'qviz-studio__grid qviz-studio__grid--all' : 'qviz-studio__grid'}>
        {(showAll || activeTab === 'curve') && <CurveAndWavePanel key={`${spec.questionId}-c`} spec={spec} />}
        {(showAll || activeTab === 'flow') && (
          <SignalFlowPanel flow={spec.signalFlow} formulas={spec.formulaChips} />
        )}
        {(showAll || activeTab === 'equiv') && <EquivModelPanel model={spec.equivModel} />}
        {(showAll || activeTab === 'metrics') && (
          <MetricsAndStepsPanel steps={spec.flowSteps} bars={spec.magnitudeBars} />
        )}
      </div>
    </section>
  );
}
