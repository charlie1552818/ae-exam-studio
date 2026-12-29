import {
  BG,
  Bjt,
  Cap,
  DiagramDefs,
  Diode,
  Dot,
  Gnd,
  GOLD,
  GOLD_INK,
  GOLD_SOFT,
  GREEN,
  GREEN_SOFT,
  INK,
  INK2,
  LINE,
  OpAmp,
  RED,
  RED_SOFT,
  Res,
  Sym,
  Term,
  Txt,
} from './DiagramPrimitives';

export function renderPlatePartC(plateId: string) {
  switch (plateId) {
    /* 29. 三极管截止/放大/饱和三区定量判别电路与物理量图 (精确对应习题 2-6 与 f-ch2-region) */
    case 'bjt_three_region_bias':
      return (
        <svg viewBox="0 0 680 250" className="fdiag__svg" role="img" aria-label="双极型三极管截止、放大与饱和三区判别电路及物理量位置图">
          <DiagramDefs idPrefix="bjt3r" />
          <rect x="0" y="0" width="680" height="250" fill={BG} />

          {/* Left: Exact common-emitter bias circuit with VBB, Rb, IB, UBEQ, VCC, Rc, IC, uO/UCE */}
          <Txt x="20" y="22" bold size={12.5}>三区定量判别标准电路与各物理量位置</Txt>

          {/* Ground bus */}
          <line x1="42" y1="208" x2="344" y2="208" stroke={INK} strokeWidth={1.7} />
          <Gnd x={228} y={208} />

          {/* Base voltage source VBB */}
          <circle cx="66" cy="170" r="14" fill={BG} stroke={GOLD} strokeWidth={1.8} />
          <Txt x="66" y="166" size={11} color={GOLD_INK} bold anchor="middle">+</Txt>
          <Txt x="66" y="179" size={12} color={GOLD_INK} bold anchor="middle">−</Txt>
          <line x1="66" y1="184" x2="66" y2="208" stroke={INK} strokeWidth={1.7} />
          <line x1="66" y1="156" x2="66" y2="140" stroke={INK} strokeWidth={1.7} />
          <Sym x={46} y={173} main="V" sub="BB" color={GOLD_INK} anchor="end" size={12.5} />

          {/* Base resistor Rb & IB arrow */}
          <line x1="66" y1="140" x2="96" y2="140" stroke={INK} strokeWidth={1.7} />
          <Res cx={116} cy={140} w={38} h={13} />
          <Sym x={116} y={125} main="R" sub="b" anchor="middle" size={12.5} />
          <line x1="135" y1="140" x2="196" y2="140" stroke={INK} strokeWidth={1.7} />
          <line x1="148" y1="130" x2="180" y2="130" stroke={RED} strokeWidth={1.8} markerEnd="url(#bjt3r-arr-red)" />
          <Sym x={164} y={123} main="I" sub="B" color={RED} anchor="middle" size={12.5} />

          {/* NPN BJT T */}
          <Bjt cx={216} cy={140} />
          <Txt x="195" y="165" size={11} color={INK2} bold>T</Txt>
          <Txt x="200" y="135" size={10} color={INK2}>b</Txt>
          <Txt x="235" y="122" size={10} color={INK2}>c</Txt>
          <Txt x="235" y="164" size={10} color={INK2}>e</Txt>

          {/* Emitter to ground */}
          <line x1="228" y1="162" x2="228" y2="208" stroke={INK} strokeWidth={1.7} />

          {/* U_BEQ voltage bracket */}
          <line x1="184" y1="146" x2="184" y2="198" stroke={GOLD} strokeWidth={1.4} strokeDasharray="3 2" />
          <Txt x="176" y="156" size={11} color={GOLD_INK} bold>+</Txt>
          <Txt x="176" y="198" size={11} color={GOLD_INK} bold>−</Txt>
          <Sym x={172} y={178} main="U" sub="BEQ" color={GOLD_INK} anchor="end" size={12} />

          {/* Collector supply +VCC, Rc, IC */}
          <Term x={228} y={38} stroke={GOLD} />
          <Sym x={238} y={42} main="+V" sub="CC" color={GOLD_INK} size={13} />
          <line x1="228" y1="41" x2="228" y2="56" stroke={INK} strokeWidth={1.7} />
          <Res cx={228} cy={74} horiz={false} w={36} h={13} />
          <Sym x={215} y={78} main="R" sub="c" anchor="end" size={12.5} />
          <line x1="228" y1="92" x2="228" y2="118" stroke={INK} strokeWidth={1.7} />
          <line x1="242" y1="62" x2="242" y2="94" stroke={RED} strokeWidth={1.8} markerEnd="url(#bjt3r-arr-red)" />
          <Sym x={249} y={82} main="I" sub="C" color={RED} size={12.5} />

          {/* Output terminal uO = uCE */}
          <Dot x={228} y={110} />
          <line x1="228" y1="110" x2="318" y2="110" stroke={INK} strokeWidth={1.7} />
          <Term x={321} y={110} stroke={GREEN} />
          <Term x={321} y={208} stroke={GREEN} />
          <Txt x="321" y="128" size={12} color={GREEN} bold anchor="middle">+</Txt>
          <Txt x="321" y="198" size={12} color={GREEN} bold anchor="middle">−</Txt>
          <Sym x={324} y={156} main="u" sub="O" color={GREEN} size={13.5} />
          <Sym x={324} y={174} main="= u" sub="CE" color={INK2} size={11.5} italic={false} />

          {/* Divider */}
          <line x1="378" y1="18" x2="378" y2="232" stroke={LINE} strokeDasharray="4 4" />

          {/* Right: 3-region quantitative criterion bars */}
          <Txt x="398" y="22" bold size={12.5}>按基极输入档位判三区与输出电平</Txt>

          {/* Cutoff box */}
          <rect x="398" y="38" width="262" height="54" fill={GOLD_SOFT} stroke={GOLD} strokeWidth={1.3} />
          <Txt x="410" y="57" bold size={12} color={GOLD_INK}>1. 截止区：VBB ≤ Uon</Txt>
          <Txt x="410" y="77" size={11} color={INK}>IB = 0，IC = 0，输出 uO = VCC</Txt>

          {/* Active box */}
          <rect x="398" y="102" width="262" height="58" fill={GREEN_SOFT} stroke={GREEN} strokeWidth={1.3} />
          <Txt x="410" y="121" bold size={12} color={GREEN}>2. 放大区：0 &lt; IB &lt; IBS</Txt>
          <Txt x="410" y="140" size={11} color={INK}>IC = β·IB，uO = VCC − IC·Rc &gt; UCES</Txt>
          <Txt x="410" y="154" size={10} color={INK2}>临界基极电流 IBS = (VCC − UCES) / (β·Rc)</Txt>

          {/* Saturation box */}
          <rect x="398" y="170" width="262" height="58" fill={RED_SOFT} stroke={RED} strokeWidth={1.3} />
          <Txt x="410" y="189" bold size={12} color={RED}>3. 饱和区：IB ≥ IBS</Txt>
          <Txt x="410" y="208" size={11} color={INK}>集电结正偏，输出钳位 uO = UCES</Txt>
          <Txt x="410" y="222" size={10} color={INK2}>饱和电流 ICS = (VCC − UCES)/Rc，不再有 IC = βIB</Txt>
        </svg>
      );

    /* 30. 带未旁路射极电阻 Re 的共射电路图 (f-ch2-ce-re) */
    case 'bjt_ce_re_unbypassed':
      return (
        <svg viewBox="0 0 680 250" className="fdiag__svg" role="img" aria-label="撤去发射极旁路电容后带串联射极电阻的共射放大电路图">
          <DiagramDefs idPrefix="cere" />
          <rect x="0" y="0" width="680" height="250" fill={BG} />

          <Txt x="20" y="22" bold size={12.5}>撤去旁路电容后的分压式共射电路</Txt>
          {/* Rails */}
          <line x1="126" y1="36" x2="306" y2="36" stroke={INK} strokeWidth={1.7} />
          <Term x={216} y={36} stroke={GOLD} />
          <Sym x={228} y={33} main="+V" sub="CC" color={GOLD_INK} size={12.5} />
          <line x1="40" y1="216" x2="394" y2="216" stroke={INK} strokeWidth={1.7} />
          <Gnd x={236} y={216} />

          {/* Input ui + C1 */}
          <Term x={44} y={128} />
          <Sym x={30} y={132} main="u" sub="i" color={GOLD_INK} anchor="end" />
          <line x1="47" y1="128" x2="78" y2="128" stroke={INK} strokeWidth={1.7} />
          <Cap cx={84} cy={128} />
          <Sym x={84} y={113} main="C" sub="1" anchor="middle" size={11} />
          <line x1="90" y1="128" x2="216" y2="128" stroke={INK} strokeWidth={1.7} />

          {/* Divider Rb1, Rb2 */}
          <Dot x={136} y={36} />
          <line x1="136" y1="36" x2="136" y2="62" stroke={INK} strokeWidth={1.7} />
          <Res cx={136} cy={80} horiz={false} w={34} h={12} />
          <Sym x={123} y={84} main="R" sub="b1" anchor="end" size={11.5} />
          <line x1="136" y1="97" x2="136" y2="152" stroke={INK} strokeWidth={1.7} />
          <Dot x={136} y={128} />
          <Res cx={136} cy={170} horiz={false} w={34} h={12} />
          <Sym x={123} y={174} main="R" sub="b2" anchor="end" size={11.5} />
          <line x1="136" y1="187" x2="136" y2="216" stroke={INK} strokeWidth={1.7} />
          <Dot x={136} y={216} />

          {/* BJT + Rc + Re (highlighted!) */}
          <Bjt cx={236} cy={128} />
          <line x1="248" y1="36" x2="248" y2="56" stroke={INK} strokeWidth={1.7} />
          <Dot x={248} y={36} />
          <Res cx={248} cy={74} horiz={false} w={34} h={12} />
          <Sym x={236} y={78} main="R" sub="c" anchor="end" size={11.5} />
          <line x1="248" y1="91" x2="248" y2="106" stroke={INK} strokeWidth={1.7} />

          {/* Unbypassed Re highlighted in red */}
          <line x1="248" y1="150" x2="248" y2="162" stroke={RED} strokeWidth={2} />
          <Res cx={248} cy={180} horiz={false} w={34} h={13} stroke={RED} />
          <Sym x={262} y={184} main="R" sub="e" color={RED} size={13} />
          <Txt x="262" y="198" size={10} color={RED} bold>未旁路</Txt>
          <line x1="248" y1="197" x2="248" y2="216" stroke={RED} strokeWidth={2} />
          <Dot x={248} y={216} />

          {/* Output C2 + RL */}
          <Dot x={248} y={102} />
          <line x1="248" y1="102" x2="306" y2="102" stroke={INK} strokeWidth={1.7} />
          <Cap cx={312} cy={102} />
          <Sym x={312} y={88} main="C" sub="2" anchor="middle" size={11} />
          <line x1="318" y1="102" x2="386" y2="102" stroke={INK} strokeWidth={1.7} />
          <Dot x={356} y={102} />
          <line x1="356" y1="102" x2="356" y2="142" stroke={INK} strokeWidth={1.7} />
          <Res cx={356} cy={160} horiz={false} w={34} h={12} />
          <Sym x={370} y={164} main="R" sub="L" size={11.5} />
          <line x1="356" y1="177" x2="356" y2="216" stroke={INK} strokeWidth={1.7} />
          <Dot x={356} y={216} />
          <Term x={389} y={102} stroke={GREEN} />
          <Sym x={397} y={106} main="u" sub="o" color={GREEN} size={13} />

          {/* Ri / Ro directional indicators */}
          <line x1="104" y1="146" x2="128" y2="146" stroke={GOLD} strokeWidth={1.6} markerEnd="url(#cere-arr-gold)" />
          <Sym x={106} y={162} main="R" sub="i" color={GOLD_INK} size={12} />
          <line x1="336" y1="120" x2="314" y2="120" stroke={GREEN} strokeWidth={1.6} markerEnd="url(#cere-arr-green)" />
          <Sym x={338} y={124} main="R" sub="o" color={GREEN} size={12} />

          {/* Right: Reflected impedance visual explanation */}
          <line x1="422" y1="20" x2="422" y2="232" stroke={LINE} strokeDasharray="4 4" />
          <Txt x="440" y="22" bold size={12.5}>射极电阻折算到基极回路规律</Txt>
          <rect x="440" y="42" width="222" height="52" fill={RED_SOFT} stroke={RED} strokeWidth={1.2} />
          <Txt x="452" y="61" bold size={11.5} color={RED}>输入回路总等效电阻增大</Txt>
          <Txt x="452" y="81" size={11} color={INK}>rbe 变为 rbe + (1 + β)Re</Txt>

          <rect x="440" y="106" width="222" height="52" fill={GOLD_SOFT} stroke={GOLD} strokeWidth={1.2} />
          <Txt x="452" y="125" bold size={11.5} color={GOLD_INK}>增益下降且稳定性提升</Txt>
          <Txt x="452" y="145" size={11} color={INK}>|Au| ≈ RL&apos; / Re，RL&apos; = Rc ∥ RL</Txt>

          <rect x="440" y="170" width="222" height="52" fill={GREEN_SOFT} stroke={GREEN} strokeWidth={1.2} />
          <Txt x="452" y="189" bold size={11.5} color={GREEN}>静态工作点与输出电阻不变</Txt>
          <Txt x="452" y="209" size={11} color={INK}>Ro 仍等于 Rc，直流 Q 点不变</Txt>
        </svg>
      );

    /* 31. 频率响应与截止频率波特图 (f-ch2-freq) */
    case 'bjt_freq_bode':
      return (
        <svg viewBox="0 0 680 245" className="fdiag__svg" role="img" aria-label="放大电路低频与高频电容位置及幅频波特图">
          <DiagramDefs idPrefix="fbode" />
          <rect x="0" y="0" width="680" height="245" fill={BG} />

          {/* Left: High/Low cap source map */}
          <Txt x="20" y="22" bold size={12.5}>决定下限与上限频率的电容位置</Txt>
          <rect x="20" y="40" width="248" height="84" fill={GOLD_SOFT} stroke={GOLD} strokeWidth={1.3} />
          <Txt x="32" y="60" bold size={12} color={GOLD_INK}>低频段下限频率 fL：外接大电容</Txt>
          <Txt x="32" y="80" size={11} color={INK}>耦合电容 C1、C2 与射极旁路电容 Ce</Txt>
          <Txt x="32" y="99" size={11} color={INK}>fL ≈ 1 / (2π·Req·C)，Req 为电容两端等效阻</Txt>
          <Txt x="32" y="116" size={10.5} color={INK2}>增大 C 可降低 fL、展宽低频响应</Txt>

          <rect x="20" y="138" width="248" height="86" fill={RED_SOFT} stroke={RED} strokeWidth={1.3} />
          <Txt x="32" y="158" bold size={12} color={RED}>高频段上限频率 fH：极间结电容</Txt>
          <Txt x="32" y="178" size={11} color={INK}>发射结电容 Cb&apos;e 与集电结电容 Cb&apos;c</Txt>
          <Txt x="32" y="197" size={11} color={INK}>密勒效应将 Cb&apos;c 等效倍增为 (1 + |Au|)Cb&apos;c</Txt>
          <Txt x="32" y="214" size={10.5} color={INK2}>特征频率 fT = β0·fβ，表征管子高频极限</Txt>

          <line x1="286" y1="18" x2="286" y2="228" stroke={LINE} strokeDasharray="4 4" />

          {/* Right: Bode magnitude curve */}
          <Txt x="306" y="22" bold size={12.5}>单级与多级级联幅频波特图</Txt>
          <line x1="322" y1="196" x2="656" y2="196" stroke={INK} strokeWidth={1.6} markerEnd="url(#fbode-arr-ink)" />
          <line x1="336" y1="208" x2="336" y2="40" stroke={INK} strokeWidth={1.6} markerEnd="url(#fbode-arr-ink)" />
          <Txt x="658" y="200" size={11} bold>lg f</Txt>
          <Txt x="344" y="48" size={11} bold>20lg|Au| (dB)</Txt>

          {/* Midband passband shading */}
          <rect x="404" y="72" width="152" height="124" fill={GREEN_SOFT} opacity={0.55} />
          {/* Bode piecewise line */}
          <polyline points="348,174 404,72 556,72 628,174" fill="none" stroke={INK} strokeWidth={2.5} />
          {/* -3 dB line */}
          <line x1="336" y1="88" x2="626" y2="88" stroke={GOLD} strokeWidth={1.3} strokeDasharray="4 3" />
          <Txt x="342" y="84" size={10} color={GOLD_INK} bold>−3 dB</Txt>
          <Txt x="480" y="65" size={11} color={GREEN} bold anchor="middle">中频区通频带 fbw = fH − fL</Txt>

          {/* fL and fH vertical drop lines */}
          <line x1="404" y1="72" x2="404" y2="196" stroke={GOLD} strokeDasharray="3 2" />
          <Sym x={404} y={214} main="f" sub="L" color={GOLD_INK} anchor="middle" size={12.5} />
          <line x1="556" y1="72" x2="556" y2="196" stroke={RED} strokeDasharray="3 2" />
          <Sym x={556} y={214} main="f" sub="H" color={RED} anchor="middle" size={12.5} />

          {/* Slopes */}
          <Txt x="352" y="132" size={10.5} color={GOLD_INK} bold>+20 dB/dec</Txt>
          <Txt x="594" y="132" size={10.5} color={RED} bold>−20 dB/dec</Txt>
          <Txt x="480" y="176" size={10.5} color={INK2} anchor="middle">多级级联：fL总 &gt; max(fLk)，fH总 &lt; min(fHk)</Txt>
        </svg>
      );

    /* 32. 镜像电流源与微电流源电路图 (f-ch4-cs) */
    case 'ch4_current_mirror':
      return (
        <svg viewBox="0 0 680 245" className="fdiag__svg" role="img" aria-label="镜像电流源与微电流源电路物理量图">
          <DiagramDefs idPrefix="cmir" />
          <rect x="0" y="0" width="680" height="245" fill={BG} />

          {/* Left: Mirror current source */}
          <Txt x="20" y="22" bold size={12.5}>基本镜像电流源</Txt>
          <line x1="72" y1="38" x2="278" y2="38" stroke={INK} strokeWidth={1.7} />
          <Term x={174} y={38} stroke={GOLD} />
          <Sym x={184} y={34} main="+V" sub="CC" color={GOLD_INK} size={12.5} />
          <line x1="60" y1="212" x2="294" y2="212" stroke={INK} strokeWidth={1.7} />
          <Gnd x={176} y={212} />

          {/* Reference branch R and IR */}
          <line x1="112" y1="38" x2="112" y2="58" stroke={INK} strokeWidth={1.7} />
          <Dot x={112} y={38} />
          <Res cx={112} cy={76} horiz={false} w={34} h={12} />
          <Sym x={98} y={80} main="R" anchor="end" size={12.5} />
          <line x1="112" y1="93" x2="112" y2="132" stroke={INK} strokeWidth={1.7} />
          <line x1="126" y1="64" x2="126" y2="96" stroke={RED} strokeWidth={1.8} markerEnd="url(#cmir-arr-red)" />
          <Sym x={133} y={84} main="I" sub="R" color={RED} size={12.5} />

          {/* T1 mirrored & diode-connected */}
          <Bjt cx={124} cy={154} mirror />
          <Txt x="108" y="182" size={11} color={INK2} bold>T1</Txt>
          <line x1="112" y1="176" x2="112" y2="212" stroke={INK} strokeWidth={1.7} />
          <Dot x={112} y={212} />
          {/* Collector-base tie for T1 */}
          <Dot x={112} y={120} />
          <line x1="112" y1="120" x2="176" y2="120" stroke={INK} strokeWidth={1.7} />
          <line x1="176" y1="120" x2="176" y2="154" stroke={INK} strokeWidth={1.7} />
          <line x1="144" y1="154" x2="220" y2="154" stroke={INK} strokeWidth={1.7} />
          <Dot x={176} y={154} />

          {/* T2 output branch IC2 */}
          <Bjt cx={240} cy={154} />
          <Txt x="258" y="182" size={11} color={INK2} bold>T2</Txt>
          <line x1="252" y1="176" x2="252" y2="212" stroke={INK} strokeWidth={1.7} />
          <Dot x={252} y={212} />
          <line x1="252" y1="132" x2="252" y2="70" stroke={INK} strokeWidth={1.7} />
          <Term x={252} y={66} stroke={GREEN} />
          <line x1="266" y1="84" x2="266" y2="116" stroke={GREEN} strokeWidth={1.8} markerEnd="url(#cmir-arr-green)" />
          <Sym x={274} y={104} main="I" sub="C2" color={GREEN} size={12.5} />
          <Txt x="178" y="236" size={10.5} color={INK2} anchor="middle">IC2 = β/(β+2)·IR ≈ IR，交流内阻极大</Txt>

          {/* Divider */}
          <line x1="336" y1="18" x2="336" y2="232" stroke={LINE} strokeDasharray="4 4" />

          {/* Right: Widlar micro-current source with Re2 */}
          <Txt x="356" y="22" bold size={12.5}>微电流源（射极接入小电阻 Re2）</Txt>
          <line x1="404" y1="38" x2="612" y2="38" stroke={INK} strokeWidth={1.7} />
          <Term x={508} y={38} stroke={GOLD} />
          <Sym x={518} y={34} main="+V" sub="CC" color={GOLD_INK} size={12.5} />
          <line x1="392" y1="212" x2="634" y2="212" stroke={INK} strokeWidth={1.7} />
          <Gnd x={508} y={212} />

          <line x1="444" y1="38" x2="444" y2="56" stroke={INK} strokeWidth={1.7} />
          <Res cx={444} cy={72} horiz={false} w={30} h={12} />
          <Sym x={432} y={76} main="R" anchor="end" size={12} />
          <line x1="444" y1="87" x2="444" y2="118" stroke={INK} strokeWidth={1.7} />
          <Bjt cx={456} cy={140} mirror />
          <line x1="444" y1="162" x2="444" y2="212" stroke={INK} strokeWidth={1.7} />
          <Dot x={444} y={108} />
          <line x1="444" y1="108" x2="508" y2="108" stroke={INK} strokeWidth={1.7} />
          <line x1="508" y1="108" x2="508" y2="140" stroke={INK} strokeWidth={1.7} />
          <line x1="476" y1="140" x2="554" y2="140" stroke={INK} strokeWidth={1.7} />
          <Dot x={508} y={140} />

          <Bjt cx={574} cy={140} />
          <line x1="586" y1="118" x2="586" y2="68" stroke={INK} strokeWidth={1.7} />
          <Term x={586} y={64} stroke={GREEN} />
          <line x1="600" y1="78" x2="600" y2="108" stroke={GREEN} strokeWidth={1.8} markerEnd="url(#cmir-arr-green)" />
          <Sym x={608} y={96} main="I" sub="C2" color={GREEN} size={12} />

          {/* Highlighted Re2 */}
          <line x1="586" y1="162" x2="586" y2="170" stroke={RED} strokeWidth={1.9} />
          <Res cx={586} cy={186} horiz={false} w={30} h={12} stroke={RED} />
          <Sym x={600} y={190} main="R" sub="e2" color={RED} size={12.5} />
          <line x1="586" y1="201" x2="586" y2="212" stroke={RED} strokeWidth={1.9} />
          <Txt x="514" y="236" size={10.5} color={RED} bold anchor="middle">IC2·Re2 = UBE1 − UBE2 = UT·ln(IR / IC2)</Txt>
        </svg>
      );

    /* 33. 二阶压控电压源有源低通滤波器 (f-ch6-filter) */
    case 'opamp_vcvs_filter':
      return (
        <svg viewBox="0 0 680 245" className="fdiag__svg" role="img" aria-label="二阶压控电压源有源低通滤波器结构与物理量图">
          <DiagramDefs idPrefix="vcvs" />
          <rect x="0" y="0" width="680" height="245" fill={BG} />

          <Txt x="20" y="22" bold size={12.5}>二阶压控电压源低通有源滤波器</Txt>
          {/* Input ui -> R -> node M -> R -> node P -> opamp + */}
          <Term x={38} y={114} stroke={GOLD} />
          <Sym x={30} y={118} main="u" sub="i" color={GOLD_INK} anchor="end" size={13} />
          <line x1="41" y1="114" x2="72" y2="114" stroke={INK} strokeWidth={1.7} />
          <Res cx={90} cy={114} w={36} h={12} />
          <Sym x={90} y={100} main="R" anchor="middle" size={12} />
          <line x1="108" y1="114" x2="178" y2="114" stroke={INK} strokeWidth={1.7} />
          <Dot x={144} y={114} />

          {/* Second R */}
          <Res cx={196} cy={114} w={36} h={12} />
          <Sym x={196} y={100} main="R" anchor="middle" size={12} />
          <line x1="214" y1="114" x2="298" y2="114" stroke={INK} strokeWidth={1.7} />
          <Dot x={256} y={114} />

          {/* Capacitor C from node P to ground */}
          <line x1="256" y1="114" x2="256" y2="152" stroke={INK} strokeWidth={1.7} />
          <Cap cx={256} cy={160} horiz={false} />
          <Sym x={270} y={164} main="C" size={12} />
          <line x1="256" y1="168" x2="256" y2="206" stroke={INK} strokeWidth={1.7} />
          <Gnd x={256} y={206} />

          {/* Feedback capacitor C from output back to node M */}
          <line x1="144" y1="114" x2="144" y2="54" stroke={GOLD} strokeWidth={1.7} />
          <line x1="144" y1="54" x2="254" y2="54" stroke={GOLD} strokeWidth={1.7} />
          <Cap cx={260} cy={54} stroke={GOLD} />
          <Sym x={260} y={40} main="C" color={GOLD_INK} anchor="middle" size={12} />
          <line x1="266" y1="54" x2="404" y2="54" stroke={GOLD} strokeWidth={1.7} />
          <line x1="404" y1="54" x2="404" y2="127" stroke={GOLD} strokeWidth={1.7} />
          <Dot x={404} y={127} />

          {/* OpAmp: + on top (114), - on bottom (140) */}
          <OpAmp x={298} cy={127} minusTop={false} label="A" />
          <line x1="354" y1="127" x2="444" y2="127" stroke={INK} strokeWidth={1.7} />
          <Term x={447} y={127} stroke={GREEN} />
          <Sym x={455} y={131} main="u" sub="o" color={GREEN} size={13} />

          {/* Negative feedback divider Rf, R1 */}
          <line x1="298" y1="140" x2="282" y2="140" stroke={INK} strokeWidth={1.7} />
          <line x1="282" y1="140" x2="282" y2="188" stroke={INK} strokeWidth={1.7} />
          <Dot x={312} y={188} />
          <line x1="282" y1="188" x2="334" y2="188" stroke={INK} strokeWidth={1.7} />
          <Res cx={354} cy={188} w={36} h={12} stroke={RED} />
          <Sym x={354} y={175} main="R" sub="f" color={RED} anchor="middle" size={12} />
          <line x1="372" y1="188" x2="404" y2="188" stroke={INK} strokeWidth={1.7} />
          <line x1="404" y1="188" x2="404" y2="127" stroke={INK} strokeWidth={1.7} />

          <line x1="312" y1="188" x2="312" y2="196" stroke={INK} strokeWidth={1.7} />
          <Res cx={312} cy={210} horiz={false} w={24} h={11} stroke={RED} />
          <Sym x={296} y={214} main="R" sub="1" color={RED} anchor="end" size={12} />
          <Gnd x={312} y={222} />

          {/* Right: Summary box */}
          <line x1="484" y1="18" x2="484" y2="232" stroke={LINE} strokeDasharray="4 4" />
          <Txt x="500" y="24" bold size={12.5}>关键参数与稳定条件</Txt>
          <rect x="500" y="42" width="164" height="54" fill={GOLD_SOFT} stroke={GOLD} strokeWidth={1.2} />
          <Txt x="510" y="62" bold size={11.5} color={GOLD_INK}>特征频率 f0</Txt>
          <Txt x="510" y="82" size={11} color={INK}>f0 = 1 / (2πRC)</Txt>

          <rect x="500" y="108" width="164" height="54" fill={GREEN_SOFT} stroke={GREEN} strokeWidth={1.2} />
          <Txt x="510" y="128" bold size={11.5} color={GREEN}>通带增益与品质因数</Txt>
          <Txt x="510" y="148" size={11} color={INK}>Auf = 1+Rf/R1，Q = 1/(3−Auf)</Txt>

          <rect x="500" y="174" width="164" height="54" fill={RED_SOFT} stroke={RED} strokeWidth={1.2} />
          <Txt x="510" y="194" bold size={11.5} color={RED}>自激稳定要求</Txt>
          <Txt x="510" y="214" size={11} color={INK}>Auf &lt; 3，即 Rf &lt; 2R1</Txt>
        </svg>
      );

    /* 34. LC 三点式正弦波振荡器结构图 (f-ch7-lc) */
    case 'lc_oscillator':
      return (
        <svg viewBox="0 0 680 245" className="fdiag__svg" role="img" aria-label="电感三点式与电容三点式 LC 振荡电路及相位判据图">
          <DiagramDefs idPrefix="lcosc" />
          <rect x="0" y="0" width="680" height="245" fill={BG} />

          {/* Left: General 3-point reactance triangle */}
          <Txt x="20" y="22" bold size={12.5}>三点式振荡相位判据：射同基反</Txt>
          <Bjt cx={102} cy={126} />
          <Txt x="84" y="114" size={11} color={GOLD_INK} bold>b</Txt>
          <Txt x="122" y="100" size={11} color={GREEN} bold>c</Txt>
          <Txt x="122" y="156" size={11} color={RED} bold>e</Txt>

          {/* Wires from c, b, e to X1, X2, X3 */}
          <line x1="114" y1="104" x2="114" y2="62" stroke={INK} strokeWidth={1.7} />
          <line x1="114" y1="62" x2="210" y2="62" stroke={INK} strokeWidth={1.7} />
          <Dot x={210} y={62} />

          <line x1="82" y1="126" x2="54" y2="126" stroke={INK} strokeWidth={1.7} />
          <line x1="54" y1="126" x2="54" y2="196" stroke={INK} strokeWidth={1.7} />
          <line x1="54" y1="196" x2="210" y2="196" stroke={INK} strokeWidth={1.7} />
          <Dot x={210} y={196} />

          <line x1="114" y1="148" x2="114" y2="162" stroke={INK} strokeWidth={1.7} />
          <line x1="114" y1="162" x2="166" y2="162" stroke={INK} strokeWidth={1.7} />
          <line x1="166" y1="162" x2="166" y2="128" stroke={INK} strokeWidth={1.7} />
          <line x1="166" y1="128" x2="210" y2="128" stroke={INK} strokeWidth={1.7} />
          <Dot x={210} y={128} />

          {/* Xce (between c and e), Xbe (between e and b), Xbc (between c and b) */}
          <line x1="210" y1="62" x2="210" y2="196" stroke={INK} strokeWidth={1.7} />
          <Res cx={210} cy={95} horiz={false} w={34} h={14} stroke={GREEN} />
          <Sym x={194} y={99} main="X" sub="ce" color={GREEN} anchor="end" size={12} />
          <Res cx={210} cy={162} horiz={false} w={34} h={14} stroke={GREEN} />
          <Sym x={194} y={166} main="X" sub="be" color={GREEN} anchor="end" size={12} />

          <line x1="210" y1="62" x2="262" y2="62" stroke={INK} strokeWidth={1.7} />
          <line x1="262" y1="62" x2="262" y2="196" stroke={INK} strokeWidth={1.7} />
          <line x1="262" y1="196" x2="210" y2="196" stroke={INK} strokeWidth={1.7} />
          <Res cx={262} cy={128} horiz={false} w={40} h={14} stroke={RED} />
          <Sym x={274} y={132} main="X" sub="bc" color={RED} size={12} />
          <Txt x="166" y="226" size={10.5} color={INK2} anchor="middle">Xbe 与 Xce 同性质（同电感或同电容），Xbc 异性质</Txt>

          {/* Divider */}
          <line x1="316" y1="18" x2="316" y2="232" stroke={LINE} strokeDasharray="4 4" />

          {/* Right: Colpitts & Hartley comparison cards */}
          <Txt x="336" y="22" bold size={12.5}>电容三点式与电感三点式元件对照</Txt>

          <rect x="336" y="38" width="324" height="86" fill={GOLD_SOFT} stroke={GOLD} strokeWidth={1.3} />
          <Txt x="350" y="58" bold size={12} color={GOLD_INK}>电容三点式（考毕兹）</Txt>
          <Txt x="350" y="78" size={11} color={INK}>Xbe = C1、Xce = C2（两串联电容接发射极）</Txt>
          <Txt x="350" y="96" size={11} color={INK}>Xbc = L（单电感接基极与集电极之间）</Txt>
          <Txt x="350" y="114" size={11} color={RED} bold>等效电容 C = C1·C2 / (C1 + C2)，波形好、频率高</Txt>

          <rect x="336" y="138" width="324" height="86" fill={GREEN_SOFT} stroke={GREEN} strokeWidth={1.3} />
          <Txt x="350" y="158" bold size={12} color={GREEN}>电感三点式（哈特莱）</Txt>
          <Txt x="350" y="178" size={11} color={INK}>Xbe = L1、Xce = L2（抽头电感接发射极）</Txt>
          <Txt x="350" y="196" size={11} color={INK}>Xbc = C（单电容接基极与集电极之间）</Txt>
          <Txt x="350" y="214" size={11} color={GREEN} bold>等效电感 L = L1 + L2 + 2M，易起振且易调频</Txt>
        </svg>
      );

    /* 35. OCL 与 OTL 互补对称功率放大电路图 (f-ch8-ocl / f-ch8-otl / f-ch8-select) */
    case 'power_ocl_otl':
      return (
        <svg viewBox="0 0 680 250" className="fdiag__svg" role="img" aria-label="双电源 OCL 与单电源 OTL 互补对称功率放大电路物理量图">
          <DiagramDefs idPrefix="pwr" />
          <rect x="0" y="0" width="680" height="250" fill={BG} />

          {/* Left: Dual-supply OCL */}
          <Txt x="20" y="22" bold size={12.5}>双电源互补对称功放（OCL）</Txt>
          <Term x={164} y={36} stroke={GOLD} />
          <Sym x={174} y={40} main="+V" sub="CC" color={GOLD_INK} size={12.5} />
          <line x1="164" y1="39" x2="164" y2="58" stroke={INK} strokeWidth={1.7} />

          {/* T1 NPN top */}
          <Bjt cx={152} cy={80} />
          <Txt x="178" y="84" size={11} color={INK2} bold>T1 (NPN)</Txt>
          {/* T2 PNP bottom */}
          <Bjt cx={152} cy={156} pnp />
          <Txt x="178" y="160" size={11} color={INK2} bold>T2 (PNP)</Txt>

          {/* Tie emitters & tie bases */}
          <line x1="164" y1="102" x2="164" y2="134" stroke={INK} strokeWidth={1.7} />
          <Dot x={164} y={118} />
          <line x1="132" y1="80" x2="96" y2="80" stroke={INK} strokeWidth={1.7} />
          <line x1="132" y1="156" x2="96" y2="156" stroke={INK} strokeWidth={1.7} />
          <line x1="96" y1="80" x2="96" y2="156" stroke={INK} strokeWidth={1.7} />
          <Dot x={96} y={118} />
          <line x1="96" y1="118" x2="54" y2="118" stroke={INK} strokeWidth={1.7} />
          <Term x={51} y={118} stroke={GOLD} />
          <Sym x={42} y={122} main="u" sub="i" color={GOLD_INK} anchor="end" size={13} />

          {/* Bottom -VCC */}
          <line x1="164" y1="178" x2="164" y2="206" stroke={INK} strokeWidth={1.7} />
          <Term x={164} y={209} stroke={RED} />
          <Sym x={174} y={213} main="−V" sub="CC" color={RED} size={12.5} />

          {/* Output RL to ground */}
          <line x1="164" y1="118" x2="262" y2="118" stroke={INK} strokeWidth={1.7} />
          <Term x={265} y={118} stroke={GREEN} />
          <Sym x={274} y={122} main="u" sub="o" color={GREEN} size={13} />
          <Dot x={236} y={118} />
          <line x1="236" y1="118" x2="236" y2="144" stroke={INK} strokeWidth={1.7} />
          <Res cx={236} cy={162} horiz={false} w={34} h={12} />
          <Sym x={250} y={166} main="R" sub="L" size={12} />
          <line x1="236" y1="179" x2="236" y2="206" stroke={INK} strokeWidth={1.7} />
          <Gnd x={236} y={206} />

          {/* Current arrows iC1, iC2 */}
          <line x1="150" y1="44" x2="150" y2="62" stroke={RED} strokeWidth={1.6} markerEnd="url(#pwr-arr-red)" />
          <Sym x={144} y={55} main="i" sub="C1" color={RED} anchor="end" size={11.5} />
          <Txt x="160" y="240" size={10.5} color={INK2} anchor="middle">最大幅值 Uom = VCC − UCES，单管反压 &gt; 2VCC</Txt>

          {/* Divider */}
          <line x1="330" y1="18" x2="330" y2="234" stroke={LINE} strokeDasharray="4 4" />

          {/* Right: Single-supply OTL */}
          <Txt x="350" y="22" bold size={12.5}>单电源互补对称功放（OTL）</Txt>
          <Term x={464} y={36} stroke={GOLD} />
          <Sym x={474} y={40} main="+V" sub="CC" color={GOLD_INK} size={12.5} />
          <line x1="464" y1="39" x2="464" y2="58" stroke={INK} strokeWidth={1.7} />
          <Bjt cx={452} cy={80} />
          <Bjt cx={452} cy={156} pnp />
          <line x1="464" y1="102" x2="464" y2="134" stroke={INK} strokeWidth={1.7} />
          <Dot x={464} y={118} />
          <line x1="432" y1="80" x2="402" y2="80" stroke={INK} strokeWidth={1.7} />
          <line x1="432" y1="156" x2="402" y2="156" stroke={INK} strokeWidth={1.7} />
          <line x1="402" y1="80" x2="402" y2="156" stroke={INK} strokeWidth={1.7} />
          <Dot x={402} y={118} />
          <line x1="402" y1="118" x2="368" y2="118" stroke={INK} strokeWidth={1.7} />
          <Term x={365} y={118} stroke={GOLD} />
          <Sym x={358} y={122} main="u" sub="i" color={GOLD_INK} anchor="end" size={12.5} />

          {/* T2 collector grounded! */}
          <line x1="464" y1="178" x2="464" y2="206" stroke={INK} strokeWidth={1.7} />
          <Gnd x={464} y={206} />

          {/* Large output capacitor C highlighted */}
          <line x1="464" y1="118" x2="524" y2="118" stroke={RED} strokeWidth={1.9} />
          <Cap cx={530} cy={118} stroke={RED} />
          <Sym x={530} y={102} main="C" color={RED} anchor="middle" size={12.5} />
          <Txt x="530" y="140" size={10} color={RED} bold anchor="middle">静态 VCC/2</Txt>
          <line x1="536" y1="118" x2="626" y2="118" stroke={INK} strokeWidth={1.7} />
          <Dot x={596} y={118} />
          <line x1="596" y1="118" x2="596" y2="144" stroke={INK} strokeWidth={1.7} />
          <Res cx={596} cy={162} horiz={false} w={34} h={12} />
          <Sym x={610} y={166} main="R" sub="L" size={12} />
          <line x1="596" y1="179" x2="596" y2="206" stroke={INK} strokeWidth={1.7} />
          <Gnd x={596} y={206} />
          <Term x={629} y={118} stroke={GREEN} />
          <Sym x={638} y={122} main="u" sub="o" color={GREEN} size={13} />

          <Txt x="506" y="240" size={10.5} color={RED} bold anchor="middle">将 OCL 公式中 VCC 替换为 VCC/2，Pom = VCC² / (8RL)</Txt>
        </svg>
      );

    /* 36. 桥式整流滤波与串联型可调稳压电源全景图 (f-ch9-rect / f-ch9-reg / f-ch9-sr) */
    case 'psu_rect_reg':
      return (
        <svg viewBox="0 0 680 250" className="fdiag__svg" role="img" aria-label="桥式整流电容滤波与串联型可调直流稳压电源电路图">
          <DiagramDefs idPrefix="psu" />
          <rect x="0" y="0" width="680" height="250" fill={BG} />

          {/* Left: Bridge rectifier + filter C */}
          <Txt x="18" y="22" bold size={12.5}>单相桥式整流与电容滤波</Txt>
          {/* Transformer secondary u2 */}
          <circle cx="42" cy="116" r="14" fill={BG} stroke={GOLD} strokeWidth={1.7} />
          <Sym x={42} y={120} main="u" sub="2" color={GOLD_INK} anchor="middle" size={12} />
          <line x1="42" y1="102" x2="42" y2="74" stroke={INK} strokeWidth={1.6} />
          <line x1="42" y1="130" x2="42" y2="158" stroke={INK} strokeWidth={1.6} />
          <line x1="42" y1="74" x2="108" y2="74" stroke={INK} strokeWidth={1.6} />
          <line x1="42" y1="158" x2="108" y2="158" stroke={INK} strokeWidth={1.6} />

          {/* Bridge diamond block */}
          <polygon points="108,74 146,116 108,158 70,116" fill={GOLD_SOFT} stroke={INK} strokeWidth={1.7} />
          <Txt x="108" y="113" size={11} bold anchor="middle">整流桥</Txt>
          <Txt x="108" y="128" size={10} color={INK2} anchor="middle">D1–D4</Txt>

          {/* DC output +UI to filter cap C */}
          <line x1="146" y1="116" x2="176" y2="116" stroke={INK} strokeWidth={1.7} />
          <line x1="176" y1="116" x2="176" y2="66" stroke={INK} strokeWidth={1.7} />
          <line x1="176" y1="66" x2="262" y2="66" stroke={INK} strokeWidth={1.7} />
          <line x1="70" y1="116" x2="70" y2="206" stroke={INK} strokeWidth={1.7} />
          <line x1="70" y1="206" x2="262" y2="206" stroke={INK} strokeWidth={1.7} />
          <Gnd x={218} y={206} />

          {/* Filter Cap C */}
          <Dot x={218} y={66} />
          <line x1="218" y1="66" x2="218" y2="128" stroke={INK} strokeWidth={1.7} />
          <Cap cx={218} cy={136} horiz={false} stroke={RED} />
          <Sym x={232} y={140} main="C" color={RED} size={12.5} />
          <line x1="218" y1="144" x2="218" y2="206" stroke={INK} strokeWidth={1.7} />
          <Dot x={218} y={206} />

          <Term x={264} y={66} stroke={GOLD} />
          <Sym x={258} y={56} main="U" sub="I" color={GOLD_INK} anchor="middle" size={12.5} />
          <Txt x="148" y="236" size={10.5} color={INK2} anchor="middle">满载 UI ≈ 1.2U2，空载 √2·U2，ID = 0.5Io</Txt>

          {/* Divider */}
          <line x1="292" y1="18" x2="292" y2="236" stroke={LINE} strokeDasharray="4 4" />

          {/* Right: Series adjustable linear regulator */}
          <Txt x="310" y="22" bold size={12.5}>串联型可调直流稳压电路</Txt>

          {/* UI rail -> Pass transistor T1 (horizontal collector left, emitter right) */}
          <Term x={324} y={64} stroke={GOLD} />
          <Sym x={324} y={52} main="U" sub="I" color={GOLD_INK} anchor="middle" size={12} />
          <line x1="327" y1="64" x2="412" y2="64" stroke={INK} strokeWidth={1.7} />
          {/* Pass transistor block T1 */}
          <rect x="412" y="50" width="54" height="28" fill={GOLD_SOFT} stroke={INK} strokeWidth={1.7} />
          <Txt x="439" y="68" size={11.5} bold anchor="middle">调整管 T1</Txt>
          <line x1="466" y1="64" x2="646" y2="64" stroke={INK} strokeWidth={1.7} />
          <Term x={649} y={64} stroke={GREEN} />
          <Sym x={656} y={68} main="U" sub="O" color={GREEN} size={13} />

          {/* Ground bus */}
          <line x1="324" y1="210" x2="648" y2="210" stroke={INK} strokeWidth={1.7} />
          <Gnd x={484} y={210} />

          {/* Reference Zener DZ */}
          <Dot x={354} y={64} />
          <line x1="354" y1="64" x2="354" y2="86" stroke={INK} strokeWidth={1.6} />
          <Res cx={354} cy={100} horiz={false} w={26} h={11} />
          <line x1="354" y1="113" x2="354" y2="152" stroke={INK} strokeWidth={1.6} />
          <Diode cx={354} cy={166} dir="up" zener stroke={RED} />
          <Sym x={338} y={170} main="D" sub="Z" color={RED} anchor="end" size={11.5} />
          <Sym x={368} y={142} main="U" sub="ref" color={RED} size={11} />
          <line x1="354" y1="180" x2="354" y2="210" stroke={INK} strokeWidth={1.6} />
          <Dot x={354} y={136} />
          <line x1="354" y1="136" x2="416" y2="136" stroke={RED} strokeWidth={1.6} />

          {/* Error OpAmp A driving T1 base */}
          <OpAmp x={416} cy={149} w={48} h={46} minusTop={false} label="A" />
          <line x1="464" y1="149" x2="482" y2="149" stroke={INK} strokeWidth={1.6} />
          <line x1="482" y1="149" x2="482" y2="96" stroke={INK} strokeWidth={1.6} />
          <line x1="482" y1="96" x2="439" y2="96" stroke={INK} strokeWidth={1.6} />
          <line x1="439" y1="96" x2="439" y2="78" stroke={INK} strokeWidth={1.6} />

          {/* Sampling divider R1, R2 (potentiometer), R3 */}
          <Dot x={546} y={64} />
          <line x1="546" y1="64" x2="546" y2="80" stroke={INK} strokeWidth={1.6} />
          <Res cx={546} cy={94} horiz={false} w={26} h={11} />
          <Sym x={558} y={98} main="R" sub="1" size={11.5} />
          <line x1="546" y1="107" x2="546" y2="124" stroke={INK} strokeWidth={1.6} />
          <Res cx={546} cy={140} horiz={false} w={30} h={11} stroke={GOLD} />
          <Sym x={558} y={144} main="R" sub="2" color={GOLD_INK} size={11.5} />
          <line x1="546" y1="155" x2="546" y2="168" stroke={INK} strokeWidth={1.6} />
          <Res cx={546} cy={182} horiz={false} w={26} h={11} />
          <Sym x={558} y={186} main="R" sub="3" size={11.5} />
          <line x1="546" y1="195" x2="546" y2="210" stroke={INK} strokeWidth={1.6} />
          <Dot x={546} y={210} />

          {/* Wiper back to OpAmp inverting input */}
          <line x1="538" y1="140" x2="510" y2="140" stroke={GOLD} strokeWidth={1.6} markerStart="url(#psu-arr-gold)" />
          <line x1="510" y1="140" x2="510" y2="196" stroke={GOLD} strokeWidth={1.6} />
          <line x1="510" y1="196" x2="398" y2="196" stroke={GOLD} strokeWidth={1.6} />
          <line x1="398" y1="196" x2="398" y2="162" stroke={GOLD} strokeWidth={1.6} />
          <line x1="398" y1="162" x2="416" y2="162" stroke={GOLD} strokeWidth={1.6} />

          {/* Load RL */}
          <Dot x={614} y={64} />
          <line x1="614" y1="64" x2="614" y2="118" stroke={INK} strokeWidth={1.6} />
          <Res cx={614} cy={138} horiz={false} w={36} h={12} />
          <Sym x={628} y={142} main="R" sub="L" size={12} />
          <line x1="614" y1="156" x2="614" y2="210" stroke={INK} strokeWidth={1.6} />
          <Dot x={614} y={210} />

          <Txt x="490" y="236" size={10.5} color={GREEN} bold anchor="middle">滑片上移至顶得 Uomin，下移至底得 Uomax</Txt>
        </svg>
      );

    default:
      return null;
  }
}
