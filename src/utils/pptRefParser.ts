export interface ParsedPptChip {
  docFile: string;
  slideNum: number;
  label: string;
}

const DECK_LABELS: Record<string, string> = {
  'L01_20260902_Intro.pptx': 'L01 绪论',
  'L02_20260909_Semiconductor.pptx': 'L02 半导体与PN结',
  'L03_20260916_Sec1.2_Diode.pptx': 'L03 二极管',
  'L04_20260923_BJT.pptx': 'L04 三极管',
  'L05_20260930_Sec2.2_Amp_Metrics_1.pptx': 'L05 放大指标(上)',
  'L06_20261010_Sec2.2_Amp_Metrics_2.pptx': 'L06 放大指标(下)',
  'L07_20261014_Sec2.3.3_Small_Signal.pptx': 'L07 微变等效',
  'L08_20261021_Sec2.3.4_Q_Point_Stability.pptx': 'L08 Q点稳定',
  'L09_20261028_Sec2.4_CC_CB_Amp.pptx': 'L09 共集与共基',
  'L10_20261104_Ch3_FET_1.pptx': 'L10 场效应管(上)',
  'L11_20261111_Ch3_FET_2.pptx': 'L11 场效应管(下)',
  'L12_20261118_Diff_Amp.pptx': 'L12 差分放大',
  'L13_20261125_Ch5_Neg_Feedback.pptx': 'L13 负反馈',
  'L14_20261202_Sec5.3_Deep_Neg_Feedback.pptx': 'L14 深度负反馈',
  'Lab01_CE_Single_Stage_Amp.pptx': '实验1 共射单管',
  'Lab02_Two_Stage_RC_Amp.pptx': '实验2 两级耦合',
  'Lab03_Diff_DC_Amp.pptx': '实验3 差分放大',
  'Lab04_Neg_Feedback_Amp.pptx': '实验4 负反馈',
  '07_L9_FET_and_Basic_Amplifier_Circuits.pptx': '补充 L9 场效应管',
  '06_Diff_Amp_Four_Configurations.pptx': '补充 差分四种接法',
  '05_L11_Sec3.2_Integrated_OpAmp_Overview.pptx': '补充 L11 集成运放',
  '04_Ch5_Feedback_in_Amplifier_Circuits.pptx': '补充 第5章反馈',
  '02_L14_Sec5.2_Neg_Feedback_Amp_Block_Diagram_and_Gain_Est.pptx': '补充 §5.2 增益估算',
  '03_Sec5.3_AC_Neg_Feedback_Effects_on_Amp_Performance.pptx': '补充 §5.3 性能影响',
  '01_Sec7.3_Nonsinusoidal_Wave_Generators.pptx': '补充 §7.3 非正弦波',
};

const CHAPTER_TO_DECK: Record<string, string> = {
  ch1: 'L03_20260916_Sec1.2_Diode.pptx',
  ch2: 'L07_20261014_Sec2.3.3_Small_Signal.pptx',
  ch3: 'L10_20261104_Ch3_FET_1.pptx',
  ch4: 'L12_20261118_Diff_Amp.pptx',
  ch5: 'L13_20261125_Ch5_Neg_Feedback.pptx',
  ch6: '05_L11_Sec3.2_Integrated_OpAmp_Overview.pptx',
  ch7: '01_Sec7.3_Nonsinusoidal_Wave_Generators.pptx',
  ch8: '05_L11_Sec3.2_Integrated_OpAmp_Overview.pptx',
  ch9: 'L03_20260916_Sec1.2_Diode.pptx',
};

export function parsePptRefChips(refText: string, chapterId: string): ParsedPptChip[] {
  const chips: ParsedPptChip[] = [];
  const seen = new Set<string>();

  const re =
    /([A-Za-z0-9_.\-]+\.pptx?)(?:\s*S(\d+)(?:[–-](?:S)?(\d+))?)?/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(refText)) !== null) {
    const docFile = m[1];
    if (!DECK_LABELS[docFile]) continue;
    const shortName = DECK_LABELS[docFile];
    const slideNum = m[2] ? parseInt(m[2], 10) : 1;
    const rangeEnd = m[3] ? `~${parseInt(m[3], 10)}` : '';
    const key = `${docFile}:${slideNum}`;
    if (seen.has(key)) continue;
    seen.add(key);
    chips.push({
      docFile,
      slideNum,
      label: m[2] ? `${shortName} 第${slideNum}${rangeEnd}页` : `${shortName} 首页`,
    });
  }

  if (chips.length === 0) {
    const fallbackDeck = CHAPTER_TO_DECK[chapterId] ?? 'L01_20260902_Intro.pptx';
    const shortName = DECK_LABELS[fallbackDeck] ?? fallbackDeck;
    chips.push({
      docFile: fallbackDeck,
      slideNum: 1,
      label: `${shortName} 第1页`,
    });
  }

  return chips.slice(0, 3);
}
