import type { EChartsOption } from 'echarts';
import { solveDiodeSeriesNR, solveFetQPoint } from './analogSolvers';
import type { LabControlSlider, LabMeterReading, LabPresetBtn } from './labBenchTypes';

export interface EngColors {
  bg: string;
  panel: string;
  ink: string;
  ink2: string;
  muted: string;
  grid: string;
  axis: string;
  blue: string;
  blueSoft: string;
  red: string;
  redSoft: string;
  green: string;
  greenSoft: string;
  amber: string;
  amberSoft: string;
  isDark: boolean;
}

/** High-contrast archival engineering palette matching reference lab spec */
export function getEngColors(): EngColors {
  const isDark =
    typeof document !== 'undefined' &&
    document.documentElement.getAttribute('data-theme') === 'dark';

  if (isDark) {
    return {
      bg: '#151411',
      panel: '#1C1A17',
      ink: '#F2EDE2',
      ink2: '#CBC3B4',
      muted: '#9C9486',
      grid: 'rgba(242, 237, 226, 0.11)',
      axis: '#9E9688',
      blue: '#5BA4E6',
      blueSoft: 'rgba(91, 164, 230, 0.16)',
      red: '#E07052',
      redSoft: 'rgba(224, 112, 82, 0.16)',
      green: '#5EC27E',
      greenSoft: 'rgba(94, 194, 126, 0.16)',
      amber: '#F2B138',
      amberSoft: 'rgba(242, 177, 56, 0.16)',
      isDark: true,
    };
  }
  return {
    bg: '#F8F6F1',
    panel: '#F1ECE0',
    ink: '#1C1B18',
    ink2: '#444038',
    muted: '#6E675B',
    grid: 'rgba(28, 27, 24, 0.09)',
    axis: '#5C5549',
    blue: '#265C8F',
    blueSoft: 'rgba(38, 92, 143, 0.12)',
    red: '#B84A27',
    redSoft: 'rgba(184, 74, 39, 0.12)',
    green: '#2E6F40',
    greenSoft: 'rgba(46, 111, 64, 0.13)',
    amber: '#9A6B16',
    amberSoft: 'rgba(154, 107, 22, 0.14)',
    isDark: false,
  };
}

export interface PredictionQuiz {
  prompt: string;
  choices: string[];
  correctIndex: number;
  feedback: string;
}

export interface EChartsLabConfig {
  badge: string;
  title: string;
  statusLine: (p: Record<string, number>) => string;
  liveLatex: (p: Record<string, number>) => string;
  sliders: LabControlSlider[];
  presets?: LabPresetBtn[];
  prediction?: PredictionQuiz;
  metrics: (p: Record<string, number>) => LabMeterReading[];
  buildOption: (p: Record<string, number>, c: EngColors) => EChartsOption;
}

export function baseTooltip(c: EngColors): EChartsOption['tooltip'] {
  return {
    trigger: 'axis',
    axisPointer: {
      type: 'cross',
      lineStyle: { color: c.amber, width: 1, type: 'dashed' },
      crossStyle: { color: c.amber, width: 1, type: 'dashed' },
      label: { backgroundColor: c.ink, color: c.bg, fontSize: 11 },
    },
    backgroundColor: c.isDark ? 'rgba(28,26,23,0.95)' : 'rgba(250,246,236,0.96)',
    borderColor: c.axis,
    borderWidth: 1,
    textStyle: { color: c.ink, fontSize: 12 },
  };
}

export function baseAxisStyle(c: EngColors) {
  return {
    axisLine: { lineStyle: { color: c.axis, width: 1.3 } },
    axisTick: { lineStyle: { color: c.axis } },
    axisLabel: { color: c.muted, fontSize: 11 },
    nameTextStyle: { color: c.ink2, fontSize: 11.5, fontWeight: 600 },
    splitLine: { lineStyle: { color: c.grid, type: 'dashed' as const } },
  };
}

function shockleyMa(u: number, tempC: number): number {
  const uT = 0.02585 * ((tempC + 273.15) / 300);
  const isMa = 1e-10 * Math.pow(2, (tempC - 27) / 10);
  if (u < -4.5) return -isMa - Math.exp((-4.5 - u) * 4.2) * 3.5;
  return isMa * (Math.exp(Math.min(u / uT, 34)) - 1);
}

export const ECHARTS_LABS_PART1: Record<string, EChartsLabConfig> = {
  /* 1. PN 结肖克莱指数特性 */
  pn_ui: {
    badge: '曲线图示仪',
    title: 'PN 结肖克莱指数伏安特性与温度效应',
    sliders: [
      { key: 'uD', label: '端口外加电压 uD', unit: 'V', min: -5, max: 0.85, step: 0.02, defaultValue: 0.68 },
      { key: 'temp', label: 'PN 结温度 T', unit: '°C', min: 0, max: 85, step: 5, defaultValue: 27 },
    ],
    presets: [
      { label: '正向导通 0.70V', values: { uD: 0.70, temp: 27 } },
      { label: '死区截止 0.35V', values: { uD: 0.35, temp: 27 } },
      { label: '反向偏置 −2.5V', values: { uD: -2.5, temp: 27 } },
      { label: '高温 75°C 左移对比', values: { uD: 0.62, temp: 75 } },
    ],
    prediction: {
      prompt: '当温度升高时，硅二极管的导通压降会如何变化？',
      choices: ['升高，曲线向右移动', '降低，正向曲线向左移动，反向饱和电流增大', '保持不变，仅击穿电压变化'],
      correctIndex: 1,
      feedback: '温度每升高 1 摄氏度，正向压降约下降 2 至 2.5 毫伏，正向伏安曲线整体左移，反向饱和电流大约每升高 10 摄氏度翻倍。',
    },
    statusLine: (p) => {
      const u = p.uD ?? 0.68;
      const t = p.temp ?? 27;
      const st = u < -4.5 ? '处于反向击穿区，反向电流急剧增大' : u >= 0.5 ? '处于正向导通区，电流按指数规律急剧上升' : '处于截止区，仅流过微弱反向饱和电流';
      return `当前结温 ${t} °C，端口电压 ${u.toFixed(2)} V，${st}。`;
    },
    liveLatex: (p) => {
      const u = p.uD ?? 0.68;
      const t = p.temp ?? 27;
      const uT = 25.85 * ((t + 273.15) / 300);
      const id = Math.max(-5, Math.min(20, shockleyMa(u, t)));
      return `U_T = \\frac{kT}{q} = ${uT.toFixed(2)}\\,\\mathrm{mV},\\quad i_D = I_S\\left(\\mathrm{e}^{u_D/U_T} - 1\\right) = ${Math.abs(id) < 0.01 ? (id * 1000).toFixed(2) + '\\,\\mu\\mathrm{A}' : id.toFixed(2) + '\\,\\mathrm{mA}'}`;
    },
    metrics: (p) => {
      const u = p.uD ?? 0.68;
      const t = p.temp ?? 27;
      const uT = 25.85 * ((t + 273.15) / 300);
      const id = shockleyMa(u, t);
      return [
        { label: '端口电压 uD', value: `${u.toFixed(2)} V`, tone: 'gold' },
        { label: '温度当量 UT', value: `${uT.toFixed(1)} mV`, tone: 'blue' },
        { label: '端口电流 iD', value: Math.abs(id) < 0.01 ? `${(id * 1000).toFixed(2)} μA` : `${Math.min(25, id).toFixed(2)} mA`, tone: id > 0.2 ? 'green' : 'red' },
        { label: '导通状态', value: u < -4.5 ? '反向击穿' : u >= 0.5 ? '正向导通' : '反偏或死区截止', tone: u >= 0.5 ? 'green' : u < -4.5 ? 'red' : 'normal' },
      ];
    },
    buildOption: (p, c) => {
      const u = p.uD ?? 0.68;
      const t = p.temp ?? 27;
      const curCurve: Array<[number, number]> = [];
      const ref27Curve: Array<[number, number]> = [];
      for (let k = 0; k <= 260; k += 1) {
        const uv = -5.0 + (k / 260) * 5.88;
        curCurve.push([Number(uv.toFixed(3)), Number(Math.max(-4.5, Math.min(16, shockleyMa(uv, t))).toFixed(3))]);
        ref27Curve.push([Number(uv.toFixed(3)), Number(Math.max(-4.5, Math.min(16, shockleyMa(uv, 27))).toFixed(3))]);
      }
      const curId = Number(Math.max(-4.2, Math.min(15.8, shockleyMa(u, t))).toFixed(3));
      const ax = baseAxisStyle(c);
      return {
        backgroundColor: c.bg,
        tooltip: baseTooltip(c),
        legend: { top: 6, right: 12, textStyle: { color: c.ink2, fontSize: 11 } },
        grid: { left: 56, right: 24, top: 38, bottom: 42 },
        xAxis: { type: 'value', name: '端口电压 uD (V)', nameLocation: 'middle', nameGap: 25, min: -5, max: 1.0, ...ax },
        yAxis: { type: 'value', name: '端电流 iD (mA)', min: -4.5, max: 16, ...ax },
        series: [
          {
            name: '常温 27°C 基准曲线',
            type: 'line',
            showSymbol: false,
            data: ref27Curve,
            lineStyle: { color: c.blue, width: 1.6, type: 'dashed' },
          },
          {
            name: `当前 ${t}°C 特性曲线`,
            type: 'line',
            showSymbol: false,
            data: curCurve,
            lineStyle: { color: c.amber, width: 2.8 },
            areaStyle: { color: c.amberSoft, origin: 0 },
            markArea: {
              silent: true,
              data: [
                [{ name: '反向击穿区', xAxis: -5, itemStyle: { color: c.redSoft } }, { xAxis: -4.5 }],
                [{ name: '正向导通区', xAxis: 0.5, itemStyle: { color: c.greenSoft } }, { xAxis: 1.0 }],
              ],
              label: { color: c.ink2, fontSize: 10.5, position: 'insideTop' },
            },
            markPoint: {
              symbol: 'circle',
              symbolSize: 11,
              itemStyle: { color: u >= 0.5 ? c.green : c.red, borderColor: c.bg, borderWidth: 2 },
              data: [{ coord: [u, curId], name: '当前工作点' }],
            },
          },
        ],
      };
    },
  },

  /* 2. PN 结结电容高频容抗扫频仪 */
  pn_cap: {
    badge: '对数扫频仪',
    title: 'PN 结总电容 Cj 与高频容抗 XC(f) 对数衰减曲线',
    sliders: [
      { key: 'cj', label: '总结电容 Cj = Cb + Cd', unit: 'pF', min: 5, max: 100, step: 5, defaultValue: 30 },
      { key: 'logf', label: '频率指数 log10(f / kHz)', unit: '', min: 0, max: 4, step: 0.1, defaultValue: 2.0 },
    ],
    presets: [
      { label: '音频 10 kHz (阻断良好)', values: { cj: 30, logf: 1 } },
      { label: '中频 100 kHz', values: { cj: 30, logf: 2 } },
      { label: '高频 10 MHz (严重旁路)', values: { cj: 30, logf: 4 } },
    ],
    statusLine: (p) => {
      const cj = p.cj ?? 30;
      const fKhz = Math.pow(10, p.logf ?? 2);
      const xc = 1 / (2 * Math.PI * fKhz * 1e3 * cj * 1e-12);
      return `频率升至 ${fKhz >= 1000 ? (fKhz / 1000).toFixed(2) + ' MHz' : fKhz.toFixed(1) + ' kHz'} 时，结电容容抗降至 ${xc >= 1000 ? (xc / 1000).toFixed(2) + ' kΩ' : xc.toFixed(0) + ' Ω'}。`;
    },
    liveLatex: (p) => {
      const cj = p.cj ?? 30;
      const fKhz = Math.pow(10, p.logf ?? 2);
      const xc = 1 / (2 * Math.PI * fKhz * 1e3 * cj * 1e-12);
      return `X_C = \\frac{1}{2\\pi f C_j} = \\frac{1}{2\\pi \\times ${fKhz.toFixed(1)}\\,\\mathrm{kHz} \\times ${cj}\\,\\mathrm{pF}} = ${xc >= 1000 ? (xc / 1000).toFixed(2) + '\\,\\mathrm{k\\Omega}' : xc.toFixed(1) + '\\,\\mathrm{\\Omega}'}`;
    },
    metrics: (p) => {
      const cj = p.cj ?? 30;
      const fKhz = Math.pow(10, p.logf ?? 2);
      const xc = 1 / (2 * Math.PI * fKhz * 1e3 * cj * 1e-12);
      return [
        { label: '总结电容 Cj', value: `${cj} pF`, tone: 'gold' },
        { label: '信号频率 f', value: fKhz >= 1000 ? `${(fKhz / 1000).toFixed(2)} MHz` : `${fKhz.toFixed(1)} kHz`, tone: 'blue' },
        { label: '高频容抗 XC', value: xc >= 1000 ? `${(xc / 1000).toFixed(2)} kΩ` : `${xc.toFixed(1)} Ω`, tone: xc < 2000 ? 'red' : 'green' },
        { label: '单向导通能力', value: xc < 2000 ? '被结电容旁路削弱' : '保持良好单向性', tone: xc < 2000 ? 'red' : 'green' },
      ];
    },
    buildOption: (p, c) => {
      const cj = p.cj ?? 30;
      const logf = p.logf ?? 2;
      const pts: Array<[number, number]> = [];
      for (let k = 0; k <= 160; k += 1) {
        const lf = (k / 160) * 4;
        const fHz = Math.pow(10, lf) * 1e3;
        const xc = 1 / (2 * Math.PI * fHz * cj * 1e-12);
        pts.push([Number(fHz.toFixed(0)), Number(xc.toFixed(1))]);
      }
      const fCur = Math.pow(10, logf) * 1e3;
      const xcCur = 1 / (2 * Math.PI * fCur * cj * 1e-12);
      const ax = baseAxisStyle(c);
      return {
        backgroundColor: c.bg,
        tooltip: baseTooltip(c),
        grid: { left: 66, right: 24, top: 32, bottom: 42 },
        xAxis: { type: 'log', name: '信号频率 f (Hz)', nameLocation: 'middle', nameGap: 25, min: 1e3, max: 1e7, ...ax },
        yAxis: { type: 'log', name: '容抗 XC (Ω)', min: 10, max: 1e7, ...ax },
        series: [
          {
            name: '结电容容抗 XC(f)',
            type: 'line',
            showSymbol: false,
            data: pts,
            lineStyle: { color: c.blue, width: 2.8 },
            areaStyle: { color: c.blueSoft },
            markLine: {
              silent: true,
              symbol: 'none',
              lineStyle: { color: c.red, type: 'dashed' },
              data: [{ yAxis: 2000, name: '2 kΩ 高频旁路警戒线' }],
              label: { formatter: '高频显著旁路界限 2 kΩ', color: c.red, position: 'insideEndTop' },
            },
            markPoint: {
              symbol: 'circle',
              symbolSize: 11,
              itemStyle: { color: xcCur < 2000 ? c.red : c.green, borderColor: c.bg, borderWidth: 2 },
              data: [{ coord: [fCur, xcCur], name: '当前频点' }],
            },
          },
        ],
      };
    },
  },

  /* 3. 实际二极管四分区与安全边界 */
  diode_regions: {
    badge: '四区边界图示仪',
    title: '实际二极管反向击穿、截止、导通与过流烧毁四分区特性',
    sliders: [
      { key: 'uD', label: '测试端口电压 uD', unit: 'V', min: -12, max: 1.0, step: 0.05, defaultValue: 0.70 },
    ],
    presets: [
      { label: '反向击穿区 (−10.5V)', values: { uD: -10.5 } },
      { label: '安全反偏截止 (−3.0V)', values: { uD: -3.0 } },
      { label: '正向安全导通 (0.72V)', values: { uD: 0.72 } },
      { label: '正向过流烧毁 (0.94V)', values: { uD: 0.94 } },
    ],
    statusLine: (p) => {
      const u = p.uD ?? 0.7;
      if (u <= -10) return '电压跌破反向击穿电压 −10 V，反向雪崩电流剧增，普通二极管会击穿损坏。';
      if (u < 0.5) return '处于截止区，外加电压位于 −10 V 与开启电压 0.5 V 之间，端电流近似为零。';
      if (u <= 0.84) return '处于正向安全导通区，硅管管压降稳定在 0.7 V 左右且电流未超出最大整流电流。';
      return '端电流超出最大允许正向电流上限或管耗超出极限，进入正向过流烧毁区。';
    },
    liveLatex: (p) => {
      const u = p.uD ?? 0.7;
      const cond = u <= -10 ? 'u_D \\le -U_{(\\mathrm{BR})}' : u < 0.5 ? '-U_{(\\mathrm{BR})} < u_D < U_{\\mathrm{on}}' : u <= 0.84 ? 'u_D \\ge U_{\\mathrm{on}},\\; I_D \\le I_F' : 'I_D > I_F \\text{ 或 } P_D > P_{DM}';
      return `u_D = ${u.toFixed(2)}\\,\\mathrm{V} \\quad\\text{满足}\\quad ${cond}`;
    },
    metrics: (p) => {
      const u = p.uD ?? 0.7;
      const reg = u <= -10 ? '反向击穿区' : u < 0.5 ? '截止区' : u <= 0.84 ? '正向导通区' : '正向烧毁区';
      return [
        { label: '当前所在工作区', value: reg, tone: u <= -10 || u > 0.84 ? 'red' : u >= 0.5 ? 'green' : 'gold' },
        { label: '最高反向工作电压', value: 'UR = 5.0 V (取击穿一半)', tone: 'blue' },
        { label: '正向开启门槛', value: '硅管约 0.5 V · 导通 0.7 V', tone: 'green' },
        { label: '最大安全电流', value: 'IF = 22.0 mA', tone: 'red' },
      ];
    },
    buildOption: (p, c) => {
      const u = p.uD ?? 0.7;
      // Smooth piecewise display coordinate: negative scaled /5 so both [-12,0] and [0,1] are crisp
      const mapX = (uv: number) => (uv < 0 ? uv / 5 : uv * 2.5);
      const evalI = (uv: number) => (uv < -10 ? -0.2 - Math.exp((-10 - uv) * 2.4) * 3 : uv < 0 ? -0.15 : 0.004 * (Math.exp(Math.min(uv / 0.095, 10.2)) - 1));
      const pts: Array<[number, number]> = [];
      for (let k = 0; k <= 280; k += 1) {
        const uv = -11.5 + (k / 280) * 12.5;
        pts.push([Number(mapX(uv).toFixed(3)), Number(Math.max(-10, Math.min(30, evalI(uv))).toFixed(2))]);
      }
      const ax = baseAxisStyle(c);
      return {
        backgroundColor: c.bg,
        tooltip: baseTooltip(c),
        grid: { left: 56, right: 24, top: 34, bottom: 42 },
        xAxis: {
          type: 'value',
          name: '端口电压 uD (正向已展开便于观察)',
          nameLocation: 'middle',
          nameGap: 25,
          min: -2.4,
          max: 2.6,
          axisLabel: {
            color: c.muted,
            fontSize: 11,
            formatter: (v: number) => (v < 0 ? `${(v * 5).toFixed(0)}V` : `${(v / 2.5).toFixed(2)}V`),
          },
          axisLine: ax.axisLine,
          splitLine: ax.splitLine,
          nameTextStyle: ax.nameTextStyle,
        },
        yAxis: { type: 'value', name: '端电流 iD (mA)', min: -10, max: 30, ...ax },
        series: [
          {
            name: '实际伏安特性',
            type: 'line',
            showSymbol: false,
            data: pts,
            lineStyle: { color: c.ink, width: 2.7 },
            markArea: {
              silent: true,
              data: [
                [{ name: '反向击穿', xAxis: -2.4, itemStyle: { color: c.redSoft } }, { xAxis: mapX(-10) }],
                [{ name: '正向导通', xAxis: mapX(0.5), itemStyle: { color: c.greenSoft } }, { xAxis: mapX(0.84) }],
                [{ name: '正向烧毁', xAxis: mapX(0.84), itemStyle: { color: c.redSoft } }, { xAxis: 2.6 }],
              ],
              label: { color: c.ink2, fontSize: 10.5, position: 'insideTop' },
            },
            markLine: {
              silent: true,
              symbol: 'none',
              data: [
                { xAxis: mapX(-5), lineStyle: { color: c.amber, type: 'dashed' }, label: { formatter: '安全反压 −UR', color: c.amber } },
                { yAxis: 22, lineStyle: { color: c.red, type: 'dashed' }, label: { formatter: '电流上限 IF', color: c.red } },
              ],
            },
            markPoint: {
              symbol: 'circle',
              symbolSize: 11,
              itemStyle: { color: u <= -10 || u > 0.84 ? c.red : c.green, borderColor: c.bg, borderWidth: 2 },
              data: [{ coord: [mapX(u), Math.max(-9.5, Math.min(29, evalI(u)))], name: '测试点' }],
            },
          },
        ],
      };
    },
  },

  /* 4. 三种直流等效模型牛顿迭代精度对比仪 */
  diode_dc_models: {
    badge: '牛顿迭代对比仪',
    title: '精确肖克莱数值解与理想、恒压降、折线三种直流模型实时误差对比',
    sliders: [
      { key: 'vdd', label: '直流电源电压 VDD', unit: 'V', min: 1.5, max: 15, step: 0.5, defaultValue: 5.0 },
      { key: 'r', label: '限流电阻 R', unit: 'kΩ', min: 0.2, max: 2.0, step: 0.1, defaultValue: 1.0 },
    ],
    presets: [
      { label: '低压 2.0V (理想误差显著)', values: { vdd: 2.0, r: 0.5 } },
      { label: '中压 5.0V (推荐恒压降)', values: { vdd: 5.0, r: 1.0 } },
      { label: '高压 15.0V (三模型趋近)', values: { vdd: 15.0, r: 1.0 } },
    ],
    statusLine: (p) => {
      const vdd = p.vdd ?? 5;
      const r = p.r ?? 1;
      const exact = solveDiodeSeriesNR(vdd, r);
      const iIdeal = vdd / r;
      const iConst = Math.max(0, (vdd - 0.7) / r);
      return `牛顿迭代精确解为 uD = ${exact.uD.toFixed(3)} V，iD = ${exact.iD.toFixed(2)} mA；恒压降误差 ${Math.abs(((iConst - exact.iD) / exact.iD) * 100).toFixed(1)}%，理想模型误差 ${Math.abs(((iIdeal - exact.iD) / exact.iD) * 100).toFixed(1)}%。`;
    },
    liveLatex: (p) => {
      const vdd = p.vdd ?? 5;
      const r = p.r ?? 1;
      const exact = solveDiodeSeriesNR(vdd, r);
      const iConst = Math.max(0, (vdd - 0.7) / r);
      return `I_{D\\text{恒压降}} = \\frac{${vdd.toFixed(1)} - 0.7}{${r.toFixed(1)}\\,\\mathrm{k\\Omega}} = ${iConst.toFixed(2)}\\,\\mathrm{mA},\\quad I_{D\\text{精确}} = ${exact.iD.toFixed(2)}\\,\\mathrm{mA}`;
    },
    metrics: (p) => {
      const vdd = p.vdd ?? 5;
      const r = p.r ?? 1;
      const exact = solveDiodeSeriesNR(vdd, r);
      const iIdeal = vdd / r;
      const iConst = Math.max(0, (vdd - 0.7) / r);
      const iPiece = Math.max(0, (vdd - 0.5) / (r + 0.05));
      return [
        { label: '牛顿迭代精确解', value: `${exact.iD.toFixed(2)} mA (${exact.uD.toFixed(2)}V)`, tone: 'green' },
        { label: '恒压降模型 (0.7V)', value: `${iConst.toFixed(2)} mA`, tone: 'gold' },
        { label: '折线模型 (0.5V+50Ω)', value: `${iPiece.toFixed(2)} mA`, tone: 'blue' },
        { label: '理想模型误差', value: `${Math.abs(((iIdeal - exact.iD) / exact.iD) * 100).toFixed(1)}%`, tone: Math.abs(((iIdeal - exact.iD) / exact.iD) * 100) > 15 ? 'red' : 'green' },
      ];
    },
    buildOption: (p, c) => {
      const vdd = p.vdd ?? 5;
      const r = p.r ?? 1;
      const exact = solveDiodeSeriesNR(vdd, r);
      const iMax = Math.max(8, Math.ceil((vdd / r) * 1.25));
      const xMax = Math.min(4.0, Math.max(1.5, vdd * 0.45));
      const shockPts: Array<[number, number]> = [];
      for (let k = 0; k <= 140; k += 1) {
        const uv = (k / 140) * 0.85;
        const iv = Math.min(iMax * 1.1, shockleyMa(uv, 27));
        shockPts.push([Number(uv.toFixed(3)), Number(iv.toFixed(3))]);
      }
      const ax = baseAxisStyle(c);
      return {
        backgroundColor: c.bg,
        tooltip: baseTooltip(c),
        legend: { top: 6, right: 12, textStyle: { color: c.ink2, fontSize: 11 } },
        grid: { left: 56, right: 24, top: 38, bottom: 42 },
        xAxis: { type: 'value', name: '二极管电压 uD (V)', nameLocation: 'middle', nameGap: 25, min: 0, max: xMax, ...ax },
        yAxis: { type: 'value', name: '支路电流 iD (mA)', min: 0, max: iMax, ...ax },
        series: [
          { name: '精确指数曲线', type: 'line', showSymbol: false, data: shockPts, lineStyle: { color: c.green, width: 2.6 } },
          { name: '恒压降模型 (0.7V)', type: 'line', showSymbol: false, data: [[0, 0], [0.7, 0], [0.7, iMax]], lineStyle: { color: c.amber, width: 2.2 } },
          { name: '理想模型 (0V)', type: 'line', showSymbol: false, data: [[0, 0], [0, iMax]], lineStyle: { color: c.blue, width: 2, type: 'dashed' } },
          {
            name: '直流负载线 (VDD−uD)/R',
            type: 'line',
            showSymbol: false,
            data: [[0, vdd / r], [vdd, 0]],
            lineStyle: { color: c.red, width: 2.2 },
            markPoint: {
              symbol: 'circle',
              symbolSize: 10,
              itemStyle: { color: c.green, borderColor: c.bg, borderWidth: 2 },
              data: [{ coord: [Number(exact.uD.toFixed(3)), Number(exact.iD.toFixed(3))], name: '精确交点 Q' }],
            },
          },
        ],
      };
    },
  },

  /* 5. 二极管动态电阻 rd 切线 vs 静态电阻 rD 割线 */
  diode_rd: {
    badge: '切线微变分析仪',
    title: '静态割线电阻 rD 与交流切线动态电阻 rd 实时斜率对比',
    sliders: [
      { key: 'idq', label: '直流静态电流 IDQ', unit: 'mA', min: 0.5, max: 10.0, step: 0.25, defaultValue: 2.0 },
    ],
    presets: [
      { label: '小电流 0.5mA (rd=52Ω)', values: { idq: 0.5 } },
      { label: '常规 2.0mA (rd=13Ω)', values: { idq: 2.0 } },
      { label: '大电流 8.0mA (rd=3.25Ω)', values: { idq: 8.0 } },
    ],
    statusLine: (p) => {
      const idq = p.idq ?? 2.0;
      const rd = 26 / idq;
      const udq = 0.65 + 0.026 * Math.log(idq);
      const rD = (udq * 1000) / idq;
      return `静态电流越大，曲线切线越陡，交流动态电阻 rd = ${rd.toFixed(1)} Ω 远小于静态直流电阻 rD = ${rD.toFixed(0)} Ω。`;
    },
    liveLatex: (p) => {
      const idq = p.idq ?? 2.0;
      const rd = 26 / idq;
      const udq = 0.65 + 0.026 * Math.log(idq);
      const rD = (udq * 1000) / idq;
      return `r_d \\approx \\frac{26\\,\\mathrm{mV}}{I_{DQ}} = \\frac{26}{${idq.toFixed(2)}} = ${rd.toFixed(1)}\\,\\mathrm{\\Omega} \\; < \\; r_D = \\frac{${udq.toFixed(2)}\\,\\mathrm{V}}{${idq.toFixed(2)}\\,\\mathrm{mA}} = ${rD.toFixed(0)}\\,\\mathrm{\\Omega}`;
    },
    metrics: (p) => {
      const idq = p.idq ?? 2.0;
      const rd = 26 / idq;
      const udq = 0.65 + 0.026 * Math.log(idq);
      const rD = (udq * 1000) / idq;
      return [
        { label: '静态电流 IDQ', value: `${idq.toFixed(2)} mA`, tone: 'gold' },
        { label: '动态电阻 rd (切线)', value: `${rd.toFixed(1)} Ω`, tone: 'red' },
        { label: '静态电阻 rD (割线)', value: `${rD.toFixed(0)} Ω`, tone: 'green' },
        { label: '比值 rD / rd', value: `${(rD / rd).toFixed(1)} 倍`, tone: 'blue' },
      ];
    },
    buildOption: (p, c) => {
      const idq = p.idq ?? 2.0;
      const udq = 0.65 + 0.026 * Math.log(idq);
      const slope = idq / 0.026;
      const curve: Array<[number, number]> = [];
      for (let k = 0; k <= 180; k += 1) {
        const uv = (k / 180) * 0.78;
        const iv = Math.exp((uv - 0.65) / 0.026);
        if (iv <= 13) curve.push([Number(uv.toFixed(4)), Number(iv.toFixed(3))]);
      }
      const ax = baseAxisStyle(c);
      return {
        backgroundColor: c.bg,
        tooltip: baseTooltip(c),
        legend: { top: 6, right: 12, textStyle: { color: c.ink2, fontSize: 11 } },
        grid: { left: 56, right: 24, top: 38, bottom: 42 },
        xAxis: { type: 'value', name: '二极管电压 uD (V)', nameLocation: 'middle', nameGap: 25, min: 0, max: 0.82, ...ax },
        yAxis: { type: 'value', name: '电流 iD (mA)', min: 0, max: 12, ...ax },
        series: [
          { name: '指数特性曲线', type: 'line', showSymbol: false, data: curve, lineStyle: { color: c.ink, width: 2.5 } },
          { name: '原点割线 (斜率 1/rD)', type: 'line', showSymbol: false, data: [[0, 0], [0.82, (idq / udq) * 0.82]], lineStyle: { color: c.green, width: 2, type: 'dashed' } },
          {
            name: 'Q 点切线 (斜率 1/rd)',
            type: 'line',
            showSymbol: false,
            data: [[Math.max(0, udq - 0.08), Math.max(0, idq - slope * 0.08)], [Math.min(0.82, udq + 0.08), Math.min(12, idq + slope * 0.08)]],
            lineStyle: { color: c.red, width: 2.6 },
            markPoint: {
              symbol: 'circle',
              symbolSize: 11,
              itemStyle: { color: c.amber, borderColor: c.bg, borderWidth: 2 },
              data: [{ coord: [Number(udq.toFixed(3)), idq], name: '工作点 Q' }],
            },
          },
        ],
      };
    },
  },

  /* 6. 双向限幅与半波整流双通道示波器 */
  diode_clip_rect: {
    badge: '双通道示波器',
    title: '二极管双向限幅与半波整流输出波形实时仿真',
    sliders: [
      { key: 'mode', label: '电路模式 (0=双向限幅, 1=半波整流)', unit: '', min: 0, max: 1, step: 1, defaultValue: 0 },
      { key: 'uim', label: '输入正弦峰值 Uim', unit: 'V', min: 2, max: 12, step: 0.5, defaultValue: 8.0 },
      { key: 'eRef', label: '偏置电源基准 E', unit: 'V', min: 1, max: 8, step: 0.5, defaultValue: 4.0 },
    ],
    presets: [
      { label: '双向对称限幅 (E=4V)', values: { mode: 0, uim: 8, eRef: 4 } },
      { label: '半波整流 (计入 0.7V)', values: { mode: 1, uim: 8, eRef: 4 } },
      { label: '小信号不削波状态', values: { mode: 0, uim: 3.5, eRef: 4 } },
    ],
    statusLine: (p) => {
      const m = Math.round(p.mode ?? 0);
      const uim = p.uim ?? 8;
      const uh = (p.eRef ?? 4) + 0.7;
      return m === 1
        ? `半波整流仅在输入电压高于 0.7 V 的正半周导通，输出峰值为 ${Math.max(0, uim - 0.7).toFixed(1)} V。`
        : `双向限幅将输出电压钳位在 ±${uh.toFixed(1)} V 区间内，超过门槛的波峰被削平。`;
    },
    liveLatex: (p) => {
      const m = Math.round(p.mode ?? 0);
      const uim = p.uim ?? 8;
      const uh = (p.eRef ?? 4) + 0.7;
      return m === 1
        ? `u_o = \\max(0,\\; u_i - 0.7\\,\\mathrm{V}),\\quad U_{om} = ${uim.toFixed(1)} - 0.7 = ${Math.max(0, uim - 0.7).toFixed(1)}\\,\\mathrm{V}`
        : `U_H = +(E + U_{\\mathrm{on}}) = +${uh.toFixed(1)}\\,\\mathrm{V},\\quad U_L = -${uh.toFixed(1)}\\,\\mathrm{V}`;
    },
    metrics: (p) => {
      const m = Math.round(p.mode ?? 0);
      const uim = p.uim ?? 8;
      const uh = (p.eRef ?? 4) + 0.7;
      return [
        { label: '工作模式', value: m === 1 ? '半波整流电路' : '双向对称限幅电路', tone: 'blue' },
        { label: '上限输出峰值', value: m === 1 ? `+${Math.max(0, uim - 0.7).toFixed(1)} V` : `+${Math.min(uim, uh).toFixed(1)} V`, tone: 'gold' },
        { label: '下限输出峰值', value: m === 1 ? '0.0 V (反偏截止)' : `−${Math.min(uim, uh).toFixed(1)} V`, tone: 'green' },
        { label: '削波状态', value: m === 1 ? '负半周全部截去' : uim > uh ? '正负波峰已被削平' : '输入完全在线性区内', tone: uim > uh || m === 1 ? 'red' : 'green' },
      ];
    },
    buildOption: (p, c) => {
      const m = Math.round(p.mode ?? 0);
      const uim = p.uim ?? 8;
      const uh = (p.eRef ?? 4) + 0.7;
      const inPts: Array<[number, number]> = [];
      const outPts: Array<[number, number]> = [];
      for (let k = 0; k <= 240; k += 1) {
        const t = (k / 240) * 2;
        const ui = uim * Math.sin(t * Math.PI * 2);
        const uo = m === 1 ? Math.max(0, ui - 0.7) : Math.max(-uh, Math.min(uh, ui));
        inPts.push([Number(t.toFixed(3)), Number(ui.toFixed(3))]);
        outPts.push([Number(t.toFixed(3)), Number(uo.toFixed(3))]);
      }
      const ax = baseAxisStyle(c);
      return {
        backgroundColor: c.bg,
        tooltip: baseTooltip(c),
        legend: { top: 6, right: 12, textStyle: { color: c.ink2, fontSize: 11 } },
        grid: { left: 54, right: 24, top: 38, bottom: 42 },
        xAxis: { type: 'value', name: '时间 t / T (周期)', nameLocation: 'middle', nameGap: 25, min: 0, max: 2, ...ax },
        yAxis: { type: 'value', name: '电压 u (V)', min: -12, max: 12, ...ax },
        series: [
          { name: '输入正弦 ui', type: 'line', showSymbol: false, data: inPts, lineStyle: { color: c.blue, width: 1.7, type: 'dashed' } },
          {
            name: '输出波形 uo',
            type: 'line',
            showSymbol: false,
            data: outPts,
            lineStyle: { color: c.amber, width: 2.8 },
            areaStyle: { color: c.amberSoft },
            markLine:
              m === 0
                ? {
                    silent: true,
                    symbol: 'none',
                    data: [
                      { yAxis: uh, lineStyle: { color: c.red, type: 'dashed' }, label: { formatter: `上限 +${uh.toFixed(1)}V`, color: c.red } },
                      { yAxis: -uh, lineStyle: { color: c.green, type: 'dashed' }, label: { formatter: `下限 −${uh.toFixed(1)}V`, color: c.green } },
                    ],
                  }
                : undefined,
          },
        ],
      };
    },
  },

  /* 7. 稳压管反向击穿特性与节点电流工作台 */
  zener_circuit: {
    badge: '稳压管曲线+节点台',
    title: '稳压管反向击穿窗口与并联稳压节点电流实测 (UZ = 6.0 V)',
    sliders: [
      { key: 'ui', label: '直流输入电压 UI', unit: 'V', min: 4, max: 22, step: 0.5, defaultValue: 12 },
      { key: 'r', label: '限流电阻 R', unit: 'Ω', min: 100, max: 1000, step: 50, defaultValue: 300 },
      { key: 'rl', label: '并联负载电阻 RL', unit: 'Ω', min: 200, max: 2000, step: 100, defaultValue: 600 },
    ],
    presets: [
      { label: '正常稳压工况', values: { ui: 12, r: 300, rl: 600 } },
      { label: '低压重负载转截止分压', values: { ui: 8, r: 400, rl: 400 } },
      { label: '高压轻负载转过流烧毁', values: { ui: 21, r: 200, rl: 2000 } },
    ],
    prediction: {
      prompt: '若电源电压不变而负载电阻突然断开为空载，流过稳压管的电流会如何变化？',
      choices: ['减小，更容易截止', '增大，全部限流电阻电流均涌入稳压管，最容易过流烧毁', '保持不变'],
      correctIndex: 1,
      feedback: '空载时负载电流降为零，节点方程变为稳压管电流等于限流电阻总电流，因此空载加最高输入电压是最严苛的过流烧毁工况。',
    },
    statusLine: (p) => {
      const ui = p.ui ?? 12;
      const r = p.r ?? 300;
      const rl = p.rl ?? 600;
      const uz = 6;
      const uOpen = ui * (rl / (r + rl));
      const izTry = ((ui - uz) / r - uz / rl) * 1000;
      if (uOpen < uz || izTry < 5) return `开路分压 ${uOpen.toFixed(2)} V 或支路电流低于 5 mA，稳压管退出击穿区进入截止分压状态。`;
      if (izTry > 45) return `稳压管反向电流达 ${izTry.toFixed(1)} mA，超过 45 mA 上限，稳压管将过热烧毁。`;
      return `稳压管电流 ${izTry.toFixed(1)} mA 稳居 5 至 45 mA 安全窗口内，输出端严格稳定在 6.00 V。`;
    },
    liveLatex: (p) => {
      const ui = p.ui ?? 12;
      const r = p.r ?? 300;
      const rl = p.rl ?? 600;
      const uz = 6;
      const uOpen = ui * (rl / (r + rl));
      const irA = ((ui - uz) / r) * 1000;
      const ilA = (uz / rl) * 1000;
      const izA = irA - ilA;
      if (uOpen < uz || izA < 5) {
        return `I_Z < I_{Z\\min} \\implies \\text{截止分压},\\quad U_O = \\frac{${rl}}{${r} + ${rl}} \\times ${ui.toFixed(1)} = ${uOpen.toFixed(2)}\\,\\mathrm{V}`;
      }
      return `I_Z = I_R - I_L = \\frac{${ui.toFixed(1)} - 6.0}{${r}} - \\frac{6.0}{${rl}} = ${irA.toFixed(1)} - ${ilA.toFixed(1)} = ${izA.toFixed(1)}\\,\\mathrm{mA}`;
    },
    metrics: (p) => {
      const ui = p.ui ?? 12;
      const r = p.r ?? 300;
      const rl = p.rl ?? 600;
      const uz = 6;
      const uOpen = ui * (rl / (r + rl));
      const irTry = ((ui - uz) / r) * 1000;
      const ilTry = (uz / rl) * 1000;
      const izTry = irTry - ilTry;
      const isCut = uOpen < uz || izTry < 5;
      const isBurn = !isCut && izTry > 45;
      const uo = isCut ? uOpen : uz;
      const ir = ((ui - uo) / r) * 1000;
      const il = (uo / rl) * 1000;
      const iz = isCut ? 0 : izTry;
      return [
        { label: '限流电流 IR', value: `${ir.toFixed(1)} mA`, tone: 'blue' },
        { label: '负载电流 IL', value: `${il.toFixed(1)} mA`, tone: 'gold' },
        { label: '稳压电流 IZ', value: `${iz.toFixed(1)} mA`, tone: isBurn ? 'red' : isCut ? 'normal' : 'green' },
        { label: '输出电压与状态', value: `${uo.toFixed(2)} V · ${isCut ? '截止分压' : isBurn ? '过流告警' : '正常稳压'}`, tone: isBurn ? 'red' : isCut ? 'gold' : 'green' },
      ];
    },
    buildOption: (p, c) => {
      const ui = p.ui ?? 12;
      const r = p.r ?? 300;
      const rl = p.rl ?? 600;
      const uz = 6;
      const uOpen = ui * (rl / (r + rl));
      const izTry = ((ui - uz) / r - uz / rl) * 1000;
      const isCut = uOpen < uz || izTry < 5;
      const isBurn = !isCut && izTry > 45;
      const uo = isCut ? uOpen : uz;
      const iz = isCut ? 0 : Math.min(60, izTry);
      const pts: Array<[number, number]> = [];
      for (let k = 0; k <= 240; k += 1) {
        const uv = -6.35 + (k / 240) * 7.2;
        const iv = uv < -6.0 ? -Math.pow(uv + 6.0, 2) * 520 - 1.5 : uv > 0.5 ? (uv - 0.5) * 30 : 0;
        pts.push([Number(uv.toFixed(3)), Number(Math.max(-62, Math.min(10, iv)).toFixed(2))]);
      }
      const ax = baseAxisStyle(c);
      return {
        backgroundColor: c.bg,
        tooltip: baseTooltip(c),
        grid: { left: 56, right: 24, top: 34, bottom: 42 },
        xAxis: { type: 'value', name: '稳压管端电压 uZ (V)', nameLocation: 'middle', nameGap: 25, min: -8, max: 1, ...ax },
        yAxis: { type: 'value', name: '稳压管电流 iZ (mA)', min: -60, max: 10, ...ax },
        series: [
          {
            name: '稳压管伏安特性',
            type: 'line',
            showSymbol: false,
            data: pts,
            lineStyle: { color: c.ink, width: 2.6 },
            markArea: {
              silent: true,
              data: [
                [{ name: '安全稳压窗口 (5~45 mA)', yAxis: -5, itemStyle: { color: c.greenSoft } }, { yAxis: -45 }],
                [{ name: '过流烧毁区 (>45 mA)', yAxis: -45, itemStyle: { color: c.redSoft } }, { yAxis: -60 }],
              ],
              label: { color: c.ink2, fontSize: 10.5, position: 'insideLeft', distance: 12 },
            },
            markPoint: {
              symbol: 'circle',
              symbolSize: 12,
              itemStyle: { color: isBurn ? c.red : isCut ? c.amber : c.green, borderColor: c.bg, borderWidth: 2 },
              data: [{ coord: [-Number(uo.toFixed(2)), -Number(iz.toFixed(1))], name: '工作点' }],
            },
          },
        ],
      };
    },
  },

  /* 8. BJT 放大链路双通道波形仪 */
  bjt_ccs_amplify: {
    badge: '共射放大示波器',
    title: '输入电压 ui 经受控电流源 βib 逐级变换为反相输出 uo',
    sliders: [
      { key: 'beta', label: '电流放大系数 β', unit: '', min: 30, max: 120, step: 10, defaultValue: 60 },
      { key: 'uim', label: '输入正弦峰值 Uim', unit: 'mV', min: 5, max: 30, step: 5, defaultValue: 15 },
    ],
    presets: [
      { label: '常规线性放大', values: { beta: 60, uim: 15 } },
      { label: '高 β 深度放大', values: { beta: 100, uim: 20 } },
    ],
    statusLine: (p) => {
      const beta = p.beta ?? 60;
      const uim = p.uim ?? 15;
      const rbe = 0.3 + ((1 + beta) * 0.026) / 1.5;
      const au = -(beta * 2.0) / rbe;
      return `输入小信号峰值 ${uim} mV 触发基极电流变化，经集电极电阻压降反相输出峰值 ${(Math.abs(au) * uim / 1000).toFixed(2)} V，相位相差 180 度。`;
    },
    liveLatex: (p) => {
      const beta = p.beta ?? 60;
      const rbe = 0.3 + ((1 + beta) * 0.026) / 1.5;
      const au = -(beta * 2.0) / rbe;
      return `\\dot{A}_u = -\\frac{\\beta R_L'}{r_{be}} = -\\frac{${beta} \\times 2.0}{${rbe.toFixed(2)}} = ${au.toFixed(1)}`;
    },
    metrics: (p) => {
      const beta = p.beta ?? 60;
      const uim = p.uim ?? 15;
      const rbe = 0.3 + ((1 + beta) * 0.026) / 1.5;
      const ibm = uim / rbe;
      const icm = (beta * ibm) / 1000;
      const uom = icm * 2.0;
      return [
        { label: '基极微变峰值 ibm', value: `${ibm.toFixed(1)} μA`, tone: 'blue' },
        { label: '受控电流峰值 icm', value: `${icm.toFixed(2)} mA`, tone: 'green' },
        { label: '反相输出峰值 uom', value: `${uom.toFixed(2)} V`, tone: 'gold' },
        { label: '电压增益 Au', value: `${(-(beta * 2.0) / rbe).toFixed(1)} (反相)`, tone: 'red' },
      ];
    },
    buildOption: (p, c) => {
      const beta = p.beta ?? 60;
      const uim = p.uim ?? 15;
      const rbe = 0.3 + ((1 + beta) * 0.026) / 1.5;
      const uoPeak = Math.min(5.8, (uim / 1000) * ((beta * 2.0) / rbe));
      const inPts: Array<[number, number]> = [];
      const outPts: Array<[number, number]> = [];
      for (let k = 0; k <= 240; k += 1) {
        const t = (k / 240) * 2;
        const s = Math.sin(t * Math.PI * 2);
        inPts.push([Number(t.toFixed(3)), Number((s * uim).toFixed(2))]);
        outPts.push([Number(t.toFixed(3)), Number((-s * uoPeak).toFixed(3))]);
      }
      const ax = baseAxisStyle(c);
      return {
        backgroundColor: c.bg,
        tooltip: baseTooltip(c),
        legend: { top: 6, right: 12, textStyle: { color: c.ink2, fontSize: 11 } },
        grid: { left: 56, right: 56, top: 38, bottom: 42 },
        xAxis: { type: 'value', name: '时间 t / T', nameLocation: 'middle', nameGap: 25, min: 0, max: 2, ...ax },
        yAxis: [
          { type: 'value', name: '输出 uo (V)', min: -6, max: 6, ...ax },
          { type: 'value', name: '输入 ui (mV)', min: -35, max: 35, ...ax, splitLine: { show: false } },
        ],
        series: [
          { name: '输入电压 ui (mV)', type: 'line', yAxisIndex: 1, showSymbol: false, data: inPts, lineStyle: { color: c.blue, width: 1.8, type: 'dashed' } },
          { name: '反相输出 uo (V)', type: 'line', yAxisIndex: 0, showSymbol: false, data: outPts, lineStyle: { color: c.amber, width: 2.8 }, areaStyle: { color: c.amberSoft } },
        ],
      };
    },
  },

  /* 9. BJT 输出特性曲线族与安全功耗包络 */
  bjt_out_regions: {
    badge: '输出特性曲线仪',
    title: '双极型三极管输出特性曲线族与最大耗散功率 PCM 安全边界',
    sliders: [
      { key: 'polarity', label: '管型切换 (0=NPN, 1=PNP)', unit: '', min: 0, max: 1, step: 1, defaultValue: 0 },
      { key: 'uce', label: '测试管压降 |uCE|', unit: 'V', min: 0.2, max: 16, step: 0.2, defaultValue: 6.0 },
      { key: 'ib', label: '基极控制电流 iB', unit: 'μA', min: 0, max: 100, step: 20, defaultValue: 40 },
    ],
    presets: [
      { label: 'NPN 放大区居中', values: { polarity: 0, uce: 6.0, ib: 40 } },
      { label: '饱和区 (|uCE|=0.3V)', values: { polarity: 0, uce: 0.3, ib: 80 } },
      { label: 'PNP 放大区电位', values: { polarity: 1, uce: 6.0, ib: 40 } },
      { label: '越过 PCM 安全极限', values: { polarity: 0, uce: 13.0, ib: 80 } },
    ],
    statusLine: (p) => {
      const isPnp = Math.round(p.polarity ?? 0) === 1;
      const u = p.uce ?? 6;
      const ib = p.ib ?? 40;
      const ic = ib <= 1 ? 0.02 : Math.min((80 * ib) / 1000, (u / 0.35) * 8);
      const pd = ic * u;
      return `${isPnp ? 'PNP 型管放大时电位次序为发射极高于基极、基极高于集电极' : 'NPN 型管放大时电位次序为集电极高于基极、基极高于发射极'}；当前集电极耗散功率为 ${pd.toFixed(1)} mW。`;
    },
    liveLatex: (p) => {
      const isPnp = Math.round(p.polarity ?? 0) === 1;
      const u = p.uce ?? 6;
      const ib = p.ib ?? 40;
      const ic = ib <= 1 ? 0.02 : Math.min((80 * ib) / 1000, (u / 0.35) * 8);
      return `${isPnp ? 'u_E > u_B > u_C' : 'u_C > u_B > u_E'},\\quad P_C = i_C |u_{CE}| = ${ic.toFixed(2)} \\times ${u.toFixed(1)} = ${(ic * u).toFixed(1)}\\,\\mathrm{mW}\\;(\\text{上限 } 65\\,\\mathrm{mW})`;
    },
    metrics: (p) => {
      const isPnp = Math.round(p.polarity ?? 0) === 1;
      const u = p.uce ?? 6;
      const ib = p.ib ?? 40;
      const ic = ib <= 1 ? 0.02 : Math.min((80 * ib) / 1000, (u / 0.35) * 8);
      const pd = ic * u;
      const reg = ib <= 1 ? '截止区' : u < 0.6 ? '饱和区' : u > 14.5 ? '击穿区' : pd > 65 ? '超功耗危险区' : '线性放大区';
      return [
        { label: '当前工作区', value: reg, tone: reg === '线性放大区' ? 'green' : reg === '截止区' ? 'gold' : 'red' },
        { label: '集电极电流 iC', value: `${ic.toFixed(2)} mA`, tone: 'blue' },
        { label: '集电极管耗 PC', value: `${pd.toFixed(1)} / 65 mW`, tone: pd > 65 ? 'red' : 'green' },
        { label: '放大区电位次序', value: isPnp ? 'uE > uB > uC' : 'uC > uB > uE', tone: 'gold' },
      ];
    },
    buildOption: (p, c) => {
      const u = p.uce ?? 6;
      const ib = p.ib ?? 40;
      const series: EChartsOption['series'] = [0, 20, 40, 60, 80, 100].map((ibVal) => {
        const pts: Array<[number, number]> = [];
        for (let k = 0; k <= 120; k += 1) {
          const uv = (k / 120) * 15.8;
          const ic = ((80 * ibVal) / 1000) * (1 - Math.exp(-uv / 0.28)) * (1 + uv * 0.008);
          pts.push([Number(uv.toFixed(2)), Number(Math.min(10, ic).toFixed(3))]);
        }
        return {
          name: `iB=${ibVal}μA`,
          type: 'line',
          showSymbol: false,
          data: pts,
          lineStyle: { color: ibVal === ib ? c.amber : c.muted, width: ibVal === ib ? 2.8 : 1.2 },
        };
      });
      const pPts: Array<[number, number]> = [];
      for (let k = 0; k <= 100; k += 1) {
        const uv = 6.5 + (k / 100) * 9.3;
        pPts.push([Number(uv.toFixed(2)), Number((65 / uv).toFixed(3))]);
      }
      const curIc = ib <= 1 ? 0.02 : Math.min((80 * ib) / 1000, (u / 0.35) * 8);
      series.push({
        name: '最大功耗双曲线 PCM',
        type: 'line',
        showSymbol: false,
        data: pPts,
        lineStyle: { color: c.red, width: 2.2, type: 'dashed' },
        markArea: {
          silent: true,
          data: [
            [{ name: '饱和', xAxis: 0, itemStyle: { color: c.redSoft } }, { xAxis: 0.6 }],
            [{ name: '击穿', xAxis: 14.5, itemStyle: { color: c.redSoft } }, { xAxis: 16 }],
          ],
          label: { color: c.red, fontSize: 10 },
        },
        markPoint: {
          symbol: 'circle',
          symbolSize: 12,
          itemStyle: { color: u < 0.6 || u > 14.5 || curIc * u > 65 ? c.red : c.green, borderColor: c.bg, borderWidth: 2 },
          data: [{ coord: [u, Number(Math.min(9.8, curIc).toFixed(2))], name: '测试点' }],
        },
      });
      const ax = baseAxisStyle(c);
      return {
        backgroundColor: c.bg,
        tooltip: baseTooltip(c),
        grid: { left: 54, right: 24, top: 30, bottom: 42 },
        xAxis: { type: 'value', name: '集射极压降 |uCE| (V)', nameLocation: 'middle', nameGap: 25, min: 0, max: 16, ...ax },
        yAxis: { type: 'value', name: '集电极电流 iC (mA)', min: 0, max: 10, ...ax },
        series,
      };
    },
  },

  /* 10. 共射/共集/共基三组态性能雷达与相位示波器 */
  bjt_three_configs: {
    badge: '三组态对比仪',
    title: '共射极、共集电极与共基极相位及四大动态指标对比',
    sliders: [
      { key: 'cfg', label: '组态切换 (0=共射极, 1=共集电极, 2=共基极)', unit: '', min: 0, max: 2, step: 1, defaultValue: 0 },
    ],
    presets: [
      { label: '共射极 (反相高增益)', values: { cfg: 0 } },
      { label: '共集电极 (同相跟随器)', values: { cfg: 1 } },
      { label: '共基极 (同相宽频带)', values: { cfg: 2 } },
    ],
    statusLine: (p) => {
      const cfg = Math.round(p.cfg ?? 0);
      if (cfg === 1) return '共集电极电路由基极输入、发射极输出，电压增益近似为正 1，输入电阻极高且输出电阻极低，常用作阻抗变换缓冲级。';
      if (cfg === 2) return '共基极电路由发射极输入、集电极输出，输出与输入同相，输入电阻极低且高频截止频率远高于共射极。';
      return '共射极电路由基极输入、集电极输出，同时放大电压和电流，输出电压与输入电压相位相差 180 度。';
    },
    liveLatex: (p) => {
      const cfg = Math.round(p.cfg ?? 0);
      if (cfg === 1) return `\\dot{A}_u = \\frac{(1+\\beta)R_e'}{r_{be}+(1+\\beta)R_e'} \\approx +1,\\quad R_i \\uparrow\\uparrow,\\quad R_o \\downarrow\\downarrow`;
      if (cfg === 2) return `\\dot{A}_u = +\\frac{\\beta R_L'}{r_{be}} > 0,\\quad R_i = R_e \\parallel \\frac{r_{be}}{1+\\beta}\\;(\\text{极小}),\\quad R_o = R_c`;
      return `\\dot{A}_u = -\\frac{\\beta R_L'}{r_{be}} < 0,\\quad R_i = R_b \\parallel r_{be},\\quad R_o = R_c`;
    },
    metrics: (p) => {
      const cfg = Math.round(p.cfg ?? 0);
      if (cfg === 1) {
        return [
          { label: '电路组态', value: '共集电极 (射极跟随器)', tone: 'gold' },
          { label: '电压增益', value: '+0.98 (同相跟随)', tone: 'green' },
          { label: '输入电阻', value: '很高 (数十至数百 kΩ)', tone: 'blue' },
          { label: '输出电阻', value: '极低 (几十欧姆)', tone: 'red' },
        ];
      }
      if (cfg === 2) {
        return [
          { label: '电路组态', value: '共基极放大电路', tone: 'gold' },
          { label: '电压增益', value: '+65 (同相高增益)', tone: 'green' },
          { label: '输入电阻', value: '极低 (几十欧姆)', tone: 'red' },
          { label: '频率特性', value: '上限频率极高', tone: 'blue' },
        ];
      }
      return [
        { label: '电路组态', value: '共射极放大电路', tone: 'gold' },
        { label: '电压增益', value: '−65 (反相 180°)', tone: 'red' },
        { label: '输入电阻', value: '中等 (几 kΩ)', tone: 'blue' },
        { label: '输出电阻', value: '中等 (约 Rc)', tone: 'normal' },
      ];
    },
    buildOption: (p, c) => {
      const cfg = Math.round(p.cfg ?? 0);
      const sign = cfg === 0 ? -1 : 1;
      const amp = cfg === 1 ? 1.45 : 4.2;
      const inPts: Array<[number, number]> = [];
      const outPts: Array<[number, number]> = [];
      for (let k = 0; k <= 200; k += 1) {
        const t = (k / 200) * 2;
        const s = Math.sin(t * Math.PI * 2);
        inPts.push([Number(t.toFixed(3)), Number((s * 1.5).toFixed(3))]);
        outPts.push([Number(t.toFixed(3)), Number((sign * s * amp).toFixed(3))]);
      }
      const ax = baseAxisStyle(c);
      return {
        backgroundColor: c.bg,
        tooltip: baseTooltip(c),
        legend: { top: 6, right: 12, textStyle: { color: c.ink2, fontSize: 11 } },
        grid: { left: 54, right: 24, top: 38, bottom: 42 },
        xAxis: { type: 'value', name: '时间 t / T', nameLocation: 'middle', nameGap: 25, min: 0, max: 2, ...ax },
        yAxis: { type: 'value', name: '归一化幅值', min: -5, max: 5, ...ax },
        series: [
          { name: '输入电压 ui', type: 'line', showSymbol: false, data: inPts, lineStyle: { color: c.blue, width: 1.8, type: 'dashed' } },
          { name: cfg === 0 ? '共射极输出 uo (反相)' : cfg === 1 ? '共集电极输出 uo (同相跟随)' : '共基极输出 uo (同相放大)', type: 'line', showSymbol: false, data: outPts, lineStyle: { color: c.amber, width: 2.8 }, areaStyle: { color: c.amberSoft } },
        ],
      };
    },
  },

  /* 11. 分压射极稳定偏置直流负载线 */
  bjt_dc_qpoint: {
    badge: '静态工作点分析仪',
    title: '分压式射极稳定偏置直流负载线与放大区校验 (VCC = 12 V, Rb2 = 60 kΩ)',
    sliders: [
      { key: 'rb1', label: '下偏置电阻 Rb1', unit: 'kΩ', min: 10, max: 50, step: 2, defaultValue: 20 },
      { key: 're', label: '射极稳定电阻 Re', unit: 'kΩ', min: 0.5, max: 3.0, step: 0.25, defaultValue: 1.0 },
      { key: 'rc', label: '集电极电阻 Rc', unit: 'kΩ', min: 1.0, max: 5.0, step: 0.5, defaultValue: 2.5 },
    ],
    presets: [
      { label: '线性区居中偏置', values: { rb1: 20, re: 1.0, rc: 2.5 } },
      { label: '偏置过高进饱和区', values: { rb1: 42, re: 0.5, rc: 3.5 } },
      { label: '偏置过低近截止区', values: { rb1: 10, re: 2.5, rc: 1.5 } },
    ],
    statusLine: (p) => {
      const rb1 = p.rb1 ?? 20;
      const re = p.re ?? 1;
      const rc = p.rc ?? 2.5;
      const ubq = (rb1 / (rb1 + 60)) * 12;
      const ics = 11.7 / (rc + re);
      const ie = Math.max(0, (ubq - 0.7) / re);
      if (ubq <= 0.7) return '基极静态电位低于导通门槛 0.7 V，三极管进入截止区，静态电流为零。';
      if (ie >= ics) return '估算发射极电流超过临界饱和电流，三极管进入饱和区，管压降被钳位在 0.3 V。';
      return `静态管压降 ${(12 - ie * (rc + re)).toFixed(2)} V 严格满足 0.3 V < UCEQ < 12 V，处于线性放大区。`;
    },
    liveLatex: (p) => {
      const rb1 = p.rb1 ?? 20;
      const re = p.re ?? 1;
      const rc = p.rc ?? 2.5;
      const ubq = (rb1 / (rb1 + 60)) * 12;
      const ics = 11.7 / (rc + re);
      const ie = Math.max(0, (ubq - 0.7) / re);
      const icq = ubq <= 0.7 ? 0 : Math.min(ics, ie);
      const uceq = ubq <= 0.7 ? 12 : ie >= ics ? 0.3 : 12 - icq * (rc + re);
      return `U_{BQ} = ${ubq.toFixed(2)}\\,\\mathrm{V},\\quad I_{CQ} \\approx I_{EQ} = ${icq.toFixed(2)}\\,\\mathrm{mA},\\quad U_{CEQ} = ${uceq.toFixed(2)}\\,\\mathrm{V}`;
    },
    metrics: (p) => {
      const rb1 = p.rb1 ?? 20;
      const re = p.re ?? 1;
      const rc = p.rc ?? 2.5;
      const ubq = (rb1 / (rb1 + 60)) * 12;
      const ics = 11.7 / (rc + re);
      const ie = Math.max(0, (ubq - 0.7) / re);
      const isSat = ie >= ics;
      const isCut = ubq <= 0.7;
      const icq = isCut ? 0 : isSat ? ics : ie;
      const uceq = isCut ? 12 : isSat ? 0.3 : 12 - icq * (rc + re);
      return [
        { label: '基极电位 UBQ', value: `${ubq.toFixed(2)} V`, tone: 'blue' },
        { label: '静态电流 ICQ', value: `${icq.toFixed(2)} mA (ICS=${ics.toFixed(2)})`, tone: 'gold' },
        { label: '集射管压降 UCEQ', value: `${uceq.toFixed(2)} V`, tone: isSat || isCut ? 'red' : 'green' },
        { label: '静态工作区', value: isCut ? '截止区' : isSat ? '饱和区' : '线性放大区', tone: isSat || isCut ? 'red' : 'green' },
      ];
    },
    buildOption: (p, c) => {
      const rb1 = p.rb1 ?? 20;
      const re = p.re ?? 1;
      const rc = p.rc ?? 2.5;
      const ubq = (rb1 / (rb1 + 60)) * 12;
      const ics = 11.7 / (rc + re);
      const ie = Math.max(0, (ubq - 0.7) / re);
      const isSat = ie >= ics;
      const isCut = ubq <= 0.7;
      const icq = isCut ? 0 : isSat ? ics : ie;
      const uceq = isCut ? 12 : isSat ? 0.3 : 12 - icq * (rc + re);
      const yMax = Math.max(6, Math.ceil((12 / (rc + re)) * 1.2));
      const ax = baseAxisStyle(c);
      return {
        backgroundColor: c.bg,
        tooltip: baseTooltip(c),
        grid: { left: 54, right: 24, top: 34, bottom: 42 },
        xAxis: { type: 'value', name: '集射极电压 uCE (V)', nameLocation: 'middle', nameGap: 25, min: 0, max: 13, ...ax },
        yAxis: { type: 'value', name: '集电极电流 iC (mA)', min: 0, max: yMax, ...ax },
        series: [
          {
            name: '直流负载线',
            type: 'line',
            showSymbol: false,
            data: [[0, Number((12 / (rc + re)).toFixed(2))], [12, 0]],
            lineStyle: { color: c.blue, width: 2.6 },
            markArea: {
              silent: true,
              data: [[{ name: '饱和区', xAxis: 0, itemStyle: { color: c.redSoft } }, { xAxis: 0.4 }]],
              label: { color: c.red, fontSize: 10 },
            },
            markPoint: {
              symbol: 'circle',
              symbolSize: 12,
              itemStyle: { color: isSat || isCut ? c.red : c.green, borderColor: c.bg, borderWidth: 2 },
              data: [{ coord: [Number(uceq.toFixed(2)), Number(icq.toFixed(2))], name: '静态工作点 Q' }],
            },
          },
        ],
      };
    },
  },

  /* 12. H 参数端口分压损耗定量柱图 */
  bjt_h_param: {
    badge: '端口损耗分析仪',
    title: '信号源内阻 Rs 与负载电阻 RL 引起的电压增益逐级分压衰减',
    sliders: [
      { key: 'rs', label: '信号源内阻 Rs', unit: 'kΩ', min: 0, max: 5, step: 0.5, defaultValue: 1.0 },
      { key: 'rl', label: '负载电阻 RL', unit: 'kΩ', min: 1, max: 15, step: 1, defaultValue: 3.0 },
      { key: 'ieq', label: '发射极静态电流 IEQ', unit: 'mA', min: 0.5, max: 4.0, step: 0.25, defaultValue: 1.5 },
    ],
    presets: [
      { label: '典型带载工况', values: { rs: 1.0, rl: 3.0, ieq: 1.5 } },
      { label: '重负载大内阻 (衰减明显)', values: { rs: 3.0, rl: 1.0, ieq: 1.5 } },
      { label: '理想电压源轻载', values: { rs: 0.0, rl: 15.0, ieq: 2.0 } },
    ],
    statusLine: (p) => {
      const rs = p.rs ?? 1;
      const rl = p.rl ?? 3;
      const ieq = p.ieq ?? 1.5;
      const rbe = 0.2 + (61 * 0.026) / ieq;
      const ri = (30 * rbe) / (30 + rbe);
      return `发射极电流决定微变输入电阻 rbe = ${rbe.toFixed(2)} kΩ，输入分压保留 ${(ri / (rs + ri) * 100).toFixed(0)}%，输出负载分压保留 ${(rl / (3 + rl) * 100).toFixed(0)}%。`;
    },
    liveLatex: (p) => {
      const rs = p.rs ?? 1;
      const rl = p.rl ?? 3;
      const ieq = p.ieq ?? 1.5;
      const rbe = 0.2 + (61 * 0.026) / ieq;
      const ri = (30 * rbe) / (30 + rbe);
      const au0 = -(60 * 3) / rbe;
      const aus = (ri / (rs + ri)) * au0 * (rl / (3 + rl));
      return `r_{be} = 0.2 + \\frac{61 \\times 0.026}{${ieq.toFixed(2)}} = ${rbe.toFixed(2)}\\,\\mathrm{k\\Omega},\\quad \\dot{A}_{us} = \\frac{R_i}{R_s+R_i}\\cdot \\dot{A}_{u0}\\cdot \\frac{R_L}{R_o+R_L} = ${aus.toFixed(1)}`;
    },
    metrics: (p) => {
      const rs = p.rs ?? 1;
      const rl = p.rl ?? 3;
      const ieq = p.ieq ?? 1.5;
      const rbe = 0.2 + (61 * 0.026) / ieq;
      const ri = (30 * rbe) / (30 + rbe);
      const au0 = -(60 * 3) / rbe;
      const au = au0 * (rl / (3 + rl));
      const aus = (ri / (rs + ri)) * au;
      return [
        { label: '微变电阻 rbe', value: `${rbe.toFixed(2)} kΩ`, tone: 'blue' },
        { label: '空载增益 |Au0|', value: `${Math.abs(au0).toFixed(1)}`, tone: 'normal' },
        { label: '带载增益 |Au|', value: `${Math.abs(au).toFixed(1)}`, tone: 'gold' },
        { label: '源增益 |Aus|', value: `${Math.abs(aus).toFixed(1)}`, tone: 'green' },
      ];
    },
    buildOption: (p, c) => {
      const rs = p.rs ?? 1;
      const rl = p.rl ?? 3;
      const ieq = p.ieq ?? 1.5;
      const rbe = 0.2 + (61 * 0.026) / ieq;
      const ri = (30 * rbe) / (30 + rbe);
      const au0 = (60 * 3) / rbe;
      const au = au0 * (rl / (3 + rl));
      const aus = (ri / (rs + ri)) * au;
      const ax = baseAxisStyle(c);
      return {
        backgroundColor: c.bg,
        tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
        grid: { left: 132, right: 48, top: 26, bottom: 38 },
        xAxis: { type: 'value', name: '电压放大倍数幅值', nameLocation: 'middle', nameGap: 24, ...ax },
        yAxis: {
          type: 'category',
          data: ['计入源内阻 |Aus|', '接上负载 |Au|', '空载基准 |Au0|'],
          axisLine: ax.axisLine,
          axisLabel: { color: c.ink, fontSize: 12, fontWeight: 600 },
        },
        series: [
          {
            type: 'bar',
            barWidth: 28,
            label: { show: true, position: 'right', color: c.ink, fontWeight: 700, formatter: '{c}' },
            data: [
              { value: Number(aus.toFixed(1)), itemStyle: { color: c.green } },
              { value: Number(au.toFixed(1)), itemStyle: { color: c.amber } },
              { value: Number(au0.toFixed(1)), itemStyle: { color: c.blue } },
            ],
          },
        ],
      };
    },
  },

  /* 13. 直交流负载线与饱和/截止失真联动双屏仪 */
  bjt_distortion: {
    badge: '负载线+失真双屏仪',
    title: '静态工作点偏移与饱和削底 / 截止削顶失真实时联动',
    sliders: [
      { key: 'ibq', label: '基极静态电流 IBQ', unit: 'μA', min: 10, max: 90, step: 2, defaultValue: 48 },
      { key: 'swing', label: '预期交流输出峰值', unit: 'V', min: 1.0, max: 5.5, step: 0.25, defaultValue: 3.0 },
    ],
    presets: [
      { label: '最佳居中 Q 点 (无失真)', values: { ibq: 48, swing: 2.5 } },
      { label: 'Q 点过高致饱和削底', values: { ibq: 84, swing: 3.0 } },
      { label: 'Q 点过低致截止削顶', values: { ibq: 16, swing: 3.0 } },
      { label: '输入过大双向削波', values: { ibq: 48, swing: 5.0 } },
    ],
    prediction: {
      prompt: '在 NPN 共射极放大电路中，若静态工作点设置过高，输出电压波形会先出现哪种失真？',
      choices: ['正半周削顶，属于截止失真', '负半周削底，属于饱和失真', '上下同时对称削波'],
      correctIndex: 1,
      feedback: '工作点过高导致集电极电流过大，输入正半周时三极管率先进入饱和区，集射压降被限制在饱和压降下限，表现为输出负半周底部削平。',
    },
    statusLine: (p) => {
      const ibq = p.ibq ?? 48;
      const swing = p.swing ?? 3.0;
      const icq = Math.min(5.85, (60 * ibq) / 1000);
      const uceq = Math.max(0.3, 12 - icq * 2.0);
      const satM = uceq - 0.3;
      const cutM = icq * 1.0;
      if (swing > satM && swing > cutM) return '输出预期摆幅同时超过饱和与截止两侧裕量，波形发生双向削波失真。';
      if (swing > satM) return '静态工作点偏高，负半周率先触及饱和边界发生削底饱和失真，应增大基极电阻拉低工作点。';
      if (swing > cutM) return '静态工作点偏低，正半周率先触及截止轴发生削顶截止失真，应减小基极电阻抬高工作点。';
      return `波形位于线性不失真窗口内，当前最大不失真输出峰值为 ${Math.min(satM, cutM).toFixed(2)} V。`;
    },
    liveLatex: (p) => {
      const ibq = p.ibq ?? 48;
      const icq = Math.min(5.85, (60 * ibq) / 1000);
      const uceq = Math.max(0.3, 12 - icq * 2.0);
      const satM = uceq - 0.3;
      const cutM = icq * 1.0;
      return `U_{om} = \\min\\!(U_{CEQ}-U_{CES},\\; I_{CQ}R_L') = \\min(${satM.toFixed(2)},\\; ${cutM.toFixed(2)}) = ${Math.min(satM, cutM).toFixed(2)}\\,\\mathrm{V}`;
    },
    metrics: (p) => {
      const ibq = p.ibq ?? 48;
      const swing = p.swing ?? 3.0;
      const icq = Math.min(5.85, (60 * ibq) / 1000);
      const uceq = Math.max(0.3, 12 - icq * 2.0);
      const satM = uceq - 0.3;
      const cutM = icq * 1.0;
      const sat = swing > satM;
      const cut = swing > cutM;
      return [
        { label: '工作点 Q', value: `(${uceq.toFixed(1)}V, ${icq.toFixed(2)}mA)`, tone: 'gold' },
        { label: '饱和裕量', value: `${satM.toFixed(2)} V`, tone: sat ? 'red' : 'green' },
        { label: '截止裕量', value: `${cutM.toFixed(2)} V`, tone: cut ? 'red' : 'green' },
        { label: '失真判定', value: sat && cut ? '双向削波' : sat ? '饱和失真(削底)' : cut ? '截止失真(削顶)' : '无失真', tone: sat || cut ? 'red' : 'green' },
      ];
    },
    buildOption: (p, c) => {
      const ibq = p.ibq ?? 48;
      const swing = p.swing ?? 3.0;
      const icq = Math.min(5.85, (60 * ibq) / 1000);
      const uceq = Math.max(0.3, 12 - icq * 2.0);
      const satM = uceq - 0.3;
      const cutM = icq * 1.0;
      const uAcZero = uceq + icq * 1.0;
      const iAcZero = icq + uceq / 1.0;

      const idealW: Array<[number, number]> = [];
      const realW: Array<[number, number]> = [];
      for (let k = 0; k <= 200; k += 1) {
        const t = (k / 200) * 2;
        const uId = -swing * Math.sin(t * Math.PI * 2);
        const uRl = Math.max(-satM, Math.min(cutM, uId));
        idealW.push([Number(t.toFixed(3)), Number(uId.toFixed(3))]);
        realW.push([Number(t.toFixed(3)), Number(uRl.toFixed(3))]);
      }
      const ax = baseAxisStyle(c);
      const dist = swing > satM || swing > cutM;
      return {
        backgroundColor: c.bg,
        tooltip: baseTooltip(c),
        legend: { top: 2, left: 'center', itemGap: 14, textStyle: { color: c.ink2, fontSize: 10.5 } },
        grid: [
          { left: 50, right: '54%', top: 52, bottom: 40 },
          { left: '54%', right: 20, top: 52, bottom: 40 },
        ],
        xAxis: [
          { gridIndex: 0, type: 'value', name: 'uCE (V)', nameLocation: 'middle', nameGap: 24, min: 0, max: 13, ...ax },
          { gridIndex: 1, type: 'value', name: '时间 t / T', nameLocation: 'middle', nameGap: 24, min: 0, max: 2, ...ax },
        ],
        yAxis: [
          { gridIndex: 0, type: 'value', name: 'iC (mA)', min: 0, max: 8, ...ax },
          { gridIndex: 1, type: 'value', name: '输出 uo (V)', min: -6, max: 6, ...ax },
        ],
        series: [
          { name: '直流负载线', type: 'line', xAxisIndex: 0, yAxisIndex: 0, showSymbol: false, data: [[0, 6], [12, 0]], lineStyle: { color: c.blue, width: 1.6, type: 'dashed' } },
          {
            name: '交流负载线',
            type: 'line',
            xAxisIndex: 0,
            yAxisIndex: 0,
            showSymbol: false,
            data: [[0, Number(Math.min(10, iAcZero).toFixed(2))], [Number(Math.min(13, uAcZero).toFixed(2)), 0]],
            lineStyle: { color: c.amber, width: 2.5 },
            markPoint: {
              symbol: 'circle',
              symbolSize: 11,
              itemStyle: { color: c.amber, borderColor: c.bg, borderWidth: 2 },
              data: [{ coord: [Number(uceq.toFixed(2)), Number(icq.toFixed(2))], name: 'Q' }],
            },
          },
          { name: '理想正弦', type: 'line', xAxisIndex: 1, yAxisIndex: 1, showSymbol: false, data: idealW, lineStyle: { color: c.muted, width: 1.4, type: 'dashed' } },
          {
            name: '实际输出波形 uo',
            type: 'line',
            xAxisIndex: 1,
            yAxisIndex: 1,
            showSymbol: false,
            data: realW,
            lineStyle: { color: dist ? c.red : c.green, width: 2.8 },
            areaStyle: { color: dist ? c.redSoft : c.greenSoft },
          },
        ],
      };
    },
  },

  /* 14. 场效应管平方律去伪根仪 */
  fet_three_types: {
    badge: '平方律去伪根仪',
    title: '结型与增强型场效应管转移特性平方律、偏置直线交点与去伪根',
    sliders: [
      { key: 'dev', label: '器件切换 (0=结型场效应管, 1=增强型场效应管)', unit: '', min: 0, max: 1, step: 1, defaultValue: 0 },
      { key: 'rs', label: '源极自偏电阻 Rs', unit: 'kΩ', min: 0.6, max: 3.6, step: 0.2, defaultValue: 1.6 },
    ],
    presets: [
      { label: 'N沟道结型场效应管去伪根', values: { dev: 0, rs: 1.6 } },
      { label: 'N沟道增强型绝缘栅场效应管', values: { dev: 1, rs: 1.2 } },
    ],
    statusLine: (p) => {
      const kind = Math.round(p.dev ?? 0) === 1 ? 'emos' : 'jfet';
      const sol = solveFetQPoint(kind, p.rs ?? 1.6);
      return `二次方程产生两交点：保留物理分支合法根 UGSQ = ${sol.uValid.toFixed(2)} V，舍去虚线非物理分支伪根 ${sol.uFake.toFixed(2)} V，且验证处于${sol.inConstCurrent ? '恒流放大区' : '可变电阻区'}。`;
    },
    liveLatex: (p) => {
      const kind = Math.round(p.dev ?? 0) === 1 ? 'emos' : 'jfet';
      const sol = solveFetQPoint(kind, p.rs ?? 1.6);
      return `U_{GSQ} = ${sol.uValid.toFixed(2)}\\,\\mathrm{V},\\quad I_{DQ} = ${sol.iDq.toFixed(2)}\\,\\mathrm{mA},\\quad U_{DSQ} = ${sol.uDsq.toFixed(2)}\\,\\mathrm{V},\\quad g_m = ${sol.gmMs.toFixed(2)}\\,\\mathrm{mS}`;
    },
    metrics: (p) => {
      const kind = Math.round(p.dev ?? 0) === 1 ? 'emos' : 'jfet';
      const sol = solveFetQPoint(kind, p.rs ?? 1.6);
      return [
        { label: '合法根 UGSQ', value: `${sol.uValid.toFixed(2)} V`, tone: 'green' },
        { label: '舍去伪根', value: `${sol.uFake.toFixed(2)} V (非物理段)`, tone: 'red' },
        { label: '静态电流与压降', value: `${sol.iDq.toFixed(2)} mA · ${sol.uDsq.toFixed(1)} V`, tone: 'blue' },
        { label: '工作区与跨导', value: `${sol.inConstCurrent ? '恒流区' : '可变电阻区'} · gm=${sol.gmMs.toFixed(2)}mS`, tone: sol.inConstCurrent ? 'green' : 'red' },
      ];
    },
    buildOption: (p, c) => {
      const kind = Math.round(p.dev ?? 0) === 1 ? 'emos' : 'jfet';
      const rs = p.rs ?? 1.6;
      const sol = solveFetQPoint(kind, rs);
      const validPts: Array<[number, number]> = [];
      const fakePts: Array<[number, number]> = [];
      if (kind === 'emos') {
        for (let k = 0; k <= 160; k += 1) {
          const u = (k / 160) * 6.5;
          const id = Math.pow(u / 2 - 1, 2);
          if (u >= 2) validPts.push([Number(u.toFixed(2)), Number(id.toFixed(3))]);
          else fakePts.push([Number(u.toFixed(2)), Number(id.toFixed(3))]);
        }
      } else {
        for (let k = 0; k <= 160; k += 1) {
          const u = -5.5 + (k / 160) * 5.5;
          const id = 4.5 * Math.pow(1 - u / -3, 2);
          if (u >= -3) validPts.push([Number(u.toFixed(2)), Number(id.toFixed(3))]);
          else fakePts.push([Number(u.toFixed(2)), Number(id.toFixed(3))]);
        }
      }
      const xMin = kind === 'emos' ? 0 : -5.5;
      const xMax = kind === 'emos' ? 6.8 : 2.5;
      const ax = baseAxisStyle(c);
      return {
        backgroundColor: c.bg,
        tooltip: baseTooltip(c),
        legend: { top: 6, right: 12, textStyle: { color: c.ink2, fontSize: 11 } },
        grid: { left: 54, right: 24, top: 38, bottom: 42 },
        xAxis: { type: 'value', name: '栅源电压 uGS (V)', nameLocation: 'middle', nameGap: 25, min: xMin, max: xMax, ...ax },
        yAxis: { type: 'value', name: '漏极电流 iD (mA)', min: 0, max: 6, ...ax },
        series: [
          { name: '非物理伪根分支', type: 'line', showSymbol: false, data: fakePts, lineStyle: { color: c.muted, width: 1.5, type: 'dashed' } },
          { name: '物理有效转移曲线', type: 'line', showSymbol: false, data: validPts, lineStyle: { color: c.amber, width: 2.8 } },
          {
            name: '偏置直线 (UGQ−uGS)/Rs',
            type: 'line',
            showSymbol: false,
            data: [[xMin, Number(((sol.uGq - xMin) / rs).toFixed(3))], [sol.uGq, 0]],
            lineStyle: { color: c.blue, width: 2.2 },
            markPoint: {
              symbol: 'circle',
              symbolSize: 12,
              data: [
                { coord: [Number(sol.uValid.toFixed(2)), Number(sol.iDq.toFixed(2))], name: '合法根 Q', itemStyle: { color: c.green, borderColor: c.bg, borderWidth: 2 } },
                ...(sol.uFake >= xMin ? [{ coord: [Number(sol.uFake.toFixed(2)), Number(((sol.uGq - sol.uFake) / rs).toFixed(2))], name: '伪根舍去', itemStyle: { color: c.red, borderColor: c.bg, borderWidth: 2 } }] : []),
              ],
            },
          },
        ],
      };
    },
  },
};
