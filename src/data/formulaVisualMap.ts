export type FormulaPlateId =
  | 'pn_ui'
  | 'pn_cap'
  | 'diode_regions'
  | 'diode_dc_models'
  | 'diode_rd'
  | 'diode_clip_rect'
  | 'zener_circuit'
  | 'bjt_ccs_amplify'
  | 'bjt_out_regions'
  | 'bjt_three_configs'
  | 'bjt_dc_qpoint'
  | 'bjt_h_param'
  | 'bjt_distortion'
  | 'bjt_three_region_bias'
  | 'bjt_ce_re_unbypassed'
  | 'bjt_freq_bode'
  | 'fet_three_types'
  | 'fet_ac_model'
  | 'two_stage_cascade'
  | 'coupling_compare'
  | 'opamp_modes'
  | 'diff_amp_full'
  | 'ch4_current_mirror'
  | 'fb_block_net'
  | 'fb_polarity_topo'
  | 'fb_ri_ro'
  | 'fb_four_circuits'
  | 'fb_multistage'
  | 'opamp_ops_suite'
  | 'opamp_vcvs_filter'
  | 'wien_bridge'
  | 'lc_oscillator'
  | 'comparator_hyst'
  | 'wave_gen_cascade'
  | 'power_ocl_otl'
  | 'psu_rect_reg';

export interface FormulaQuantityItem {
  symbol: string;
  meaning: string;
}

export interface FormulaVisualEntry {
  plateId: FormulaPlateId;
  diagramTitle: string;
  quantities: FormulaQuantityItem[];
}

export const FORMULA_VISUAL_MAP: Record<string, FormulaVisualEntry> = {
  // ===== 第 1 章 半导体二极管 =====
  'f-ch1-rd': {
    plateId: 'diode_rd',
    diagramTitle: '二极管静态直流电阻与小信号动态电阻切线图',
    quantities: [
      { symbol: '$Q(U_{DQ}, I_{DQ})$', meaning: '直流通路确定的静态工作点电压与静态正向电流' },
      { symbol: '$r_d$', meaning: '工作点处伏安曲线切线斜率的倒数，小信号微变动态电阻' },
      { symbol: '$U_T \\approx 26\\,\\mathrm{mV}$', meaning: '常温温度电压当量，代入毫安级 $I_{DQ}$ 得欧姆值' },
      { symbol: '$\\Delta u_D,\\,\\Delta i_D$', meaning: '叠加在静态工作点附近的交流微变电压与电流' },
    ],
  },
  'f-ch1-zener-r': {
    plateId: 'zener_circuit',
    diagramTitle: '并联稳压电路限流电阻上下限物理量标注图',
    quantities: [
      { symbol: '$U_{I\\min},\\,U_{I\\max}$', meaning: '左侧直流输入电源的最低与最高波动电压' },
      { symbol: '$U_Z$', meaning: '稳压管反向击穿稳压电压，即右侧负载稳定输出电压' },
      { symbol: '$R$', meaning: '串联在电源与稳压节点之间的限流保护电阻' },
      { symbol: '$I_{Z\\min},\\,I_{Z\\max}$', meaning: '稳压管维持击穿的下限电流与受功耗限制的上限电流' },
      { symbol: '$I_{L\\min},\\,I_{L\\max}$', meaning: '并联负载支路的最小电流与最大电流' },
    ],
  },
  'f-ch1-shockley': {
    plateId: 'pn_ui',
    diagramTitle: 'PN 结端口参考方向与肖克莱指数特性图',
    quantities: [
      { symbol: '$u_D = u_P - u_N$', meaning: 'P 区阳极相对 N 区阴极的外加端口电压' },
      { symbol: '$i_D$', meaning: '自 P 区流向 N 区的二极管端电流' },
      { symbol: '$I_S$', meaning: '反向饱和漏电流，反偏未击穿时电流趋近 $-I_S$' },
      { symbol: '$U_T \\approx 26\\,\\mathrm{mV}$', meaning: '常温热电压，决定正向导通指数上升陡度' },
    ],
  },

  // ===== 第 2 章 双极型三极管与基本放大电路 =====
  'f-ch2-region': {
    plateId: 'bjt_three_region_bias',
    diagramTitle: '双极型三极管截止、放大与饱和三区定量判别电路图',
    quantities: [
      { symbol: '$V_{\\mathrm{BB}},\\,R_{\\mathrm{b}}$', meaning: '基极输入直流电源与基极串联限流电阻' },
      { symbol: '$I_{\\mathrm{B}},\\,U_{\\mathrm{BEQ}}$', meaning: '流入基极的直流电流与发射结正向导通压降，硅管常取 $0.7\\,\\mathrm{V}$' },
      { symbol: '$V_{\\mathrm{CC}},\\,R_{\\mathrm{c}}$', meaning: '集电极直流供电电源与集电极负载电阻' },
      { symbol: '$I_{\\mathrm{BS}},\\,U_{\\mathrm{CES}}$', meaning: '刚进入饱和时的临界基极电流与临界集射饱和压降' },
      { symbol: '$u_{\\mathrm{O}} = V_{\\mathrm{CC}} - I_{\\mathrm{C}} R_{\\mathrm{c}}$', meaning: '集电极对地输出电压，即集电极—发射极间电压 $u_{\\mathrm{CE}}$' },
    ],
  },
  'f-ch2-bjt-cur': {
    plateId: 'bjt_ccs_amplify',
    diagramTitle: '双极型三极管放大区电流控制关系示意图',
    quantities: [
      { symbol: '$I_B$', meaning: '流入基极的控制电流，是三极中最小的支路电流' },
      { symbol: '$I_C = \\beta I_B$', meaning: '流入集电极的受控输出电流，$\\beta$ 为共射电流放大系数' },
      { symbol: '$I_E = I_B + I_C$', meaning: '自发射极流出的总电流，等于 $(1 + \\beta)I_B$' },
      { symbol: '$\\alpha = I_C / I_E$', meaning: '共基电流放大系数，数值略小于 $1$' },
    ],
  },
  'f-ch2-rbe': {
    plateId: 'bjt_h_param',
    diagramTitle: '双极型三极管微变等效电路与输入电阻位置图',
    quantities: [
      { symbol: '$r_{be}$', meaning: '微变等效电路中基极与发射极之间的小信号输入电阻' },
      { symbol: '$r_{bb\'}$', meaning: '基区体电阻，题干省略时常默认取 $200\\,\\Omega$' },
      { symbol: '$I_{EQ}$', meaning: '直流通路算出的发射极静态电流，单位取毫安' },
      { symbol: '$\\beta$', meaning: '三极管共射交流电流放大系数' },
    ],
  },
  'f-ch2-ce': {
    plateId: 'bjt_h_param',
    diagramTitle: '共射极放大电路动态微变等效与端口电阻图',
    quantities: [
      { symbol: '$R_L\' = R_c \\parallel R_L$', meaning: '集电极电阻与外接负载电阻并联后的交流等效负载' },
      { symbol: '$R_b$', meaning: '基极偏置电阻，分压偏置电路中等于 $R_{b1} \\parallel R_{b2}$' },
      { symbol: '$R_i,\\,R_s$', meaning: '放大电路输入端口电阻与信号源内阻，决定输入分压比' },
      { symbol: '$R_o = R_c$', meaning: '从输出端向左看入且断开 $R_L$ 时的交流输出电阻' },
    ],
  },
  'f-ch2-ce-re': {
    plateId: 'bjt_ce_re_unbypassed',
    diagramTitle: '撤去旁路电容带未旁路射极电阻的共射放大电路图',
    quantities: [
      { symbol: '$R_e$', meaning: '发射极未加旁路电容的串联电阻，引入电流串联交流负反馈' },
      { symbol: '$r_{be} + (1+\\beta)R_e$', meaning: '射极电阻折算到基极输入回路后的等效串联电阻' },
      { symbol: '$R_{b1} \\parallel R_{b2}$', meaning: '基极上下分压偏置电阻在交流通路中的并联值' },
      { symbol: '$R_L\' = R_c \\parallel R_L$', meaning: '集电极电阻与负载电阻并联的交流等效负载' },
    ],
  },
  'f-ch2-cc': {
    plateId: 'bjt_three_configs',
    diagramTitle: '共集电极射极跟随器与三种基本组态端口对照图',
    quantities: [
      { symbol: '$R_L\' = R_e \\parallel R_L$', meaning: '发射极电阻与外接负载电阻并联后的输出总负载' },
      { symbol: '$(1+\\beta)R_L\'$', meaning: '从基极向发射极看入时放大的等效输入支路电阻' },
      { symbol: '$R_s\' = R_s \\parallel R_b$', meaning: '信号源内阻与基极偏置电阻并联后折算至输出端的等效内阻' },
      { symbol: '$R_o$', meaning: '从发射极输出端看入的低输出电阻，等于 $R_e \\parallel \\frac{r_{be}+R_s\'}{1+\\beta}$' },
    ],
  },
  'f-ch2-cb': {
    plateId: 'bjt_three_configs',
    diagramTitle: '共基极放大电路与三种基本组态端口对照图',
    quantities: [
      { symbol: '$R_L\' = R_c \\parallel R_L$', meaning: '集电极输出端的交流等效负载电阻，电压增益同相' },
      { symbol: '$r_{be} / (1+\\beta)$', meaning: '从发射极输入端看入三极管内部呈现的极小输入电阻' },
      { symbol: '$R_e$', meaning: '发射极偏置电阻，在输入端口与 $r_{be}/(1+\\beta)$ 并联' },
      { symbol: '$R_o = R_c$', meaning: '从集电极输出端口向左看入的输出电阻' },
    ],
  },
  'f-ch2-multi': {
    plateId: 'two_stage_cascade',
    diagramTitle: '多级放大电路级联端口电阻与等效负载图',
    quantities: [
      { symbol: '$R_{i1},\\,R_{i2}$', meaning: '第一级与第二级各自独立的输入电阻，整机输入电阻等于 $R_{i1}$' },
      { symbol: '$R_{L1}\' = R_{c1} \\parallel R_{i2}$', meaning: '前级输出接后级输入形成的实际交流等效负载' },
      { symbol: '$R_{o1},\\,R_{o2}$', meaning: '前级输出电阻作为后级信号源内阻，末级决定整机输出电阻' },
      { symbol: '$A_{u1},\\,A_{u2}$', meaning: '计入级间负载影响后的各级电压增益，总增益为各级乘积' },
    ],
  },
  'f-ch2-freq': {
    plateId: 'bjt_freq_bode',
    diagramTitle: '放大电路高低频电容来源与幅频波特图',
    quantities: [
      { symbol: '$f_L,\\,C$', meaning: '下限截止频率与起主导作用的耦合电容或旁路电容' },
      { symbol: '$R_{\\mathrm{eq}}$', meaning: '从该低频电容两端看入其余交流电路的戴维南等效电阻' },
      { symbol: '$f_H,\\,f_T$', meaning: '上限截止频率与三极管共射电流增益降为 $1$ 的特征频率' },
      { symbol: '$f_{\\mathrm{bw}} = f_H - f_L$', meaning: '增益下降 $3\\,\\mathrm{dB}$ 之间的有效通频带宽度' },
    ],
  },

  // ===== 第 3 章 场效应管及其放大电路 =====
  'f-ch3-jfet': {
    plateId: 'fet_three_types',
    diagramTitle: '结型与耗尽型场效应管符号及恒流区转移曲线图',
    quantities: [
      { symbol: '$i_D,\\,u_{GS}$', meaning: '漏极输出电流与栅极相对源极的控制电压' },
      { symbol: '$I_{DSS}$', meaning: '栅源短路即 $u_{GS} = 0$ 时的饱和漏极电流' },
      { symbol: '$U_{GS(\\mathrm{off})}$', meaning: '使导电沟道完全夹断的夹断电压，N 沟道为负值' },
      { symbol: '$g_m$', meaning: '工作点处转移特性曲线的切线斜率即低频跨导' },
    ],
  },
  'f-ch3-emos': {
    plateId: 'fet_three_types',
    diagramTitle: '增强型绝缘栅场效应管三段虚线沟道符号与转移曲线图',
    quantities: [
      { symbol: '$U_{GS(\\mathrm{th})}$', meaning: '形成导电沟道所需的开启电压，N 沟道为正值' },
      { symbol: '$K,\\,I_{DO}$', meaning: '反映器件尺寸与工艺的导电常数，或 $u_{GS}=2U_{GS(\\mathrm{th})}$ 时的标定电流' },
      { symbol: '$u_{GS},\\,u_{DS}$', meaning: '栅源控制电压与漏源端口电压，恒流区须满足 $u_{DS} \\ge u_{GS}-U_{GS(\\mathrm{th})}$' },
      { symbol: '$g_m = 2\\sqrt{K I_{DQ}}$', meaning: '静态工作点处的低频跨导，常用单位为毫西门子' },
    ],
  },
  'f-ch3-cs': {
    plateId: 'fet_ac_model',
    diagramTitle: '场效应管共源放大电路微变等效与带载端口图',
    quantities: [
      { symbol: '$g_m \\dot{U}_{gs}$', meaning: '漏极与源极之间的电压控制电流源，$\\dot{U}_{gs}$ 为栅源交流电压' },
      { symbol: '$R_L\' = R_d \\parallel R_L$', meaning: '漏极电阻与外接负载电阻并联后的交流负载' },
      { symbol: '$R_{g1},\\,R_{g2},\\,R_{g3}$', meaning: '栅极分压偏置电阻与串联增阻电阻，共同决定输入电阻 $R_i$' },
      { symbol: '$R_s$', meaning: '未旁路源极电阻，接入后分母出现负反馈因子 $1 + g_m R_s$' },
    ],
  },
  'f-ch3-cd': {
    plateId: 'fet_ac_model',
    diagramTitle: '场效应管共漏源极跟随器微变等效端口图',
    quantities: [
      { symbol: '$R_L\' = R_s \\parallel R_L$', meaning: '源极电阻与外接负载电阻并联后的输出总负载' },
      { symbol: '$g_m$', meaning: '低频跨导，$1/g_m$ 为从源极向上看入沟道的等效电阻' },
      { symbol: '$A_u$', meaning: '同相电压跟随放大倍数，数值略小于 $1$' },
      { symbol: '$R_o = R_s \\parallel \\frac{1}{g_m}$', meaning: '从源极输出端口看入的低输出电阻' },
    ],
  },

  // ===== 第 4 章 差分放大与集成运算放大器 =====
  'f-ch4-decomp': {
    plateId: 'diff_amp_full',
    diagramTitle: '差分放大电路双端输入拆分为差模与共模分量图',
    quantities: [
      { symbol: '$u_{i1},\\,u_{i2}$', meaning: '左、右两只对称输入管基极各自接入的原始电压信号' },
      { symbol: '$u_{id} = u_{i1} - u_{i2}$', meaning: '两输入端电位之差，即差分电路有效放大的差模输入分量' },
      { symbol: '$u_{ic} = \\frac{u_{i1}+u_{i2}}{2}$', meaning: '两输入端电位平均值，即需要抑制的共模干扰分量' },
      { symbol: '$A_{ud},\\,A_{uc}$', meaning: '电路对差模信号与共模信号各自的电压放大倍数' },
    ],
  },
  'f-ch4-q': {
    plateId: 'diff_amp_full',
    diagramTitle: '长尾对称差分放大电路直流偏置回路物理量图',
    quantities: [
      { symbol: '$-V_{EE},\\,+V_{CC}$', meaning: '底部负电源与顶部正电源，共同提供对称管静态偏置' },
      { symbol: '$R_e$', meaning: '两管发射极公共长尾电阻，内部流过 $I_{E1Q}+I_{E2Q}=2I_{EQ}$' },
      { symbol: '$I_{EQ1} = I_{EQ2}$', meaning: '单只三极管的静态发射极电流，等于尾总电流的一半' },
      { symbol: '$R_c,\\,U_{CQ}$', meaning: '单侧集电极电阻与集电极静态对地电位' },
    ],
  },
  'f-ch4-dd': {
    plateId: 'diff_amp_full',
    diagramTitle: '双端输入双端输出差分放大差模半电路图',
    quantities: [
      { symbol: '$R_b,\\,r_{be}$', meaning: '单侧基极电阻与三极管微变输入电阻，双端差模输入电阻为其和的 $2$ 倍' },
      { symbol: '$R_c,\\,\\frac{1}{2}R_L$', meaning: '双端负载 $R_L$ 中点对差模交流接地，每侧半电路分担 $\\frac{1}{2}R_L$' },
      { symbol: '$R_o = 2R_c$', meaning: '跨接在两集电极输出端之间的双端输出电阻' },
      { symbol: '$A_{uc} = 0,\\,K_{\\mathrm{CMR}} = \\infty$', meaning: '理想对称下双端相减将共模输出完全抵消' },
    ],
  },
  'f-ch4-ds': {
    plateId: 'diff_amp_full',
    diagramTitle: '双端输入单端输出长尾差分放大差模与共模半电路图',
    quantities: [
      { symbol: '$R_c \\parallel R_L$', meaning: '单端输出取自某一管集电极对地，全部负载 $R_L$ 并联在该侧 $R_c$ 上' },
      { symbol: '$2(R_b + r_{be})$', meaning: '单端输出只取双端输出的一半幅度，故差模增益分母多出系数 $2$' },
      { symbol: '$2(1+\\beta)R_e$', meaning: '共模半电路中尾电阻拆为 $2R_e$ 折算到基极回路的强负反馈电阻' },
      { symbol: '$K_{\\mathrm{CMR}} = |A_{ud}/A_{uc}|$', meaning: '衡量差分电路放大差模同时抑制共模温漂的能力指标' },
    ],
  },
  'f-ch4-cs': {
    plateId: 'ch4_current_mirror',
    diagramTitle: '镜像电流源与微电流源电路物理量标注图',
    quantities: [
      { symbol: '$R,\\,I_R$', meaning: '左侧基准支路电阻与基准参考电流 $I_R = (V_{CC}-U_{BE})/R$' },
      { symbol: '$T_1,\\,T_2$', meaning: '特性对称的镜像对管，共同基极电位锁定输出支路电流' },
      { symbol: '$I_{C2}$', meaning: '右侧恒流输出端提供的稳定集电极输出电流' },
      { symbol: '$R_{e2}$', meaning: '微电流源接入 $T_2$ 发射极的小阻值电阻，借压差获得微安级输出' },
    ],
  },

  // ===== 第 5 章 放大电路中的负反馈 =====
  'f-ch5-general': {
    plateId: 'fb_block_net',
    diagramTitle: '负反馈系统方框图与开环、反馈、闭环物理量关系图',
    quantities: [
      { symbol: '$\\dot{A} = \\dot{X}_o / \\dot{X}_{id}$', meaning: '基本放大电路开环放大倍数，输入量为净输入 $\\dot{X}_{id}$' },
      { symbol: '$\\dot{F} = \\dot{X}_f / \\dot{X}_o$', meaning: '反馈网络传输系数，表征从输出端回送至输入端的比例' },
      { symbol: '$1 + \\dot{A}\\dot{F}$', meaning: '反馈深度，模值远大于 $1$ 时即满足深度负反馈条件' },
      { symbol: '$\\dot{A}_f = \\dot{X}_o / \\dot{X}_i$', meaning: '引入反馈后的闭环放大倍数，深度负反馈下近似等于 $1/\\dot{F}$' },
    ],
  },
  'f-ch5-vs': {
    plateId: 'fb_four_circuits',
    diagramTitle: '电压串联深度负反馈典型电路与反馈节点图',
    quantities: [
      { symbol: '$u_i,\\,u_f$', meaning: '输入电压与反馈分压电压分别加在异点，深度负反馈下 $u_i \\approx u_f$' },
      { symbol: '$u_o$', meaning: '受稳定控制的输出电压，经电阻网络分压取样' },
      { symbol: '$R_1,\\,R_f$', meaning: '决定电压反馈系数 $F_{uu} = R_1/(R_1+R_f)$ 的分压电阻' },
      { symbol: '$A_{uf} \\approx 1 + R_f/R_1$', meaning: '同相闭环电压放大倍数，结果仅由外接电阻比值决定' },
    ],
  },
  'f-ch5-vp': {
    plateId: 'fb_four_circuits',
    diagramTitle: '电压并联深度负反馈节点电流与虚地图',
    quantities: [
      { symbol: '$u_s,\\,R_s$', meaning: '外部输入信号源电压与串联输入电阻，决定输入电流 $i_i \\approx u_s/R_s$' },
      { symbol: '$i_i,\\,i_f$', meaning: '在同一输入虚地节点按并联电流相减，深度负反馈下 $i_i \\approx i_f$' },
      { symbol: '$R_f$', meaning: '跨接在输出电压端与输入节点之间的反馈电阻' },
      { symbol: '$R_{uf} = u_o / i_i$', meaning: '互阻闭环增益，深度负反馈下近似为 $-R_f$' },
    ],
  },
  'f-ch5-cs': {
    plateId: 'fb_four_circuits',
    diagramTitle: '电流串联深度负反馈取样电阻与输出回路图',
    quantities: [
      { symbol: '$i_o,\\,R_L$', meaning: '受稳定控制的输出负载电流与负载电阻，输出电压为 $\\pm i_o R_L$' },
      { symbol: '$R_f$', meaning: '串接在输出电流回路中产生反馈电压 $u_f = i_o R_f$ 的电流取样电阻' },
      { symbol: '$u_i \\approx u_f$', meaning: '串联负反馈使输入电压近似等于取样电阻上的反馈电压' },
      { symbol: '$G_{uf} = i_o / u_i$', meaning: '互导闭环增益，再乘 $\\pm R_L$ 即可换算为闭环电压增益 $A_{uf}$' },
    ],
  },
  'f-ch5-cp': {
    plateId: 'fb_four_circuits',
    diagramTitle: '电流并联深度负反馈分流取样与节点图',
    quantities: [
      { symbol: '$i_o$', meaning: '受控输出电流，流经电阻 $R_e$ 与 $R_f$ 并联网络按比例分流' },
      { symbol: '$i_f,\\,i_i$', meaning: '回送至输入虚地节点的反馈电流与信号源输入电流，满足 $i_i \\approx i_f$' },
      { symbol: '$R_e,\\,R_f$', meaning: '构成分流取样网络的两只反馈电阻，决定 $A_{if} \\approx 1 + R_f/R_e$' },
      { symbol: '$R_s,\\,R_L$', meaning: '输入串联电阻与输出负载电阻，用于将 $A_{if}$ 换算为 $A_{usf}$' },
    ],
  },
  'f-ch5-perf': {
    plateId: 'fb_ri_ro',
    diagramTitle: '四种负反馈对环内输入输出电阻及通频带影响图',
    quantities: [
      { symbol: '$R_{if},\\,R_i$', meaning: '反馈环路内部的闭环输入电阻与开环输入电阻，串联乘、并联除' },
      { symbol: '$R_{of},\\,R_o$', meaning: '不含外部负载的闭环输出电阻与开环输出电阻，电压除、电流乘' },
      { symbol: '$1 + AF$', meaning: '反馈深度，同时决定增益稳定性提升倍率与通频带展宽倍率' },
      { symbol: '$f_{Lf},\\,f_{Hf}$', meaning: '引入负反馈后降低的下限频率与抬高的上限频率' },
    ],
  },

  // ===== 第 6 章 集成运算放大器运算与比较器 =====
  'f-ch6-prop': {
    plateId: 'opamp_ops_suite',
    diagramTitle: '反相比例、同相比例与电压跟随器电路标注图',
    quantities: [
      { symbol: '$R_1,\\,R_f$', meaning: '输入支路电阻与跨接在反相输入端和输出端之间的负反馈电阻' },
      { symbol: '$u_i,\\,u_o$', meaning: '输入电压信号与运算放大器线性区输出电压' },
      { symbol: '$u_+,\\,u_-$', meaning: '同相与反相输入端电位，线性负反馈区满足虚短 $u_+ = u_-$' },
      { symbol: '$R\' = R_1 \\parallel R_f$', meaning: '接于另一输入端的直流平衡电阻，用于减小输入偏置电流误差' },
    ],
  },
  'f-ch6-diff': {
    plateId: 'opamp_ops_suite',
    diagramTitle: '反相求和与差分减法运算电路元件标注图',
    quantities: [
      { symbol: '$u_{i1},\\,u_{i2}$', meaning: '分别接入反相支路与同相支路的两路输入电压信号' },
      { symbol: '$R_1,\\,R_2$', meaning: '反相输入侧串联电阻与反馈电阻，决定反相支路比例系数 $-R_2/R_1$' },
      { symbol: '$R_3,\\,R_4$', meaning: '同相输入侧分压电阻，决定同相端对地分压比 $R_4/(R_3+R_4)$' },
      { symbol: '$u_o$', meaning: '两路信号按叠加定理共同产生的输出电压' },
    ],
  },
  'f-ch6-int': {
    plateId: 'opamp_ops_suite',
    diagramTitle: '反相积分电路与反相微分电路元件位置对照图',
    quantities: [
      { symbol: '$R,\\,C$', meaning: '决定积分或微分时间常数 $RC$ 的输入与反馈支路元件' },
      { symbol: '$u_i,\\,u_o(t)$', meaning: '输入电压与随时间变化的输出电压波形' },
      { symbol: '$u_o(0)$', meaning: '积分起始时刻 $t = 0$ 时反馈电容两端的初始电压值' },
      { symbol: '$u_- = u_+ = 0$', meaning: '反相端虚地，输入电流全部流经反馈支路完成积分或微分' },
    ],
  },
  'f-ch6-filter': {
    plateId: 'opamp_vcvs_filter',
    diagramTitle: '二阶压控电压源低通有源滤波器元件与稳定条件图',
    quantities: [
      { symbol: '$R,\\,C$', meaning: '两节同参数低通选频网络电阻与电容，决定特征频率 $f_0 = \\frac{1}{2\\pi RC}$' },
      { symbol: '$R_1,\\,R_f$', meaning: '决定同相放大通带增益 $A_{uf} = 1 + R_f/R_1$ 的负反馈电阻' },
      { symbol: '$Q = \\frac{1}{3 - A_{uf}}$', meaning: '决定特征频率处幅频尖峰大小的品质因数' },
      { symbol: '$A_{uf} < 3$', meaning: '避免滤波电路发生自激振荡的稳定性必要条件' },
    ],
  },
  'f-ch6-hyst': {
    plateId: 'comparator_hyst',
    diagramTitle: '滞回电压比较器正反馈电阻网与双向阈值传输特性图',
    quantities: [
      { symbol: '$R_1,\\,R_2$', meaning: '构成同相端正反馈分压网络的输入与反馈电阻' },
      { symbol: '$\\pm U_Z$', meaning: '输出端经双向稳压管限幅后的高、低饱和输出电平' },
      { symbol: '$U_{\\mathrm{REF}}$', meaning: '接入比较器参考支路以平移滞回窗口中心的直流参考电压' },
      { symbol: '$U_{T+},\\,U_{T-},\\,\\Delta U_T$', meaning: '上升与下降翻转门限电压及两者之差即回差宽度' },
    ],
  },
  'f-ch6-comp-single': {
    plateId: 'opamp_modes',
    diagramTitle: '集成运算放大器开环饱和区单门限比较器传输特性图',
    quantities: [
      { symbol: '$u_+,\\,u_-$', meaning: '运放同相与反相输入端电位，令 $u_+ = u_-$ 即可解出翻转门限 $U_T$' },
      { symbol: '$\\pm U_{\\mathrm{OM}},\\,\\pm U_Z$', meaning: '运放正负电源饱和电平或外接稳压管钳位输出电平' },
      { symbol: '$i_+ = i_- = 0$', meaning: '开环非线性区虚短失效但虚断条件依然严格成立' },
    ],
  },

  // ===== 第 7 章 波形发生电路 =====
  'f-ch7-bark': {
    plateId: 'wien_bridge',
    diagramTitle: '正弦波自激振荡放大与选频正反馈闭环结构图',
    quantities: [
      { symbol: '$\\dot{A},\\,\\varphi_A$', meaning: '基本放大电路的电压放大倍数幅值与附加相移' },
      { symbol: '$\\dot{F},\\,\\varphi_F$', meaning: '选频正反馈网络的传输系数幅值与相移' },
      { symbol: '$|\\dot{A}\\dot{F}| > 1$', meaning: '接通电源后使微弱噪声信号逐步放大起振的振幅起振条件' },
      { symbol: '$\\varphi_A + \\varphi_F = 2n\\pi$', meaning: '保证振荡频率处构成纯正反馈的相位平衡条件' },
    ],
  },
  'f-ch7-rc': {
    plateId: 'wien_bridge',
    diagramTitle: 'RC 文氏电桥选频网络与同相负反馈稳幅臂结构图',
    quantities: [
      { symbol: '$R,\\,C$', meaning: '同相端串并联对称选频元件，唯一决定振荡频率 $f_0 = \\frac{1}{2\\pi RC}$' },
      { symbol: '$\\dot{F}(f_0) = \\frac{1}{3}$', meaning: '谐振频率处正反馈网络传输系数最大且相移为零' },
      { symbol: '$R_1,\\,R_f$', meaning: '反相端同相比例负反馈电阻，决定闭环增益 $A_{uf} = 1 + R_f/R_1$' },
      { symbol: '$R_f > 2R_1$', meaning: '保证起振增益大于 $3$ 倍的电阻取值条件' },
    ],
  },
  'f-ch7-lc': {
    plateId: 'lc_oscillator',
    diagramTitle: 'LC 三点式振荡电路电抗连接与射同基反判据图',
    quantities: [
      { symbol: '$X_{be},\\,X_{ce}$', meaning: '接于发射极与基极、发射极与集电极间的两只同性质电抗元件' },
      { symbol: '$X_{bc}$', meaning: '接于基极与集电极之间的异性质电抗元件' },
      { symbol: '$C_1,\\,C_2$', meaning: '电容三点式振荡电路中的两只串联调谐电容，总容值 $C=\\frac{C_1C_2}{C_1+C_2}$' },
      { symbol: '$L_1,\\,L_2,\\,M$', meaning: '电感三点式抽头线圈两段电感与互感，总电感 $L = L_1 + L_2 + 2M$' },
    ],
  },
  'f-ch7-rect': {
    plateId: 'wave_gen_cascade',
    diagramTitle: '滞回比较器与积分器级联矩形波—三角波发生电路图',
    quantities: [
      { symbol: '$R_1,\\,R_2$', meaning: '滞回比较器正反馈分压电阻，决定翻转门限比值 $B$ 与三角波幅值 $U_{om}$' },
      { symbol: '$R,\\,R_3,\\,C$', meaning: '充电支路电阻或积分器时间常数元件，与门限共同决定振荡周期 $T$' },
      { symbol: '$\\pm U_Z$', meaning: '方波输出端经双向稳压管限幅后的对称输出电平' },
      { symbol: '$T,\\,U_{om}$', meaning: '完整波形振荡周期与三角波输出电压峰值' },
    ],
  },

  // ===== 第 8 章 功率放大电路 =====
  'f-ch8-ocl': {
    plateId: 'power_ocl_otl',
    diagramTitle: '双电源互补对称功率放大电路物理量标注图',
    quantities: [
      { symbol: '$\\pm V_{CC}$', meaning: '分别供给上方 NPN 管与下方 PNP 管的正负对称直流电源' },
      { symbol: '$R_L$', meaning: '接在两管公共发射极输出端与参考地之间的扬声器或负载电阻' },
      { symbol: '$U_{CES},\\,U_{om}$', meaning: '功放管临界饱和压降与负载上最大不失真正弦电压峰值' },
      { symbol: '$P_{om},\\,P_{V\\max},\\,\\eta_{\\max}$', meaning: '最大不失真输出功率、电源供给最大直流功率与最高转换效率' },
    ],
  },
  'f-ch8-select': {
    plateId: 'power_ocl_otl',
    diagramTitle: '互补对称功放单管管耗与极限耐压耐流参数位置图',
    quantities: [
      { symbol: '$P_{T1\\max}$', meaning: '单只功放管在 $U_{om} \\approx 0.64 V_{CC}$ 处出现的最大耗散功率，约 $0.2 P_{om}$' },
      { symbol: '$U_{(\\mathrm{BR})CEO}$', meaning: '单管截止时承受的最高集射反向电压，须大于双电源总压差 $2V_{CC}$' },
      { symbol: '$I_{CM}$', meaning: '单管导通峰值集电极电流上限，须大于满幅输出峰值电流 $V_{CC}/R_L$' },
      { symbol: '$P_{CM}$', meaning: '功放管自身允许的最大集电极耗散功率，须大于 $P_{T1\\max}$' },
    ],
  },
  'f-ch8-otl': {
    plateId: 'power_ocl_otl',
    diagramTitle: '单电源带输出大电容互补对称功放电路图',
    quantities: [
      { symbol: '$+V_{CC}$', meaning: '单极性直流供电电源，下方 PNP 管集电极直接接地' },
      { symbol: '$C$', meaning: '串联在发射极中点与负载之间的大电容，静态充电至 $\\frac{1}{2}V_{CC}$ 充当负半周电源' },
      { symbol: '$R_L$', meaning: '交流输出负载电阻，负载上最大不失真峰值约为 $\\frac{1}{2}V_{CC}$' },
      { symbol: '$P_{om} = \\frac{V_{CC}^2}{8R_L}$', meaning: '将双电源公式中的 $V_{CC}$ 替换为 $\\frac{1}{2}V_{CC}$ 所得的最大输出功率' },
    ],
  },

  // ===== 第 9 章 直流稳压电源 =====
  'f-ch9-rect': {
    plateId: 'psu_rect_reg',
    diagramTitle: '单相桥式整流与电容滤波电路物理量标注图',
    quantities: [
      { symbol: '$U_2$', meaning: '电源变压器副边绕组输出的交流正弦电压有效值' },
      { symbol: '$D_1\\text{--}D_4$', meaning: '组成桥式全波整流的四只二极管，每只承受平均电流 $0.5 I_o$ 与反压 $\\sqrt{2}U_2$' },
      { symbol: '$C$', meaning: '并联在整流桥输出端的滤波电容，满载需满足 $R_L C \\ge (3\\sim 5)T/2$' },
      { symbol: '$U_o$', meaning: '整流滤波后送往稳压级或负载的直流平均电压' },
    ],
  },
  'f-ch9-reg': {
    plateId: 'psu_rect_reg',
    diagramTitle: '串联型可调直流稳压电路取样电阻与基准位置图',
    quantities: [
      { symbol: '$T_1$', meaning: '串联在输入与输出主回路中的电压调整管，通过调节管压降稳压' },
      { symbol: '$U_{\\mathrm{ref}}$', meaning: '稳压管 $D_Z$ 提供的基准参考电压，运放比较时即等于 $U_Z$' },
      { symbol: '$R_1,\\,R_2,\\,R_3$', meaning: '自上而下依次串联的取样电阻、可调电位器与接地电阻' },
      { symbol: '$U_{o\\min},\\,U_{o\\max}$', meaning: '电位器滑片移至最上端得到的最低输出与移至最下端得到的最高输出' },
    ],
  },
  'f-ch9-sr': {
    plateId: 'psu_rect_reg',
    diagramTitle: '直流稳压电源输入波动与负载变化指标定义图',
    quantities: [
      { symbol: '$\\Delta U_I,\\,U_I$', meaning: '稳压电路左侧未稳直流输入电压的变化量与原值' },
      { symbol: '$\\Delta U_o,\\,U_o$', meaning: '右侧稳压输出电压随电网或负载变化产生的微小波动量与输出值' },
      { symbol: '$\\Delta I_o$', meaning: '右侧负载电流的变化量，用于衡量输出内阻大小' },
      { symbol: '$S_r,\\,R_o$', meaning: '稳压系数与等效输出电阻，两项指标越小表明稳压性能越好' },
    ],
  },
};
