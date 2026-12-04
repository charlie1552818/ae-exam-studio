import { useState } from 'react';
import type { DiagramType } from '../types';

export function DiagramRenderer({ type }: { type?: DiagramType }) {
  if (!type) return null;
  switch (type) {
    case 'diode_limiter':
      return <DiodeLimiterDiagram />;
    case 'bjt_loadline':
      return <BjtLoadLineDiagram />;
    case 'bjt_hparam':
      return <BjtHParamDiagram />;
    case 'fet_transfer':
      return <FetTransferDiagram />;
    case 'diff_amp_modes':
      return <DiffAmpModesDiagram />;
    case 'neg_feedback_4':
      return <NegFeedback4Diagram />;
    case 'opamp_hysteresis':
      return <OpAmpHysteresisDiagram />;
    case 'osc_barkhausen':
      return <OscBarkhausenDiagram />;
    default:
      return null;
  }
}

/* ==================== 1. 二极管限幅与多管优先导通 ==================== */
export function DiodeLimiterDiagram() {
  const [mode, setMode] = useState<'limiter' | 'compete'>('limiter');
  const [clipV, setClipV] = useState<number>(0.7);

  const ptsIn: string[] = [];
  const ptsOut: string[] = [];
  for (let i = 0; i <= 120; i++) {
    const x = 44 + (i / 120) * 320;
    const rad = (i / 120) * Math.PI * 2;
    const vi = 5 * Math.sin(rad);
    const vo = vi >= clipV ? clipV : vi;
    const yIn = 104 - vi * 13;
    const yOut = 104 - vo * 13;
    ptsIn.push(`${x.toFixed(1)},${yIn.toFixed(1)}`);
    ptsOut.push(`${x.toFixed(1)},${yOut.toFixed(1)}`);
  }

  return (
    <figure className="diagram-card">
      <div className="diagram-card__head">
        <span>交互图解 · 二极管恒压降模型限幅与多管竞争优先导通</span>
        <div className="mock-pager">
          <button
            type="button"
            className={`btn btn--sm ${mode === 'limiter' ? 'btn--primary' : 'btn--quiet'}`}
            onClick={() => setMode('limiter')}
          >
            并联限幅波形
          </button>
          <button
            type="button"
            className={`btn btn--sm ${mode === 'compete' ? 'btn--primary' : 'btn--quiet'}`}
            onClick={() => setMode('compete')}
          >
            双管优先导通
          </button>
        </div>
      </div>

      {mode === 'limiter' ? (
        <>
          <div style={{ padding: '6px 12px', display: 'flex', gap: '12px', alignItems: 'center', fontSize: '13px' }}>
            <span>限幅钳位电位 U<sub>D</sub> + V<sub>R</sub> = <strong>{clipV.toFixed(1)} V</strong>：</span>
            <input
              type="range"
              min={0.7}
              max={3.7}
              step={0.5}
              value={clipV}
              onChange={(e) => setClipV(parseFloat(e.target.value))}
              style={{ width: 150 }}
            />
            <span style={{ color: '#66635B' }}>（v<sub>i</sub> = 5 sin(ωt) V）</span>
          </div>
          <svg viewBox="0 0 640 200" className="diagram-svg" role="img" aria-label="二极管并联限幅波形">
            <rect x="0" y="0" width="640" height="200" fill="#F8F6F1" />
            <line x1="40" y1="104" x2="380" y2="104" stroke="#A79F8F" strokeWidth="1" />
            <line x1="44" y1="24" x2="44" y2="184" stroke="#161614" strokeWidth="1.2" />
            <line x1="44" y1={104 - clipV * 13} x2="372" y2={104 - clipV * 13} stroke="#A83324" strokeWidth="1" strokeDasharray="4 3" />
            <polyline points={ptsIn.join(' ')} fill="none" stroke="#A79F8F" strokeWidth="1.6" strokeDasharray="4 3" />
            <polyline points={ptsOut.join(' ')} fill="none" stroke="#1E4DB7" strokeWidth="2.4" />
            <text x="50" y="34" fontSize="11" fill="#66635B">虚线：输入 vi = 5 sin(ωt)</text>
            <text x="50" y="49" fontSize="11" fill="#1E4DB7" fontWeight="700">实线：输出 vo（正半周削顶于 +{clipV.toFixed(1)}V）</text>
            <rect x="396" y="24" width="224" height="154" fill="#EFECE4" stroke="#CFC8BA" strokeWidth="1.2" />
            <text x="410" y="48" fontSize="12.5" fontWeight="700" fill="#161614">恒压降模型分段规律</text>
            <text x="410" y="74" fontSize="11.5" fill="#A83324" fontWeight="600">• vi ≥ +{clipV.toFixed(1)} V：D 导通</text>
            <text x="418" y="92" fontSize="11" fill="#373632">输出被钳位 vo = +{clipV.toFixed(1)} V</text>
            <text x="410" y="118" fontSize="11.5" fill="#2B6B46" fontWeight="600">• vi &lt; +{clipV.toFixed(1)} V：D 截止</text>
            <text x="418" y="136" fontSize="11" fill="#373632">开路无分流，vo = vi 完整通过</text>
            <text x="410" y="164" fontSize="10.8" fill="#66635B">负半周峰值始终保留 -5.0 V</text>
          </svg>
        </>
      ) : (
        <div className="circuit-compete-wrap">
          <div className="circuit-compete-schematic">
            <img
              src={`${import.meta.env.BASE_URL}circuits/fig_diode_compete.svg`}
              alt="双二极管优先导通原理电路图"
              className="rich-exam__img"
              loading="lazy"
            />
          </div>
          <svg viewBox="0 0 640 184" className="diagram-svg" role="img" aria-label="双管优先导通判定步骤">
            <rect x="0" y="0" width="640" height="184" fill="#F8F6F1" />
            <rect x="24" y="16" width="280" height="152" fill="#EFECE4" stroke="#CFC8BA" strokeWidth="1.2" />
            <text x="40" y="40" fontSize="12.5" fontWeight="700" fill="#161614">A卷一（b）双管竞争三步法</text>
            <text x="40" y="66" fontSize="11.2" fill="#373632">1. 先假设 D1、D2 全断开：</text>
            <text x="50" y="84" fontSize="11" fill="#1E4DB7">公共阳极开路电位 = +6 V</text>
            <text x="40" y="108" fontSize="11.2" fill="#373632">2. 比较开路正向压差：</text>
            <text x="50" y="126" fontSize="11" fill="#66635B">U_D1 = 6 - 0 = 6 V；U_D2 = 6 - (-3) = 9 V</text>
            <text x="40" y="150" fontSize="11.5" fontWeight="700" fill="#A83324">3. U_D2 最大 → D2 优先导通钳位！</text>

            <rect x="320" y="16" width="296" height="152" fill="#E8F3EC" stroke="#2B6B46" strokeWidth="1.4" />
            <text x="336" y="42" fontSize="12.5" fontWeight="700" fill="#2B6B46">最终稳态验证（恒压降 0.7V）</text>
            <text x="336" y="70" fontSize="12" fontWeight="700" fill="#161614">✓ D2 导通 → Vo1 = -3 + 0.7 = -2.3 V</text>
            <text x="336" y="98" fontSize="11.5" fill="#A83324" fontWeight="600">✗ 回代验 D1：U_D1 = -2.3 - 0 = -2.3 V &lt; 0</text>
            <text x="336" y="118" fontSize="11.2" fill="#373632">故 D1 反偏可靠截止（不可同时导通！）</text>
            <text x="336" y="148" fontSize="10.8" fill="#66635B">口诀：先断开 → 比正偏压差 → 钳位复验</text>
          </svg>
        </div>
      )}
    </figure>
  );
}

/* ==================== 2. BJT 负载线与饱和/截止失真 ==================== */
export function BjtLoadLineDiagram() {
  const [ibq, setIbq] = useState<number>(40); // uA, 10..70
  const beta = 50;
  const vcc = 12;
  const rc = 3; // kOhm
  const icq = Math.min(vcc / rc, (beta * ibq) / 1000); // mA, 0..4
  const uceq = Math.max(0.3, vcc - icq * rc); // V

  let stateLabel = '最佳线性放大区（无失真）';
  let stateColor = '#2B6B46';
  let clipType: 'none' | 'sat' | 'cut' = 'none';
  if (uceq < 2.8) {
    stateLabel = 'Q 点过高 → 饱和失真（uo 负半周削底！）';
    stateColor = '#A83324';
    clipType = 'sat';
  } else if (uceq > 9.2) {
    stateLabel = 'Q 点过低 → 截止失真（uo 正半周削顶！）';
    stateColor = '#8B5A12';
    clipType = 'cut';
  }

  // Output waveform uo(t) (inverted from iC)
  const wavePts: string[] = [];
  for (let i = 0; i <= 100; i++) {
    const x = 390 + (i / 100) * 220;
    const rad = (i / 100) * Math.PI * 2;
    const rawUce = uceq - 3.2 * Math.sin(rad); // inverted: +ui -> +iC -> -uCE
    const clampedUce = Math.max(0.3, Math.min(vcc, rawUce));
    const uo = clampedUce - uceq;
    const y = 112 - uo * 12;
    wavePts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
  }

  const qx = 56 + (uceq / vcc) * 240;
  const qy = 172 - (icq / 4.5) * 130;

  return (
    <figure className="diagram-card">
      <div className="diagram-card__head">
        <span>交互实验 · NPN 共射放大电路 Q 点移动与饱和/截止失真演示</span>
        <span className="tag" style={{ borderColor: stateColor, color: stateColor }}>
          {stateLabel}
        </span>
      </div>
      <div style={{ padding: '8px 12px', display: 'flex', flexWrap: 'wrap', gap: '12px', alignItems: 'center', fontSize: '13px' }}>
        <span>调节 I<sub>BQ</sub>（改变 R<sub>b</sub>）：<strong>{ibq} μA</strong></span>
        <input
          type="range"
          min={10}
          max={72}
          step={2}
          value={ibq}
          onChange={(e) => setIbq(parseInt(e.target.value, 10))}
          style={{ width: 170 }}
        />
        <span style={{ fontFamily: 'monospace', fontSize: '12.5px' }}>
          ICQ={icq.toFixed(2)}mA · UCEQ={uceq.toFixed(2)}V
        </span>
      </div>
      <svg viewBox="0 0 640 206" className="diagram-svg" role="img" aria-label="共射负载线与波形失真">
        <rect x="0" y="0" width="640" height="206" fill="#F8F6F1" />
        {/* Left: Output Characteristics & DC Load Line */}
        <line x1="56" y1="172" x2="320" y2="172" stroke="#161614" strokeWidth="1.4" />
        <line x1="56" y1="26" x2="56" y2="172" stroke="#161614" strokeWidth="1.4" />
        <text x="316" y="188" textAnchor="end" fontSize="11" fill="#373632">uCE / V (VCC=12V)</text>
        <text x="52" y="22" fontSize="11" fill="#373632">iC / mA</text>
        {/* Saturation & Cutoff shaded zones */}
        <rect x="56" y="28" width="22" height="144" fill="#F9EAE7" opacity="0.85" />
        <text x="67" y="42" textAnchor="middle" fontSize="9.5" fill="#A83324" fontWeight="700">饱和区</text>
        <rect x="56" y="156" width="256" height="16" fill="#F7EFE0" opacity="0.85" />
        <text x="275" y="168" textAnchor="middle" fontSize="9.5" fill="#8B5A12" fontWeight="700">截止区</text>
        {/* Characteristic curves */}
        {[20, 40, 60].map((ib) => {
          const ic = (beta * ib) / 1000;
          const y = 172 - (ic / 4.5) * 130;
          return (
            <g key={ib}>
              <path d={`M 56 172 Q 66 ${y} 82 ${y} L 306 ${y - 4}`} fill="none" stroke="#CFC8BA" strokeWidth="1.2" />
              <text x="310" y={y} fontSize="9.5" fill="#66635B">IB={ib}μA</text>
            </g>
          );
        })}
        {/* DC Load Line (0,4mA) -> (12V,0) */}
        <line x1="56" y1={172 - (4 / 4.5) * 130} x2={56 + 240} y2="172" stroke="#1E4DB7" strokeWidth="2" />
        <circle cx={qx} cy={qy} r="5.5" fill={stateColor} stroke="#F8F6F1" strokeWidth="1.6" />
        <text x={qx + 10} y={qy - 6} fontSize="11.5" fontWeight="700" fill={stateColor}>Q</text>

        {/* Right: Output Voltage Waveform uo(t) */}
        <rect x="372" y="22" width="248" height="166" fill="#EFECE4" stroke="#CFC8BA" strokeWidth="1.1" />
        <text x="384" y="42" fontSize="11.5" fontWeight="700" fill="#161614">实测输出电压波形 uo(t)</text>
        <line x1="386" y1="112" x2="612" y2="112" stroke="#A79F8F" strokeWidth="1" strokeDasharray="3 2" />
        <polyline points={wavePts.join(' ')} fill="none" stroke={stateColor} strokeWidth="2.4" />
        <text x="384" y="176" fontSize="10.5" fill={stateColor} fontWeight="600">
          {clipType === 'sat'
            ? '调法：增大 Rb 减小 IBQ，将 Q 下移！'
            : clipType === 'cut'
              ? '调法：减小 Rb 增大 IBQ，将 Q 上移！'
              : '上下动态裕度对称，可获最大不失真输出'}
        </text>
      </svg>
    </figure>
  );
}

/* ==================== 3. 微变等效与 Ce 旁路对比 ==================== */
export function BjtHParamDiagram() {
  const [hasCe, setHasCe] = useState<boolean>(true);
  const beta = 50;
  const rbe = 1.4; // kOhm
  const rlPrime = 1.95; // Rc//RL = 3.9//3.9
  const re = 2.1; // kOhm
  const rb = (120 * 39) / (120 + 39); // 29.43 kOhm

  const au = hasCe ? -(beta * rlPrime) / rbe : -(beta * rlPrime) / (rbe + (1 + beta) * re);
  const riBranch = hasCe ? rbe : rbe + (1 + beta) * re;
  const ri = (rb * riBranch) / (rb + riBranch);
  const ro = 3.9;

  return (
    <figure className="diagram-card">
      <div className="diagram-card__head">
        <span>交互对比 · 期末真题三：分压偏置共射电路接入/撤去旁路电容 Ce 指标剧变</span>
        <div className="mock-pager">
          <button
            type="button"
            className={`btn btn--sm ${hasCe ? 'btn--primary' : 'btn--quiet'}`}
            onClick={() => setHasCe(true)}
          >
            接入 Ce（交流旁路）
          </button>
          <button
            type="button"
            className={`btn btn--sm ${!hasCe ? 'btn--primary' : 'btn--quiet'}`}
            onClick={() => setHasCe(false)}
          >
            撤去 Ce（Re 串入交流）
          </button>
        </div>
      </div>
      <svg viewBox="0 0 640 192" className="diagram-svg" role="img" aria-label="微变等效电路 Ce 旁路对比">
        <rect x="0" y="0" width="640" height="192" fill="#F8F6F1" />
        {/* Simplified h-parameter circuit diagram */}
        <line x1="40" y1="62" x2="115" y2="62" stroke="#161614" strokeWidth="1.6" />
        <rect x="115" y="50" width="54" height="24" fill="#E9EFFB" stroke="#1E4DB7" strokeWidth="1.4" />
        <text x="142" y="66" textAnchor="middle" fontSize="11" fontWeight="700" fill="#1E4DB7">rbe</text>
        <line x1="169" y1="62" x2="215" y2="62" stroke="#161614" strokeWidth="1.6" />
        <line x1="215" y1="62" x2="215" y2="104" stroke="#161614" strokeWidth="1.6" />
        {/* Re block or short */}
        {hasCe ? (
          <>
            <line x1="215" y1="104" x2="215" y2="156" stroke="#2B6B46" strokeWidth="2.4" />
            <text x="226" y="134" fontSize="11" fontWeight="700" fill="#2B6B46">Ce 旁路短路</text>
          </>
        ) : (
          <>
            <rect x="196" y="104" width="38" height="38" fill="#F9EAE7" stroke="#A83324" strokeWidth="1.6" />
            <text x="215" y="127" textAnchor="middle" fontSize="11" fontWeight="700" fill="#A83324">Re</text>
            <line x1="215" y1="142" x2="215" y2="156" stroke="#161614" strokeWidth="1.6" />
            <text x="242" y="128" fontSize="10.5" fontWeight="700" fill="#A83324">(1+β)Re 负反馈!</text>
          </>
        )}
        {/* Ground bus */}
        <line x1="40" y1="156" x2="365" y2="156" stroke="#161614" strokeWidth="1.6" />
        {/* Controlled current source βib */}
        <circle cx="290" cy="84" r="18" fill="#EFECE4" stroke="#161614" strokeWidth="1.5" />
        <text x="290" y="88" textAnchor="middle" fontSize="11" fontWeight="700" fill="#161614">βib</text>
        <line x1="290" y1="62" x2="290" y2="66" stroke="#161614" strokeWidth="1.5" />
        <line x1="290" y1="102" x2="290" y2="104" stroke="#161614" strokeWidth="1.5" />
        <line x1="215" y1="104" x2="290" y2="104" stroke="#161614" strokeWidth="1.5" />
        <line x1="290" y1="62" x2="352" y2="62" stroke="#161614" strokeWidth="1.5" />
        <rect x="334" y="86" width="36" height="44" fill="#EFECE4" stroke="#161614" strokeWidth="1.3" />
        <text x="352" y="112" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#161614">RL&apos;</text>
        <line x1="352" y1="62" x2="352" y2="86" stroke="#161614" strokeWidth="1.5" />
        <line x1="352" y1="130" x2="352" y2="156" stroke="#161614" strokeWidth="1.5" />
        <text x="44" y="48" fontSize="11" fontWeight="700" fill="#161614">ui (B)</text>
        <text x="358" y="54" fontSize="11" fontWeight="700" fill="#161614">uo (C)</text>

        {/* Live Metrics Dashboard */}
        <rect x="392" y="20" width="228" height="152" fill="#EFECE4" stroke="#CFC8BA" strokeWidth="1.2" />
        <text x="406" y="44" fontSize="12.5" fontWeight="700" fill="#161614">实时计算指标（β=50, Re=2.1kΩ）</text>
        <text x="406" y="74" fontSize="13" fontWeight="700" fill={hasCe ? '#1E4DB7' : '#A83324'}>
          Au = {au.toFixed(2)} {hasCe ? '（高增益）' : '（≈ -RL\'/Re 极稳）'}
        </text>
        <text x="406" y="102" fontSize="13" fontWeight="700" fill="#2B6B46">
          Ri = {ri.toFixed(2)} kΩ {hasCe ? '（偏低）' : '（暴增 17 倍！）'}
        </text>
        <text x="406" y="130" fontSize="12" fill="#373632">Ro = Rc = {ro.toFixed(1)} kΩ（不受 Ce 影响）</text>
        <text x="406" y="156" fontSize="10.5" fill="#66635B">Q 点始终不变（Ce 对直流恒开路）</text>
      </svg>
    </figure>
  );
}

/* ==================== 4. 场效应管六类转移特性速辨 ==================== */
const FET_TYPES = [
  { id: 'n-jfet', label: 'N沟道 JFET', ch: 'N沟道', mode: '耗尽型(结型)', zeroId: true, posSide: false, vLabel: 'UGS(off) < 0', note: '仅允许 uGS ≤ 0（反偏）；可用自给偏压', xStart: 95, xEnd: 195 },
  { id: 'n-dmos', label: 'N沟道耗尽MOS', ch: 'N沟道', mode: '耗尽型 MOS', zeroId: true, posSide: true, vLabel: 'UGS(off) < 0', note: '穿过纵轴且可延伸至 uGS > 0（期末选2原题！）', xStart: 95, xEnd: 265 },
  { id: 'n-emos', label: 'N沟道增强MOS', ch: 'N沟道', mode: '增强型 MOS', zeroId: false, posSide: true, vLabel: 'UGS(th) > 0', note: 'uGS=0 时无沟道（iD=0）；必须用分压偏置！', xStart: 230, xEnd: 300 },
  { id: 'p-jfet', label: 'P沟道 JFET', ch: 'P沟道', mode: '耗尽型(结型)', zeroId: true, posSide: false, vLabel: 'UGS(off) > 0', note: '仅允许 uGS ≥ 0，向左增大电流', xStart: 295, xEnd: 195 },
  { id: 'p-dmos', label: 'P沟道耗尽MOS', ch: 'P沟道', mode: '耗尽型 MOS', zeroId: true, posSide: true, vLabel: 'UGS(off) > 0', note: '穿过纵轴且可延伸至 uGS < 0', xStart: 295, xEnd: 125 },
  { id: 'p-emos', label: 'P沟道增强MOS', ch: 'P沟道', mode: '增强型 MOS', zeroId: false, posSide: true, vLabel: 'UGS(th) < 0', note: 'uGS=0 时无沟道，需 uGS < UGS(th) < 0 导通', xStart: 160, xEnd: 90 },
];

export function FetTransferDiagram() {
  const [sel, setSel] = useState<string>('n-dmos');
  const cur = FET_TYPES.find((f) => f.id === sel) ?? FET_TYPES[1];
  const midX = (cur.xStart + cur.xEnd) / 2;

  return (
    <figure className="diagram-card">
      <div className="diagram-card__head">
        <span>交互速辨 · 场效应管六大类型转移特性曲线与三步判别法</span>
        <span className="tag tag--accent">{cur.label}</span>
      </div>
      <div style={{ padding: '6px 12px', display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
        {FET_TYPES.map((f) => (
          <button
            key={f.id}
            type="button"
            className={`btn btn--sm ${sel === f.id ? 'btn--primary' : 'btn--quiet'}`}
            onClick={() => setSel(f.id)}
          >
            {f.label}
          </button>
        ))}
      </div>
      <svg viewBox="0 0 640 194" className="diagram-svg" role="img" aria-label="场效应管转移特性曲线">
        <rect x="0" y="0" width="640" height="194" fill="#F8F6F1" />
        {/* Axes: origin at (195, 162) */}
        <line x1="60" y1="162" x2="335" y2="162" stroke="#161614" strokeWidth="1.4" />
        <line x1="195" y1="24" x2="195" y2="174" stroke="#161614" strokeWidth="1.4" />
        <text x="336" y="176" textAnchor="end" fontSize="11" fill="#373632">uGS / V</text>
        <text x="204" y="34" fontSize="11" fill="#373632">iD / mA</text>
        <text x="195" y="178" textAnchor="middle" fontSize="10" fill="#66635B">0</text>
        {/* Parabolic transfer curve */}
        <path
          d={`M ${cur.xStart} 162 Q ${midX} 152 ${cur.xEnd} 42`}
          fill="none"
          stroke="#1E4DB7"
          strokeWidth="2.8"
        />
        <circle cx={cur.xStart} cy={162} r="4.5" fill="#A83324" />
        <text x={cur.xStart} y="150" textAnchor="middle" fontSize="10.2" fontWeight="700" fill="#A83324">
          {cur.vLabel}
        </text>
        {cur.zeroId && (
          <>
            <circle cx={195} cy={cur.posSide ? 116 : 42} r="4" fill="#2B6B46" />
            <text x="203" y={cur.posSide ? 114 : 50} fontSize="10" fontWeight="700" fill="#2B6B46">IDSS</text>
          </>
        )}

        {/* Right Rule Card */}
        <rect x="360" y="22" width="256" height="150" fill="#EFECE4" stroke="#CFC8BA" strokeWidth="1.2" />
        <text x="374" y="46" fontSize="13" fontWeight="700" fill="#161614">{cur.label}</text>
        <text x="374" y="72" fontSize="11.5" fill="#373632">① 看 uGS=0 纵轴：{cur.zeroId ? '有电流 IDSS → 耗尽型/JFET' : '电流为 0 → 增强型'}</text>
        <text x="374" y="96" fontSize="11.5" fill="#373632">② 看导通延伸方向：{cur.ch === 'N沟道' ? '向右（正方向）→ N 沟道' : '向左（负方向）→ P 沟道'}</text>
        <text x="374" y="120" fontSize="11.5" fill="#1E4DB7" fontWeight="600">③ 关键参数：{cur.vLabel}</text>
        <text x="374" y="148" fontSize="10.8" fill="#A83324" fontWeight="600">{cur.note}</text>
      </svg>
    </figure>
  );
}

/* ==================== 5. 差分放大电路四种接法对照 ==================== */
const DIFF_MODES = [
  { id: 'dd', label: '双入双出', aud: '-β(Rc // 0.5RL) / (Rb + rbe)', auc: '0（理想对称完全抵消）', rid: '2(Rb + rbe)', ro: '2Rc', kcmr: '∞', note: '双端相减彻底消除共模与零漂，负载 RL 折算为半电路 0.5RL' },
  { id: 'ds', label: '双入单出', aud: '-β(Rc // RL) / [2(Rb + rbe)]', auc: '-β(Rc // RL) / [Rb + rbe + 2(1+β)Re]', rid: '2(Rb + rbe)', ro: 'Rc', kcmr: '≈ (1+β)Re / (Rb+rbe)', note: '差模增益减半！共模半电路射极电阻翻倍为 2Re（A卷九原题）' },
  { id: 'sd', label: '单入双出', aud: '-β(Rc // 0.5RL) / (Rb + rbe)', auc: '0', rid: '2(Rb + rbe)', ro: '2Rc', kcmr: '∞', note: '单端输入 ui 等效为 uid=ui 与 uic=0.5ui 叠加，动态公式与双入双出完全一致！' },
  { id: 'ss', label: '单入单出', aud: '±β(Rc // RL) / [2(Rb + rbe)]', auc: '-β(Rc // RL) / [Rb + rbe + 2(1+β)Re]', rid: '2(Rb + rbe)', ro: 'Rc', kcmr: '≈ (1+β)Re / (Rb+rbe)', note: '取 T1 集电极反相（-），取 T2 集电极同相（+）；需恒流源拉高 KCMR' },
];

export function DiffAmpModesDiagram() {
  const [mId, setMId] = useState<string>('ds');
  const [sig, setSig] = useState<'dm' | 'cm'>('cm');
  const cur = DIFF_MODES.find((m) => m.id === mId) ?? DIFF_MODES[1];

  return (
    <figure className="diagram-card">
      <div className="diagram-card__head">
        <span>交互速查 · 差分放大电路四种接法与差模/共模半电路等效</span>
        <div className="mock-pager">
          <button type="button" className={`btn btn--sm ${sig === 'dm' ? 'btn--primary' : 'btn--quiet'}`} onClick={() => setSig('dm')}>
            差模半电路
          </button>
          <button type="button" className={`btn btn--sm ${sig === 'cm' ? 'btn--primary' : 'btn--quiet'}`} onClick={() => setSig('cm')}>
            共模半电路 (2Re)
          </button>
        </div>
      </div>
      <div style={{ padding: '6px 12px', display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
        {DIFF_MODES.map((m) => (
          <button key={m.id} type="button" className={`btn btn--sm ${mId === m.id ? 'btn--primary' : 'btn--quiet'}`} onClick={() => setMId(m.id)}>
            {m.label}
          </button>
        ))}
      </div>
      <svg viewBox="0 0 640 198" className="diagram-svg" role="img" aria-label="差分放大四种接法">
        <rect x="0" y="0" width="640" height="198" fill="#F8F6F1" />
        {/* Left: Half-circuit visual */}
        <rect x="24" y="20" width="228" height="158" fill={sig === 'dm' ? '#E9EFFB' : '#F9EAE7'} stroke={sig === 'dm' ? '#1E4DB7' : '#A83324'} strokeWidth="1.3" />
        <text x="38" y="44" fontSize="12.5" fontWeight="700" fill={sig === 'dm' ? '#1E4DB7' : '#A83324'}>
          {sig === 'dm' ? '差模半电路关键特征' : '共模半电路关键特征'}
        </text>
        <text x="38" y="72" fontSize="11.2" fill="#161614">
          {sig === 'dm' ? '• 射极公共点：交流接地（短接 Re）' : '• 射极公共电阻：翻倍折算为 2Re！'}
        </text>
        <text x="38" y="96" fontSize="11.2" fill="#161614">
          {sig === 'dm' ? '• 两管电流反相：ΔiC1 = -ΔiC2' : '• 两管电流同相：iE = 2 iEC'}
        </text>
        <text x="38" y="120" fontSize="11.2" fill="#161614">
          {sig === 'dm' ? '• Re 对差模信号无负反馈作用' : '• 恒流源替代 Re → 2rce → ∞'}
        </text>
        <text x="38" y="150" fontSize="10.8" fontWeight="700" fill="#2B6B46">
          {sig === 'dm' ? '每半边输入 = ±0.5 uid' : '每半边输入 = +uic'}
        </text>

        {/* Right: Formula table for selected mode */}
        <rect x="272" y="20" width="344" height="158" fill="#EFECE4" stroke="#CFC8BA" strokeWidth="1.2" />
        <text x="286" y="44" fontSize="13" fontWeight="700" fill="#161614">【{cur.label}】四大动态指标公式</text>
        <text x="286" y="70" fontSize="11.5" fontFamily="monospace" fill="#1E4DB7" fontWeight="700">Aud = {cur.aud}</text>
        <text x="286" y="94" fontSize="11.5" fontFamily="monospace" fill="#A83324" fontWeight="700">Auc = {cur.auc}</text>
        <text x="286" y="118" fontSize="11.5" fontFamily="monospace" fill="#2B6B46" fontWeight="700">Rid = {cur.rid}   |   Ro = {cur.ro}</text>
        <text x="286" y="140" fontSize="11.5" fontFamily="monospace" fill="#8B5A12" fontWeight="700">KCMR = {cur.kcmr}</text>
        <text x="286" y="164" fontSize="10.4" fill="#373632">{cur.note}</text>
      </svg>
    </figure>
  );
}

/* ==================== 6. 负反馈四大组态交互判别 ==================== */
const FB_MODES = [
  { id: 'vs', label: '电压串联', sample: '采样 uo（短路 uo=0 反馈消失）', compare: '异端电压求和（ui ≈ uf 虚短）', rif: '增大：(1+AF)·Ri', rof: '减小：Ro / (1+AF)', depth: 'Auf ≈ 1 / Fuu = 1 + Rf/R1', src: '宜配低内阻电压源，稳定输出电压' },
  { id: 'vp', label: '电压并联', sample: '采样 uo（短路 uo=0 反馈消失）', compare: '同点电流求和（ii ≈ if 虚断）', rif: '减小：Ri / (1+AF)', rof: '减小：Ro / (1+AF)', depth: 'Ruf ≈ 1/Fiu → Auf ≈ -Rf/R1', src: '宜配高内阻电流源，稳定输出电压' },
  { id: 'cs', label: '电流串联', sample: '采样 io（短路 uo=0 反馈仍在）', compare: '异端电压求和（ui ≈ uf 虚短）', rif: '增大：(1+AF)·Ri', rof: '增大：(1+AF)·Ro', depth: 'Guf ≈ 1/Fui → Auf = ±Guf·RL', src: '宜配低内阻电压源，稳定输出电流' },
  { id: 'cp', label: '电流并联', sample: '采样 io（短路 uo=0 反馈仍在）', compare: '同点电流求和（ii ≈ if 虚断）', rif: '减小：Ri / (1+AF)', rof: '增大：(1+AF)·Ro', depth: 'Aif ≈ 1/Fii → Auf = Aif·RL/R1', src: '宜配高内阻电流源，稳定输出电流' },
];

export function NegFeedback4Diagram() {
  const [fbId, setFbId] = useState<string>('vs');
  const cur = FB_MODES.find((f) => f.id === fbId) ?? FB_MODES[0];

  return (
    <figure className="diagram-card">
      <div className="diagram-card__head">
        <span>交互速查 · 交流负反馈四大组态判别与「串大并小、压小流大」定律</span>
        <span className="tag tag--accent">{cur.label}负反馈</span>
      </div>
      <div style={{ padding: '6px 12px', display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
        {FB_MODES.map((f) => (
          <button key={f.id} type="button" className={`btn btn--sm ${fbId === f.id ? 'btn--primary' : 'btn--quiet'}`} onClick={() => setFbId(f.id)}>
            {f.label}负反馈
          </button>
        ))}
      </div>
      <svg viewBox="0 0 640 196" className="diagram-svg" role="img" aria-label="负反馈四大组态方框图">
        <rect x="0" y="0" width="640" height="196" fill="#F8F6F1" />
        {/* Block Diagram on left */}
        <circle cx="62" cy="70" r="14" fill="#EFECE4" stroke="#161614" strokeWidth="1.5" />
        <text x="62" y="74" textAnchor="middle" fontSize="13" fontWeight="700" fill="#161614">Σ</text>
        <line x1="22" y1="70" x2="48" y2="70" stroke="#161614" strokeWidth="1.6" />
        <text x="26" y="60" fontSize="10.5" fill="#1E4DB7" fontWeight="700">Xi ⊕</text>
        <line x1="76" y1="70" x2="112" y2="70" stroke="#161614" strokeWidth="1.6" />
        <rect x="112" y="48" width="90" height="44" fill="#E9EFFB" stroke="#1E4DB7" strokeWidth="1.6" />
        <text x="157" y="75" textAnchor="middle" fontSize="13" fontWeight="700" fill="#1E4DB7">基本放大 A</text>
        <line x1="202" y1="70" x2="256" y2="70" stroke="#161614" strokeWidth="1.6" />
        <text x="236" y="60" fontSize="10.5" fill="#2B6B46" fontWeight="700">Xo</text>
        {/* Feedback loop */}
        <path d="M 228 70 L 228 142 L 202 142" fill="none" stroke="#A83324" strokeWidth="1.6" />
        <rect x="112" y="122" width="90" height="40" fill="#F9EAE7" stroke="#A83324" strokeWidth="1.6" />
        <text x="157" y="146" textAnchor="middle" fontSize="12" fontWeight="700" fill="#A83324">反馈网络 F</text>
        <path d="M 112 142 L 62 142 L 62 84" fill="none" stroke="#A83324" strokeWidth="1.6" />
        <text x="72" y="102" fontSize="11" fontWeight="700" fill="#A83324">⊖ Xf</text>

        {/* Right: Structured breakdown */}
        <rect x="276" y="18" width="340" height="162" fill="#EFECE4" stroke="#CFC8BA" strokeWidth="1.2" />
        <text x="290" y="42" fontSize="13" fontWeight="700" fill="#161614">{cur.label}负反馈核心结论</text>
        <text x="290" y="66" fontSize="11" fill="#373632">• 采样：{cur.sample}</text>
        <text x="290" y="88" fontSize="11" fill="#373632">• 比较：{cur.compare}</text>
        <text x="290" y="112" fontSize="11.5" fontWeight="700" fill="#1E4DB7">输入电阻 Rif：{cur.rif}</text>
        <text x="290" y="134" fontSize="11.5" fontWeight="700" fill="#2B6B46">输出电阻 Rof：{cur.rof}</text>
        <text x="290" y="156" fontSize="11.5" fontFamily="monospace" fontWeight="700" fill="#A83324">{cur.depth}</text>
        <text x="290" y="174" fontSize="10.2" fill="#66635B">{cur.src}</text>
      </svg>
    </figure>
  );
}

/* ==================== 7. 滞回电压比较器传输特性 ==================== */
export function OpAmpHysteresisDiagram() {
  const [ratio, setRatio] = useState<number>(0.33); // R1/(R1+R2)
  const uz = 6;
  const ut = +(uz * ratio).toFixed(2);
  const utPx = ut * 24;

  return (
    <figure className="diagram-card">
      <div className="diagram-card__head">
        <span>交互波形 · 反相输入滞回电压比较器（顺时针滞回环）</span>
        <span className="tag tag--accent">±UT = ±{ut}V · 回差 {(2 * ut).toFixed(2)}V</span>
      </div>
      <div style={{ padding: '6px 12px', display: 'flex', gap: '12px', alignItems: 'center', fontSize: '13px' }}>
        <span>调节正反馈系数 B = R<sub>1</sub> / (R<sub>1</sub> + R<sub>2</sub>)：<strong>{ratio.toFixed(2)}</strong></span>
        <input type="range" min={0.15} max={0.65} step={0.05} value={ratio} onChange={(e) => setRatio(parseFloat(e.target.value))} style={{ width: 150 }} />
        <span style={{ color: '#66635B' }}>（限幅 ±UZ = ±6V）</span>
      </div>
      <svg viewBox="0 0 640 194" className="diagram-svg" role="img" aria-label="滞回电压比较器传输特性">
        <rect x="0" y="0" width="640" height="194" fill="#F8F6F1" />
        {/* Axes center (190, 98) */}
        <line x1="40" y1="98" x2="340" y2="98" stroke="#161614" strokeWidth="1.3" />
        <line x1="190" y1="22" x2="190" y2="176" stroke="#161614" strokeWidth="1.3" />
        <text x="336" y="114" textAnchor="end" fontSize="11" fill="#373632">ui / V</text>
        <text x="198" y="32" fontSize="11" fill="#373632">uo / V</text>
        {/* Top rail +UZ=6V (y=46), Bottom rail -UZ=-6V (y=150) */}
        <line x1="56" y1="46" x2={190 + utPx} y2="46" stroke="#1E4DB7" strokeWidth="2.6" />
        <line x1={190 - utPx} y1="150" x2="324" y2="150" stroke="#1E4DB7" strokeWidth="2.6" />
        <line x1={190 + utPx} y1="46" x2={190 + utPx} y2="150" stroke="#A83324" strokeWidth="2.2" />
        <line x1={190 - utPx} y1="150" x2={190 - utPx} y2="46" stroke="#2B6B46" strokeWidth="2.2" />
        {/* Arrows indicating clockwise */}
        <text x={190 + utPx + 6} y="92" fontSize="12" fontWeight="700" fill="#A83324">↓ 下跳</text>
        <text x={190 - utPx - 46} y="92" fontSize="12" fontWeight="700" fill="#2B6B46">↑ 上跳</text>
        <text x={190 + utPx} y="168" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#A83324">+{ut}V</text>
        <text x={190 - utPx} y="168" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#2B6B46">-{ut}V</text>
        <text x="60" y="38" fontSize="10.5" fontWeight="700" fill="#1E4DB7">+UZ (+6V)</text>
        <text x="278" y="142" fontSize="10.5" fontWeight="700" fill="#1E4DB7">-UZ (-6V)</text>

        {/* Right Box */}
        <rect x="372" y="22" width="244" height="152" fill="#EFECE4" stroke="#CFC8BA" strokeWidth="1.2" />
        <text x="386" y="46" fontSize="12.5" fontWeight="700" fill="#161614">A卷七 · 解题四步模板</text>
        <text x="386" y="72" fontSize="11.2" fill="#373632">1. u+ = [R1/(R1+R2)]·uo = {ratio.toFixed(2)} uo</text>
        <text x="386" y="96" fontSize="11.2" fill="#A83324">2. uo=+6V → UT+ = +{ut} V</text>
        <text x="386" y="118" fontSize="11.2" fill="#2B6B46">3. uo=-6V → UT- = -{ut} V</text>
        <text x="386" y="142" fontSize="11.2" fill="#1E4DB7" fontWeight="700">4. 回差 ΔUT = {(2 * ut).toFixed(2)} V（抗噪声）</text>
        <text x="386" y="164" fontSize="10.2" fill="#66635B">反相输入必顺时针，同相输入必逆时针</text>
      </svg>
    </figure>
  );
}

/* ==================== 8. RC/LC 正弦振荡起振判别器 ==================== */
const OSC_CASES = [
  { id: 'rc', label: 'RC 桥式（文氏电桥）', canOsc: true, rule: 'RC 串并联选频（φF=0°, F=1/3）+ 同相比例放大', cond: '起振条件：1 + Rf/R1 > 3 ⇒ Rf > 2R1', freq: 'f0 = 1 / (2πRC)', badge: '能振荡 · 低频' },
  { id: 'colpitts', label: '电容三点式 (Colpitts)', canOsc: true, rule: 'Xbe = C1（容性）、Xce = C2（容性）射同；Xcb = L（感性）基反', cond: '直流偏置正常 + 满足「射同基反」⇒ φA+φF = 2nπ', freq: 'f0 = 1 / (2π√(L·C1C2/(C1+C2)))', badge: '能振荡 · 波形好' },
  { id: 'hartley', label: '电感三点式 (Hartley)', canOsc: true, rule: 'Xbe = L1（感性）、Xce = L2（感性）射同；Xcb = C（容性）基反', cond: '直流偏置正常 + 满足「射同基反」，互感耦合易起振', freq: 'f0 = 1 / (2π√((L1+L2+2M)·C))', badge: '能振荡 · 易调频' },
  { id: 'bad', label: '错接三点式（典型陷阱）', canOsc: false, rule: 'Xbe = L（感性）、Xce = C（容性）异性质，或射极旁路电容短路反馈', cond: '不满足「射同基反」⇒ 构成负反馈（φA+φF = 180°）', freq: '无法起振！', badge: '不能振荡 ✗' },
];

export function OscBarkhausenDiagram() {
  const [oid, setOid] = useState<string>('colpitts');
  const cur = OSC_CASES.find((o) => o.id === oid) ?? OSC_CASES[1];

  return (
    <figure className="diagram-card">
      <div className="diagram-card__head">
        <span>交互判振 · 正弦波振荡巴克豪森准则与「射同基反」快速判别</span>
        <span className="tag" style={{ borderColor: cur.canOsc ? '#2B6B46' : '#A83324', color: cur.canOsc ? '#2B6B46' : '#A83324' }}>
          {cur.badge}
        </span>
      </div>
      <div style={{ padding: '6px 12px', display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
        {OSC_CASES.map((o) => (
          <button key={o.id} type="button" className={`btn btn--sm ${oid === o.id ? 'btn--primary' : 'btn--quiet'}`} onClick={() => setOid(o.id)}>
            {o.label}
          </button>
        ))}
      </div>
      <svg viewBox="0 0 640 166" className="diagram-svg" role="img" aria-label="正弦波振荡判别器">
        <rect x="0" y="0" width="640" height="166" fill="#F8F6F1" />
        <rect x="24" y="18" width="592" height="130" fill={cur.canOsc ? '#E8F3EC' : '#F9EAE7'} stroke={cur.canOsc ? '#2B6B46' : '#A83324'} strokeWidth="1.5" />
        <text x="42" y="44" fontSize="13.5" fontWeight="700" fill="#161614">{cur.label} — 判振结果：{cur.badge}</text>
        <text x="42" y="72" fontSize="11.5" fill="#161614">• 结构与相位检验：{cur.rule}</text>
        <text x="42" y="98" fontSize="11.5" fill="#1E4DB7" fontWeight="600">• 巴克豪森条件：{cur.cond}</text>
        <text x="42" y="126" fontSize="12" fontFamily="monospace" fontWeight="700" fill={cur.canOsc ? '#2B6B46' : '#A83324'}>
          振荡频率：{cur.freq}
        </text>
      </svg>
    </figure>
  );
}
