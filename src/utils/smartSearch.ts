const SYNONYM_MAP: Record<string, string[]> = {
  bjt: ['三极管', '晶体管', '双极型'],
  fet: ['场效应管', 'mosfet', 'jfet'],
  mos: ['mosfet', '绝缘栅', '场效应管'],
  mosfet: ['绝缘栅型场效应管', '场效应管', '增强型', '耗尽型'],
  jfet: ['结型场效应管', '场效应管', '夹断电压'],
  cmrr: ['共模抑制比', 'kcmr', '差分放大'],
  kcmr: ['共模抑制比', '差分放大', 'cmrr'],
  q点: ['静态工作点', 'ibq', 'icq', 'uceq'],
  微变: ['微变等效电路', 'h参数', 'rbe', '小信号'],
  共射: ['共发射极', '共射放大电路'],
  共集: ['射极输出器', '共集放大电路', '电压跟随'],
  共基: ['共基放大电路', '宽频带'],
  共源: ['共源放大电路', '场效应管'],
  共漏: ['源极跟随器', '共漏放大电路'],
  差分: ['差分放大电路', '差动放大', '零点漂移'],
  差动: ['差分放大电路', '共模抑制比'],
  运放: ['集成运算放大器', '虚短', '虚断'],
  负反馈: ['深度负反馈', '瞬时极性法', '电压串联'],
  滞回: ['滞回比较器', '门限电压', '回差'],
  文氏: ['rc桥式', '正弦波振荡', '串并联'],
  三点式: ['电容三点式', '电感三点式', '射同基反'],
  ocl: ['互补对称', '功率放大', '交越失真'],
  otl: ['单电源', '功率放大', '互补对称'],
  稳压管: ['稳压二极管', '反向击穿', '齐纳'],
  整流: ['桥式整流', '半波整流', '电容滤波'],
  三端: ['三端稳压器', '78', '79', 'cw78', 'cw79'],
  失真: ['饱和失真', '截止失真', '交越失真', '非线性失真'],
};

const SHORT_SHORTHAND_KEYS = new Set(['微变', '共射', '共集', '共基', '共源', '共漏', '差分', '运放', '滞回', '整流']);

const FALSE_COMPOUND_GUARD: Record<string, RegExp> = {};

const PINYIN_INITIALS: Record<string, string[]> = {
  ejg: ['二极管'],
  sjg: ['三极管'],
  cxyg: ['场效应管'],
  jtg: ['晶体管'],
  jtgqd: ['静态工作点'],
  wbdx: ['微变等效'],
  ffk: ['负反馈'],
  sdffk: ['深度负反馈'],
  cf: ['差分放大'],
  cffd: ['差分放大电路'],
  gmyzb: ['共模抑制比'],
  yf: ['集成运放'],
  zhbjq: ['滞回比较器'],
  zxbzd: ['正弦波振荡'],
  glfd: ['功率放大电路'],
  jysz: ['交越失真'],
  bhsz: ['饱和失真'],
  jzsz: ['截止失真'],
  qszl: ['桥式整流'],
  clwy: ['串联稳压'],
  drlb: ['电容滤波'],
};

const FUZZY_ASCII_TERMS = [
  'mosfet',
  'jfet',
  'cmrr',
  'kcmr',
  'colpitts',
  'hartley',
  'bode',
  'vcvs',
  'opamp',
  'lm317',
  'cw7805',
  'cw7915',
  'multisim',
];

function editDistanceAtMostOne(a: string, b: string): boolean {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  let j = 0;
  let diffs = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) {
      i += 1;
      j += 1;
    } else {
      diffs += 1;
      if (diffs > 1) return false;
      if (a.length > b.length) i += 1;
      else if (b.length > a.length) j += 1;
      else {
        i += 1;
        j += 1;
      }
    }
  }
  return diffs + (a.length - i) + (b.length - j) <= 1;
}

export interface ExpandedQuery {
  raw: string;
  terms: string[];
  expandedAliases: string[];
  /** True when raw is a short shorthand (e.g. 快排) whose expanded terms should outrank raw */
  isShortAlias: boolean;
  /** True when user opted into 「仅搜原词」 */
  exactOnly: boolean;
  /** Potential aliases that would apply if exactOnly were off */
  availableAliases: string[];
}

export function expandSearchQuery(
  rawQuery: string,
  options?: { exactOnly?: boolean },
): ExpandedQuery {
  const raw = rawQuery.trim().toLowerCase();
  const exactOnly = Boolean(options?.exactOnly);
  if (!raw) {
    return {
      raw: '',
      terms: [],
      expandedAliases: [],
      isShortAlias: false,
      exactOnly,
      availableAliases: [],
    };
  }

  const available = new Set<string>();
  const addAvailable = (val: string) => {
    const low = val.toLowerCase();
    if (low !== raw) available.add(val);
  };

  if (SYNONYM_MAP[raw]) SYNONYM_MAP[raw].forEach(addAvailable);
  if (PINYIN_INITIALS[raw]) PINYIN_INITIALS[raw].forEach(addAvailable);
  if (/^[a-z]{4,}$/.test(raw)) {
    for (const candidate of FUZZY_ASCII_TERMS) {
      if (candidate !== raw && editDistanceAtMostOne(raw, candidate)) {
        addAvailable(candidate);
        if (SYNONYM_MAP[candidate]) SYNONYM_MAP[candidate].forEach(addAvailable);
      }
    }
  }

  const availableAliases = Array.from(available);
  const isShortAlias = !exactOnly && SHORT_SHORTHAND_KEYS.has(raw) && availableAliases.length > 0;

  if (exactOnly) {
    return {
      raw,
      terms: [raw],
      expandedAliases: [],
      isShortAlias: false,
      exactOnly: true,
      availableAliases,
    };
  }

  const terms: string[] = [];
  if (isShortAlias) {
    // For short aliases (e.g. 快排), prioritize full expanded terms first
    availableAliases.forEach((a) => terms.push(a.toLowerCase()));
    terms.push(raw);
  } else {
    terms.push(raw);
    availableAliases.forEach((a) => terms.push(a.toLowerCase()));
  }

  return {
    raw,
    terms: Array.from(new Set(terms)),
    expandedAliases: availableAliases,
    isShortAlias,
    exactOnly: false,
    availableAliases,
  };
}

function matchesStandaloneShort(lowHaystack: string, shortTerm: string): boolean {
  if (!lowHaystack.includes(shortTerm)) return false;
  const guard = FALSE_COMPOUND_GUARD[shortTerm];
  if (!guard) return true;
  // Remove false compound occurrences (like 加快排序) and check if any real occurrence remains
  const cleaned = lowHaystack.replace(new RegExp(guard.source, 'g'), ' ');
  return cleaned.includes(shortTerm);
}

/**
 * Returns relevance tier:
 * 3 = highest priority match (expanded canonical terms for short aliases, or exact raw for standard queries)
 * 2 = standalone short alias match
 * 1 = secondary synonym match
 * 0 = no match
 */
export function scoreSmartText(haystack: string, expanded: ExpandedQuery): number {
  if (expanded.terms.length === 0) return 3;
  const low = haystack.toLowerCase();

  if (expanded.exactOnly) {
    return low.includes(expanded.raw) ? 3 : 0;
  }

  if (expanded.isShortAlias) {
    // Check primary expanded term(s) first (e.g. 快速排序, quicksort)
    const primary = expanded.expandedAliases[0]?.toLowerCase();
    if (primary && low.includes(primary)) return 3;
    for (let i = 1; i < expanded.expandedAliases.length; i += 1) {
      if (low.includes(expanded.expandedAliases[i].toLowerCase())) return 2;
    }
    // Only match the raw 2-char shorthand as a standalone term (never 加快排序)
    if (matchesStandaloneShort(low, expanded.raw)) return 2;
    return 0;
  }

  // Standard query (e.g. KMP, BST, 哈夫曼): exact raw hit ranks #1
  if (expanded.raw && low.includes(expanded.raw)) return 3;
  for (const a of expanded.expandedAliases) {
    if (low.includes(a.toLowerCase())) return 1;
  }
  return 0;
}

export function matchesSmartText(haystack: string, expanded: ExpandedQuery): boolean {
  return scoreSmartText(haystack, expanded) > 0;
}

export function pickHighlightTerm(haystack: string, expanded: ExpandedQuery): string | undefined {
  if (expanded.terms.length === 0) return undefined;
  const low = haystack.toLowerCase();
  if (expanded.exactOnly) return low.includes(expanded.raw) ? expanded.raw : undefined;

  if (expanded.isShortAlias) {
    for (const a of expanded.expandedAliases) {
      const al = a.toLowerCase();
      if (low.includes(al)) return a;
    }
    if (matchesStandaloneShort(low, expanded.raw)) return expanded.raw;
    return undefined;
  }

  if (expanded.raw && low.includes(expanded.raw)) return expanded.raw;
  for (const a of expanded.expandedAliases) {
    if (low.includes(a.toLowerCase())) return a;
  }
  return undefined;
}
