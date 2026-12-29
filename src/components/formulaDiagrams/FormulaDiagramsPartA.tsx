import {
  BG,
  Bjt,
  Cap,
  ControlledCurrentSource,
  DiagramDefs,
  Diode,
  DMosN,
  Dot,
  EMosN,
  Gnd,
  GOLD,
  GOLD_INK,
  GOLD_SOFT,
  GREEN,
  GREEN_SOFT,
  INK,
  INK2,
  JfetN,
  LINE,
  MUTED,
  RED,
  RED_SOFT,
  Res,
  Sym,
  Term,
  Txt,
} from './DiagramPrimitives';

export function renderPlatePartA(plateId: string) {
  switch (plateId) {
    /* 1. PN 结 u-i 特性与单向导通 */
    case 'pn_ui':
      return (
        <svg viewBox="0 0 680 250" className="fdiag__svg" role="img" aria-label="PN 结端口电压电流参考方向与指数伏安曲线">
          <DiagramDefs idPrefix="pnui" />
          <rect x="0" y="0" width="680" height="250" fill={BG} />

          {/* Left: PN Junction block & reference direction */}
          <Txt x="22" y="24" bold size={12.5}>PN 结端口参考方向</Txt>
          <rect x="78" y="88" width="66" height="58" fill={GOLD_SOFT} stroke={INK} strokeWidth={1.8} />
          <rect x="144" y="88" width="66" height="58" fill={GREEN_SOFT} stroke={INK} strokeWidth={1.8} />
          <rect x="132" y="88" width="24" height="58" fill={RED_SOFT} stroke={RED} strokeWidth={1.2} strokeDasharray="3 2" />
          <Txt x="105" y="122" bold size={16} anchor="middle">P</Txt>
          <Txt x="183" y="122" bold size={16} anchor="middle">N</Txt>
          <Txt x="144" y="76" size={10.5} color={RED} anchor="middle" bold>空间电荷区</Txt>

          <line x1="34" y1="117" x2="78" y2="117" stroke={INK} strokeWidth={1.8} />
          <line x1="210" y1="117" x2="254" y2="117" stroke={INK} strokeWidth={1.8} />
          <Term x={34} y={117} />
          <Term x={254} y={117} />

          {/* Current arrow iD */}
          <line x1="44" y1="103" x2="70" y2="103" stroke={RED} strokeWidth={1.8} markerEnd="url(#pnui-arr-red)" />
          <Sym x={56} y={96} main="i" sub="D" color={RED} anchor="middle" />
          {/* Terminal potentials */}
          <Sym x={34} y={142} main="u" sub="P" color={GOLD_INK} anchor="middle" />
          <Sym x={254} y={142} main="u" sub="N" color={GOLD_INK} anchor="middle" />
          {/* Voltage reference arrow uD */}
          <line x1="68" y1="176" x2="220" y2="176" stroke={GOLD} strokeWidth={1.7} />
          <Txt x="76" y="170" color={GOLD_INK} bold size={14}>+</Txt>
          <Txt x="212" y="170" color={GOLD_INK} bold size={14}>−</Txt>
          <Sym x={144} y={196} main="u" sub="D" tail=" = uP − uN" color={GOLD_INK} anchor="middle" />
          <Txt x="144" y="222" size={11} color={INK2} anchor="middle">正偏导通 uD &gt; Uon · 反偏截止 iD ≈ −IS</Txt>

          {/* Divider */}
          <line x1="296" y1="20" x2="296" y2="230" stroke={LINE} strokeDasharray="4 4" />

          {/* Right: Shockley exponential u-i curve */}
          <Txt x="318" y="24" bold size={12.5}>肖克莱 u-i 指数特性曲线</Txt>
          {/* Axes */}
          <line x1="330" y1="158" x2="652" y2="158" stroke={INK} strokeWidth={1.6} markerEnd="url(#pnui-arr-ink)" />
          <line x1="485" y1="226" x2="485" y2="38" stroke={INK} strokeWidth={1.6} markerEnd="url(#pnui-arr-ink)" />
          <Sym x={656} y={162} main="u" sub="D" />
          <Sym x={494} y={46} main="i" sub="D" />

          {/* Shaded reverse breakdown & forward region */}
          <rect x="330" y="158" width="38" height="62" fill={RED_SOFT} />
          <rect x="530" y="48" width="110" height="110" fill={GOLD_SOFT} opacity={0.45} />

          {/* Curve: reverse breakdown -> flat -IS -> exponential rise */}
          <path
            d="M 358 224 L 366 168 L 485 166 C 516 165 536 154 552 126 C 566 102 574 72 582 44"
            fill="none"
            stroke={INK}
            strokeWidth={2.5}
          />
          {/* Markers */}
          <line x1="534" y1="154" x2="534" y2="162" stroke={GOLD} strokeWidth={2} />
          <Sym x={534} y={178} main="U" sub="on" color={GOLD_INK} anchor="middle" />

          <line x1="366" y1="154" x2="366" y2="162" stroke={RED} strokeWidth={2} />
          <Sym x={366} y={146} main="−U" sub="(BR)" color={RED} anchor="middle" />

          <line x1="485" y1="166" x2="460" y2="166" stroke={RED} strokeDasharray="3 2" />
          <Sym x={454} y={182} main="−I" sub="S" color={RED} anchor="end" />

          <Txt x="596" y="76" size={11} color={GOLD_INK} bold>正偏指数段</Txt>
          <Txt x="596" y="92" size={10.5} color={INK2}>UT ≈ 26 mV</Txt>
          <Txt x="424" y="146" size={10.5} color={INK2} anchor="middle">反偏饱和段</Txt>
        </svg>
      );

    /* 2. PN 结结电容效应 */
    case 'pn_cap':
      return (
        <svg viewBox="0 0 680 235" className="fdiag__svg" role="img" aria-label="PN 结势垒电容与扩散电容高频等效模型">
          <DiagramDefs idPrefix="pncap" />
          <rect x="0" y="0" width="680" height="235" fill={BG} />

          {/* Left: Physical origin */}
          <Txt x="22" y="24" bold size={12.5}>物理成因：空间电荷区与扩散区</Txt>
          <rect x="48" y="66" width="84" height="84" fill={GOLD_SOFT} stroke={INK} strokeWidth={1.7} />
          <rect x="132" y="66" width="52" height="84" fill={RED_SOFT} stroke={RED} strokeWidth={1.7} strokeDasharray="4 3" />
          <rect x="184" y="66" width="84" height="84" fill={GREEN_SOFT} stroke={INK} strokeWidth={1.7} />
          <Txt x="90" y="114" bold size={16} anchor="middle">P 区</Txt>
          <Txt x="226" y="114" bold size={16} anchor="middle">N 区</Txt>
          <Txt x="158" y="104" size={11} color={RED} bold anchor="middle">耗尽层</Txt>
          <Txt x="158" y="122" size={10.5} color={RED} anchor="middle">−  +</Txt>
          <line x1="132" y1="168" x2="184" y2="168" stroke={RED} strokeWidth={1.6} markerStart="url(#pncap-arr-red)" markerEnd="url(#pncap-arr-red)" />
          <Txt x="158" y="186" size={11} color={RED} bold anchor="middle">势垒电容 Cb</Txt>
          <Txt x="158" y="203" size={10.5} color={INK2} anchor="middle">反偏主导，随反压增大而减小</Txt>
          <Txt x="226" y="176" size={11} color={GOLD_INK} bold anchor="middle">少子注入</Txt>
          <Txt x="226" y="193" size={10.5} color={GOLD_INK} anchor="middle">扩散电容 Cd</Txt>

          <line x1="308" y1="20" x2="308" y2="215" stroke={LINE} strokeDasharray="4 4" />

          {/* Right: High-frequency parallel equivalent circuit */}
          <Txt x="330" y="24" bold size={12.5}>高频等效模型：结电容并联旁路</Txt>
          <line x1="348" y1="114" x2="404" y2="114" stroke={INK} strokeWidth={1.8} />
          <line x1="560" y1="114" x2="626" y2="114" stroke={INK} strokeWidth={1.8} />
          <Term x={348} y={114} />
          <Term x={626} y={114} />
          <Dot x={404} y={114} />
          <Dot x={560} y={114} />

          {/* Top branch: Diode */}
          <polyline points="404,114 404,68 560,68 560,114" fill="none" stroke={INK} strokeWidth={1.7} />
          <Diode cx={482} cy={68} dir="right" />
          <Txt x="482" y="50" size={11} anchor="middle" color={INK2}>理想单向导通支路</Txt>

          {/* Mid branch: Cb */}
          <line x1="404" y1="114" x2="479" y2="114" stroke={RED} strokeWidth={1.7} />
          <line x1="485" y1="114" x2="560" y2="114" stroke={RED} strokeWidth={1.7} />
          <Cap cx={482} cy={114} horiz stroke={RED} />
          <Sym x={482} y={100} main="C" sub="b" color={RED} anchor="middle" />

          {/* Bottom branch: Cd */}
          <polyline points="404,114 404,160 479,160" fill="none" stroke={GOLD} strokeWidth={1.7} />
          <polyline points="485,160 560,160 560,114" fill="none" stroke={GOLD} strokeWidth={1.7} />
          <Cap cx={482} cy={160} horiz stroke={GOLD} />
          <Sym x={482} y={182} main="C" sub="d" color={GOLD_INK} anchor="middle" />

          <rect x="348" y="196" width="286" height="28" fill={GOLD_SOFT} stroke={GOLD} strokeWidth={1.2} />
          <Txt x="491" y="214" size={11.5} color={GOLD_INK} bold anchor="middle">
            总电容 Cj = Cb + Cd · 高频 f 升高使容抗 XC = 1/(2πfCj) 急剧下降
          </Txt>
        </svg>
      );

    /* 3. 实际二极管四分区伏安特性 */
    case 'diode_regions':
      return (
        <svg viewBox="0 0 680 250" className="fdiag__svg" role="img" aria-label="实际二极管伏安特性四分区与安全工作边界">
          <DiagramDefs idPrefix="dreg" />
          <rect x="0" y="0" width="680" height="250" fill={BG} />

          {/* Four vertical zone bands */}
          <rect x="44" y="34" width="96" height="190" fill={RED_SOFT} />
          <rect x="140" y="34" width="268" height="190" fill="none" />
          <rect x="408" y="34" width="108" height="190" fill={GREEN_SOFT} />
          <rect x="516" y="34" width="126" height="190" fill={RED_SOFT} />

          {/* Zone labels */}
          <Txt x="92" y="52" size={11.5} bold color={RED} anchor="middle">① 反向击穿区</Txt>
          <Txt x="274" y="52" size={11.5} bold color={INK2} anchor="middle">② 截止区 (iD ≈ 0)</Txt>
          <Txt x="462" y="52" size={11.5} bold color={GREEN} anchor="middle">③ 正向导通区</Txt>
          <Txt x="579" y="52" size={11.5} bold color={RED} anchor="middle">④ 正向烧毁区</Txt>

          {/* Axes */}
          <line x1="36" y1="164" x2="656" y2="164" stroke={INK} strokeWidth={1.7} markerEnd="url(#dreg-arr-ink)" />
          <line x1="360" y1="234" x2="360" y2="22" stroke={INK} strokeWidth={1.7} markerEnd="url(#dreg-arr-ink)" />
          <Sym x={662} y={168} main="u" sub="D" />
          <Sym x={370} y={32} main="i" sub="D" />

          {/* Safe reverse working limit -UR */}
          <line x1="250" y1="156" x2="250" y2="172" stroke={GOLD} strokeWidth={2} />
          <Sym x={250} y={190} main="−U" sub="R" color={GOLD_INK} anchor="middle" />
          <Txt x="250" y="206" size={10} color={GOLD_INK} anchor="middle">安全反压 ≈ U(BR)/2</Txt>

          {/* Breakdown -U(BR) */}
          <line x1="140" y1="34" x2="140" y2="224" stroke={RED} strokeDasharray="4 3" />
          <Sym x={140} y={152} main="−U" sub="(BR)" color={RED} anchor="middle" />

          {/* Uon */}
          <line x1="408" y1="34" x2="408" y2="224" stroke={GREEN} strokeDasharray="4 3" />
          <Sym x={408} y={182} main="U" sub="on" color={GREEN} anchor="middle" />

          {/* IF & Burnout boundary */}
          <line x1="516" y1="34" x2="516" y2="224" stroke={RED} strokeDasharray="4 3" />
          <line x1="354" y1="78" x2="532" y2="78" stroke={RED} strokeDasharray="4 3" />
          <Sym x={346} y={82} main="I" sub="F" color={RED} anchor="end" />
          <Txt x="578" y="88" size={10.5} color={RED} bold anchor="middle">ID &gt; IF 或 PD &gt; PDM</Txt>

          {/* Actual Diode V-I curve */}
          <path
            d="M 122 230 L 138 172 L 360 169 C 392 168 412 162 436 144 C 464 122 496 96 534 52"
            fill="none"
            stroke={INK}
            strokeWidth={2.6}
          />
          <Dot x={516} y={78} r={4} fill={RED} />
          <Dot x={448} y={134} r={4} fill={GREEN} />
          <Txt x="466" y="138" size={10.5} color={GREEN} bold>正常导通点 (≈0.7V)</Txt>
        </svg>
      );

    /* 4. 二极管三种直流等效模型 */
    case 'diode_dc_models':
      return (
        <svg viewBox="0 0 680 245" className="fdiag__svg" role="img" aria-label="二极管理想、恒压降与折线三种直流等效模型对比">
          <DiagramDefs idPrefix="dmod" />
          <rect x="0" y="0" width="680" height="245" fill={BG} />

          {/* Card 1: Ideal */}
          <rect x="14" y="14" width="204" height="218" fill={BG} stroke={LINE} strokeWidth={1.4} />
          <Txt x="116" y="35" bold size={12.5} anchor="middle">① 理想模型</Txt>
          {/* Circuit: closed switch */}
          <line x1="48" y1="76" x2="184" y2="76" stroke={INK} strokeWidth={2.2} />
          <Term x={48} y={76} />
          <Term x={184} y={76} />
          <line x1="90" y1="62" x2="136" y2="62" stroke={RED} strokeWidth={1.6} markerEnd="url(#dmod-arr-red)" />
          <Sym x={116} y={56} main="i" sub="D" tail=" > 0" color={RED} anchor="middle" />
          <Sym x={116} y={96} main="u" sub="D" tail=" = 0" color={GOLD_INK} anchor="middle" />
          {/* Curve */}
          <line x1="42" y1="196" x2="196" y2="196" stroke={INK} strokeWidth={1.3} markerEnd="url(#dmod-arr-ink)" />
          <line x1="116" y1="216" x2="116" y2="122" stroke={INK} strokeWidth={1.3} markerEnd="url(#dmod-arr-ink)" />
          <polyline points="48,196 116,196 116,132" fill="none" stroke={GOLD} strokeWidth={3} />
          <Sym x={194} y={212} main="u" sub="D" size={11} anchor="end" />
          <Sym x={124} y={132} main="i" sub="D" size={11} />

          {/* Card 2: Constant Voltage Drop */}
          <rect x="238" y="14" width="204" height="218" fill={BG} stroke={GOLD} strokeWidth={1.6} />
          <Txt x="340" y="35" bold size={12.5} color={GOLD_INK} anchor="middle">② 恒压降模型 (最常用)</Txt>
          {/* Circuit: battery Uon */}
          <line x1="272" y1="76" x2="334" y2="76" stroke={INK} strokeWidth={1.9} />
          <line x1="346" y1="76" x2="408" y2="76" stroke={INK} strokeWidth={1.9} />
          <line x1="334" y1="62" x2="334" y2="90" stroke={GOLD} strokeWidth={2.4} />
          <line x1="346" y1="68" x2="346" y2="84" stroke={GOLD} strokeWidth={2.4} />
          <Term x={272} y={76} />
          <Term x={408} y={76} />
          <Sym x={340} y={104} main="U" sub="on" tail=" ≈ 0.7V" color={GOLD_INK} anchor="middle" />
          {/* Curve */}
          <line x1="266" y1="196" x2="420" y2="196" stroke={INK} strokeWidth={1.3} markerEnd="url(#dmod-arr-ink)" />
          <line x1="322" y1="216" x2="322" y2="122" stroke={INK} strokeWidth={1.3} markerEnd="url(#dmod-arr-ink)" />
          <polyline points="272,196 364,196 364,132" fill="none" stroke={GOLD} strokeWidth={3} />
          <Sym x={364} y={213} main="U" sub="on" color={GOLD_INK} size={11} anchor="middle" />

          {/* Card 3: Piecewise Linear */}
          <rect x="462" y="14" width="204" height="218" fill={BG} stroke={LINE} strokeWidth={1.4} />
          <Txt x="564" y="35" bold size={12.5} anchor="middle">③ 折线模型</Txt>
          {/* Circuit: Uon + rD */}
          <line x1="484" y1="76" x2="526" y2="76" stroke={INK} strokeWidth={1.8} />
          <line x1="526" y1="63" x2="526" y2="89" stroke={GOLD} strokeWidth={2.3} />
          <line x1="536" y1="69" x2="536" y2="83" stroke={GOLD} strokeWidth={2.3} />
          <line x1="536" y1="76" x2="564" y2="76" stroke={INK} strokeWidth={1.8} />
          <Res cx={584} cy={76} w={34} h={12} stroke={RED} />
          <line x1="601" y1="76" x2="644" y2="76" stroke={INK} strokeWidth={1.8} />
          <Term x={484} y={76} />
          <Term x={644} y={76} />
          <Sym x={531} y={102} main="U" sub="on" color={GOLD_INK} anchor="middle" />
          <Sym x={584} y={102} main="r" sub="D" color={RED} anchor="middle" />
          {/* Curve */}
          <line x1="490" y1="196" x2="644" y2="196" stroke={INK} strokeWidth={1.3} markerEnd="url(#dmod-arr-ink)" />
          <line x1="546" y1="216" x2="546" y2="122" stroke={INK} strokeWidth={1.3} markerEnd="url(#dmod-arr-ink)" />
          <polyline points="496,196 582,196 626,130" fill="none" stroke={GOLD} strokeWidth={3} />
          <Txt x="614" y="168" size={10.5} color={RED} bold>斜率 1/rD</Txt>
        </svg>
      );

    /* 5. 二极管动态电阻 rd 与静态电阻 rD */
    case 'diode_rd':
      return (
        <svg viewBox="0 0 680 245" className="fdiag__svg" role="img" aria-label="二极管静态直流电阻 rD 与交流动态电阻 rd 切线割线对比">
          <DiagramDefs idPrefix="drd" />
          <rect x="0" y="0" width="680" height="245" fill={BG} />

          {/* Left: Tangent vs Secant on uD-iD curve */}
          <Txt x="22" y="24" bold size={12.5}>几何对比：切线求 rd，原点割线求 rD</Txt>
          <line x1="58" y1="204" x2="370" y2="204" stroke={INK} strokeWidth={1.6} markerEnd="url(#drd-arr-ink)" />
          <line x1="78" y1="220" x2="78" y2="34" stroke={INK} strokeWidth={1.6} markerEnd="url(#drd-arr-ink)" />
          <Sym x={374} y={208} main="u" sub="D" />
          <Sym x={88} y={42} main="i" sub="D" />

          {/* Exponential curve */}
          <path d="M 78 204 C 156 203 214 196 248 164 C 276 136 296 86 312 40" fill="none" stroke={INK} strokeWidth={2.5} />

          {/* Q point at (270, 134) */}
          <line x1="78" y1="134" x2="270" y2="134" stroke={LINE} strokeDasharray="4 3" />
          <line x1="270" y1="134" x2="270" y2="204" stroke={LINE} strokeDasharray="4 3" />
          <Sym x={68} y={138} main="I" sub="DQ" anchor="end" color={INK2} />
          <Sym x={270} y={222} main="U" sub="DQ" anchor="middle" color={INK2} />

          {/* Secant from O to Q -> rD */}
          <line x1="78" y1="204" x2="296" y2="124" stroke={GREEN} strokeWidth={1.9} strokeDasharray="6 3" />
          <Txt x="150" y="162" size={11} color={GREEN} bold>割线斜率 = 1/rD</Txt>

          {/* Tangent at Q -> rd */}
          <line x1="226" y1="212" x2="314" y2="56" stroke={RED} strokeWidth={2.2} />
          <Txt x="318" y="76" size={11.5} color={RED} bold>切线斜率 = 1/rd</Txt>
          <Txt x="318" y="92" size={10.5} color={RED}>切线更陡 → rd &lt; rD</Txt>

          {/* Delta uD / Delta iD triangle near Q */}
          <polyline points="270,134 292,134 292,95" fill="none" stroke={GOLD} strokeWidth={1.7} />
          <Sym x={281} y={148} main="Δu" sub="D" color={GOLD_INK} size={10.5} anchor="middle" />
          <Sym x={300} y={118} main="Δi" sub="D" color={GOLD_INK} size={10.5} />

          <Dot x={270} y={134} r={4.8} fill={GOLD} />
          <Txt x="256" y="126" bold color={GOLD_INK} size={12.5}>Q</Txt>

          <line x1="418" y1="20" x2="418" y2="225" stroke={LINE} strokeDasharray="4 4" />

          {/* Right: AC small-signal model */}
          <Txt x="438" y="24" bold size={12.5}>微变交流等效模型</Txt>
          <line x1="468" y1="98" x2="520" y2="98" stroke={INK} strokeWidth={1.8} />
          <Res cx={545} cy={98} w={50} h={16} stroke={RED} />
          <line x1="570" y1="98" x2="626" y2="98" stroke={INK} strokeWidth={1.8} />
          <Term x={468} y={98} />
          <Term x={626} y={98} />
          <Sym x={545} y={80} main="r" sub="d" tail=" ≈ 26mV / IDQ" color={RED} anchor="middle" />
          <line x1="478" y1="118" x2="508" y2="118" stroke={GOLD} strokeWidth={1.6} markerEnd="url(#drd-arr-gold)" />
          <Sym x={492} y={136} main="i" sub="d" color={GOLD_INK} anchor="middle" />
          <Sym x={546} y={136} main="u" sub="d" tail=" = id · rd" color={INK} anchor="middle" />

          <rect x="440" y="156" width="222" height="60" fill={GOLD_SOFT} stroke={GOLD} strokeWidth={1.2} />
          <Txt x="551" y="177" size={11.5} color={GOLD_INK} bold anchor="middle">核心结论：rd 仅由静态点 IDQ 决定</Txt>
          <Txt x="551" y="196" size={11} color={INK2} anchor="middle">IDQ 越大 → Q 点越陡 → rd 越小</Txt>
          <Txt x="551" y="212" size={10.5} color={INK2} anchor="middle">先求直流通路 IDQ，再算交流微变 rd</Txt>
        </svg>
      );

    /* 6. 二极管斩波限幅与半波整流 */
    case 'diode_clip_rect':
      return (
        <svg viewBox="0 0 680 245" className="fdiag__svg" role="img" aria-label="二极管双向限幅电路与输出削顶波形对照">
          <DiagramDefs idPrefix="dclip" />
          <rect x="0" y="0" width="680" height="245" fill={BG} />

          {/* Left: Bidirectional clipper circuit */}
          <Txt x="20" y="24" bold size={12.5}>双向限幅电路与开路判定法</Txt>
          <Term x={38} y={84} />
          <line x1="41" y1="84" x2="76" y2="84" stroke={INK} strokeWidth={1.8} />
          <Res cx={94} cy={84} w={36} h={12} />
          <line x1="112" y1="84" x2="296" y2="84" stroke={INK} strokeWidth={1.8} />
          <Term x={296} y={84} />
          <Sym x={94} y={68} main="R" anchor="middle" />
          <Sym x={34} y={108} main="u" sub="i" color={INK2} anchor="middle" />
          <Sym x={296} y={108} main="u" sub="o" color={GOLD_INK} anchor="middle" />

          {/* Branch D1 down + E1 */}
          <Dot x={160} y={84} />
          <line x1="160" y1="84" x2="160" y2="112" stroke={INK} strokeWidth={1.7} />
          <Diode cx={160} cy={124} dir="down" stroke={RED} />
          <line x1="160" y1="135" x2="160" y2="158" stroke={INK} strokeWidth={1.7} />
          <line x1="150" y1="158" x2="170" y2="158" stroke={GOLD} strokeWidth={2.2} />
          <line x1="154" y1="166" x2="166" y2="166" stroke={GOLD} strokeWidth={2.2} />
          <line x1="160" y1="166" x2="160" y2="196" stroke={INK} strokeWidth={1.7} />
          <Sym x={136} y={128} main="D" sub="1" color={RED} anchor="end" />
          <Sym x={136} y={168} main="E" sub="1" color={GOLD_INK} anchor="end" />

          {/* Branch D2 up + E2 */}
          <Dot x={232} y={84} />
          <line x1="232" y1="84" x2="232" y2="112" stroke={INK} strokeWidth={1.7} />
          <Diode cx={232} cy={124} dir="up" stroke={GREEN} />
          <line x1="232" y1="135" x2="232" y2="158" stroke={INK} strokeWidth={1.7} />
          <line x1="226" y1="158" x2="238" y2="158" stroke={GOLD} strokeWidth={2.2} />
          <line x1="222" y1="166" x2="242" y2="166" stroke={GOLD} strokeWidth={2.2} />
          <line x1="232" y1="166" x2="232" y2="196" stroke={INK} strokeWidth={1.7} />
          <Sym x={252} y={128} main="D" sub="2" color={GREEN} />
          <Sym x={252} y={168} main="E" sub="2" color={GOLD_INK} />

          {/* Ground rail */}
          <line x1="38" y1="196" x2="296" y2="196" stroke={INK} strokeWidth={1.7} />
          <Term x={38} y={196} />
          <Term x={296} y={196} />
          <Gnd x={196} y={196} />
          <Txt x="166" y="232" size={11} color={INK2} anchor="middle">判断通断：开路求 uAK = uA − uK ≥ Uon</Txt>

          <line x1="330" y1="20" x2="330" y2="225" stroke={LINE} strokeDasharray="4 4" />

          {/* Right: Clipped sine wave */}
          <Txt x="352" y="24" bold size={12.5}>输入正弦 ui 与双向限幅输出 uo 波形</Txt>
          <line x1="358" y1="128" x2="652" y2="128" stroke={INK} strokeWidth={1.5} markerEnd="url(#dclip-arr-ink)" />
          <line x1="376" y1="214" x2="376" y2="42" stroke={INK} strokeWidth={1.5} markerEnd="url(#dclip-arr-ink)" />
          <Sym x={656} y={132} main="t" />
          <Sym x={384} y={48} main="u" />

          {/* UH & UL clip rails */}
          <line x1="376" y1="84" x2="644" y2="84" stroke={RED} strokeDasharray="5 3" strokeWidth={1.4} />
          <line x1="376" y1="172" x2="644" y2="172" stroke={GREEN} strokeDasharray="5 3" strokeWidth={1.4} />
          <Sym x={368} y={88} main="U" sub="H" color={RED} anchor="end" />
          <Sym x={368} y={176} main="U" sub="L" color={GREEN} anchor="end" />

          {/* Dashed input sine */}
          <path
            d="M 376 128 Q 410 38 444 128 T 512 128 T 580 128 T 644 128"
            fill="none"
            stroke={MUTED}
            strokeWidth={1.6}
            strokeDasharray="4 3"
          />
          {/* Solid clipped output */}
          <path
            d="M 376 128 L 392 84 L 428 84 L 444 128 L 460 172 L 496 172 L 512 128 L 528 84 L 564 84 L 580 128 L 596 172 L 632 172 L 644 140"
            fill="none"
            stroke={GOLD}
            strokeWidth={2.7}
          />
          <Txt x="546" y="72" size={11} color={RED} bold anchor="middle">D1 导通钳位 UH = E1+Uon</Txt>
          <Txt x="546" y="198" size={11} color={GREEN} bold anchor="middle">D2 导通钳位 UL = −(E2+Uon)</Txt>
        </svg>
      );

    /* 7. 稳压管特性与并联稳压电路 */
    case 'zener_circuit':
      return (
        <svg viewBox="0 0 680 250" className="fdiag__svg" role="img" aria-label="稳压管反向击穿特性与并联稳压节点电路图">
          <DiagramDefs idPrefix="zener" />
          <rect x="0" y="0" width="680" height="250" fill={BG} />

          {/* Left: Zener curve */}
          <Txt x="20" y="24" bold size={12.5}>稳压管反向击穿稳压段</Txt>
          <line x1="34" y1="86" x2="268" y2="86" stroke={INK} strokeWidth={1.5} markerEnd="url(#zener-arr-ink)" />
          <line x1="210" y1="226" x2="210" y2="38" stroke={INK} strokeWidth={1.5} markerEnd="url(#zener-arr-ink)" />
          <Sym x={270} y={90} main="u" />
          <Sym x={218} y={46} main="i" />

          {/* Green zener safe operating window */}
          <rect x="74" y="122" width="136" height="72" fill={GREEN_SOFT} />
          <path d="M 88 224 L 94 114 C 95 92 104 88 122 88 L 210 88 C 228 88 242 74 252 44" fill="none" stroke={INK} strokeWidth={2.5} />

          {/* UZ, IZmin, IZmax */}
          <line x1="94" y1="80" x2="94" y2="92" stroke={GOLD} strokeWidth={2.2} />
          <Sym x={94} y={72} main="−U" sub="Z" color={GOLD_INK} anchor="middle" />
          <line x1="94" y1="122" x2="210" y2="122" stroke={GREEN} strokeDasharray="4 3" />
          <line x1="90" y1="194" x2="210" y2="194" stroke={RED} strokeDasharray="4 3" />
          <Sym x={216} y={126} main="I" sub="Zmin" color={GREEN} />
          <Sym x={216} y={198} main="I" sub="Zmax" color={RED} />
          <Txt x="152" y="162" size={11} color={GREEN} bold anchor="middle">稳压工作段</Txt>
          <Txt x="152" y="178" size={10} color={INK2} anchor="middle">rz = ΔUZ / ΔIZ</Txt>

          <line x1="298" y1="20" x2="298" y2="232" stroke={LINE} strokeDasharray="4 4" />

          {/* Right: Complete Zener regulator circuit */}
          <Txt x="320" y="24" bold size={12.5}>并联稳压电路与节点电流 KCL</Txt>
          <Term x={346} y={84} />
          <line x1="349" y1="84" x2="394" y2="84" stroke={INK} strokeWidth={1.8} />
          <Res cx={416} cy={84} w={44} h={14} stroke={GOLD} />
          <line x1="438" y1="84" x2="626" y2="84" stroke={INK} strokeWidth={1.8} />
          <Term x={626} y={84} />
          <Sym x={416} y={66} main="R" color={GOLD_INK} anchor="middle" />

          {/* Current IR */}
          <line x1="452" y1="70" x2="484" y2="70" stroke={RED} strokeWidth={1.8} markerEnd="url(#zener-arr-red)" />
          <Sym x={468} y={62} main="I" sub="R" color={RED} anchor="middle" />

          {/* Zener Dz vertical reverse biased */}
          <Dot x={502} y={84} fill={GOLD} r={3.5} />
          <line x1="502" y1="84" x2="502" y2="124" stroke={INK} strokeWidth={1.8} />
          <Diode cx={502} cy={138} dir="up" zener stroke={GOLD} />
          <line x1="502" y1="150" x2="502" y2="192" stroke={INK} strokeWidth={1.8} />
          <Sym x={484} y={142} main="D" sub="Z" color={GOLD_INK} anchor="end" />
          {/* Current IZ */}
          <line x1="516" y1="98" x2="516" y2="122" stroke={GREEN} strokeWidth={1.8} markerEnd="url(#zener-arr-green)" />
          <Sym x={524} y={114} main="I" sub="Z" color={GREEN} />

          {/* Load RL vertical */}
          <Dot x={582} y={84} />
          <line x1="582" y1="84" x2="582" y2="116" stroke={INK} strokeWidth={1.8} />
          <Res cx={582} cy={138} horiz={false} w={44} h={14} />
          <line x1="582" y1="160" x2="582" y2="192" stroke={INK} strokeWidth={1.8} />
          <Sym x={600} y={142} main="R" sub="L" />
          {/* Current IL */}
          <line x1="568" y1="98" x2="568" y2="122" stroke={GOLD} strokeWidth={1.8} markerEnd="url(#zener-arr-gold)" />
          <Sym x={560} y={114} main="I" sub="L" color={GOLD_INK} anchor="end" />

          {/* Bottom ground rail */}
          <line x1="346" y1="192" x2="626" y2="192" stroke={INK} strokeWidth={1.8} />
          <Term x={346} y={192} />
          <Term x={626} y={192} />
          <Gnd x={502} y={192} />

          {/* UI and UO voltage markers */}
          <Txt x="334" y="96" color={INK} bold>+</Txt>
          <Sym x={332} y={142} main="U" sub="I" anchor="middle" />
          <Txt x="334" y="186" color={INK} bold>−</Txt>

          <Txt x="640" y="96" color={GOLD_INK} bold>+</Txt>
          <Sym x={644} y={142} main="U" sub="O" color={GOLD_INK} anchor="middle" />
          <Txt x="640" y="186" color={GOLD_INK} bold>−</Txt>

          <rect x="322" y="214" width="340" height="26" fill={GOLD_SOFT} stroke={GOLD} strokeWidth={1.2} />
          <Txt x="492" y="231" size={11.5} color={GOLD_INK} bold anchor="middle">
            节点方程：IZ = IR − IL = (UI − UZ)/R − UZ/RL
          </Txt>
        </svg>
      );

    /* 8. BJT 受控电流源与 ui->uo 逐级放大 */
    case 'bjt_ccs_amplify':
      return (
        <svg viewBox="0 0 680 250" className="fdiag__svg" role="img" aria-label="BJT 共射放大电路信号逐级放大路径与受控源模型">
          <DiagramDefs idPrefix="bjtamp" />
          <rect x="0" y="0" width="680" height="250" fill={BG} />

          {/* Left: Basic CE amplifier with u_i -> u_BE -> i_B -> i_C -> u_CE -> u_o */}
          <Txt x="20" y="22" bold size={12.5}>共射电路 ui → uo 逐级变换</Txt>
          {/* +VCC rail */}
          <line x1="120" y1="42" x2="236" y2="42" stroke={INK} strokeWidth={1.8} />
          <Sym x={178} y={34} main="+V" sub="CC" anchor="middle" color={RED} />
          {/* Rb */}
          <line x1="120" y1="42" x2="120" y2="62" stroke={INK} strokeWidth={1.7} />
          <Res cx={120} cy={80} horiz={false} w={36} h={12} />
          <line x1="120" y1="98" x2="120" y2="146" stroke={INK} strokeWidth={1.7} />
          <Sym x={106} y={84} main="R" sub="b" anchor="end" />
          {/* Rc */}
          <line x1="210" y1="42" x2="210" y2="62" stroke={INK} strokeWidth={1.7} />
          <Res cx={210} cy={80} horiz={false} w={36} h={12} stroke={GOLD} />
          <line x1="210" y1="98" x2="210" y2="124" stroke={INK} strokeWidth={1.7} />
          <Sym x={224} y={84} main="R" sub="C" color={GOLD_INK} />

          {/* Input C1 + ui */}
          <Term x={40} y={146} />
          <line x1="43" y1="146" x2="72" y2="146" stroke={INK} strokeWidth={1.7} />
          <Cap cx={76} cy={146} horiz />
          <line x1="80" y1="146" x2="178" y2="146" stroke={INK} strokeWidth={1.7} />
          <Dot x={120} y={146} />
          <Sym x={40} y={170} main="u" sub="i" color={GREEN} anchor="middle" />
          <Sym x={76} y={130} main="C" sub="1" anchor="middle" size={10.5} />

          {/* BJT */}
          <Bjt cx={198} cy={146} />
          <line x1="210" y1="168" x2="210" y2="206" stroke={INK} strokeWidth={1.7} />
          <Gnd x={210} y={206} />

          {/* Output C2 + RL + uo */}
          <Dot x={210} y={114} />
          <line x1="210" y1="114" x2="248" y2="114" stroke={INK} strokeWidth={1.7} />
          <Cap cx={252} cy={114} horiz />
          <line x1="256" y1="114" x2="316" y2="114" stroke={INK} strokeWidth={1.7} />
          <Term x={316} y={114} />
          <Res cx={288} cy={158} horiz={false} w={36} h={12} />
          <line x1="288" y1="114" x2="288" y2="140" stroke={INK} strokeWidth={1.6} />
          <line x1="288" y1="176" x2="288" y2="206" stroke={INK} strokeWidth={1.6} />
          <Dot x={288} y={114} />
          <Gnd x={288} y={206} />
          <Sym x={274} y={162} main="R" sub="L" anchor="end" size={11} />
          <Sym x={324} y={148} main="u" sub="o" color={GOLD_INK} />

          {/* Current arrows iB, iC, iE */}
          <line x1="138" y1="136" x2="164" y2="136" stroke={GREEN} strokeWidth={1.7} markerEnd="url(#bjtamp-arr-green)" />
          <Sym x={150} y={129} main="i" sub="B" color={GREEN} anchor="middle" />
          <line x1="196" y1="100" x2="196" y2="120" stroke={RED} strokeWidth={1.7} markerEnd="url(#bjtamp-arr-red)" />
          <Sym x={188} y={113} main="i" sub="C" color={RED} anchor="end" />
          <Sym x={224} y={190} main="i" sub="E" color={INK2} />

          <line x1="358" y1="18" x2="358" y2="232" stroke={LINE} strokeDasharray="4 4" />

          {/* Right: CCCS model + signal chain */}
          <Txt x="380" y="22" bold size={12.5}>受控电流源 CCCS 与放大链</Txt>
          {/* Input loop */}
          <Term x={392} y={76} />
          <line x1="395" y1="76" x2="454" y2="76" stroke={INK} strokeWidth={1.7} />
          <line x1="454" y1="76" x2="454" y2="136" stroke={INK} strokeWidth={1.7} />
          <line x1="392" y1="136" x2="634" y2="136" stroke={INK} strokeWidth={1.7} />
          <Term x={392} y={136} />
          <Sym x={422} y={66} main="i" sub="B" color={GREEN} anchor="middle" />
          <line x1="410" y1="76" x2="438" y2="76" stroke={GREEN} strokeWidth={1.8} markerEnd="url(#bjtamp-arr-green)" />
          <Sym x={386} y={110} main="u" sub="BE" color={INK2} anchor="middle" />

          {/* Controlled current source beta iB */}
          <line x1="530" y1="76" x2="530" y2="90" stroke={GOLD} strokeWidth={1.7} />
          <ControlledCurrentSource cx={530} cy={106} dir="down" stroke={RED} />
          <line x1="530" y1="122" x2="530" y2="136" stroke={GOLD} strokeWidth={1.7} />
          <line x1="530" y1="76" x2="634" y2="76" stroke={INK} strokeWidth={1.7} />
          <Term x={634} y={76} />
          <Term x={634} y={136} />
          <Sym x={552} y={110} main="i" sub="C" tail=" = β·iB" color={RED} />
          <Sym x={644} y={110} main="u" sub="CE" color={GOLD_INK} />
          <Txt x="530" y="154" size={11} color={INK2} anchor="middle">公共端 E：iE = (1 + β)iB</Txt>

          {/* 4-step signal chain box */}
          <rect x="378" y="170" width="286" height="62" fill={GOLD_SOFT} stroke={GOLD} strokeWidth={1.2} />
          <Txt x="521" y="191" size={11.5} color={GOLD_INK} bold anchor="middle">ui↑ → uBE↑ → iB↑ → iC = βiB↑</Txt>
          <Txt x="521" y="211" size={11.5} color={RED} bold anchor="middle">→ uCE = VCC − iCRC↓ → uo = −ic(RC∥RL)↓</Txt>
          <Txt x="521" y="226" size={10} color={INK2} anchor="middle">集电极压降导致输出与输入反相 180°</Txt>
        </svg>
      );

    /* 9. BJT 输出特性四区与 NPN/PNP 电位阶梯 */
    case 'bjt_out_regions':
      return (
        <svg viewBox="0 0 680 250" className="fdiag__svg" role="img" aria-label="BJT 输出特性四区安全工作区与 NPN PNP 电极电位对照">
          <DiagramDefs idPrefix="bjtreg" />
          <rect x="0" y="0" width="680" height="250" fill={BG} />

          {/* Left: Output characteristics 4 regions */}
          <Txt x="20" y="22" bold size={12.5}>输出特性四区与安全工作区</Txt>
          {/* Saturation band */}
          <rect x="58" y="44" width="34" height="162" fill={RED_SOFT} />
          {/* Cutoff band */}
          <rect x="58" y="188" width="290" height="18" fill={GOLD_SOFT} />
          {/* Axes */}
          <line x1="58" y1="206" x2="364" y2="206" stroke={INK} strokeWidth={1.6} markerEnd="url(#bjtreg-arr-ink)" />
          <line x1="58" y1="212" x2="58" y2="34" stroke={INK} strokeWidth={1.6} markerEnd="url(#bjtreg-arr-ink)" />
          <Sym x={368} y={210} main="u" sub="CE" />
          <Sym x={66} y={40} main="i" sub="C" />

          {/* Curves for iB = 0..4 */}
          {[184, 152, 120, 88].map((y, idx) => (
            <path
              key={idx}
              d={`M 58 206 Q 68 ${y} 96 ${y} L 316 ${y - 4}`}
              fill="none"
              stroke={INK}
              strokeWidth={1.6}
            />
          ))}
          {/* Safe limits: ICM, U(BR)CEO, PCM hyperbola */}
          <line x1="58" y1="62" x2="318" y2="62" stroke={RED} strokeDasharray="4 3" strokeWidth={1.4} />
          <line x1="318" y1="44" x2="318" y2="206" stroke={RED} strokeDasharray="4 3" strokeWidth={1.4} />
          <path d="M 164 62 Q 214 128 318 164" fill="none" stroke={RED} strokeWidth={1.8} strokeDasharray="5 3" />

          <Sym x={52} y={66} main="I" sub="CM" color={RED} anchor="end" size={11} />
          <Sym x={318} y={222} main="U" sub="(BR)CEO" color={RED} anchor="middle" size={10.5} />
          <Sym x={262} y={132} main="P" sub="CM" color={RED} size={11} />
          <Sym x={92} y={222} main="U" sub="CES" color={RED} anchor="middle" size={10.5} />

          <Txt x="75" y="138" size={10} color={RED} bold anchor="middle">饱和</Txt>
          <Txt x="196" y="106" size={11.5} color={GREEN} bold anchor="middle">放大区 (iC = βiB)</Txt>
          <Txt x="204" y="201" size={10.5} color={GOLD_INK} bold anchor="middle">截止区 (iB ≈ 0)</Txt>
          <Txt x="342" y="108" size={10.5} color={RED} bold anchor="middle">击穿</Txt>

          <line x1="398" y1="18" x2="398" y2="232" stroke={LINE} strokeDasharray="4 4" />

          {/* Right: NPN vs PNP potential ladder & Si vs Ge UBE */}
          <Txt x="418" y="22" bold size={12.5}>放大区电极电位阶梯 (发正集反)</Txt>

          {/* NPN ladder */}
          <rect x="422" y="42" width="110" height="128" fill={GOLD_SOFT} stroke={GOLD} strokeWidth={1.3} />
          <Txt x="477" y="60" bold size={12} color={GOLD_INK} anchor="middle">NPN 放大区</Txt>
          <Txt x="477" y="84" bold size={12} anchor="middle">uC  最高</Txt>
          <Txt x="477" y="102" size={11} color={INK2} anchor="middle">▼ 集电结反偏</Txt>
          <Txt x="477" y="120" bold size={12} anchor="middle">uB  居中</Txt>
          <Txt x="477" y="138" size={11} color={RED} anchor="middle">▼ UBE ≈ 0.7V(Si)</Txt>
          <Txt x="477" y="158" bold size={12} anchor="middle">uE  最低</Txt>

          {/* PNP ladder */}
          <rect x="548" y="42" width="114" height="128" fill={GREEN_SOFT} stroke={GREEN} strokeWidth={1.3} />
          <Txt x="605" y="60" bold size={12} color={GREEN} anchor="middle">PNP 放大区</Txt>
          <Txt x="605" y="84" bold size={12} anchor="middle">uE  最高</Txt>
          <Txt x="605" y="102" size={11} color={RED} anchor="middle">▼ UEB ≈ 0.7V(Si)</Txt>
          <Txt x="605" y="120" bold size={12} anchor="middle">uB  居中</Txt>
          <Txt x="605" y="138" size={11} color={INK2} anchor="middle">▼ 集电结反偏</Txt>
          <Txt x="605" y="158" bold size={12} anchor="middle">uC  最低</Txt>

          <rect x="422" y="182" width="240" height="48" fill={BG} stroke={LINE} strokeWidth={1.4} />
          <Txt x="542" y="201" size={11} bold anchor="middle">硅管 |UBE| ≈ 0.7 V · 锗管 |UBE| ≈ 0.2 V</Txt>
          <Txt x="542" y="220" size={10.5} color={RED} anchor="middle">饱和判据：uB 变为最高(NPN)或最低(PNP)</Txt>
        </svg>
      );

    /* 10. BJT 共射 / 共集 / 共基三种组态对比 */
    case 'bjt_three_configs':
      return (
        <svg viewBox="0 0 680 245" className="fdiag__svg" role="img" aria-label="BJT 共射、共集与共基三种基本放大组态端口与电阻标注图">
          <DiagramDefs idPrefix="bjt3" />
          <rect x="0" y="0" width="680" height="245" fill={BG} />

          {/* 1. Common Emitter (CE) */}
          <rect x="12" y="14" width="208" height="218" fill={BG} stroke={GOLD} strokeWidth={1.5} />
          <Txt x="116" y="34" bold size={12.5} color={GOLD_INK} anchor="middle">① 共射 CE (B入 C出)</Txt>
          <line x1="126" y1="48" x2="126" y2="62" stroke={INK} strokeWidth={1.6} />
          <Res cx={126} cy={76} horiz={false} w={28} h={10} stroke={GOLD} />
          <line x1="126" y1="90" x2="126" y2="108" stroke={INK} strokeWidth={1.6} />
          <Sym x={140} y={80} main="R" sub="c" color={GOLD_INK} size={11} />
          <Bjt cx={114} cy={128} />
          <line x1="56" y1="128" x2="94" y2="128" stroke={GREEN} strokeWidth={1.7} />
          <Term x={56} y={128} stroke={GREEN} />
          <Sym x={42} y={132} main="u" sub="i" color={GREEN} anchor="end" />
          <line x1="126" y1="100" x2="184" y2="100" stroke={RED} strokeWidth={1.7} />
          <Dot x={126} y={100} />
          <Term x={184} y={100} stroke={RED} />
          <Sym x={192} y={104} main="u" sub="o" color={RED} />
          <line x1="126" y1="150" x2="126" y2="162" stroke={INK} strokeWidth={1.6} />
          <Res cx={126} cy={174} horiz={false} w={24} h={10} />
          <Sym x={140} y={178} main="R" sub="e" size={10.5} color={INK2} />
          <Gnd x={126} y={186} />
          <Txt x="116" y="220" size={10.5} color={INK2} anchor="middle">Au 反相且大 · Ro = Rc</Txt>

          {/* 2. Common Collector (CC) */}
          <rect x="236" y="14" width="208" height="218" fill={BG} stroke={LINE} strokeWidth={1.4} />
          <Txt x="340" y="34" bold size={12.5} anchor="middle">② 共集 CC (B入 E出)</Txt>
          <line x1="352" y1="52" x2="352" y2="106" stroke={INK} strokeWidth={1.6} />
          <Sym x={352} y={48} main="+V" sub="CC" anchor="middle" size={10.5} color={RED} />
          <Bjt cx={340} cy={126} />
          <line x1="280" y1="126" x2="320" y2="126" stroke={GREEN} strokeWidth={1.7} />
          <Term x={280} y={126} stroke={GREEN} />
          <Sym x={268} y={130} main="u" sub="i" color={GREEN} anchor="end" />
          <line x1="352" y1="148" x2="352" y2="162" stroke={INK} strokeWidth={1.6} />
          <Res cx={352} cy={174} horiz={false} w={24} h={10} stroke={GOLD} />
          <Gnd x={352} y={186} />
          <Dot x={352} y={154} />
          <line x1="352" y1="154" x2="408" y2="154" stroke={RED} strokeWidth={1.7} />
          <Term x={408} y={154} stroke={RED} />
          <Sym x={416} y={158} main="u" sub="o" color={RED} />
          <Sym x={332} y={178} main="R" sub="e" color={GOLD_INK} anchor="end" size={11} />
          <Txt x="340" y="220" size={10.5} color={INK2} anchor="middle">Au ≈ +1 · Ri 极大 · Ro 极小</Txt>

          {/* 3. Common Base (CB) */}
          <rect x="460" y="14" width="208" height="218" fill={BG} stroke={LINE} strokeWidth={1.4} />
          <Txt x="564" y="34" bold size={12.5} anchor="middle">③ 共基 CB (E入 C出)</Txt>
          <line x1="576" y1="48" x2="576" y2="62" stroke={INK} strokeWidth={1.6} />
          <Res cx={576} cy={76} horiz={false} w={28} h={10} stroke={GOLD} />
          <line x1="576" y1="90" x2="576" y2="108" stroke={INK} strokeWidth={1.6} />
          <Sym x={590} y={80} main="R" sub="c" color={GOLD_INK} size={11} />
          <Bjt cx={564} cy={128} />
          {/* Base grounded */}
          <polyline points="544,128 518,128 518,144" fill="none" stroke={INK} strokeWidth={1.6} />
          <Gnd x={518} y={144} />
          {/* Input at E */}
          <line x1="576" y1="150" x2="576" y2="184" stroke={INK} strokeWidth={1.6} />
          <Dot x={576} y={168} />
          <line x1="576" y1="168" x2="518" y2="168" stroke={GREEN} strokeWidth={1.7} />
          <Term x={518} y={168} stroke={GREEN} />
          <Sym x={508} y={172} main="u" sub="i" color={GREEN} anchor="end" />
          <Gnd x={576} y={184} />
          {/* Output at C */}
          <Dot x={576} y={100} />
          <line x1="576" y1="100" x2="634" y2="100" stroke={RED} strokeWidth={1.7} />
          <Term x={634} y={100} stroke={RED} />
          <Sym x={642} y={104} main="u" sub="o" color={RED} />
          <Txt x="564" y="220" size={10.5} color={INK2} anchor="middle">Au 同相 · Ri 极小 · 高频好</Txt>
        </svg>
      );

    /* 11. 分压偏置直流通路与 Q 点物理量 */
    case 'bjt_dc_qpoint':
      return (
        <svg viewBox="0 0 680 250" className="fdiag__svg" role="img" aria-label="分压式射极稳定偏置直流通路与静态工作点物理量标注">
          <DiagramDefs idPrefix="dcq" />
          <rect x="0" y="0" width="680" height="250" fill={BG} />

          {/* Left: Voltage-divider DC schematic */}
          <Txt x="20" y="22" bold size={12.5}>直流通路：电容开路求 Q 点</Txt>
          <line x1="112" y1="40" x2="274" y2="40" stroke={INK} strokeWidth={1.8} />
          <Sym x={194} y={32} main="+V" sub="CC" color={RED} anchor="middle" />

          {/* Rb2 top, Rb1 bottom */}
          <line x1="112" y1="40" x2="112" y2="56" stroke={INK} strokeWidth={1.7} />
          <Res cx={112} cy={76} horiz={false} w={40} h={13} />
          <line x1="112" y1="96" x2="112" y2="146" stroke={INK} strokeWidth={1.7} />
          <Res cx={112} cy={166} horiz={false} w={40} h={13} />
          <line x1="112" y1="186" x2="112" y2="208" stroke={INK} strokeWidth={1.7} />
          <Sym x={98} y={80} main="R" sub="b2" anchor="end" />
          <Sym x={98} y={170} main="R" sub="b1" anchor="end" />

          {/* Base node UBQ */}
          <Dot x={112} y={124} fill={GOLD} r={3.5} />
          <line x1="112" y1="124" x2="218" y2="124" stroke={INK} strokeWidth={1.7} />
          <Sym x={148} y={114} main="U" sub="BQ" color={GOLD_INK} anchor="middle" />
          <line x1="168" y1="134" x2="196" y2="134" stroke={GREEN} strokeWidth={1.6} markerEnd="url(#dcq-arr-green)" />
          <Sym x={182} y={149} main="I" sub="BQ" color={GREEN} anchor="middle" size={11} />

          {/* Rc, BJT, Re */}
          <line x1="250" y1="40" x2="250" y2="56" stroke={INK} strokeWidth={1.7} />
          <Res cx={250} cy={74} horiz={false} w={36} h={13} stroke={GOLD} />
          <line x1="250" y1="92" x2="250" y2="102" stroke={INK} strokeWidth={1.7} />
          <Sym x={264} y={78} main="R" sub="c" color={GOLD_INK} />

          <Bjt cx={238} cy={124} />
          <line x1="250" y1="146" x2="250" y2="156" stroke={INK} strokeWidth={1.7} />
          <Res cx={250} cy={174} horiz={false} w={36} h={13} stroke={GOLD} />
          <line x1="250" y1="192" x2="250" y2="208" stroke={INK} strokeWidth={1.7} />
          <Sym x={264} y={178} main="R" sub="e" color={GOLD_INK} />

          {/* ICQ, IEQ, UCEQ */}
          <line x1="234" y1="88" x2="234" y2="104" stroke={RED} strokeWidth={1.6} markerEnd="url(#dcq-arr-red)" />
          <Sym x={226} y={99} main="I" sub="CQ" color={RED} anchor="end" size={11} />
          <line x1="234" y1="148" x2="234" y2="164" stroke={RED} strokeWidth={1.6} markerEnd="url(#dcq-arr-red)" />
          <Sym x={226} y={160} main="I" sub="EQ" color={RED} anchor="end" size={11} />

          {/* UCEQ brace */}
          <line x1="292" y1="104" x2="292" y2="148" stroke={RED} strokeWidth={1.4} markerStart="url(#dcq-arr-red)" markerEnd="url(#dcq-arr-red)" />
          <Sym x={300} y={130} main="U" sub="CEQ" color={RED} />

          {/* Ground rail */}
          <line x1="90" y1="208" x2="278" y2="208" stroke={INK} strokeWidth={1.8} />
          <Gnd x={182} y={208} />

          <line x1="352" y1="18" x2="352" y2="232" stroke={LINE} strokeDasharray="4 4" />

          {/* Right: DC load line & Q point verification */}
          <Txt x="374" y="22" bold size={12.5}>直流负载线与临界饱和检验</Txt>
          <line x1="406" y1="196" x2="646" y2="196" stroke={INK} strokeWidth={1.6} markerEnd="url(#dcq-arr-ink)" />
          <line x1="406" y1="204" x2="406" y2="42" stroke={INK} strokeWidth={1.6} markerEnd="url(#dcq-arr-ink)" />
          <Sym x={650} y={200} main="u" sub="CE" />
          <Sym x={414} y={48} main="i" sub="C" />

          <rect x="406" y="54" width="24" height="142" fill={RED_SOFT} />
          <line x1="406" y1="68" x2="612" y2="196" stroke={INK} strokeWidth={2.3} />
          <Dot x={510} y={132} r={5} fill={GOLD} />
          <line x1="406" y1="132" x2="510" y2="132" stroke={GOLD} strokeDasharray="4 3" />
          <line x1="510" y1="132" x2="510" y2="196" stroke={GOLD} strokeDasharray="4 3" />

          <Sym x={520} y={124} main="Q" tail=" (UCEQ, ICQ)" color={GOLD_INK} />
          <Sym x={400} y={72} main="I" sub="CS" color={RED} anchor="end" />
          <Sym x={612} y={214} main="V" sub="CC" anchor="middle" />
          <Sym x={430} y={214} main="U" sub="CES" color={RED} anchor="middle" size={10.5} />
          <Sym x={510} y={214} main="U" sub="CEQ" color={GOLD_INK} anchor="middle" />
          <Sym x={400} y={136} main="I" sub="CQ" color={GOLD_INK} anchor="end" />
          <Txt x="540" y="76" size={11} color={GREEN} bold anchor="middle">放大区：UCES &lt; UCEQ &lt; VCC</Txt>
        </svg>
      );

    /* 12. BJT H 参数微变等效与带载电路 */
    case 'bjt_h_param':
      return (
        <svg viewBox="0 0 680 245" className="fdiag__svg" role="img" aria-label="BJT H 参数微变等效电路与信号源负载分压标注图">
          <DiagramDefs idPrefix="hpar" />
          <rect x="0" y="0" width="680" height="245" fill={BG} />
          <Txt x="20" y="22" bold size={12.5}>含信号源内阻 Rs 与负载 RL 的 H 参数微变等效电路</Txt>

          {/* Ground bus */}
          <line x1="54" y1="194" x2="634" y2="194" stroke={INK} strokeWidth={1.8} />
          <Gnd x={346} y={194} />

          {/* Signal source Us + Rs */}
          <circle cx="54" cy="136" r="18" fill={BG} stroke={GREEN} strokeWidth={1.8} />
          <Txt x="54" y="131" size={12} color={GREEN} bold anchor="middle">+</Txt>
          <Txt x="54" y="148" size={12} color={GREEN} bold anchor="middle">−</Txt>
          <line x1="54" y1="80" x2="54" y2="118" stroke={INK} strokeWidth={1.7} />
          <line x1="54" y1="154" x2="54" y2="194" stroke={INK} strokeWidth={1.7} />
          <Sym x={30} y={140} main="U" sub="s" color={GREEN} anchor="end" />

          <line x1="54" y1="80" x2="88" y2="80" stroke={INK} strokeWidth={1.7} />
          <Res cx={108} cy={80} w={38} h={13} stroke={GREEN} />
          <line x1="127" y1="80" x2="266" y2="80" stroke={INK} strokeWidth={1.7} />
          <Sym x={108} y={64} main="R" sub="s" color={GREEN} anchor="middle" />

          {/* Input port divider line */}
          <line x1="156" y1="54" x2="156" y2="210" stroke={GOLD} strokeDasharray="4 3" />
          <Txt x="156" y="48" size={10.5} color={GOLD_INK} bold anchor="middle">向里看 Ri</Txt>

          {/* Rb */}
          <Dot x={188} y={80} />
          <line x1="188" y1="80" x2="188" y2="114" stroke={INK} strokeWidth={1.7} />
          <Res cx={188} cy={136} horiz={false} w={42} h={13} />
          <line x1="188" y1="157" x2="188" y2="194" stroke={INK} strokeWidth={1.7} />
          <Sym x={174} y={140} main="R" sub="b" anchor="end" />

          {/* rbe + Ib */}
          <line x1="214" y1="68" x2="246" y2="68" stroke={RED} strokeWidth={1.6} markerEnd="url(#hpar-arr-red)" />
          <Sym x={230} y={60} main="I" sub="b" color={RED} anchor="middle" />
          <line x1="266" y1="80" x2="266" y2="114" stroke={INK} strokeWidth={1.7} />
          <Res cx={266} cy={136} horiz={false} w={42} h={13} stroke={RED} />
          <line x1="266" y1="157" x2="266" y2="194" stroke={INK} strokeWidth={1.7} />
          <Sym x={282} y={140} main="r" sub="be" color={RED} />

          {/* Label B, E, C */}
          <Txt x="266" y="72" size={11} bold anchor="middle">b</Txt>
          <Txt x="346" y="186" size={11} bold anchor="middle">e</Txt>
          <Txt x="412" y="72" size={11} bold anchor="middle">c</Txt>

          {/* Controlled current source beta Ib */}
          <line x1="412" y1="80" x2="412" y2="120" stroke={RED} strokeWidth={1.7} />
          <ControlledCurrentSource cx={412} cy={136} dir="down" stroke={RED} />
          <line x1="412" y1="152" x2="412" y2="194" stroke={RED} strokeWidth={1.7} />
          <Sym x={392} y={140} main="βI" sub="b" color={RED} anchor="end" />

          {/* Output rail: Rc || RL */}
          <line x1="412" y1="80" x2="634" y2="80" stroke={INK} strokeWidth={1.7} />
          <Dot x={490} y={80} />
          <line x1="490" y1="80" x2="490" y2="114" stroke={INK} strokeWidth={1.7} />
          <Res cx={490} cy={136} horiz={false} w={42} h={13} stroke={GOLD} />
          <line x1="490" y1="157" x2="490" y2="194" stroke={INK} strokeWidth={1.7} />
          <Sym x={474} y={140} main="R" sub="c" color={GOLD_INK} anchor="end" />

          {/* Output port Ro line */}
          <line x1="538" y1="54" x2="538" y2="210" stroke={GOLD} strokeDasharray="4 3" />
          <Txt x="538" y="48" size={10.5} color={GOLD_INK} bold anchor="middle">向左看 Ro</Txt>

          {/* RL */}
          <Dot x={582} y={80} />
          <line x1="582" y1="80" x2="582" y2="114" stroke={INK} strokeWidth={1.7} />
          <Res cx={582} cy={136} horiz={false} w={42} h={13} />
          <line x1="582" y1="157" x2="582" y2="194" stroke={INK} strokeWidth={1.7} />
          <Sym x={598} y={140} main="R" sub="L" />

          <Term x={634} y={80} stroke={GOLD} />
          <Term x={634} y={194} stroke={GOLD} />
          <Sym x={646} y={140} main="U" sub="o" color={GOLD_INK} />

          <rect x="42" y="214" width="600" height="24" fill={GOLD_SOFT} stroke={GOLD} strokeWidth={1.1} />
          <Txt x="342" y="230" size={11} color={GOLD_INK} bold anchor="middle">
            Ri = Rb ∥ rbe · Ro = Rc · Au = −β(Rc ∥ RL)/rbe · Aus = [Ri/(Rs+Ri)]·Au
          </Txt>
        </svg>
      );

    /* 13. 饱和失真与截止失真分析图 */
    case 'bjt_distortion':
      return (
        <svg viewBox="0 0 680 250" className="fdiag__svg" role="img" aria-label="直流交流负载线与饱和失真截止失真波形对比图">
          <DiagramDefs idPrefix="dist" />
          <rect x="0" y="0" width="680" height="250" fill={BG} />

          {/* Left: DC & AC load lines */}
          <Txt x="20" y="22" bold size={12.5}>直交流负载线与最大不失真摆幅</Txt>
          <rect x="56" y="44" width="24" height="154" fill={RED_SOFT} />
          <line x1="56" y1="198" x2="348" y2="198" stroke={INK} strokeWidth={1.6} markerEnd="url(#dist-arr-ink)" />
          <line x1="56" y1="204" x2="56" y2="34" stroke={INK} strokeWidth={1.6} markerEnd="url(#dist-arr-ink)" />
          <Sym x={352} y={202} main="u" sub="CE" />
          <Sym x={64} y={40} main="i" sub="C" />

          {/* DC load line (gentler slope -1/Rc) */}
          <line x1="56" y1="78" x2="314" y2="198" stroke={MUTED} strokeWidth={1.8} strokeDasharray="5 3" />
          <Txt x="276" y="168" size={10} color={MUTED}>直流负载线</Txt>

          {/* AC load line (steeper slope -1/R'L) passing through Q(168,130) */}
          <line x1="88" y1="48" x2="248" y2="198" stroke={GOLD} strokeWidth={2.5} />
          <Txt x="114" y="60" size={10.5} color={GOLD_INK} bold>交流负载线 (−1/R&apos;L)</Txt>

          {/* Q point */}
          <Dot x={168} y={130} r={5} fill={GOLD} />
          <line x1="168" y1="130" x2="168" y2="198" stroke={GOLD} strokeDasharray="3 3" />
          <Sym x={178} y={124} main="Q" color={GOLD_INK} />

          {/* Swing arrows left (UCEQ - UCES) and right (ICQ * R'L) */}
          <line x1="80" y1="214" x2="166" y2="214" stroke={RED} strokeWidth={1.6} markerStart="url(#dist-arr-red)" markerEnd="url(#dist-arr-red)" />
          <Txt x="123" y="232" size={10} color={RED} bold anchor="middle">UCEQ − UCES</Txt>
          <line x1="170" y1="214" x2="248" y2="214" stroke={GREEN} strokeWidth={1.6} markerStart="url(#dist-arr-green)" markerEnd="url(#dist-arr-green)" />
          <Txt x="209" y="232" size={10} color={GREEN} bold anchor="middle">ICQ·R&apos;L</Txt>

          <line x1="382" y1="18" x2="382" y2="232" stroke={LINE} strokeDasharray="4 4" />

          {/* Right: Top = Saturation clipping (bottom flat), Bottom = Cutoff clipping (top flat) */}
          <Txt x="402" y="22" bold size={12.5}>共射输出 uo 失真波形速判</Txt>

          {/* Saturation box */}
          <rect x="402" y="34" width="260" height="88" fill={RED_SOFT} stroke={RED} strokeWidth={1.2} />
          <Txt x="414" y="52" size={11.5} color={RED} bold>饱和失真：Q 点过高 → uo 负半周削底</Txt>
          <line x1="418" y1="84" x2="646" y2="84" stroke={LINE} strokeDasharray="3 3" />
          <path d="M 424 84 Q 450 52 476 84 L 488 102 L 516 102 L 528 84 Q 554 52 580 84 L 592 102 L 620 102 L 632 84" fill="none" stroke={RED} strokeWidth={2.4} />
          <Txt x="532" y="116" size={10} color={INK2} anchor="middle">消除：增大 Rb 或减小 Rc 以拉低 Q 点</Txt>

          {/* Cutoff box */}
          <rect x="402" y="138" width="260" height="88" fill={GOLD_SOFT} stroke={GOLD} strokeWidth={1.2} />
          <Txt x="414" y="156" size={11.5} color={GOLD_INK} bold>截止失真：Q 点过低 → uo 正半周削顶</Txt>
          <line x1="418" y1="188" x2="646" y2="188" stroke={LINE} strokeDasharray="3 3" />
          <path d="M 424 188 L 436 168 L 464 168 L 476 188 Q 502 218 528 188 L 540 168 L 568 168 L 580 188 Q 606 218 632 188" fill="none" stroke={GOLD} strokeWidth={2.4} />
          <Txt x="532" y="220" size={10} color={INK2} anchor="middle">消除：减小 Rb 以抬高静态电流 IBQ</Txt>
        </svg>
      );

    /* 14. FET 三类符号 + 转移特性 + 偏置回路 */
    case 'fet_three_types':
      return (
        <svg viewBox="0 0 680 250" className="fdiag__svg" role="img" aria-label="JFET、增强型与耗尽型 MOSFET 标准符号及转移特性平方律曲线">
          <DiagramDefs idPrefix="fet3" />
          <rect x="0" y="0" width="680" height="250" fill={BG} />

          {/* Left: Three standard symbols (E-MOS strictly 3 dashed segments!) */}
          <Txt x="18" y="22" bold size={12.5}>N 沟道三类场效应管标准符号</Txt>

          <JfetN cx={62} cy={76} />
          <Txt x="62" y="112" size={10.5} bold anchor="middle">N-JFET</Txt>
          <Txt x="62" y="126" size={9.5} color={INK2} anchor="middle">UGS(off) &lt; 0</Txt>

          <EMosN cx={162} cy={76} stroke={GOLD} />
          <Txt x="162" y="112" size={10.5} bold color={GOLD_INK} anchor="middle">N-增强型 E-MOS</Txt>
          <Txt x="162" y="126" size={9.5} color={GOLD_INK} anchor="middle">三段虚线 · UGS(th)&gt;0</Txt>

          <DMosN cx={266} cy={76} />
          <Txt x="266" y="112" size={10.5} bold anchor="middle">N-耗尽型 D-MOS</Txt>
          <Txt x="266" y="126" size={9.5} color={INK2} anchor="middle">实线沟道 · 可正可负</Txt>

          {/* Bottom-left: Divider-bias DC loop */}
          <rect x="18" y="142" width="292" height="94" fill={GOLD_SOFT} stroke={GOLD} strokeWidth={1.2} />
          <Txt x="164" y="162" size={11.5} color={GOLD_INK} bold anchor="middle">恒流放大区校验与分压偏置回路</Txt>
          <Txt x="164" y="182" size={11} color={INK} anchor="middle">UGSQ = [Rg1/(Rg1+Rg2)]·VDD − IDQ·Rs</Txt>
          <Txt x="164" y="201" size={11} color={INK} anchor="middle">UDSQ = VDD − IDQ(Rd + Rs)</Txt>
          <Txt x="164" y="222" size={10.5} color={RED} bold anchor="middle">必验恒流区：UDSQ ≥ UGSQ − UGS(off) 或 UGS(th)</Txt>

          <line x1="332" y1="18" x2="332" y2="234" stroke={LINE} strokeDasharray="4 4" />

          {/* Right: Transfer characteristic iD vs uGS for JFET/D-MOS and E-MOS */}
          <Txt x="352" y="22" bold size={12.5}>转移特性平方律与偏置直线交点</Txt>
          <line x1="358" y1="196" x2="656" y2="196" stroke={INK} strokeWidth={1.6} markerEnd="url(#fet3-arr-ink)" />
          <line x1="504" y1="212" x2="504" y2="38" stroke={INK} strokeWidth={1.6} markerEnd="url(#fet3-arr-ink)" />
          <Sym x={658} y={200} main="u" sub="GS" />
          <Sym x={512} y={46} main="i" sub="D" />

          {/* JFET / D-MOS curve (left of 0 to IDSS) */}
          <path d="M 398 196 Q 456 190 504 108" fill="none" stroke={INK} strokeWidth={2.3} />
          <Dot x={504} y={108} r={3.5} fill={INK} />
          <Sym x={512} y={112} main="I" sub="DSS" size={11} />
          <Sym x={398} y={214} main="U" sub="GS(off)" anchor="middle" size={10.5} />

          {/* E-MOS curve (right of UGS(th) > 0) */}
          <path d="M 548 196 Q 596 190 634 62" fill="none" stroke={GOLD} strokeWidth={2.5} />
          <Sym x={548} y={214} main="U" sub="GS(th)" color={GOLD_INK} anchor="middle" size={10.5} />
          <Txt x="614" y="76" size={10.5} color={GOLD_INK} bold anchor="end">E-MOS</Txt>
          <Txt x="444" y="132" size={10.5} color={INK2} bold anchor="end">JFET / D-MOS</Txt>

          {/* Bias load line intersecting JFET curve at Q */}
          <line x1="544" y1="196" x2="424" y2="76" stroke={RED} strokeWidth={1.7} strokeDasharray="5 3" />
          <Dot x={474} y={146} r={4.5} fill={RED} />
          <Txt x="466" y="142" size={11} color={RED} bold anchor="end">Q(UGSQ, IDQ)</Txt>
          <Txt x="544" y="232" size={10} color={RED} anchor="middle">偏置线斜率 −1/Rs</Txt>
        </svg>
      );

    default:
      return null;
  }
}
