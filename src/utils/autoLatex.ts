import katex from 'katex';

export type InlineToken =
  | { kind: 'text'; val: string }
  | { kind: 'bold'; val: string }
  | { kind: 'italic'; val: string }
  | { kind: 'code'; val: string }
  | { kind: 'math'; val: string; display: boolean; isFormula: boolean };

const LATEX_HTML_CACHE = new Map<string, string>();
const MAX_CACHE_SIZE = 18000;

const CJK_RE = /[\u4e00-\u9fff]/;
const CJK_CONTEXT_RE = /[\u4e00-\u9fff，。；：！？、（）【】《》「」“”‘’—·～]/;

const GREEK_MAP: Record<string, string> = {
  α: '\\alpha',
  β: '\\beta',
  γ: '\\gamma',
  δ: '\\delta',
  ε: '\\varepsilon',
  ζ: '\\zeta',
  η: '\\eta',
  θ: '\\theta',
  λ: '\\lambda',
  μ: '\\mu',
  ν: '\\nu',
  π: '\\pi',
  ρ: '\\rho',
  σ: '\\sigma',
  τ: '\\tau',
  φ: '\\varphi',
  ω: '\\omega',
  Δ: '\\Delta',
  Σ: '\\Sigma',
  Ω: '\\Omega',
  Φ: '\\Phi',
  Ψ: '\\Psi',
};

const KNOWN_TEXT_VARS = new Set([
  'AF',
  'BW',
  'GBW',
  'SR',
  'KCMR',
  'CMRR',
  'GHz',
  'MHz',
  'kHz',
  'KHz',
  'Hz',
  'mV',
  'uV',
  'kV',
  'mA',
  'uA',
  'nA',
  'pA',
  'mW',
  'uW',
  'kW',
  'mS',
  'uS',
  'mF',
  'uF',
  'nF',
  'pF',
  'mH',
  'uH',
  'ms',
  'us',
  'ns',
  'dB',
  'dec',
  'oct',
  'lg',
  'ln',
  'log',
  'sin',
  'cos',
  'tan',
  'min',
  'max',
  'Min',
  'Max',
  'VD',
  'VCC',
  'VEE',
  'VDD',
  'VSS',
  'rbe',
  'gm',
  'Rif',
  'Rof',
  'Auf',
  'Aus',
  'Ausf',
  'Aud',
  'Auc',
  'Aod',
  'Ruf',
  'Guf',
  'Aif',
  'Fuu',
  'Fiu',
  'Fui',
  'Fii',
  'Ri',
  'Ro',
  'RL',
  'Rs',
  'Rb',
  'Rc',
  'Re',
  'Rf',
  'Rd',
  'Rg',
  'Ce',
  'Cf',
  'Cb',
  'Cc',
  'uo',
  'ui',
  'uf',
  'io',
  'ic',
  'ib',
  'ie',
]);

/**
 * Normalize Unicode math symbols, percent signs, degrees, and bare CJK runs inside an explicit or
 * auto-generated LaTeX string so KaTeX renders uniform Computer Modern math + crisp PingFang CJK.
 */
export function normalizeTexInput(raw: string): string {
  let s = raw.trim();
  if (!s) return s;

  s = s
    .replace(/(?<!\\)%/g, '\\%')
    .replace(/×/g, ' \\times ')
    .replace(/÷/g, ' \\div ')
    .replace(/≤/g, ' \\le ')
    .replace(/≥/g, ' \\ge ')
    .replace(/≠/g, ' \\neq ')
    .replace(/≈/g, ' \\approx ')
    .replace(/±/g, ' \\pm ')
    .replace(/∓/g, ' \\mp ')
    .replace(/∈/g, ' \\in ')
    .replace(/⇒/g, ' \\Rightarrow ')
    .replace(/↔/g, ' \\leftrightarrow ')
    .replace(/→/g, ' \\to ')
    .replace(/←/g, ' \\leftarrow ')
    .replace(/…/g, ' \\dots ')
    .replace(/·/g, ' \\cdot ')
    .replace(/−/g, '-')
    .replace(/∞/g, ' \\infty ')
    .replace(/∥/g, ' \\parallel ')
    .replace(/℃/g, '\\,^\\circ\\mathrm{C}')
    .replace(/°C/g, '\\,^\\circ\\mathrm{C}')
    .replace(/°/g, '^\\circ');

  // Parallel resistors `//` inside math expressions (never URLs)
  if (s.includes('//') && !s.includes('://')) {
    s = s.replace(/\/\//g, ' \\parallel ');
  }

  s = s.replace(/[αβγδεζηθλμνπρστφωΔΣΩΦΨ]/g, (ch) => {
    const cmd = GREEK_MAP[ch];
    return cmd ? `${cmd} ` : ch;
  });

  // Wrap bare CJK runs (not already inside \text{...} / \mbox{...} / \textrm{...}) in \text{...}
  if (CJK_RE.test(s)) {
    let out = '';
    let i = 0;
    let inTextDepth = 0;
    const braceStack: boolean[] = [];

    while (i < s.length) {
      if (
        s.startsWith('\\text{', i) ||
        s.startsWith('\\mbox{', i) ||
        s.startsWith('\\textrm{', i)
      ) {
        const openIdx = s.indexOf('{', i);
        out += s.slice(i, openIdx + 1);
        braceStack.push(true);
        inTextDepth += 1;
        i = openIdx + 1;
        continue;
      }
      const ch = s[i];
      if (ch === '\\' && i + 1 < s.length) {
        out += s.slice(i, i + 2);
        i += 2;
        continue;
      }
      if (ch === '{') {
        braceStack.push(false);
        out += ch;
        i += 1;
        continue;
      }
      if (ch === '}') {
        const wasText = braceStack.pop();
        if (wasText) inTextDepth = Math.max(0, inTextDepth - 1);
        out += ch;
        i += 1;
        continue;
      }
      if (inTextDepth === 0 && CJK_RE.test(ch)) {
        let j = i + 1;
        while (j < s.length && (CJK_RE.test(s[j]) || s[j] === '、' || s[j] === '·')) {
          j += 1;
        }
        out += `\\text{${s.slice(i, j)}}`;
        i = j;
        continue;
      }
      out += ch;
      i += 1;
    }
    s = out;
  }

  return s.replace(/\s{2,}/g, ' ').trim();
}

export function renderLatexHtml(expr: string, displayMode: boolean): string {
  const normalized = normalizeTexInput(expr);
  if (!normalized) return '';
  const cacheKey = `${displayMode ? 'D' : 'I'}:${normalized}`;
  const cached = LATEX_HTML_CACHE.get(cacheKey);
  if (cached !== undefined) return cached;

  let html: string;
  try {
    html = katex.renderToString(normalized, {
      throwOnError: false,
      displayMode,
      strict: 'ignore',
    });
  } catch {
    html = expr;
  }

  if (LATEX_HTML_CACHE.size >= MAX_CACHE_SIZE) {
    LATEX_HTML_CACHE.clear();
  }
  LATEX_HTML_CACHE.set(cacheKey, html);
  return html;
}

/**
 * Distinguish multi-term formulas (gets subtle archival readability emphasis)
 * from simple standalone numbers / single variables / simple number+unit atoms.
 */
export function isMultiTermFormula(tex: string): boolean {
  const clean = tex.trim();
  // Pure number (with optional sign or thousands separator)
  if (/^[+-]?\d+(?:,\d{3})*(?:\.\d+)?$/.test(clean)) return false;
  if (/^\d{1,3}(?:\\,\d{3})+$/.test(clean)) return false;
  // Single upright/italic letter or 2-letter upright tag like \mathrm{PN}
  if (/^(?:\\mathrm\{[A-Za-z]{1,2}\}|[A-Za-z]'?)$/.test(clean)) return false;
  // Single Greek letter
  if (
    /^\\(?:alpha|beta|gamma|delta|varepsilon|zeta|eta|theta|lambda|mu|nu|pi|rho|sigma|tau|varphi|omega|Delta|Sigma|Omega|Phi|Psi)$/.test(
      clean,
    )
  ) {
    return false;
  }
  // Simple number + unit (e.g. 0.7\,\mathrm{V}, 78.5\%, 10\,\mathrm{k}\Omega, 180^\circ, -270^\circ, 25\,^\circ\mathrm{C}, \pm 20\,\mathrm{dB/dec})
  if (
    /^(?:\\pm\s*|[+-])?\d+(?:\.\d+)?(?:\\,)?(?:\\mu\s*|\\mathrm\{[A-Za-z/]+\}|\\Omega|\\%|\^\\circ(?:\s*\\mathrm\{C\})?)+$/.test(
      clean,
    )
  ) {
    return false;
  }
  // Single variable with optional dot/bar/prime and subscript (e.g., R_f, r_{be}, U_{CEQ}, \dot{U}_o, \dot{A}_{uf}, R'_i, C'_{\pi}, \mathrm{VD}_1)
  if (
    /^[+-]?(?:\\(?:dot|bar|hat)\{[A-Za-z]\}|\\mathrm\{[A-Za-z]{1,3}\}|[A-Za-z])'?(?:_(?:\{[^{}]+\}|[A-Za-z0-9]|\\[a-z]+))?$/.test(
      clean,
    )
  ) {
    return false;
  }
  // Single polarity sign like (+) or (-) or + or -
  if (/^\(?[+-]\)?$/.test(clean)) return false;
  return true;
}

function unitToTex(unit: string): string {
  const u = unit.trim();
  if (u === '%') return '\\%';
  if (u === '°') return '^\\circ';
  if (u === '℃' || u === '°C') return '\\,^\\circ\\mathrm{C}';
  if (u === 'Ω') return '\\,\\Omega';
  if (u.endsWith('Ω')) {
    const prefix = u.slice(0, -1);
    return `\\,\\mathrm{${prefix}}\\Omega`;
  }
  if (u.startsWith('μ')) {
    const rest = u.slice(1);
    return rest ? `\\,\\mu\\mathrm{${rest}}` : '\\,\\mu';
  }
  if (u === 'us' || u === 'uV' || u === 'uA' || u === 'uF' || u === 'uW' || u === 'uS' || u === 'uH') {
    return `\\,\\mu\\mathrm{${u.slice(1)}}`;
  }
  if (u === 'V/μs') return '\\,\\mathrm{V}/\\mu\\mathrm{s}';
  return `\\,\\mathrm{${u}}`;
}

const FORMULA_UNIT_RE =
  /\b(GHz|MHz|kHz|KHz|Hz|mV|kV|mA|nA|pA|mW|kW|mS|mF|nF|pF|mH|ms|ns|dB\/dec|dB\/oct|dB)\b/g;

function plainFormulaToTex(raw: string): string {
  let s = raw.trim();

  if (s.startsWith('{') && s.endsWith('}') && !s.startsWith('\\{')) {
    s = `\\{${s.slice(1, -1)}\\}`;
  }

  s = s.replace(/\.{2,3}/g, '\\dots ');
  s = s.replace(/(?<!\\)%/g, '\\%');
  s = s.replace(/>=/g, ' \\ge ').replace(/<=/g, ' \\le ').replace(/!=/g, ' \\neq ');

  // Function names
  s = s
    .replace(/\b(?:Min|min)\s*(?=[(\[])/g, '\\min')
    .replace(/\b(?:Max|max)\s*(?=[(\[])/g, '\\max')
    .replace(/\blog_?2\b/g, '\\log_2 ')
    .replace(/\blog_?10\b/g, '\\log_{10} ')
    .replace(/\blg\b/g, '\\lg ')
    .replace(/\bln\b/g, '\\ln ')
    .replace(/\b(sin|cos|tan|arctan)\b/g, '\\$1 ');

  // Units with Greek/Ohm inside formulas
  s = s
    .replace(/(\d+(?:\.\d+)?)\s*([kMm])Ω/g, '$1\\,\\mathrm{$2}\\Omega')
    .replace(/(\d+(?:\.\d+)?)\s*Ω/g, '$1\\,\\Omega')
    .replace(/(\d+(?:\.\d+)?)\s*μ([VAFWSHs])(?![A-Za-z0-9_])/g, '$1\\,\\mu\\mathrm{$2}')
    .replace(/(\d+(?:\.\d+)?)\s*(℃|°C)/g, '$1\\,^\\circ\\mathrm{C}')
    .replace(/(\d+(?:\.\d+)?)\s*°/g, '$1^\\circ');

  // Named multi-letter units
  s = s.replace(FORMULA_UNIT_RE, (tok) => `\\mathrm{${tok}}`);

  // Thin-space between numbers and units inside formulas
  s = s
    .replace(
      /(\d+(?:\.\d+)?)\s*\\mathrm\{(GHz|MHz|kHz|KHz|Hz|mV|kV|mA|nA|pA|mW|kW|mS|mF|nF|pF|mH|ms|ns|dB\/dec|dB\/oct|dB)\}/g,
      '$1\\,\\mathrm{$2}',
    )
    .replace(/(\d+(?:\.\d+)?)\s*([VAW])(?![A-Za-z0-9_])/g, '$1\\,\\mathrm{$2}');

  // Parenthesized subscripts like U_(BR)CEO or U_GS(th)
  s = s
    .replace(/([A-Za-z])_\(([A-Za-z]+)\)([A-Za-z0-9]+)/g, '$1_{(\\mathrm{$2})\\mathrm{$3}}')
    .replace(/([A-Za-z])_([A-Za-z0-9]+)\(([A-Za-z]+)\)/g, '$1_{$2(\\mathrm{$3})}')
    .replace(/\bVD_([A-Za-z0-9]+)\b/g, '\\mathrm{VD}_{$1}');

  // Multi-char exponents/subscripts without braces
  s = s.replace(/\^(-?[A-Za-z0-9]{2,})/g, '^{$1}');
  s = s.replace(/(?<![\\])_([A-Za-z0-9']{2,})/g, '_{$1}');

  return normalizeTexInput(s);
}

const NUM = '\\d+(?:\\.\\d+)?';
const UNIT =
  '(?:GHz|MHz|kHz|KHz|Hz|MΩ|kΩ|mΩ|Ω|V\\/μs|V\\/ms|mV|μV|kV|mA|μA|nA|pA|mW|μW|kW|mS|μS|mF|μF|nF|pF|mH|μH|ms|μs|ns|dB\\/dec|dB\\/oct|dB|℃|°C|°|%)';
const SINGLE_SI_UNIT = '[VAW](?![A-Za-z0-9_])';
const MATH_IDENT =
  "(?:VD_\\d+|AF|BW|GBW|KCMR|CMRR|[A-Za-z]'?(?:_(?:\\{[^{}]+\\}|\\([A-Za-z]+\\)[A-Za-z0-9]+|[A-Za-z0-9'π]+(?:\\([A-Za-z]+\\))?)|\\^(?:\\{[^}]+\\}|-?[A-Za-z0-9]+))?(?![A-Za-z]))";
const MATH_ATOM = `(?:${NUM}(?:\\s*(?:${UNIT}|${SINGLE_SI_UNIT})|[αβγδεζηθλμνπρστφωΔΣΩΦΨ]|\\^(?:\\{[^}]+\\}|-?[A-Za-z0-9]+))?|${MATH_IDENT}|[αβγδεζηθλμνπρστφωΔΣΩΦΨ])`;

const PROTECTED_PATTERNS = [
  'https?:\\/\\/[^\\s)）\\]】]+',
  '[\\w.-]+\\.(?:pdf|pptx?|docx?|xlsx?|png|jpe?g|webp|svg|json|html?|css|tsx?|mjs|txt)\\b',
  '\\b(?:AE-[A-Za-z0-9-]+|L\\d{1,2}(?:[–—~-]L?\\d{1,2})?|Lab\\d{1,2})\\b',
  '¶\\d+',
  '\\bP\\d+(?:[–—～~-]P?\\d+)?\\b',
  '\\bCh\\d+(?:-\\d+)?\\b',
  '(?:表|图|例|式|题)\\s*(?:\\(\\s*\\d+-\\d+\\s*\\)|\\d+-\\d+(?:\\([a-z]\\))?)',
  '第\\s*\\d+\\s*[-–—~～]\\s*\\d+\\s*[空问章节点页题]',
  '\\b7[89]××\\b',
  '错误[（(]?\\s*×\\s*[）)]?',
  '正确[（(]?\\s*√\\s*[）)]?',
  '\\b\\d+\\.\\d+\\.\\d+(?:\\.\\d+)*\\b',
  '\\b20\\d{2}[-/]\\d{1,2}[-/]\\d{1,2}\\b',
  '(?<![A-Za-z0-9_])(?:\\(\\d{1,2}\\)|（\\d{1,2}）)(?!\\s*[=+\\-*/×÷^≤≥<>])',
  '(?:^|(?<=[\\s；;]))[A-F]\\.\\s',
  '\\b[A-F](?:[-/][A-F])+\\b',
  '\\b[bcegds]\\/[bcegds]\\b',
  '\\b(?:LM\\d+|uA\\d+|μA\\d+|1N\\d+|2N\\d+|2[AC]P\\d*|2CW\\d*|S8050|S8550|Ctrl\\+[A-Z]|Alt\\+[A-Z])\\b',
].join('|');

const PLAIN_TOKEN_RE = new RegExp(
  [
    // 1: Bare LaTeX set \{...\}
    '(\\\\\\{[^{}\\n]{1,100}\\\\\\})',
    // 2: Bare LaTeX thin-spaced number 4\,531
    '(\\b\\d{1,3}(?:\\\\,\\d{3})+\\b)',
    // 3: Bare LaTeX braced script or bare \cmd span
    '((?:[A-Za-z0-9]+[_^]\\{(?:[^{}]|\\{[^{}]*\\})+\\}|\\\\(?:text|mathrm|mathbf|operatorname|dfrac|frac|sqrt|dot|bar|hat|sum|prod|lim|log|lg|ln|min|max|times|cdot|div|pm|mp|le|leq|ge|geq|neq|ne|approx|sim|parallel|to|rightarrow|Rightarrow|in|dots|cdots|ldots|alpha|beta|gamma|delta|varepsilon|eta|theta|lambda|mu|pi|rho|sigma|tau|varphi|omega|Delta|Sigma|Omega|Phi|Psi|circ|infty|ll|gg)\\b)(?:\\\\[A-Za-z,;:!]+|\\{(?:[^{}]|\\{[^{}]*\\})*\\}|[0-9_^()+\\-*/=<>.,]|\\s+(?![a-z]{3,}\\b)|\\b[A-Za-z]{1,2}\\b)*)',
    // 4: Protected non-math tokens
    `(${PROTECTED_PATTERNS})`,
    // 5: Min/Max function equations
    '((?:[A-Za-z](?:_[A-Za-z0-9]+)?\\s*=\\s*)?(?:min|max|Min|Max)\\s*(?:\\([^()\\n]{1,48}\\)|\\[[^\\[\\]\\n]{1,48}\\]))',
    // 6: Math sets & intervals
    '(\\{(?=[^{}\\n]*(?:,|\\.{2,}|…|\\^))[0-9A-Za-z^_{}()+\\-*/·×\\s,.…]+\\}|\\[(?=[^\\[\\]\\n]*,)\\s*-?[0-9A-Za-z^_{}()+\\-*/·×\\s]+,\\s*-?[0-9A-Za-z^_{}()+\\-*/·×\\s]+\\])',
    // 7: Log / dB / trig formulas (20 lg|A|, log10(...), sin ωt)
    `((?:[A-Za-z](?:_[A-Za-z0-9]+)?\\s*=\\s*)?(?:\\d*(?:\\.\\d+)?\\s*)?(?:log_?2|log_?10|log2|log10|lg|ln)\\s*(?:\\([^()\\n]{1,42}\\)|\\|[^|\\n]{1,24}\\|)(?:\\s*${UNIT})?)`,
    // 8: Plain-text equations & binary-op expressions (including parallel // without spaces around slash separators)
    `(${MATH_ATOM}(?:(?:\\s*(?:>=|<=|!=|//|=|≠|≤|≥|≈|±|∓|∈|×|÷|·|\\+|\\s-\\s|<|>)\\s*|\\/)${MATH_ATOM})+(?:\\s*(?:${UNIT}|${SINGLE_SI_UNIT}))?)`,
    // 9: Signed or unsigned number + electronics unit (0.7 V, 78.5%, 10 kΩ, -270°, ±20 dB/dec, 100 μF)
    `((?<![A-Za-z0-9_.])(?:[±+-](?=\\d))?(?:${NUM})(?:\\s*${UNIT}|\\s*${SINGLE_SI_UNIT})(?![A-Za-z0-9_]))`,
    // 10: Single exponent or math subscript (10^-6, R_f, r_be, U_CEQ, R'_i, VD_1)
    `((?<![A-Za-z0-9])(?:[A-Za-z0-9]+\\^(?:\\{[^}]+\\}|-?[A-Za-z0-9]+)|VD_\\d+|[A-Za-z]'?_(?:\\{[^{}]+\\}|\\([A-Za-z]+\\)[A-Za-z0-9]+|[A-Za-z0-9'π]+(?:\\([A-Za-z]+\\))?))(?![A-Za-z0-9]))`,
    // 11: Greek math symbol with optional numeric coefficient (2π, β, μ, Ω, Δ, η, ω)
    `((?<![A-Za-z0-9])(?:${NUM})?[αβγδεζηθλμνπρστφωΔΣΩΦΨ])`,
    // 12: PN junction (keeps consistent with P 型 / N 型)
    '(\\bPN(?=\\s*结))',
    // 13: Normal multi-letter English words & acronyms (MOSFET, BJT, OCL, PPT, PDF, VCVS)
    '(\\b[A-Za-z]{2,}(?:[0-9]*)(?:-[A-Za-z0-9]+)*\\b|\\b[A-Za-z]\\d+\\b)',
    // 14: Standalone numbers (including comma-grouped integers like 4,531 or 30 or 0.7)
    `((?<![A-Za-z0-9_.\\-/])(?:\\d{1,3}(?:,\\d{3})+(?:\\.\\d+)?|${NUM})(?![A-Za-z0-9_.\\-/]))`,
    // 15: Standalone single Latin letter (validated in loop for CJK/math context)
    "((?<![A-Za-z0-9_'/.-])[A-Za-z](?![A-Za-z0-9_'.-]))",
  ].join('|'),
  'g',
);

const UPRIGHT_LETTERS = new Set(['A', 'B', 'C', 'D', 'E', 'F', 'N', 'P', 'T']);
const UPRIGHT_FOLLOW_RE = /^[类卷型沟道区结项组管端级网点框]/;
const UPRIGHT_PRECEDE_RE = /(?:选项|选|为|与|和|、|第|改接|接至|在|呈|偏|属)$/;

function isCleanEquationMatch(raw: string): boolean {
  const trimmed = raw.trim();
  if (
    !/[=≠≤≥≈±∓∈×÷·+<>^_αβγδεζηθλμνπρστφωΔΣΩΦΨ]/.test(trimmed) &&
    !/\/\//.test(trimmed) &&
    !/\s-\s/.test(trimmed)
  ) {
    if (/^\d+(?:\.\d+)?\/\d+(?:\.\d+)?$/.test(trimmed)) return true;
    return false;
  }
  const open = (trimmed.match(/\(/g) ?? []).length;
  const close = (trimmed.match(/\)/g) ?? []).length;
  if (open !== close) return false;
  const words = trimmed.match(/[A-Za-z]{2,}/g) ?? [];
  for (const w of words) {
    if (!KNOWN_TEXT_VARS.has(w)) {
      return false;
    }
  }
  return true;
}

function pushText(out: InlineToken[], text: string) {
  if (!text) return;
  const prev = out[out.length - 1];
  if (prev && prev.kind === 'text') {
    prev.val += text;
  } else {
    out.push({ kind: 'text', val: text });
  }
}

export function tokenizePlainSegmentAutoLatex(segment: string): InlineToken[] {
  if (!segment) return [];
  const out: InlineToken[] = [];
  PLAIN_TOKEN_RE.lastIndex = 0;
  let last = 0;
  let m: RegExpExecArray | null;

  while ((m = PLAIN_TOKEN_RE.exec(segment)) !== null) {
    if (m.index > last) {
      pushText(out, segment.slice(last, m.index));
    }

    const full = m[0];

    if (m[1] !== undefined) {
      out.push({ kind: 'math', val: m[1], display: false, isFormula: true });
    } else if (m[2] !== undefined) {
      out.push({ kind: 'math', val: m[2], display: false, isFormula: false });
    } else if (m[3] !== undefined) {
      let trimmed = m[3].replace(/[\s.,;:!?]+$/, '');
      while (
        trimmed.endsWith(')') &&
        (trimmed.match(/\(/g)?.length ?? 0) < (trimmed.match(/\)/g)?.length ?? 0)
      ) {
        trimmed = trimmed.slice(0, -1).replace(/[\s.,;:!?]+$/, '');
      }
      const trailing = m[3].slice(trimmed.length);
      if (trimmed) {
        out.push({
          kind: 'math',
          val: trimmed,
          display: false,
          isFormula: isMultiTermFormula(trimmed),
        });
      }
      if (trailing) pushText(out, trailing);
    } else if (m[4] !== undefined) {
      pushText(out, m[4]);
    } else if (m[5] !== undefined) {
      const tex = plainFormulaToTex(m[5]);
      out.push({ kind: 'math', val: tex, display: false, isFormula: true });
    } else if (m[6] !== undefined) {
      const tex = plainFormulaToTex(m[6]);
      out.push({ kind: 'math', val: tex, display: false, isFormula: true });
    } else if (m[7] !== undefined) {
      const tex = plainFormulaToTex(m[7]);
      out.push({ kind: 'math', val: tex, display: false, isFormula: true });
    } else if (m[8] !== undefined) {
      const rawEq = m[8];
      const leadSp = rawEq.match(/^\s*/)?.[0] ?? '';
      const trailSp = rawEq.match(/\s*$/)?.[0] ?? '';
      const coreEq = rawEq.trim();
      if (isCleanEquationMatch(coreEq)) {
        if (leadSp) pushText(out, leadSp);
        const tex = plainFormulaToTex(coreEq);
        out.push({ kind: 'math', val: tex, display: false, isFormula: isMultiTermFormula(tex) });
        if (trailSp) pushText(out, trailSp);
      } else {
        pushText(out, rawEq);
      }
    } else if (m[9] !== undefined) {
      const um = m[9].match(/^([±+-]?)(\d+(?:\.\d+)?)\s*(.+)$/);
      if (um) {
        const sign = um[1] === '±' ? '\\pm ' : um[1];
        const tex = `${sign}${um[2]}${unitToTex(um[3])}`;
        out.push({ kind: 'math', val: tex, display: false, isFormula: false });
      } else {
        pushText(out, m[9]);
      }
    } else if (m[10] !== undefined) {
      const tex = plainFormulaToTex(m[10]);
      out.push({ kind: 'math', val: tex, display: false, isFormula: isMultiTermFormula(tex) });
    } else if (m[11] !== undefined) {
      const tex = plainFormulaToTex(m[11]);
      out.push({ kind: 'math', val: tex, display: false, isFormula: isMultiTermFormula(tex) });
    } else if (m[12] !== undefined) {
      out.push({ kind: 'math', val: '\\mathrm{PN}', display: false, isFormula: false });
    } else if (m[13] !== undefined) {
      pushText(out, m[13]);
    } else if (m[14] !== undefined) {
      const formatted = m[14].includes(',') ? m[14].replace(/,/g, '\\,') : m[14];
      out.push({ kind: 'math', val: formatted, display: false, isFormula: false });
    } else if (m[15] !== undefined) {
      const ch = m[15];
      const before = segment.slice(Math.max(0, m.index - 6), m.index).trimEnd();
      const after = segment.slice(m.index + 1, Math.min(segment.length, m.index + 7)).trimStart();
      const leftChar = before.slice(-1);
      const rightChar = after.slice(0, 1);

      const inEnglishProse =
        (/[A-Za-z]/.test(leftChar) && /[A-Za-z]/.test(rightChar)) ||
        (ch === 'a' && /^[A-Za-z]/.test(after)) ||
        (ch === 'A' && /^[a-z]/.test(after)) ||
        (ch === 'I' && /^[a-z]/.test(after));

      const hasCjkOrMathContext =
        CJK_CONTEXT_RE.test(leftChar) ||
        CJK_CONTEXT_RE.test(rightChar) ||
        (before === '' && CJK_CONTEXT_RE.test(rightChar)) ||
        (after === '' && CJK_CONTEXT_RE.test(leftChar));

      if (!inEnglishProse && hasCjkOrMathContext) {
        const useUpright =
          UPRIGHT_LETTERS.has(ch) &&
          (UPRIGHT_FOLLOW_RE.test(after) || UPRIGHT_PRECEDE_RE.test(before));
        out.push({
          kind: 'math',
          val: useUpright ? `\\mathrm{${ch}}` : ch,
          display: false,
          isFormula: false,
        });
      } else {
        pushText(out, ch);
      }
    } else {
      pushText(out, full);
    }

    last = m.index + full.length;
  }

  if (last < segment.length) {
    pushText(out, segment.slice(last));
  }

  return out;
}

const DELIMITED_RE = /\$\$([^$]+)\$\$|\$([^$\n]+)\$|\*\*([\s\S]+?)\*\*|`([^`\n]+)`|\*([^*\n]+)\*/g;

export function tokenizeRichInline(text: string, enableAutoLatex = true): InlineToken[] {
  if (!text) return [];
  const out: InlineToken[] = [];
  DELIMITED_RE.lastIndex = 0;
  let last = 0;
  let m: RegExpExecArray | null;

  const emitPlain = (plain: string) => {
    if (!plain) return;
    if (!enableAutoLatex) {
      pushText(out, plain);
      return;
    }
    for (const tok of tokenizePlainSegmentAutoLatex(plain)) {
      if (tok.kind === 'text') {
        pushText(out, tok.val);
      } else {
        out.push(tok);
      }
    }
  };

  while ((m = DELIMITED_RE.exec(text)) !== null) {
    if (m.index > last) {
      emitPlain(text.slice(last, m.index));
    }
    if (m[1] !== undefined) {
      out.push({ kind: 'math', val: m[1], display: true, isFormula: true });
    } else if (m[2] !== undefined) {
      out.push({
        kind: 'math',
        val: m[2],
        display: false,
        isFormula: isMultiTermFormula(m[2]),
      });
    } else if (m[3] !== undefined) {
      out.push({ kind: 'bold', val: m[3] });
    } else if (m[4] !== undefined) {
      out.push({ kind: 'code', val: m[4] });
    } else if (m[5] !== undefined) {
      out.push({ kind: 'italic', val: m[5] });
    }
    last = m.index + m[0].length;
  }

  if (last < text.length) {
    emitPlain(text.slice(last));
  }

  return out;
}
