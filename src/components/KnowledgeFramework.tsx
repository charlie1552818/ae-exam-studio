import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  Award,
  BookOpen,
  ChevronDown,
  ClipboardCheck,
  Clock,
  Download,
  ExternalLink,
  FileArchive,
  FileText,
  Image as ImageIcon,
  Layers,
  Lock,
  Network,
  Play,
  Presentation,
  Printer,
  Search,
  Target,
  Trash2,
  X,
  Zap,
} from 'lucide-react';
import type {
  Chapter,
  ContextDrawerTarget,
  MaterialsManifest,
  MockExamDataset,
  MockPracticeState,
  UserAnnotationState,
} from '../types';
import type { StudyCardSummary, StudyProblemSummary } from '../data/studyIndex.generated';
import { RENDERED_CHAPTER_BLUEPRINTS } from '../data/blueprintHtml.generated';
import { formatRelativeTime } from '../utils/resumeStore';
import type { ResumeState } from '../utils/resumeStore';
import { stripMarkdownPlain } from '../utils/markdownPlain';
import { RichInline } from './RichExamContent';
import { InteractiveMindMapStage } from './InteractiveMindMapStage';
import {
  EmptyState,
  resolvePaperCategory,
  ScrollStrip,
  SkeletonCards,
  UsageTipPopover,
} from './UiPrimitives';

type PdfOpenTarget = Extract<ContextDrawerTarget, { kind: 'pdf' }>;

interface MindMapItem {
  id: string;
  label: string;
  file: string;
  chapterId: string;
  caption: string;
}

const MIND_MAPS: MindMapItem[] = [
  {
    id: 'overview',
    label: '全书总纲',
    file: 'overview-mindmap.svg',
    chapterId: 'all',
    caption: '《模拟电子技术》（夏益民/杨健）第 1–9 章核心知识框架全景（纯矢量 SVG 绘制）',
  },
  {
    id: 'ch1',
    label: '第1章 二极管',
    file: 'ch1-mindmap.svg',
    chapterId: 'ch1',
    caption: '第 1 章：本征/杂质半导体、PN 结单向导电性、伏安特性与四大模型、限幅/稳压管电路',
  },
  {
    id: 'ch2',
    label: '第2章 三极管放大',
    file: 'ch2-mindmap.svg',
    chapterId: 'ch2',
    caption: '第 2 章：BJT 三区判别、基本共射 Q 点与失真、微变等效法、分压稳 Q 点、共射/共集/共基与频响',
  },
  {
    id: 'ch3',
    label: '第3章 场效应管',
    file: 'ch3-mindmap.svg',
    chapterId: 'ch3',
    caption: '第 3 章：JFET 与增强型/耗尽型 MOSFET、转移曲线速辨、自给/分压偏置、共源与共漏放大',
  },
  {
    id: 'ch4',
    label: '第4章 差分与运放',
    file: 'ch4-mindmap.svg',
    chapterId: 'ch4',
    caption: '第 4 章：集成运放四级架构、零漂抑制、长尾/恒流源差分放大、四种接法 $A_{ud}$/$A_{uc}$/$K_{\\mathrm{CMR}}$ 与电流源',
  },
  {
    id: 'ch5',
    label: '第5章 负反馈',
    file: 'ch5-mindmap.svg',
    chapterId: 'ch5',
    caption: '第 5 章：瞬时极性法、电压/电流与串/并联判别、深度负反馈估算 $\\dot{A}_{uf}\\approx 1/F$、阻抗变化规律与自激消振',
  },
  {
    id: 'ch6',
    label: '第6章 运放应用',
    file: 'ch6-mindmap.svg',
    chapterId: 'ch6',
    caption: '第 6 章：反相/同相比例、加减积分微分线性运算、低/高/带通/带阻有源滤波、单限与滞回比较器',
  },
  {
    id: 'ch7',
    label: '第7章 波形发生',
    file: 'ch7-mindmap.svg',
    chapterId: 'ch7',
    caption: '第 7 章：正弦波巴克豪森起振条件、RC 桥式与 LC 三点式「射同基反」、石英晶振、矩形/三角/锯齿波',
  },
  {
    id: 'ch8',
    label: '第8章 功率放大',
    file: 'ch8-mindmap.svg',
    chapterId: 'ch8',
    caption: '第 8 章：甲/乙/甲乙类效率与交越失真、双电源 OCL 与 OTL 最大输出功率、$0.2\\,P_{om}$ 单管管耗与 $2\\,V_{CC}$ 选管',
  },
  {
    id: 'ch9',
    label: '第9章 直流电源',
    file: 'ch9-mindmap.svg',
    chapterId: 'ch9',
    caption: '第 9 章：单相桥式整流（$0.9\\,U_2$）、电容滤波（$1.2\\,U_2$ / 反压 $\\sqrt{2}\\,U_2$）、串联稳压电源范围与 78/79 三端稳压',
  },
];

const AMP_COMPARE_ROWS = [
  {
    config: '共射放大 (CE)',
    gain: '高且反相：$-\\beta R\'_L / r_{be}$',
    ri: '中等：$R_b \\parallel r_{be}$',
    ro: '中等：$R_c$',
    phase: '反相 ($180^\\circ$)',
    examUse: '电压电流主放大级、中间高增益级（注意饱和削底/截止削顶）',
  },
  {
    config: '共集放大 (CC / 射随)',
    gain: '略小于 $1$：$\\approx +1$',
    ri: '极大：$R_b \\parallel [r_{be}+(1+\\beta)R\'_L]$',
    ro: '极小：$R_e \\parallel [(r_{be}+R\'_s)/(1+\\beta)]$',
    phase: '同相 ($0^\\circ$)',
    examUse: '高内阻信号源配低阻负载的缓冲/输入/输出隔离级',
  },
  {
    config: '共基放大 (CB)',
    gain: '高且同相：$+\\beta R\'_L / r_{be}$',
    ri: '极小：$r_{be} / (1+\\beta)$',
    ro: '中等：$R_c$',
    phase: '同相 ($0^\\circ$)',
    examUse: '高频宽带放大、共射-共基级联消除密勒效应',
  },
  {
    config: '共源放大 (CS · FET)',
    gain: '中高反相：$-g_m(R_d \\parallel R_L)$',
    ri: '极高：$R_{g3} + R_{g1} \\parallel R_{g2}$',
    ro: '中等：$R_d \\parallel r_{ds}$',
    phase: '反相 ($180^\\circ$)',
    examUse: '高阻信号输入级（A 卷三 FET+BJT 级联前级）',
  },
  {
    config: '共漏放大 (CD · 源随)',
    gain: '略小于 $1$：$g_m R\'_L / (1+g_m R\'_L)$',
    ri: '极高',
    ro: '很小：$R_s \\parallel (1/g_m)$',
    phase: '同相 ($0^\\circ$)',
    examUse: '场效应管输出缓冲、高阻阻抗变换级',
  },
];

const FEEDBACK_COMPARE_ROWS = [
  { name: '电压串联负反馈', sample: '采样 $u_o$（短路 $u_o=0$ 消失）', compare: '异端电压求和（虚短）', rif: '增大 $\\times(1+AF)$', rof: '减小 $\\div(1+AF)$', depth: '$\\dot{A}_{uf} \\approx 1/F_{uu}$', note: '稳定输出电压，配低内阻电压源' },
  { name: '电压并联负反馈', sample: '采样 $u_o$（短路 $u_o=0$ 消失）', compare: '同点电流求和（虚断）', rif: '减小 $\\div(1+AF)$', rof: '减小 $\\div(1+AF)$', depth: '$\\dot{R}_{uf} \\approx 1/F_{iu}$', note: '稳定输出电压，配高内阻电流源' },
  { name: '电流串联负反馈', sample: '采样 $i_o$（短路 $u_o=0$ 仍在）', compare: '异端电压求和（虚短）', rif: '增大 $\\times(1+AF)$', rof: '增大 $\\times(1+AF)$', depth: '$\\dot{G}_{uf} \\approx 1/F_{ui}$', note: '稳定输出电流，配低内阻电压源' },
  { name: '电流并联负反馈', sample: '采样 $i_o$（短路 $u_o=0$ 仍在）', compare: '同点电流求和（虚断）', rif: '减小 $\\div(1+AF)$', rof: '增大 $\\times(1+AF)$', depth: '$\\dot{A}_{if} \\approx 1/F_{ii}$', note: '稳定输出电流，配高内阻电流源' },
];

interface KnowledgeFrameworkProps {
  chapters: Chapter[];
  cardIndex: StudyCardSummary[];
  problemIndex: StudyProblemSummary[];
  userState: UserAnnotationState;
  mockPractice: MockPracticeState;
  mockDataset: MockExamDataset | null;
  resumeState: ResumeState;
  dueSrsCount: number;
  inWeChat: boolean;
  manifest: MaterialsManifest | null;
  manifestLoading: boolean;
  manifestError: string | null;
  onRetryManifest: () => void;
  onClearResume: () => void;
  onExportNotesMd: () => void;
  onSwitchView: (
    view: 'framework' | 'feedback' | 'cram' | 'knowledge' | 'problems' | 'mockbank' | 'reader',
  ) => void;
  onJumpToCard: (cardId: string) => void;
  onJumpToProblem: (problemId: string) => void;
  onJumpToChapterCards: (chapterId: string) => void;
  onJumpToChapterProblems: (chapterId: string) => void;
  onJumpToChapterQuiz: (chapterId: string) => void;
  onJumpToPaper: (paperId: number, questionIdx?: number) => void;
  onJumpToTeacherFocus: (
    mode?: 'core23' | 'related_calc' | 'related_obj' | 'related_all',
  ) => void;
  onJumpToTeacherCompose: () => void;
  onJumpToSrsReview: () => void;
  onJumpToReaderDoc: (docFile: string, isPpt: boolean) => void;
  onOpenPptRef: (docFile: string, slideNum: number) => void;
  onOpenPdf: (target: PdfOpenTarget) => void;
}

export function KnowledgeFramework({
  chapters,
  cardIndex,
  problemIndex,
  userState,
  mockPractice,
  mockDataset,
  resumeState,
  dueSrsCount,
  inWeChat,
  manifest,
  manifestLoading,
  manifestError,
  onRetryManifest,
  onClearResume,
  onExportNotesMd,
  onSwitchView,
  onJumpToCard,
  onJumpToProblem,
  onJumpToChapterCards,
  onJumpToChapterProblems,
  onJumpToChapterQuiz,
  onJumpToPaper,
  onJumpToTeacherFocus,
  onJumpToTeacherCompose,
  onJumpToSrsReview,
  onJumpToReaderDoc,
  onOpenPptRef,
  onOpenPdf,
}: KnowledgeFrameworkProps) {
  const [activeMapId, setActiveMapId] = useState<string>('overview');
  const [matCategory, setMatCategory] = useState<string>('all');
  const [matQuery, setMatQuery] = useState<string>('');
  const [showCollectionDetails, setShowCollectionDetails] = useState(false);
  const [previewImgUrl, setPreviewImgUrl] = useState<{ url: string; title: string } | null>(null);
  const baseUrl = import.meta.env.BASE_URL;

  const totalPapersCount = mockDataset?.papers.length ?? 65;
  const totalQuestionsCount = mockDataset?.summary.totalQuestions ?? 1200;
  const gdutRealPapers = useMemo(
    () => (mockDataset?.papers ?? []).filter((p) => resolvePaperCategory(p) === 'gdut_real'),
    [mockDataset],
  );

  const activeMap = MIND_MAPS.find((m) => m.id === activeMapId) ?? MIND_MAPS[0];

  const categories = useMemo(() => {
    if (!manifest) return [];
    const counts: Record<string, number> = {};
    manifest.files.forEach((f) => {
      counts[f.category] = (counts[f.category] ?? 0) + 1;
    });
    return Object.entries(counts);
  }, [manifest]);

  const filteredFiles = useMemo(() => {
    if (!manifest) return [];
    const q = matQuery.trim().toLowerCase();
    return manifest.files.filter((f) => {
      if (matCategory !== 'all' && f.category !== matCategory) return false;
      if (!q) return true;
      return (
        f.title.toLowerCase().includes(q) ||
        f.fileName.toLowerCase().includes(q) ||
        f.note.toLowerCase().includes(q)
      );
    });
  }, [manifest, matCategory, matQuery]);

  const chapterStats = useMemo(() => {
    const map: Record<string, { cards: number; problems: number }> = {};
    chapters.forEach((ch) => {
      map[ch.id] = {
        cards: cardIndex.filter((c) => c.chapterId === ch.id).length,
        problems: problemIndex.filter((p) => p.chapterId === ch.id).length,
      };
    });
    return map;
  }, [chapters, cardIndex, problemIndex]);

  const chapterMasteryRows = useMemo(() => {
    const subs = mockPractice.paperSubmissions;
    const latestQuizAcc = subs.length > 0 ? subs[0].accuracyPct : null;
    const rows = chapters.map((ch) => {
      const chCards = cardIndex.filter((c) => c.chapterId === ch.id);
      let anchorsTotal = 0;
      let anchorsDone = 0;
      for (const c of chCards) {
        anchorsTotal += c.anchorCount;
        for (let idx = 0; idx < c.anchorCount; idx += 1) {
          if (userState.checkedIds[`${c.id}-a-${idx}`]) anchorsDone += 1;
        }
      }
      const cardPct = anchorsTotal > 0 ? Math.round((anchorsDone / anchorsTotal) * 100) : 0;

      const chProbs = problemIndex.filter((p) => p.chapterId === ch.id);
      const probsDone = chProbs.filter((p) => Boolean(userState.solvedProblems[p.id])).length;
      const probPct = chProbs.length > 0 ? Math.round((probsDone / chProbs.length) * 100) : null;

      const chTitleShort = ch.title.slice(0, 2);
      const chSubs = subs.filter(
        (s) =>
          s.paperTitle?.includes(`第${ch.num}章`) ||
          s.paperTitle?.includes(chTitleShort) ||
          s.paperTitle?.toLowerCase().includes(ch.id),
      );
      const quizPct =
        chSubs.length > 0
          ? Math.round(chSubs.reduce((sum, s) => sum + s.accuracyPct, 0) / chSubs.length)
          : null;

      const parts = [cardPct];
      if (probPct !== null) parts.push(probPct);
      if (quizPct !== null) parts.push(quizPct);
      const overallPct = Math.round(parts.reduce((a, b) => a + b, 0) / parts.length);
      const started = anchorsDone > 0 || probsDone > 0 || quizPct !== null;

      let weakestKind: 'cards' | 'problems' | 'quiz' = 'cards';
      let weakestLabel = '补强考点卡';
      if (probPct !== null && probPct <= cardPct) {
        weakestKind = 'problems';
        weakestLabel = '练本章真题';
      } else if (quizPct !== null && quizPct < 80) {
        weakestKind = 'quiz';
        weakestLabel = '刷本章客观题';
      } else if (cardPct === 100 && (probPct === null || probPct === 100)) {
        weakestKind = 'quiz';
        weakestLabel = '冲刺章节刷题';
      }

      return {
        ch,
        anchorsDone,
        anchorsTotal,
        cardPct,
        probsDone,
        probsTotal: chProbs.length,
        probPct,
        quizPct: quizPct ?? latestQuizAcc,
        hasDirectQuiz: quizPct !== null,
        started,
        overallPct,
        weakestKind,
        weakestLabel,
      };
    });

    const anyStarted = rows.some((r) => r.started);
    if (anyStarted) {
      return [...rows].sort((a, b) => a.overallPct - b.overallPct || a.ch.num - b.ch.num);
    }
    return rows;
  }, [chapters, cardIndex, problemIndex, userState, mockPractice.paperSubmissions]);

  const hasAnyMasteryData = useMemo(
    () => chapterMasteryRows.some((r) => r.started),
    [chapterMasteryRows],
  );

  const hasResume = Boolean(
    resumeState.knowledgeCardId || resumeState.problemId || resumeState.paperId || dueSrsCount > 0,
  );
  const resumeRelTime = formatRelativeTime(resumeState.updatedAt);

  return (
    <div className="framework-page">
      {/* Print-only A4 Header */}
      <header className="print-only-header">
        <h1>广工《模拟电子技术》考前速查纸（A4 双栏打印版）</h1>
        <p>覆盖第 1–9 章核心公式、真题避坑、基本放大组态与负反馈四大组态速查 · 模拟电子技术工作台</p>
      </header>

      {/* Hero Panel */}
      <section className="hero-panel no-print" aria-label="模拟电子技术复习总览">
        <div className="hero-panel__top">
          <div className="hero-panel__copy">
            <div className="hero-panel__eyebrow">
              <span className="badge badge--accent">广工《模拟电子技术》期末备考工作台 · 2026秋</span>
              <div className="btn-group">
                <button
                  type="button"
                  className="btn btn--secondary btn--sm"
                  onClick={() => window.print()}
                  title="将 9 章高频公式、真题避坑与两张速查表排成 A4 双栏黑白打印版"
                >
                  <Printer size={14} aria-hidden="true" />
                  <span>打印 A4 速查纸</span>
                </button>
                <button
                  type="button"
                  className="btn btn--secondary btn--sm"
                  onClick={onExportNotesMd}
                  title="汇总导出所有考点个人笔记、已掌握打卡与错题本（Markdown）"
                >
                  <FileText size={14} aria-hidden="true" />
                  <span>导出我的笔记</span>
                </button>
                <UsageTipPopover
                  label="使用说明"
                  summary={`页面集成 10 张纯矢量思维导图、9 章考点蓝图、放大与负反馈速查表及 ${manifest?.totalFiles ?? 80} 份原始资料；顶部导航或 Ctrl/⌘ K 可直达第 5 章负反馈 30 分专项、44 节教材带读、25 道真题精讲与 ${totalPapersCount} 套试卷共 ${totalQuestionsCount} 题在线刷题。`}
                />
              </div>
            </div>
            <h1 className="hero-panel__title">导图与资料总览</h1>
            <p className="hero-panel__lead">
              汇聚广工历年真题卷、大学期末模拟试题集、雨课堂 2026 秋全部课堂与实验 PPT、夏益民与杨健教材全 9 章全文和课后习题及第 5 章负反馈 30 分专项，共 {totalPapersCount} 套试卷、{totalQuestionsCount} 道在线刷题库。
            </p>
            <button
              type="button"
              className="btn btn--ghost btn--xs hero-expander-btn"
              aria-expanded={showCollectionDetails}
              onClick={() => setShowCollectionDetails((v) => !v)}
            >
              <span>{showCollectionDetails ? '收起收录详情' : '查看收录详情'}</span>
              <ChevronDown
                size={14}
                aria-hidden="true"
                style={{
                  transform: showCollectionDetails ? 'rotate(180deg)' : 'none',
                  transition: 'transform 160ms var(--ease-out)',
                }}
              />
            </button>
            {showCollectionDetails && (
              <p className="hero-panel__details">
                完整收录 2025 年 L25 期末总复习 PPT 全部 16 页、杨健老师雨课堂全部 14 节课堂讲义 278 页、4 个实验课件 34 页与 7 份专题拓展 PPT 149 页，共 26 份课件 477 页全部完成中文 OCR 索引、站内 PDF 逐页预览及逐页例题提取；配套夏益民与杨健《模拟电子技术》第 1 至 9 章教材全文 4,531 段含 LaTeX 公式与全部课后习题、历年期末真题与模拟卷解析、实验指导书、课堂笔记与错题日志，结合 10 张矢量思维导图、交互电路实验台与全部 {totalPapersCount} 套共 {totalQuestionsCount} 题循环刷题试卷。
              </p>
            )}
          </div>
        </div>

        <div className="kpi-grid" aria-label="资料统计">
          <div className="kpi-tile">
            <span className="kpi-tile__icon kpi-tile__icon--accent" aria-hidden="true">
              <Network size={18} />
            </span>
            <div className="kpi-tile__body">
              <span className="kpi-tile__val num">10</span>
              <span className="kpi-tile__label">矢量思维导图</span>
            </div>
          </div>
          <div className="kpi-tile">
            <span className="kpi-tile__icon kpi-tile__icon--success" aria-hidden="true">
              <Layers size={18} />
            </span>
            <div className="kpi-tile__body">
              <span className="kpi-tile__val num">{totalQuestionsCount}</span>
              <span className="kpi-tile__label">道题 · 共 {totalPapersCount} 套试卷</span>
            </div>
          </div>
          <div className="kpi-tile">
            <span className="kpi-tile__icon kpi-tile__icon--info" aria-hidden="true">
              <Presentation size={18} />
            </span>
            <div className="kpi-tile__body">
              <span className="kpi-tile__val num">{manifest?.pptSlidesIndexed ?? 477}</span>
              <span className="kpi-tile__label">页雨课堂与专题 PPT</span>
            </div>
          </div>
          <div className="kpi-tile">
            <span className="kpi-tile__icon kpi-tile__icon--warn" aria-hidden="true">
              <FileArchive size={18} />
            </span>
            <div className="kpi-tile__body">
              <span className="kpi-tile__val num">{manifest?.totalFiles ?? 50}</span>
              <span className="kpi-tile__label">份可查可下资料</span>
            </div>
          </div>
        </div>
      </section>

      {/* Teacher-Emphasized 23 Problems + Related Exam-Style Topics Spotlight */}
      <section className="fb-home-spotlight tf-home-spotlight no-print" aria-label="老师强调23题与高度相关题专题入口">
        <div className="fb-home-spotlight__left">
          <span className="fb-home-spotlight__stamp" aria-hidden="true">23题</span>
          <div>
            <h2 className="fb-home-spotlight__title">老师专门强调 23 题 · 同风格高度相关题 112 题双专题</h2>
            <p className="fb-home-spotlight__desc">
              独立整理 2-6 至 2-10、3-7、3-10、3-12、4-5、4-7、4-9、5-4、5-5、5-7 至 5-9、6-7、6-13、6-16、7-4、7-6、7-10、7-13 共 23 道考前重点题，配套 49 道同风格大题、63 道同考点客观题与最新考场 100 分模拟组卷：填空题 15 空 15 分、选择题 10 题 20 分、计算题 4 题 65 分。
            </p>
          </div>
        </div>
        <div className="fb-home-spotlight__actions">
          <button
            type="button"
            className="btn btn--primary btn--sm"
            onClick={() => onJumpToTeacherFocus('core23')}
          >
            <Award size={14} aria-hidden="true" />
            <span>刷老师强调 23 题</span>
          </button>
          <button
            type="button"
            className="btn btn--secondary btn--sm"
            onClick={() => onJumpToTeacherFocus('related_all')}
          >
            <Play size={14} aria-hidden="true" />
            <span>刷 112 道高度相关题</span>
          </button>
          <button
            type="button"
            className="btn btn--secondary btn--sm"
            onClick={onJumpToTeacherCompose}
          >
            <Layers size={14} aria-hidden="true" />
            <span>按此风格组 100 分卷</span>
          </button>
        </div>
      </section>

      {/* High-Weight Chapter 5 Negative Feedback 30-Point Spotlight */}
      <section className="fb-home-spotlight no-print" aria-label="第5章负反馈30分专项攻坚入口">
        <div className="fb-home-spotlight__left">
          <span className="fb-home-spotlight__stamp" aria-hidden="true">30分</span>
          <div>
            <h2 className="fb-home-spotlight__title">高权重攻坚 · 第 5 章「负反馈」期末 30/100 分专项工作台</h2>
            <p className="fb-home-spotlight__desc">
              专为期末占 30 分的负反馈章节打造：含 30 分题型配比地图、四步零失误判别 SOP、8 张矢量电路交互判别闯关、深度负反馈实时验算器，以及 3 套专项卷（含 1:1 复刻 30 分考场模拟卷）共 108 道负反馈题！
            </p>
          </div>
        </div>
        <div className="fb-home-spotlight__actions">
          <button
            type="button"
            className="btn btn--primary btn--sm"
            onClick={() => onSwitchView('feedback')}
          >
            <Target size={14} aria-hidden="true" />
            <span>进入负反馈 30 分专项</span>
          </button>
          <button
            type="button"
            className="btn btn--secondary btn--sm"
            onClick={() => onJumpToPaper(29)}
          >
            <Play size={14} aria-hidden="true" />
            <span>直接开考 30 分全真模拟卷</span>
          </button>
          <button
            type="button"
            className="btn btn--secondary btn--sm"
            onClick={() => onSwitchView('cram')}
            title="127 项考前高回报死记硬背总汇：公式、单位换算、dB、二级结论、大题模板与 20 条避坑"
          >
            <Zap size={14} aria-hidden="true" />
            <span>考前必背（127 项高回报）</span>
          </button>
        </div>
      </section>

      {/* Continue Learning (继续学习) Strip */}
      {hasResume && (
        <section className="resume-strip no-print" aria-label="继续上次学习">
          <div className="resume-strip__head">
            <Clock size={15} aria-hidden="true" />
            <strong>继续学习</strong>
            {resumeRelTime && <span className="resume-strip__time">{resumeRelTime}</span>}
          </div>
          <div className="resume-strip__actions">
            {dueSrsCount > 0 && (
              <button type="button" className="btn btn--primary btn--sm" onClick={onJumpToSrsReview}>
                <Play size={13} aria-hidden="true" />
                <span>今日错题待复习（{dueSrsCount} 题）</span>
              </button>
            )}
            {resumeState.paperId && (
              <button
                type="button"
                className="btn btn--secondary btn--sm"
                onClick={() => onJumpToPaper(resumeState.paperId!, resumeState.questionIdx)}
              >
                <Layers size={13} aria-hidden="true" />
                <span>
                  续刷：{resumeState.paperTitle?.slice(0, 14) ?? `套卷 ${resumeState.paperId}`} 第{' '}
                  {(resumeState.questionIdx ?? 0) + 1} 题
                  {resumeState.paperUpdatedAt
                    ? ` · ${formatRelativeTime(resumeState.paperUpdatedAt)}`
                    : ''}
                </span>
              </button>
            )}
            {resumeState.problemId && (
              <button
                type="button"
                className="btn btn--secondary btn--sm"
                onClick={() => onJumpToProblem(resumeState.problemId!)}
              >
                <ClipboardCheck size={13} aria-hidden="true" />
                <span>
                  续看真题：{stripMarkdownPlain(resumeState.problemTitle ?? '').slice(0, 14)}
                  {resumeState.problemUpdatedAt
                    ? ` · ${formatRelativeTime(resumeState.problemUpdatedAt)}`
                    : ''}
                </span>
              </button>
            )}
            {resumeState.knowledgeCardId && (
              <button
                type="button"
                className="btn btn--secondary btn--sm"
                onClick={() => onJumpToCard(resumeState.knowledgeCardId!)}
              >
                <BookOpen size={13} aria-hidden="true" />
                <span>
                  续读考点：{stripMarkdownPlain(resumeState.knowledgeCardTitle ?? '').slice(0, 14)}
                  {resumeState.knowledgeCardUpdatedAt
                    ? ` · ${formatRelativeTime(resumeState.knowledgeCardUpdatedAt)}`
                    : ''}
                </span>
              </button>
            )}
            {(resumeState.paperId || resumeState.problemId || resumeState.knowledgeCardId) && (
              <button
                type="button"
                className="btn btn--ghost btn--xs"
                onClick={onClearResume}
                title="清除最近学习记录"
              >
                <Trash2 size={13} aria-hidden="true" />
                <span>清除</span>
              </button>
            )}
          </div>
        </section>
      )}

      {/* 4 Balanced Module Entry Cards (h3 titles, no redundant self-link card) */}
      <section className="module-grid no-print" aria-label="四大工作区模块入口">
        <a
          href="?view=knowledge"
          className="module-card"
          onClick={(e) => {
            e.preventDefault();
            onSwitchView('knowledge');
          }}
        >
          <div className="module-card__top">
            <span className="module-card__icon">
              <BookOpen size={18} aria-hidden="true" />
            </span>
            <span className="badge num">44 节 · 206 金橙色考点</span>
          </div>
          <h3 className="module-card__title">考点精读</h3>
          <p className="module-card__desc">PPT 考纲提炼与教材逐字原文双栏对照打卡</p>
          <span className="module-card__go">
            进入精读 <ArrowRight size={14} aria-hidden="true" />
          </span>
        </a>

        <a
          href="?view=problems"
          className="module-card"
          onClick={(e) => {
            e.preventDefault();
            onSwitchView('problems');
          }}
        >
          <div className="module-card__top">
            <span className="module-card__icon">
              <ClipboardCheck size={18} aria-hidden="true" />
            </span>
            <span className="badge num">25 道精讲</span>
          </div>
          <h3 className="module-card__title">真题精讲</h3>
          <p className="module-card__desc">分步推导、8 个交互电路实验图解与考场满分答案</p>
          <span className="module-card__go">
            看真题精讲 <ArrowRight size={14} aria-hidden="true" />
          </span>
        </a>

        <a
          href="?view=mockbank"
          className="module-card"
          onClick={(e) => {
            e.preventDefault();
            onSwitchView('mockbank');
          }}
        >
          <div className="module-card__top">
            <span className="module-card__icon">
              <Layers size={18} aria-hidden="true" />
            </span>
            <span className="badge num">{totalPapersCount} 卷 · {totalQuestionsCount} 题</span>
          </div>
          <h3 className="module-card__title">在线刷题</h3>
          <p className="module-card__desc">按广工真题、模拟卷、雨课堂作业与章节自由选卷，即时判分与错题复习</p>
          <span className="module-card__go">
            开始刷题 <ArrowRight size={14} aria-hidden="true" />
          </span>
        </a>

        <a
          href="?view=reader"
          className="module-card"
          onClick={(e) => {
            e.preventDefault();
            onSwitchView('reader');
          }}
        >
          <div className="module-card__top">
            <span className="module-card__icon">
              <Search size={18} aria-hidden="true" />
            </span>
            <span className="badge num">5,219 单元</span>
          </div>
          <h3 className="module-card__title">全文检索</h3>
          <p className="module-card__desc">快速搜索 9 章教材 Word、477 页 PPT 与 211 页真题笔记</p>
          <span className="module-card__go">
            打开检索 <ArrowRight size={14} aria-hidden="true" />
          </span>
        </a>
      </section>

      {/* Quick Start Shortcuts + Resource Links */}
      <section className="quick-start-panel no-print" aria-label="快速开始">
        <div className="quick-start-panel__head">
          <h2 className="section-label">快速开始</h2>
          <span className="section-hint">一键进入高频真题、核心负反馈/放大专项与雨课堂实验题库</span>
        </div>

        <div className="shortcut-grid">
          <button
            type="button"
            className="shortcut-card"
            onClick={() => onJumpToPaper(68)}
          >
            <div className="shortcut-card__top">
              <span className="badge badge--accent">2025 总复习 PPT · 专门入口</span>
              <ArrowUpRight size={15} className="shortcut-card__arrow" aria-hidden="true" />
            </div>
            <strong className="shortcut-card__title">2025 年 L25 期末总复习 PPT 全 16 页逐页精讲</strong>
            <span className="shortcut-card__meta num">
              16 页高清原页 · 逐页批注与完整分步解答 · 物理量配图与实验台
            </span>
          </button>
          {gdutRealPapers.length > 0 ? (
            gdutRealPapers.slice(0, 8).map((p) => (
              <button
                key={p.id}
                type="button"
                className="shortcut-card"
                onClick={() => onJumpToPaper(p.id)}
              >
                <div className="shortcut-card__top">
                  <span className="badge badge--accent">广工真题 · 套卷 {p.id}</span>
                  <ArrowUpRight size={15} className="shortcut-card__arrow" aria-hidden="true" />
                </div>
                <strong className="shortcut-card__title">{p.title}</strong>
                <span className="shortcut-card__meta num">
                  {p.questionCount} 题 · {p.totalScore} 分 · {p.typeSummary}
                </span>
              </button>
            ))
          ) : (
            <>
              <button type="button" className="shortcut-card" onClick={() => onJumpToPaper(1)}>
                <div className="shortcut-card__top">
                  <span className="badge badge--accent">期末真题</span>
                  <ArrowUpRight size={15} className="shortcut-card__arrow" aria-hidden="true" />
                </div>
                <strong className="shortcut-card__title">模拟电子技术期末综合真题卷</strong>
                <span className="shortcut-card__meta num">22 题 · 选择 / 填空 / 综合大题</span>
              </button>

              <button type="button" className="shortcut-card" onClick={() => onJumpToPaper(2)}>
                <div className="shortcut-card__top">
                  <span className="badge badge--accent">A卷真题</span>
                  <ArrowUpRight size={15} className="shortcut-card__arrow" aria-hidden="true" />
                </div>
                <strong className="shortcut-card__title">模拟电子技术基础 A 卷九大题</strong>
                <span className="shortcut-card__meta num">9 大题 · 全九章典型综合计算</span>
              </button>
            </>
          )}
        </div>

        <div className="quick-resources-row" aria-label="常用原件直达">
          <button
            type="button"
            className="btn btn--primary btn--sm"
            onClick={() => onOpenPptRef('L25_Review_2025_01.pdf', 1)}
          >
            <Presentation size={14} aria-hidden="true" />
            <span>2025 年 L25 总复习 PPT 原页 16 页</span>
          </button>
          <a
            className="btn btn--secondary btn--sm"
            href={`${baseUrl}materials/textbook/AE_textbook_Full.docx`}
            download="模拟电子技术_夏益民杨健_教材全文.docx"
          >
            <Download size={14} aria-hidden="true" />
            <span>夏益民/杨健教材全文 Word</span>
          </a>
          <button
            type="button"
            className="btn btn--secondary btn--sm"
            onClick={() => onOpenPptRef('L14_20261202_Sec5.3_Deep_Neg_Feedback.pptx', 1)}
          >
            <Presentation size={14} aria-hidden="true" />
            <span>雨课堂 L14 深度负反馈 PPT（29页）</span>
          </button>
          <button
            type="button"
            className="btn btn--ghost btn--sm"
            onClick={() =>
              onOpenPdf({
                kind: 'pdf',
                pdfUrl: 'materials/exams/exam-final-with-solutions.pdf',
                title: '模拟电子技术期末真题卷（含完整答案）',
                subtitle: '4 页原卷 PDF',
                pageNum: 1,
                totalPages: 4,
                docKey: 'exam-final',
              })
            }
          >
            <FileText size={14} aria-hidden="true" />
            <span>期末真题原卷 PDF</span>
          </button>
          <button
            type="button"
            className="btn btn--ghost btn--sm"
            onClick={() =>
              onOpenPdf({
                kind: 'pdf',
                pdfUrl: 'materials/exams/exam-paper1-with-answers.pdf',
                title: '模拟电子技术基础 A 卷真题及评分标准',
                subtitle: '10 页原卷与评分细则 PDF',
                pageNum: 1,
                totalPages: 10,
                docKey: 'exam-paper1',
              })
            }
          >
            <FileText size={14} aria-hidden="true" />
            <span>A卷九大题原卷 PDF</span>
          </button>
        </div>
      </section>

      {/* Section 1: 10 Pure Vector SVG Mind Maps */}
      <section id="mindmap-section" className="fw-section no-print" aria-label="全书与分章矢量思维导图">
        <div className="fw-section__head">
          <div>
            <h2 className="fw-section__title">全书与分章矢量思维导图</h2>
            <p className="fw-section__sub">
              10 张纯矢量 SVG，滚轮缩放至 800% 依然锐利，支持拖拽平移、双击定点放大与全屏查看。
            </p>
          </div>
          <span className="badge badge--accent num">10 张纯矢量 SVG</span>
        </div>

        <ScrollStrip role="tablist" ariaLabel="切换思维导图" className="fw-strip">
          {MIND_MAPS.map((m) => (
            <button
              key={m.id}
              type="button"
              role="tab"
              className={activeMapId === m.id ? 'chip chip--active' : 'chip'}
              aria-selected={activeMapId === m.id}
              onClick={() => setActiveMapId(m.id)}
            >
              {m.label}
            </button>
          ))}
        </ScrollStrip>

        <InteractiveMindMapStage
          src={`${baseUrl}mindmaps/${activeMap.file}`}
          alt={activeMap.caption}
          downloadName={activeMap.file}
          title={activeMap.label}
          subtitle={activeMap.caption}
        />

        <div className="mindmap-caption">
          <span>
            <RichInline text={activeMap.caption} />
          </span>
          {activeMap.chapterId !== 'all' && (
            <div className="btn-group">
              <button
                type="button"
                className="btn btn--ghost btn--sm"
                onClick={() => onJumpToChapterCards(activeMap.chapterId)}
              >
                <BookOpen size={14} aria-hidden="true" />
                <span>本章精读</span>
              </button>
              <button
                type="button"
                className="btn btn--ghost btn--sm"
                onClick={() => onJumpToChapterProblems(activeMap.chapterId)}
              >
                <ClipboardCheck size={14} aria-hidden="true" />
                <span>本章真题</span>
              </button>
              <button
                type="button"
                className="btn btn--primary btn--sm"
                onClick={() => onJumpToChapterQuiz(activeMap.chapterId)}
              >
                <Layers size={14} aria-hidden="true" />
                <span>本章刷题</span>
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Chapter Mastery Map (各章掌握热力图) */}
      <section className="fw-section no-print" aria-label="各章掌握度分布">
        <div className="fw-section__head">
          <div>
            <h2 className="fw-section__title">各章掌握热力图</h2>
            <p className="fw-section__sub">
              {hasAnyMasteryData
                ? '已按薄弱程度从低到高排序，优先攻克排在最前的章节。'
                : '尚未记录复习进度，推荐先从第 1 章考点卡起步，或直接刷一套期末真题卷摸底。'}
            </p>
          </div>
          {!hasAnyMasteryData && (
            <div className="btn-group">
              <button
                type="button"
                className="btn btn--primary btn--sm"
                onClick={() => onJumpToChapterCards('ch1')}
              >
                <span>从第 1 章考点卡开始</span>
                <ArrowRight size={14} aria-hidden="true" />
              </button>
              <button
                type="button"
                className="btn btn--secondary btn--sm"
                onClick={() => onJumpToPaper(1)}
              >
                <span>先刷期末真题摸底</span>
              </button>
            </div>
          )}
        </div>

        <div className="mastery-map">
          {chapterMasteryRows.map((row, idx) => {
            const tone = !row.started
              ? 'mastery-row__pct--idle'
              : row.overallPct >= 80
                ? 'mastery-row__pct--ok'
                : row.overallPct >= 40
                  ? 'mastery-row__pct--mid'
                  : 'mastery-row__pct--low';
            const isPriorityWeak = hasAnyMasteryData && idx === 0 && row.overallPct < 80;
            return (
              <div key={row.ch.id} className="mastery-row">
                <div className="mastery-row__name">
                  <div className="mastery-row__title-line">
                    <strong>
                      第{row.ch.num}章 {row.ch.title}
                    </strong>
                    {isPriorityWeak && <span className="badge badge--warning">优先补强</span>}
                  </div>
                  <span className="mastery-row__stats num">
                    考点 {row.anchorsDone}/{row.anchorsTotal}
                    {row.probsTotal > 0 ? ` · 真题 ${row.probsDone}/${row.probsTotal}` : ''}
                    {row.hasDirectQuiz && row.quizPct !== null ? ` · 刷题 ${row.quizPct}%` : ''}
                  </span>
                </div>
                <div className="mastery-row__bar-wrap">
                  <div className="mini-progress mini-progress--md">
                    <span
                      className={`mini-progress__fill ${tone}`}
                      style={{ width: row.started ? `${Math.max(4, row.overallPct)}%` : '0%' }}
                    />
                  </div>
                  <span className={`mastery-row__pct num ${tone}`}>
                    {row.started ? `${row.overallPct}%` : '未开始'}
                  </span>
                </div>
                <button
                  type="button"
                  className="btn btn--secondary btn--xs"
                  onClick={() => {
                    if (!row.started) onJumpToChapterCards(row.ch.id);
                    else if (row.weakestKind === 'cards') onJumpToChapterCards(row.ch.id);
                    else if (row.weakestKind === 'problems') onJumpToChapterProblems(row.ch.id);
                    else onJumpToChapterQuiz(row.ch.id);
                  }}
                >
                  <span>{row.started ? row.weakestLabel : '开始本章'}</span>
                  <ArrowRight size={13} aria-hidden="true" />
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Section 2: Chapter Blueprint Cards (2-column grid, build-time pre-rendered KaTeX, printable A4) */}
      <section className="fw-section print-section" aria-label="分章知识框架蓝图">
        <div className="fw-section__head">
          <div>
            <h2 className="fw-section__title">分章考点蓝图与高频公式</h2>
            <p className="fw-section__sub">
              每章汇总核心考点、必背公式与真题避坑，一键联动精读、真题、刷题、课件与教材。
            </p>
          </div>
        </div>

        <div className="blueprint-grid">
          {RENDERED_CHAPTER_BLUEPRINTS.map((bp) => {
            const ch = chapters.find((c) => c.id === bp.chapterId);
            const st = chapterStats[bp.chapterId] ?? { cards: 0, problems: 0 };
            return (
              <article key={bp.chapterId} className="blueprint-card">
                <header className="blueprint-card__head">
                  <div className="blueprint-card__title-group">
                    <span className="blueprint-card__eyebrow">{bp.layerTag}</span>
                    <h3 className="blueprint-card__title">
                      第 {ch?.num} 章 {ch?.title}
                    </h3>
                  </div>
                  <span className="badge num">
                    {st.cards} 卡 · {st.problems} 精讲
                  </span>
                </header>

                <ul className="blueprint-list">
                  {bp.sectionsHtml.map((html, idx) => (
                    <li key={idx} dangerouslySetInnerHTML={{ __html: html }} />
                  ))}
                </ul>

                <div className="blueprint-formulas">
                  <div className="blueprint-formulas__label">高频公式与速算结论</div>
                  {bp.formulasHtml.map((html, idx) => (
                    <div
                      key={idx}
                      className="blueprint-formula-line"
                      dangerouslySetInnerHTML={{ __html: html }}
                    />
                  ))}
                </div>

                <div className="callout callout--warning">
                  <AlertTriangle size={15} className="callout__icon" aria-hidden="true" />
                  <div className="callout__body">
                    <strong>真题避坑：</strong>
                    <span dangerouslySetInnerHTML={{ __html: bp.examTrapsHtml }} />
                  </div>
                </div>

                <footer className="blueprint-actions">
                  <button
                    type="button"
                    className="btn btn--ghost btn--xs"
                    onClick={() => onJumpToChapterCards(bp.chapterId)}
                  >
                    <BookOpen size={13} aria-hidden="true" />
                    <span>考纲精读</span>
                  </button>
                  {st.problems > 0 && (
                    <button
                      type="button"
                      className="btn btn--ghost btn--xs"
                      onClick={() => onJumpToChapterProblems(bp.chapterId)}
                    >
                      <ClipboardCheck size={13} aria-hidden="true" />
                      <span>真题精讲</span>
                    </button>
                  )}
                  <button
                    type="button"
                    className="btn btn--ghost btn--xs btn--ghost-accent"
                    onClick={() => onJumpToChapterQuiz(bp.chapterId)}
                  >
                    <Layers size={13} aria-hidden="true" />
                    <span>章节刷题</span>
                  </button>
                  <button
                    type="button"
                    className="btn btn--ghost btn--xs"
                    onClick={() => onOpenPptRef(bp.pptFile, 1)}
                  >
                    <Presentation size={13} aria-hidden="true" />
                    <span>看课件</span>
                  </button>
                  <button
                    type="button"
                    className="btn btn--ghost btn--xs"
                    onClick={() => onJumpToReaderDoc(bp.textbookDoc, false)}
                  >
                    <Search size={13} aria-hidden="true" />
                    <span>查教材</span>
                  </button>
                </footer>
              </article>
            );
          })}
        </div>
      </section>

      {/* Section 3: Reference Cheat-Sheet Tables (printable A4) */}
      <section className="fw-section print-section" aria-label="基本放大组态与负反馈速查表">
        <div className="fw-section__head">
          <div>
            <h2 className="fw-section__title">基本放大组态与负反馈速查表</h2>
            <p className="fw-section__sub">考前 3 分钟速览：BJT/FET 五大基本组态对比与交流负反馈四组态铁律。</p>
          </div>
          <button
            type="button"
            className="btn btn--secondary btn--sm no-print"
            onClick={() => window.print()}
          >
            <Printer size={14} aria-hidden="true" />
            <span>打印 A4 速查纸</span>
          </button>
        </div>

        <div className="table-card">
          <div className="table-card__head">
            <h3>BJT 与 FET 五大基本放大组态对比</h3>
          </div>
          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th>放大组态</th>
                  <th><RichInline text="电压增益 $A_u$" /></th>
                  <th><RichInline text="输入电阻 $R_i$" /></th>
                  <th><RichInline text="输出电阻 $R_o$" /></th>
                  <th>相位关系</th>
                  <th>高频考场应用</th>
                </tr>
              </thead>
              <tbody>
                {AMP_COMPARE_ROWS.map((r) => (
                  <tr key={r.config}>
                    <td>
                      <strong>{r.config}</strong>
                    </td>
                    <td>
                      <RichInline text={r.gain} />
                    </td>
                    <td>
                      <RichInline text={r.ri} />
                    </td>
                    <td>
                      <RichInline text={r.ro} />
                    </td>
                    <td>
                      <RichInline text={r.phase} />
                    </td>
                    <td>
                      <RichInline text={r.examUse} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="table-card" style={{ marginTop: 'var(--space-5)' }}>
          <div className="table-card__head">
            <h3>交流负反馈四大组态速查（「串大并小、压小流大」）</h3>
          </div>
          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th>负反馈组态</th>
                  <th>输出采样判定</th>
                  <th>输入比较判定</th>
                  <th><RichInline text="对 $R_i$ 影响" /></th>
                  <th><RichInline text="对 $R_o$ 影响" /></th>
                  <th>深度估算</th>
                  <th>适用场景</th>
                </tr>
              </thead>
              <tbody>
                {FEEDBACK_COMPARE_ROWS.map((r) => (
                  <tr key={r.name}>
                    <td>
                      <strong>{r.name}</strong>
                    </td>
                    <td>
                      <RichInline text={r.sample} />
                    </td>
                    <td>
                      <RichInline text={r.compare} />
                    </td>
                    <td>
                      <span className={r.rif.startsWith('增大') ? 'badge badge--success' : 'badge badge--error'}>
                        <RichInline text={r.rif} />
                      </span>
                    </td>
                    <td>
                      <span className={r.rof.startsWith('减小') ? 'badge badge--accent' : 'badge badge--warning'}>
                        <RichInline text={r.rof} />
                      </span>
                    </td>
                    <td>
                      <RichInline text={r.depth} />
                    </td>
                    <td>
                      <RichInline text={r.note} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Section 4: Full Course Materials Center */}
      <section className="fw-section no-print" aria-label="全套课程资料档案库">
        <div className="fw-section__head">
          <div>
            <h2 className="fw-section__title">资料中心</h2>
            <p className="fw-section__sub">
              全部 26 份雨课堂与专题总复习 PPT、9 章教材 Word、真题试卷、实验指导与课堂笔记均支持站内预览与原件下载。
            </p>
          </div>
          {manifest && (
            <span className="badge badge--accent num">
              {manifest.totalFiles} 份 · {manifest.totalSizeMB} MB
            </span>
          )}
        </div>

        {manifestLoading && <SkeletonCards count={6} label="正在读取资料清单…" />}
        {manifestError && (
          <div className="callout callout--error">
            <AlertTriangle size={16} className="callout__icon" aria-hidden="true" />
            <div className="callout__body">
              <p>资料清单加载失败：{manifestError}</p>
              <button
                type="button"
                className="btn btn--secondary btn--sm"
                style={{ marginTop: '8px' }}
                onClick={onRetryManifest}
              >
                重试加载
              </button>
            </div>
          </div>
        )}

        {manifest && (
          <>
            <div className="materials-toolbar">
              <ScrollStrip role="group" ariaLabel="按资料类型筛选" className="materials-toolbar__chips">
                <button
                  type="button"
                  className={matCategory === 'all' ? 'chip chip--active' : 'chip'}
                  aria-pressed={matCategory === 'all'}
                  onClick={() => setMatCategory('all')}
                >
                  全部 <span className="chip__count num">{manifest.totalFiles}</span>
                </button>
                {categories.map(([cat, cnt]) => (
                  <button
                    key={cat}
                    type="button"
                    className={matCategory === cat ? 'chip chip--active' : 'chip'}
                    aria-pressed={matCategory === cat}
                    onClick={() => setMatCategory(cat)}
                  >
                    {cat} <span className="chip__count num">{cnt}</span>
                  </button>
                ))}
              </ScrollStrip>

              <div className="search-field materials-toolbar__search">
                <Search size={15} className="search-field__icon" aria-hidden="true" />
                <input
                  type="search"
                  className="search-field__input"
                  placeholder="筛选文件名或关键词…"
                  value={matQuery}
                  onChange={(e) => setMatQuery(e.target.value)}
                />
                {matQuery && (
                  <button
                    type="button"
                    className="icon-btn icon-btn--xs"
                    aria-label="清空资料筛选词"
                    onClick={() => setMatQuery('')}
                  >
                    <X size={13} aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>

            {filteredFiles.length === 0 ? (
              <EmptyState
                icon={<FileText size={24} />}
                title="没有找到匹配的资料"
                description="试试切换资料分类或更换文件名关键词。"
                action={
                  <button
                    type="button"
                    className="btn btn--secondary btn--sm"
                    onClick={() => {
                      setMatCategory('all');
                      setMatQuery('');
                    }}
                  >
                    重置筛选
                  </button>
                }
              />
            ) : (
              <div className="materials-grid">
                {filteredFiles.map((f) => {
                  const isImg = f.ext === 'png' || f.ext === 'jpg';
                  const isPpt = f.ext === 'ppt' || f.ext === 'pptx';
                  const isDocx = f.ext === 'docx';
                  const isPdf = f.ext === 'pdf';
                  const isEncrypted = /密码|加密/.test(`${f.title} ${f.note}`);
                  const ftClass = isPdf
                    ? 'ft-badge--pdf'
                    : isPpt
                      ? 'ft-badge--ppt'
                      : isDocx
                        ? 'ft-badge--docx'
                        : 'ft-badge--img';
                  const docKeyMap: Record<string, string> = {
                    'exam-final': 'exam-final',
                    'exam-paper1': 'exam-paper1',
                    'exam-q40': 'exam-q40',
                    'classic-ex': 'classic-ex',
                    'note-keypoints': 'key-points',
                    'note-fund': 'fund-sum',
                    'note-labmanual': 'lab-manual',
                    'note-mistakes': 'mistakes-log',
                  };
                  return (
                    <article key={f.id} className="material-card">
                      <div className="material-card__top">
                        <div className="material-card__badges">
                          <span className={`ft-badge ${ftClass}`}>{f.ext.toUpperCase()}</span>
                          <span className="badge">{f.category}</span>
                          {isEncrypted && (
                            <span className="badge badge--warning">
                              <Lock size={11} aria-hidden="true" />
                              需课程密码
                            </span>
                          )}
                        </div>
                        <span className="material-card__size num">{f.sizeLabel}</span>
                      </div>

                      <h3 className="material-card__title" title={f.title}>
                        {f.title}
                      </h3>
                      <p className="material-card__file" title={f.fileName}>
                        {f.fileName}
                      </p>
                      <p className="material-card__note" title={f.note}>
                        {f.note}
                      </p>

                      <div className="material-card__actions">
                        {isPpt && f.previewPdfUrl && (
                          <button
                            type="button"
                            className="btn btn--primary btn--sm"
                            onClick={() => {
                              const cleanName = f.urlPath.split('/').pop() ?? '';
                              onOpenPptRef(cleanName, 1);
                            }}
                          >
                            <Presentation size={14} aria-hidden="true" />
                            <span>在线预览（{f.pages}页）</span>
                          </button>
                        )}
                        {isPdf && f.previewPdfUrl && (
                          <button
                            type="button"
                            className="btn btn--primary btn--sm"
                            onClick={() =>
                              onOpenPdf({
                                kind: 'pdf',
                                pdfUrl: f.previewPdfUrl!,
                                title: f.title,
                                subtitle: f.fileName,
                                pageNum: 1,
                                totalPages: f.pages,
                                downloadUrl: f.urlPath,
                                downloadName: f.fileName,
                                docKey: docKeyMap[f.id],
                              })
                            }
                          >
                            <FileText size={14} aria-hidden="true" />
                            <span>站内翻页（{f.pages}页）</span>
                          </button>
                        )}
                        {isDocx && f.indexed && (
                          <button
                            type="button"
                            className="btn btn--primary btn--sm"
                            onClick={() => onJumpToReaderDoc(f.fileName, false)}
                          >
                            <Search size={14} aria-hidden="true" />
                            <span>全文检索</span>
                          </button>
                        )}
                        {isImg && (
                          <button
                            type="button"
                            className="btn btn--primary btn--sm"
                            onClick={() =>
                              setPreviewImgUrl({ url: `${baseUrl}${f.urlPath}`, title: f.title })
                            }
                          >
                            <ImageIcon size={14} aria-hidden="true" />
                            <span>查看大图</span>
                          </button>
                        )}

                        <a
                          className="btn btn--secondary btn--sm"
                          href={`${baseUrl}${f.urlPath}`}
                          download={f.fileName}
                        >
                          <Download size={14} aria-hidden="true" />
                          <span>下载原件</span>
                        </a>
                        {inWeChat && (
                          <span className="wechat-dl-tip">微信内无法下载，请点右上角 ··· 在浏览器打开</span>
                        )}

                        {(isPdf || isImg) && (
                          <a
                            className="icon-btn icon-btn--sm"
                            href={`${baseUrl}${f.urlPath}`}
                            target="_blank"
                            rel="noreferrer"
                            aria-label={`在新窗口打开 ${f.title}`}
                            title="新窗口打开"
                          >
                            <ExternalLink size={14} aria-hidden="true" />
                          </a>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </>
        )}
      </section>

      {/* Lightbox Modal for Exam 592 original scans */}
      {previewImgUrl && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={previewImgUrl.title}
          onClick={(e) => {
            if (e.target === e.currentTarget) setPreviewImgUrl(null);
          }}
        >
          <div className="viewer-modal viewer-modal--img">
            <header className="viewer-modal__head">
              <strong className="viewer-modal__title">{previewImgUrl.title}</strong>
              <div className="btn-group">
                <a className="btn btn--secondary btn--sm" href={previewImgUrl.url} download>
                  <Download size={14} aria-hidden="true" />
                  <span>下载原图</span>
                </a>
                <button
                  type="button"
                  className="btn btn--primary btn--sm"
                  onClick={() => {
                    setPreviewImgUrl(null);
                    onJumpToPaper(2);
                  }}
                >
                  <span>去刷 A卷真题</span>
                  <ArrowUpRight size={14} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  className="icon-btn"
                  aria-label="关闭大图预览"
                  onClick={() => setPreviewImgUrl(null)}
                >
                  <X size={18} aria-hidden="true" />
                </button>
              </div>
            </header>
            <div className="viewer-modal__canvas">
              <img src={previewImgUrl.url} alt={previewImgUrl.title} className="viewer-modal__img" />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
