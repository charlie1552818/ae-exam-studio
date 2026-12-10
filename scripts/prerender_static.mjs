import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import katex from 'katex';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const dataDir = path.join(root, 'src', 'data');

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function normalizeTex(expr) {
  let s = String(expr ?? '').trim();
  s = s.replace(/(?<!\\)%/g, '\\%');
  if (s.includes('//') && !s.includes('://')) {
    s = s.replace(/\/\//g, ' \\parallel ');
  }
  return s;
}

function isMultiTermFormula(tex) {
  const clean = tex.trim();
  if (/^[+-]?\d+(?:\.\d+)?$/.test(clean)) return false;
  if (/^(?:\\mathrm\{[A-Za-z]{1,2}\}|[A-Za-z]'?)$/.test(clean)) return false;
  if (/^\\(?:alpha|beta|gamma|delta|varepsilon|eta|theta|lambda|mu|pi|rho|sigma|tau|varphi|omega|Delta|Sigma|Omega)$/.test(clean)) return false;
  if (/^(?:\\pm\s*|[+-])?\d+(?:\.\d+)?(?:\\,)?(?:\\mu\s*|\\mathrm\{[A-Za-z/]+\}|\\text\{[^}]+\}|\\Omega|\\%|\^\\circ(?:\s*\\mathrm\{C\})?)+$/.test(clean)) return false;
  if (/^[+-]?(?:\\(?:dot|bar|hat)\{[A-Za-z]\}|\\mathrm\{[A-Za-z]{1,3}\}|[A-Za-z])'?(?:_(?:\{[^{}]+\}|[A-Za-z0-9]|\\[a-z]+))?$/.test(clean)) return false;
  return true;
}

function renderKatexSpan(expr) {
  const norm = normalizeTex(expr);
  const cls = isMultiTermFormula(norm)
    ? 'katex-inline-wrap katex-inline-wrap--formula'
    : 'katex-inline-wrap katex-inline-wrap--atom';
  try {
    const html = katex.renderToString(norm, { throwOnError: false, displayMode: false, strict: 'ignore' });
    return `<span class="${cls}">${html}</span>`;
  } catch {
    return `<code>${escapeHtml(expr)}</code>`;
  }
}

const PLAIN_AUTO_RE =
  /(\b(?:78XX|79XX|CW\d+|NPN|PNP|BJT|JFET|MOSFET|MOS|OCL|OTL|VCVS|RC|LC|dB)\b)|(\b\d+(?:\.\d+)?\s*(?:MHz|kHz|Hz|kΩ|MΩ|Ω|mV|V|mA|μA|mW|W|mS|μF|pF|dB|%))|(\bPN(?=\s*结))|((?<![A-Za-z0-9_.\/-])\d+(?:\.\d+)?(?![A-Za-z0-9_.\/-]))|((?<![A-Za-z0-9_'/.-])[A-Za-z](?![A-Za-z0-9_'.-]))/g;

function renderPlainAutoLatex(plain) {
  let out = '';
  let last = 0;
  let m;
  PLAIN_AUTO_RE.lastIndex = 0;
  while ((m = PLAIN_AUTO_RE.exec(plain)) !== null) {
    if (m.index > last) out += escapeHtml(plain.slice(last, m.index));
    if (m[1] !== undefined) {
      out += escapeHtml(m[1]);
    } else if (m[2] !== undefined) {
      const um = m[2].match(/^(\d+(?:\.\d+)?)\s*(.+)$/);
      if (um) {
        const u = um[2];
        const uTex = u === '%' ? '\\%' : u.endsWith('Ω') ? `\\,\\mathrm{${u.slice(0, -1)}}\\Omega` : `\\,\\mathrm{${u}}`;
        out += renderKatexSpan(`${um[1]}${uTex}`);
      } else {
        out += escapeHtml(m[2]);
      }
    } else if (m[3] !== undefined) {
      out += renderKatexSpan('\\mathrm{PN}');
    } else if (m[4] !== undefined) {
      out += renderKatexSpan(m[4]);
    } else if (m[5] !== undefined) {
      const ch = m[5];
      const before = plain.slice(Math.max(0, m.index - 4), m.index).trimEnd();
      const after = plain.slice(m.index + 1, Math.min(plain.length, m.index + 5)).trimStart();
      const cjkRe = /[\u4e00-\u9fff，。；：！？、（）【】《》「」]/;
      if (cjkRe.test(before.slice(-1)) || cjkRe.test(after.slice(0, 1))) {
        const upright = /^[NPABCDFGT]$/.test(ch) && /^[型沟道区结卷类项端管点]/.test(after);
        out += renderKatexSpan(upright ? `\\mathrm{${ch}}` : ch);
      } else {
        out += escapeHtml(ch);
      }
    }
    last = m.index + m[0].length;
  }
  if (last < plain.length) out += escapeHtml(plain.slice(last));
  return out;
}

function renderInlineRich(text) {
  const input = String(text ?? '');
  const parts = [];
  let i = 0;
  while (i < input.length) {
    // Display/inline $...$
    if (input[i] === '$' && input[i + 1] !== '$') {
      const end = input.indexOf('$', i + 1);
      if (end !== -1) {
        const expr = input.slice(i + 1, end);
        parts.push(renderKatexSpan(expr));
        i = end + 1;
        continue;
      }
    }
    // Inline code `...`
    if (input[i] === '`') {
      const end = input.indexOf('`', i + 1);
      if (end !== -1) {
        parts.push(`<code>${escapeHtml(input.slice(i + 1, end))}</code>`);
        i = end + 1;
        continue;
      }
    }
    // Bold **...**
    if (input[i] === '*' && input[i + 1] === '*') {
      const end = input.indexOf('**', i + 2);
      if (end !== -1) {
        parts.push(`<strong>${renderInlineRich(input.slice(i + 2, end))}</strong>`);
        i = end + 2;
        continue;
      }
    }
    // Plain segment until next special delimiter
    let next = input.length;
    for (const ch of ['$', '`', '*']) {
      const idx = input.indexOf(ch, i + 1);
      if (idx !== -1 && idx < next) next = idx;
    }
    parts.push(renderPlainAutoLatex(input.slice(i, next)));
    i = next;
  }
  return parts.join('');
}

const studyData = JSON.parse(fs.readFileSync(path.join(dataDir, 'studyData.json'), 'utf-8'));
const blueprintSource = JSON.parse(fs.readFileSync(path.join(dataDir, 'blueprintSource.json'), 'utf-8'));

// 1. Generate studyIndex.generated.ts
const studyIndex = {
  meta: studyData.meta,
  chapters: studyData.chapters,
  cardIndex: studyData.knowledgeCards.map((c) => ({
    id: c.id,
    chapterId: c.chapterId,
    title: c.title,
    syllabusTag: c.syllabusTag,
    anchorCount: (c.anchors || []).length,
    searchText: [
      c.title,
      c.syllabusTag,
      c.pptPriority?.source || '',
      ...(c.pptPriority?.points || []),
      c.pptPriority?.diffNote || '',
      ...(c.anchors || []).map((a) => `${a.section} ${a.highlight} ${a.marginNote}`),
    ]
      .join(' ')
      .toLowerCase(),
  })),
  problemIndex: studyData.problems.map((p) => ({
    id: p.id,
    chapterId: p.chapterId,
    title: p.title,
    sourceBadge: p.sourceBadge,
    typeLabel: p.typeLabel,
    searchText: [
      p.title,
      p.sourceBadge,
      p.typeLabel,
      p.pptRef || '',
      p.stem || '',
      p.closingRecap?.oneSentenceCore || '',
    ]
      .join(' ')
      .toLowerCase(),
  })),
};

const studyIndexTs = `/* AUTO-GENERATED by scripts/prerender_static.mjs — DO NOT EDIT BY HAND */
import type { Chapter, StudyData } from '../types';

export interface StudyCardSummary {
  id: string;
  chapterId: string;
  title: string;
  syllabusTag: string;
  anchorCount: number;
  searchText: string;
}

export interface StudyProblemSummary {
  id: string;
  chapterId: string;
  title: string;
  sourceBadge: string;
  typeLabel: string;
  searchText: string;
}

export interface StudyIndex {
  meta: StudyData['meta'];
  chapters: Chapter[];
  cardIndex: StudyCardSummary[];
  problemIndex: StudyProblemSummary[];
}

export const STUDY_INDEX: StudyIndex = ${JSON.stringify(studyIndex, null, 2)};
`;
fs.writeFileSync(path.join(dataDir, 'studyIndex.generated.ts'), studyIndexTs, 'utf-8');

// 2. Generate blueprintHtml.generated.ts
const renderedBlueprints = blueprintSource.map((b) => ({
  chapterId: b.chapterId,
  layerTag: b.layerTag,
  sectionsHtml: (b.sections || []).map(renderInlineRich),
  formulasHtml: (b.formulas || []).map(renderInlineRich),
  examTrapsHtml: renderInlineRich(b.examTraps || ''),
  pptFile: b.pptFile,
  textbookDoc: b.textbookDoc,
}));

const blueprintTs = `/* AUTO-GENERATED by scripts/prerender_static.mjs — DO NOT EDIT BY HAND */
export interface RenderedChapterBlueprint {
  chapterId: string;
  layerTag: string;
  sectionsHtml: string[];
  formulasHtml: string[];
  examTrapsHtml: string;
  pptFile: string;
  textbookDoc: string;
}

export const RENDERED_CHAPTER_BLUEPRINTS: RenderedChapterBlueprint[] = ${JSON.stringify(renderedBlueprints, null, 2)};
`;
fs.writeFileSync(path.join(dataDir, 'blueprintHtml.generated.ts'), blueprintTs, 'utf-8');

console.log(
  `[prerender_static] Generated studyIndex (${studyIndex.cardIndex.length} cards, ${studyIndex.problemIndex.length} problems) & blueprintHtml (${renderedBlueprints.length} chapters).`,
);
