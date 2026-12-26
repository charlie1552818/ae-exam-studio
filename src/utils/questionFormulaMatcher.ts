import { CRAM_FORMULAS, type CramFormulaItem } from '../data/cramSheetData';
import type { MockQuestion } from '../types';
import { analyzeQuestionVisuals } from './questionVisualAnalyzer';

const SUPPLEMENTAL_FORMULAS: Record<string, CramFormulaItem> = {
  'f-ch2-region': {
    id: 'f-ch2-region',
    chapterId: 'ch2',
    tier: 'S',
    title: 'BJT 截止、放大与饱和三区临界判别式',
    formula: '$I_{\\mathrm{B}} = \\dfrac{V_{\\mathrm{BB}} - U_{\\mathrm{BEQ}}}{R_{\\mathrm{b}}}$，$I_{\\mathrm{BS}} = \\dfrac{V_{\\mathrm{CC}} - U_{\\mathrm{CES}}}{\\beta R_{\\mathrm{c}}}$，$u_{\\mathrm{O}} = V_{\\mathrm{CC}} - I_{\\mathrm{C}} R_{\\mathrm{c}}$',
    condition: '$V_{\\mathrm{BB}} \\le U_{\\mathrm{on}}$ 为截止区；$0 < I_{\\mathrm{B}} < I_{\\mathrm{BS}}$ 为放大区；$I_{\\mathrm{B}} \\ge I_{\\mathrm{BS}}$ 为饱和区且 $u_{\\mathrm{O}} = U_{\\mathrm{CES}}$',
    shortcut: '算出临界基极电流 $I_{\\mathrm{BS}}$ 后直接与各档 $I_{\\mathrm{B}}$ 比大小即可判区',
  },
};

const FORMULA_BY_ID = new Map<string, CramFormulaItem>([
  ...CRAM_FORMULAS.map((f) => [f.id, f] as const),
  ...Object.entries(SUPPLEMENTAL_FORMULAS),
]);

/**
 * Exact hand-verified formula IDs for all 23 teacher-emphasized exercises + key companions.
 */
const EXACT_FORMULA_MAP: Record<string, string[]> = {
  // Ch2
  'AE-TB-C02-Q16': ['f-ch2-region', 'f-ch2-bjt-cur'],
  'AE-TB-C02-Q17': ['f-ch2-bjt-cur', 'f-ch2-rbe', 'f-ch2-ce'],
  'AE-TB-C02-Q18': ['f-ch2-bjt-cur', 'f-ch2-rbe', 'f-ch2-ce'],
  'AE-TB-C02-Q19': ['f-ch2-bjt-cur', 'f-ch2-ce'],
  'AE-TB-C02-Q20': ['f-ch2-multi', 'f-ch2-ce', 'f-ch2-cc'],
  // Ch3
  'AE-TB-C03-Q25': ['f-ch3-jfet', 'f-ch3-cs'],
  'AE-TB-C03-Q28': ['f-ch3-jfet', 'f-ch3-cs'],
  'AE-TB-C03-Q30': ['f-ch3-emos', 'f-ch3-cd'],
  // Ch4
  'AE-TB-C04-Q12': ['f-ch4-q', 'f-ch4-dd', 'f-ch4-decomp'],
  'AE-TB-C04-Q14': ['f-ch4-ds', 'f-ch4-q'],
  'AE-TB-C04-Q16': ['f-ch4-dd', 'f-ch3-cs'],
  // Ch5
  'AE-TB-C05-Q11': ['f-ch5-general', 'f-ch5-vs', 'f-ch5-vp'],
  'AE-TB-C05-Q12': ['f-ch5-general', 'f-ch5-perf'],
  'AE-TB-C05-Q14': ['f-ch5-vs', 'f-ch5-vp', 'f-ch5-cs', 'f-ch5-cp'],
  'AE-TB-C05-Q15': ['f-ch5-vs', 'f-ch5-general', 'f-ch4-decomp'],
  'AE-TB-C05-Q16': ['f-ch5-perf', 'f-ch5-vs', 'f-ch5-cp'],
  'AE-TB-C05-Q17': ['f-ch5-vs', 'f-ch5-perf'],
  // Ch6
  'AE-TB-C06-Q14': ['f-ch6-prop', 'f-ch6-diff'],
  'AE-TB-C06-Q20': ['f-ch6-prop', 'f-ch6-int', 'f-ch6-hyst'],
  'AE-TB-C06-Q23': ['f-ch6-hyst'],
  // Ch7
  'AE-TB-C07-Q10': ['f-ch7-rc', 'f-ch7-bark'],
  'AE-TB-C07-Q12': ['f-ch7-rc', 'f-ch7-bark'],
  'AE-TB-C07-Q16': ['f-ch6-int', 'f-ch6-hyst'],
  'AE-TB-C07-Q19': ['f-ch7-rect', 'f-ch6-int', 'f-ch6-hyst'],
};

const FAMILY_FORMULA_MAP: Record<string, string[]> = {
  diode_zener: ['f-ch1-zener-r', 'f-ch1-rd'],
  diode_limiter: ['f-ch1-rd', 'f-ch1-shockley'],
  diode_rectifier: ['f-ch9-rect', 'f-ch1-rd'],
  diode_pn: ['f-ch1-rd', 'f-ch1-shockley'],
  bjt_ce: ['f-ch2-rbe', 'f-ch2-ce', 'f-ch2-ce-re'],
  bjt_cc: ['f-ch2-cc', 'f-ch2-rbe'],
  bjt_cb: ['f-ch2-cb', 'f-ch2-rbe'],
  bjt_distortion: ['f-ch2-bjt-cur', 'f-ch2-ce'],
  fet_jfet: ['f-ch3-jfet', 'f-ch3-cs'],
  fet_emos: ['f-ch3-emos', 'f-ch3-cs'],
  fet_dmos: ['f-ch3-jfet', 'f-ch3-cs'],
  fet_cd: ['f-ch3-cd', 'f-ch3-emos'],
  diff_amp: ['f-ch4-ds', 'f-ch4-dd', 'f-ch4-decomp'],
  opamp_ideal: ['f-ch6-prop', 'f-ch4-decomp'],
  fb_vs: ['f-ch5-vs', 'f-ch5-perf'],
  fb_vp: ['f-ch5-vp', 'f-ch5-perf'],
  fb_cs: ['f-ch5-cs', 'f-ch5-perf'],
  fb_cp: ['f-ch5-cp', 'f-ch5-perf'],
  fb_pos: ['f-ch5-general', 'f-ch5-perf'],
  fb_dc: ['f-ch5-general', 'f-ch5-perf'],
  opamp_linear: ['f-ch6-prop', 'f-ch6-diff'],
  opamp_int_diff: ['f-ch6-int', 'f-ch6-prop'],
  opamp_comp_single: ['f-ch6-hyst'],
  opamp_comp_hyst: ['f-ch6-hyst'],
  osc_wien: ['f-ch7-rc', 'f-ch7-bark'],
  osc_lc: ['f-ch7-lc', 'f-ch7-bark'],
  osc_nonsine: ['f-ch7-rect', 'f-ch6-int'],
  power_ocl: ['f-ch8-ocl', 'f-ch8-select'],
  psu_cascade: ['f-ch9-rect', 'f-ch9-reg'],
};

/**
 * Returns the 2-3 most relevant KaTeX formulas + application scenarios for a specific question.
 */
export function getFormulasForQuestion(q: MockQuestion): CramFormulaItem[] {
  const exact = EXACT_FORMULA_MAP[q.id];
  if (exact) {
    const found = exact.map((id) => FORMULA_BY_ID.get(id)).filter((x): x is CramFormulaItem => Boolean(x));
    if (found.length > 0) return found.slice(0, 3);
  }

  const spec = analyzeQuestionVisuals(q);
  const byFamily = FAMILY_FORMULA_MAP[spec.family];
  if (byFamily) {
    const found = byFamily.map((id) => FORMULA_BY_ID.get(id)).filter((x): x is CramFormulaItem => Boolean(x));
    if (found.length > 0) return found.slice(0, 3);
  }

  const chapterMatches = CRAM_FORMULAS.filter((f) => f.chapterId === q.chapterId);
  return chapterMatches.slice(0, 3);
}
