import {
  evalWienBodePoint,
  simulateSquareTriangleRK4,
  simulateWienBridgeRK4,
} from './analogSolvers';
import { baseAxisStyle, baseTooltip, type EChartsLabConfig } from './echartsLabsPart1';

export const ECHARTS_LABS_PART2: Record<string, EChartsLabConfig> = {
  /* 15. 场效应管带载负载效应 */
  fet_ac_model: {
    badge: '负载效应曲线仪',
    title: '场效应管低频跨导 gm 与负载电阻 RL 对电压增益 Au 的定量影响',
    sliders: [
      { key: 'gm', label: '低频跨导 gm', unit: 'mS', min: 1.0, max: 6.0, step: 0.5, defaultValue: 3.0 },
      { key: 'rl', label: '外接负载电阻 RL', unit: 'kΩ', min: 1.0, max: 20.0, step: 1.0, defaultValue: 4.0 },
    ],
    presets: [
      { label: '重负载 RL=2kΩ', values: { gm: 3.0, rl: 2.0 } },
      { label: '匹配负载 RL=4kΩ (半增益)', values: { gm: 3.0, rl: 4.0 } },
      { label: '轻负载 RL=20kΩ (近空载)', values: { gm: 3.0, rl: 20.0 } },
    ],
    statusLine: (p) => {
      const gm = p.gm ?? 3;
      const rl = p.rl ?? 4;
      const rd = 4;
      const au0 = -gm * rd;
      const au = -gm * ((rd * rl) / (rd + rl));
      return `漏极电阻取 4 kΩ 时，空载增益为 ${au0.toFixed(1)}；接入 ${rl} kΩ 负载后，输出分压保留 ${(rl / (rd + rl) * 100).toFixed(1)}%，带载增益变为 ${au.toFixed(2)}。`;
    },
    liveLatex: (p) => {
      const gm = p.gm ?? 3;
      const rl = p.rl ?? 4;
      const rd = 4;
      const reff = (rd * rl) / (rd + rl);
      return `R_d' = R_d \\parallel R_L = ${reff.toFixed(2)}\\,\\mathrm{k\\Omega},\\quad A_u = -g_m R_d' = -${gm.toFixed(1)} \\times ${reff.toFixed(2)} = ${(-gm * reff).toFixed(2)}`;
    },
    metrics: (p) => {
      const gm = p.gm ?? 3;
      const rl = p.rl ?? 4;
      const rd = 4;
      const reff = (rd * rl) / (rd + rl);
      return [
        { label: '空载增益 Au0', value: `${(-gm * rd).toFixed(1)}`, tone: 'blue' },
        { label: '带载等效电阻', value: `${reff.toFixed(2)} kΩ`, tone: 'gold' },
        { label: '带载增益 Au', value: `${(-gm * reff).toFixed(2)}`, tone: 'green' },
        { label: '负载保留率', value: `${((rl / (rd + rl)) * 100).toFixed(1)}%`, tone: rl < rd ? 'red' : 'green' },
      ];
    },
    buildOption: (p, c) => {
      const gm = p.gm ?? 3;
      const rl = p.rl ?? 4;
      const rd = 4;
      const pts: Array<[number, number]> = [];
      for (let k = 1; k <= 160; k += 1) {
        const rv = (k / 160) * 20;
        pts.push([Number(rv.toFixed(2)), Number((gm * ((rd * rv) / (rd + rv))).toFixed(3))]);
      }
      const cur = gm * ((rd * rl) / (rd + rl));
      const ax = baseAxisStyle(c);
      return {
        backgroundColor: c.bg,
        tooltip: baseTooltip(c),
        grid: { left: 54, right: 24, top: 34, bottom: 42 },
        xAxis: { type: 'value', name: '负载电阻 RL (kΩ)', nameLocation: 'middle', nameGap: 25, min: 0, max: 20, ...ax },
        yAxis: { type: 'value', name: '带载增益幅值 |Au|', min: 0, max: Math.ceil(gm * rd * 1.2), ...ax },
        series: [
          {
            name: '带载增益 |Au|',
            type: 'line',
            showSymbol: false,
            data: pts,
            lineStyle: { color: c.amber, width: 2.8 },
            areaStyle: { color: c.amberSoft },
            markLine: {
              silent: true,
              symbol: 'none',
              lineStyle: { color: c.blue, type: 'dashed' },
              data: [{ yAxis: gm * rd }],
              label: { formatter: `空载上限 |Au0| = ${(gm * rd).toFixed(1)}`, color: c.blue, position: 'insideEndTop' },
            },
            markPoint: {
              symbol: 'circle',
              symbolSize: 11,
              itemStyle: { color: c.green, borderColor: c.bg, borderWidth: 2 },
              data: [{ coord: [rl, Number(cur.toFixed(2))], name: '当前负载' }],
            },
          },
        ],
      };
    },
  },

  /* 16. 两级级联接口负载效应 */
  two_stage_cascade: {
    badge: '级联阻抗分析仪',
    title: '两级级联中后级输入电阻 Ri2 对前级增益 Au1 的影响曲线',
    sliders: [
      { key: 'ri2', label: '第二级输入电阻 Ri2', unit: 'kΩ', min: 1, max: 30, step: 1, defaultValue: 6 },
      { key: 'rc1', label: '第一级集电极电阻 Rc1', unit: 'kΩ', min: 1, max: 10, step: 1, defaultValue: 3 },
    ],
    presets: [
      { label: '共射接共射 (Ri2=2kΩ 跌落大)', values: { ri2: 2, rc1: 3 } },
      { label: '共射接共集 (Ri2=25kΩ 隔离好)', values: { ri2: 25, rc1: 3 } },
    ],
    statusLine: (p) => {
      const ri2 = p.ri2 ?? 6;
      const rc1 = p.rc1 ?? 3;
      const rl1 = (rc1 * ri2) / (rc1 + ri2);
      return `第二级输入电阻并联到第一级输出端，使第一级实际交流负载降为 ${rl1.toFixed(2)} kΩ，保留空载增益的 ${((rl1 / rc1) * 100).toFixed(1)}%。`;
    },
    liveLatex: (p) => {
      const ri2 = p.ri2 ?? 6;
      const rc1 = p.rc1 ?? 3;
      const rl1 = (rc1 * ri2) / (rc1 + ri2);
      const au1 = -(60 * rl1) / 1.5;
      return `R_{L1}' = R_{c1} \\parallel R_{i2} = ${rl1.toFixed(2)}\\,\\mathrm{k\\Omega},\\quad \\dot{A}_{u1} = -\\frac{60 \\times ${rl1.toFixed(2)}}{1.5} = ${au1.toFixed(1)}`;
    },
    metrics: (p) => {
      const ri2 = p.ri2 ?? 6;
      const rc1 = p.rc1 ?? 3;
      const rl1 = (rc1 * ri2) / (rc1 + ri2);
      const au1 = -(60 * rl1) / 1.5;
      const au2 = ri2 >= 12 ? 0.98 : -35;
      return [
        { label: '前级实际负载', value: `${rl1.toFixed(2)} kΩ`, tone: 'gold' },
        { label: '第一级增益 Au1', value: `${au1.toFixed(1)}`, tone: 'blue' },
        { label: '前级增益保留率', value: `${((rl1 / rc1) * 100).toFixed(1)}%`, tone: rl1 / rc1 < 0.5 ? 'red' : 'green' },
        { label: '两级总增益 Au', value: `${(au1 * au2).toFixed(0)}`, tone: 'green' },
      ];
    },
    buildOption: (p, c) => {
      const ri2 = p.ri2 ?? 6;
      const rc1 = p.rc1 ?? 3;
      const auMax = (60 * rc1) / 1.5;
      const pts: Array<[number, number]> = [];
      for (let k = 1; k <= 160; k += 1) {
        const rv = (k / 160) * 30;
        pts.push([Number(rv.toFixed(2)), Number(((60 * ((rc1 * rv) / (rc1 + rv))) / 1.5).toFixed(2))]);
      }
      const cur = (60 * ((rc1 * ri2) / (rc1 + ri2))) / 1.5;
      const ax = baseAxisStyle(c);
      return {
        backgroundColor: c.bg,
        tooltip: baseTooltip(c),
        grid: { left: 56, right: 24, top: 34, bottom: 42 },
        xAxis: { type: 'value', name: '第二级输入电阻 Ri2 (kΩ)', nameLocation: 'middle', nameGap: 25, min: 0, max: 30, ...ax },
        yAxis: { type: 'value', name: '第一级增益 |Au1|', min: 0, max: Math.ceil(auMax * 1.2), ...ax },
        series: [
          {
            name: '前级带载增益 |Au1|',
            type: 'line',
            showSymbol: false,
            data: pts,
            lineStyle: { color: c.amber, width: 2.8 },
            areaStyle: { color: c.amberSoft },
            markLine: {
              silent: true,
              symbol: 'none',
              lineStyle: { color: c.blue, type: 'dashed' },
              data: [{ yAxis: auMax }],
              label: { formatter: `空载上限 ${auMax.toFixed(0)}`, color: c.blue, position: 'insideEndTop' },
            },
            markPoint: {
              symbol: 'circle',
              symbolSize: 11,
              itemStyle: { color: ri2 >= 12 ? c.green : c.red, borderColor: c.bg, borderWidth: 2 },
              data: [{ coord: [ri2, Number(cur.toFixed(1))], name: '当前级联点' }],
            },
          },
        ],
      };
    },
  },

  /* 17. 阻容耦合与直接耦合双通道波形对比 */
  coupling_compare: {
    badge: '耦合方式示波器',
    title: '阻容耦合 (无直流分量) 与直接耦合 (叠加静态电位及温漂) 双通道对比',
    sliders: [
      { key: 'uoq', label: '直接耦合静态电位 UOQ', unit: 'V', min: 1.0, max: 6.0, step: 0.5, defaultValue: 3.5 },
      { key: 'drift', label: '温度引起的零点漂移', unit: 'V', min: 0.0, max: 2.0, step: 0.2, defaultValue: 0.8 },
    ],
    presets: [
      { label: '常温小漂移', values: { uoq: 3.5, drift: 0.4 } },
      { label: '高温明显零点漂移', values: { uoq: 3.5, drift: 1.8 } },
    ],
    statusLine: (p) => {
      const uoq = p.uoq ?? 3.5;
      const dr = p.drift ?? 0.8;
      return `阻容耦合隔断直流分量使输出始终围绕 0 V 摆动；单端直接耦合输出抬升至 +${uoq.toFixed(1)} V 并叠加 +${dr.toFixed(1)} V 缓慢漂移。`;
    },
    liveLatex: (p) => {
      const uoq = p.uoq ?? 3.5;
      const dr = p.drift ?? 0.8;
      return `u_{O\\text{阻容}} = \\Delta u_o\\;(U_{OQ}=0),\\quad u_{O\\text{直耦}} = ${uoq.toFixed(1)} + ${dr.toFixed(1)}\\frac{t}{4T} + \\Delta u_o\\;(\\mathrm{V})`;
    },
    metrics: (p) => {
      const uoq = p.uoq ?? 3.5;
      const dr = p.drift ?? 0.8;
      return [
        { label: '阻容耦合静态值', value: '0.00 V (电容隔直)', tone: 'gold' },
        { label: '直耦单端静态值', value: `+${uoq.toFixed(1)} V`, tone: 'blue' },
        { label: '温漂偏移幅度', value: `+${dr.toFixed(1)} V`, tone: dr > 1 ? 'red' : 'normal' },
        { label: '消除温漂结构', value: '对称差分双端输出 (UOQ=0)', tone: 'green' },
      ];
    },
    buildOption: (p, c) => {
      const uoq = p.uoq ?? 3.5;
      const dr = p.drift ?? 0.8;
      const rcPts: Array<[number, number]> = [];
      const dcPts: Array<[number, number]> = [];
      const basePts: Array<[number, number]> = [];
      for (let k = 0; k <= 240; k += 1) {
        const t = (k / 240) * 4;
        const ac = 1.5 * Math.sin(t * Math.PI * 2);
        const shift = uoq + (t / 4) * dr;
        rcPts.push([Number(t.toFixed(3)), Number(ac.toFixed(3))]);
        dcPts.push([Number(t.toFixed(3)), Number((shift + ac).toFixed(3))]);
        basePts.push([Number(t.toFixed(3)), Number(shift.toFixed(3))]);
      }
      const ax = baseAxisStyle(c);
      return {
        backgroundColor: c.bg,
        tooltip: baseTooltip(c),
        legend: { top: 6, right: 12, textStyle: { color: c.ink2, fontSize: 11 } },
        grid: { left: 54, right: 24, top: 38, bottom: 42 },
        xAxis: { type: 'value', name: '时间 t / T', nameLocation: 'middle', nameGap: 25, min: 0, max: 4, ...ax },
        yAxis: { type: 'value', name: '输出电压 uO (V)', min: -3, max: 10, ...ax },
        series: [
          { name: '直接耦合零漂基准线', type: 'line', showSymbol: false, data: basePts, lineStyle: { color: c.red, width: 1.5, type: 'dashed' } },
          { name: '直接耦合单端输出', type: 'line', showSymbol: false, data: dcPts, lineStyle: { color: c.blue, width: 2.5 } },
          { name: '阻容耦合纯交流输出', type: 'line', showSymbol: false, data: rcPts, lineStyle: { color: c.amber, width: 2.7 }, areaStyle: { color: c.amberSoft } },
        ],
      };
    },
  },

  /* 18. 理想运放开环/正反馈/负反馈传输特性 */
  opamp_modes: {
    badge: '运放传输特性仪',
    title: '集成运放线性放大区 (虚短成立) 与正负饱和区边界特性',
    sliders: [
      { key: 'logAod', label: '开环增益对数 log10(Aod)', unit: '', min: 2, max: 5, step: 0.5, defaultValue: 3.5 },
      { key: 'udMv', label: '差模净输入电压 u+ − u−', unit: 'mV', min: -10, max: 10, step: 0.2, defaultValue: 0.6 },
    ],
    presets: [
      { label: '负反馈线性区 (虚短)', values: { logAod: 4.0, udMv: 0.4 } },
      { label: '开环正饱和 (+12V)', values: { logAod: 4.0, udMv: 5.0 } },
      { label: '开环负饱和 (−12V)', values: { logAod: 4.0, udMv: -5.0 } },
    ],
    statusLine: (p) => {
      const aod = Math.pow(10, p.logAod ?? 3.5);
      const ud = p.udMv ?? 0.6;
      const sat = Math.abs(aod * (ud / 1000)) >= 12;
      return sat
        ? '输出已经进入饱和区，虚断依然成立，而两输入端不再满足电位相等的虚短条件。'
        : `线性区宽度仅 ±${((12 / aod) * 1000).toFixed(2)} mV，输出未饱和时两输入端电位几乎相等。`;
    },
    liveLatex: (p) => {
      const aod = Math.pow(10, p.logAod ?? 3.5);
      const ud = p.udMv ?? 0.6;
      const uo = Math.max(-12, Math.min(12, aod * (ud / 1000)));
      return `u_o = \\operatorname{sat}_{\\pm 12}\\!\\left(${aod.toFixed(0)} \\times ${ud.toFixed(2)}\\,\\mathrm{mV}\\right) = ${uo.toFixed(2)}\\,\\mathrm{V},\\quad i_+ = i_- = 0`;
    },
    metrics: (p) => {
      const aod = Math.pow(10, p.logAod ?? 3.5);
      const ud = p.udMv ?? 0.6;
      const raw = aod * (ud / 1000);
      const sat = Math.abs(raw) >= 12;
      return [
        { label: '开环增益 Aod', value: `${aod.toFixed(0)}`, tone: 'blue' },
        { label: '输出电压 uo', value: `${Math.max(-12, Math.min(12, raw)).toFixed(2)} V`, tone: sat ? 'red' : 'green' },
        { label: '虚断 i+=i−=0', value: '全区恒成立', tone: 'green' },
        { label: '虚短 u+=u−', value: sat ? '饱和区不成立' : '线性区严格成立', tone: sat ? 'red' : 'green' },
      ];
    },
    buildOption: (p, c) => {
      const aod = Math.pow(10, p.logAod ?? 3.5);
      const ud = p.udMv ?? 0.6;
      const edge = Math.min(10, (12 / aod) * 1000);
      const pts: Array<[number, number]> = [];
      for (let k = 0; k <= 240; k += 1) {
        const xm = -10 + (k / 240) * 20;
        pts.push([Number(xm.toFixed(3)), Number(Math.max(-12, Math.min(12, aod * (xm / 1000))).toFixed(3))]);
      }
      const curY = Math.max(-12, Math.min(12, aod * (ud / 1000)));
      const sat = Math.abs(aod * (ud / 1000)) >= 12;
      const ax = baseAxisStyle(c);
      return {
        backgroundColor: c.bg,
        tooltip: baseTooltip(c),
        grid: { left: 54, right: 24, top: 34, bottom: 42 },
        xAxis: { type: 'value', name: '差模净输入 u+ − u− (mV)', nameLocation: 'middle', nameGap: 25, min: -10, max: 10, ...ax },
        yAxis: { type: 'value', name: '输出电压 uo (V)', min: -15, max: 15, ...ax },
        series: [
          {
            name: '电压传输特性',
            type: 'line',
            showSymbol: false,
            data: pts,
            lineStyle: { color: c.ink, width: 2.8 },
            markArea: {
              silent: true,
              data: [[{ name: '线性区', xAxis: -edge, itemStyle: { color: c.greenSoft } }, { xAxis: edge }]],
              label: { color: c.green, fontSize: 10.5 },
            },
            markPoint: {
              symbol: 'circle',
              symbolSize: 12,
              itemStyle: { color: sat ? c.red : c.green, borderColor: c.bg, borderWidth: 2 },
              data: [{ coord: [ud, Number(curY.toFixed(2))], name: '当前工作点' }],
            },
          },
        ],
      };
    },
  },

  /* 19. 差分放大电路分解与共模抑制比双屏仪 */
  diff_amp_full: {
    badge: '差分信号分解仪',
    title: '任意双端输入的差模与共模分量分解及长尾电阻抑制曲线',
    sliders: [
      { key: 'u1', label: '左输入幅值 uI1', unit: 'mV', min: -10, max: 20, step: 1, defaultValue: 12 },
      { key: 'u2', label: '右输入幅值 uI2', unit: 'mV', min: -10, max: 20, step: 1, defaultValue: 8 },
      { key: 're', label: '长尾公共电阻 Re', unit: 'kΩ', min: 1, max: 40, step: 1, defaultValue: 15 },
    ],
    presets: [
      { label: '纯差模 (+6mV, −6mV)', values: { u1: 6, u2: -6, re: 15 } },
      { label: '纯共模 (+10mV, +10mV)', values: { u1: 10, u2: 10, re: 15 } },
      { label: '单端混合 (+12mV, +8mV)', values: { u1: 12, u2: 8, re: 15 } },
    ],
    statusLine: (p) => {
      const u1 = p.u1 ?? 12;
      const u2 = p.u2 ?? 8;
      const re = p.re ?? 15;
      const kDb = 20 * Math.log10((2 + 2 * 61 * re) / 4);
      return `双端输入唯一分解为差模净输入 ${(u1 - u2).toFixed(1)} mV 与共模平均分量 ${((u1 + u2) / 2).toFixed(1)} mV；长尾电阻 Re = ${re} kΩ 时单端共模抑制比达 ${kDb.toFixed(1)} dB。`;
    },
    liveLatex: (p) => {
      const u1 = p.u1 ?? 12;
      const u2 = p.u2 ?? 8;
      const re = p.re ?? 15;
      const k = (2 + 2 * 61 * re) / 4;
      return `u_{Id} = ${u1} - (${u2}) = ${(u1 - u2).toFixed(1)}\\,\\mathrm{mV},\\quad u_{Ic} = \\frac{${u1}+(${u2})}{2} = ${((u1 + u2) / 2).toFixed(1)}\\,\\mathrm{mV},\\quad K_{\\mathrm{CMR}} = ${k.toFixed(0)}`;
    },
    metrics: (p) => {
      const u1 = p.u1 ?? 12;
      const u2 = p.u2 ?? 8;
      const re = p.re ?? 15;
      const k = (2 + 2 * 61 * re) / 4;
      return [
        { label: '差模输入 uId', value: `${(u1 - u2).toFixed(1)} mV`, tone: 'green' },
        { label: '共模分量 uIc', value: `${((u1 + u2) / 2).toFixed(1)} mV`, tone: 'red' },
        { label: '单端抑制比', value: `${k.toFixed(0)} (${(20 * Math.log10(k)).toFixed(1)} dB)`, tone: 'gold' },
        { label: '双端抑制比', value: '理想对称趋于无穷大', tone: 'blue' },
      ];
    },
    buildOption: (p, c) => {
      const u1 = p.u1 ?? 12;
      const u2 = p.u2 ?? 8;
      const re = p.re ?? 15;
      const kDb = (rev: number) => 20 * Math.log10((2 + 2 * 61 * rev) / 4);
      const curve: Array<[number, number]> = [];
      for (let k = 1; k <= 120; k += 1) {
        const rev = (k / 120) * 40;
        curve.push([Number(rev.toFixed(2)), Number(kDb(rev).toFixed(2))]);
      }
      const ax = baseAxisStyle(c);
      return {
        backgroundColor: c.bg,
        tooltip: baseTooltip(c),
        grid: [
          { left: 48, right: '54%', top: 34, bottom: 40 },
          { left: '54%', right: 20, top: 34, bottom: 40 },
        ],
        xAxis: [
          { gridIndex: 0, type: 'category', data: ['uI1', 'uI2', '差模 uId', '共模 uIc'], axisLine: ax.axisLine, axisLabel: { color: c.ink, fontSize: 11 } },
          { gridIndex: 1, type: 'value', name: '尾电阻 Re (kΩ)', nameLocation: 'middle', nameGap: 24, min: 0, max: 40, ...ax },
        ],
        yAxis: [
          { gridIndex: 0, type: 'value', name: '输入 (mV)', min: -12, max: 22, ...ax },
          { gridIndex: 1, type: 'value', name: '共模抑制比 (dB)', min: 20, max: 75, ...ax },
        ],
        series: [
          {
            name: '输入分量',
            type: 'bar',
            xAxisIndex: 0,
            yAxisIndex: 0,
            barWidth: 26,
            data: [
              { value: u1, itemStyle: { color: c.blue } },
              { value: u2, itemStyle: { color: c.amber } },
              { value: u1 - u2, itemStyle: { color: c.green } },
              { value: (u1 + u2) / 2, itemStyle: { color: c.red } },
            ],
          },
          {
            name: '单端共模抑制比 (dB)',
            type: 'line',
            xAxisIndex: 1,
            yAxisIndex: 1,
            showSymbol: false,
            data: curve,
            lineStyle: { color: c.green, width: 2.6 },
            areaStyle: { color: c.greenSoft },
            markPoint: {
              symbol: 'circle',
              symbolSize: 11,
              itemStyle: { color: c.amber, borderColor: c.bg, borderWidth: 2 },
              data: [{ coord: [re, Number(kDb(re).toFixed(1))], name: '当前 Re' }],
            },
          },
        ],
      };
    },
  },

  /* 20. 负反馈闭环增益稳定与波特图通频带展宽仪 */
  fb_block_net: {
    badge: '波特图频响仪',
    title: '负反馈闭环增益稳定与上限截止频率展宽 fHf = (1 + AF)·fH',
    sliders: [
      { key: 'depth', label: '反馈深度 1 + AF', unit: '倍', min: 1, max: 40, step: 1, defaultValue: 10 },
    ],
    presets: [
      { label: '开环无反馈 (1+AF=1)', values: { depth: 1 } },
      { label: '中度负反馈 (1+AF=10)', values: { depth: 10 } },
      { label: '深度负反馈 (1+AF=30)', values: { depth: 30 } },
    ],
    prediction: {
      prompt: '引入深度负反馈使闭环电压增益下降为原来的 1/10 后，放大电路的通频带上限截止频率会如何变化？',
      choices: ['同步缩小为原来的 1/10', '展宽为原来的 10 倍，增益带宽积近似保持不变', '保持不变'],
      correctIndex: 1,
      feedback: '负反馈以牺牲中频增益换取频带展宽，上限截止频率提高为开环值的 (1 + AF) 倍，曲线向右平移扩展。',
    },
    statusLine: (p) => {
      const d = p.depth ?? 10;
      const af = 1000 / d;
      const fHf = 10 * d;
      return `反馈深度取 ${d} 倍时，闭环增益降至 ${af.toFixed(1)}，上限截止频率由 10 kHz 展宽至 ${fHf} kHz，深度估算误差压缩至 ${(100 / d).toFixed(1)}%。`;
    },
    liveLatex: (p) => {
      const d = p.depth ?? 10;
      const af = 1000 / d;
      return `A_f = \\frac{A}{1+AF} = \\frac{1000}{${d}} = ${af.toFixed(1)},\\quad f_{Hf} = (1+AF)f_H = ${d} \\times 10\\,\\mathrm{kHz} = ${10 * d}\\,\\mathrm{kHz}`;
    },
    metrics: (p) => {
      const d = p.depth ?? 10;
      const af = 1000 / d;
      return [
        { label: '闭环增益 Af', value: `${af.toFixed(1)} (${(20 * Math.log10(af)).toFixed(1)} dB)`, tone: 'gold' },
        { label: '上限频率 fHf', value: `${10 * d} kHz`, tone: 'green' },
        { label: '增益带宽积', value: '10.0 MHz (守恒)', tone: 'blue' },
        { label: '1/F 估算误差', value: d === 1 ? '未引入反馈' : `${(100 / d).toFixed(1)}%`, tone: d >= 10 ? 'green' : 'red' },
      ];
    },
    buildOption: (p, c) => {
      const d = p.depth ?? 10;
      const af = 1000 / d;
      const fHf = 10 * d;
      const olPts: Array<[number, number]> = [];
      const clPts: Array<[number, number]> = [];
      for (let k = 0; k <= 180; k += 1) {
        const f = Math.pow(10, (k / 180) * 4); // 1 kHz to 10 MHz
        const dbOl = 20 * Math.log10(1000 / Math.sqrt(1 + (f / 10) ** 2));
        const dbCl = 20 * Math.log10(af / Math.sqrt(1 + (f / fHf) ** 2));
        olPts.push([Number(f.toFixed(2)), Number(Math.max(0, dbOl).toFixed(2))]);
        clPts.push([Number(f.toFixed(2)), Number(Math.max(0, dbCl).toFixed(2))]);
      }
      const ax = baseAxisStyle(c);
      return {
        backgroundColor: c.bg,
        tooltip: baseTooltip(c),
        legend: { top: 6, right: 12, textStyle: { color: c.ink2, fontSize: 11 } },
        grid: { left: 58, right: 24, top: 38, bottom: 42 },
        xAxis: { type: 'log', name: '频率 f (kHz)', nameLocation: 'middle', nameGap: 25, min: 1, max: 10000, ...ax },
        yAxis: { type: 'value', name: '幅频响应 20lg|A| (dB)', min: 0, max: 70, ...ax },
        series: [
          { name: '开环幅频特性 (fH=10kHz)', type: 'line', showSymbol: false, data: olPts, lineStyle: { color: c.blue, width: 1.9, type: 'dashed' } },
          {
            name: `闭环幅频特性 (fHf=${fHf}kHz)`,
            type: 'line',
            showSymbol: false,
            data: clPts,
            lineStyle: { color: c.amber, width: 2.8 },
            areaStyle: { color: c.amberSoft },
            markPoint: {
              symbol: 'circle',
              symbolSize: 11,
              itemStyle: { color: c.green, borderColor: c.bg, borderWidth: 2 },
              data: [{ coord: [fHf, Number((20 * Math.log10(af) - 3).toFixed(1))], name: '闭环 −3dB 点' }],
            },
          },
        ],
      };
    },
  },

  /* 21. 瞬时极性与四种组态判别（对数对比 + 判据表） */
  fb_polarity_topo: {
    badge: '组态判别台',
    title: '电压串联、电压并联、电流串联与电流并联四大组态端口阻抗变化图谱',
    sliders: [
      { key: 'topo', label: '组态切换 (0压串, 1压并, 2流串, 3流并)', unit: '', min: 0, max: 3, step: 1, defaultValue: 0 },
      { key: 'depth', label: '反馈深度 1 + AF', unit: '倍', min: 2, max: 30, step: 2, defaultValue: 10 },
    ],
    presets: [
      { label: '电压串联负反馈', values: { topo: 0, depth: 10 } },
      { label: '电压并联负反馈', values: { topo: 1, depth: 10 } },
      { label: '电流串联负反馈', values: { topo: 2, depth: 10 } },
      { label: '电流并联负反馈', values: { topo: 3, depth: 10 } },
    ],
    statusLine: (p) => {
      const t = Math.round(p.topo ?? 0);
      const d = p.depth ?? 10;
      const lines = [
        `电压串联负反馈：输入异点相加使输入电阻提高 ${d} 倍，输出电压取样使输出电阻降低为 1/${d}。`,
        `电压并联负反馈：输入同点分流使输入电阻降低为 1/${d}，输出电压取样使输出电阻降低为 1/${d}。`,
        `电流串联负反馈：输入异点相加使输入电阻提高 ${d} 倍，输出电流取样使输出电阻提高 ${d} 倍。`,
        `电流并联负反馈：输入同点分流使输入电阻降低为 1/${d}，输出电流取样使输出电阻提高 ${d} 倍。`,
      ];
      return lines[t];
    },
    liveLatex: (p) => {
      const t = Math.round(p.topo ?? 0);
      const d = p.depth ?? 10;
      const isSer = t === 0 || t === 2;
      const isVolt = t === 0 || t === 1;
      return `R_{if} = ${isSer ? `${d} R_i` : `\\frac{R_i}{${d}}`},\\quad R_{of} = ${isVolt ? `\\frac{R_o}{${d}}` : `${d} R_o`}`;
    },
    metrics: (p) => {
      const t = Math.round(p.topo ?? 0);
      const d = p.depth ?? 10;
      const isSer = t === 0 || t === 2;
      const isVolt = t === 0 || t === 1;
      return [
        { label: '当前组态', value: ['电压串联', '电压并联', '电流串联', '电流并联'][t], tone: 'gold' },
        { label: '输入端判别', value: isSer ? '异点输入 · 串联提高 Ri' : '同点输入 · 并联降低 Ri', tone: isSer ? 'green' : 'blue' },
        { label: '输出端判别', value: isVolt ? '令 uo=0 反馈消失 · 电压' : '令 uo=0 仍有 io · 电流', tone: isVolt ? 'blue' : 'red' },
        { label: '电阻缩放倍比', value: `Ri×${isSer ? d : (1 / d).toFixed(2)} · Ro×${isVolt ? (1 / d).toFixed(2) : d}`, tone: 'green' },
      ];
    },
    buildOption: (p, c) => {
      const t = Math.round(p.topo ?? 0);
      const d = p.depth ?? 10;
      const isSer = t === 0 || t === 2;
      const isVolt = t === 0 || t === 1;
      const riBase = 10; // kOhm
      const roBase = 1.0; // kOhm
      const rif = isSer ? riBase * d : riBase / d;
      const rof = isVolt ? roBase / d : roBase * d;
      const ax = baseAxisStyle(c);
      return {
        backgroundColor: c.bg,
        tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
        grid: { left: 112, right: 44, top: 28, bottom: 40 },
        xAxis: { type: 'log', name: '电阻值 (kΩ，对数坐标)', nameLocation: 'middle', nameGap: 24, min: 0.01, max: 1000, ...ax },
        yAxis: {
          type: 'category',
          data: ['闭环输出 Rof', '开环输出 Ro', '闭环输入 Rif', '开环输入 Ri'],
          axisLine: ax.axisLine,
          axisLabel: { color: c.ink, fontSize: 11.5, fontWeight: 600 },
        },
        series: [
          {
            type: 'bar',
            barWidth: 24,
            label: { show: true, position: 'right', color: c.ink, fontWeight: 700, formatter: (val: unknown) => `${(val as { value: number }).value.toFixed(2)} kΩ` },
            data: [
              { value: Number(rof.toFixed(3)), itemStyle: { color: isVolt ? c.blue : c.green } },
              { value: roBase, itemStyle: { color: c.muted } },
              { value: Number(rif.toFixed(3)), itemStyle: { color: isSer ? c.green : c.red } },
              { value: riBase, itemStyle: { color: c.muted } },
            ],
          },
        ],
      };
    },
  },

  /* 22. 环内电阻 vs 环外电阻 Rs / Rb 对数计算台 */
  fb_ri_ro: {
    badge: '环外电阻分界仪',
    title: '深度负反馈环内极限 (0 或 ∞) 与环外电阻 Rs / Rb 钳定整机端口电阻对比',
    sliders: [
      { key: 'depth', label: '反馈深度 1 + AF', unit: '倍', min: 1, max: 100, step: 5, defaultValue: 50 },
      { key: 'rs', label: '并联环外串联电阻 Rs', unit: 'kΩ', min: 1, max: 20, step: 1, defaultValue: 10 },
      { key: 'rb', label: '串联环外并联偏置 Rb', unit: 'kΩ', min: 10, max: 200, step: 10, defaultValue: 50 },
    ],
    presets: [
      { label: '深度 50 倍', values: { depth: 50, rs: 10, rb: 50 } },
      { label: '极深 100 倍', values: { depth: 100, rs: 10, rb: 50 } },
    ],
    statusLine: (p) => {
      const d = p.depth ?? 50;
      const rs = p.rs ?? 10;
      const rb = p.rb ?? 50;
      const rifSer = 10 * d;
      const rifSh = 10 / d;
      return `环路内部串联电阻升至 ${rifSer} kΩ，但并联环外偏置电阻 Rb 后整机仅剩 ${((rb * rifSer) / (rb + rifSer)).toFixed(2)} kΩ；并联环内降至 ${(rifSh * 1000).toFixed(0)} Ω，串联环外 Rs 后整机停留在 ${(rs + rifSh).toFixed(2)} kΩ。`;
    },
    liveLatex: (p) => {
      const d = p.depth ?? 50;
      const rs = p.rs ?? 10;
      const rb = p.rb ?? 50;
      const rifSer = 10 * d;
      const rifSh = 10 / d;
      return `R_{i,\\text{串+外并}} = ${rb} \\parallel ${rifSer} = ${((rb * rifSer) / (rb + rifSer)).toFixed(2)}\\,\\mathrm{k\\Omega},\\quad R_{i,\\text{并+外串}} = ${rs} + ${rifSh.toFixed(2)} = ${(rs + rifSh).toFixed(2)}\\,\\mathrm{k\\Omega}`;
    },
    metrics: (p) => {
      const d = p.depth ?? 50;
      const rs = p.rs ?? 10;
      const rb = p.rb ?? 50;
      const rifSer = 10 * d;
      const rifSh = 10 / d;
      return [
        { label: '串联环内 Rif', value: `${rifSer} kΩ`, tone: 'green' },
        { label: '含环外 Rb 后', value: `${((rb * rifSer) / (rb + rifSer)).toFixed(2)} kΩ (≈Rb)`, tone: 'red' },
        { label: '并联环内 Rif', value: `${(rifSh * 1000).toFixed(0)} Ω`, tone: 'blue' },
        { label: '含环外 Rs 后', value: `${(rs + rifSh).toFixed(2)} kΩ (≈Rs)`, tone: 'gold' },
      ];
    },
    buildOption: (p, c) => {
      const d = p.depth ?? 50;
      const rs = p.rs ?? 10;
      const rb = p.rb ?? 50;
      const rifSer = 10 * d;
      const rifSh = 10 / d;
      const totSer = (rb * rifSer) / (rb + rifSer);
      const totSh = rs + rifSh;
      const ax = baseAxisStyle(c);
      return {
        backgroundColor: c.bg,
        tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
        grid: { left: 158, right: 56, top: 26, bottom: 40 },
        xAxis: { type: 'log', name: '输入电阻 (kΩ，对数坐标)', nameLocation: 'middle', nameGap: 24, min: 0.05, max: 2000, ...ax },
        yAxis: {
          type: 'category',
          data: ['并联整机 Rs+Rif', '并联环内 Rif', '串联整机 Rb∥Rif', '串联环内 Rif'],
          axisLine: ax.axisLine,
          axisLabel: { color: c.ink, fontSize: 11.5, fontWeight: 600 },
        },
        series: [
          {
            type: 'bar',
            barWidth: 24,
            label: { show: true, position: 'right', color: c.ink, fontWeight: 700, formatter: (val: unknown) => `${(val as { value: number }).value.toFixed(2)} kΩ` },
            data: [
              { value: Number(totSh.toFixed(3)), itemStyle: { color: c.amber } },
              { value: Number(rifSh.toFixed(3)), itemStyle: { color: c.blue } },
              { value: Number(totSer.toFixed(3)), itemStyle: { color: c.red } },
              { value: Number(rifSer.toFixed(1)), itemStyle: { color: c.green } },
            ],
          },
        ],
      };
    },
  },

  /* 23. 四种组态深度负反馈增益对比柱图 */
  fb_four_circuits: {
    badge: '四组态深度估算仪',
    title: '电压串联、电压并联、电流串联与电流并联深度闭环增益定量对照',
    sliders: [
      { key: 'rf', label: '反馈电阻 Rf', unit: 'kΩ', min: 10, max: 100, step: 5, defaultValue: 40 },
      { key: 'r1', label: '输入或采样电阻 R1 (Re)', unit: 'kΩ', min: 2, max: 20, step: 2, defaultValue: 10 },
      { key: 'rl', label: '负载电阻 RL', unit: 'kΩ', min: 2, max: 20, step: 2, defaultValue: 10 },
    ],
    presets: [
      { label: '常规比值 4:1', values: { rf: 40, r1: 10, rl: 10 } },
      { label: '高倍比 20:1', values: { rf: 100, r1: 4, rl: 12 } },
    ],
    statusLine: (p) => {
      const rf = p.rf ?? 40;
      const r1 = p.r1 ?? 10;
      const rl = p.rl ?? 10;
      return `在 Rf=${rf} kΩ、R1=${r1} kΩ、RL=${rl} kΩ 下，电压串联增益为 +${(1 + rf / r1).toFixed(1)}，电压并联增益为 −${(rf / r1).toFixed(1)}，电流串联电压增益为 −${(rl / r1).toFixed(1)}。`;
    },
    liveLatex: (p) => {
      const rf = p.rf ?? 40;
      const r1 = p.r1 ?? 10;
      const rl = p.rl ?? 10;
      return `A_{uf\\text{压串}} = 1+\\frac{${rf}}{${r1}} = ${(1 + rf / r1).toFixed(2)},\\quad A_{usf\\text{压并}} = -\\frac{${rf}}{${r1}} = ${(-rf / r1).toFixed(2)},\\quad A_{uf\\text{流串}} = -\\frac{${rl}}{${r1}} = ${(-rl / r1).toFixed(2)}`;
    },
    metrics: (p) => {
      const rf = p.rf ?? 40;
      const r1 = p.r1 ?? 10;
      const rl = p.rl ?? 10;
      return [
        { label: '电压串联 Auf', value: `+${(1 + rf / r1).toFixed(2)}`, tone: 'gold' },
        { label: '电压并联 Ausf', value: `−${(rf / r1).toFixed(2)}`, tone: 'blue' },
        { label: '电流串联 Auf', value: `−${(rl / r1).toFixed(2)}`, tone: 'green' },
        { label: '电流并联 Aif', value: `+${(1 + rf / r1).toFixed(2)}`, tone: 'red' },
      ];
    },
    buildOption: (p, c) => {
      const rf = p.rf ?? 40;
      const r1 = p.r1 ?? 10;
      const rl = p.rl ?? 10;
      const ax = baseAxisStyle(c);
      return {
        backgroundColor: c.bg,
        tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
        grid: { left: 54, right: 24, top: 30, bottom: 42 },
        xAxis: { type: 'category', data: ['电压串联 Auf', '电压并联 Ausf', '电流串联 Auf', '电流并联 Aif'], axisLine: ax.axisLine, axisLabel: { color: c.ink, fontSize: 11.5, fontWeight: 600 } },
        yAxis: { type: 'value', name: '闭环增益 (含正负相位)', ...ax },
        series: [
          {
            type: 'bar',
            barWidth: 34,
            label: { show: true, position: 'top', color: c.ink, fontWeight: 700 },
            data: [
              { value: Number((1 + rf / r1).toFixed(2)), itemStyle: { color: c.amber } },
              { value: Number((-rf / r1).toFixed(2)), itemStyle: { color: c.blue } },
              { value: Number((-rl / r1).toFixed(2)), itemStyle: { color: c.green } },
              { value: Number((1 + rf / r1).toFixed(2)), itemStyle: { color: c.red } },
            ],
          },
        ],
      };
    },
  },

  /* 24. 双运放级联大环级间负反馈输入输出波形与增益对比 */
  fb_multistage: {
    badge: '大环级间仿真仪',
    title: '双运放级联大环级间负反馈 (电压并联) 信号波形与误差校验',
    sliders: [
      { key: 'rf', label: '级间大环反馈电阻 Rf', unit: 'kΩ', min: 20, max: 200, step: 10, defaultValue: 100 },
      { key: 'rs', label: '输入串联电阻 Rs', unit: 'kΩ', min: 5, max: 50, step: 5, defaultValue: 10 },
    ],
    presets: [
      { label: '经典 −10 倍级间大环', values: { rf: 100, rs: 10 } },
      { label: '高倍 −20 倍级间大环', values: { rf: 200, rs: 10 } },
    ],
    statusLine: (p) => {
      const rf = p.rf ?? 100;
      const rs = p.rs ?? 10;
      return `双级运放构成极大开环增益，节点电流满足输入电流近似等于反馈电流，源电压放大倍数精确逼近 −${(rf / rs).toFixed(1)}，整机输入电阻近似等于 ${rs} kΩ。`;
    },
    liveLatex: (p) => {
      const rf = p.rf ?? 100;
      const rs = p.rs ?? 10;
      return `i_i \\approx i_f \\implies \\frac{u_s}{${rs}} \\approx -\\frac{u_o}{${rf}} \\implies A_{usf} \\approx -\\frac{${rf}}{${rs}} = ${(-rf / rs).toFixed(1)},\\quad R_{i,\\text{总}} \\approx ${rs}\\,\\mathrm{k\\Omega}`;
    },
    metrics: (p) => {
      const rf = p.rf ?? 100;
      const rs = p.rs ?? 10;
      return [
        { label: '大环组态', value: '电压并联负反馈', tone: 'gold' },
        { label: '反馈系数 Fiu', value: `−${(1 / rf).toFixed(3)} mS`, tone: 'blue' },
        { label: '源增益 Ausf', value: `−${(rf / rs).toFixed(1)}`, tone: 'green' },
        { label: '总输入电阻', value: `${rs} kΩ (由环外 Rs 决定)`, tone: 'red' },
      ];
    },
    buildOption: (p, c) => {
      const rf = p.rf ?? 100;
      const rs = p.rs ?? 10;
      const gain = rf / rs;
      const inPts: Array<[number, number]> = [];
      const outPts: Array<[number, number]> = [];
      for (let k = 0; k <= 200; k += 1) {
        const t = (k / 200) * 2;
        const us = 0.6 * Math.sin(t * Math.PI * 2);
        const uo = Math.max(-12, Math.min(12, -gain * us));
        inPts.push([Number(t.toFixed(3)), Number(us.toFixed(3))]);
        outPts.push([Number(t.toFixed(3)), Number(uo.toFixed(3))]);
      }
      const ax = baseAxisStyle(c);
      return {
        backgroundColor: c.bg,
        tooltip: baseTooltip(c),
        legend: { top: 6, right: 12, textStyle: { color: c.ink2, fontSize: 11 } },
        grid: { left: 54, right: 24, top: 38, bottom: 42 },
        xAxis: { type: 'value', name: '时间 t / T', nameLocation: 'middle', nameGap: 25, min: 0, max: 2, ...ax },
        yAxis: { type: 'value', name: '电压 (V)', min: -14, max: 14, ...ax },
        series: [
          { name: '输入激励 us (0.6V 峰值)', type: 'line', showSymbol: false, data: inPts, lineStyle: { color: c.blue, width: 1.9, type: 'dashed' } },
          { name: `大环输出 uo (增益 −${gain.toFixed(1)})`, type: 'line', showSymbol: false, data: outPts, lineStyle: { color: c.amber, width: 2.8 }, areaStyle: { color: c.amberSoft } },
        ],
      };
    },
  },

  /* 25. 第六章六大基本运算电路实时双通道示波器 */
  opamp_ops_suite: {
    badge: '六大运算示波器',
    title: '集成运放反相比例、同相比例、求和、差分减法、积分与微分实时波形',
    sliders: [
      { key: 'op', label: '电路模式 (0反相,1同相,2求和,3差分,4积分,5微分)', unit: '', min: 0, max: 5, step: 1, defaultValue: 0 },
      { key: 'k', label: '比例系数 Rf / R1 (或斜率系数)', unit: '', min: 0.5, max: 5.0, step: 0.5, defaultValue: 2.0 },
    ],
    presets: [
      { label: '反相比例', values: { op: 0, k: 2.0 } },
      { label: '同相比例', values: { op: 1, k: 2.0 } },
      { label: '反相求和', values: { op: 2, k: 1.5 } },
      { label: '差分减法', values: { op: 3, k: 2.0 } },
      { label: '反相积分 (方波变三角波)', values: { op: 4, k: 2.0 } },
      { label: '反相微分 (三角波变方波)', values: { op: 5, k: 2.0 } },
    ],
    statusLine: (p) => {
      const op = Math.round(p.op ?? 0);
      const msgs = [
        '反相比例运算电路利用反相端虚地，输出与输入相位相反，比例系数等于负 Rf 除以 R1。',
        '同相比例运算电路属于电压串联负反馈，输入电阻极高，输出与输入同相且倍数大于 1。',
        '反相求和电路在反相端虚地节点按电流叠加，多路输入互不串扰。',
        '差分减法电路在电阻比例对称时只放大两输入端之差，有效抑制共模偏置。',
        '反相积分电路将恒定电平输入积分为线性斜坡，方波输入直接变为反相三角波输出。',
        '反相微分电路对输入斜率求导，线性三角波输入直接变为反相方波输出。',
      ];
      return msgs[op];
    },
    liveLatex: (p) => {
      const op = Math.round(p.op ?? 0);
      const k = p.k ?? 2;
      const eqs = [
        `u_o = -\\frac{R_f}{R_1}u_i = -${k.toFixed(1)}\\,u_i`,
        `u_o = \\left(1 + \\frac{R_f}{R_1}\\right)u_i = +${(1 + k).toFixed(1)}\\,u_i`,
        `u_o = -R_f\\left(\\frac{u_{i1}}{R_1}+\\frac{u_{i2}}{R_2}\\right) = -${k.toFixed(1)}(u_{i1}+u_{i2})`,
        `u_o = \\frac{R_f}{R_1}(u_{i2}-u_{i1}) = ${k.toFixed(1)}(u_{i2}-u_{i1})`,
        `u_o(t) = -\\frac{1}{RC}\\int_0^t u_i(\\tau)\\,\\mathrm{d}\\tau + u_o(0)`,
        `u_o(t) = -RC\\frac{\\mathrm{d}u_i(t)}{\\mathrm{d}t}`,
      ];
      return eqs[op];
    },
    metrics: (p) => {
      const op = Math.round(p.op ?? 0);
      const k = p.k ?? 2;
      const names = ['反相比例电路', '同相比例电路', '反相求和电路', '差分减法电路', '反相积分电路', '反相微分电路'];
      const fbs = ['电压并联负反馈', '电压串联负反馈', '电压并联负反馈', '双端负反馈', '电容负反馈', '电阻负反馈'];
      return [
        { label: '当前运算电路', value: names[op], tone: 'gold' },
        { label: '交流反馈组态', value: fbs[op], tone: 'blue' },
        { label: '当前设定系数', value: `${k.toFixed(1)}`, tone: 'green' },
        { label: '运放饱和限幅', value: '±12.0 V', tone: 'red' },
      ];
    },
    buildOption: (p, c) => {
      const op = Math.round(p.op ?? 0);
      const k = p.k ?? 2;
      const inPts: Array<[number, number]> = [];
      const outPts: Array<[number, number]> = [];
      for (let i = 0; i <= 260; i += 1) {
        const t = (i / 260) * 2;
        const ph = t % 1;
        let ui = 0;
        let uo = 0;
        if (op === 0) {
          ui = 3 * Math.sin(t * Math.PI * 2);
          uo = -k * ui;
        } else if (op === 1) {
          ui = 2.5 * Math.sin(t * Math.PI * 2);
          uo = (1 + k) * ui;
        } else if (op === 2) {
          ui = 2 * Math.sin(t * Math.PI * 2) + 1.5;
          uo = -k * ui;
        } else if (op === 3) {
          ui = 1.8 * Math.sin(t * Math.PI * 2);
          uo = k * ui;
        } else if (op === 4) {
          ui = ph < 0.5 ? 4 : -4;
          uo = ph < 0.5 ? 4 * k * (0.25 - ph) : 4 * k * (ph - 0.75);
        } else {
          ui = ph < 0.5 ? -4 + 16 * ph : 4 - 16 * (ph - 0.5);
          uo = ph < 0.5 ? -3 * k : 3 * k;
        }
        inPts.push([Number(t.toFixed(3)), Number(ui.toFixed(3))]);
        outPts.push([Number(t.toFixed(3)), Number(Math.max(-12, Math.min(12, uo)).toFixed(3))]);
      }
      const ax = baseAxisStyle(c);
      return {
        backgroundColor: c.bg,
        tooltip: baseTooltip(c),
        legend: { top: 6, right: 12, textStyle: { color: c.ink2, fontSize: 11 } },
        grid: { left: 54, right: 24, top: 38, bottom: 42 },
        xAxis: { type: 'value', name: '时间 t / T', nameLocation: 'middle', nameGap: 25, min: 0, max: 2, ...ax },
        yAxis: { type: 'value', name: '电压 u (V)', min: -14, max: 14, ...ax },
        series: [
          { name: '输入激励信号', type: 'line', showSymbol: false, data: inPts, lineStyle: { color: c.blue, width: 1.8, type: 'dashed' } },
          {
            name: '运算输出 uo (限幅 ±12V)',
            type: 'line',
            showSymbol: false,
            data: outPts,
            lineStyle: { color: c.amber, width: 2.8 },
            areaStyle: { color: c.amberSoft },
            markLine: {
              silent: true,
              symbol: 'none',
              lineStyle: { color: c.red, type: 'dashed' },
              data: [{ yAxis: 12 }, { yAxis: -12 }],
            },
          },
        ],
      };
    },
  },

  /* 26. RC 文氏桥：精确复相量波特图 + 四阶龙格库塔非线性起振稳幅双屏仪 */
  wien_bridge: {
    badge: 'RK4 数值振荡+波特图仪',
    title: '文氏电桥精确选频波特图与四阶龙格库塔非线性起振稳幅仿真',
    sliders: [
      { key: 'ratio', label: '负反馈电阻比值 Rf / R1', unit: '', min: 0.0, max: 4.5, step: 0.1, defaultValue: 2.3 },
      { key: 'rcMs', label: '选频时间常数 R·C', unit: 'ms', min: 0.05, max: 1.0, step: 0.05, defaultValue: 0.16 },
    ],
    presets: [
      { label: 'Rf=0 短路停振', values: { ratio: 0.0, rcMs: 0.16 } },
      { label: '衰减停振 (Rf/R1=1.6)', values: { ratio: 1.6, rcMs: 0.16 } },
      { label: '平衡稳幅 (Rf/R1=2.0)', values: { ratio: 2.0, rcMs: 0.16 } },
      { label: '可靠起振 (Rf/R1=2.3)', values: { ratio: 2.3, rcMs: 0.16 } },
      { label: '过强削顶 (Rf/R1=4.2)', values: { ratio: 4.2, rcMs: 0.16 } },
    ],
    prediction: {
      prompt: '文氏电桥中若将负反馈电阻 Rf 短路为零，电路输出会出现什么现象？',
      choices: ['输出变成饱满方波', '同相放大倍数降为 1，环路增益仅为 1/3，电路无法起振', '振荡频率加倍'],
      correctIndex: 1,
      feedback: '负反馈电阻短路后基本放大电路退化为电压跟随器，放大倍数等于 1，小于起振所需的临界值 3，电路立即衰减停振。',
    },
    statusLine: (p) => {
      const r = p.ratio ?? 2.3;
      const rcMs = p.rcMs ?? 0.16;
      const f0 = 1000 / (2 * Math.PI * rcMs);
      const auf = 1 + r;
      if (r === 0) return '负反馈电阻短路，放大倍数降为 1，环路增益仅 1/3，四阶龙格库塔积分显示振荡迅速衰减归零。';
      if (auf < 3) return `同相增益 ${auf.toFixed(2)} 小于临界值 3，无法补偿选频网络 1/3 衰减，输出衰减停振。`;
      if (auf <= 3.6) return `在谐振频率 ${f0.toFixed(0)} Hz 处满足零相移与可靠起振条件，经稳幅支路平滑收敛为纯净正弦波。`;
      return `同相增益 ${auf.toFixed(2)} 远大于 3，起振后迅速撞击运放电源轨产生严重削顶失真。`;
    },
    liveLatex: (p) => {
      const r = p.ratio ?? 2.3;
      const rcMs = p.rcMs ?? 0.16;
      const f0 = 1000 / (2 * Math.PI * rcMs);
      return `f_0 = \\frac{1}{2\\pi RC} = ${f0.toFixed(0)}\\,\\mathrm{Hz},\\quad A_{uf} = 1 + \\frac{R_f}{R_1} = ${(1 + r).toFixed(2)},\\quad |\\dot{A}\\dot{F}| = ${((1 + r) / 3).toFixed(2)}`;
    },
    metrics: (p) => {
      const r = p.ratio ?? 2.3;
      const rcMs = p.rcMs ?? 0.16;
      const f0 = 1000 / (2 * Math.PI * rcMs);
      const af = (1 + r) / 3;
      return [
        { label: '谐振频率 f0', value: f0 >= 1000 ? `${(f0 / 1000).toFixed(2)} kHz` : `${f0.toFixed(0)} Hz`, tone: 'blue' },
        { label: '同相增益 Auf', value: `${(1 + r).toFixed(2)} (门槛 > 3)`, tone: 'gold' },
        { label: '环路增益 |AF|', value: `${af.toFixed(2)}`, tone: af >= 1 ? 'green' : 'red' },
        { label: '起振稳幅状态', value: af < 0.99 ? '衰减停振' : af <= 1.25 ? '可靠起振稳幅' : '过强削顶失真', tone: af < 0.99 || af > 1.25 ? 'red' : 'green' },
      ];
    },
    buildOption: (p, c) => {
      const r = p.ratio ?? 2.3;
      const af = (1 + r) / 3;
      const magPts: Array<[number, number]> = [];
      const phPts: Array<[number, number]> = [];
      for (let k = 0; k <= 160; k += 1) {
        const ratioF = Math.pow(10, -1.5 + (k / 160) * 3.0);
        const pt = evalWienBodePoint(ratioF);
        magPts.push([Number(ratioF.toFixed(4)), Number(pt.mag.toFixed(4))]);
        phPts.push([Number(ratioF.toFixed(4)), Number(pt.phaseDeg.toFixed(1))]);
      }
      const rkPts = simulateWienBridgeRK4(r, 8, 60);
      const ax = baseAxisStyle(c);
      const wCol = af < 0.99 || af > 1.25 ? c.red : c.green;
      return {
        backgroundColor: c.bg,
        tooltip: baseTooltip(c),
        legend: { top: 4, right: 12, textStyle: { color: c.ink2, fontSize: 10.5 } },
        grid: [
          { left: 48, right: '54%', top: 38, bottom: 40 },
          { left: '54%', right: 20, top: 38, bottom: 40 },
        ],
        xAxis: [
          { gridIndex: 0, type: 'log', name: '相对频率 f / f0', nameLocation: 'middle', nameGap: 24, min: 0.03, max: 30, ...ax },
          { gridIndex: 1, type: 'value', name: '时间 t / T0 (周期)', nameLocation: 'middle', nameGap: 24, min: 0, max: 8, ...ax },
        ],
        yAxis: [
          { gridIndex: 0, type: 'value', name: '|F(f)|', min: 0, max: 0.4, ...ax },
          { gridIndex: 1, type: 'value', name: '输出 uo (V)', min: -12, max: 12, ...ax },
        ],
        series: [
          {
            name: '选频幅频 |F(f)|',
            type: 'line',
            xAxisIndex: 0,
            yAxisIndex: 0,
            showSymbol: false,
            data: magPts,
            lineStyle: { color: c.amber, width: 2.6 },
            areaStyle: { color: c.amberSoft },
            markPoint: {
              symbol: 'circle',
              symbolSize: 10,
              itemStyle: { color: c.green, borderColor: c.bg, borderWidth: 2 },
              data: [{ coord: [1, 0.3333], name: 'f0 (1/3, 0°)' }],
            },
          },
          {
            name: 'RK4 非线性起振波形 uo(t)',
            type: 'line',
            xAxisIndex: 1,
            yAxisIndex: 1,
            showSymbol: false,
            data: rkPts,
            lineStyle: { color: wCol, width: 2.5 },
            areaStyle: { color: wCol === c.red ? c.redSoft : c.greenSoft },
          },
        ],
      };
    },
  },

  /* 27. 滞回电压比较器传输环与抗噪示波器双屏仪 */
  comparator_hyst: {
    badge: '滞回环+抗噪双屏仪',
    title: '反相滞回电压比较器双向阈值 ±UT、回差 ΔU 与输入消抖仿真',
    sliders: [
      { key: 'rRatio', label: '正反馈分压比 R1/(R1+R2)', unit: '', min: 0.1, max: 0.7, step: 0.05, defaultValue: 0.35 },
      { key: 'noise', label: '叠加高频噪声幅值', unit: 'V', min: 0.0, max: 2.5, step: 0.25, defaultValue: 0.8 },
    ],
    presets: [
      { label: '标准抗噪滞回窗', values: { rRatio: 0.35, noise: 0.8 } },
      { label: '窗口过窄致误翻转', values: { rRatio: 0.1, noise: 2.0 } },
      { label: '加宽回差消除抖动', values: { rRatio: 0.55, noise: 2.0 } },
    ],
    statusLine: (p) => {
      const rr = p.rRatio ?? 0.35;
      const noise = p.noise ?? 0.8;
      const ut = rr * 6.0;
      return noise < ut
        ? `滞回窗口半宽 ${ut.toFixed(2)} V 大于噪声幅值 ${noise.toFixed(2)} V，比较器输出边缘干净无抖动。`
        : `噪声幅值 ${noise.toFixed(2)} V 突破翻转阈值 ±${ut.toFixed(2)} V，输出在翻转处产生多次误跳变。`;
    },
    liveLatex: (p) => {
      const rr = p.rRatio ?? 0.35;
      const ut = rr * 6.0;
      return `\\pm U_T = \\pm \\frac{R_1}{R_1+R_2}U_Z = \\pm (${rr.toFixed(2)} \\times 6.0) = \\pm ${ut.toFixed(2)}\\,\\mathrm{V},\\quad \\Delta U = 2U_T = ${(2 * ut).toFixed(2)}\\,\\mathrm{V}`;
    },
    metrics: (p) => {
      const rr = p.rRatio ?? 0.35;
      const noise = p.noise ?? 0.8;
      const ut = rr * 6.0;
      return [
        { label: '输出限幅 ±UZ', value: '±6.0 V', tone: 'blue' },
        { label: '双向阈值 ±UT', value: `±${ut.toFixed(2)} V`, tone: 'gold' },
        { label: '回差宽度 ΔU', value: `${(2 * ut).toFixed(2)} V`, tone: 'green' },
        { label: '抗噪判定', value: noise < ut ? '有效滤除抖动' : '噪声引发误翻转', tone: noise < ut ? 'green' : 'red' },
      ];
    },
    buildOption: (p, c) => {
      const rr = p.rRatio ?? 0.35;
      const noise = p.noise ?? 0.8;
      const uz = 6.0;
      const ut = rr * uz;
      const inPts: Array<[number, number]> = [];
      const outPts: Array<[number, number]> = [];
      let st = uz;
      for (let k = 0; k <= 320; k += 1) {
        const t = (k / 320) * 2;
        const ui = 5.0 * Math.sin(t * Math.PI * 2) + noise * Math.sin(t * Math.PI * 30);
        if (st > 0 && ui >= ut) st = -uz;
        else if (st < 0 && ui <= -ut) st = uz;
        inPts.push([Number(t.toFixed(3)), Number(ui.toFixed(3))]);
        outPts.push([Number(t.toFixed(3)), st]);
      }
      const ax = baseAxisStyle(c);
      return {
        backgroundColor: c.bg,
        tooltip: baseTooltip(c),
        legend: { top: 2, left: 'center', itemGap: 14, textStyle: { color: c.ink2, fontSize: 10.5 } },
        grid: [
          { left: 48, right: '55%', top: 52, bottom: 40 },
          { left: '53%', right: 20, top: 52, bottom: 40 },
        ],
        xAxis: [
          { gridIndex: 0, type: 'value', name: '输入 uI (V)', nameLocation: 'middle', nameGap: 24, min: -6, max: 6, ...ax },
          { gridIndex: 1, type: 'value', name: '时间 t / T', nameLocation: 'middle', nameGap: 24, min: 0, max: 2, ...ax },
        ],
        yAxis: [
          { gridIndex: 0, type: 'value', name: 'uO (V)', min: -8, max: 8, ...ax },
          { gridIndex: 1, type: 'value', name: '波形 (V)', min: -8, max: 8, ...ax },
        ],
        series: [
          { name: '正向增大路径', type: 'line', xAxisIndex: 0, yAxisIndex: 0, showSymbol: false, data: [[-6, uz], [ut, uz], [ut, -uz], [6, -uz]], lineStyle: { color: c.red, width: 2.5 } },
          {
            name: '反向减小路径',
            type: 'line',
            xAxisIndex: 0,
            yAxisIndex: 0,
            showSymbol: false,
            data: [[6, -uz], [-ut, -uz], [-ut, uz], [-6, uz]],
            lineStyle: { color: c.green, width: 2.5 },
            markArea: { silent: true, data: [[{ xAxis: -ut, itemStyle: { color: c.amberSoft } }, { xAxis: ut }]] },
          },
          { name: '含噪输入 uI', type: 'line', xAxisIndex: 1, yAxisIndex: 1, showSymbol: false, data: inPts, lineStyle: { color: c.blue, width: 1.5 } },
          { name: '整形方波 uO', type: 'line', xAxisIndex: 1, yAxisIndex: 1, showSymbol: false, data: outPts, lineStyle: { color: c.amber, width: 2.6 } },
        ],
      };
    },
  },

  /* 28. RK4 级联方波-三角波-脉宽调制三通道示波器 */
  wave_gen_cascade: {
    badge: 'RK4 三通道级联示波器',
    title: '滞回比较器与积分器四阶龙格库塔耦合仿真：方波 uO1、三角波 uO2 与脉宽调制',
    sliders: [
      { key: 'ratio', label: '电阻比 R1 / R2', unit: '', min: 0.25, max: 0.8, step: 0.05, defaultValue: 0.5 },
      { key: 'rcMs', label: '积分时间常数 R3·C', unit: 'ms', min: 2, max: 20, step: 1, defaultValue: 10 },
      { key: 'uCtrl', label: '脉宽调制控制电压 uI', unit: 'V', min: -5, max: 5, step: 0.5, defaultValue: 1.5 },
    ],
    presets: [
      { label: '复习大题 P8.22 (T=20ms)', values: { ratio: 0.5, rcMs: 10, uCtrl: 0 } },
      { label: '正调制 uI=+3V (占空比 75%)', values: { ratio: 0.5, rcMs: 10, uCtrl: 3 } },
      { label: '负调制 uI=−3V (占空比 25%)', values: { ratio: 0.5, rcMs: 10, uCtrl: -3 } },
    ],
    statusLine: (p) => {
      const sim = simulateSquareTriangleRK4(p.ratio ?? 0.5, p.rcMs ?? 10, p.uCtrl ?? 1.5);
      return `四阶龙格库塔积分实测：三角波峰值 ±${sim.ut.toFixed(1)} V，完整周期 ${sim.periodMs.toFixed(1)} ms，脉宽调制高电平占空比 ${(sim.duty * 100).toFixed(1)}%。`;
    },
    liveLatex: (p) => {
      const r = p.ratio ?? 0.5;
      const rc = p.rcMs ?? 10;
      const uc = p.uCtrl ?? 1.5;
      const sim = simulateSquareTriangleRK4(r, rc, uc);
      return `U_T = ${r.toFixed(2)}\\times 12 = ${sim.ut.toFixed(1)}\\,\\mathrm{V},\\quad T = 4\\times ${rc}\\,\\mathrm{ms}\\times ${r.toFixed(2)} = ${sim.periodMs.toFixed(1)}\\,\\mathrm{ms},\\quad \\delta = \\frac{${sim.ut.toFixed(1)} + (${uc.toFixed(1)})}{${(2 * sim.ut).toFixed(1)}} = ${(sim.duty * 100).toFixed(1)}\\%`;
    },
    metrics: (p) => {
      const sim = simulateSquareTriangleRK4(p.ratio ?? 0.5, p.rcMs ?? 10, p.uCtrl ?? 1.5);
      return [
        { label: '三角波峰值 ±UT', value: `±${sim.ut.toFixed(1)} V`, tone: 'green' },
        { label: '振荡周期 T', value: `${sim.periodMs.toFixed(1)} ms`, tone: 'gold' },
        { label: '振荡频率 f', value: `${(1000 / sim.periodMs).toFixed(1)} Hz`, tone: 'blue' },
        { label: '脉宽占空比 δ', value: `${(sim.duty * 100).toFixed(1)}%`, tone: 'red' },
      ];
    },
    buildOption: (p, c) => {
      const uc = p.uCtrl ?? 1.5;
      const sim = simulateSquareTriangleRK4(p.ratio ?? 0.5, p.rcMs ?? 10, uc);
      const ax = baseAxisStyle(c);
      return {
        backgroundColor: c.bg,
        tooltip: baseTooltip(c),
        legend: { top: 4, right: 12, textStyle: { color: c.ink2, fontSize: 10.5 } },
        grid: [
          { left: 54, right: 20, top: 36, height: '48%' },
          { left: 54, right: 20, top: '68%', bottom: 34 },
        ],
        xAxis: [
          { gridIndex: 0, type: 'category', data: sim.tArr, show: false },
          { gridIndex: 1, type: 'category', name: '时间 t (ms)', nameLocation: 'middle', nameGap: 22, data: sim.tArr, axisLine: ax.axisLine, axisLabel: { color: c.muted, fontSize: 10.5, interval: 60 } },
        ],
        yAxis: [
          { gridIndex: 0, type: 'value', name: 'uO1 / uO2 (V)', min: -14, max: 14, ...ax },
          { gridIndex: 1, type: 'value', name: '脉宽调制输出 (V)', min: -12, max: 12, ...ax },
        ],
        series: [
          { name: '方波 uO1 (±12V)', type: 'line', xAxisIndex: 0, yAxisIndex: 0, showSymbol: false, data: sim.uO1, lineStyle: { color: c.amber, width: 1.8, type: 'dashed' } },
          {
            name: '三角波 uO2 (RK4 积分)',
            type: 'line',
            xAxisIndex: 0,
            yAxisIndex: 0,
            showSymbol: false,
            data: sim.uO2,
            lineStyle: { color: c.green, width: 2.8 },
            areaStyle: { color: c.greenSoft },
            markLine: {
              silent: true,
              symbol: 'none',
              lineStyle: { color: c.red, type: 'dashed' },
              data: [{ yAxis: uc }],
              label: { formatter: `调制电压 uI = ${uc.toFixed(1)}V`, color: c.red, position: 'insideEndTop' },
            },
          },
          { name: '脉宽调制输出矩形波', type: 'line', xAxisIndex: 1, yAxisIndex: 1, showSymbol: false, step: 'end', data: sim.pwm, lineStyle: { color: c.blue, width: 2.5 }, areaStyle: { color: c.blueSoft } },
        ],
      };
    },
  },
};
