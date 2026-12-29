import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  Copy,
  Download,
  ExternalLink,
  FileText,
  PanelRightClose,
  PanelRightOpen,
  Presentation,
  X,
} from 'lucide-react';
import type {
  ContextDrawerTarget,
  CorpusRecord,
  NotesCorpusRecord,
  PptCorpusRecord,
} from '../types';
import { HighlightedText } from './VerbatimLocatorBar';
import { PdfSlideCanvas } from './PdfSlideCanvas';
import { SkeletonCards } from './UiPrimitives';

interface Props {
  target: ContextDrawerTarget | null;
  corpus: CorpusRecord[] | null;
  corpusLoading: boolean;
  corpusError: string | null;
  onRetryCorpus: () => void;
  pptCorpus: PptCorpusRecord[] | null;
  pptLoading: boolean;
  pptError: string | null;
  onRetryPpt: () => void;
  notesCorpus: NotesCorpusRecord[] | null;
  onClose: () => void;
}

export const PPT_PDF_MAP: Record<string, { pdfUrl: string; totalSlides: number; displayName: string }> = {
  'L25_Review_2025_01.pdf': { pdfUrl: 'materials/exams/gdut-l25-review-2025.pdf', totalSlides: 16, displayName: '★ L25 2025 年期末总复习 PPT · 全 16 页' },
  'L01_20260902_Intro.pptx': { pdfUrl: 'materials/ppt-pdf/L01_20260902_Intro.pdf', totalSlides: 27, displayName: 'L01 模电绪论与半导体基础 (2026-09-02)' },
  'L02_20260909_Semiconductor.pptx': { pdfUrl: 'materials/ppt-pdf/L02_20260909_Semiconductor.pdf', totalSlides: 19, displayName: 'L02 半导体基础与PN结 (2026-09-09)' },
  'L03_20260916_Sec1.2_Diode.pptx': { pdfUrl: 'materials/ppt-pdf/L03_20260916_Sec1.2_Diode.pdf', totalSlides: 15, displayName: 'L03 §1.2 半导体二极管 (2026-09-16)' },
  'L04_20260923_BJT.pptx': { pdfUrl: 'materials/ppt-pdf/L04_20260923_BJT.pdf', totalSlides: 19, displayName: 'L04 双极性三极管 (2026-09-23)' },
  'L05_20260930_Sec2.2_Amp_Metrics_1.pptx': { pdfUrl: 'materials/ppt-pdf/L05_20260930_Sec2.2_Amp_Metrics_1.pdf', totalSlides: 26, displayName: 'L05 §2.2 放大电路性能指标(上) (2026-09-30)' },
  'L06_20261010_Sec2.2_Amp_Metrics_2.pptx': { pdfUrl: 'materials/ppt-pdf/L06_20261010_Sec2.2_Amp_Metrics_2.pdf', totalSlides: 12, displayName: 'L06 §2.2 放大电路指标与静态分析(下) (2026-10-10)' },
  'L07_20261014_Sec2.3.3_Small_Signal.pptx': { pdfUrl: 'materials/ppt-pdf/L07_20261014_Sec2.3.3_Small_Signal.pdf', totalSlides: 13, displayName: 'L07 §2.3.3 微变等效电路法 (2026-10-14)' },
  'L08_20261021_Sec2.3.4_Q_Point_Stability.pptx': { pdfUrl: 'materials/ppt-pdf/L08_20261021_Sec2.3.4_Q_Point_Stability.pdf', totalSlides: 21, displayName: 'L08 §2.3.4 静态工作点的稳定 (2026-10-21)' },
  'L09_20261028_Sec2.4_CC_CB_Amp.pptx': { pdfUrl: 'materials/ppt-pdf/L09_20261028_Sec2.4_CC_CB_Amp.pdf', totalSlides: 15, displayName: 'L09 §2.4 共集与共基放大电路 (2026-10-28)' },
  'L10_20261104_Ch3_FET_1.pptx': { pdfUrl: 'materials/ppt-pdf/L10_20261104_Ch3_FET_1.pdf', totalSlides: 16, displayName: 'L10 第3章 场效应管(上) (2026-11-04)' },
  'L11_20261111_Ch3_FET_2.pptx': { pdfUrl: 'materials/ppt-pdf/L11_20261111_Ch3_FET_2.pdf', totalSlides: 24, displayName: 'L11 第3章 场效应管放大电路(下) (2026-11-11)' },
  'L12_20261118_Diff_Amp.pptx': { pdfUrl: 'materials/ppt-pdf/L12_20261118_Diff_Amp.pdf', totalSlides: 26, displayName: 'L12 差分放大电路 (2026-11-18)' },
  'L13_20261125_Ch5_Neg_Feedback.pptx': { pdfUrl: 'materials/ppt-pdf/L13_20261125_Ch5_Neg_Feedback.pdf', totalSlides: 16, displayName: 'L13 第5章 负反馈放大电路 (2026-11-25)' },
  'L14_20261202_Sec5.3_Deep_Neg_Feedback.pptx': { pdfUrl: 'materials/ppt-pdf/L14_20261202_Sec5.3_Deep_Neg_Feedback.pdf', totalSlides: 29, displayName: 'L14 §5.3 深度负反馈放大电路 (2026-12-02)' },
  'Lab01_CE_Single_Stage_Amp.pptx': { pdfUrl: 'materials/ppt-pdf/Lab01_CE_Single_Stage_Amp.pdf', totalSlides: 12, displayName: '实验1 晶体管共射单管放大电路' },
  'Lab02_Two_Stage_RC_Amp.pptx': { pdfUrl: 'materials/ppt-pdf/Lab02_Two_Stage_RC_Amp.pdf', totalSlides: 4, displayName: '实验2 两级阻容耦合放大电路' },
  'Lab03_Diff_DC_Amp.pptx': { pdfUrl: 'materials/ppt-pdf/Lab03_Diff_DC_Amp.pdf', totalSlides: 13, displayName: '实验3 差分直流放大电路' },
  'Lab04_Neg_Feedback_Amp.pptx': { pdfUrl: 'materials/ppt-pdf/Lab04_Neg_Feedback_Amp.pdf', totalSlides: 5, displayName: '实验4 负反馈放大电路' },
  '07_L9_FET_and_Basic_Amplifier_Circuits.pptx': { pdfUrl: 'materials/ppt-pdf/07_L9_FET_and_Basic_Amplifier_Circuits.pdf', totalSlides: 24, displayName: '补充 · L9 场效应管及基本放大电路' },
  '06_Diff_Amp_Four_Configurations.pptx': { pdfUrl: 'materials/ppt-pdf/06_Diff_Amp_Four_Configurations.pdf', totalSlides: 23, displayName: '补充 · 差分放大电路四种接法' },
  '05_L11_Sec3.2_Integrated_OpAmp_Overview.pptx': { pdfUrl: 'materials/ppt-pdf/05_L11_Sec3.2_Integrated_OpAmp_Overview.pdf', totalSlides: 19, displayName: '补充 · L11 集成运算放大电路概述' },
  '04_Ch5_Feedback_in_Amplifier_Circuits.pptx': { pdfUrl: 'materials/ppt-pdf/04_Ch5_Feedback_in_Amplifier_Circuits.pdf', totalSlides: 28, displayName: '补充 · 第5章 放大电路中的反馈' },
  '02_L14_Sec5.2_Neg_Feedback_Amp_Block_Diagram_and_Gain_Est.pptx': { pdfUrl: 'materials/ppt-pdf/02_L14_Sec5.2_Neg_Feedback_Amp_Block_Diagram_and_Gain_Est.pdf', totalSlides: 20, displayName: '补充 · L14 负反馈方框图与增益估算' },
  '03_Sec5.3_AC_Neg_Feedback_Effects_on_Amp_Performance.pptx': { pdfUrl: 'materials/ppt-pdf/03_Sec5.3_AC_Neg_Feedback_Effects_on_Amp_Performance.pdf', totalSlides: 15, displayName: '补充 · §5.3 交流负反馈性能影响' },
  '01_Sec7.3_Nonsinusoidal_Wave_Generators.pptx': { pdfUrl: 'materials/ppt-pdf/01_Sec7.3_Nonsinusoidal_Wave_Generators.pdf', totalSlides: 20, displayName: '补充 · §7.3 非正弦波发生电路' },
};

export function ContextDrawer({
  target,
  corpus,
  corpusLoading,
  corpusError,
  onRetryCorpus,
  pptCorpus,
  pptLoading,
  pptError,
  onRetryPpt,
  notesCorpus,
  onClose,
}: Props) {
  const [copied, setCopied] = useState(false);
  const [stepOffset, setStepOffset] = useState(0);
  const [activeSlideNum, setActiveSlideNum] = useState<number>(1);
  const [loadedPdfPages, setLoadedPdfPages] = useState<number | null>(null);
  const [slideJumpInput, setSlideJumpInput] = useState<string>('1');
  const [pdfZoom, setPdfZoom] = useState<number>(1);
  const [textPanelOpen, setTextPanelOpen] = useState<boolean>(true);
  const modalRef = useRef<HTMLDivElement | null>(null);
  const baseUrl = import.meta.env.BASE_URL;

  const resolvedPptBase = useMemo(() => {
    if (!target || target.kind !== 'ppt') return null;
    if (target.docFile && target.slideNum !== undefined) {
      return {
        docFile: target.docFile,
        slideNum: target.slideNum,
        materialUrl:
          target.docFile === 'L25_Review_2025_01.pdf'
            ? 'materials/exams/gdut-l25-review-2025.pdf'
            : `materials/ppt/${target.docFile}`,
      };
    }
    if (target.pptId && pptCorpus) {
      const rec = pptCorpus.find((r) => r.id === target.pptId);
      if (rec) {
        return {
          docFile: rec.docFile,
          slideNum: rec.slideNum,
          materialUrl: rec.materialUrl,
        };
      }
    }
    if (target.docFile) {
      return {
        docFile: target.docFile,
        slideNum: target.slideNum ?? 1,
        materialUrl: `materials/ppt/${target.docFile}`,
      };
    }
    return null;
  }, [target, pptCorpus]);

  useEffect(() => {
    setStepOffset(0);
    setCopied(false);
    setLoadedPdfPages(null);
    setPdfZoom(1);
    if (resolvedPptBase) {
      setActiveSlideNum(resolvedPptBase.slideNum);
      setSlideJumpInput(String(resolvedPptBase.slideNum));
    } else if (target && target.kind === 'pdf') {
      setActiveSlideNum(target.pageNum);
      setSlideJumpInput(String(target.pageNum));
    }
  }, [target, resolvedPptBase?.docFile, resolvedPptBase?.slideNum]);

  const isTextbook = target?.kind === 'textbook';
  const isPpt = target?.kind === 'ppt';
  const isPdf = target?.kind === 'pdf';
  const pptPdfInfo = resolvedPptBase ? PPT_PDF_MAP[resolvedPptBase.docFile] : undefined;
  const totalSlides = isPdf
    ? loadedPdfPages ?? target?.totalPages ?? 1
    : loadedPdfPages ?? pptPdfInfo?.totalSlides ?? 1;

  // Lock body scroll, trap focus inside modal, support Esc / ArrowLeft / ArrowRight
  useEffect(() => {
    if (!target) return;
    const prevOverflow = document.body.style.overflow;
    const prevActive = document.activeElement as HTMLElement | null;
    document.body.style.overflow = 'hidden';
    window.setTimeout(() => modalRef.current?.focus(), 20);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key === 'Tab' && modalRef.current) {
        const focusables = modalRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), a[href], input:not([disabled]), [tabindex]:not([tabindex="-1"])',
        );
        if (focusables.length > 0) {
          const first = focusables[0];
          const last = focusables[focusables.length - 1];
          if (e.shiftKey && document.activeElement === first) {
            e.preventDefault();
            last.focus();
          } else if (!e.shiftKey && document.activeElement === last) {
            e.preventDefault();
            first.focus();
          }
        }
        return;
      }
      const el = e.target as HTMLElement | null;
      if (el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA')) return;
      if ((isPpt || isPdf) && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
        e.preventDefault();
        setActiveSlideNum((prev) => {
          const next = Math.max(1, Math.min(totalSlides, prev + (e.key === 'ArrowRight' ? 1 : -1)));
          setSlideJumpInput(String(next));
          return next;
        });
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
      prevActive?.focus?.();
    };
  }, [target, onClose, isPpt, isPdf, totalSlides]);

  const textbookSlice = useMemo(() => {
    if (!target || target.kind !== 'textbook' || !corpus) return null;
    const baseIdx = corpus.findIndex((r) => r.id === target.corpusId);
    if (baseIdx === -1) return null;
    const baseDoc = corpus[baseIdx].docFile;
    const docRecords = corpus.filter((r) => r.docFile === baseDoc);
    const baseLocalIdx = docRecords.findIndex((r) => r.id === target.corpusId);
    if (baseLocalIdx === -1) return null;

    const curIdx = Math.max(0, Math.min(docRecords.length - 1, baseLocalIdx + stepOffset));
    const current = docRecords[curIdx];
    const start = Math.max(0, curIdx - 4);
    const end = Math.min(docRecords.length, curIdx + 5);
    return {
      current,
      neighbors: docRecords.slice(start, end),
      canPrev: curIdx > 0,
      canNext: curIdx < docRecords.length - 1,
    };
  }, [target, corpus, stepOffset]);

  const activeSlideTextRec = useMemo(() => {
    if (!resolvedPptBase || !pptCorpus) return null;
    return (
      pptCorpus.find(
        (r) => r.docFile === resolvedPptBase.docFile && r.slideNum === activeSlideNum,
      ) ?? null
    );
  }, [resolvedPptBase, pptCorpus, activeSlideNum]);

  const activeNotePageRec = useMemo(() => {
    if (!target || target.kind !== 'pdf' || !target.docKey || !notesCorpus) return null;
    return (
      notesCorpus.find((r) => r.docKey === target.docKey && r.pageNum === activeSlideNum) ?? null
    );
  }, [target, notesCorpus, activeSlideNum]);

  if (!target) return null;

  const setSlideSafe = (nextPage: number) => {
    const clamped = Math.max(1, Math.min(totalSlides, nextPage));
    setActiveSlideNum(clamped);
    setSlideJumpInput(String(clamped));
  };

  const handleCopy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  const pageTextContent = isPpt
    ? activeSlideTextRec?.text ?? ''
    : isPdf
      ? activeNotePageRec?.text ?? ''
      : '';

  const pageTextMeta = isPpt && activeSlideTextRec
    ? `${activeSlideTextRec.docFile} · 第 ${activeSlideTextRec.slideNum} 页`
    : isPdf && activeNotePageRec
      ? `${activeNotePageRec.docLabel} · 第 ${activeNotePageRec.pageNum} 页`
      : '';

  const openNewTabHref = isPpt && pptPdfInfo
    ? `${baseUrl}${pptPdfInfo.pdfUrl}#page=${activeSlideNum}`
    : isPdf
      ? `${baseUrl}${target.pdfUrl}#page=${activeSlideNum}`
      : undefined;

  const downloadHref = isPpt && resolvedPptBase
    ? `${baseUrl}${resolvedPptBase.materialUrl}`
    : isPdf
      ? `${baseUrl}${target.downloadUrl ?? target.pdfUrl}`
      : isTextbook && textbookSlice
        ? `${baseUrl}materials/textbook/${textbookSlice.current.docFile}`
        : undefined;

  const downloadFileName = isPpt && resolvedPptBase
    ? resolvedPptBase.docFile
    : isPdf
      ? target.downloadName ?? `${target.title}.pdf`
      : isTextbook && textbookSlice
        ? textbookSlice.current.docFile
        : undefined;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={
        isPpt
          ? 'PPT 原版幻灯片预览'
          : isPdf
            ? `${target.title} 预览`
            : '教材 Word 原文上下文'
      }
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="viewer-modal" ref={modalRef} tabIndex={-1}>
        <header className="viewer-modal__head">
          <div className="viewer-modal__title-wrap">
            {isPpt ? (
              <Presentation size={18} className="viewer-modal__icon" aria-hidden="true" />
            ) : isPdf ? (
              <FileText size={18} className="viewer-modal__icon" aria-hidden="true" />
            ) : (
              <BookOpen size={18} className="viewer-modal__icon" aria-hidden="true" />
            )}
            <div className="viewer-modal__title-block">
              <strong className="viewer-modal__title">
                {isPpt
                  ? pptPdfInfo?.displayName ?? 'PPT 原版幻灯片'
                  : isPdf
                    ? target.title
                    : '教材原文上下文'}
              </strong>
              {isTextbook && textbookSlice && (
                <span className="viewer-modal__sub">
                  {textbookSlice.current.docFile} · {textbookSlice.current.chapter} ·{' '}
                  {textbookSlice.current.page}
                </span>
              )}
              {(isPpt || isPdf) && (
                <span className="viewer-modal__sub num">
                  {isPpt ? resolvedPptBase?.docFile : target.subtitle} · ← / → 翻页
                </span>
              )}
            </div>
          </div>

          <div className="viewer-modal__controls">
            {(isPpt || isPdf) && (
              <>
                <div className="viewer-pager">
                  <button
                    type="button"
                    className="icon-btn icon-btn--sm"
                    disabled={activeSlideNum <= 1}
                    aria-label="上一页"
                    title="上一页 (←)"
                    onClick={() => setSlideSafe(activeSlideNum - 1)}
                  >
                    <ArrowLeft size={15} aria-hidden="true" />
                  </button>
                  <form
                    className="slide-jump-form"
                    onSubmit={(e) => {
                      e.preventDefault();
                      const n = parseInt(slideJumpInput, 10);
                      if (!Number.isNaN(n)) setSlideSafe(n);
                    }}
                  >
                    <input
                      type="number"
                      min={1}
                      max={totalSlides}
                      className="slide-jump-input num"
                      aria-label="输入页码跳转"
                      value={slideJumpInput}
                      onChange={(e) => setSlideJumpInput(e.target.value)}
                    />
                    <span className="slide-jump-total num">/ {totalSlides}</span>
                  </form>
                  <button
                    type="button"
                    className="icon-btn icon-btn--sm"
                    disabled={activeSlideNum >= totalSlides}
                    aria-label="下一页"
                    title="下一页 (→)"
                    onClick={() => setSlideSafe(activeSlideNum + 1)}
                  >
                    <ArrowRight size={15} aria-hidden="true" />
                  </button>
                </div>

                <div className="segmented segmented--sm" role="group" aria-label="页面缩放">
                  {[1, 1.5, 2].map((z) => (
                    <button
                      key={z}
                      type="button"
                      className="segmented__btn"
                      aria-pressed={pdfZoom === z}
                      onClick={() => setPdfZoom(z)}
                    >
                      {z === 1 ? '适宽' : `${z}×`}
                    </button>
                  ))}
                </div>
              </>
            )}

            {pageTextContent && (
              <button
                type="button"
                className="btn btn--ghost btn--sm"
                aria-pressed={textPanelOpen}
                onClick={() => setTextPanelOpen((v) => !v)}
                title={textPanelOpen ? '收起本页文字侧栏' : '展开本页文字侧栏'}
              >
                {textPanelOpen ? (
                  <PanelRightClose size={15} aria-hidden="true" />
                ) : (
                  <PanelRightOpen size={15} aria-hidden="true" />
                )}
                <span>本页文字</span>
              </button>
            )}

            {openNewTabHref && (
              <a
                className="icon-btn icon-btn--sm"
                href={openNewTabHref}
                target="_blank"
                rel="noreferrer"
                aria-label="新窗口打开"
                title="新窗口打开"
              >
                <ExternalLink size={15} aria-hidden="true" />
              </a>
            )}

            {downloadHref && (
              <a
                className="btn btn--primary btn--sm"
                href={downloadHref}
                download={downloadFileName}
              >
                <Download size={14} aria-hidden="true" />
                <span>下载原件</span>
              </a>
            )}

            <button
              type="button"
              className="icon-btn"
              onClick={onClose}
              aria-label="关闭文档预览 (Esc)"
              title="关闭 (Esc)"
            >
              <X size={18} aria-hidden="true" />
            </button>
          </div>
        </header>

        {/* Body */}
        {isTextbook ? (
          <div className="viewer-modal__textbook">
            {corpusLoading && <SkeletonCards count={4} label="正在加载教材原文上下文" />}

            {!corpusLoading && corpusError && (
              <div className="callout callout--error">
                <div className="callout__body">
                  <p>无法加载教材原文语料：{corpusError}</p>
                  <button
                    type="button"
                    className="btn btn--secondary btn--sm"
                    style={{ marginTop: '8px' }}
                    onClick={onRetryCorpus}
                  >
                    重新加载
                  </button>
                </div>
              </div>
            )}

            {!corpusLoading && !corpusError && !textbookSlice && (
              <p className="section-hint">未在教材语料库中找到定位标识 {target.corpusId}。</p>
            )}

            {!corpusLoading && !corpusError && textbookSlice && (
              <>
                <div className="viewer-textbook-bar">
                  <div className="btn-group">
                    <button
                      type="button"
                      className="btn btn--secondary btn--sm"
                      disabled={!textbookSlice.canPrev}
                      onClick={() => setStepOffset((s) => s - 3)}
                    >
                      <ArrowLeft size={14} aria-hidden="true" />
                      <span>向上翻段</span>
                    </button>
                    <button
                      type="button"
                      className="btn btn--secondary btn--sm"
                      disabled={!textbookSlice.canNext}
                      onClick={() => setStepOffset((s) => s + 3)}
                    >
                      <span>向下翻段</span>
                      <ArrowRight size={14} aria-hidden="true" />
                    </button>
                    {stepOffset !== 0 && (
                      <button
                        type="button"
                        className="btn btn--ghost btn--sm"
                        onClick={() => setStepOffset(0)}
                      >
                        回到定位段
                      </button>
                    )}
                  </div>

                  <div className="btn-group">
                    <code className="inline-code">{textbookSlice.current.searchPrefix}</code>
                    <button
                      type="button"
                      className="btn btn--secondary btn--sm"
                      onClick={() => handleCopy(textbookSlice.current.searchPrefix)}
                    >
                      {copied ? <Check size={14} /> : <Copy size={14} />}
                      <span>{copied ? '已复制段首' : '复制段首'}</span>
                    </button>
                  </div>
                </div>

                <div className="context-para-list">
                  {textbookSlice.neighbors.map((rec) => {
                    const isTarget = rec.id === textbookSlice.current.id;
                    return (
                      <div
                        key={rec.id}
                        className={isTarget ? 'context-para context-para--target' : 'context-para'}
                      >
                        <div className="context-para__meta num">
                          第 {rec.paraIndex} 段 · {rec.page} · {rec.section || rec.chapter}
                          {isTarget ? ' · 当前定位段' : ''}
                        </div>
                        <div className="textbook-quote-body">
                          <HighlightedText
                            text={rec.text}
                            highlight={isTarget ? target.highlight : undefined}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </>
            )}
          </div>
        ) : (
          <div className={textPanelOpen && pageTextContent ? 'viewer-modal__split' : 'viewer-modal__single'}>
            <div className="viewer-modal__canvas">
              {isPpt && pptLoading && !resolvedPptBase && (
                <SkeletonCards count={2} label="正在加载 PPT 索引" />
              )}
              {isPpt && !pptLoading && pptError && !resolvedPptBase && (
                <div className="callout callout--error">
                  <div className="callout__body">
                    <p>无法加载 PPT 定位索引：{pptError}</p>
                    <button type="button" className="btn btn--secondary btn--sm" onClick={onRetryPpt}>
                      重新加载
                    </button>
                  </div>
                </div>
              )}
              {isPpt && pptPdfInfo && (
                <PdfSlideCanvas
                  pdfUrl={`${baseUrl}${pptPdfInfo.pdfUrl}`}
                  pageNum={activeSlideNum}
                  zoom={pdfZoom}
                  onLoadedPageCount={setLoadedPdfPages}
                />
              )}
              {isPdf && (
                <PdfSlideCanvas
                  pdfUrl={`${baseUrl}${target.pdfUrl}`}
                  pageNum={activeSlideNum}
                  zoom={pdfZoom}
                  onLoadedPageCount={setLoadedPdfPages}
                />
              )}
            </div>

            {textPanelOpen && pageTextContent && (
              <aside className="viewer-modal__side" aria-label="本页可复制文字">
                <div className="viewer-modal__side-head">
                  <div>
                    <strong>本页文字</strong>
                    {pageTextMeta && <span className="viewer-modal__side-meta">{pageTextMeta}</span>}
                  </div>
                  <button
                    type="button"
                    className="btn btn--secondary btn--xs"
                    onClick={() => handleCopy(pageTextContent)}
                  >
                    {copied ? <Check size={13} /> : <Copy size={13} />}
                    <span>{copied ? '已复制' : '复制'}</span>
                  </button>
                </div>
                <p className="viewer-modal__side-text">
                  <HighlightedText text={pageTextContent} highlight={target.highlight} />
                </p>
              </aside>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
