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

  // Shared interactive slider states seeded from accurately extracted params
  const initV = params.vcc ?? 12;
  const initRc = params.rc ?? 3;
  const initBeta = params.beta ?? 50;
  const initIbq = params.icq ? Math.round((params.icq * 1000) / initBeta) : 40;
  const [ibq, setIbq] = useState<number>(Math.max(10, Math.min(80, initIbq)));

  const initFetDev = params.fetDeviceType ?? (family === 'fet_emos' ? 'emos' : family === 'fet_dmos' ? 'dmos' : 'jfet');
  const initUTh = Math.abs(params.ugsTh ?? 2.0);
  const initUOff = -Math.abs(params.ugsOff ?? 4.0);
  const [fetSlider, setFetSlider] = useState<number>(
    initFetDev === 'emos' ? initUTh + 1.8 : initFetDev === 'dmos' ? -0.5 : Math.max(initUOff + 0.8, -1.8),
  );

  // For Zener, initialize amplitude strictly above UZ so clamping is immediately visible
  const initDiodeUs =
    family === 'diode_zener'
      ? Math.max(8, Math.min(12, Math.ceil((params.uz ?? 5.1) + 3)))
      : params.vcc
        ? Math.min(12, Math.max(4, params.vcc))
        : 6;
  const [diodeUs, setDiodeUs] = useState<number>(initDiodeUs);

  const [fbDepth, setFbDepth] = useState<number>(10); // 1 + AF
  const initCompRatio = (() => {
    const uzVal = Math.max(3, Math.min(15, params.uz ?? 6));
    if (params.utPlus !== undefined && Math.abs(params.utPlus) > 0) {
      return Math.max(0.15, Math.min(0.65, +(Math.abs(params.utPlus) / uzVal).toFixed(2)));
    }
    if (params.r1 && params.rf) {
      const r = params.r1 / (params.r1 + params.rf);
      return Math.max(0.15, Math.min(0.65, +r.toFixed(2)));
    }
    return 0.35;
  })();
  const [compRatio, setCompRatio] = useState<number>(initCompRatio); // R1 / (R1 + R2)
  const [singleUt, setSingleUt] = useState<number>(0); // Single-threshold comparator UT (V)
  const initLinGain =
    params.au !== undefined && Math.abs(params.au) >= 0.5 && Math.abs(params.au) <= 5
      ? Math.abs(params.au)
      : params.rf && params.r1
        ? Math.max(0.5, Math.min(5, params.rf / params.r1))
        : 1.5;
  const [linGain, setLinGain] = useState<number>(+initLinGain.toFixed(1));
  const [intRcMs, setIntRcMs] = useState<number>(10); // Integrator / Differentiator RC in ms
  const [intMode, setIntMode] = useState<'int' | 'diff'>(params.isDifferentiator ? 'diff' : 'int');
  const [filterKind, setFilterKind] = useState<'lpf' | 'hpf' | 'bpf' | 'bef'>(params.filterType ?? 'lpf');
  const [filterAuf, setFilterAuf] = useState<number>(1.6); // 2nd-order VCVS gain (< 3 for stability)
  const [oscR, setOscR] = useState<number>(16); // kOhm
  const [lcCapPf, setLcCapPf] = useState<number>(100); // pF for LC tank
  const [lcMode, setLcMode] = useState<'lc' | 'crystal'>(params.isCrystal ? 'crystal' : 'lc');
  const [nonsineRatio, setNonsineRatio] = useState<number>(0.5); // R1 / R2 in non-sine triangle/square generator
  const [oclRatio, setOclRatio] = useState<number>(0.64); // Uom / Veff
  const [psuTau, setPsuTau] = useState<number>(40); // RLC in ms
  const [diffRe, setDiffRe] = useState<number>(20); // kOhm
  const [csRe2, setCsRe2] = useState<number>(1.2); // kOhm for Widlar micro-current source
  const [opampLogAod, setOpampLogAod] = useState<number>(4.5); // log10(Aod)

  /* ------------------ 1. BJT Load Line & Clipping ------------------ */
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

    const isCc = family === 'bjt_cc';
    const isCb = family === 'bjt_cb';
    const isPnp = params.isPnp && !isCc;
    const inv = isCc || isCb ? 1 : -1;
    const swing = vcc * 0.34;
    const ueq = vcc - uceq; // For CC emitter follower: u_E = V_CC - u_CE

    // Exact clipping flags derived directly from waveform bounds (zero deadband mismatch!)
    const clipSat = isCc ? ueq + swing > vcc - 0.3 : uceq - swing < 0.3;
    const clipCut = isCc ? ueq - swing < 0 : uceq + swing > vcc;

    const satClipWord = isCc || isPnp ? '饱和削顶' : '饱和削底';
    const cutClipWord = isCc || isPnp ? '截止削底' : '截止削顶';
    const stateText =
      clipSat && clipCut
        ? '摆幅过大 · 双向削波失真'
        : clipSat
          ? `进入饱和区 · ${satClipWord}`
          : clipCut
            ? `进入截止区 · ${cutClipWord}`
            : '线性放大区 · 上下无削波失真';

    const yMaxVal = icMax * 1.15;
    const mx = (u: number) => 50 + (Math.max(0, Math.min(vcc, u)) / vcc) * 255;
    const my = (i: number) => 180 - (Math.max(0, Math.min(yMaxVal, i)) / yMaxVal) * 150;
    const qx = mx(uceq);
    const qy = my(icq);

    const waveIn: string[] = [];
    const waveOut: string[] = [];
    for (let k = 0; k <= 90; k += 1) {
      const t = k / 90;
      const x = 358 + t * 246;
      const s = Math.sin(t * Math.PI * 4);
      const yIn = 104 - s * 28;
      let acOut: number;
      if (isCc) {
        // Emitter follower: u_E = V_CC - u_CE, in-phase with input; sat clips TOP (vcc - 0.3), cut clips BOTTOM (0)
        const rawUe = ueq + s * swing;
        const clampedUe = Math.max(0, Math.min(vcc - 0.3, rawUe));
        acOut = clampedUe - ueq;
      } else if (isPnp) {
        // PNP CE with -VCC: u_CE_mag shrinks toward 0.3V at saturation (u_o rises toward -0.3V -> TOP clip!)
        const rawMag = uceq - inv * s * swing; // +ui in PNP CE -> iC decreases -> |uCE| increases -> u_o drops
        const clampedMag = Math.max(0.3, Math.min(vcc, rawMag));
        acOut = -(clampedMag - uceq); // u_o = -|u_CE|
      } else {
        const rawUce = uceq + inv * s * swing;
        const clampedUce = Math.max(0.3, Math.min(vcc, rawUce));
        acOut = clampedUce - uceq;
      }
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
          <rect x="12" y="10" width="318" height="198" fill="var(--color-surface-2)" stroke="var(--color-border)" strokeWidth="1" />
          <rect x="50" y="26" width="22" height="154" fill="var(--color-error-soft)" opacity="0.7" />
          <rect x="50" y="164" width="255" height="16" fill="var(--color-warning-soft)" opacity="0.6" />
          <line x1="50" y1="180" x2="314" y2="180" stroke="var(--color-text)" strokeWidth="1.3" />
          <line x1="50" y1="180" x2="50" y2="20" stroke="var(--color-text)" strokeWidth="1.3" />
          <text x="294" y="196" fontSize="10.2" textAnchor="end" fill="var(--color-text-2)">
            {isPnp ? '|u_CE| (V, -VCC)' : 'u_CE (V)'}
          </text>
          <text x="18" y="30" fontSize="10.5" fill="var(--color-text-2)">{isPnp ? '|i_C|' : 'i_C'}</text>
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
          <line x1={mx(0)} y1={my(icMax)} x2={mx(vcc)} y2={my(0)} stroke="var(--color-text)" strokeWidth="1.8" />
          <line
            x1={mx(Math.max(0, uceq - (yMaxVal - icq) * rlEff))}
            y1={my(Math.min(yMaxVal, icAcMax))}
            x2={mx(Math.min(vcc, uceAcMax))}
            y2={my(Math.max(0, icq - (Math.min(vcc, uceAcMax) - uceq) / rlEff))}
            stroke="var(--color-gold-accent)"
            strokeWidth="1.7"
            strokeDasharray="5 3"
          />
          <line x1={qx} y1={qy} x2={qx} y2="180" stroke="var(--color-gold-accent)" strokeWidth="1" strokeDasharray="3 2" />
          <line x1="50" y1={qy} x2={qx} y2={qy} stroke="var(--color-gold-accent)" strokeWidth="1" strokeDasharray="3 2" />
          <circle cx={qx} cy={qy} r="4.5" fill="var(--color-gold-accent)" stroke="var(--color-surface)" strokeWidth="1.4" />
          <text x={Math.min(234, qx + 7)} y={Math.max(38, qy - 8)} fontSize="10.5" fontWeight="700" fill="var(--color-text)">
            Q({isPnp ? `-${uceq.toFixed(1)}` : uceq.toFixed(1)}V, {icq.toFixed(2)}mA)
          </text>
          <text x="56" y="39" fontSize="9.5" fill="var(--color-error)">饱和区</text>
          <text x="260" y="175" fontSize="9.5" fill="var(--color-warning)">截止区</text>
          <text x="148" y="24" fontSize="10" fill="var(--color-text-2)">实线直流负载线 · 虚线交流负载线</text>

          <rect x="342" y="10" width="286" height="198" fill="var(--color-surface-2)" stroke="var(--color-border)" strokeWidth="1" />
          <text x="356" y="28" fontSize="10.8" fontWeight="700" fill="var(--color-text)">
            {isCc ? '射极输出 uE · 0° 同相' : isCb ? '共基输出 uo · 0° 同相' : isPnp ? 'PNP 共射 uo · 180° 反相' : 'NPN 共射 uo · 180° 反相'}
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
            实线：输出 {isCc ? 'uE(t)' : 'uo(t)'} · {clipSat && clipCut ? '双向削波' : clipSat ? satClipWord : clipCut ? cutClipWord : '线性无失真'}
          </text>
        </svg>
      </div>
    );
  }

  /* ------------------ 2. FET Transfer Curve (Decoupled Device & Config) ------------------ */
  if (curveKind === 'fet_transfer') {
    const devType = initFetDev;
    const isPch = params.fetChannel === 'P';
    const isCd = family === 'fet_cd';
    const uThMag = Math.max(0.8, Math.min(5, Math.abs(params.ugsTh ?? 2.0)));
    const uOffMag = Math.max(1.5, Math.min(8, Math.abs(params.ugsOff ?? 4.0)));
    const idss = Math.max(2, Math.min(20, params.idss ?? 8.0));

    // Work in N-channel canonical coordinate uN, then flip sign horizontally for P-channel
    const uNMin = devType === 'emos' ? 0 : -uOffMag;
    const uNMax = devType === 'emos' ? uThMag + 4.0 : devType === 'dmos' ? 2.0 : 0;
    const sliderMin = devType === 'emos' ? uThMag + 0.3 : -uOffMag + 0.4;
    const sliderMax = devType === 'emos' ? uNMax - 0.3 : devType === 'dmos' ? 1.8 : -0.2;
    const uqN = Math.max(sliderMin, Math.min(sliderMax, fetSlider));
    const uqDisp = isPch ? -uqN : uqN;

    const calcId = (uN: number) => {
      if (devType === 'emos') return uN <= uThMag ? 0 : 0.65 * (uN - uThMag) * (uN - uThMag);
      return uN <= -uOffMag ? 0 : idss * Math.pow(1 + uN / uOffMag, 2);
    };
    const idq = calcId(uqN);
    const gmCalc =
      devType === 'emos'
        ? uqN <= uThMag
          ? 0
          : 1.3 * (uqN - uThMag)
        : uqN <= -uOffMag
          ? 0
          : (2 * idss / uOffMag) * (1 + uqN / uOffMag);

    const maxId = Math.max(calcId(uNMax), idss, 6) * 1.18;

    // Dynamic horizontal axis span so DMOS/EMOS never overflows or clips
    const axisMin = isPch ? -uNMax - 0.5 : uNMin - 0.5;
    const axisMax = isPch ? -uNMin + 0.5 : uNMax + 0.5;
    const axisSpan = Math.max(2, axisMax - axisMin);
    const xLeft = 42;
    const xRight = 312;
    const yBot = 178;
    const yTop = 34;
    const pxPerV = (xRight - xLeft) / axisSpan;
    const pxPerMa = (yBot - yTop) / maxId;

    const mapX = (uDisp: number) => xLeft + (uDisp - axisMin) * pxPerV;
    const mapY = (id: number) => yBot - Math.min(maxId, id) * pxPerMa;
    const xZero = Math.max(xLeft, Math.min(xRight, mapX(0)));

    const curvePts: string[] = [];
    for (let i = 0; i <= 64; i += 1) {
      const uN = uNMin + (i / 64) * (uNMax - uNMin);
      const uDisp = isPch ? -uN : uN;
      curvePts.push(`${mapX(uDisp).toFixed(1)},${mapY(calcId(uN)).toFixed(1)}`);
    }

    const qx = mapX(uqDisp);
    const qy = mapY(idq);

    // Exact pixel tangent slope: dyPx / dxPx = -(pxPerMa / pxPerV) * (diD / duDisp)
    const gmSigned = isPch ? -gmCalc : gmCalc;
    const slopePx = -(pxPerMa * gmSigned) / pxPerV;
    // Uniformly clip scalar t along (qx + t, qy + slopePx * t) so slope never distorts
    let tNeg = -36;
    let tPos = 36;
    const clipBounds = (val: number, rate: number, lo: number, hi: number) => {
      if (Math.abs(rate) < 1e-6) return;
      const t1 = (lo - val) / rate;
      const t2 = (hi - val) / rate;
      tNeg = Math.max(tNeg, Math.min(t1, t2));
      tPos = Math.min(tPos, Math.max(t1, t2));
    };
    clipBounds(qx, 1, xLeft + 4, xRight - 4);
    clipBounds(qy, slopePx, yTop + 4, yBot - 4);
    const tx1 = qx + tNeg;
    const ty1 = qy + slopePx * tNeg;
    const tx2 = qx + tPos;
    const ty2 = qy + slopePx * tPos;

    const inv = isCd ? 1 : -1;
    const wIn: string[] = [];
    const wOut: string[] = [];
    for (let i = 0; i <= 80; i += 1) {
      const t = i / 80;
      const x = 358 + t * 246;
      const s = Math.sin(t * Math.PI * 4);
      wIn.push(`${x.toFixed(1)},${(104 - s * 28).toFixed(1)}`);
      wOut.push(`${x.toFixed(1)},${(104 - inv * s * (isCd ? 24 : 44)).toFixed(1)}`);
    }

    const devTitle = `${isPch ? 'P 沟道' : 'N 沟道'}${devType === 'emos' ? '增强型 MOS' : devType === 'dmos' ? '耗尽型 MOS' : ' JFET'} 转移特性`;

    return (
      <div className="qviz-panel">
        <div className="qviz-controls">
          <label className="qviz-slider-label">
            <span>拖动栅源电压 U_GSQ：</span>
            <strong>{uqDisp.toFixed(2)} V</strong>
            <input
              type="range"
              min={sliderMin}
              max={sliderMax}
              step={0.1}
              value={uqN}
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
          <line x1={xLeft} y1={yBot} x2={xRight + 6} y2={yBot} stroke="var(--color-text)" strokeWidth="1.2" />
          <line x1={xZero} y1="184" x2={xZero} y2="26" stroke="var(--color-text)" strokeWidth="1.2" />
          <text x="314" y="196" fontSize="10" textAnchor="end" fill="var(--color-text-2)">u_GS (V)</text>
          <text x={Math.max(46, Math.min(286, xZero + 6))} y="34" fontSize="10" fill="var(--color-text-2)">
            {isPch ? '|i_D|' : 'i_D'}
          </text>
          <polyline points={curvePts.join(' ')} fill="none" stroke="var(--color-text)" strokeWidth="2.1" />
          <line x1={tx1} y1={ty1} x2={tx2} y2={ty2} stroke="var(--color-gold-accent)" strokeWidth="1.7" strokeDasharray="4 2" />
          <circle cx={qx} cy={qy} r="4.5" fill="var(--color-gold-accent)" stroke="var(--color-surface)" strokeWidth="1.3" />
          <text x="22" y="25" fontSize="10.5" fontWeight="700" fill="var(--color-text)">{devTitle}</text>
          <text x="22" y="40" fontSize="9.6" fill="var(--color-gold-accent)">切线斜率等于跨导 g_m = ∂i_D / ∂u_GS</text>

          <rect x="342" y="10" width="286" height="198" fill="var(--color-surface-2)" stroke="var(--color-border)" strokeWidth="1" />
          <text x="356" y="28" fontSize="11" fontWeight="700" fill="var(--color-text)">
            {isCd ? '共漏源极跟随 · 0° 同相输出' : '共源放大 · 180° 反相输出'}
          </text>
          <line x1="354" y1="104" x2="612" y2="104" stroke="var(--color-border-strong)" strokeWidth="1" strokeDasharray="3 3" />
          <polyline points={wIn.join(' ')} fill="none" stroke="var(--color-text-3)" strokeWidth="1.4" strokeDasharray="4 3" />
          <polyline points={wOut.join(' ')} fill="none" stroke="var(--color-gold-accent)" strokeWidth="2.3" />
          <text x="356" y="182" fontSize="10" fill="var(--color-text-3)">虚线：栅极输入 ui(t)</text>
          <text x="356" y="197" fontSize="10" fontWeight="600" fill="var(--color-gold-accent)">
            实线：{isCd ? '源极输出 uo(t) 同相跟随 (0 < Au < 1)' : '漏极输出 uo(t) 反相放大 (-gmR\'L)'}
          </text>
        </svg>
      </div>
    );
  }

  /* ------------------ 3. Feedback Impact Matrix & Metrics ------------------ */
  if (curveKind === 'fb_impact' && spec.feedbackImpact) {
    const fb = spec.feedbackImpact;
    const depth = fbDepth;
    const quadrants = [
      { idx: 0, title: '电压串联', sub: 'Rif ↑ · Rof ↓ · 稳压', x: 24, y: 42 },
      { idx: 1, title: '电压并联', sub: 'Rif ↓ · Rof ↓ · 稳压', x: 170, y: 42 },
      { idx: 2, title: '电流串联', sub: 'Rif ↑ · Rof ↑ · 恒流', x: 24, y: 122 },
      { idx: 3, title: '电流并联', sub: 'Rif ↓ · Rof ↑ · 恒流', x: 170, y: 122 },
    ];

    const statusBanner = fb.isPositive
      ? '正反馈环路增益 AF > 0 · 易进入饱和或自激振荡'
      : fb.isDcOnly
        ? '纯直流负反馈 · 稳定静态 Q 点，交流 Ri / Ro 保持不变'
        : `${fb.topologyName} · 闭环相对误差缩至 ${(100 / depth).toFixed(1)}%`;

    return (
      <div className="qviz-panel">
        <div className="qviz-controls">
          <label className="qviz-slider-label">
            <span>{fb.isDcOnly ? '拖动直流稳定强度：' : fb.isPositive ? '拖动环路反馈强度：' : '拖动反馈深度 (1 + AF)：'}</span>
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
            {statusBanner}
          </span>
        </div>
        <svg viewBox="0 0 640 220" className="qviz-svg" role="img" aria-label="负反馈四组态矩阵与六项性能影响图">
          <rect x="0" y="0" width="640" height="220" fill="var(--color-surface)" />
          <rect x="12" y="10" width="314" height="200" fill="var(--color-surface-2)" stroke="var(--color-border)" strokeWidth="1" />
          <text x="24" y="30" fontSize="10.8" fontWeight="700" fill="var(--color-text)">
            {fb.isDcOnly
              ? '交流四组态矩阵 · 当前纯直流反馈无交流组态'
              : fb.isPositive
                ? '交流负反馈四组态 · 当前为正反馈未匹配'
                : '交流负反馈四组态矩阵 · 取样与比较'}
          </text>
          {quadrants.map((qd) => {
            const active = !fb.isPositive && !fb.isDcOnly && qd.idx === fb.quadrant;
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
                  opacity={fb.isDcOnly || fb.isPositive ? 0.65 : 1}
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

          <rect x="338" y="10" width="290" height="200" fill="var(--color-surface-2)" stroke="var(--color-border)" strokeWidth="1" />
          <text x="350" y="30" fontSize="11" fontWeight="700" fill="var(--color-text)">
            {fb.isDcOnly ? '直流负反馈静态稳定效果' : fb.isPositive ? '正反馈环路失稳特征' : `性能变换方向 · 深度 ${depth}×`}
          </text>
          {fb.metrics.map((m, idx) => {
            const y = 44 + idx * 27;
            const scale =
              m.direction === 'up'
                ? Math.min(1, 0.35 + (depth / 30) * 0.65)
                : m.direction === 'down'
                  ? Math.max(0.12, 0.72 - (depth / 30) * 0.56)
                  : 0.52;
            const fill =
              m.direction === 'up'
                ? fb.isPositive
                  ? 'var(--color-error)'
                  : 'var(--color-success)'
                : m.direction === 'down'
                  ? 'var(--color-gold-accent)'
                  : 'var(--color-text-3)';
            return (
              <g key={m.name}>
                <text x="350" y={y + 12} fontSize="10" fill="var(--color-text)">{m.name}</text>
                <rect x="442" y={y + 3} width="96" height="11" fill="var(--color-surface)" stroke="var(--color-border)" strokeWidth="0.8" />
                <rect x="442" y={y + 3} width={Math.round(96 * scale)} height="11" fill={fill} />
                <text x="544" y={y + 12} fontSize="9.2" fontWeight="600" fill={fill}>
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

  /* ------------------ 4. Op-Amp Integrator & Differentiator (NEW) ------------------ */
  if (curveKind === 'opamp_integrator_diff') {
    const isDiff = intMode === 'diff';
    const halfPeriodMs = 10; // 50 Hz square wave, T = 20 ms
    const uiAmp = 4; // ±4 V square wave
    // Integrator peak-to-peak amplitude ΔuO = (Ui * T/2) / (RC), centered around 0
    const intPeak = Math.min(10, (uiAmp * halfPeriodMs) / (2 * intRcMs));
    const wIn: string[] = [];
    const wOut: string[] = [];
    const steps = 120;
    for (let i = 0; i <= steps; i += 1) {
      const t = i / steps;
      const x = 356 + t * 252;
      const cyc = i === steps ? 0.9999 : (t * 2) % 1;
      const sq = cyc < 0.5 ? uiAmp : -uiAmp;
      let uo: number;
      if (!isDiff) {
        // Inverting integrator: when uI = +Ui (cyc < 0.5), uO falls linearly from +intPeak to -intPeak
        uo = cyc < 0.5 ? intPeak * (1 - 4 * cyc) : intPeak * (-3 + 4 * cyc);
      } else {
        // Inverting differentiator: step change at cyc = 0 (+2*Ui jump -> negative spike) and cyc = 0.5 (-2*Ui jump -> positive spike)
        const localMs = (cyc < 0.5 ? cyc : cyc - 0.5) * 20;
        const decay = Math.exp(-localMs / Math.max(1.2, intRcMs * 0.35));
        uo = (cyc < 0.5 ? -8.5 : 8.5) * decay;
      }
      wIn.push(`${x.toFixed(1)},${(108 - (sq / 10) * 60).toFixed(1)}`);
      wOut.push(`${x.toFixed(1)},${(108 - (uo / 10) * 60).toFixed(1)}`);
    }

    return (
      <div className="qviz-panel">
        <div className="qviz-controls">
          <div className="qviz-mode-pills" role="group" aria-label="切换积分或微分电路">
            <button type="button" className={`qviz-pill ${!isDiff ? 'qviz-pill--active' : ''}`} onClick={() => setIntMode('int')}>
              反相积分 · 方波变三角波
            </button>
            <button type="button" className={`qviz-pill ${isDiff ? 'qviz-pill--active' : ''}`} onClick={() => setIntMode('diff')}>
              反相微分 · 方波变尖脉冲
            </button>
          </div>
          <label className="qviz-slider-label">
            <span>调节时间常数 RC：</span>
            <strong>{intRcMs} ms</strong>
            <input
              type="range"
              min={2}
              max={20}
              step={1}
              value={intRcMs}
              onChange={(e) => setIntRcMs(Number(e.target.value))}
            />
          </label>
          <span className="qviz-status qviz-status--ok">
            {isDiff ? `尖峰衰减时间常数 τ = ${intRcMs} ms` : `三角波峰值 ±${intPeak.toFixed(2)} V · 斜率 ∓${(uiAmp / intRcMs).toFixed(2)} V/ms`}
          </span>
        </div>
        <svg viewBox="0 0 640 218" className="qviz-svg" role="img" aria-label="运放积分与微分电路波形演示">
          <rect x="0" y="0" width="640" height="218" fill="var(--color-surface)" />
          <rect x="12" y="10" width="318" height="198" fill="var(--color-surface-2)" stroke="var(--color-border)" strokeWidth="1" />
          <text x="24" y="30" fontSize="11.2" fontWeight="700" fill="var(--color-text)">
            {isDiff ? '反相微分运算结构 · 电容位于输入支路' : '反相积分运算结构 · 电容位于反馈支路'}
          </text>
          {/* Clean op-amp topology block */}
          <line x1="30" y1="88" x2="78" y2="88" stroke="var(--color-text)" strokeWidth="1.5" />
          <text x="26" y="80" fontSize="10" fill="var(--color-text-2)">ui</text>
          {isDiff ? (
            <>
              <line x1="78" y1="74" x2="78" y2="102" stroke="var(--color-gold-accent)" strokeWidth="2.2" />
              <line x1="88" y1="74" x2="88" y2="102" stroke="var(--color-gold-accent)" strokeWidth="2.2" />
              <text x="83" y="66" fontSize="10" fontWeight="700" textAnchor="middle" fill="var(--color-gold-accent)">C</text>
              <line x1="88" y1="88" x2="152" y2="88" stroke="var(--color-text)" strokeWidth="1.5" />
            </>
          ) : (
            <>
              <rect x="78" y="80" width="44" height="16" fill="var(--color-surface)" stroke="var(--color-text)" strokeWidth="1.4" />
              <text x="100" y="74" fontSize="10" textAnchor="middle" fill="var(--color-text)">R</text>
              <line x1="122" y1="88" x2="152" y2="88" stroke="var(--color-text)" strokeWidth="1.5" />
            </>
          )}
          {/* Feedback branch above op-amp */}
          <polyline points="136,88 136,48 188,48" fill="none" stroke="var(--color-gold-accent)" strokeWidth="1.5" />
          {isDiff ? (
            <>
              <rect x="188" y="40" width="44" height="16" fill="var(--color-surface)" stroke="var(--color-gold-accent)" strokeWidth="1.4" />
              <text x="210" y="35" fontSize="10" textAnchor="middle" fill="var(--color-gold-accent)">R</text>
              <polyline points="232,48 278,48 278,104" fill="none" stroke="var(--color-gold-accent)" strokeWidth="1.5" />
            </>
          ) : (
            <>
              <line x1="205" y1="36" x2="205" y2="60" stroke="var(--color-gold-accent)" strokeWidth="2.2" />
              <line x1="215" y1="36" x2="215" y2="60" stroke="var(--color-gold-accent)" strokeWidth="2.2" />
              <text x="210" y="31" fontSize="10" fontWeight="700" textAnchor="middle" fill="var(--color-gold-accent)">C</text>
              <polyline points="215,48 278,48 278,104" fill="none" stroke="var(--color-gold-accent)" strokeWidth="1.5" />
            </>
          )}
          {/* Op-amp triangle */}
          <polygon points="152,72 152,136 244,104" fill="var(--color-surface)" stroke="var(--color-text)" strokeWidth="1.6" />
          <text x="162" y="92" fontSize="12" fontWeight="700" fill="var(--color-text)">−</text>
          <text x="162" y="122" fontSize="12" fontWeight="700" fill="var(--color-text)">+</text>
          <line x1="152" y1="118" x2="128" y2="118" stroke="var(--color-text)" strokeWidth="1.4" />
          <line x1="128" y1="118" x2="128" y2="136" stroke="var(--color-text)" strokeWidth="1.4" />
          <line x1="118" y1="136" x2="138" y2="136" stroke="var(--color-text)" strokeWidth="1.6" />
          <line x1="244" y1="104" x2="306" y2="104" stroke="var(--color-text)" strokeWidth="1.5" />
          <text x="294" y="96" fontSize="10" fontWeight="700" fill="var(--color-gold-accent)">uo</text>

          <rect x="24" y="148" width="294" height="48" fill="var(--color-surface)" stroke="var(--color-border)" strokeWidth="1" />
          <text x="34" y="167" fontSize="10.2" fontWeight="700" fill="var(--color-text)">
            {isDiff ? '时域方程：uO(t) = -RC · duI/dt' : '时域方程：uO(t) = uO(0) - (1/RC) ∫ uI dt'}
          </text>
          <text x="34" y="186" fontSize="9.8" fill="var(--color-text-2)">
            {isDiff ? '跃变沿产生高幅值反相脉冲，平顶段输出归零' : 'uI 为正恒值时线性下降，uI 为负恒值时线性上升'}
          </text>

          <rect x="342" y="10" width="286" height="198" fill="var(--color-surface-2)" stroke="var(--color-border)" strokeWidth="1" />
          <text x="356" y="28" fontSize="11" fontWeight="700" fill="var(--color-text)">
            {isDiff ? '方波输入与尖脉冲输出波形' : '方波输入与反相三角波输出波形'}
          </text>
          <line x1="354" y1="108" x2="614" y2="108" stroke="var(--color-border-strong)" strokeWidth="1" strokeDasharray="3 3" />
          <polyline points={wIn.join(' ')} fill="none" stroke="var(--color-text-3)" strokeWidth="1.4" strokeDasharray="4 3" />
          <polyline points={wOut.join(' ')} fill="none" stroke="var(--color-gold-accent)" strokeWidth="2.3" />
          <text x="356" y="196" fontSize="10" fill="var(--color-text-2)">
            虚线：输入方波 ±4 V · 实线：输出 uo(t)
          </text>
        </svg>
      </div>
    );
  }

  /* ------------------ 5. Active Filter 2nd-Order Bode Response (NEW) ------------------ */
  if (curveKind === 'opamp_filter_bode') {
    const qVal = 1 / Math.max(0.05, 3 - filterAuf);
    const isNearOsc = filterAuf >= 2.7;
    const isButterworth = Math.abs(filterAuf - 1.586) < 0.12;
    const bodePts: string[] = [];

    for (let i = 0; i <= 90; i += 1) {
      const r = Math.pow(10, -1.2 + (i / 90) * 2.4); // f / f0 in [0.063, 15.8]
      const x = 48 + (i / 90) * 260;
      const denom = Math.sqrt(Math.pow(1 - r * r, 2) + Math.pow(r / qVal, 2));
      let gainNorm: number;
      if (filterKind === 'lpf') gainNorm = 1 / denom;
      else if (filterKind === 'hpf') gainNorm = (r * r) / denom;
      else if (filterKind === 'bpf') gainNorm = (r / qVal) / denom;
      else gainNorm = Math.abs(1 - r * r) / denom; // BEF notch

      const db = Math.max(-36, Math.min(18, 20 * Math.log10(Math.max(1e-3, gainNorm))));
      // Map +18 dB -> y=34, 0 dB -> y=82, -36 dB -> y=178
      const y = 82 - (db / 18) * 48;
      bodePts.push(`${x.toFixed(1)},${Math.max(30, Math.min(182, y)).toFixed(1)}`);
    }

    const filterLabels: Record<'lpf' | 'hpf' | 'bpf' | 'bef', string> = {
      lpf: '二阶低通 LPF',
      hpf: '二阶高通 HPF',
      bpf: '二阶带通 BPF',
      bef: '二阶带阻 BEF',
    };

    return (
      <div className="qviz-panel">
        <div className="qviz-controls">
          <div className="qviz-mode-pills" role="group" aria-label="切换有源滤波器类型">
            {(['lpf', 'hpf', 'bpf', 'bef'] as const).map((fk) => (
              <button
                key={fk}
                type="button"
                className={`qviz-pill ${filterKind === fk ? 'qviz-pill--active' : ''}`}
                onClick={() => setFilterKind(fk)}
              >
                {filterLabels[fk]}
              </button>
            ))}
          </div>
          <label className="qviz-slider-label">
            <span>调节通带增益 Auf = 1+Rf/R1：</span>
            <strong>{filterAuf.toFixed(2)}</strong>
            <input
              type="range"
              min={1.0}
              max={2.9}
              step={0.05}
              value={filterAuf}
              onChange={(e) => setFilterAuf(Number(e.target.value))}
            />
          </label>
          <span className={`qviz-status ${isNearOsc ? 'qviz-status--warn' : 'qviz-status--ok'}`}>
            Q = {qVal.toFixed(2)} · {isNearOsc ? '逼近 Auf = 3 自激临界' : isButterworth ? '接近巴特沃斯最平坦响应' : '满足 Auf < 3 稳定滤波'}
          </span>
        </div>
        <svg viewBox="0 0 640 218" className="qviz-svg" role="img" aria-label="二阶有源滤波器幅频响应波特图">
          <rect x="0" y="0" width="640" height="218" fill="var(--color-surface)" />
          <rect x="12" y="10" width="318" height="198" fill="var(--color-surface-2)" stroke="var(--color-border)" strokeWidth="1" />
          <line x1="48" y1="182" x2="314" y2="182" stroke="var(--color-text)" strokeWidth="1.2" />
          <line x1="48" y1="182" x2="48" y2="26" stroke="var(--color-text)" strokeWidth="1.2" />
          {/* 0 dB & -3 dB baselines */}
          <line x1="48" y1="82" x2="312" y2="82" stroke="var(--color-border-strong)" strokeWidth="1" strokeDasharray="4 3" />
          <line x1="48" y1="90" x2="312" y2="90" stroke="var(--color-success)" strokeWidth="0.9" strokeDasharray="2 2" />
          <line x1="178" y1="28" x2="178" y2="182" stroke="var(--color-gold-accent)" strokeWidth="1.1" strokeDasharray="3 3" />
          <polyline
            points={bodePts.join(' ')}
            fill="none"
            stroke={isNearOsc ? 'var(--color-error)' : 'var(--color-gold-accent)'}
            strokeWidth="2.4"
          />
          <text x="20" y="85" fontSize="9.2" fill="var(--color-text-2)">0 dB</text>
          <text x="16" y="182" fontSize="9.2" fill="var(--color-text-3)">-36dB</text>
          <text x="178" y="198" fontSize="10" fontWeight="700" textAnchor="middle" fill="var(--color-gold-ink)">f0</text>
          <text x="56" y="25" fontSize="10.5" fontWeight="700" fill="var(--color-text)">
            {filterLabels[filterKind]} 归一化幅频曲线
          </text>

          <rect x="342" y="10" width="286" height="198" fill="var(--color-surface-2)" stroke="var(--color-border)" strokeWidth="1" />
          <text x="356" y="30" fontSize="11" fontWeight="700" fill="var(--color-text)">VCVS 稳定边界与工程选型</text>
          <rect x="356" y="44" width="258" height="46" fill="var(--color-surface)" stroke="var(--color-border)" strokeWidth="1" />
          <text x="366" y="63" fontSize="10.2" fontWeight="700" fill="var(--color-text)">品质因数 Q = 1 / (3 - Auf) = {qVal.toFixed(2)}</text>
          <text x="366" y="81" fontSize="9.8" fill="var(--color-text-2)">特征频率 f0 = 1 / (2πRC)，阻带衰减 ±40 dB/dec</text>
          <rect x="356" y="100" width="258" height="94" fill="var(--color-surface)" stroke={isNearOsc ? 'var(--color-error)' : 'var(--color-border)'} strokeWidth="1" />
          <text x="366" y="120" fontSize="10.2" fontWeight="700" fill={isNearOsc ? 'var(--color-error)' : 'var(--color-gold-ink)'}>
            关键条件：滤波稳定须满足 Auf &lt; 3
          </text>
          <text x="366" y="140" fontSize="9.8" fill="var(--color-text-2)">• Auf = 1.586 时 Q = 0.707，通带最平坦</text>
          <text x="366" y="159" fontSize="9.8" fill="var(--color-text-2)">• Auf 越靠近 3，f0 附近谐振峰越尖锐</text>
          <text x="366" y="178" fontSize="9.8" fill="var(--color-text-2)">• 若 Auf ≥ 3 则变为文氏电桥自激振荡</text>
        </svg>
      </div>
    );
  }

  /* ------------------ 6. Op-Amp Linear / Single Comp / Hysteresis VTC ------------------ */
  if (curveKind === 'opamp_vtc') {
    const isHyst = family === 'opamp_comp_hyst';
    const isSingle = family === 'opamp_comp_single';
    const isWin = isSingle && Boolean(params.isWindowComp);
    const isInv = params.inverting;
    const uz = Math.max(3, Math.min(15, params.uz ?? 6));

    // Dynamic scaling so curves with UZ = 12 V never overflow the SVG box
    const utHystPos = +(uz * compRatio).toFixed(2);
    const utHystNeg = -+(uz * compRatio).toFixed(2);
    const utEffPos = isHyst ? Math.max(utHystPos, utHystNeg) : isWin ? Math.max(1.5, Math.abs(singleUt) || 3) : singleUt;
    const utEffNeg = isHyst ? Math.min(utHystPos, utHystNeg) : isWin ? -Math.max(1.5, Math.abs(singleUt) || 3) : singleUt;

    const yScaleMax = Math.max(8, Math.ceil(uz * 1.25));
    const xScaleMax = Math.max(8, Math.ceil(Math.max(uz, Math.abs(utEffPos), Math.abs(utEffNeg)) * 1.25));
    const mapX = (u: number) => 170 + (Math.max(-xScaleMax, Math.min(xScaleMax, u)) / xScaleMax) * 124;
    const mapY = (u: number) => 108 - (Math.max(-yScaleMax, Math.min(yScaleMax, u)) / yScaleMax) * 72;

    const signedGain = isInv ? -linGain : linGain;
    const satInput = uz / Math.max(0.2, linGain);

    const wIn: string[] = [];
    const wOut: string[] = [];
    const inAmp = Math.min(xScaleMax * 0.85, Math.max(5.5, Math.abs(utEffPos) + 2));
    let stateHigh = isInv;
    for (let i = 0; i <= 100; i += 1) {
      const t = i / 100;
      const x = 356 + t * 250;
      const ui = inAmp * Math.sin(t * Math.PI * 3);
      wIn.push(`${x.toFixed(1)},${(108 - (ui / yScaleMax) * 62).toFixed(1)}`);
      let uo: number;
      if (isHyst) {
        if (isInv) {
          if (stateHigh && ui >= utEffPos) stateHigh = false;
          if (!stateHigh && ui <= utEffNeg) stateHigh = true;
        } else {
          if (!stateHigh && ui >= utEffPos) stateHigh = true;
          if (stateHigh && ui <= utEffNeg) stateHigh = false;
        }
        uo = stateHigh ? uz : -uz;
      } else if (isWin) {
        uo = ui > utEffNeg && ui < utEffPos ? uz : -uz;
      } else if (isSingle) {
        uo = isInv ? (ui >= singleUt ? -uz : uz) : ui >= singleUt ? uz : -uz;
      } else {
        uo = Math.max(-uz, Math.min(uz, signedGain * ui));
      }
      wOut.push(`${x.toFixed(1)},${(108 - (uo / yScaleMax) * 62).toFixed(1)}`);
    }

    return (
      <div className="qviz-panel">
        <div className="qviz-controls">
          {isHyst ? (
            <label className="qviz-slider-label">
              <span>拖动正反馈系数 F = R1/(R1+R2)：</span>
              <strong>{compRatio.toFixed(2)} (UT = {utEffNeg.toFixed(1)}V / +{utEffPos.toFixed(1)}V)</strong>
              <input
                type="range"
                min={0.15}
                max={0.65}
                step={0.05}
                value={compRatio}
                onChange={(e) => setCompRatio(Number(e.target.value))}
              />
            </label>
          ) : isSingle ? (
            <label className="qviz-slider-label">
              <span>{isWin ? '拖动窗口半宽门限 |UT|：' : '拖动参考门限电压 UT：'}</span>
              <strong>{isWin ? `±${utEffPos.toFixed(1)} V` : `${singleUt >= 0 ? '+' : ''}${singleUt.toFixed(1)} V`}</strong>
              <input
                type="range"
                min={isWin ? 1.5 : -4}
                max={4}
                step={0.5}
                value={isWin ? utEffPos : singleUt}
                onChange={(e) => setSingleUt(Number(e.target.value))}
              />
            </label>
          ) : (
            <label className="qviz-slider-label">
              <span>拖动闭环电压增益 |Auf|：</span>
              <strong>{signedGain >= 0 ? `+${signedGain.toFixed(1)}` : signedGain.toFixed(1)}</strong>
              <input
                type="range"
                min={0.5}
                max={5.0}
                step={0.5}
                value={linGain}
                onChange={(e) => setLinGain(Number(e.target.value))}
              />
            </label>
          )}
          <span className="qviz-status qviz-status--ok">
            {isHyst
              ? `${isInv ? '反相顺时针' : '同相逆时针'} · 回差 ΔUT = ${(utEffPos - utEffNeg).toFixed(2)} V`
              : isWin
                ? `窗口内输出 +${uz} V`
                : isSingle
                  ? `${isInv ? '反相' : '同相'}单限翻转 · ±${uz} V`
                  : `${isInv ? '反相线性' : '同相线性'} · 限幅 ±${uz} V`}
          </span>
        </div>
        <svg viewBox="0 0 640 218" className="qviz-svg" role="img" aria-label="运放电压传输特性与输入输出波形">
          <rect x="0" y="0" width="640" height="218" fill="var(--color-surface)" />
          <rect x="12" y="10" width="318" height="198" fill="var(--color-surface-2)" stroke="var(--color-border)" strokeWidth="1" />
          <line x1="36" y1="108" x2="306" y2="108" stroke="var(--color-text)" strokeWidth="1.1" />
          <line x1="170" y1="192" x2="170" y2="26" stroke="var(--color-text)" strokeWidth="1.1" />
          <text x="304" y="122" fontSize="9.8" textAnchor="end" fill="var(--color-text-2)">u_I (V)</text>
          <text x="176" y="34" fontSize="9.8" fill="var(--color-text-2)">u_O (V)</text>
          <text x="164" y={mapY(uz) - 3} fontSize="8.8" textAnchor="end" fill="var(--color-text-3)">+{uz}V</text>
          <text x="164" y={mapY(-uz) + 10} fontSize="8.8" textAnchor="end" fill="var(--color-text-3)">-{uz}V</text>

          {isHyst ? (
            isInv ? (
              <g>
                <polyline
                  points={`${mapX(-xScaleMax * 0.94)},${mapY(uz)} ${mapX(utEffPos)},${mapY(uz)} ${mapX(utEffPos)},${mapY(-uz)} ${mapX(xScaleMax * 0.94)},${mapY(-uz)}`}
                  fill="none"
                  stroke="var(--color-gold-accent)"
                  strokeWidth="2.2"
                />
                <polyline
                  points={`${mapX(utEffPos)},${mapY(-uz)} ${mapX(utEffNeg)},${mapY(-uz)} ${mapX(utEffNeg)},${mapY(uz)}`}
                  fill="none"
                  stroke="var(--color-text)"
                  strokeWidth="2.0"
                  strokeDasharray="5 3"
                />
                {/* CW arrowheads */}
                <polygon points={`${mapX((utEffNeg + utEffPos) / 2) + 4},${mapY(uz)} ${mapX((utEffNeg + utEffPos) / 2) - 3},${mapY(uz) - 3.5} ${mapX((utEffNeg + utEffPos) / 2) - 3},${mapY(uz) + 3.5}`} fill="var(--color-gold-accent)" />
                <polygon points={`${mapX(utEffPos)},${108 + 4} ${mapX(utEffPos) - 3.5},${108 - 3} ${mapX(utEffPos) + 3.5},${108 - 3}`} fill="var(--color-gold-accent)" />
                <polygon points={`${mapX((utEffNeg + utEffPos) / 2) - 4},${mapY(-uz)} ${mapX((utEffNeg + utEffPos) / 2) + 3},${mapY(-uz) - 3.5} ${mapX((utEffNeg + utEffPos) / 2) + 3},${mapY(-uz) + 3.5}`} fill="var(--color-text)" />
                <polygon points={`${mapX(utEffNeg)},${108 - 4} ${mapX(utEffNeg) - 3.5},${108 + 3} ${mapX(utEffNeg) + 3.5},${108 + 3}`} fill="var(--color-text)" />
                <text x={mapX(utEffPos) + 5} y="102" fontSize="9.2" fill="var(--color-gold-accent)" fontWeight="700">UT+</text>
                <text x={mapX(utEffNeg) - 24} y="122" fontSize="9.2" fill="var(--color-text)" fontWeight="700">UT-</text>
                <text x="24" y="198" fontSize="9.2" fill="var(--color-text-3)">顺时针 CW · 实线增大 / 虚线减小</text>
              </g>
            ) : (
              <g>
                <polyline
                  points={`${mapX(-xScaleMax * 0.94)},${mapY(-uz)} ${mapX(utEffPos)},${mapY(-uz)} ${mapX(utEffPos)},${mapY(uz)} ${mapX(xScaleMax * 0.94)},${mapY(uz)}`}
                  fill="none"
                  stroke="var(--color-gold-accent)"
                  strokeWidth="2.2"
                />
                <polyline
                  points={`${mapX(utEffPos)},${mapY(uz)} ${mapX(utEffNeg)},${mapY(uz)} ${mapX(utEffNeg)},${mapY(-uz)}`}
                  fill="none"
                  stroke="var(--color-text)"
                  strokeWidth="2.0"
                  strokeDasharray="5 3"
                />
                {/* CCW arrowheads */}
                <polygon points={`${mapX((utEffNeg + utEffPos) / 2) + 4},${mapY(-uz)} ${mapX((utEffNeg + utEffPos) / 2) - 3},${mapY(-uz) - 3.5} ${mapX((utEffNeg + utEffPos) / 2) - 3},${mapY(-uz) + 3.5}`} fill="var(--color-gold-accent)" />
                <polygon points={`${mapX(utEffPos)},${108 - 4} ${mapX(utEffPos) - 3.5},${108 + 3} ${mapX(utEffPos) + 3.5},${108 + 3}`} fill="var(--color-gold-accent)" />
                <polygon points={`${mapX((utEffNeg + utEffPos) / 2) - 4},${mapY(uz)} ${mapX((utEffNeg + utEffPos) / 2) + 3},${mapY(uz) - 3.5} ${mapX((utEffNeg + utEffPos) / 2) + 3},${mapY(uz) + 3.5}`} fill="var(--color-text)" />
                <polygon points={`${mapX(utEffNeg)},${108 + 4} ${mapX(utEffNeg) - 3.5},${108 - 3} ${mapX(utEffNeg) + 3.5},${108 - 3}`} fill="var(--color-text)" />
                <text x={mapX(utEffPos) + 5} y="122" fontSize="9.2" fill="var(--color-gold-accent)" fontWeight="700">UT+</text>
                <text x={mapX(utEffNeg) - 24} y="102" fontSize="9.2" fill="var(--color-text)" fontWeight="700">UT-</text>
                <text x="24" y="198" fontSize="9.2" fill="var(--color-text-3)">逆时针 CCW · 实线增大 / 虚线减小</text>
              </g>
            )
          ) : isWin ? (
            <polyline
              points={`${mapX(-xScaleMax * 0.94)},${mapY(-uz)} ${mapX(utEffNeg)},${mapY(-uz)} ${mapX(utEffNeg)},${mapY(uz)} ${mapX(utEffPos)},${mapY(uz)} ${mapX(utEffPos)},${mapY(-uz)} ${mapX(xScaleMax * 0.94)},${mapY(-uz)}`}
              fill="none"
              stroke="var(--color-gold-accent)"
              strokeWidth="2.3"
            />
          ) : isSingle ? (
            <g>
              <polyline
                points={`${mapX(-xScaleMax * 0.94)},${mapY(isInv ? uz : -uz)} ${mapX(singleUt)},${mapY(isInv ? uz : -uz)} ${mapX(singleUt)},${mapY(isInv ? -uz : uz)} ${mapX(xScaleMax * 0.94)},${mapY(isInv ? -uz : uz)}`}
                fill="none"
                stroke="var(--color-gold-accent)"
                strokeWidth="2.3"
              />
              <circle cx={mapX(singleUt)} cy="108" r="3.4" fill="var(--color-gold-accent)" />
              <text x={mapX(singleUt) + 5} y="102" fontSize="9.4" fontWeight="700" fill="var(--color-gold-accent)">
                UT={singleUt.toFixed(1)}V
              </text>
            </g>
          ) : (
            <polyline
              points={`${mapX(-xScaleMax * 0.94)},${mapY(isInv ? uz : -uz)} ${mapX(-Math.min(xScaleMax * 0.94, satInput))},${mapY(isInv ? uz : -uz)} ${mapX(Math.min(xScaleMax * 0.94, satInput))},${mapY(isInv ? -uz : uz)} ${mapX(xScaleMax * 0.94)},${mapY(isInv ? -uz : uz)}`}
              fill="none"
              stroke="var(--color-gold-accent)"
              strokeWidth="2.3"
            />
          )}
          <text x="24" y="28" fontSize="10.5" fontWeight="700" fill="var(--color-text)">
            电压传输特性 u_O(u_I)
          </text>

          <rect x="342" y="10" width="286" height="198" fill="var(--color-surface-2)" stroke="var(--color-border)" strokeWidth="1" />
          <text x="356" y="28" fontSize="11" fontWeight="700" fill="var(--color-text)">时域波形响应对照</text>
          <line x1="354" y1="108" x2="612" y2="108" stroke="var(--color-border-strong)" strokeWidth="1" strokeDasharray="3 3" />
          {(isHyst || isWin) && (
            <>
              <line x1="354" y1={108 - (utEffPos / yScaleMax) * 62} x2="612" y2={108 - (utEffPos / yScaleMax) * 62} stroke="var(--color-gold-border)" strokeWidth="0.9" strokeDasharray="3 3" />
              <line x1="354" y1={108 - (utEffNeg / yScaleMax) * 62} x2="612" y2={108 - (utEffNeg / yScaleMax) * 62} stroke="var(--color-gold-border)" strokeWidth="0.9" strokeDasharray="3 3" />
            </>
          )}
          {isSingle && !isWin && (
            <line x1="354" y1={108 - (singleUt / yScaleMax) * 62} x2="612" y2={108 - (singleUt / yScaleMax) * 62} stroke="var(--color-gold-border)" strokeWidth="0.9" strokeDasharray="3 3" />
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

  /* ------------------ 7. Wien Bridge Sine Oscillator ------------------ */
  if (curveKind === 'osc_wien_bode') {
    const cUf = 0.01;
    const f0 = 1 / (2 * Math.PI * oscR * 1e3 * cUf * 1e-6);

    const magPts: string[] = [];
    const phPts: string[] = [];
    for (let i = 0; i <= 80; i += 1) {
      const ratio = Math.pow(10, -1 + (i / 80) * 2);
      const x = 44 + (i / 80) * 246;
      const denom = Math.sqrt(9 + Math.pow(ratio - 1 / ratio, 2));
      const fMag = 1 / denom;
      const yMag = 178 - (fMag / 0.38) * 136;
      const phiDeg = -Math.atan((ratio - 1 / ratio) / 3) * (180 / Math.PI);
      const yPh = 108 - (phiDeg / 90) * 64;
      magPts.push(`${x.toFixed(1)},${yMag.toFixed(1)}`);
      phPts.push(`${x.toFixed(1)},${yPh.toFixed(1)}`);
    }
    const xF0 = 44 + 0.5 * 246;

    return (
      <div className="qviz-panel">
        <div className="qviz-controls">
          <label className="qviz-slider-label">
            <span>拖动选频电阻 R (C = 0.01 μF)：</span>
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
            谐振频率 f0 = {f0 >= 1000 ? `${(f0 / 1000).toFixed(2)} kHz` : `${Math.round(f0)} Hz`} · 起振需 Rf &gt; 2R1
          </span>
        </div>
        <svg viewBox="0 0 640 218" className="qviz-svg" role="img" aria-label="文氏电桥选频特性与正弦起振波形">
          <rect x="0" y="0" width="640" height="218" fill="var(--color-surface)" />
          <rect x="12" y="10" width="318" height="198" fill="var(--color-surface-2)" stroke="var(--color-border)" strokeWidth="1" />
          <line x1="44" y1="178" x2="292" y2="178" stroke="var(--color-text)" strokeWidth="1.2" />
          <line x1="44" y1="178" x2="44" y2="28" stroke="var(--color-text)" strokeWidth="1.2" />
          {/* Explicit 0 deg horizontal reference baseline & right phase ticks */}
          <line x1="44" y1="108" x2="292" y2="108" stroke="var(--color-border-strong)" strokeWidth="1" strokeDasharray="3 3" />
          <line x1="292" y1="178" x2="292" y2="34" stroke="var(--color-border-strong)" strokeWidth="1" />
          <text x="296" y="48" fontSize="9" fill="var(--color-text-3)">+90°</text>
          <text x="296" y="111" fontSize="9.2" fontWeight="700" fill="var(--color-text-2)">0°</text>
          <text x="296" y="176" fontSize="9" fill="var(--color-text-3)">-90°</text>

          <line x1={xF0} y1="178" x2={xF0} y2="38" stroke="var(--color-gold-accent)" strokeWidth="1.2" strokeDasharray="4 3" />
          <polyline points={magPts.join(' ')} fill="none" stroke="var(--color-gold-accent)" strokeWidth="2.3" />
          <polyline points={phPts.join(' ')} fill="none" stroke="var(--color-text-3)" strokeWidth="1.5" strokeDasharray="4 3" />
          <circle cx={xF0} cy={178 - (1 / 3 / 0.38) * 136} r="4.5" fill="var(--color-gold-accent)" />
          <circle cx={xF0} cy="108" r="3.4" fill="var(--color-text-2)" />
          <text x="24" y="25" fontSize="10.5" fontWeight="700" fill="var(--color-text)">RC 串并联选频特性 |F(f)| 与 φF(f)</text>
          <text x={xF0 + 8} y="54" fontSize="9.8" fontWeight="700" fill="var(--color-gold-accent)">|F|=1/3</text>
          <text x={xF0 + 8} y="102" fontSize="9.4" fontWeight="600" fill="var(--color-text-2)">φF(f0)=0°</text>
          <text x={xF0} y="195" fontSize="10" textAnchor="middle" fill="var(--color-text-2)">f0</text>

          <rect x="342" y="10" width="286" height="198" fill="var(--color-surface-2)" stroke="var(--color-border)" strokeWidth="1" />
          <text x="356" y="28" fontSize="11" fontWeight="700" fill="var(--color-text)">起振建立与稳幅正弦输出</text>
          <line x1="354" y1="108" x2="614" y2="108" stroke="var(--color-border-strong)" strokeWidth="1" strokeDasharray="3 3" />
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
          <text x="356" y="196" fontSize="10" fill="var(--color-text-2)">起振需 |AF| &gt; 1，稳幅平衡后 |AF| = 1</text>
        </svg>
      </div>
    );
  }

  /* ------------------ 8. LC Three-Point & Quartz Crystal Oscillator (NEW) ------------------ */
  if (curveKind === 'osc_lc_tank') {
    const isCrys = lcMode === 'crystal';
    const lUh = 10; // 10 uH
    const f0Mhz = 1 / (2 * Math.PI * Math.sqrt(lUh * 1e-6 * lcCapPf * 1e-12)) / 1e6;

    const zPts: string[] = [];
    const phPts: string[] = [];
    for (let i = 0; i <= 88; i += 1) {
      const ratio = 0.5 + (i / 88) * 1.0; // f/f0 in [0.5, 1.5]
      const x = 44 + (i / 88) * 246;
      const q = 8;
      const detune = q * (ratio - 1 / ratio);
      const zNorm = 1 / Math.sqrt(1 + detune * detune);
      const phiDeg = -Math.atan(detune) * (180 / Math.PI);
      zPts.push(`${x.toFixed(1)},${(178 - zNorm * 136).toFixed(1)}`);
      phPts.push(`${x.toFixed(1)},${(108 - (phiDeg / 90) * 62).toFixed(1)}`);
    }

    // Quartz crystal reactance X(f) across fs (x=136) and fp (x=196)
    const xLeftBranch: string[] = [];
    const xInductiveBranch: string[] = [];
    const xRightBranch: string[] = [];
    for (let i = 0; i <= 30; i += 1) {
      const u = i / 30;
      const x = 46 + u * 86;
      const val = -1.6 + 1.6 * Math.pow(u, 0.55); // capacitive below fs, crosses 0 at fs
      xLeftBranch.push(`${x.toFixed(1)},${(108 - val * 40).toFixed(1)}`);
    }
    for (let i = 0; i <= 26; i += 1) {
      const u = i / 26;
      const x = 132 + u * 56;
      const val = Math.min(1.8, 0.35 * Math.tan(u * 1.38)); // inductive window fs < f < fp
      xInductiveBranch.push(`${x.toFixed(1)},${(108 - val * 38).toFixed(1)}`);
    }
    for (let i = 0; i <= 30; i += 1) {
      const u = i / 30;
      const x = 196 + u * 96;
      const val = Math.max(-1.8, -0.35 / Math.max(0.18, u + 0.16)); // capacitive above fp
      xRightBranch.push(`${x.toFixed(1)},${(108 - val * 38).toFixed(1)}`);
    }

    return (
      <div className="qviz-panel">
        <div className="qviz-controls">
          <div className="qviz-mode-pills" role="group" aria-label="切换 LC 谐振或石英晶体特性">
            <button type="button" className={`qviz-pill ${!isCrys ? 'qviz-pill--active' : ''}`} onClick={() => setLcMode('lc')}>
              LC 并联谐振选频
            </button>
            <button type="button" className={`qviz-pill ${isCrys ? 'qviz-pill--active' : ''}`} onClick={() => setLcMode('crystal')}>
              石英晶体电抗曲线
            </button>
          </div>
          <label className="qviz-slider-label">
            <span>调节谐振电容 C (L = 10 μH)：</span>
            <strong>{lcCapPf} pF</strong>
            <input
              type="range"
              min={20}
              max={400}
              step={10}
              value={lcCapPf}
              onChange={(e) => setLcCapPf(Number(e.target.value))}
            />
          </label>
          <span className="qviz-status qviz-status--ok">
            {isCrys ? '并联晶振工作在 fs < f < fp 感性窗口' : `谐振频率 f0 = ${f0Mhz.toFixed(2)} MHz`}
          </span>
        </div>
        <svg viewBox="0 0 640 218" className="qviz-svg" role="img" aria-label="LC 谐振阻抗曲线与石英晶体电抗特性">
          <rect x="0" y="0" width="640" height="218" fill="var(--color-surface)" />
          <rect x="12" y="10" width="318" height="198" fill="var(--color-surface-2)" stroke="var(--color-border)" strokeWidth="1" />
          {!isCrys ? (
            <g>
              <line x1="44" y1="178" x2="294" y2="178" stroke="var(--color-text)" strokeWidth="1.2" />
              <line x1="44" y1="178" x2="44" y2="28" stroke="var(--color-text)" strokeWidth="1.2" />
              <line x1="44" y1="108" x2="294" y2="108" stroke="var(--color-border-strong)" strokeWidth="1" strokeDasharray="3 3" />
              <line x1="167" y1="36" x2="167" y2="178" stroke="var(--color-gold-accent)" strokeWidth="1.2" strokeDasharray="4 3" />
              <polyline points={zPts.join(' ')} fill="none" stroke="var(--color-gold-accent)" strokeWidth="2.4" />
              <polyline points={phPts.join(' ')} fill="none" stroke="var(--color-text-3)" strokeWidth="1.5" strokeDasharray="4 3" />
              <circle cx="167" cy="42" r="4.4" fill="var(--color-gold-accent)" />
              <circle cx="167" cy="108" r="3.4" fill="var(--color-text-2)" />
              <text x="24" y="25" fontSize="10.5" fontWeight="700" fill="var(--color-text)">LC 并联谐振阻抗 |Z(f)| 与相位 φZ</text>
              <text x="174" y="52" fontSize="9.6" fontWeight="700" fill="var(--color-gold-accent)">|Z|max 纯阻性</text>
              <text x="58" y="168" fontSize="9.2" fill="var(--color-text-3)">f &lt; f0 感性</text>
              <text x="220" y="168" fontSize="9.2" fill="var(--color-text-3)">f &gt; f0 容性</text>
              <text x="167" y="195" fontSize="10" fontWeight="700" textAnchor="middle" fill="var(--color-text)">
                f0 = {f0Mhz.toFixed(2)} MHz
              </text>
              <text x="298" y="111" fontSize="9" fill="var(--color-text-2)">0°</text>
            </g>
          ) : (
            <g>
              {/* Shaded inductive window fs < f < fp */}
              <rect x="132" y="34" width="60" height="74" fill="var(--color-gold-soft)" opacity="0.7" />
              <line x1="44" y1="108" x2="306" y2="108" stroke="var(--color-text)" strokeWidth="1.2" />
              <line x1="44" y1="186" x2="44" y2="28" stroke="var(--color-text)" strokeWidth="1.2" />
              <line x1="132" y1="34" x2="132" y2="182" stroke="var(--color-success)" strokeWidth="1.1" strokeDasharray="3 3" />
              <line x1="192" y1="34" x2="192" y2="182" stroke="var(--color-error)" strokeWidth="1.1" strokeDasharray="3 3" />
              <polyline points={xLeftBranch.join(' ')} fill="none" stroke="var(--color-text-3)" strokeWidth="1.9" />
              <polyline points={xInductiveBranch.join(' ')} fill="none" stroke="var(--color-gold-accent)" strokeWidth="2.6" />
              <polyline points={xRightBranch.join(' ')} fill="none" stroke="var(--color-text-3)" strokeWidth="1.9" />
              <circle cx="132" cy="108" r="4" fill="var(--color-success)" />
              <text x="24" y="25" fontSize="10.5" fontWeight="700" fill="var(--color-text)">石英晶体电抗特性 X(f)</text>
              <text x="162" y="54" fontSize="9.5" fontWeight="700" textAnchor="middle" fill="var(--color-gold-ink)">感性区</text>
              <text x="162" y="68" fontSize="9" textAnchor="middle" fill="var(--color-gold-ink)">fs &lt; f &lt; fp</text>
              <text x="132" y="196" fontSize="9.8" fontWeight="700" textAnchor="middle" fill="var(--color-success)">fs (串联)</text>
              <text x="196" y="196" fontSize="9.8" fontWeight="700" textAnchor="middle" fill="var(--color-error)">fp (并联)</text>
              <text x="298" y="102" fontSize="9.5" textAnchor="end" fill="var(--color-text-2)">f</text>
              <text x="52" y="40" fontSize="9.5" fill="var(--color-text-2)">+X (感性)</text>
              <text x="52" y="178" fontSize="9.5" fill="var(--color-text-3)">-X (容性)</text>
            </g>
          )}

          <rect x="342" y="10" width="286" height="198" fill="var(--color-surface-2)" stroke="var(--color-border)" strokeWidth="1" />
          <text x="356" y="28" fontSize="11" fontWeight="700" fill="var(--color-text)">
            {isCrys ? '石英晶体高稳频正弦输出' : 'LC 三点式相位平衡判据与输出'}
          </text>
          <rect x="356" y="42" width="258" height="58" fill="var(--color-surface)" stroke="var(--color-border)" strokeWidth="1" />
          <text x="366" y="62" fontSize="10.2" fontWeight="700" fill="var(--color-gold-ink)">
            {isCrys ? '串联型：f = fs 呈纯阻短路正反馈' : '三点式口诀：射同基反 / 源同栅反'}
          </text>
          <text x="366" y="82" fontSize="9.6" fill="var(--color-text-2)">
            {isCrys ? '并联型：晶体等效为高 Q 电感接入电容三点式' : 'Xbe 与 Xce 电抗同性质，Xcb 为异性质'}
          </text>
          <line x1="356" y1="146" x2="614" y2="146" stroke="var(--color-border-strong)" strokeWidth="1" strokeDasharray="3 3" />
          <polyline
            points={Array.from({ length: 85 }, (_, i) => {
              const t = i / 84;
              const x = 356 + t * 256;
              const y = 146 - 30 * Math.sin(t * Math.PI * 10);
              return `${x.toFixed(1)},${y.toFixed(1)}`;
            }).join(' ')}
            fill="none"
            stroke="var(--color-gold-accent)"
            strokeWidth="2.1"
          />
          <text x="356" y="196" fontSize="9.8" fill="var(--color-text-2)">高频等幅正弦波 · f0 = 1 / (2π√LC)</text>
        </svg>
      </div>
    );
  }

  /* ------------------ 9. Non-Sine Wave Oscillator (Fixed Left VTC + Right Inverting Triangle) ------------------ */
  if (curveKind === 'osc_nonsine_wave') {
    const uz = params.uz ?? 6;
    const ut = +(uz * nonsineRatio).toFixed(2); // Non-inverting hysteresis ±UT = ±(R1/R2)*UZ
    const xScale = Math.max(8, uz * 1.25);
    const mapX = (u: number) => 170 + (Math.max(-xScale, Math.min(xScale, u)) / xScale) * 124;
    const mapY = (u: number) => 108 - (Math.max(-xScale, Math.min(xScale, u)) / xScale) * 70;

    // Right panel: Square wave uO1 (±UZ) + True INVERTING integrator triangle wave uO2 (falls when uO1=+UZ, rises when uO1=-UZ)
    const sqPts: string[] = [];
    const triPts: string[] = [];
    const triScale = Math.min(1, nonsineRatio * 1.15);
    for (let i = 0; i <= 80; i += 1) {
      const t = i / 80;
      const x = 356 + t * 252;
      // Avoid right-edge wrap spike at i = 80
      const cyc = i === 80 ? 0.9999 : (t * 2) % 1;
      const sq = cyc < 0.5 ? 1 : -1;
      // True inverting integrator: duO2/dt = -uO1/(RC) -> falls from +1 to -1 when sq = +1, rises from -1 to +1 when sq = -1
      const tri = (cyc < 0.5 ? 1 - 4 * cyc : -3 + 4 * cyc) * triScale;
      sqPts.push(`${x.toFixed(1)},${(108 - sq * 52).toFixed(1)}`);
      triPts.push(`${x.toFixed(1)},${(108 - tri * 44).toFixed(1)}`);
    }

    return (
      <div className="qviz-panel">
        <div className="qviz-controls">
          <label className="qviz-slider-label">
            <span>拖动门限比 R1 / R2：</span>
            <strong>{nonsineRatio.toFixed(2)} (±UT = ±{ut} V)</strong>
            <input
              type="range"
              min={0.25}
              max={0.85}
              step={0.05}
              value={nonsineRatio}
              onChange={(e) => setNonsineRatio(Number(e.target.value))}
            />
          </label>
          <span className="qviz-status qviz-status--ok">
            同相滞回 (逆时针 CCW) 级联反相积分 · 三角波幅值 Uom = ±{ut} V
          </span>
        </div>
        <svg viewBox="0 0 640 218" className="qviz-svg" role="img" aria-label="同相滞回比较器传输特性与方波三角波同步波形">
          <rect x="0" y="0" width="640" height="218" fill="var(--color-surface)" />
          {/* Left: Non-inverting Hysteresis Comparator VTC (CCW Loop) */}
          <rect x="12" y="10" width="318" height="198" fill="var(--color-surface-2)" stroke="var(--color-border)" strokeWidth="1" />
          <line x1="36" y1="108" x2="306" y2="108" stroke="var(--color-text)" strokeWidth="1.1" />
          <line x1="170" y1="190" x2="170" y2="28" stroke="var(--color-text)" strokeWidth="1.1" />
          <text x="24" y="25" fontSize="10.4" fontWeight="700" fill="var(--color-text)">同相滞回比较器 A1 传输特性 (CCW)</text>
          <text x="304" y="122" fontSize="9.6" textAnchor="end" fill="var(--color-text-2)">uO2</text>
          <text x="176" y="36" fontSize="9.6" fill="var(--color-text-2)">uO1</text>

          {/* Rising branch (solid gold): left -> +UT -> up to +UZ -> right */}
          <polyline
            points={`${mapX(-xScale * 0.92)},${mapY(-uz)} ${mapX(ut)},${mapY(-uz)} ${mapX(ut)},${mapY(uz)} ${mapX(xScale * 0.92)},${mapY(uz)}`}
            fill="none"
            stroke="var(--color-gold-accent)"
            strokeWidth="2.2"
          />
          {/* Falling branch (dashed ink): +UT -> -UT -> down to -UZ */}
          <polyline
            points={`${mapX(ut)},${mapY(uz)} ${mapX(-ut)},${mapY(uz)} ${mapX(-ut)},${mapY(-uz)}`}
            fill="none"
            stroke="var(--color-text)"
            strokeWidth="2.0"
            strokeDasharray="5 3"
          />
          {/* CCW Arrows */}
          <polygon points={`${mapX(0) + 4},${mapY(-uz)} ${mapX(0) - 3},${mapY(-uz) - 3.5} ${mapX(0) - 3},${mapY(-uz) + 3.5}`} fill="var(--color-gold-accent)" />
          <polygon points={`${mapX(ut)},${108 - 4} ${mapX(ut) - 3.5},${108 + 3} ${mapX(ut) + 3.5},${108 + 3}`} fill="var(--color-gold-accent)" />
          <polygon points={`${mapX(0) - 4},${mapY(uz)} ${mapX(0) + 3},${mapY(uz) - 3.5} ${mapX(0) + 3},${mapY(uz) + 3.5}`} fill="var(--color-text)" />
          <polygon points={`${mapX(-ut)},${108 + 4} ${mapX(-ut) - 3.5},${108 - 3} ${mapX(-ut) + 3.5},${108 - 3}`} fill="var(--color-text)" />

          <text x={mapX(ut) + 4} y="122" fontSize="9.2" fontWeight="700" fill="var(--color-gold-accent)">+{ut}V</text>
          <text x={mapX(-ut) - 4} y="102" fontSize="9.2" fontWeight="700" textAnchor="end" fill="var(--color-text)">-{ut}V</text>
          <text x="24" y="198" fontSize="9.4" fill="var(--color-text-3)">阈值 ±UT = ±(R1/R2)UZ · 逆时针翻转</text>

          {/* Right: Synchronized Square uO1 and Inverting-Integrator Triangle uO2 */}
          <rect x="342" y="10" width="286" height="198" fill="var(--color-surface-2)" stroke="var(--color-border)" strokeWidth="1" />
          <text x="356" y="28" fontSize="10.8" fontWeight="700" fill="var(--color-text)">方波 uO1 与反相积分三角波 uO2</text>
          <line x1="354" y1="108" x2="614" y2="108" stroke="var(--color-border-strong)" strokeWidth="1" strokeDasharray="3 3" />
          <polyline points={sqPts.join(' ')} fill="none" stroke="var(--color-gold-accent)" strokeWidth="2.1" />
          <polyline points={triPts.join(' ')} fill="none" stroke="var(--color-text)" strokeWidth="2.1" />
          <text x="356" y="182" fontSize="9.6" fill="var(--color-text-2)">金线：uO1 = +UZ 时，墨线 uO2 线性下降</text>
          <text x="356" y="198" fontSize="9.6" fill="var(--color-text-3)">uO1 = -UZ 时，uO2 线性上升至 +UT 翻转</text>
        </svg>
      </div>
    );
  }

  /* ------------------ 10. OCL & OTL Power Efficiency (Fixed RL kΩ -> Ω + OTL mode) ------------------ */
  if (curveKind === 'power_ocl_eff') {
    const isOtl = family === 'power_otl' || Boolean(params.isOtl);
    const vcc = params.vcc ?? 12;
    const vEff = isOtl ? vcc / 2 : vcc;
    // Extracted params.rl is stored in kOhm -> convert cleanly to Ohms!
    const rlOhm = params.rl !== undefined ? Math.max(1, Math.min(200, Math.round(params.rl * 1000 * 10) / 10)) : 8;
    const k = oclRatio; // Uom / vEff in [0.1, 0.95]
    const pomMax = (vEff * vEff) / (2 * rlOhm); // OCL: VCC^2/(2RL); OTL: VCC^2/(8RL)
    const po = pomMax * k * k;
    const pv = (2 * vEff * (vEff * k)) / (Math.PI * rlOhm);
    const pt = Math.max(0, pv - po);
    const eta = pv > 0 ? (po / pv) * 100 : 0;

    const etaPts: string[] = [];
    const ptPts: string[] = [];
    for (let i = 0; i <= 50; i += 1) {
      const r = i / 50;
      const x = 48 + r * 256;
      const eVal = (Math.PI / 4) * r;
      const ptNorm = (4 / Math.PI) * r - r * r;
      etaPts.push(`${x.toFixed(1)},${(178 - eVal * 175).toFixed(1)}`);
      ptPts.push(`${x.toFixed(1)},${(178 - ptNorm * 280).toFixed(1)}`);
    }
    const cx = 48 + k * 256;

    return (
      <div className="qviz-panel">
        <div className="qviz-controls">
          <label className="qviz-slider-label">
            <span>{isOtl ? '拖动幅值比 U_om / (V_CC/2)：' : '拖动输出幅值比 U_om / V_CC：'}</span>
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
            {isOtl ? 'OTL 单电源 · ' : 'OCL 双电源 · '}η = {eta.toFixed(1)}% · Po = {po.toFixed(2)} W · 双管总耗 PT = {pt.toFixed(2)} W
          </span>
        </div>
        <svg viewBox="0 0 640 218" className="qviz-svg" role="img" aria-label="功率放大电路效率与管耗特性曲线">
          <rect x="0" y="0" width="640" height="218" fill="var(--color-surface)" />
          <rect x="12" y="10" width="318" height="198" fill="var(--color-surface-2)" stroke="var(--color-border)" strokeWidth="1" />
          <line x1="48" y1="178" x2="312" y2="178" stroke="var(--color-text)" strokeWidth="1.2" />
          <line x1="48" y1="178" x2="48" y2="26" stroke="var(--color-text)" strokeWidth="1.2" />
          <line x1={48 + (2 / Math.PI) * 256} y1="178" x2={48 + (2 / Math.PI) * 256} y2="34" stroke="var(--color-error)" strokeWidth="1" strokeDasharray="3 3" />
          <polyline points={etaPts.join(' ')} fill="none" stroke="var(--color-success)" strokeWidth="2.2" />
          <polyline points={ptPts.join(' ')} fill="none" stroke="var(--color-error)" strokeWidth="2.2" />
          <line x1={cx} y1="178" x2={cx} y2="30" stroke="var(--color-gold-accent)" strokeWidth="1.4" />
          <text x="54" y="28" fontSize="10.5" fontWeight="700" fill="var(--color-text)">效率 η (绿) 与管耗 PT (红)</text>
          <text x={48 + (2 / Math.PI) * 256 - 24} y="195" fontSize="9.5" fill="var(--color-error)">0.637 最坏管耗</text>

          <rect x="342" y="10" width="286" height="198" fill="var(--color-surface-2)" stroke="var(--color-border)" strokeWidth="1" />
          <text x="356" y="30" fontSize="10.8" fontWeight="700" fill="var(--color-text)">
            {isOtl ? `OTL 能量核算 (+VCC=${vcc}V, RL=${rlOhm}Ω)` : `OCL 能量核算 (±VCC=${vcc}V, RL=${rlOhm}Ω)`}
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
          <text x="356" y="196" fontSize="9.6" fill="var(--color-text-3)">
            {isOtl ? `Pom = VCC²/(8RL) = ${pomMax.toFixed(2)} W · ηmax = 78.5%` : `Pom = VCC²/(2RL) = ${pomMax.toFixed(2)} W · ηmax = 78.5%`}
          </text>
        </svg>
      </div>
    );
  }

  /* ------------------ 11. PSU 4-Stage True Diode-RC Exponential Ripple ------------------ */
  if (curveKind === 'psu_4stage') {
    // True diode-RC charge/discharge over 3 full 50 Hz cycles (60 ms) after 1 pre-warm cycle (20 ms)
    const steps = 180;
    const totalMs = 60;
    const dtMs = totalMs / steps;
    let uC = 0;
    for (let w = -60; w < 0; w += 1) {
      const tSec = (w * dtMs) / 1000;
      const rect = Math.abs(Math.sin(2 * Math.PI * 50 * tSec));
      uC = Math.max(rect, uC * Math.exp(-dtMs / psuTau));
    }

    const acPts: string[] = [];
    const rectPts: string[] = [];
    const filtPts: string[] = [];
    for (let i = 0; i <= steps; i += 1) {
      const tSec = (i * dtMs) / 1000;
      const x = 32 + (i / steps) * 576;
      const s = Math.sin(2 * Math.PI * 50 * tSec);
      const rect = Math.abs(s);
      uC = Math.max(rect, uC * Math.exp(-dtMs / psuTau));
      acPts.push(`${x.toFixed(1)},${(62 - s * 22).toFixed(1)}`);
      rectPts.push(`${x.toFixed(1)},${(126 - rect * 28).toFixed(1)}`);
      filtPts.push(`${x.toFixed(1)},${(190 - uC * 28).toFixed(1)}`);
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
            {psuTau >= 30 ? '满足 (3~5)T/2，UL ≈ 1.2 U2 纹波平滑' : '时间常数偏小，放电衰减明显'}
          </span>
        </div>
        <svg viewBox="0 0 640 218" className="qviz-svg" role="img" aria-label="直流电源整流滤波稳压波形演变">
          <rect x="0" y="0" width="640" height="218" fill="var(--color-surface)" />
          <text x="20" y="24" fontSize="10.5" fontWeight="700" fill="var(--color-text-2)">1. 变压器副边交流 u2(t) · 50 Hz</text>
          <line x1="28" y1="62" x2="614" y2="62" stroke="var(--color-border)" strokeWidth="1" />
          <polyline points={acPts.join(' ')} fill="none" stroke="var(--color-text-3)" strokeWidth="1.6" />

          <text x="20" y="96" fontSize="10.5" fontWeight="700" fill="var(--color-text-2)">2. 桥式全波整流输出 (均值 0.9 U2)</text>
          <line x1="28" y1="126" x2="614" y2="126" stroke="var(--color-border)" strokeWidth="1" />
          <polyline points={rectPts.join(' ')} fill="none" stroke="var(--color-text)" strokeWidth="1.8" />

          <text x="20" y="154" fontSize="10.5" fontWeight="700" fill="var(--color-gold-accent)">
            3. 电容充放电滤波纹波 (金线，峰值后按 exp(-t/τ) 衰减) 与稳压输出 UO (绿虚线)
          </text>
          <line x1="28" y1="190" x2="614" y2="190" stroke="var(--color-border)" strokeWidth="1" />
          <polyline points={filtPts.join(' ')} fill="none" stroke="var(--color-gold-accent)" strokeWidth="2.1" />
          <line x1="32" y1="176" x2="608" y2="176" stroke="var(--color-success)" strokeWidth="2" strokeDasharray="6 3" />
        </svg>
      </div>
    );
  }

  /* ------------------ 12. Differential Amp Exact Single-Ended CMRR ------------------ */
  if (curveKind === 'diff_cmrr') {
    const aud = 80;
    const rbPlusRbe = 2; // kOhm
    const beta = 50;
    // Exact textbook single-ended long-tailed pair formula: |Auc| = 2|Aud| / (1 + 2*(1+β)*Re/(Rb+rbe))
    const auc = (2 * aud) / (1 + (2 * (1 + beta) * diffRe) / rbPlusRbe);
    const cmrrDb = 20 * Math.log10(aud / auc);
    const aucBarW = Math.max(8, Math.min(260, Math.round((auc / (2 * aud)) * 260)));

    return (
      <div className="qviz-panel">
        <div className="qviz-controls">
          <label className="qviz-slider-label">
            <span>拖动尾电阻 / 恒流源内阻 R_e：</span>
            <strong>{diffRe} kΩ</strong>
            <input
              type="range"
              min={0}
              max={100}
              step={2}
              value={diffRe}
              onChange={(e) => setDiffRe(Number(e.target.value))}
            />
          </label>
          <span className={`qviz-status ${cmrrDb >= 20 ? 'qviz-status--ok' : 'qviz-status--warn'}`}>
            单端输出 K_CMR = {cmrrDb.toFixed(1)} dB (|Auc| = {auc.toFixed(2)})
          </span>
        </div>
        <svg viewBox="0 0 640 212" className="qviz-svg" role="img" aria-label="差分放大差模与共模半电路对比">
          <rect x="0" y="0" width="640" height="212" fill="var(--color-surface)" />
          <rect x="12" y="12" width="298" height="188" fill="var(--color-surface-2)" stroke="var(--color-border)" strokeWidth="1" />
          <text x="26" y="34" fontSize="11.5" fontWeight="700" fill="var(--color-text)">差模半电路 · 公共发射极交流虚地</text>
          <rect x="28" y="48" width="266" height="44" fill="var(--color-surface)" stroke="var(--color-success-border)" strokeWidth="1.2" />
          <text x="40" y="66" fontSize="10.5" fill="var(--color-success)" fontWeight="700">ΔiE1 + ΔiE2 = 0，尾端电位恒定为 0</text>
          <text x="40" y="83" fontSize="10" fill="var(--color-text-2)">放大有用差模信号：|Aud| = {aud} 保持不变</text>
          <rect x="28" y="106" width="266" height="78" fill="var(--color-surface)" stroke="var(--color-border)" strokeWidth="1" />
          <text x="40" y="128" fontSize="10.5" fontWeight="700" fill="var(--color-text)">输出方式对比</text>
          <text x="40" y="148" fontSize="10" fill="var(--color-text-2)">• 双端输出：|Aud| = βR&apos;L / (Rb + rbe)，Auc = 0</text>
          <text x="40" y="168" fontSize="10" fill="var(--color-text-2)">• 单端输出：|Aud| 减半，Rod = Rc</text>

          <rect x="326" y="12" width="302" height="188" fill="var(--color-surface-2)" stroke="var(--color-border)" strokeWidth="1" />
          <text x="340" y="34" fontSize="11.5" fontWeight="700" fill="var(--color-text)">共模半电路 · 2Re 深度负反馈抑漂</text>
          <text x="340" y="62" fontSize="10.2" fill="var(--color-text)">差模增益 |Aud| = {aud}</text>
          <rect x="340" y="70" width="264" height="14" fill="var(--color-surface)" stroke="var(--color-border)" strokeWidth="0.8" />
          <rect x="340" y="70" width="130" height="14" fill="var(--color-success)" />
          <text x="340" y="110" fontSize="10.2" fill="var(--color-text)">共模增益 |Auc| = 2|Aud| / [1 + 2(1+β)Re/(Rb+rbe)]</text>
          <rect x="340" y="118" width="264" height="14" fill="var(--color-surface)" stroke="var(--color-border)" strokeWidth="0.8" />
          <rect x="340" y="118" width={aucBarW} height="14" fill="var(--color-error)" />
          <text x="340" y="160" fontSize="10.5" fontWeight="700" fill="var(--color-gold-accent)">
            K_CMR = 20 lg|Aud / Auc| = {cmrrDb.toFixed(1)} dB
          </text>
          <text x="340" y="180" fontSize="9.8" fill="var(--color-text-3)">Re = 0 时 K_CMR = -6 dB；用恒流源替代可大幅提高</text>
        </svg>
      </div>
    );
  }

  /* ------------------ 13. Ch4 Current Mirror / Micro-Current Source & Op-Amp Architecture (NEW) ------------------ */
  if (curveKind === 'ch4_current_source') {
    if (family === 'opamp_ideal') {
      const aod = Math.pow(10, opampLogAod);
      const uom = 12;
      const uLinUv = (uom / aod) * 1e6; // linear region half-width in uV
      return (
        <div className="qviz-panel">
          <div className="qviz-controls">
            <label className="qviz-slider-label">
              <span>拖动开环差模增益 log10(A_od)：</span>
              <strong>10^{opampLogAod.toFixed(1)}</strong>
              <input
                type="range"
                min={3}
                max={6}
                step={0.5}
                value={opampLogAod}
                onChange={(e) => setOpampLogAod(Number(e.target.value))}
              />
            </label>
            <span className="qviz-status qviz-status--ok">
              线性区净输入上限 |u+ - u-| ≤ {uLinUv >= 1000 ? `${(uLinUv / 1000).toFixed(2)} mV` : `${uLinUv.toFixed(1)} μV`}
            </span>
          </div>
          <svg viewBox="0 0 640 212" className="qviz-svg" role="img" aria-label="集成运放四级结构与理想化条件">
            <rect x="0" y="0" width="640" height="212" fill="var(--color-surface)" />
            <rect x="12" y="12" width="310" height="188" fill="var(--color-surface-2)" stroke="var(--color-border)" strokeWidth="1" />
            <text x="24" y="34" fontSize="11" fontWeight="700" fill="var(--color-text)">通用集成运放内部四大部分</text>
            {[
              { y: 48, title: '1. 输入级 · 差分放大', desc: '高 Rid、强抑共模与零点漂移' },
              { y: 86, title: '2. 中间级 · 共射有源负载', desc: '提供主要高电压放大倍数' },
              { y: 124, title: '3. 输出级 · 互补对称射随', desc: '低 Ro、强带载与大动态摆幅' },
              { y: 162, title: '4. 偏置电路 · 镜像/微电流源', desc: '稳定各级静态电流并作有源负载' },
            ].map((row) => (
              <g key={row.title}>
                <rect x="24" y={row.y} width="286" height="30" fill="var(--color-surface)" stroke="var(--color-border)" strokeWidth="1" />
                <text x="32" y={row.y + 13} fontSize="10" fontWeight="700" fill="var(--color-gold-ink)">{row.title}</text>
                <text x="32" y={row.y + 25} fontSize="9.2" fill="var(--color-text-2)">{row.desc}</text>
              </g>
            ))}

            <rect x="334" y="12" width="294" height="188" fill="var(--color-surface-2)" stroke="var(--color-border)" strokeWidth="1" />
            <text x="348" y="34" fontSize="11" fontWeight="700" fill="var(--color-text)">开环传输特性 · 线性区极窄</text>
            <line x1="354" y1="112" x2="612" y2="112" stroke="var(--color-text)" strokeWidth="1.1" />
            <line x1="482" y1="184" x2="482" y2="44" stroke="var(--color-text)" strokeWidth="1.1" />
            <polyline
              points={`364,168 ${482 - Math.max(3, 36 / (opampLogAod - 1.5))},168 ${482 + Math.max(3, 36 / (opampLogAod - 1.5))},56 600,56`}
              fill="none"
              stroke="var(--color-gold-accent)"
              strokeWidth="2.4"
            />
            <text x="540" y="50" fontSize="9.8" fontWeight="700" fill="var(--color-gold-accent)">+UOM (+12V)</text>
            <text x="364" y="182" fontSize="9.8" fontWeight="700" fill="var(--color-gold-accent)">-UOM (-12V)</text>
            <text x="348" y="194" fontSize="9.4" fill="var(--color-text-3)">开环极易饱和，须引入负反馈才可线性放大</text>
          </svg>
        </div>
      );
    }

    // Current Mirror & Widlar Micro-Current Source interactive calculator
    const irMa = 1.0; // Reference current 1.0 mA
    const utMv = 26;
    // Solve Widlar equation IC2 * Re2(kOhm) = 0.026 * ln(IR / IC2) iteratively
    let ic2Ma = 0.1;
    for (let iter = 0; iter < 30; iter += 1) {
      const f = ic2Ma * csRe2 - (utMv / 1000) * Math.log(irMa / Math.max(1e-5, ic2Ma));
      const df = csRe2 + (utMv / 1000) / Math.max(1e-5, ic2Ma);
      ic2Ma = Math.max(0.002, Math.min(irMa * 0.99, ic2Ma - f / df));
    }
    const ic2Ua = ic2Ma * 1000;
    const mirrorRatio = 50 / 52;

    return (
      <div className="qviz-panel">
        <div className="qviz-controls">
          <label className="qviz-slider-label">
            <span>拖动微电流源射极电阻 R_e2 (IR = 1 mA)：</span>
            <strong>{csRe2.toFixed(1)} kΩ</strong>
            <input
              type="range"
              min={0.2}
              max={6.0}
              step={0.2}
              value={csRe2}
              onChange={(e) => setCsRe2(Number(e.target.value))}
            />
          </label>
          <span className="qviz-status qviz-status--ok">
            微电流输出 IC2 ≈ {ic2Ua.toFixed(1)} μA · 小电阻获得微安级恒流
          </span>
        </div>
        <svg viewBox="0 0 640 212" className="qviz-svg" role="img" aria-label="镜像电流源与微电流源对比分析">
          <rect x="0" y="0" width="640" height="212" fill="var(--color-surface)" />
          <rect x="12" y="12" width="302" height="188" fill="var(--color-surface-2)" stroke="var(--color-border)" strokeWidth="1" />
          <text x="26" y="34" fontSize="11" fontWeight="700" fill="var(--color-text)">基准电流 IR 与微电流源 IC2 对照</text>
          <text x="26" y="64" fontSize="10.2" fill="var(--color-text)">基准支路 IR = {irMa.toFixed(2)} mA (镜像 IC2 ≈ {(irMa * mirrorRatio).toFixed(2)} mA)</text>
          <rect x="26" y="72" width="272" height="14" fill="var(--color-surface)" stroke="var(--color-border)" strokeWidth="0.8" />
          <rect x="26" y="72" width="260" height="14" fill="var(--color-text)" />

          <text x="26" y="114" fontSize="10.2" fontWeight="700" fill="var(--color-gold-ink)">
            微电流源输出 IC2 = {ic2Ua.toFixed(1)} μA (Re2 = {csRe2.toFixed(1)} kΩ)
          </text>
          <rect x="26" y="122" width="272" height="14" fill="var(--color-surface)" stroke="var(--color-border)" strokeWidth="0.8" />
          <rect x="26" y="122" width={Math.max(8, Math.round(260 * (ic2Ma / irMa)))} height="14" fill="var(--color-gold-accent)" />
          <text x="26" y="162" fontSize="9.8" fill="var(--color-text-2)">满足方程：IC2 · Re2 = UT · ln(IR / IC2)</text>
          <text x="26" y="182" fontSize="9.6" fill="var(--color-text-3)">避免在芯片内制作兆欧级超大阻值电阻</text>

          <rect x="326" y="12" width="302" height="188" fill="var(--color-surface-2)" stroke="var(--color-border)" strokeWidth="1" />
          <text x="340" y="34" fontSize="11" fontWeight="700" fill="var(--color-text)">电流源在集成运放中的两大核心作用</text>
          <rect x="340" y="48" width="274" height="62" fill="var(--color-surface)" stroke="var(--color-border)" strokeWidth="1" />
          <text x="350" y="68" fontSize="10.4" fontWeight="700" fill="var(--color-success)">1. 稳定静态偏置电流</text>
          <text x="350" y="88" fontSize="9.6" fill="var(--color-text-2)">用匹配管替代大电阻，稳定各级静态工作点</text>
          <rect x="340" y="120" width="274" height="66" fill="var(--color-surface)" stroke="var(--color-border)" strokeWidth="1" />
          <text x="350" y="140" fontSize="10.4" fontWeight="700" fill="var(--color-gold-ink)">2. 作中间级有源负载</text>
          <text x="350" y="160" fontSize="9.6" fill="var(--color-text-2)">交流内阻 rce 极大，显著提高单级电压增益</text>
          <text x="350" y="176" fontSize="9.4" fill="var(--color-text-3)">注意：有源负载用于提电压增益，不增大输出电流</text>
        </svg>
      </div>
    );
  }

  /* ------------------ 14. Default: Diode I-V, Limiter, Rectifier & Zener ------------------ */
  const uOn = params.isGe ? 0.2 : 0.7;
  const uz = params.uz ?? 5.1;
  const isZener = family === 'diode_zener';
  const isRect = family === 'diode_rectifier';
  const wIn: string[] = [];
  const wOut: string[] = [];
  const yScale = Math.max(12, Math.ceil(Math.max(diodeUs, uz) * 1.15));
  for (let i = 0; i <= 84; i += 1) {
    const t = i / 84;
    const x = 356 + t * 252;
    const vi = diodeUs * Math.sin(t * Math.PI * 4);
    let vo = vi;
    if (isRect) {
      // Bridge full-wave rectifier has 2 series conducting diodes per half-cycle (2 * uOn)
      vo = Math.abs(vi) > 2 * uOn ? Math.abs(vi) - 2 * uOn : 0;
    } else if (isZener) {
      vo = Math.max(-uOn, Math.min(uz, vi));
    } else {
      vo = vi > uOn ? uOn : vi;
    }
    wIn.push(`${x.toFixed(1)},${(108 - (vi / yScale) * 58).toFixed(1)}`);
    wOut.push(`${x.toFixed(1)},${(108 - (vo / yScale) * 58).toFixed(1)}`);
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
          {isZener
            ? `稳压击穿 UZ = ${uz} V`
            : isRect
              ? `桥式整流双管压降 2UD = ${(2 * uOn).toFixed(1)} V`
              : `导通门限 ${uOn} V (${params.isGe ? '锗管' : '硅管'})`}
        </span>
      </div>
      <svg viewBox="0 0 640 214" className="qviz-svg" role="img" aria-label="二极管伏安特性与输出波形">
        <rect x="0" y="0" width="640" height="214" fill="var(--color-surface)" />
        <rect x="12" y="10" width="318" height="194" fill="var(--color-surface-2)" stroke="var(--color-border)" strokeWidth="1" />
        <line x1="28" y1="128" x2="312" y2="128" stroke="var(--color-text)" strokeWidth="1.2" />
        <line x1="196" y1="194" x2="196" y2="26" stroke="var(--color-text)" strokeWidth="1.2" />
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
          {isRect ? '桥式全波整流波形 (扣除 2UD)' : isZener ? '稳压管正向导通与反向钳位' : '恒压降限幅输出波形'}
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
        <text x="18" y="22" fontSize="11.5" fontWeight="700" fill="var(--color-text)">{flow.title}</text>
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
              <line
                x1={x}
                y1={yBox}
                x2={x + boxW}
                y2={yBox}
                stroke={node.role === 'output' ? 'var(--color-gold-accent)' : 'var(--color-text)'}
                strokeWidth="2.4"
              />
              <text x={x + 10} y={yBox + 24} fontSize="11.5" fontWeight="700" fill="var(--color-text)">{node.label}</text>
              <text x={x + 10} y={yBox + 43} fontSize="9.8" fill="var(--color-text-2)">{node.sub}</text>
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
                x={(inX + outX) / 2 - 148}
                y={yLoop - 14}
                width="296"
                height="26"
                fill="var(--color-surface)"
                stroke={col}
                strokeWidth="1.2"
              />
              <text x={(inX + outX) / 2} y={yLoop + 3} fontSize="10.2" fontWeight="700" textAnchor="middle" fill={col}>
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
/* 3. Small-Signal / Equivalent Circuit Schematic + Full HTML Notes Card      */
/* -------------------------------------------------------------------------- */

function EquivModelPanel({ model }: { model: EquivModelSpec }) {
  const { kind } = model;

  return (
    <div className="qviz-panel">
      <div className="qviz-equiv-layout">
        {/* Left: Physically Accurate Topology Schematic SVG */}
        <svg viewBox="0 0 400 198" className="qviz-svg" role="img" aria-label={model.title}>
          <defs>
            <marker id="qviz-eq-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="var(--color-gold-accent)" />
            </marker>
            <marker id="qviz-eq-arrow-red" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="var(--color-error)" />
            </marker>
          </defs>
          <rect x="0" y="0" width="400" height="198" fill="var(--color-surface-2)" />
          <text x="14" y="21" fontSize="11" fontWeight="700" fill="var(--color-text)">{model.title}</text>

          {/* 1. BJT Common-Emitter (CE): wire cleanly broken across rbe */}
          {kind === 'bjt_ce' && (
            <g>
              <line x1="28" y1="168" x2="378" y2="168" stroke="var(--color-text)" strokeWidth="1.5" />
              <circle cx="36" cy="76" r="3.4" fill="var(--color-surface)" stroke="var(--color-text)" strokeWidth="1.4" />
              <circle cx="36" cy="168" r="3.4" fill="var(--color-surface)" stroke="var(--color-text)" strokeWidth="1.4" />
              <text x="16" y="124" fontSize="10.5" fill="var(--color-text)">ui</text>
              <line x1="48" y1="54" x2="80" y2="54" stroke="var(--color-gold-accent)" strokeWidth="1.4" markerEnd="url(#qviz-eq-arrow)" />
              <text x="48" y="47" fontSize="9.8" fontWeight="700" fill="var(--color-gold-accent)">
                Ri {model.riValue ? `= ${model.riValue}` : ''}
              </text>
              {/* Broken wire around rbe rectangle [128..168] */}
              <line x1="40" y1="76" x2="128" y2="76" stroke="var(--color-text)" strokeWidth="1.4" />
              <rect x="128" y="68" width="40" height="16" fill="var(--color-surface)" stroke="var(--color-text)" strokeWidth="1.3" />
              <text x="148" y="62" fontSize="9.8" textAnchor="middle" fill="var(--color-text)">rbe</text>
              <line x1="168" y1="76" x2="180" y2="76" stroke="var(--color-text)" strokeWidth="1.4" />
              <line x1="180" y1="76" x2="180" y2="168" stroke="var(--color-text)" strokeWidth="1.3" />
              {/* Rb shunt */}
              <rect x="82" y="98" width="16" height="44" fill="var(--color-surface)" stroke="var(--color-text)" strokeWidth="1.3" />
              <line x1="90" y1="76" x2="90" y2="98" stroke="var(--color-text)" strokeWidth="1.3" />
              <line x1="90" y1="142" x2="90" y2="168" stroke="var(--color-text)" strokeWidth="1.3" />
              <text x="64" y="124" fontSize="9.8" fill="var(--color-text-2)">Rb</text>
              {/* Controlled current source βib downward from C to E(GND) */}
              <line x1="230" y1="76" x2="230" y2="96" stroke="var(--color-text)" strokeWidth="1.3" />
              <polygon points="230,96 248,118 230,140 212,118" fill="var(--color-surface)" stroke="var(--color-gold-accent)" strokeWidth="1.6" />
              <line x1="230" y1="106" x2="230" y2="129" stroke="var(--color-gold-accent)" strokeWidth="1.6" markerEnd="url(#qviz-eq-arrow)" />
              <line x1="230" y1="140" x2="230" y2="168" stroke="var(--color-text)" strokeWidth="1.3" />
              <text x="252" y="122" fontSize="10.2" fontWeight="700" fill="var(--color-gold-accent)">β·ib</text>
              {/* Rc and dashed RL */}
              <line x1="230" y1="76" x2="366" y2="76" stroke="var(--color-text)" strokeWidth="1.4" />
              <rect x="302" y="98" width="16" height="44" fill="var(--color-surface)" stroke="var(--color-text)" strokeWidth="1.3" />
              <line x1="310" y1="76" x2="310" y2="98" stroke="var(--color-text)" strokeWidth="1.3" />
              <line x1="310" y1="142" x2="310" y2="168" stroke="var(--color-text)" strokeWidth="1.3" />
              <text x="322" y="124" fontSize="9.8" fill="var(--color-text-2)">Rc</text>
              <rect x="346" y="98" width="14" height="44" fill="var(--color-surface)" stroke="var(--color-text-3)" strokeWidth="1.1" strokeDasharray="3 2" />
              <line x1="353" y1="76" x2="353" y2="98" stroke="var(--color-text-3)" strokeWidth="1" strokeDasharray="3 2" />
              <line x1="353" y1="142" x2="353" y2="168" stroke="var(--color-text-3)" strokeWidth="1" strokeDasharray="3 2" />
              <text x="364" y="124" fontSize="9.4" fill="var(--color-text-3)">RL</text>
              <line x1="340" y1="54" x2="312" y2="54" stroke="var(--color-gold-accent)" strokeWidth="1.4" markerEnd="url(#qviz-eq-arrow)" />
              <text x="276" y="47" fontSize="9.8" fontWeight="700" fill="var(--color-gold-accent)">
                Ro {model.roValue ? `= ${model.roValue}` : '(断RL)'}
              </text>
              <text x="368" y="68" fontSize="9.8" fontWeight="700" fill="var(--color-text)">uo(C)</text>
            </g>
          )}

          {/* 2. BJT Common-Collector (CC / Emitter Follower): rbe from B to E, βib injects INTO E, Re||RL from E to GND */}
          {kind === 'bjt_cc' && (
            <g>
              <line x1="28" y1="168" x2="378" y2="168" stroke="var(--color-text)" strokeWidth="1.5" />
              <text x="195" y="184" fontSize="9.2" textAnchor="middle" fill="var(--color-text-3)">交流地 (集电极 C 交流接地)</text>
              <circle cx="36" cy="76" r="3.4" fill="var(--color-surface)" stroke="var(--color-text)" strokeWidth="1.4" />
              <circle cx="36" cy="168" r="3.4" fill="var(--color-surface)" stroke="var(--color-text)" strokeWidth="1.4" />
              <text x="16" y="124" fontSize="10.5" fill="var(--color-text)">ui(B)</text>
              {/* Rb shunt */}
              <line x1="40" y1="76" x2="118" y2="76" stroke="var(--color-text)" strokeWidth="1.4" />
              <rect x="74" y="98" width="16" height="44" fill="var(--color-surface)" stroke="var(--color-text)" strokeWidth="1.3" />
              <line x1="82" y1="76" x2="82" y2="98" stroke="var(--color-text)" strokeWidth="1.3" />
              <line x1="82" y1="142" x2="82" y2="168" stroke="var(--color-text)" strokeWidth="1.3" />
              <text x="58" y="124" fontSize="9.8" fill="var(--color-text-2)">Rb</text>
              {/* Series rbe from B directly to Emitter output node E */}
              <rect x="118" y="68" width="42" height="16" fill="var(--color-surface)" stroke="var(--color-text)" strokeWidth="1.4" />
              <text x="139" y="61" fontSize="9.8" textAnchor="middle" fill="var(--color-text)">rbe</text>
              <line x1="160" y1="76" x2="366" y2="76" stroke="var(--color-text)" strokeWidth="1.5" />
              {/* Emitter output node E */}
              <circle cx="222" cy="76" r="3.6" fill="var(--color-gold-accent)" />
              <text x="222" y="63" fontSize="9.8" fontWeight="700" textAnchor="middle" fill="var(--color-gold-ink)">射极 E</text>
              {/* Controlled current source βib from C(GND) pointing UP into node E */}
              <line x1="222" y1="168" x2="222" y2="140" stroke="var(--color-text)" strokeWidth="1.3" />
              <polygon points="222,96 240,118 222,140 204,118" fill="var(--color-surface)" stroke="var(--color-gold-accent)" strokeWidth="1.6" />
              <line x1="222" y1="130" x2="222" y2="107" stroke="var(--color-gold-accent)" strokeWidth="1.6" markerEnd="url(#qviz-eq-arrow)" />
              <line x1="222" y1="96" x2="222" y2="76" stroke="var(--color-text)" strokeWidth="1.3" />
              <text x="244" y="122" fontSize="9.8" fontWeight="700" fill="var(--color-gold-accent)">β·ib (注入E)</text>
              {/* Re & RL down to GND carrying (1+β)ib */}
              <rect x="302" y="98" width="16" height="44" fill="var(--color-surface)" stroke="var(--color-text)" strokeWidth="1.3" />
              <line x1="310" y1="76" x2="310" y2="98" stroke="var(--color-text)" strokeWidth="1.3" />
              <line x1="310" y1="142" x2="310" y2="168" stroke="var(--color-text)" strokeWidth="1.3" />
              <text x="322" y="124" fontSize="9.8" fill="var(--color-text-2)">Re</text>
              <rect x="346" y="98" width="14" height="44" fill="var(--color-surface)" stroke="var(--color-text-3)" strokeWidth="1.1" strokeDasharray="3 2" />
              <line x1="353" y1="76" x2="353" y2="98" stroke="var(--color-text-3)" strokeWidth="1" strokeDasharray="3 2" />
              <line x1="353" y1="142" x2="353" y2="168" stroke="var(--color-text-3)" strokeWidth="1" strokeDasharray="3 2" />
              <text x="364" y="124" fontSize="9.4" fill="var(--color-text-3)">RL</text>
              <text x="368" y="68" fontSize="9.8" fontWeight="700" fill="var(--color-gold-accent)">uo(E) 同相</text>
              <text x="50" y="47" fontSize="9.6" fontWeight="700" fill="var(--color-gold-accent)">
                (1+β)ib 流经 Re||RL · 0° 射极跟随
              </text>
            </g>
          )}

          {/* 3. BJT Common-Base (CB): input E, B grounded, rbe/(1+β) at E, α·ie pointing UP into C */}
          {kind === 'bjt_cb' && (
            <g>
              <line x1="28" y1="168" x2="378" y2="168" stroke="var(--color-text)" strokeWidth="1.5" />
              <text x="195" y="184" fontSize="9.2" textAnchor="middle" fill="var(--color-text-3)">交流地 (基极 B 交流接地)</text>
              <circle cx="36" cy="76" r="3.4" fill="var(--color-surface)" stroke="var(--color-text)" strokeWidth="1.4" />
              <circle cx="36" cy="168" r="3.4" fill="var(--color-surface)" stroke="var(--color-text)" strokeWidth="1.4" />
              <text x="14" y="124" fontSize="10.2" fill="var(--color-text)">ui(E)</text>
              {/* Re shunt */}
              <line x1="40" y1="76" x2="156" y2="76" stroke="var(--color-text)" strokeWidth="1.4" />
              <rect x="76" y="98" width="16" height="44" fill="var(--color-surface)" stroke="var(--color-text)" strokeWidth="1.3" />
              <line x1="84" y1="76" x2="84" y2="98" stroke="var(--color-text)" strokeWidth="1.3" />
              <line x1="84" y1="142" x2="84" y2="168" stroke="var(--color-text)" strokeWidth="1.3" />
              <text x="58" y="124" fontSize="9.8" fill="var(--color-text-2)">Re</text>
              {/* Input resistance rbe / (1+β) to B(GND) */}
              <rect x="144" y="98" width="24" height="44" fill="var(--color-surface)" stroke="var(--color-text)" strokeWidth="1.3" />
              <line x1="156" y1="76" x2="156" y2="98" stroke="var(--color-text)" strokeWidth="1.3" />
              <line x1="156" y1="142" x2="156" y2="168" stroke="var(--color-text)" strokeWidth="1.3" />
              <text x="156" y="64" fontSize="9.2" textAnchor="middle" fill="var(--color-text)">rbe/(1+β)</text>
              {/* Controlled current source α·ie pointing UP into Collector C (non-inverting!) */}
              <line x1="234" y1="76" x2="234" y2="96" stroke="var(--color-text)" strokeWidth="1.3" />
              <polygon points="234,96 252,118 234,140 216,118" fill="var(--color-surface)" stroke="var(--color-gold-accent)" strokeWidth="1.6" />
              <line x1="234" y1="130" x2="234" y2="107" stroke="var(--color-gold-accent)" strokeWidth="1.6" markerEnd="url(#qviz-eq-arrow)" />
              <line x1="234" y1="140" x2="234" y2="168" stroke="var(--color-text)" strokeWidth="1.3" />
              <text x="256" y="122" fontSize="9.8" fontWeight="700" fill="var(--color-gold-accent)">α·ie (向上)</text>
              {/* Rc and dashed RL */}
              <line x1="234" y1="76" x2="366" y2="76" stroke="var(--color-text)" strokeWidth="1.4" />
              <rect x="304" y="98" width="16" height="44" fill="var(--color-surface)" stroke="var(--color-text)" strokeWidth="1.3" />
              <line x1="312" y1="76" x2="312" y2="98" stroke="var(--color-text)" strokeWidth="1.3" />
              <line x1="312" y1="142" x2="312" y2="168" stroke="var(--color-text)" strokeWidth="1.3" />
              <text x="324" y="124" fontSize="9.8" fill="var(--color-text-2)">Rc</text>
              <rect x="346" y="98" width="14" height="44" fill="var(--color-surface)" stroke="var(--color-text-3)" strokeWidth="1.1" strokeDasharray="3 2" />
              <line x1="353" y1="76" x2="353" y2="98" stroke="var(--color-text-3)" strokeWidth="1" strokeDasharray="3 2" />
              <line x1="353" y1="142" x2="353" y2="168" stroke="var(--color-text-3)" strokeWidth="1" strokeDasharray="3 2" />
              <text x="364" y="124" fontSize="9.4" fill="var(--color-text-3)">RL</text>
              <text x="368" y="68" fontSize="9.8" fontWeight="700" fill="var(--color-gold-accent)">uo(C) 同相</text>
              <text x="48" y="47" fontSize="9.6" fontWeight="700" fill="var(--color-gold-accent)">
                低 Ri · 无密勒效应 · 同相放大 +βR&apos;L/rbe
              </text>
            </g>
          )}

          {/* 4. FET Common-Source (CS): open gate ugs to GND, gm·ugs downward from D to GND */}
          {kind === 'fet_cs' && (
            <g>
              <line x1="28" y1="168" x2="378" y2="168" stroke="var(--color-text)" strokeWidth="1.5" />
              <circle cx="36" cy="76" r="3.4" fill="var(--color-surface)" stroke="var(--color-text)" strokeWidth="1.4" />
              <circle cx="36" cy="168" r="3.4" fill="var(--color-surface)" stroke="var(--color-text)" strokeWidth="1.4" />
              <text x="14" y="124" fontSize="10.2" fill="var(--color-text)">ui(G)</text>
              <line x1="40" y1="76" x2="156" y2="76" stroke="var(--color-text)" strokeWidth="1.4" />
              <rect x="82" y="98" width="16" height="44" fill="var(--color-surface)" stroke="var(--color-text)" strokeWidth="1.3" />
              <line x1="90" y1="76" x2="90" y2="98" stroke="var(--color-text)" strokeWidth="1.3" />
              <line x1="90" y1="142" x2="90" y2="168" stroke="var(--color-text)" strokeWidth="1.3" />
              <text x="64" y="124" fontSize="9.8" fill="var(--color-text-2)">Rg</text>
              <circle cx="156" cy="76" r="3.2" fill="var(--color-surface)" stroke="var(--color-text)" strokeWidth="1.3" />
              <text x="156" y="114" fontSize="9.8" textAnchor="middle" fontWeight="700" fill="var(--color-gold-accent)">ig = 0</text>
              <text x="156" y="130" fontSize="9.8" textAnchor="middle" fill="var(--color-text-2)">+ ugs −</text>
              <line x1="226" y1="76" x2="226" y2="96" stroke="var(--color-text)" strokeWidth="1.3" />
              <polygon points="226,96 244,118 226,140 208,118" fill="var(--color-surface)" stroke="var(--color-gold-accent)" strokeWidth="1.6" />
              <line x1="226" y1="106" x2="226" y2="129" stroke="var(--color-gold-accent)" strokeWidth="1.6" markerEnd="url(#qviz-eq-arrow)" />
              <line x1="226" y1="140" x2="226" y2="168" stroke="var(--color-text)" strokeWidth="1.3" />
              <text x="248" y="122" fontSize="9.8" fontWeight="700" fill="var(--color-gold-accent)">gm·ugs</text>
              <line x1="226" y1="76" x2="366" y2="76" stroke="var(--color-text)" strokeWidth="1.4" />
              <rect x="302" y="98" width="16" height="44" fill="var(--color-surface)" stroke="var(--color-text)" strokeWidth="1.3" />
              <line x1="310" y1="76" x2="310" y2="98" stroke="var(--color-text)" strokeWidth="1.3" />
              <line x1="310" y1="142" x2="310" y2="168" stroke="var(--color-text)" strokeWidth="1.3" />
              <text x="322" y="124" fontSize="9.8" fill="var(--color-text-2)">Rd</text>
              <rect x="346" y="98" width="14" height="44" fill="var(--color-surface)" stroke="var(--color-text-3)" strokeWidth="1.1" strokeDasharray="3 2" />
              <line x1="353" y1="76" x2="353" y2="98" stroke="var(--color-text-3)" strokeWidth="1" strokeDasharray="3 2" />
              <line x1="353" y1="142" x2="353" y2="168" stroke="var(--color-text-3)" strokeWidth="1" strokeDasharray="3 2" />
              <text x="364" y="124" fontSize="9.4" fill="var(--color-text-3)">RL</text>
              <text x="368" y="68" fontSize="9.8" fontWeight="700" fill="var(--color-text)">uo(D)</text>
              <text x="48" y="47" fontSize="9.6" fontWeight="700" fill="var(--color-gold-accent)">
                Ri {model.riValue ? `= ${model.riValue}` : '= Rg'} · 反相输出 -gm(Rd||RL)
              </text>
            </g>
          )}

          {/* 5. FET Common-Drain (CD / Source Follower): ugs across G-S, gm·ugs injects UP into S, Rs||RL from S to GND */}
          {kind === 'fet_cd' && (
            <g>
              <line x1="28" y1="168" x2="378" y2="168" stroke="var(--color-text)" strokeWidth="1.5" />
              <text x="195" y="184" fontSize="9.2" textAnchor="middle" fill="var(--color-text-3)">交流地 (漏极 D 交流接地)</text>
              <circle cx="36" cy="76" r="3.4" fill="var(--color-surface)" stroke="var(--color-text)" strokeWidth="1.4" />
              <circle cx="36" cy="168" r="3.4" fill="var(--color-surface)" stroke="var(--color-text)" strokeWidth="1.4" />
              <text x="14" y="124" fontSize="10.2" fill="var(--color-text)">ui(G)</text>
              <line x1="40" y1="76" x2="128" y2="76" stroke="var(--color-text)" strokeWidth="1.4" />
              <rect x="74" y="98" width="16" height="44" fill="var(--color-surface)" stroke="var(--color-text)" strokeWidth="1.3" />
              <line x1="82" y1="76" x2="82" y2="98" stroke="var(--color-text)" strokeWidth="1.3" />
              <line x1="82" y1="142" x2="82" y2="168" stroke="var(--color-text)" strokeWidth="1.3" />
              <text x="56" y="124" fontSize="9.8" fill="var(--color-text-2)">Rg</text>
              {/* Open gate gap showing ugs between G and S (not to ground!) */}
              <circle cx="128" cy="76" r="3.2" fill="var(--color-surface)" stroke="var(--color-text)" strokeWidth="1.3" />
              <line x1="132" y1="76" x2="196" y2="76" stroke="var(--color-gold-border)" strokeWidth="1.1" strokeDasharray="3 3" />
              <text x="164" y="67" fontSize="9.4" textAnchor="middle" fontWeight="700" fill="var(--color-gold-accent)">+ ugs − (开路)</text>
              {/* Source node S */}
              <circle cx="204" cy="76" r="3.6" fill="var(--color-gold-accent)" />
              <text x="204" y="61" fontSize="9.8" fontWeight="700" textAnchor="middle" fill="var(--color-gold-ink)">源极 S</text>
              <line x1="204" y1="76" x2="366" y2="76" stroke="var(--color-text)" strokeWidth="1.5" />
              {/* Controlled current source gm·ugs from D(GND) pointing UP into node S */}
              <line x1="204" y1="168" x2="204" y2="140" stroke="var(--color-text)" strokeWidth="1.3" />
              <polygon points="204,96 222,118 204,140 186,118" fill="var(--color-surface)" stroke="var(--color-gold-accent)" strokeWidth="1.6" />
              <line x1="204" y1="130" x2="204" y2="107" stroke="var(--color-gold-accent)" strokeWidth="1.6" markerEnd="url(#qviz-eq-arrow)" />
              <line x1="204" y1="96" x2="204" y2="76" stroke="var(--color-text)" strokeWidth="1.3" />
              <text x="226" y="122" fontSize="9.4" fontWeight="700" fill="var(--color-gold-accent)">gm·ugs (注入S)</text>
              {/* Rs & RL down to GND */}
              <rect x="302" y="98" width="16" height="44" fill="var(--color-surface)" stroke="var(--color-text)" strokeWidth="1.3" />
              <line x1="310" y1="76" x2="310" y2="98" stroke="var(--color-text)" strokeWidth="1.3" />
              <line x1="310" y1="142" x2="310" y2="168" stroke="var(--color-text)" strokeWidth="1.3" />
              <text x="322" y="124" fontSize="9.8" fill="var(--color-text-2)">Rs</text>
              <rect x="346" y="98" width="14" height="44" fill="var(--color-surface)" stroke="var(--color-text-3)" strokeWidth="1.1" strokeDasharray="3 2" />
              <line x1="353" y1="76" x2="353" y2="98" stroke="var(--color-text-3)" strokeWidth="1" strokeDasharray="3 2" />
              <line x1="353" y1="142" x2="353" y2="168" stroke="var(--color-text-3)" strokeWidth="1" strokeDasharray="3 2" />
              <text x="364" y="124" fontSize="9.4" fill="var(--color-text-3)">RL</text>
              <text x="368" y="68" fontSize="9.8" fontWeight="700" fill="var(--color-gold-accent)">uo(S) 同相</text>
              <text x="48" y="47" fontSize="9.5" fontWeight="700" fill="var(--color-gold-accent)">
                ugs = ui - uo · 同相源极跟随 (Ro = Rs||1/gm)
              </text>
            </g>
          )}

          {/* 6. Feedback Block Diagram (supports Negative, Positive '+', and DC-only dashed loop) */}
          {kind === 'feedback_block' && (
            <g>
              <line x1="20" y1="84" x2="72" y2="84" stroke="var(--color-text)" strokeWidth="1.5" markerEnd="url(#qviz-eq-arrow)" />
              <text x="24" y="75" fontSize="10.5" fill="var(--color-text)">Xi</text>
              <circle cx="88" cy="84" r="14" fill="var(--color-surface)" stroke={model.isPositive ? 'var(--color-error)' : 'var(--color-text)'} strokeWidth="1.5" />
              <text x="88" y="88" fontSize="13" textAnchor="middle" fill="var(--color-text)">Σ</text>
              <line x1="102" y1="84" x2="154" y2="84" stroke="var(--color-text)" strokeWidth="1.5" markerEnd="url(#qviz-eq-arrow)" />
              <text x="116" y="74" fontSize="9.8" fill="var(--color-text-2)">Xid</text>
              <rect x="158" y="60" width="96" height="48" fill="var(--color-surface)" stroke="var(--color-text)" strokeWidth="1.6" />
              <text x="206" y="88" fontSize="11.5" fontWeight="700" textAnchor="middle" fill="var(--color-text)">基本放大 A</text>
              <line x1="254" y1="84" x2="378" y2="84" stroke="var(--color-text)" strokeWidth="1.5" markerEnd="url(#qviz-eq-arrow)" />
              <text x="348" y="74" fontSize="10.5" fontWeight="700" fill="var(--color-text)">Xo</text>

              <polyline
                points="320,84 320,152 256,152"
                fill="none"
                stroke={model.isPositive ? 'var(--color-error)' : 'var(--color-gold-accent)'}
                strokeWidth="1.6"
                strokeDasharray={model.isDcOnly ? '5 3' : undefined}
              />
              <rect
                x="158"
                y="130"
                width="96"
                height="42"
                fill={model.isPositive ? 'var(--color-error-soft)' : 'var(--color-gold-soft)'}
                stroke={model.isPositive ? 'var(--color-error)' : 'var(--color-gold-accent)'}
                strokeWidth="1.5"
              />
              <text x="206" y="155" fontSize="11" fontWeight="700" textAnchor="middle" fill={model.isPositive ? 'var(--color-error)' : 'var(--color-gold-ink)'}>
                {model.isDcOnly ? '直流反馈 F_DC' : '反馈网络 F'}
              </text>
              <polyline
                points="158,152 88,152 88,102"
                fill="none"
                stroke={model.isPositive ? 'var(--color-error)' : 'var(--color-gold-accent)'}
                strokeWidth="1.6"
                strokeDasharray={model.isDcOnly ? '5 3' : undefined}
                markerEnd={model.isPositive ? 'url(#qviz-eq-arrow-red)' : 'url(#qviz-eq-arrow)'}
              />
              <text x="98" y="144" fontSize="10" fontWeight="700" fill={model.isPositive ? 'var(--color-error)' : 'var(--color-gold-accent)'}>Xf</text>
              <text x="70" y="114" fontSize="13" fontWeight="700" fill={model.isPositive ? 'var(--color-error)' : 'var(--color-gold-accent)'}>
                {model.isPositive ? '+' : '−'}
              </text>
              <text x="20" y="186" fontSize="9.4" fill="var(--color-text-3)">
                {model.isPositive ? '正反馈叠加：Xid = Xi + Xf' : model.isDcOnly ? '仅存在于直流通路，不改变交流阻抗' : '负反馈相减：Xid = Xi - Xf'}
              </text>
            </g>
          )}

          {/* 7. Ch4 Current Mirror / Micro-Current Source */}
          {kind === 'ch4_current_mirror' && (
            <g>
              <line x1="28" y1="42" x2="366" y2="42" stroke="var(--color-text)" strokeWidth="1.4" />
              <text x="34" y="36" fontSize="9.6" fontWeight="700" fill="var(--color-text)">+VCC</text>
              <line x1="28" y1="168" x2="366" y2="168" stroke="var(--color-text)" strokeWidth="1.5" />
              {/* Reference branch R -> T1 */}
              <line x1="112" y1="42" x2="112" y2="62" stroke="var(--color-text)" strokeWidth="1.4" />
              <rect x="102" y="62" width="20" height="36" fill="var(--color-surface)" stroke="var(--color-text)" strokeWidth="1.3" />
              <text x="86" y="84" fontSize="9.8" fill="var(--color-text-2)">R</text>
              <line x1="112" y1="98" x2="112" y2="118" stroke="var(--color-gold-accent)" strokeWidth="1.6" markerEnd="url(#qviz-eq-arrow)" />
              <text x="122" y="108" fontSize="9.6" fontWeight="700" fill="var(--color-gold-accent)">IR</text>
              <rect x="86" y="122" width="52" height="30" fill="var(--color-surface)" stroke="var(--color-text)" strokeWidth="1.3" />
              <text x="112" y="141" fontSize="10" fontWeight="700" textAnchor="middle" fill="var(--color-text)">T1 (基准)</text>
              <line x1="112" y1="152" x2="112" y2="168" stroke="var(--color-text)" strokeWidth="1.4" />
              {/* Shared base UBE bus */}
              <line x1="138" y1="136" x2="254" y2="136" stroke="var(--color-gold-accent)" strokeWidth="1.6" />
              <text x="196" y="129" fontSize="9.4" textAnchor="middle" fill="var(--color-gold-ink)">共享 UBE 镜像</text>
              {/* Output branch T2 -> IC2 */}
              <rect x="254" y="122" width="52" height="30" fill="var(--color-gold-soft)" stroke="var(--color-gold-accent)" strokeWidth="1.4" />
              <text x="280" y="141" fontSize="10" fontWeight="700" textAnchor="middle" fill="var(--color-gold-ink)">T2 (输出)</text>
              <line x1="280" y1="42" x2="280" y2="118" stroke="var(--color-gold-accent)" strokeWidth="1.6" markerEnd="url(#qviz-eq-arrow)" />
              <text x="290" y="88" fontSize="10" fontWeight="700" fill="var(--color-gold-accent)">IC2 (高 rce)</text>
              <line x1="280" y1="152" x2="280" y2="168" stroke="var(--color-text)" strokeWidth="1.4" />
              <text x="296" y="164" fontSize="9" fill="var(--color-text-3)">微电流源串 Re2</text>
            </g>
          )}

          {/* 8. Other Clean Block Models (Op-Amp / Diff / Diode / Power / PSU) */}
          {kind !== 'bjt_ce' &&
            kind !== 'bjt_cc' &&
            kind !== 'bjt_cb' &&
            kind !== 'fet_cs' &&
            kind !== 'fet_cd' &&
            kind !== 'feedback_block' &&
            kind !== 'ch4_current_mirror' && (
              <g>
                <rect x="24" y="54" width="94" height="62" fill="var(--color-surface)" stroke="var(--color-text)" strokeWidth="1.4" />
                <text x="71" y="80" fontSize="11" fontWeight="700" textAnchor="middle" fill="var(--color-text)">输入侧</text>
                <text x="71" y="99" fontSize="9.4" textAnchor="middle" fill="var(--color-text-2)">
                  {kind === 'opamp_virtual' ? '虚断 i± = 0' : kind === 'diff_half' ? '对称半电路' : '激励源'}
                </text>
                <line x1="118" y1="85" x2="146" y2="85" stroke="var(--color-gold-accent)" strokeWidth="1.6" markerEnd="url(#qviz-eq-arrow)" />
                <rect x="150" y="48" width="114" height="74" fill="var(--color-gold-soft)" stroke="var(--color-gold-accent)" strokeWidth="1.6" />
                <text x="207" y="78" fontSize="11.2" fontWeight="700" textAnchor="middle" fill="var(--color-text)">
                  {kind === 'opamp_virtual'
                    ? '理想运放核心'
                    : kind === 'diff_half'
                      ? '虚地 / 2Re 分解'
                      : kind === 'power_pushpull'
                        ? '互补推挽功放'
                        : kind === 'psu_series'
                          ? '整流滤波稳压'
                          : '分段线性模型'}
                </text>
                <text x="207" y="98" fontSize="9.4" textAnchor="middle" fill="var(--color-gold-ink)">
                  {kind === 'opamp_virtual' ? '线性区 u+ = u-' : model.gainValue ? `指标 ${model.gainValue}` : '能量与信号变换'}
                </text>
                <line x1="264" y1="85" x2="292" y2="85" stroke="var(--color-gold-accent)" strokeWidth="1.6" markerEnd="url(#qviz-eq-arrow)" />
                <rect x="296" y="54" width="82" height="62" fill="var(--color-surface)" stroke="var(--color-text)" strokeWidth="1.4" />
                <text x="337" y="80" fontSize="11" fontWeight="700" textAnchor="middle" fill="var(--color-text)">输出端</text>
                <text x="337" y="99" fontSize="9.4" textAnchor="middle" fill="var(--color-text-2)">带载 / 空载</text>
                <text x="24" y="158" fontSize="10" fontWeight="600" fill="var(--color-text-2)">
                  右侧列出完整增益、输入与输出阻抗公式，无截断
                </text>
              </g>
            )}
        </svg>

        {/* Right: Semantic HTML Formula & Notes Card (ZERO character slicing!) */}
        <div className="qviz-equiv-notes">
          <div className="qviz-equiv-notes__head">核心公式与要点</div>
          <div className="qviz-equiv-notes__row">
            <span className="qviz-equiv-notes__k">增益关系</span>
            <span>{model.gainFormula}</span>
          </div>
          <div className="qviz-equiv-notes__row">
            <span className="qviz-equiv-notes__k">输入阻抗</span>
            <span>{model.riFormula}{model.riValue ? ` · 题值 ${model.riValue}` : ''}</span>
          </div>
          <div className="qviz-equiv-notes__row">
            <span className="qviz-equiv-notes__k">输出阻抗</span>
            <span>{model.roFormula}{model.roValue ? ` · 题值 ${model.roValue}` : ''}</span>
          </div>
          <ul className="qviz-equiv-notes__list">
            {model.keyNotes.map((note, idx) => (
              <li key={idx}>{note}</li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 4. 4-Step Solution Flow (Semantic HTML, zero slicing) + Magnitude Bars     */
/* -------------------------------------------------------------------------- */

function MetricsAndStepsPanel({ steps, bars }: { steps: FlowStepNode[]; bars: MagnitudeBarItem[] }) {
  return (
    <div className="qviz-panel">
      <div className="qviz-steps-wrap">
        <div className="qviz-steps-wrap__head">解题推理路径</div>
        <div className="qviz-steps-grid">
          {steps.map((st) => (
            <div key={st.index} className="qviz-step-card">
              <span className="qviz-step-card__tag">{st.tag}</span>
              <span className="qviz-step-card__title">{st.title}</span>
              <span className="qviz-step-card__detail">{st.detail}</span>
            </div>
          ))}
        </div>
      </div>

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
