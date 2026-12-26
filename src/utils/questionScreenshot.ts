import { domToBlob } from 'modern-screenshot';

export interface CaptureQuestionScreenshotOptions {
  /** One or more live DOM elements containing the question stem, diagrams, options, and/or user input. */
  sourceElements: Array<HTMLElement | null | undefined>;
  /** Crisp single-line header metadata (e.g. "第 3 / 26 题 · 单选题 · 2分"). */
  headerMeta: string;
  /** Fallback download filename (without .png extension). */
  fileName: string;
  /** Concise summary of the user's answer for the footer bar (e.g. "A" / "A、C" / "尚未选择"). */
  userAnswerSummary?: string;
  /** Full subjective draft text if the source elements do not contain a live <textarea>. */
  userDraftText?: string;
}

export interface CaptureQuestionScreenshotResult {
  mode: 'clipboard' | 'download';
  sizeBytes: number;
}

const EXCLUDE_SELECTORS = [
  '[data-shot-exclude="true"]',
  '.role-card--guide',
  '.role-card--answer',
  '.tmc-group',
  '.option-lock-bar',
  '.option-card__status',
  '.kbd-tip',
  '.practice-draft-actions',
  '.calc-score-picker',
  '.reinf-status-bar',
  '.rich-exam__figure-head .btn',
  '.history-box',
  '.direct-locate-bar',
  '.source-chip-row',
  '.locator-bar',
  '.fb-drill-result',
  '.fb-drill-actions',
  '.fb-drill-explain',
  '.fb-rubric-row__verdict',
].join(', ');

async function waitForImagesIn(root: HTMLElement): Promise<void> {
  const imgs = Array.from(root.querySelectorAll('img'));
  await Promise.all(
    imgs.map(async (img) => {
      img.loading = 'eager';
      img.decoding = 'sync';
      if (!img.complete) {
        await new Promise<void>((resolve) => {
          const done = () => resolve();
          img.addEventListener('load', done, { once: true });
          img.addEventListener('error', done, { once: true });
          window.setTimeout(done, 4000);
        });
      }
      if (typeof img.decode === 'function') {
        try {
          await img.decode();
        } catch {
          // Ignore decode failure on SVG/already-decoded images
        }
      }
    }),
  );
}

function createDraftBox(draftText: string): HTMLDivElement {
  const box = document.createElement('div');
  box.className = 'shot-draft-box';

  const label = document.createElement('div');
  label.className = 'shot-draft-box__label';
  label.textContent = '我的作答';

  const body = document.createElement('div');
  body.className = draftText.trim()
    ? 'shot-draft-box__body'
    : 'shot-draft-box__body shot-draft-box__body--empty';
  body.textContent = draftText.trim() ? draftText : '尚未填写作答';

  box.appendChild(label);
  box.appendChild(body);
  return box;
}

function sanitizeClonedNode(origRoot: HTMLElement, cloneRoot: HTMLElement): { hadDraftTextarea: boolean } {
  // 1. Copy live <canvas> pixels to <img> so bitmap graphics never capture blank
  const origCanvases = Array.from(origRoot.querySelectorAll('canvas'));
  const cloneCanvases = Array.from(cloneRoot.querySelectorAll('canvas'));
  origCanvases.forEach((origCanvas, idx) => {
    const targetCanvas = cloneCanvases[idx];
    if (!targetCanvas) return;
    try {
      const img = document.createElement('img');
      img.src = origCanvas.toDataURL('image/png');
      img.style.width = `${origCanvas.clientWidth || origCanvas.width}px`;
      img.style.height = 'auto';
      img.style.maxWidth = '100%';
      img.style.display = 'block';
      targetCanvas.replaceWith(img);
    } catch {
      // Ignore tainted canvas
    }
  });

  // 2. Replace <textarea> with full-height non-clipped draft div (preserving live user input)
  const origTextareas = Array.from(origRoot.querySelectorAll('textarea'));
  const cloneTextareas = Array.from(cloneRoot.querySelectorAll('textarea'));
  let hadDraftTextarea = false;
  origTextareas.forEach((origTa, idx) => {
    const targetTa = cloneTextareas[idx];
    if (!targetTa) return;
    hadDraftTextarea = true;
    targetTa.replaceWith(createDraftBox(origTa.value));
  });

  // 3. Remove all spoiler/answer/explanation/button clutter
  cloneRoot.querySelectorAll(EXCLUDE_SELECTORS).forEach((el) => el.remove());

  // 4. Neutralize graded option states so screenshots NEVER reveal right/wrong answers
  cloneRoot.querySelectorAll<HTMLElement>('.option-card').forEach((card) => {
    card.classList.remove('option-card--correct', 'option-card--wrong', 'option-card--locked');
    card.removeAttribute('disabled');
    const isPicked =
      card.getAttribute('data-user-picked') === 'true' ||
      card.getAttribute('aria-pressed') === 'true';
    if (isPicked) {
      card.classList.add('option-card--selected');
      const pill = document.createElement('span');
      pill.className = 'shot-picked-pill';
      pill.textContent = '已选';
      card.appendChild(pill);
    } else {
      card.classList.remove('option-card--selected');
    }
  });

  // 4b. Neutralize FocusedStudyStudio option buttons so screenshots show user choice only
  cloneRoot.querySelectorAll<HTMLElement>('.fs-option').forEach((opt) => {
    opt.classList.remove('fs-option--correct', 'fs-option--wrong');
    const isPicked = opt.getAttribute('data-user-picked') === 'true';
    if (isPicked) {
      opt.classList.add('fs-option--picked');
      const pill = document.createElement('span');
      pill.className = 'shot-picked-pill';
      pill.textContent = '已选';
      opt.appendChild(pill);
    } else {
      opt.classList.remove('fs-option--picked');
    }
  });

  // 5. Neutralize browse-mode option pills
  cloneRoot.querySelectorAll<HTMLElement>('.browse-opt-pill').forEach((pill) => {
    const isPicked = pill.getAttribute('data-user-picked') === 'true';
    if (isPicked) {
      pill.classList.add('browse-opt-pill--picked');
    }
  });

  // 6. Neutralize FeedbackSprintStudio drill option chips & graded rows
  cloneRoot.querySelectorAll<HTMLElement>('.fb-rubric-row').forEach((row) => {
    row.classList.remove('fb-rubric-row--ok', 'fb-rubric-row--bad');
  });
  cloneRoot.querySelectorAll<HTMLElement>('.fb-rubric-btn').forEach((btn) => {
    btn.classList.remove('fb-rubric-btn--answer');
    const isPicked =
      btn.getAttribute('data-user-picked') === 'true' ||
      btn.classList.contains('fb-rubric-btn--picked');
    if (isPicked) {
      btn.classList.add('fb-rubric-btn--picked');
    } else {
      btn.classList.remove('fb-rubric-btn--picked');
    }
  });

  // 7. Strip any browse-mode "标答 X" badges
  cloneRoot.querySelectorAll<HTMLElement>('.badge--success').forEach((badge) => {
    if ((badge.textContent ?? '').includes('标答')) {
      badge.remove();
    }
  });

  // 8. Expand any capped figure image heights so large circuit schematics stay sharp & legible
  cloneRoot.querySelectorAll<HTMLElement>('.rich-exam__figure-btn').forEach((btn) => {
    btn.style.cursor = 'default';
  });

  return { hadDraftTextarea };
}

function downloadPngBlob(blob: Blob, fileName: string): void {
  const safeName = fileName.replace(/[\\/:*?"<>|]+/g, '_').slice(0, 80) || 'ae_question';
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${safeName}.png`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}

async function renderQuestionToPngBlob(opts: CaptureQuestionScreenshotOptions): Promise<Blob> {
  const validSources = opts.sourceElements.filter((el): el is HTMLElement => Boolean(el));
  if (validSources.length === 0) {
    throw new Error('没有可截图的题目区域');
  }

  const measuredWidth = Math.round(validSources[0].getBoundingClientRect().width);
  const frameWidth = Math.min(840, Math.max(660, measuredWidth + 48));
  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
  const bgColor = isDark ? '#141311' : '#ECE4D2';

  const host = document.createElement('div');
  host.className = 'shot-stage-host';

  const frame = document.createElement('div');
  frame.className = 'shot-stage-frame';
  frame.style.width = `${frameWidth}px`;

  const card = document.createElement('div');
  card.className = 'shot-card';

  // Header strip
  const head = document.createElement('div');
  head.className = 'shot-card__head';

  const brand = document.createElement('span');
  brand.className = 'shot-card__brand';
  brand.textContent = '模拟电子技术 · 题目与作答';

  const meta = document.createElement('span');
  meta.className = 'shot-card__meta num';
  meta.textContent = opts.headerMeta;

  head.appendChild(brand);
  head.appendChild(meta);
  card.appendChild(head);

  // Body with sanitized clones
  const body = document.createElement('div');
  body.className = 'shot-card__body';

  let hadDraftTextarea = false;
  for (const src of validSources) {
    const clone = src.cloneNode(true) as HTMLElement;
    const res = sanitizeClonedNode(src, clone);
    if (res.hadDraftTextarea) hadDraftTextarea = true;
    body.appendChild(clone);
  }

  // Append subjective draft box explicitly if provided and not already rendered from a textarea
  if (opts.userDraftText !== undefined && !hadDraftTextarea) {
    body.appendChild(createDraftBox(opts.userDraftText));
  }

  card.appendChild(body);

  // Footer with clean user answer summary (no grading / no standard answer)
  if (opts.userAnswerSummary !== undefined) {
    const foot = document.createElement('div');
    foot.className = 'shot-card__foot';

    const footLabel = document.createElement('span');
    footLabel.className = 'shot-card__foot-label';
    footLabel.textContent = '我的作答：';

    const footVal = document.createElement('strong');
    footVal.className = 'shot-card__foot-val num';
    footVal.textContent = opts.userAnswerSummary || '尚未作答';

    foot.appendChild(footLabel);
    foot.appendChild(footVal);
    card.appendChild(foot);
  }

  frame.appendChild(card);
  host.appendChild(frame);
  document.body.appendChild(host);

  try {
    if (document.fonts && document.fonts.ready) {
      await document.fonts.ready;
    }
    await waitForImagesIn(frame);
    // Allow one layout paint tick before rasterization
    await new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())));

    const blob = await domToBlob(frame, {
      scale: 2,
      type: 'image/png',
      backgroundColor: bgColor,
      features: {
        removeControlCharacter: true,
      },
    });
    if (!blob || blob.size === 0) {
      throw new Error('生成截图为空');
    }
    return blob;
  } finally {
    host.remove();
  }
}

/**
 * Captures the question stem, diagrams, options, and the user's own selection/draft
 * (strictly excluding standard answers, grading marks, and explanations),
 * and writes the high-DPI PNG directly into the system clipboard.
 *
 * IMPORTANT: Call directly inside a user click handler without awaiting anything before it,
 * so Promise-based ClipboardItem preserves browser user-gesture activation across Chrome/Edge/Safari.
 */
export async function copyQuestionScreenshotToClipboard(
  opts: CaptureQuestionScreenshotOptions,
): Promise<CaptureQuestionScreenshotResult> {
  const pngPromise = renderQuestionToPngBlob(opts);

  if (
    typeof navigator !== 'undefined' &&
    navigator.clipboard &&
    typeof navigator.clipboard.write === 'function' &&
    typeof ClipboardItem !== 'undefined'
  ) {
    try {
      // Pass Promise<Blob> synchronously inside click gesture (best compatibility with Chrome/Safari/Edge)
      const item = new ClipboardItem({ 'image/png': pngPromise });
      await navigator.clipboard.write([item]);
      const blob = await pngPromise;
      return { mode: 'clipboard', sizeBytes: blob.size };
    } catch {
      // Fallback 1: resolve Blob first, then attempt clipboard write
      const blob = await pngPromise;
      try {
        const item = new ClipboardItem({ 'image/png': blob });
        await navigator.clipboard.write([item]);
        return { mode: 'clipboard', sizeBytes: blob.size };
      } catch {
        // Fallback 2: restricted browser / non-HTTPS -> download PNG directly
        downloadPngBlob(blob, opts.fileName);
        return { mode: 'download', sizeBytes: blob.size };
      }
    }
  }

  const blob = await pngPromise;
  downloadPngBlob(blob, opts.fileName);
  return { mode: 'download', sizeBytes: blob.size };
}
