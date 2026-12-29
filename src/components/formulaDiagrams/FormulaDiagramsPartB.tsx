import {
  BG,
  Bjt,
  Cap,
  ControlledCurrentSource,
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

export function renderPlatePartB(plateId: string) {
  switch (plateId) {
    /* 15. FET 小信号等效模型与带载 Au 变化 */
    case 'fet_ac_model':
      return (
        <svg viewBox="0 0 680 245" className="fdiag__svg" role="img" aria-label="场效应管低频小信号等效模型与输出端带载分压图">
          <DiagramDefs idPrefix="fetac" />
          <rect x="0" y="0" width="680" height="245" fill={BG} />

          {/* Left: FET small-signal model */}
          <Txt x="20" y="22" bold size={12.5}>场效应管微变等效模型 (共源带载)</Txt>
          <line x1="44" y1="186" x2="386" y2="186" stroke={INK} strokeWidth={1.8} />
          <Gnd x={208} y={186} />

          {/* Gate terminal G (open circuit to S) */}
          <Term x={48} y={84} stroke={GREEN} />
          <line x1="51" y1="84" x2="152" y2="84" stroke={INK} strokeWidth={1.7} />
          <Dot x={96} y={84} />
          <line x1="96" y1="84" x2="96" y2="112" stroke={INK} strokeWidth={1.6} />
          <Res cx={96} cy={132} horiz={false} w={38} h={12} />
          <line x1="96" y1="151" x2="96" y2="186" stroke={INK} strokeWidth={1.6} />
          <Sym x={82} y={136} main="R" sub="g" anchor="end" />

          {/* Open gate-source voltage u_gs */}
          <Term x={152} y={84} stroke={GOLD} />
          <Txt x="152" y="72" size={11} bold anchor="middle">G (开路)</Txt>
          <Txt x="152" y="102" color={GOLD_INK} bold anchor="middle">+</Txt>
          <Sym x={152} y={136} main="U" sub="gs" color={GOLD_INK} anchor="middle" />
          <Txt x="152" y="174" color={GOLD_INK} bold anchor="middle">−</Txt>
          <Txt x="208" y="178" size={11} bold anchor="middle">S</Txt>

          {/* Controlled current source gm Ugs */}
          <line x1="234" y1="84" x2="234" y2="116" stroke={RED} strokeWidth={1.7} />
          <ControlledCurrentSource cx={234} cy={132} dir="down" stroke={RED} />
          <line x1="234" y1="148" x2="234" y2="186" stroke={RED} strokeWidth={1.7} />
          <Sym x={224} y={104} main="g" sub="m" tail="·Ugs" color={RED} anchor="end" size={11} />
          <Txt x="234" y="72" size={11} bold anchor="middle">D</Txt>

          {/* Rd || RL */}
          <line x1="234" y1="84" x2="386" y2="84" stroke={INK} strokeWidth={1.7} />
          <Dot x={294} y={84} />
          <line x1="294" y1="84" x2="294" y2="112" stroke={INK} strokeWidth={1.7} />
          <Res cx={294} cy={132} horiz={false} w={38} h={12} stroke={GOLD} />
          <line x1="294" y1="151" x2="294" y2="186" stroke={INK} strokeWidth={1.7} />
          <Sym x={282} y={136} main="R" sub="d" color={GOLD_INK} anchor="end" />

          <Dot x={346} y={84} />
          <line x1="346" y1="84" x2="346" y2="112" stroke={INK} strokeWidth={1.7} />
          <Res cx={346} cy={132} horiz={false} w={38} h={12} />
          <line x1="346" y1="151" x2="346" y2="186" stroke={INK} strokeWidth={1.7} />
          <Sym x={360} y={136} main="R" sub="L" />

          <Term x={386} y={84} stroke={GOLD} />
          <Term x={386} y={186} stroke={GOLD} />
          <Sym x={396} y={138} main="U" sub="o" color={GOLD_INK} />

          <line x1="428" y1="18" x2="428" y2="230" stroke={LINE} strokeDasharray="4 4" />

          {/* Right: Output Thevenin load effect */}
          <Txt x="448" y="22" bold size={12.5}>通用带载输出分压模型</Txt>
          <circle cx="484" cy="126" r="18" fill={BG} stroke={GOLD} strokeWidth={1.8} />
          <Txt x="484" y="121" size={11} color={GOLD_INK} bold anchor="middle">+</Txt>
          <Txt x="484" y="138" size={11} color={GOLD_INK} bold anchor="middle">−</Txt>
          <Sym x={460} y={102} main="A" sub="u0" tail="·Ui" color={GOLD_INK} size={10.5} />

          <line x1="484" y1="78" x2="484" y2="108" stroke={INK} strokeWidth={1.7} />
          <line x1="484" y1="144" x2="484" y2="174" stroke={INK} strokeWidth={1.7} />
          <line x1="484" y1="78" x2="528" y2="78" stroke={INK} strokeWidth={1.7} />
          <Res cx={548} cy={78} w={38} h={12} stroke={RED} />
          <line x1="567" y1="78" x2="626" y2="78" stroke={INK} strokeWidth={1.7} />
          <Sym x={548} y={62} main="R" sub="o" color={RED} anchor="middle" />

          <line x1="604" y1="78" x2="604" y2="106" stroke={INK} strokeWidth={1.7} />
          <Res cx={604} cy={126} horiz={false} w={38} h={12} stroke={GREEN} />
          <line x1="604" y1="145" x2="604" y2="174" stroke={INK} strokeWidth={1.7} />
          <Dot x={604} y={78} />
          <Sym x={620} y={130} main="R" sub="L" color={GREEN} />

          <line x1="484" y1="174" x2="626" y2="174" stroke={INK} strokeWidth={1.7} />
          <Term x={626} y={78} />
          <Term x={626} y={174} />

          <rect x="446" y="194" width="216" height="40" fill={GOLD_SOFT} stroke={GOLD} strokeWidth={1.2} />
          <Txt x="554" y="212" size={11.5} color={GOLD_INK} bold anchor="middle">Au = [RL / (Ro + RL)] · Au0</Txt>
          <Txt x="554" y="227" size={10} color={INK2} anchor="middle">接上 RL 后，输出电阻分压使 |Au| 下降</Txt>
        </svg>
      );

    /* 16. 两级级联接口与级间负载 */
    case 'two_stage_cascade':
      return (
        <svg viewBox="0 0 680 235" className="fdiag__svg" role="img" aria-label="两级放大电路级联输入输出电阻与级间等效负载图">
          <DiagramDefs idPrefix="casc" />
          <rect x="0" y="0" width="680" height="235" fill={BG} />
          <Txt x="20" y="22" bold size={12.5}>两级放大电路级联端口与级间相互影响图</Txt>

          {/* Source */}
          <Term x={34} y={114} stroke={GREEN} />
          <line x1="37" y1="114" x2="96" y2="114" stroke={INK} strokeWidth={1.8} markerEnd="url(#casc-arr-ink)" />
          <Sym x={42} y={98} main="U" sub="i" color={GREEN} />
          <line x1="92" y1="62" x2="92" y2="176" stroke={GOLD} strokeDasharray="4 3" />
          <Txt x="92" y="54" size={10.5} color={GOLD_INK} bold anchor="middle">Ri = Ri1</Txt>

          {/* Stage 1 block */}
          <rect x="108" y="68" width="166" height="94" fill={GOLD_SOFT} stroke={GOLD} strokeWidth={1.8} />
          <Txt x="191" y="94" bold size={13} color={GOLD_INK} anchor="middle">第一级 A1 (如共射)</Txt>
          <Txt x="191" y="116" size={11} color={INK} anchor="middle">输入电阻 Ri1 · 输出电阻 Ro1</Txt>
          <Txt x="191" y="138" size={11} color={RED} bold anchor="middle">实际负载 R&apos;L1 = Rc1 ∥ Ri2</Txt>

          {/* Interstage coupling arrow */}
          <line x1="274" y1="114" x2="366" y2="114" stroke={RED} strokeWidth={2.2} markerEnd="url(#casc-arr-red)" />
          <rect x="284" y="64" width="76" height="36" fill={RED_SOFT} stroke={RED} strokeWidth={1.2} />
          <Txt x="322" y="80" size={10} color={RED} bold anchor="middle">级间关键</Txt>
          <Txt x="322" y="94" size={10} color={RED} anchor="middle">Ri2 并入前级</Txt>
          <Txt x="322" y="134" size={10.5} color={INK2} anchor="middle">Ro1 当后级内阻</Txt>

          {/* Stage 2 block */}
          <rect x="374" y="68" width="166" height="94" fill={GREEN_SOFT} stroke={GREEN} strokeWidth={1.8} />
          <Txt x="457" y="94" bold size={13} color={GREEN} anchor="middle">第二级 A2 (如共集)</Txt>
          <Txt x="457" y="116" size={11} color={INK} anchor="middle">输入电阻 Ri2 · 接负载 RL</Txt>
          <Txt x="457" y="138" size={11} color={GREEN} bold anchor="middle">Ro2 计入前级 Ro1</Txt>

          {/* Output port + RL */}
          <line x1="540" y1="114" x2="626" y2="114" stroke={INK} strokeWidth={1.8} />
          <line x1="564" y1="62" x2="564" y2="176" stroke={GOLD} strokeDasharray="4 3" />
          <Txt x="564" y="54" size={10.5} color={GOLD_INK} bold anchor="middle">Ro = Ro2</Txt>
          <Dot x={600} y={114} />
          <line x1="600" y1="114" x2="600" y2="132" stroke={INK} strokeWidth={1.7} />
          <Res cx={600} cy={148} horiz={false} w={32} h={12} />
          <Gnd x={600} y={164} />
          <Sym x={614} y={152} main="R" sub="L" />
          <Term x={636} y={114} stroke={GOLD} />
          <Sym x={644} y={118} main="U" sub="o" color={GOLD_INK} />

          {/* Summary bar */}
          <rect x="36" y="192" width="608" height="30" fill={BG} stroke={LINE} strokeWidth={1.4} />
          <Txt x="340" y="211" size={11.5} bold anchor="middle">
            总增益 Au = Au1 × Au2 · 算 Au1 时别忘并入 Ri2，共集末级算 Ro2 时别忘把 Ro1 代作信号源内阻
          </Txt>
        </svg>
      );

    /* 17. 阻容耦合 vs 直接耦合对比 */
    case 'coupling_compare':
      return (
        <svg viewBox="0 0 680 245" className="fdiag__svg" role="img" aria-label="阻容耦合与直接耦合电路结构、输出直流偏置与零漂对比">
          <DiagramDefs idPrefix="coup" />
          <rect x="0" y="0" width="680" height="245" fill={BG} />

          {/* Left: RC Coupling */}
          <rect x="14" y="14" width="314" height="218" fill={BG} stroke={GOLD} strokeWidth={1.5} />
          <Txt x="171" y="36" bold size={12.5} color={GOLD_INK} anchor="middle">阻容耦合 (电容 C 隔直通交)</Txt>
          <rect x="32" y="54" width="78" height="44" fill={GOLD_SOFT} stroke={INK} strokeWidth={1.5} />
          <Txt x="71" y="80" size={11.5} bold anchor="middle">第一级 A1</Txt>
          <line x1="110" y1="76" x2="146" y2="76" stroke={INK} strokeWidth={1.7} />
          <Cap cx={152} cy={76} horiz stroke={RED} />
          <line x1="158" y1="76" x2="196" y2="76" stroke={INK} strokeWidth={1.7} />
          <Sym x={152} y={60} main="C" color={RED} anchor="middle" />
          <rect x="196" y="54" width="78" height="44" fill={GOLD_SOFT} stroke={INK} strokeWidth={1.5} />
          <Txt x="235" y="80" size={11.5} bold anchor="middle">第二级 A2</Txt>
          <line x1="274" y1="76" x2="294" y2="76" stroke={INK} strokeWidth={1.7} />
          <Cap cx={298} cy={76} horiz stroke={RED} />
          <line x1="302" y1="76" x2="316" y2="76" stroke={INK} strokeWidth={1.7} />

          {/* RC Output waveform centered at 0V */}
          <line x1="46" y1="164" x2="296" y2="164" stroke={INK} strokeWidth={1.3} markerEnd="url(#coup-arr-ink)" />
          <line x1="64" y1="196" x2="64" y2="126" stroke={INK} strokeWidth={1.3} markerEnd="url(#coup-arr-ink)" />
          <path d="M 64 164 Q 90 132 116 164 T 168 164 T 220 164 T 272 164" fill="none" stroke={GOLD} strokeWidth={2.3} />
          <Txt x="171" y="124" size={11} color={GOLD_INK} bold anchor="middle">输出 uO = Δuo · 静态直流 UOQ = 0</Txt>
          <Txt x="171" y="216" size={10.5} color={INK2} anchor="middle">优点：Q点独立无零漂 · 缺点：低频受 XC 限制难集成</Txt>

          {/* Right: Direct Coupling */}
          <rect x="352" y="14" width="314" height="218" fill={BG} stroke={LINE} strokeWidth={1.5} />
          <Txt x="509" y="36" bold size={12.5} anchor="middle">直接耦合 (导线直连，通直流易集成)</Txt>
          <rect x="376" y="54" width="84" height="44" fill={GREEN_SOFT} stroke={INK} strokeWidth={1.5} />
          <Txt x="418" y="80" size={11.5} bold anchor="middle">第一级 A1</Txt>
          <line x1="460" y1="76" x2="544" y2="76" stroke={RED} strokeWidth={2.3} />
          <Txt x="502" y="66" size={10.5} color={RED} bold anchor="middle">直接相连</Txt>
          <rect x="544" y="54" width="84" height="44" fill={GREEN_SOFT} stroke={INK} strokeWidth={1.5} />
          <Txt x="586" y="80" size={11.5} bold anchor="middle">第二级 A2</Txt>
          <line x1="628" y1="76" x2="652" y2="76" stroke={INK} strokeWidth={1.7} />

          {/* Direct Output waveform lifted by UOQ + slow drift */}
          <line x1="384" y1="188" x2="638" y2="188" stroke={INK} strokeWidth={1.3} markerEnd="url(#coup-arr-ink)" />
          <line x1="400" y1="198" x2="400" y2="122" stroke={INK} strokeWidth={1.3} markerEnd="url(#coup-arr-ink)" />
          <line x1="400" y1="152" x2="626" y2="140" stroke={RED} strokeDasharray="4 3" strokeWidth={1.4} />
          <path d="M 400 152 Q 426 128 452 150 T 504 147 T 556 144 T 608 141" fill="none" stroke={GREEN} strokeWidth={2.3} />
          <Sym x={392} y={156} main="U" sub="OQ" color={RED} anchor="end" size={10.5} />
          <Txt x="524" y="124" size={11} color={RED} bold anchor="middle">单端 uO = UOQ + Δuo (含温漂，差分双端 UOQ=0)</Txt>
          <Txt x="509" y="216" size={10.5} color={INK2} anchor="middle">抑制零漂核心指标：KCMR = |Aud / Auc|</Txt>
        </svg>
      );

    /* 18. 理想运放模型、虚短/虚断与三大工作区 */
    case 'opamp_modes':
      return (
        <svg viewBox="0 0 680 245" className="fdiag__svg" role="img" aria-label="理想集成运放等效模型与线性区饱和区电压传输特性图">
          <DiagramDefs idPrefix="opm" />
          <rect x="0" y="0" width="680" height="245" fill={BG} />

          {/* Left: Op-amp port model */}
          <Txt x="20" y="22" bold size={12.5}>理想运放端口与虚短/虚断物理位置</Txt>
          <line x1="56" y1="88" x2="126" y2="88" stroke={INK} strokeWidth={1.8} />
          <line x1="56" y1="138" x2="126" y2="138" stroke={INK} strokeWidth={1.8} />
          <Term x={56} y={88} stroke={RED} />
          <Term x={56} y={138} stroke={GREEN} />
          <Sym x={44} y={92} main="u" sub="−" color={RED} anchor="end" />
          <Sym x={44} y={142} main="u" sub="+" color={GREEN} anchor="end" />

          {/* i- = 0, i+ = 0 */}
          <line x1="72" y1="76" x2="108" y2="76" stroke={RED} strokeWidth={1.5} markerEnd="url(#opm-arr-red)" />
          <Sym x={90} y={69} main="i" sub="−" tail=" = 0" color={RED} anchor="middle" size={11} />
          <line x1="72" y1="150" x2="108" y2="150" stroke={GREEN} strokeWidth={1.5} markerEnd="url(#opm-arr-green)" />
          <Sym x={90} y={166} main="i" sub="+" tail=" = 0" color={GREEN} anchor="middle" size={11} />

          {/* Dashed virtual short link between + and - */}
          <line x1="114" y1="88" x2="114" y2="138" stroke={GOLD} strokeWidth={2} strokeDasharray="3 3" />
          <Txt x="108" y="117" size={10} color={GOLD_INK} bold anchor="end">线性区 u+=u−</Txt>

          <OpAmp x={126} cy={113} w={74} h={76} minusTop label="Aod→∞" />
          <line x1="200" y1="113" x2="270" y2="113" stroke={INK} strokeWidth={1.8} />
          <Term x={270} y={113} stroke={GOLD} />
          <Sym x={280} y={117} main="u" sub="o" color={GOLD_INK} />

          <rect x="24" y="180" width="286" height="50" fill={GOLD_SOFT} stroke={GOLD} strokeWidth={1.2} />
          <Txt x="167" y="199" size={11} color={GOLD_INK} bold anchor="middle">虚断 (i+=i−=0)：rid→∞，全区恒成立</Txt>
          <Txt x="167" y="218" size={11} color={RED} bold anchor="middle">虚短 (u+=u−)：仅深度负反馈线性区成立</Txt>

          <line x1="336" y1="18" x2="336" y2="230" stroke={LINE} strokeDasharray="4 4" />

          {/* Right: Transfer curve (Linear vs +/- UOM saturation) */}
          <Txt x="356" y="22" bold size={12.5}>电压传输特性：线性区 vs 饱和区</Txt>
          <rect x="488" y="46" width="38" height="162" fill={GREEN_SOFT} />
          <line x1="358" y1="128" x2="656" y2="128" stroke={INK} strokeWidth={1.5} markerEnd="url(#opm-arr-ink)" />
          <line x1="507" y1="222" x2="507" y2="36" stroke={INK} strokeWidth={1.5} markerEnd="url(#opm-arr-ink)" />
          <Sym x={656} y={146} main="u" sub="+" tail=" − u−" anchor="end" size={11} />
          <Sym x={516} y={44} main="u" sub="o" />

          {/* Transfer polyline */}
          <polyline points="366,186 492,186 522,70 644,70" fill="none" stroke={INK} strokeWidth={2.7} />
          <line x1="498" y1="70" x2="516" y2="70" stroke={RED} strokeWidth={2} />
          <line x1="498" y1="186" x2="516" y2="186" stroke={RED} strokeWidth={2} />
          <Sym x={492} y={74} main="+U" sub="OM" color={RED} anchor="end" />
          <Sym x={522} y={190} main="−U" sub="OM" color={RED} />

          <Txt x="582" y="58" size={11} color={RED} bold anchor="middle">正饱和 (开环/正反馈)</Txt>
          <Txt x="424" y="206" size={11} color={RED} bold anchor="middle">负饱和 (开环/正反馈)</Txt>
          <Txt x="507" y="108" size={10.5} color={GREEN} bold anchor="middle">线性区</Txt>
          <Txt x="507" y="121" size={9.5} color={GREEN} anchor="middle">(负反馈)</Txt>
        </svg>
      );

    /* 19. 差分放大电路与差模/共模半电路 */
    case 'diff_amp_full':
      return (
        <svg viewBox="0 0 680 250" className="fdiag__svg" role="img" aria-label="长尾差分放大电路与差模共模半电路分解标注图">
          <DiagramDefs idPrefix="diff" />
          <rect x="0" y="0" width="680" height="250" fill={BG} />

          {/* Left: Full symmetric differential amplifier */}
          <Txt x="18" y="20" bold size={12.5}>长尾对称差分放大电路</Txt>
          <line x1="128" y1="36" x2="236" y2="36" stroke={INK} strokeWidth={1.8} />
          <Sym x={182} y={30} main="+V" sub="CC" color={RED} anchor="middle" size={11} />

          {/* Rc left & right */}
          <line x1="138" y1="36" x2="138" y2="48" stroke={INK} strokeWidth={1.6} />
          <Res cx={138} cy={64} horiz={false} w={30} h={11} stroke={GOLD} />
          <line x1="138" y1="79" x2="138" y2="96" stroke={INK} strokeWidth={1.6} />
          <Sym x={124} y={68} main="R" sub="c" color={GOLD_INK} anchor="end" size={11} />

          <line x1="226" y1="36" x2="226" y2="48" stroke={INK} strokeWidth={1.6} />
          <Res cx={226} cy={64} horiz={false} w={30} h={11} stroke={GOLD} />
          <line x1="226" y1="79" x2="226" y2="96" stroke={INK} strokeWidth={1.6} />
          <Sym x={240} y={68} main="R" sub="c" color={GOLD_INK} size={11} />

          {/* Output uO between C1 and C2 */}
          <Dot x={138} y={88} fill={GOLD} />
          <Dot x={226} y={88} fill={GOLD} />
          <Txt x="182" y="84" size={11} color={GOLD_INK} bold anchor="middle">+ uO −</Txt>
          <line x1="146" y1="88" x2="218" y2="88" stroke={GOLD} strokeDasharray="3 2" />

          {/* Two symmetric BJTs T1 & T2 */}
          <Bjt cx={126} cy={118} />
          <Bjt cx={238} cy={118} mirror />
          <Txt x="94" y="102" size={10.5} bold>T1</Txt>
          <Txt x="268" y="102" size={10.5} bold anchor="end">T2</Txt>

          {/* Inputs uI1, uI2 through Rb */}
          <Term x={46} y={118} stroke={GREEN} />
          <line x1="49" y1="118" x2="66" y2="118" stroke={INK} strokeWidth={1.6} />
          <Res cx={82} cy={118} w={30} h={10} />
          <line x1="97" y1="118" x2="106" y2="118" stroke={INK} strokeWidth={1.6} />
          <Sym x={38} y={122} main="u" sub="I1" color={GREEN} anchor="end" />
          <Sym x={82} y={108} main="R" sub="b" anchor="middle" size={10} />

          <Term x={318} y={118} stroke={GREEN} />
          <line x1="298" y1="118" x2="315" y2="118" stroke={INK} strokeWidth={1.6} />
          <Res cx={282} cy={118} w={30} h={10} />
          <line x1="258" y1="118" x2="267" y2="118" stroke={INK} strokeWidth={1.6} />
          <Sym x={324} y={122} main="u" sub="I2" color={GREEN} />
          <Sym x={282} y={108} main="R" sub="b" anchor="middle" size={10} />

          {/* Common emitter tail Re to -VEE */}
          <polyline points="138,140 138,158 226,158 226,140" fill="none" stroke={INK} strokeWidth={1.7} />
          <Dot x={182} y={158} fill={RED} r={3.5} />
          <line x1="182" y1="158" x2="182" y2="174" stroke={INK} strokeWidth={1.7} />
          <Res cx={182} cy={192} horiz={false} w={34} h={13} stroke={RED} />
          <line x1="182" y1="209" x2="182" y2="226" stroke={INK} strokeWidth={1.7} />
          <Sym x={198} y={196} main="R" sub="e" color={RED} />
          <Sym x={182} y={242} main="−V" sub="EE" color={INK2} anchor="middle" size={11} />

          <line x1="358" y1="16" x2="358" y2="236" stroke={LINE} strokeDasharray="4 4" />

          {/* Right-top: Differential half-circuit (virtual ground!) */}
          <rect x="376" y="18" width="288" height="100" fill={GREEN_SOFT} stroke={GREEN} strokeWidth={1.3} />
          <Txt x="388" y="38" bold size={12} color={GREEN}>差模半电路 (uI1 = +uId/2, uI2 = −uId/2)</Txt>
          <Txt x="388" y="59" size={11} color={INK}>• 两管电流等大反向：ΔiRe,d = ΔiE1 + ΔiE2 = 0</Txt>
          <Txt x="388" y="79" size={11} color={GREEN} bold>• 公共尾点交流虚地 → Re 短路不起负反馈</Txt>
          <Txt x="388" y="99" size={11} color={INK}>• 负载等效 RL/2 (双端) · Rid = 2(Rb + rbe)</Txt>

          {/* Right-bottom: Common-mode half-circuit (2Re!) */}
          <rect x="376" y="132" width="288" height="100" fill={RED_SOFT} stroke={RED} strokeWidth={1.3} />
          <Txt x="388" y="152" bold size={12} color={RED}>共模半电路 (uI1 = uI2 = uIc)</Txt>
          <Txt x="388" y="173" size={11} color={INK}>• 两管电流同相叠加：ΔiRe,c = 2·ΔiE1</Txt>
          <Txt x="388" y="193" size={11} color={RED} bold>• 半电路射极串联 2Re → 强共模负反馈压低 Auc</Txt>
          <Txt x="388" y="213" size={11} color={INK}>• 双端输出对称相减：Auc = 0 · KCMR → ∞</Txt>
        </svg>
      );

    /* 20. 负反馈闭环框图与串并联净输入 */
    case 'fb_block_net':
      return (
        <svg viewBox="0 0 680 245" className="fdiag__svg" role="img" aria-label="负反馈基本框图与串并联净输入量对照图">
          <DiagramDefs idPrefix="fblk" />
          <rect x="0" y="0" width="680" height="245" fill={BG} />

          {/* Top: Classic closed-loop block diagram */}
          <Txt x="20" y="22" bold size={12.5}>负反馈系统闭环框图与深度负反馈近似</Txt>
          {/* Input Xi -> Summing circle */}
          <line x1="38" y1="68" x2="112" y2="68" stroke={GREEN} strokeWidth={2} markerEnd="url(#fblk-arr-green)" />
          <Sym x={68} y={58} main="X" sub="i" color={GREEN} anchor="middle" />
          <circle cx="130" cy="68" r="15" fill={BG} stroke={INK} strokeWidth={1.8} />
          <Txt x="121" y="64" size={12} color={GREEN} bold>+</Txt>
          <Txt x="131" y="80" size={13} color={RED} bold>−</Txt>

          {/* Xd -> A block */}
          <line x1="145" y1="68" x2="236" y2="68" stroke={GOLD} strokeWidth={2} markerEnd="url(#fblk-arr-gold)" />
          <Sym x={190} y={58} main="X" sub="d" tail=" = Xi − Xf" color={GOLD_INK} anchor="middle" />
          <rect x="242" y="44" width="112" height="48" fill={GOLD_SOFT} stroke={GOLD} strokeWidth={1.8} />
          <Txt x="298" y="73" bold size={14} color={GOLD_INK} anchor="middle">基本放大 A</Txt>

          {/* Xo output */}
          <line x1="354" y1="68" x2="460" y2="68" stroke={INK} strokeWidth={2} markerEnd="url(#fblk-arr-ink)" />
          <Sym x={428} y={58} main="X" sub="o" anchor="middle" />
          <Dot x={402} y={68} fill={RED} r={3.5} />

          {/* Feedback path F */}
          <polyline points="402,68 402,134 354,134" fill="none" stroke={RED} strokeWidth={1.9} markerEnd="url(#fblk-arr-red)" />
          <rect x="242" y="110" width="112" height="48" fill={RED_SOFT} stroke={RED} strokeWidth={1.8} />
          <Txt x="298" y="139" bold size={14} color={RED} anchor="middle">反馈网络 F</Txt>
          <polyline points="242,134 130,134 130,86" fill="none" stroke={RED} strokeWidth={1.9} markerEnd="url(#fblk-arr-red)" />
          <Sym x={182} y={125} main="X" sub="f" tail=" = F·Xo" color={RED} anchor="middle" />

          {/* Right side summary box */}
          <rect x="484" y="38" width="180" height="122" fill={GOLD_SOFT} stroke={GOLD} strokeWidth={1.3} />
          <Txt x="574" y="60" bold size={12} color={GOLD_INK} anchor="middle">深度负反馈核心近似</Txt>
          <Txt x="574" y="84" size={11.5} color={INK} anchor="middle">|1 + AF| ≫ 1</Txt>
          <Txt x="574" y="106" size={12} color={RED} bold anchor="middle">Xd ≈ 0 → Xi ≈ Xf</Txt>
          <Txt x="574" y="128" size={12.5} color={GOLD_INK} bold anchor="middle">Af = A/(1+AF) ≈ 1/F</Txt>
          <Txt x="574" y="148" size={10} color={INK2} anchor="middle">闭环增益仅取决于反馈网络</Txt>

          {/* Bottom: Series vs Shunt net input mapping */}
          <rect x="20" y="176" width="312" height="56" fill={GREEN_SOFT} stroke={GREEN} strokeWidth={1.2} />
          <Txt x="176" y="196" bold size={11.5} color={GREEN} anchor="middle">串联负反馈：净输入电压 uid = ui − uf</Txt>
          <Txt x="176" y="216" size={11} color={INK} anchor="middle">运放 u+ − u− · BJT ube · FET ugs (深度时 ui ≈ uf)</Txt>

          <rect x="348" y="176" width="316" height="56" fill={RED_SOFT} stroke={RED} strokeWidth={1.2} />
          <Txt x="506" y="196" bold size={11.5} color={RED} anchor="middle">并联负反馈：净输入电流 iid = ii − if</Txt>
          <Txt x="506" y="216" size={11} color={INK} anchor="middle">运放 i− / i+ · BJT ib / ie · FET ig (深度时 ii ≈ if)</Txt>
        </svg>
      );

    /* 21. 瞬时极性与反馈组态四步判别图 */
    case 'fb_polarity_topo':
      return (
        <svg viewBox="0 0 680 245" className="fdiag__svg" role="img" aria-label="瞬时极性法与电压电流、串联并联负反馈组态判别图">
          <DiagramDefs idPrefix="fbtop" />
          <rect x="0" y="0" width="680" height="245" fill={BG} />

          {/* Left panel: Input side Series vs Shunt */}
          <rect x="14" y="14" width="316" height="218" fill={BG} stroke={GOLD} strokeWidth={1.5} />
          <Txt x="172" y="35" bold size={12.5} color={GOLD_INK} anchor="middle">输入端判别：串联 vs 并联</Txt>

          {/* Top sub: Series (different pins) */}
          <rect x="28" y="48" width="288" height="80" fill={GOLD_SOFT} stroke={GOLD} strokeWidth={1.1} />
          <Txt x="40" y="66" bold size={11.5} color={GOLD_INK}>① 串联反馈：输入与反馈接不同引脚</Txt>
          <OpAmp x={136} cy={96} w={42} h={42} minusTop={false} />
          <line x1="68" y1="86" x2="136" y2="86" stroke={GREEN} strokeWidth={1.8} />
          <Sym x={56} y={90} main="u" sub="i" color={GREEN} anchor="end" />
          <Txt x="102" y="80" size={10} color={GREEN} bold>⊕ 同相端</Txt>
          <line x1="68" y1="106" x2="136" y2="106" stroke={RED} strokeWidth={1.8} />
          <Sym x={56} y={110} main="u" sub="f" color={RED} anchor="end" />
          <Txt x="102" y="121" size={10} color={RED} bold>⊕ 反相端</Txt>
          <Txt x="248" y="94" size={10.5} color={INK} anchor="middle">uid = ui − uf</Txt>
          <Txt x="248" y="110" size={10} color={RED} bold anchor="middle">净输入减小→负反馈</Txt>

          {/* Bottom sub: Shunt (same node) */}
          <rect x="28" y="138" width="288" height="82" fill={GREEN_SOFT} stroke={GREEN} strokeWidth={1.1} />
          <Txt x="40" y="156" bold size={11.5} color={GREEN}>② 并联反馈：输入与反馈汇于同一节点</Txt>
          <OpAmp x={152} cy={188} w={42} h={42} minusTop />
          <line x1="56" y1="178" x2="152" y2="178" stroke={GREEN} strokeWidth={1.8} />
          <Dot x={112} y={178} fill={RED} r={4} />
          <polyline points="112,212 112,178" fill="none" stroke={RED} strokeWidth={1.8} />
          <Sym x={66} y={172} main="i" sub="i" color={GREEN} />
          <Sym x={122} y={208} main="i" sub="f" color={RED} />
          <Txt x="252" y="184" size={10.5} color={INK} anchor="middle">iid = ii − if</Txt>
          <Txt x="252" y="200" size={10} color={GREEN} bold anchor="middle">节点分流→负反馈</Txt>

          {/* Right panel: Output side Voltage vs Current */}
          <rect x="350" y="14" width="316" height="218" fill={BG} stroke={RED} strokeWidth={1.5} />
          <Txt x="508" y="35" bold size={12.5} color={RED} anchor="middle">输出端判别：令 uo = 0 (输出短路法)</Txt>

          {/* Top sub: Voltage feedback */}
          <rect x="364" y="48" width="288" height="80" fill={RED_SOFT} stroke={RED} strokeWidth={1.1} />
          <Txt x="376" y="66" bold size={11.5} color={RED}>① 电压反馈：反馈网络直接连输出端 uo</Txt>
          <line x1="392" y1="96" x2="514" y2="96" stroke={INK} strokeWidth={1.8} />
          <Dot x={464} y={96} fill={RED} r={4} />
          <line x1="464" y1="96" x2="464" y2="122" stroke={RED} strokeWidth={1.8} />
          <Term x={514} y={96} />
          <Sym x={524} y={100} main="u" sub="o" tail=" = 0" color={RED} />
          <Txt x="434" y="116" size={10} color={RED} anchor="end">接反馈网</Txt>
          <Txt x="602" y="94" size={10.5} color={INK} anchor="middle">短路后 Xf = 0</Txt>
          <Txt x="602" y="110" size={10} color={RED} bold anchor="middle">稳定输出电压 uo</Txt>

          {/* Bottom sub: Current feedback */}
          <rect x="364" y="138" width="288" height="82" fill={GOLD_SOFT} stroke={GOLD} strokeWidth={1.1} />
          <Txt x="376" y="156" bold size={11.5} color={GOLD_INK}>② 电流反馈：经负载后由采样电阻引出</Txt>
          <line x1="392" y1="176" x2="432" y2="176" stroke={INK} strokeWidth={1.7} />
          <Res cx={454} cy={176} w={42} h={12} />
          <Sym x={454} y={166} main="R" sub="L" anchor="middle" size={10} />
          <line x1="475" y1="176" x2="516" y2="176" stroke={INK} strokeWidth={1.7} />
          <Dot x={494} y={176} fill={GOLD} r={4} />
          <line x1="494" y1="176" x2="494" y2="192" stroke={INK} strokeWidth={1.7} />
          <Res cx={494} cy={202} horiz={false} w={20} h={10} stroke={GOLD} />
          <line x1="494" y1="176" x2="424" y2="206" stroke={RED} strokeWidth={1.6} strokeDasharray="3 2" />
          <Sym x={512} y={206} main="R" sub="f" color={GOLD_INK} size={10} />
          <Txt x="596" y="182" size={10.5} color={INK} anchor="middle">短路 RL 仍有 io</Txt>
          <Txt x="596" y="198" size={10} color={GOLD_INK} bold anchor="middle">Xf ≠ 0 · 稳输出电流</Txt>
        </svg>
      );

    /* 22. 四种组态 Ri/Ro 与环路外电阻分界 */
    case 'fb_ri_ro':
      return (
        <svg viewBox="0 0 680 245" className="fdiag__svg" role="img" aria-label="四种负反馈对输入输出电阻的影响与环外电阻分界示意图">
          <DiagramDefs idPrefix="fbro" />
          <rect x="0" y="0" width="680" height="245" fill={BG} />

          {/* Left: 2x2 Quadrant table */}
          <Txt x="20" y="22" bold size={12.5}>环路内部端口电阻变化规律</Txt>
          <rect x="20" y="34" width="152" height="90" fill={GREEN_SOFT} stroke={GREEN} strokeWidth={1.3} />
          <Txt x="96" y="56" bold size={12} color={GREEN} anchor="middle">串联负反馈 (输入)</Txt>
          <Txt x="96" y="80" bold size={12} anchor="middle">Rif = (1+AF)·Ri</Txt>
          <Txt x="96" y="104" size={11} color={GREEN} bold anchor="middle">增大 → 深度趋 ∞</Txt>

          <rect x="180" y="34" width="152" height="90" fill={RED_SOFT} stroke={RED} strokeWidth={1.3} />
          <Txt x="256" y="56" bold size={12} color={RED} anchor="middle">并联负反馈 (输入)</Txt>
          <Txt x="256" y="80" bold size={12} anchor="middle">Rif = Ri / (1+AF)</Txt>
          <Txt x="256" y="104" size={11} color={RED} bold anchor="middle">减小 → 深度趋 0</Txt>

          <rect x="20" y="134" width="152" height="92" fill={RED_SOFT} stroke={RED} strokeWidth={1.3} />
          <Txt x="96" y="156" bold size={12} color={RED} anchor="middle">电压负反馈 (输出)</Txt>
          <Txt x="96" y="180" bold size={12} anchor="middle">Rof = Ro / (1+AF)</Txt>
          <Txt x="96" y="204" size={11} color={RED} bold anchor="middle">减小 → 深度趋 0</Txt>

          <rect x="180" y="134" width="152" height="92" fill={GREEN_SOFT} stroke={GREEN} strokeWidth={1.3} />
          <Txt x="256" y="156" bold size={12} color={GREEN} anchor="middle">电流负反馈 (输出)</Txt>
          <Txt x="256" y="180" bold size={12} anchor="middle">Rof = (1+AF)·Ro</Txt>
          <Txt x="256" y="204" size={11} color={GREEN} bold anchor="middle">增大 → 深度趋 ∞</Txt>

          <line x1="352" y1="18" x2="352" y2="230" stroke={LINE} strokeDasharray="4 4" />

          {/* Right: External resistors Rs / Rb boundary (MOST COMMON EXAM TRAP!) */}
          <Txt x="372" y="22" bold size={12.5} color={RED}>高频易错：环路外电阻 Rs / Rb 分界线</Txt>

          {/* Case 1: Shunt + external series Rs */}
          <rect x="372" y="38" width="290" height="86" fill={BG} stroke={GOLD} strokeWidth={1.4} />
          <Txt x="384" y="56" bold size={11.5} color={GOLD_INK}>并联负反馈 + 环外串联 Rs (如反相比例)</Txt>
          <Term x={392} y={88} />
          <line x1="395" y1="88" x2="414" y2="88" stroke={INK} strokeWidth={1.7} />
          <Res cx={434} cy={88} w={38} h={12} stroke={RED} />
          <Sym x={434} y={74} main="R" sub="s" color={RED} anchor="middle" />
          <line x1="453" y1="88" x2="496" y2="88" stroke={INK} strokeWidth={1.7} />
          <line x1="478" y1="64" x2="478" y2="112" stroke={GOLD} strokeDasharray="3 3" strokeWidth={1.5} />
          <rect x="496" y="72" width="66" height="32" fill={RED_SOFT} stroke={RED} strokeWidth={1.4} />
          <Txt x="529" y="92" size={10.5} color={RED} bold anchor="middle">Rif → 0</Txt>
          <Txt x="616" y="84" size={11} bold anchor="middle">Ri = Rs + Rif</Txt>
          <Txt x="616" y="102" size={11.5} color={RED} bold anchor="middle">≈ Rs (≠ 0!)</Txt>

          {/* Case 2: Series + external parallel Rb */}
          <rect x="372" y="138" width="290" height="88" fill={BG} stroke={GOLD} strokeWidth={1.4} />
          <Txt x="384" y="156" bold size={11.5} color={GOLD_INK}>串联负反馈 + 环外并联 Rb (如偏置电阻)</Txt>
          <Term x={392} y={182} />
          <line x1="395" y1="182" x2="496" y2="182" stroke={INK} strokeWidth={1.7} />
          <Dot x={432} y={182} />
          <line x1="432" y1="182" x2="432" y2="192" stroke={INK} strokeWidth={1.6} />
          <Res cx={432} cy={204} horiz={false} w={20} h={10} stroke={RED} />
          <Sym x={416} y={208} main="R" sub="b" color={RED} anchor="end" size={10.5} />
          <line x1="474" y1="162" x2="474" y2="218" stroke={GOLD} strokeDasharray="3 3" strokeWidth={1.5} />
          <rect x="496" y="168" width="66" height="32" fill={GREEN_SOFT} stroke={GREEN} strokeWidth={1.4} />
          <Txt x="529" y="188" size={10.5} color={GREEN} bold anchor="middle">Rif → ∞</Txt>
          <Txt x="616" y="182" size={11} bold anchor="middle">Ri = Rb ∥ Rif</Txt>
          <Txt x="616" y="200" size={11.5} color={RED} bold anchor="middle">≈ Rb (≠ ∞!)</Txt>
        </svg>
      );

    /* 23. 四种组态深度负反馈典型电路四宫格 */
    case 'fb_four_circuits':
      return (
        <svg viewBox="0 0 680 265" className="fdiag__svg" role="img" aria-label="电压串联、电压并联、电流串联与电流并联四种深度负反馈典型电路标注">
          <DiagramDefs idPrefix="fb4" />
          <rect x="0" y="0" width="680" height="265" fill={BG} />

          {/* 1. Voltage Series */}
          <rect x="12" y="10" width="322" height="118" fill={BG} stroke={GOLD} strokeWidth={1.4} />
          <Txt x="24" y="28" bold size={11.5} color={GOLD_INK}>① 电压串联：Auf = 1 + Rf/R1 (同相比例)</Txt>
          <OpAmp x={118} cy={70} w={44} h={42} minusTop={false} />
          <line x1="46" y1="60" x2="118" y2="60" stroke={GREEN} strokeWidth={1.7} />
          <Sym x={38} y={64} main="u" sub="i" color={GREEN} anchor="end" />
          <line x1="162" y1="70" x2="226" y2="70" stroke={INK} strokeWidth={1.7} />
          <Sym x={234} y={74} main="u" sub="o" color={GOLD_INK} />
          <Dot x={198} y={70} />
          <polyline points="198,70 198,108 164,108" fill="none" stroke={RED} strokeWidth={1.6} />
          <Res cx={146} cy={108} w={34} h={10} stroke={RED} />
          <Sym x={146} y={123} main="R" sub="f" color={RED} anchor="middle" size={10} />
          <polyline points="129,108 98,108 98,80 118,80" fill="none" stroke={RED} strokeWidth={1.6} />
          <Dot x={98} y={108} />
          <Res cx={68} cy={108} w={30} h={10} />
          <line x1="83" y1="108" x2="98" y2="108" stroke={INK} strokeWidth={1.5} />
          <line x1="42" y1="108" x2="53" y2="108" stroke={INK} strokeWidth={1.5} />
          <Sym x={68} y={123} main="R" sub="1" anchor="middle" size={10} />
          <Txt x="284" y="64" size={10.5} color={RED} bold anchor="middle">Fuu = uf/uo</Txt>
          <Txt x="284" y="84" size={10.5} color={INK2} anchor="middle">= R1/(R1+Rf)</Txt>

          {/* 2. Voltage Shunt */}
          <rect x="346" y="10" width="322" height="118" fill={BG} stroke={LINE} strokeWidth={1.4} />
          <Txt x="358" y="28" bold size={11.5} color={INK}>② 电压并联：Ausf = −Rf/Rs (反相比例)</Txt>
          <OpAmp x={464} cy={78} w={44} h={42} minusTop />
          <line x1="366" y1="68" x2="394" y2="68" stroke={GREEN} strokeWidth={1.7} />
          <Res cx={412} cy={68} w={34} h={10} stroke={GREEN} />
          <line x1="429" y1="68" x2="464" y2="68" stroke={INK} strokeWidth={1.7} />
          <Sym x={360} y={72} main="u" sub="s" color={GREEN} anchor="end" />
          <Sym x={412} y={58} main="R" sub="s" color={GREEN} anchor="middle" size={10} />
          <Dot x={446} y={68} fill={RED} />
          <polyline points="446,68 446,44 470,44" fill="none" stroke={RED} strokeWidth={1.6} />
          <Res cx={488} cy={44} w={34} h={10} stroke={RED} />
          <Sym x={488} y={36} main="R" sub="f" color={RED} anchor="middle" size={10} />
          <polyline points="505,44 534,44 534,78 508,78" fill="none" stroke={RED} strokeWidth={1.6} />
          <line x1="534" y1="78" x2="558" y2="78" stroke={INK} strokeWidth={1.7} />
          <Sym x={564} y={82} main="u" sub="o" color={GOLD_INK} />
          <polyline points="464,88 446,88 446,104" fill="none" stroke={INK} strokeWidth={1.5} />
          <Gnd x={446} y={104} />
          <Txt x="618" y="64" size={10.5} color={RED} bold anchor="middle">Fiu = −1/Rf</Txt>
          <Txt x="618" y="84" size={10.5} color={INK2} anchor="middle">Ruf ≈ −Rf</Txt>

          {/* 3. Current Series */}
          <rect x="12" y="138" width="322" height="118" fill={BG} stroke={LINE} strokeWidth={1.4} />
          <Txt x="24" y="156" bold size={11.5} color={INK}>③ 电流串联：Guf = io/ui ≈ 1/Re</Txt>
          <OpAmp x={118} cy={196} w={44} h={42} minusTop={false} />
          <line x1="46" y1="186" x2="118" y2="186" stroke={GREEN} strokeWidth={1.7} />
          <Sym x={38} y={190} main="u" sub="i" color={GREEN} anchor="end" />
          <line x1="162" y1="196" x2="184" y2="196" stroke={INK} strokeWidth={1.7} />
          <Res cx={202} cy={196} w={34} h={10} />
          <Sym x={202} y={186} main="R" sub="L" anchor="middle" size={10} />
          <line x1="219" y1="196" x2="236" y2="196" stroke={INK} strokeWidth={1.7} />
          <line x1="236" y1="196" x2="236" y2="212" stroke={INK} strokeWidth={1.6} />
          <Res cx={236} cy={224} horiz={false} w={22} h={10} stroke={RED} />
          <Sym x={252} y={228} main="R" sub="e" color={RED} size={10} />
          <polyline points="236,204 100,204 100,206 118,206" fill="none" stroke={RED} strokeWidth={1.6} strokeDasharray="3 2" />
          <Txt x="292" y="188" size={10.5} color={RED} bold anchor="middle">Fui = Re</Txt>
          <Txt x="292" y="206" size={10.5} color={INK2} anchor="middle">io ≈ ui / Re</Txt>
          <Txt x="292" y="224" size={10} color={GOLD_INK} anchor="middle">Auf = −RL/Re</Txt>

          {/* 4. Current Shunt */}
          <rect x="346" y="138" width="322" height="118" fill={BG} stroke={LINE} strokeWidth={1.4} />
          <Txt x="358" y="156" bold size={11.5} color={INK}>④ 电流并联：Aif = io/ii ≈ 1 + Rf/Re</Txt>
          <OpAmp x={456} cy={202} w={42} h={40} minusTop />
          <line x1="366" y1="192" x2="456" y2="192" stroke={GREEN} strokeWidth={1.7} />
          <Sym x={378} y={185} main="i" sub="i" color={GREEN} />
          <line x1="498" y1="202" x2="520" y2="202" stroke={INK} strokeWidth={1.7} />
          <Res cx={538} cy={202} w={30} h={10} />
          <Sym x={538} y={192} main="R" sub="L" anchor="middle" size={10} />
          <line x1="553" y1="202" x2="570" y2="202" stroke={INK} strokeWidth={1.7} />
          <Res cx={570} cy={226} horiz={false} w={20} h={10} stroke={RED} />
          <line x1="570" y1="202" x2="570" y2="216" stroke={INK} strokeWidth={1.6} />
          <Sym x={584} y={230} main="R" sub="e" color={RED} size={10} />
          <polyline points="570,202 570,172 496,172" fill="none" stroke={RED} strokeWidth={1.6} />
          <Res cx={478} cy={172} w={32} h={10} stroke={RED} />
          <Sym x={478} y={164} main="R" sub="f" color={RED} anchor="middle" size={10} />
          <polyline points="462,172 426,172 426,192" fill="none" stroke={RED} strokeWidth={1.6} />
          <Dot x={426} y={192} fill={RED} />
          <Txt x="626" y="188" size={10.5} color={RED} bold anchor="middle">Fii = Re/(Re+Rf)</Txt>
          <Txt x="626" y="208" size={10.5} color={INK2} anchor="middle">Aif ≈ 1 + Rf/Re</Txt>
        </svg>
      );

    /* 24. 多级运放级联大环级间负反馈 */
    case 'fb_multistage':
      return (
        <svg viewBox="0 0 680 245" className="fdiag__svg" role="img" aria-label="双运放级联大环级间负反馈瞬时极性链与估算图">
          <DiagramDefs idPrefix="fbms" />
          <rect x="0" y="0" width="680" height="245" fill={BG} />
          <Txt x="20" y="22" bold size={12.5}>多级运放级联大环级间负反馈 (电压并联示例)</Txt>

          {/* Input Rs -> A1(-) */}
          <Term x={40} y={118} stroke={GREEN} />
          <Sym x={30} y={122} main="u" sub="s" color={GREEN} anchor="end" />
          <line x1="43" y1="118" x2="72" y2="118" stroke={INK} strokeWidth={1.8} />
          <Res cx={92} cy={118} w={38} h={13} stroke={GREEN} />
          <Sym x={92} y={102} main="R" sub="s" color={GREEN} anchor="middle" />
          <line x1="111" y1="118" x2="188" y2="118" stroke={INK} strokeWidth={1.8} />
          <Dot x={150} y={118} fill={RED} r={3.8} />
          <line x1="118" y1="108" x2="142" y2="108" stroke={GREEN} strokeWidth={1.6} markerEnd="url(#fbms-arr-green)" />
          <Sym x={130} y={100} main="i" sub="i" color={GREEN} anchor="middle" />

          {/* Polarity badge at A1(-) */}
          <circle cx="172" cy="100" r="9" fill={GREEN_SOFT} stroke={GREEN} strokeWidth={1.3} />
          <Txt x="172" y="104" size={11} color={GREEN} bold anchor="middle">+</Txt>

          {/* OpAmp A1 */}
          <OpAmp x={188} cy={131} w={58} h={52} minusTop label="A1" />
          <polyline points="188,144 166,144 166,168" fill="none" stroke={INK} strokeWidth={1.6} />
          <Gnd x={166} y={168} />

          {/* Interstage connection A1 -> A2 */}
          <line x1="246" y1="131" x2="364" y2="131" stroke={INK} strokeWidth={1.8} />
          <circle cx="272" cy="113" r="9" fill={RED_SOFT} stroke={RED} strokeWidth={1.3} />
          <Txt x="272" y="117" size={12} color={RED} bold anchor="middle">−</Txt>
          <Res cx={314} cy={131} w={36} h={12} />
          <Sym x={314} y={116} main="R" sub="2" anchor="middle" size={10.5} />

          {/* OpAmp A2 (non-inverting -> preserves polarity -) */}
          <OpAmp x={364} cy={144} w={58} h={52} minusTop={false} label="A2" />
          <polyline points="364,157 344,157 344,178" fill="none" stroke={INK} strokeWidth={1.6} />
          <Gnd x={344} y={178} />

          {/* Output uo */}
          <line x1="422" y1="144" x2="532" y2="144" stroke={INK} strokeWidth={1.8} />
          <circle cx="448" cy="126" r="9" fill={RED_SOFT} stroke={RED} strokeWidth={1.3} />
          <Txt x="448" y="130" size={12} color={RED} bold anchor="middle">−</Txt>
          <Dot x={486} y={144} fill={RED} r={3.8} />
          <Term x={532} y={144} stroke={GOLD} />
          <Sym x={542} y={148} main="u" sub="o" color={GOLD_INK} />

          {/* Big Inter-stage Feedback loop Rf from uo back to A1(-) */}
          <polyline points="486,144 486,58 342,58" fill="none" stroke={RED} strokeWidth={2} />
          <Res cx={314} cy={58} w={54} h={14} stroke={RED} />
          <Sym x={314} y={44} main="R" sub="f" tail=" (大环级间反馈)" color={RED} anchor="middle" />
          <polyline points="287,58 150,58 150,118" fill="none" stroke={RED} strokeWidth={2} markerEnd="url(#fbms-arr-red)" />
          <Sym x={162} y={76} main="i" sub="f" color={RED} />

          {/* Right summary box */}
          <rect x="562" y="42" width="106" height="148" fill={GOLD_SOFT} stroke={GOLD} strokeWidth={1.3} />
          <Txt x="615" y="64" bold size={11.5} color={GOLD_INK} anchor="middle">大环核对</Txt>
          <Txt x="615" y="88" size={10.5} color={INK} anchor="middle">ii ≈ if</Txt>
          <Txt x="615" y="108" size={10.5} color={INK} anchor="middle">us/Rs ≈ −uo/Rf</Txt>
          <Txt x="615" y="132" size={11} color={RED} bold anchor="middle">Ausf ≈ −Rf/Rs</Txt>
          <Txt x="615" y="156" size={10.5} color={GREEN} bold anchor="middle">Ri,总 = Rs+Rif</Txt>
          <Txt x="615" y="176" size={10.5} color={GREEN} bold anchor="middle">≈ Rs</Txt>

          <rect x="34" y="206" width="632" height="28" fill={BG} stroke={LINE} strokeWidth={1.3} />
          <Txt x="350" y="224" size={11} color={INK2} anchor="middle">
            分析步骤：① 标瞬时极性判组态 → ② 写出闭环节点近似关系求 Ausf → ③ 区分环内 Rif 与环外 Rs 求总输入电阻
          </Txt>
        </svg>
      );

    /* 25. 第六章六大基本运算电路全景 */
    case 'opamp_ops_suite':
      return (
        <svg viewBox="0 0 680 280" className="fdiag__svg" role="img" aria-label="集成运放反相比例、同相比例、求和、差分减法、积分与微分六大运算电路图">
          <DiagramDefs idPrefix="ops6" />
          <rect x="0" y="0" width="680" height="280" fill={BG} />

          {/* 1. Inverting */}
          <rect x="10" y="10" width="214" height="124" fill={BG} stroke={GOLD} strokeWidth={1.4} />
          <Txt x="117" y="27" bold size={11} color={GOLD_INK} anchor="middle">① 反相比例 uo = −(Rf/R1)ui</Txt>
          <OpAmp x={106} cy={82} w={36} h={34} minusTop />
          <line x1="26" y1="74" x2="48" y2="74" stroke={GREEN} strokeWidth={1.5} />
          <Res cx={64} cy={74} w={30} h={9} />
          <Sym x={64} y={66} main="R" sub="1" anchor="middle" size={9.5} />
          <line x1="79" y1="74" x2="106" y2="74" stroke={INK} strokeWidth={1.5} />
          <Dot x={92} y={74} fill={RED} />
          <polyline points="92,74 92,48 112,48" fill="none" stroke={RED} strokeWidth={1.5} />
          <Res cx={128} cy={48} w={30} h={9} stroke={RED} />
          <Sym x={128} y={41} main="R" sub="f" color={RED} anchor="middle" size={9.5} />
          <polyline points="143,48 164,48 164,82 142,82" fill="none" stroke={RED} strokeWidth={1.5} />
          <line x1="164" y1="82" x2="192" y2="82" stroke={INK} strokeWidth={1.5} />
          <Sym x={196} y={86} main="u" sub="o" color={GOLD_INK} size={10.5} />
          <Sym x={22} y={78} main="u" sub="i" color={GREEN} anchor="end" size={10.5} />
          <polyline points="106,90 92,90 92,108" fill="none" stroke={INK} strokeWidth={1.4} />
          <Gnd x={92} y={108} />

          {/* 2. Non-inverting */}
          <rect x="233" y="10" width="214" height="124" fill={BG} stroke={LINE} strokeWidth={1.4} />
          <Txt x="340" y="27" bold size={11} anchor="middle">② 同相比例 uo = (1 + Rf/R1)ui</Txt>
          <OpAmp x={324} cy={72} w={36} h={34} minusTop={false} />
          <line x1="254" y1="64" x2="324" y2="64" stroke={GREEN} strokeWidth={1.5} />
          <Sym x={248} y={68} main="u" sub="i" color={GREEN} anchor="end" size={10.5} />
          <line x1="360" y1="72" x2="414" y2="72" stroke={INK} strokeWidth={1.5} />
          <Sym x={418} y={76} main="u" sub="o" color={GOLD_INK} size={10.5} />
          <Dot x={386} y={72} />
          <polyline points="386,72 386,108 360,108" fill="none" stroke={RED} strokeWidth={1.5} />
          <Res cx={344} cy={108} w={30} h={9} stroke={RED} />
          <Sym x={344} y={124} main="R" sub="f" color={RED} anchor="middle" size={9.5} />
          <polyline points="329,108 304,108 304,80 324,80" fill="none" stroke={RED} strokeWidth={1.5} />
          <Dot x={304} y={108} />
          <line x1="292" y1="108" x2="304" y2="108" stroke={INK} strokeWidth={1.4} />
          <Res cx={278} cy={108} w={26} h={9} />
          <Sym x={278} y={124} main="R" sub="1" anchor="middle" size={9.5} />
          <line x1="254" y1="108" x2="265" y2="108" stroke={INK} strokeWidth={1.4} />
          <Gnd x={254} y={108} />

          {/* 3. Inverting Summer */}
          <rect x="456" y="10" width="214" height="124" fill={BG} stroke={LINE} strokeWidth={1.4} />
          <Txt x="563" y="27" bold size={11} anchor="middle">③ 反相求和 −Rf(ui1/R1 + ui2/R2)</Txt>
          <OpAmp x={552} cy={82} w={36} h={34} minusTop />
          <line x1="472" y1="62" x2="492" y2="62" stroke={GREEN} strokeWidth={1.5} />
          <Res cx={506} cy={62} w={26} h={9} />
          <Sym x={506} y={55} main="R" sub="1" anchor="middle" size={9} />
          <polyline points="519,62 536,62 536,74 552,74" fill="none" stroke={INK} strokeWidth={1.5} />
          <line x1="472" y1="86" x2="492" y2="86" stroke={GREEN} strokeWidth={1.5} />
          <Res cx={506} cy={86} w={26} h={9} />
          <Sym x={506} y={100} main="R" sub="2" anchor="middle" size={9} />
          <polyline points="519,86 536,86 536,74" fill="none" stroke={INK} strokeWidth={1.5} />
          <Dot x={536} y={74} fill={RED} />
          <polyline points="536,74 536,46 558,46" fill="none" stroke={RED} strokeWidth={1.5} />
          <Res cx={574} cy={46} w={30} h={9} stroke={RED} />
          <Sym x={574} y={39} main="R" sub="f" color={RED} anchor="middle" size={9.5} />
          <polyline points="589,46 610,46 610,82 588,82" fill="none" stroke={RED} strokeWidth={1.5} />
          <line x1="610" y1="82" x2="636" y2="82" stroke={INK} strokeWidth={1.5} />
          <Sym x={642} y={86} main="u" sub="o" color={GOLD_INK} size={10.5} />
          <polyline points="552,90 538,90 538,108" fill="none" stroke={INK} strokeWidth={1.4} />
          <Gnd x={538} y={108} />

          {/* 4. Subtractor (Diff) */}
          <rect x="10" y="144" width="214" height="126" fill={BG} stroke={LINE} strokeWidth={1.4} />
          <Txt x="117" y="162" bold size={11} anchor="middle">④ 差分减法 uo = (Rf/R1)(ui2 − ui1)</Txt>
          <OpAmp x={108} cy={214} w={36} h={34} minusTop />
          <line x1="28" y1="206" x2="48" y2="206" stroke={GREEN} strokeWidth={1.5} />
          <Res cx={64} cy={206} w={28} h={9} />
          <Sym x={64} y={198} main="R" sub="1" anchor="middle" size={9} />
          <line x1="78" y1="206" x2="108" y2="206" stroke={INK} strokeWidth={1.5} />
          <Dot x={94} y={206} fill={RED} />
          <polyline points="94,206 94,180 112,180" fill="none" stroke={RED} strokeWidth={1.5} />
          <Res cx={128} cy={180} w={30} h={9} stroke={RED} />
          <Sym x={128} y={173} main="R" sub="f" color={RED} anchor="middle" size={9} />
          <polyline points="143,180 166,180 166,214 144,214" fill="none" stroke={RED} strokeWidth={1.5} />
          <line x1="166" y1="214" x2="192" y2="214" stroke={INK} strokeWidth={1.5} />
          <Sym x={196} y={218} main="u" sub="o" color={GOLD_INK} size={10.5} />
          {/* + input divider R2, R3 */}
          <line x1="28" y1="222" x2="48" y2="222" stroke={GREEN} strokeWidth={1.5} />
          <Res cx={64} cy={222} w={28} h={9} />
          <Sym x={64} y={237} main="R" sub="2" anchor="middle" size={9} />
          <line x1="78" y1="222" x2="108" y2="222" stroke={INK} strokeWidth={1.5} />
          <Dot x={94} y={222} />
          <Res cx={94} cy={244} horiz={false} w={20} h={9} />
          <line x1="94" y1="222" x2="94" y2="234" stroke={INK} strokeWidth={1.4} />
          <Gnd x={94} y={254} />
          <Sym x={106} y={248} main="R" sub="3" size={9} />

          {/* 5. Integrator */}
          <rect x="233" y="144" width="214" height="126" fill={BG} stroke={GOLD} strokeWidth={1.4} />
          <Txt x="340" y="162" bold size={11} color={GOLD_INK} anchor="middle">⑤ 反相积分 −(1/RC)∫ui dt</Txt>
          <OpAmp x={330} cy={216} w={36} h={34} minusTop />
          <line x1="252" y1="208" x2="274" y2="208" stroke={GREEN} strokeWidth={1.5} />
          <Res cx={290} cy={208} w={30} h={9} />
          <Sym x={290} y={200} main="R" anchor="middle" size={9.5} />
          <line x1="305" y1="208" x2="330" y2="208" stroke={INK} strokeWidth={1.5} />
          <Dot x={316} y={208} fill={RED} />
          <polyline points="316,208 316,182 349,182" fill="none" stroke={RED} strokeWidth={1.5} />
          <Cap cx={352} cy={182} horiz stroke={RED} len={16} />
          <Sym x={352} y={171} main="C" color={RED} anchor="middle" size={9.5} />
          <polyline points="355,182 390,182 390,216 366,216" fill="none" stroke={RED} strokeWidth={1.5} />
          <line x1="390" y1="216" x2="416" y2="216" stroke={INK} strokeWidth={1.5} />
          <Sym x={420} y={220} main="u" sub="o" color={GOLD_INK} size={10.5} />
          <polyline points="330,224 316,224 316,244" fill="none" stroke={INK} strokeWidth={1.4} />
          <Gnd x={316} y={244} />

          {/* 6. Differentiator */}
          <rect x="456" y="144" width="214" height="126" fill={BG} stroke={LINE} strokeWidth={1.4} />
          <Txt x="563" y="162" bold size={11} anchor="middle">⑥ 反相微分 −RC·dui/dt</Txt>
          <OpAmp x={552} cy={216} w={36} h={34} minusTop />
          <line x1="474" y1="208" x2="508" y2="208" stroke={GREEN} strokeWidth={1.5} />
          <Cap cx={512} cy={208} horiz stroke={GREEN} len={16} />
          <Sym x={512} y={196} main="C" color={GREEN} anchor="middle" size={9.5} />
          <line x1="516" y1="208" x2="552" y2="208" stroke={INK} strokeWidth={1.5} />
          <Dot x={538} y={208} fill={RED} />
          <polyline points="538,208 538,182 558,182" fill="none" stroke={RED} strokeWidth={1.5} />
          <Res cx={574} cy={182} w={30} h={9} stroke={RED} />
          <Sym x={574} y={173} main="R" color={RED} anchor="middle" size={9.5} />
          <polyline points="589,182 610,182 610,216 588,216" fill="none" stroke={RED} strokeWidth={1.5} />
          <line x1="610" y1="216" x2="636" y2="216" stroke={INK} strokeWidth={1.5} />
          <Sym x={642} y={220} main="u" sub="o" color={GOLD_INK} size={10.5} />
          <polyline points="552,224 538,224 538,244" fill="none" stroke={INK} strokeWidth={1.4} />
          <Gnd x={538} y={244} />
        </svg>
      );

    /* 26. RC 文氏桥正弦波振荡器与选频幅频特性 */
    case 'wien_bridge':
      return (
        <svg viewBox="0 0 680 255" className="fdiag__svg" role="img" aria-label="RC 文氏桥正弦波振荡电路双支路标注与选频曲线图">
          <DiagramDefs idPrefix="wien" />
          <rect x="0" y="0" width="680" height="255" fill={BG} />

          {/* Left: Full Wien Bridge Oscillator */}
          <Txt x="18" y="22" bold size={12.5}>RC 文氏桥正弦波振荡电路结构</Txt>

          {/* Op-Amp (non-inverting top) */}
          <OpAmp x={198} cy={104} w={56} h={52} minusTop={false} label="A" />
          <line x1="254" y1="104" x2="342" y2="104" stroke={INK} strokeWidth={1.8} />
          <Term x={342} y={104} stroke={GOLD} />
          <Sym x={350} y={108} main="u" sub="o" color={GOLD_INK} />

          {/* Positive feedback RC selective network (top loop) */}
          <Dot x={302} y={104} fill={GREEN} r={3.6} />
          <polyline points="302,104 302,48 256,48" fill="none" stroke={GREEN} strokeWidth={1.8} />
          <Res cx={238} cy={48} w={34} h={11} stroke={GREEN} />
          <Sym x={238} y={38} main="R" color={GREEN} anchor="middle" size={10.5} />
          <line x1="221" y1="48" x2="188" y2="48" stroke={GREEN} strokeWidth={1.8} />
          <Cap cx={184} cy={48} horiz stroke={GREEN} len={16} />
          <Sym x={184} y={36} main="C" color={GREEN} anchor="middle" size={10.5} />
          <polyline points="180,48 124,48 124,91 198,91" fill="none" stroke={GREEN} strokeWidth={1.8} />
          <Txt x="150" y="64" size={10} color={GREEN} bold>正反馈选频</Txt>

          {/* Parallel R || C to ground at u+ */}
          <Dot x={124} y={91} fill={GREEN} />
          <polyline points="124,91 56,91 56,120" fill="none" stroke={GREEN} strokeWidth={1.6} />
          <Res cx={56} cy={136} horiz={false} w={30} h={10} stroke={GREEN} />
          <Sym x={42} y={140} main="R" color={GREEN} anchor="end" size={10.5} />
          <line x1="56" y1="151" x2="56" y2="178" stroke={INK} strokeWidth={1.6} />

          <Dot x={94} y={91} />
          <line x1="94" y1="91" x2="94" y2="132" stroke={GREEN} strokeWidth={1.6} />
          <Cap cx={94} cy={136} horiz={false} stroke={GREEN} len={16} />
          <Sym x={108} y={140} main="C" color={GREEN} size={10.5} />
          <line x1="94" y1="140" x2="94" y2="178" stroke={INK} strokeWidth={1.6} />
          <line x1="48" y1="178" x2="102" y2="178" stroke={INK} strokeWidth={1.6} />
          <Gnd x={75} y={178} />

          {/* Negative feedback voltage-series arm (bottom loop): Rf (NTC / Diodes) + R1 (PTC) */}
          <polyline points="302,104 302,172 266,172" fill="none" stroke={RED} strokeWidth={1.8} />
          <Res cx={246} cy={172} w={38} h={12} stroke={RED} />
          <Sym x={246} y={194} main="R" sub="f" tail=" (NTC/稳幅)" color={RED} anchor="middle" size={10} />
          <polyline points="227,172 170,172 170,117 198,117" fill="none" stroke={RED} strokeWidth={1.8} />
          <Dot x={170} y={172} fill={RED} />
          <line x1="170" y1="172" x2="170" y2="188" stroke={RED} strokeWidth={1.7} />
          <Res cx={170} cy={204} horiz={false} w={30} h={11} stroke={GOLD} />
          <Sym x={186} y={208} main="R" sub="1" tail=" (PTC)" color={GOLD_INK} size={10} />
          <Gnd x={170} y={220} />

          <line x1="392" y1="18" x2="392" y2="238" stroke={LINE} strokeDasharray="4 4" />

          {/* Right: Frequency-selective bandpass & phase curve */}
          <Txt x="412" y="22" bold size={12.5}>选频特性曲线与起振稳幅条件</Txt>
          <line x1="428" y1="138" x2="656" y2="138" stroke={INK} strokeWidth={1.5} markerEnd="url(#wien-arr-ink)" />
          <line x1="442" y1="152" x2="442" y2="40" stroke={INK} strokeWidth={1.5} markerEnd="url(#wien-arr-ink)" />
          <Sym x={658} y={142} main="f" />
          <Txt x="448" y="48" size={10.5} color={GREEN} bold>|F(f)|</Txt>

          {/* Bandpass peak at f0 */}
          <path d="M 442 138 Q 492 132 532 68 Q 572 132 642 136" fill="none" stroke={GREEN} strokeWidth={2.4} />
          <line x1="532" y1="68" x2="532" y2="138" stroke={GOLD} strokeDasharray="4 3" strokeWidth={1.5} />
          <line x1="442" y1="68" x2="532" y2="68" stroke={GOLD} strokeDasharray="4 3" strokeWidth={1.4} />
          <Dot x={532} y={68} r={4.5} fill={GOLD} />
          <Txt x="436" y="72" size={10.5} color={GOLD_INK} bold anchor="end">1/3</Txt>
          <Sym x={532} y={154} main="f" sub="0" tail=" = 1/(2πRC)" color={GOLD_INK} anchor="middle" size={11} />
          <Txt x="546" y="66" size={10.5} color={GREEN} bold>φF = 0°</Txt>

          {/* Conditions box */}
          <rect x="412" y="168" width="252" height="72" fill={GOLD_SOFT} stroke={GOLD} strokeWidth={1.2} />
          <Txt x="538" y="188" size={11.5} color={GOLD_INK} bold anchor="middle">起振条件：Auf = 1 + Rf/R1 &gt; 3 (Rf &gt; 2R1)</Txt>
          <Txt x="538" y="208" size={11} color={INK} anchor="middle">稳幅目标：振幅增大自动压低增益至 Auf = 3</Txt>
          <Txt x="538" y="226" size={10.5} color={RED} anchor="middle">故障速查：Rf=0 停振 · Rf 开路变饱和方波</Txt>
        </svg>
      );

    /* 27. 滞回电压比较器与传输特性曲线 */
    case 'comparator_hyst':
      return (
        <svg viewBox="0 0 680 250" className="fdiag__svg" role="img" aria-label="反相输入滞回电压比较器电路节点与滞回传输特性曲线">
          <DiagramDefs idPrefix="comp" />
          <rect x="0" y="0" width="680" height="250" fill={BG} />

          {/* Left: Inverting Hysteresis Comparator Circuit */}
          <Txt x="18" y="22" bold size={12.5}>反相输入滞回比较器电路 (正反馈)</Txt>
          <OpAmp x={136} cy={104} w={58} h={54} minusTop label="A" />
          {/* uI into minus */}
          <Term x={46} y={91} stroke={GREEN} />
          <line x1="49" y1="91" x2="136" y2="91" stroke={GREEN} strokeWidth={1.8} />
          <Sym x={38} y={95} main="u" sub="I" color={GREEN} anchor="end" />
          <Sym x={122} y={84} main="u" sub="N" color={GREEN} anchor="end" size={10.5} />

          {/* Output + limiting R + back-to-back Zeners DZ */}
          <line x1="194" y1="104" x2="216" y2="104" stroke={INK} strokeWidth={1.7} />
          <Res cx={234} cy={104} w={34} h={11} />
          <Sym x={234} y={92} main="R" anchor="middle" size={10} />
          <line x1="251" y1="104" x2="314" y2="104" stroke={INK} strokeWidth={1.8} />
          <Term x={314} y={104} stroke={GOLD} />
          <Sym x={324} y={108} main="u" sub="O" color={GOLD_INK} />

          {/* Back-to-back Zener clamp */}
          <Dot x={286} y={104} fill={GOLD} />
          <line x1="286" y1="104" x2="286" y2="124" stroke={INK} strokeWidth={1.6} />
          <Diode cx={286} cy={136} dir="up" zener stroke={GOLD} />
          <Diode cx={286} cy={160} dir="down" zener stroke={GOLD} />
          <line x1="286" y1="170" x2="286" y2="188" stroke={INK} strokeWidth={1.6} />
          <Gnd x={286} y={188} />
          <Sym x={302} y={152} main="±U" sub="Z" color={GOLD_INK} size={10.5} />

          {/* Positive feedback divider R2 & R1 into uP (+) */}
          <Dot x={266} y={104} fill={RED} />
          <polyline points="266,104 266,192 222,192" fill="none" stroke={RED} strokeWidth={1.8} />
          <Res cx={202} cy={192} w={38} h={12} stroke={RED} />
          <Sym x={202} y={212} main="R" sub="2" color={RED} anchor="middle" />
          <polyline points="183,192 108,192 108,117 136,117" fill="none" stroke={RED} strokeWidth={1.8} />
          <Sym x={122} y={132} main="u" sub="P" color={RED} anchor="end" size={10.5} />

          {/* R1 to ground */}
          <Dot x={108} y={192} fill={RED} />
          <line x1="90" y1="192" x2="108" y2="192" stroke={INK} strokeWidth={1.6} />
          <Res cx={72} cy={192} w={34} h={12} stroke={GOLD} />
          <Sym x={72} y={212} main="R" sub="1" color={GOLD_INK} anchor="middle" />
          <line x1="44" y1="192" x2="55" y2="192" stroke={INK} strokeWidth={1.6} />
          <Gnd x={44} y={192} />

          <line x1="358" y1="18" x2="358" y2="234" stroke={LINE} strokeDasharray="4 4" />

          {/* Right: Hysteresis Transfer Characteristic Curve */}
          <Txt x="378" y="22" bold size={12.5}>滞回电压传输特性 (阈值 ±UT 与回差 ΔU)</Txt>
          <line x1="378" y1="130" x2="654" y2="130" stroke={INK} strokeWidth={1.5} markerEnd="url(#comp-arr-ink)" />
          <line x1="516" y1="224" x2="516" y2="38" stroke={INK} strokeWidth={1.5} markerEnd="url(#comp-arr-ink)" />
          <Sym x={658} y={134} main="u" sub="I" />
          <Sym x={524} y={46} main="u" sub="O" />

          {/* Hysteresis loop: +UZ top, -UZ bottom, -UT left jump up, +UT right jump down */}
          <rect x="466" y="72" width="100" height="116" fill={GOLD_SOFT} opacity={0.5} />
          <polyline points="390,72 566,72 566,188 642,188" fill="none" stroke={RED} strokeWidth={2.4} />
          <polyline points="642,188 466,188 466,72 390,72" fill="none" stroke={GREEN} strokeWidth={2.4} />

          {/* Directional jump arrows */}
          <line x1="566" y1="112" x2="566" y2="148" stroke={RED} strokeWidth={2.2} markerEnd="url(#comp-arr-red)" />
          <line x1="466" y1="148" x2="466" y2="112" stroke={GREEN} strokeWidth={2.2} markerEnd="url(#comp-arr-green)" />

          {/* Labels +UZ, -UZ, -UT, +UT, Delta U */}
          <Sym x={508} y={66} main="+U" sub="Z" color={GOLD_INK} anchor="end" />
          <Sym x={524} y={202} main="−U" sub="Z" color={GOLD_INK} />
          <Sym x={466} y={146} main="−U" sub="T" color={GREEN} anchor="middle" />
          <Sym x={566} y={146} main="+U" sub="T" color={RED} anchor="middle" />

          <line x1="468" y1="214" x2="564" y2="214" stroke={GOLD} strokeWidth={1.7} markerStart="url(#comp-arr-gold)" markerEnd="url(#comp-arr-gold)" />
          <Sym x={516} y={232} main="ΔU" tail=" = UT+ − UT−" color={GOLD_INK} anchor="middle" />
        </svg>
      );

    /* 28. 方波-三角波发生器级联电路与同步波形 */
    case 'wave_gen_cascade':
      return (
        <svg viewBox="0 0 680 260" className="fdiag__svg" role="img" aria-label="滞回比较器与积分器级联方波三角波电路及同轴波形图">
          <DiagramDefs idPrefix="wgen" />
          <rect x="0" y="0" width="680" height="260" fill={BG} />

          {/* Left: Two-stage Square + Triangle wave generator */}
          <Txt x="18" y="22" bold size={12.5}>滞回比较器 A1 + 反相积分器 A2 级联电路</Txt>

          {/* A1: Non-inverting hysteresis comparator */}
          <OpAmp x={106} cy={92} w={46} h={44} minusTop={false} label="A1" />
          <polyline points="106,104 88,104 88,124" fill="none" stroke={INK} strokeWidth={1.5} />
          <Gnd x={88} y={124} />
          {/* R1 from uO2 feedback, R2 from uO1 */}
          <line x1="68" y1="80" x2="106" y2="80" stroke={RED} strokeWidth={1.7} />
          <Dot x={86} y={80} fill={RED} />
          <polyline points="86,80 86,44 114,44" fill="none" stroke={RED} strokeWidth={1.6} />
          <Res cx={132} cy={44} w={32} h={10} stroke={RED} />
          <Sym x={132} y={36} main="R" sub="2" color={RED} anchor="middle" size={10} />
          <polyline points="148,44 184,44 184,92 152,92" fill="none" stroke={RED} strokeWidth={1.6} />

          {/* uO1 node + Zener clamp */}
          <Dot x={184} y={92} fill={GOLD} r={3.5} />
          <Sym x={184} y={114} main="u" sub="O1" color={GOLD_INK} anchor="middle" size={11} />
          <Txt x="184" y="128" size={9.5} color={GOLD_INK} anchor="middle">(±UZ)</Txt>

          {/* R3 into A2(-) integrator */}
          <line x1="184" y1="92" x2="206" y2="92" stroke={INK} strokeWidth={1.7} />
          <Res cx={224} cy={92} w={34} h={11} stroke={GREEN} />
          <Sym x={224} y={80} main="R" sub="3" color={GREEN} anchor="middle" size={10} />
          <line x1="241" y1="92" x2="276" y2="92" stroke={INK} strokeWidth={1.7} />

          {/* A2: Inverting integrator */}
          <OpAmp x={276} cy={104} w={46} h={44} minusTop label="A2" />
          <polyline points="276,116 258,116 258,136" fill="none" stroke={INK} strokeWidth={1.5} />
          <Gnd x={258} y={136} />

          {/* Integrating Capacitor C */}
          <Dot x={258} y={92} fill={GREEN} />
          <polyline points="258,92 258,52 297,52" fill="none" stroke={GREEN} strokeWidth={1.7} />
          <Cap cx={300} cy={52} horiz stroke={GREEN} len={16} />
          <Sym x={300} y={40} main="C" color={GREEN} anchor="middle" size={10} />
          <polyline points="303,52 346,52 346,104 322,104" fill="none" stroke={GREEN} strokeWidth={1.7} />

          {/* uO2 output and feedback to R1 */}
          <Dot x={346} y={104} fill={GREEN} r={3.5} />
          <line x1="346" y1="104" x2="366" y2="104" stroke={INK} strokeWidth={1.7} />
          <Term x={366} y={104} stroke={GREEN} />
          <Sym x={364} y={90} main="u" sub="O2" color={GREEN} anchor="middle" size={11} />
          <polyline points="346,104 346,174 52,174 52,80 68,80" fill="none" stroke={RED} strokeWidth={1.6} />
          <Res cx={188} cy={174} w={34} h={10} stroke={GOLD} />
          <Sym x={188} y={194} main="R" sub="1" color={GOLD_INK} anchor="middle" size={10} />

          <rect x="22" y="208" width="346" height="38" fill={GOLD_SOFT} stroke={GOLD} strokeWidth={1.2} />
          <Txt x="195" y="224" size={11} color={GOLD_INK} bold anchor="middle">三角波幅值 ±UOm = ±(R1/R2)·UZ</Txt>
          <Txt x="195" y="240" size={11} color={INK} anchor="middle">振荡周期 T = 4·R3·C·(R1/R2)</Txt>

          <line x1="392" y1="18" x2="392" y2="246" stroke={LINE} strokeDasharray="4 4" />

          {/* Right: Synchronized Square uO1 + Triangle uO2 waveforms */}
          <Txt x="412" y="22" bold size={12.5}>同轴时间波形：方波 uO1 与三角波 uO2</Txt>

          {/* Top waveform: Square uO1 */}
          <line x1="416" y1="84" x2="660" y2="84" stroke={INK} strokeWidth={1.3} markerEnd="url(#wgen-arr-ink)" />
          <line x1="432" y1="124" x2="432" y2="42" stroke={INK} strokeWidth={1.3} markerEnd="url(#wgen-arr-ink)" />
          <Sym x={440} y={48} main="u" sub="O1" color={GOLD_INK} size={11} />
          <polyline
            points="432,56 502,56 502,112 572,112 572,56 642,56 642,112"
            fill="none"
            stroke={GOLD}
            strokeWidth={2.5}
          />
          <Sym x={426} y={60} main="+U" sub="Z" color={GOLD_INK} anchor="end" size={10} />
          <Sym x={426} y={116} main="−U" sub="Z" color={GOLD_INK} anchor="end" size={10} />

          {/* Vertical sync dashed lines */}
          <line x1="502" y1="48" x2="502" y2="232" stroke={LINE} strokeDasharray="3 3" />
          <line x1="572" y1="48" x2="572" y2="232" stroke={LINE} strokeDasharray="3 3" />

          {/* Bottom waveform: Triangle uO2 (inverted integration slope!) */}
          <line x1="416" y1="184" x2="660" y2="184" stroke={INK} strokeWidth={1.3} markerEnd="url(#wgen-arr-ink)" />
          <line x1="432" y1="226" x2="432" y2="140" stroke={INK} strokeWidth={1.3} markerEnd="url(#wgen-arr-ink)" />
          <Sym x={440} y={146} main="u" sub="O2" color={GREEN} size={11} />
          <polyline
            points="432,156 502,212 572,156 642,212"
            fill="none"
            stroke={GREEN}
            strokeWidth={2.5}
          />
          <Sym x={426} y={160} main="+U" sub="T" color={GREEN} anchor="end" size={10} />
          <Sym x={426} y={216} main="−U" sub="T" color={GREEN} anchor="end" size={10} />
          <Txt x="468" y="204" size={9.5} color={RED} bold anchor="middle">斜率 −UZ/R3C</Txt>

          {/* Period T bracket */}
          <line x1="432" y1="240" x2="572" y2="240" stroke={RED} strokeWidth={1.7} markerStart="url(#wgen-arr-red)" markerEnd="url(#wgen-arr-red)" />
          <Txt x="502" y="254" size={10.5} color={RED} bold anchor="middle">周期 T (两段半周期 T/2 之和)</Txt>
        </svg>
      );

    default:
      return null;
  }
}
