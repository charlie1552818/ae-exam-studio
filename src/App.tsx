import { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  ClipboardCheck,
  FileText,
  Keyboard,
  Layers,
  Moon,
  Network,
  RefreshCw,
  Search,
  SlidersHorizontal,
  Sun,
  Target,
  X,
  Zap,
} from 'lucide-react';
import { STUDY_INDEX } from './data/studyIndex.generated';
import type {
  ContextDrawerTarget,
  CorpusRecord,
  MaterialsManifest,
  MockAttemptRecord,
  MockExamDataset,
  MockPaperSubmission,
  MockPracticeState,
  MockQuestion,
  NotesCorpusRecord,
  PptCorpusRecord,
  ProblemAttemptRecord,
  StudyData,
  UserAnnotationState,
} from './types';
import { SkeletonCards, ToastNotice, UsageTipPopover } from './components/UiPrimitives';
import { WeChatNoticeBanner } from './components/WeChatNoticeBanner';
import { ExamCountdownPopover } from './components/ExamCountdownWidget';
import { fetchJsonCached } from './utils/corpusCache';
import { applySrsOutcome, isSrsDue, loadSrsState, saveSrsState } from './utils/srsStore';
import type { SrsStateMap } from './utils/srsStore';
import { clearResumeState, loadResumeState, saveResumeState } from './utils/resumeStore';
import type { ResumeState } from './utils/resumeStore';
import {
  BACKUP_SCHEMA_VERSION,
  loadBackupMeta,
  saveBackupMeta,
  validateBackupJson,
} from './utils/backupMeta';
import type { BackupMetaState } from './utils/backupMeta';
import { loadExamDate, saveExamDate } from './utils/examPlanStore';
import { collectActiveReinfDedupeKeys } from './utils/aeReinforcementEngine';
import { isWeChatBrowser } from './utils/wechat';

// Route-level & overlay code splitting for faster first load on mobile & mainland networks
const KnowledgeFramework = lazy(() =>
  import('./components/KnowledgeFramework').then((m) => ({ default: m.KnowledgeFramework })),
);
const FeedbackSprintStudio = lazy(() =>
  import('./components/FeedbackSprintStudio').then((m) => ({ default: m.FeedbackSprintStudio })),
);
const ExamCramStudio = lazy(() =>
  import('./components/ExamCramStudio').then((m) => ({ default: m.ExamCramStudio })),
);
const KnowledgeStudio = lazy(() =>
  import('./components/KnowledgeStudio').then((m) => ({ default: m.KnowledgeStudio })),
);
const ProblemWalkthrough = lazy(() =>
  import('./components/ProblemWalkthrough').then((m) => ({ default: m.ProblemWalkthrough })),
);
const MockExamBank = lazy(() =>
  import('./components/MockExamBank').then((m) => ({ default: m.MockExamBank })),
);
const MinimalFormulaStudio = lazy(() =>
  import('./components/MinimalFormulaStudio').then((m) => ({ default: m.MinimalFormulaStudio })),
);
const TextbookReader = lazy(() =>
  import('./components/TextbookReader').then((m) => ({ default: m.TextbookReader })),
);
const ContextDrawer = lazy(() =>
  import('./components/ContextDrawer').then((m) => ({ default: m.ContextDrawer })),
);
const CommandPaletteModal = lazy(() =>
  import('./components/StudyOverlays').then((m) => ({ default: m.CommandPaletteModal })),
);
const ShortcutsHelpModal = lazy(() =>
  import('./components/StudyOverlays').then((m) => ({ default: m.ShortcutsHelpModal })),
);

const STORAGE_KEY = 'ae-exam-studio-annotations-v1';
const MOCK_STORAGE_KEY = 'ae-exam-studio-quiz-v1';
const THEME_STORAGE_KEY = 'ae-exam-studio-theme-v1';
const UI_MODE_STORAGE_KEY = 'ae-studio-ui-mode-v1';

type WorkspaceView = 'framework' | 'feedback' | 'cram' | 'knowledge' | 'problems' | 'mockbank' | 'reader';
type ThemeMode = 'light' | 'dark';
type UiMode = 'minimal' | 'classic';
type MinimalSection = 'formulas' | 'practice';

const CHAPTER_TEXTBOOK_PAPER_ID: Record<string, number> = {
  ch1: 11,
  ch2: 12,
  ch3: 13,
  ch4: 14,
  ch5: 15,
  ch6: 16,
  ch7: 17,
  ch8: 18,
  ch9: 19,
};

function detectInitialUiMode(): UiMode {
  try {
    const params = new URLSearchParams(window.location.search);
    const urlUi = params.get('ui');
    if (urlUi === 'classic' || urlUi === 'minimal') return urlUi;
    const saved = window.localStorage.getItem(UI_MODE_STORAGE_KEY);
    if (saved === 'classic' || saved === 'minimal') return saved;
  } catch {
    // Ignore storage read errors
  }
  return 'minimal';
}

function detectInitialMinimalSection(): MinimalSection {
  try {
    const params = new URLSearchParams(window.location.search);
    const sec = params.get('section');
    if (sec === 'formulas' || sec === 'practice') return sec;
    const v = params.get('view');
    const t = params.get('tab');
    if (v === 'mockbank' || v === 'teacher' || t === 'teacher') return 'practice';
  } catch {
    // Ignore
  }
  return 'formulas';
}

function detectInitialTheme(): ThemeMode {
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {
    // Ignore storage read errors
  }
  if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
    return 'dark';
  }
  return 'light';
}

const NAV_ITEMS: Array<{
  id: WorkspaceView;
  label: string;
  shortLabel: string;
  title: string;
  icon: typeof Network;
}> = [
  {
    id: 'framework',
    label: '导图与资料',
    shortLabel: '导图',
    title: '10 张矢量思维导图、9 章蓝图与 50 份雨课堂/教材原始资料中心',
    icon: Network,
  },
  {
    id: 'feedback',
    label: '负反馈30分',
    shortLabel: '负反馈',
    title: '第 5 章负反馈 30 分高权重专项攻坚：考点地图、8 电路看图判别闯关、实时验算器与 3 套专项/全真 30 分卷',
    icon: Target,
  },
  {
    id: 'cram',
    label: '考前必背',
    shortLabel: '必背',
    title: '127 项考前高回报死记硬背总汇：物理常数、10³ 倍防错单位换算、dB 分贝、41 条核心公式、30 条秒杀二级结论、10 套大题模板、6 张速判表与 20 条血泪避坑',
    icon: Zap,
  },
  {
    id: 'knowledge',
    label: '考点精读',
    shortLabel: '考点',
    title: '44 节全书教材勾画卡（206 处金橙色考点原句）与书旁批注带读',
    icon: BookOpen,
  },
  {
    id: 'problems',
    label: '真题精讲',
    shortLabel: '真题',
    title: '25 道典型真题大题分步精讲（含 6 道负反馈压轴题）、8 个交互电路图解与满分答案',
    icon: ClipboardCheck,
  },
  {
    id: 'mockbank',
    label: '在线刷题',
    shortLabel: '刷题',
    title: '32 套卷共 518 题自动判分（含老师强调 23 题与 112 题高度相关专题、同风格 100 分组卷与第 5 章 30 分卷）、错题本与正确率曲线',
    icon: Layers,
  },
  {
    id: 'reader',
    label: '全文检索',
    shortLabel: '检索',
    title: '秒搜夏益民教材 Word、25 份雨课堂/专题 PPT 与真题笔记 PDF',
    icon: Search,
  },
];

function readUrlParams() {
  const params = new URLSearchParams(window.location.search);
  const rawView = params.get('view');
  const rawTab = params.get('tab');
  const isLegacyTeacher = rawView === 'teacher';
  const view: WorkspaceView = isLegacyTeacher
    ? 'mockbank'
    : rawView === 'framework' ||
        rawView === 'feedback' ||
        rawView === 'cram' ||
        rawView === 'knowledge' ||
        rawView === 'problems' ||
        rawView === 'mockbank' ||
        rawView === 'reader'
      ? rawView
      : 'framework';
  const mockTab: 'teacher' | 'compose' | 'paper' | 'srs' | 'wrong' | 'bookmark' | 'browse' | undefined =
    isLegacyTeacher || rawTab === 'teacher'
      ? 'teacher'
      : rawTab === 'compose' ||
          rawTab === 'paper' ||
          rawTab === 'srs' ||
          rawTab === 'wrong' ||
          rawTab === 'bookmark' ||
          rawTab === 'browse'
        ? rawTab
        : undefined;
  const chapter = params.get('chapter') || 'all';
  const card = params.get('card') || STUDY_INDEX.cardIndex[0]?.id || '';
  const problem = params.get('problem') || STUDY_INDEX.problemIndex[0]?.id || '';
  const rawMode = params.get('mode');
  const mode: 'practice' | 'guided' | 'blind' =
    rawMode === 'practice' || rawMode === 'blind' ? rawMode : 'guided';
  return { view, mockTab, chapter, card, problem, mode };
}

function loadUserState(): UserAnnotationState {
  const empty: UserAnnotationState = {
    checkedIds: {},
    customNotes: {},
    solvedProblems: {},
    problemDrafts: {},
    problemMcqPicks: {},
    problemRatings: {},
    problemAttempts: {},
  };
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return empty;
    const parsed = JSON.parse(raw) as Partial<UserAnnotationState>;
    return {
      checkedIds: parsed.checkedIds ?? {},
      customNotes: parsed.customNotes ?? {},
      solvedProblems: parsed.solvedProblems ?? {},
      problemDrafts: parsed.problemDrafts ?? {},
      problemMcqPicks: parsed.problemMcqPicks ?? {},
      problemRatings: parsed.problemRatings ?? {},
      problemAttempts: parsed.problemAttempts ?? {},
    };
  } catch {
    return empty;
  }
}

function pruneOrphanedReinfKeys<T>(
  record: Record<string, T> | undefined,
  activeReinfKeys: Set<string>,
): Record<string, T> {
  const out: Record<string, T> = {};
  if (!record) return out;
  for (const [k, v] of Object.entries(record)) {
    if (k.includes('::reinf_') && !activeReinfKeys.has(k)) continue;
    out[k] = v;
  }
  return out;
}

function loadMockPracticeState(): MockPracticeState {
  const empty: MockPracticeState = {
    doneKeys: {},
    bookmarkedKeys: {},
    selectedOptions: {},
    submittedKeys: {},
    selfNotes: {},
    selfRatings: {},
    attemptHistory: {},
    paperRounds: {},
    paperSubmissions: [],
  };
  try {
    const raw = window.localStorage.getItem(MOCK_STORAGE_KEY);
    if (!raw) return empty;
    const parsed = JSON.parse(raw) as Partial<MockPracticeState>;
    const activeReinf = collectActiveReinfDedupeKeys();
    return {
      doneKeys: pruneOrphanedReinfKeys(parsed.doneKeys, activeReinf),
      bookmarkedKeys: pruneOrphanedReinfKeys(parsed.bookmarkedKeys, activeReinf),
      selectedOptions: pruneOrphanedReinfKeys(parsed.selectedOptions, activeReinf),
      submittedKeys: pruneOrphanedReinfKeys(parsed.submittedKeys, activeReinf),
      selfNotes: pruneOrphanedReinfKeys(parsed.selfNotes, activeReinf),
      selfRatings: pruneOrphanedReinfKeys(parsed.selfRatings, activeReinf),
      attemptHistory: pruneOrphanedReinfKeys(parsed.attemptHistory, activeReinf),
      paperRounds: parsed.paperRounds ?? {},
      paperSubmissions: parsed.paperSubmissions ?? [],
    };
  } catch {
    return empty;
  }
}

export default function App() {
  const initial = useMemo(() => readUrlParams(), []);
  const [activeView, setActiveView] = useState<WorkspaceView>(initial.view);
  const [selectedChapter, setSelectedChapter] = useState<string>(initial.chapter);
  const [selectedCardId, setSelectedCardId] = useState<string>(initial.card);
  const [selectedProblemId, setSelectedProblemId] = useState<string>(initial.problem);
  const [studyMode, setStudyMode] = useState<'practice' | 'guided' | 'blind'>(initial.mode);
  const [userState, setUserState] = useState<UserAnnotationState>(() => loadUserState());
  const [mockPractice, setMockPractice] = useState<MockPracticeState>(() =>
    loadMockPracticeState(),
  );
  const [srsState, setSrsState] = useState<SrsStateMap>(() => loadSrsState());
  const [resumeState, setResumeState] = useState<ResumeState>(() => loadResumeState());
  const [backupMeta, setBackupMeta] = useState<BackupMetaState>(() => loadBackupMeta());
  const [examDate, setExamDate] = useState<string>(() => loadExamDate());
  const [fullStudyData, setFullStudyData] = useState<StudyData | null>(null);
  const [swWaitingWorker, setSwWaitingWorker] = useState<ServiceWorker | null>(null);
  const [globalToast, setGlobalToast] = useState<string | null>(null);

  const flashToast = useCallback((msg: string) => {
    setGlobalToast(msg);
    window.setTimeout(() => setGlobalToast(null), 2600);
  }, []);

  const ensureFullStudyData = useCallback(async (): Promise<StudyData> => {
    if (fullStudyData) return fullStudyData;
    const mod = await import('./data/studyData.json');
    const loaded = mod.default as StudyData;
    setFullStudyData(loaded);
    return loaded;
  }, [fullStudyData]);

  // Lazy-load full 226KB studyData.json only for views that render full cards/problems
  useEffect(() => {
    if (
      (activeView === 'knowledge' || activeView === 'problems' || activeView === 'reader') &&
      !fullStudyData
    ) {
      void ensureFullStudyData();
    }
  }, [activeView, fullStudyData, ensureFullStudyData]);

  // Listen for prompt-type SW update events
  useEffect(() => {
    const onSwUpdate = (e: Event) => {
      const worker = (e as CustomEvent<{ worker?: ServiceWorker }>).detail?.worker ?? null;
      if (worker) setSwWaitingWorker(worker);
    };
    window.addEventListener('ds-sw-update', onSwUpdate);
    return () => window.removeEventListener('ds-sw-update', onSwUpdate);
  }, []);

  useEffect(() => {
    saveBackupMeta(backupMeta);
  }, [backupMeta]);

  const handleChangeExamDate = useCallback((nextDate: string) => {
    setExamDate(nextDate);
    saveExamDate(nextDate);
  }, []);

  const bumpBackupCounter = useCallback(() => {
    setBackupMeta((prev) => ({
      ...prev,
      firstActivityAt: prev.firstActivityAt ?? Date.now(),
      answersSinceBackup: prev.answersSinceBackup + 1,
    }));
  }, []);

  // Cross-view deep links
  const [readerSeedQuery, setReaderSeedQuery] = useState<string>('');
  const [readerSeedSubTab, setReaderSeedSubTab] = useState<
    'search' | 'ppt' | 'notesPdf' | 'notes' | undefined
  >(undefined);
  const [readerSeedDoc, setReaderSeedDoc] = useState<string | undefined>(undefined);
  const [mockSeedChapter, setMockSeedChapter] = useState<string | undefined>(undefined);
  const [mockSeedPaperId, setMockSeedPaperId] = useState<number | undefined>(undefined);
  const [mockSeedQuestionIdx, setMockSeedQuestionIdx] = useState<number | undefined>(undefined);
  const [mockSeedTab, setMockSeedTab] = useState<
    'paper' | 'teacher' | 'compose' | 'custom' | 'srs' | 'wrong' | 'bookmark' | 'browse' | undefined
  >(initial.mockTab);
  const [mockSeedComposePreset, setMockSeedComposePreset] = useState<
    'balanced' | 'highfreq' | 'unseen' | 'teacher' | undefined
  >(undefined);
  const [mockSeedTeacherMode, setMockSeedTeacherMode] = useState<
    'core23' | 'related_calc' | 'related_obj' | 'related_all' | undefined
  >(undefined);
  const [mockJumpNonce, setMockJumpNonce] = useState<number>(0);

  // Lazy-loaded datasets (cached in IndexedDB)
  const [corpus, setCorpus] = useState<CorpusRecord[] | null>(null);
  const [corpusLoading, setCorpusLoading] = useState<boolean>(false);
  const [corpusError, setCorpusError] = useState<string | null>(null);

  const [pptCorpus, setPptCorpus] = useState<PptCorpusRecord[] | null>(null);
  const [pptLoading, setPptLoading] = useState<boolean>(false);
  const [pptError, setPptError] = useState<string | null>(null);

  const [notesCorpus, setNotesCorpus] = useState<NotesCorpusRecord[] | null>(null);
  const [notesLoading, setNotesLoading] = useState<boolean>(false);
  const [notesError, setNotesError] = useState<string | null>(null);

  const [manifest, setManifest] = useState<MaterialsManifest | null>(null);
  const [manifestLoading, setManifestLoading] = useState<boolean>(false);
  const [manifestError, setManifestError] = useState<string | null>(null);

  const [mockDataset, setMockDataset] = useState<MockExamDataset | null>(null);
  const [mockLoading, setMockLoading] = useState<boolean>(false);
  const [mockError, setMockError] = useState<string | null>(null);

  const [drawerTarget, setDrawerTarget] = useState<ContextDrawerTarget | null>(null);
  const [theme, setTheme] = useState<ThemeMode>(() => detectInitialTheme());
  const [uiMode, setUiMode] = useState<UiMode>(() => detectInitialUiMode());
  const [minimalSection, setMinimalSection] = useState<MinimalSection>(() =>
    detectInitialMinimalSection(),
  );
  const [appearanceOpen, setAppearanceOpen] = useState(false);
  const appearanceRef = useRef<HTMLDivElement | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const [readerFocusNonce, setReaderFocusNonce] = useState(0);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [mobileQuizFocus, setMobileQuizFocus] = useState(false);
  const inWeChat = useMemo(() => isWeChatBrowser(), []);
  const [wechatDismissed, setWechatDismissed] = useState(false);

  // Theme & UI mode sync
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    document.documentElement.setAttribute('data-ui-mode', uiMode);
  }, [uiMode]);

  useEffect(() => {
    if (!appearanceOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (appearanceRef.current && !appearanceRef.current.contains(e.target as Node)) {
        setAppearanceOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setAppearanceOpen(false);
    };
    window.addEventListener('mousedown', onPointerDown);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('mousedown', onPointerDown);
      window.removeEventListener('keydown', onKey);
    };
  }, [appearanceOpen]);

  const handleSetTheme = useCallback((next: ThemeMode) => {
    const root = document.documentElement;
    root.classList.add('theme-switching');
    setTheme(next);
    root.setAttribute('data-theme', next);
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      // Ignore storage write errors
    }
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        root.classList.remove('theme-switching');
      });
    });
  }, []);

  const handleSetUiMode = useCallback(
    (next: UiMode) => {
      setUiMode(next);
      try {
        window.localStorage.setItem(UI_MODE_STORAGE_KEY, next);
      } catch {
        // Ignore storage write errors
      }
      setAppearanceOpen(false);
      flashToast(next === 'minimal' ? '已切换至极简双板块界面' : '已切换至完整工作台界面');
    },
    [flashToast],
  );

  // Scroll state
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 4);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Global keyboard shortcuts: Ctrl/Cmd + K (Command Palette), ? (Shortcut Help)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setShortcutsOpen(false);
        setPaletteOpen((v) => !v);
        return;
      }
      if (e.key === '?' && !e.ctrlKey && !e.metaKey && !e.altKey) {
        const el = e.target as HTMLElement | null;
        if (
          el &&
          (el.tagName === 'INPUT' ||
            el.tagName === 'TEXTAREA' ||
            el.tagName === 'SELECT' ||
            el.isContentEditable)
        ) {
          return;
        }
        e.preventDefault();
        setPaletteOpen(false);
        setShortcutsOpen((v) => !v);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Sync URL query params
  useEffect(() => {
    const params = new URLSearchParams();
    if (uiMode === 'minimal') {
      params.set('section', minimalSection);
    } else {
      params.set('ui', 'classic');
      params.set('view', activeView);
      if (selectedChapter !== 'all') params.set('chapter', selectedChapter);
      if (activeView === 'knowledge' && selectedCardId) params.set('card', selectedCardId);
      if (activeView === 'problems' && selectedProblemId) {
        params.set('problem', selectedProblemId);
        params.set('mode', studyMode);
      }
    }
    const nextUrl = `${window.location.pathname}?${params.toString()}`;
    window.history.replaceState(null, '', nextUrl);
  }, [uiMode, minimalSection, activeView, selectedChapter, selectedCardId, selectedProblemId, studyMode]);

  // Persist localStorage keys (exact formats preserved)
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(userState));
    } catch {
      // Ignore quota errors
    }
  }, [userState]);

  useEffect(() => {
    try {
      window.localStorage.setItem(MOCK_STORAGE_KEY, JSON.stringify(mockPractice));
    } catch {
      // Ignore quota errors
    }
  }, [mockPractice]);

  useEffect(() => {
    saveSrsState(srsState);
  }, [srsState]);

  useEffect(() => {
    saveResumeState(resumeState);
  }, [resumeState]);

  // Track resume progress for knowledge & problems automatically (with per-item timestamps)
  useEffect(() => {
    if (activeView === 'knowledge' && selectedCardId) {
      const card = STUDY_INDEX.cardIndex.find((c) => c.id === selectedCardId);
      if (card) {
        const now = Date.now();
        setResumeState((prev) => ({
          ...prev,
          lastView: 'knowledge',
          knowledgeCardId: card.id,
          knowledgeCardTitle: card.title,
          knowledgeCardUpdatedAt: now,
          updatedAt: now,
        }));
      }
    } else if (activeView === 'problems' && selectedProblemId) {
      const prob = STUDY_INDEX.problemIndex.find((p) => p.id === selectedProblemId);
      if (prob) {
        const now = Date.now();
        setResumeState((prev) => ({
          ...prev,
          lastView: 'problems',
          problemId: prob.id,
          problemTitle: prob.title,
          problemUpdatedAt: now,
          updatedAt: now,
        }));
      }
    }
  }, [activeView, selectedCardId, selectedProblemId]);

  const handleTrackQuizProgress = useCallback(
    (paperId: number, paperTitle: string, questionIdx: number) => {
      if (paperId <= 0) return;
      const now = Date.now();
      setResumeState((prev) => ({
        ...prev,
        lastView: 'mockbank',
        paperId,
        paperTitle,
        questionIdx,
        paperUpdatedAt: now,
        updatedAt: now,
      }));
    },
    [],
  );

  const handleClearResume = useCallback(() => {
    clearResumeState();
    setResumeState({});
    flashToast('已清除继续学习记录');
  }, [flashToast]);

  // Reset mobile focus mode when leaving mockbank
  useEffect(() => {
    if (activeView !== 'mockbank') {
      setMobileQuizFocus(false);
    }
  }, [activeView]);

  // Cached dataset loaders (IndexedDB + network)
  const fetchCorpus = useCallback(async () => {
    setCorpusLoading(true);
    setCorpusError(null);
    try {
      const data = await fetchJsonCached<CorpusRecord[]>(
        'textbook-corpus',
        `${import.meta.env.BASE_URL}textbook-corpus.json`,
      );
      setCorpus(data);
    } catch (err) {
      setCorpusError(err instanceof Error ? err.message : '网络读取失败');
    } finally {
      setCorpusLoading(false);
    }
  }, []);

  const fetchPptCorpus = useCallback(async () => {
    setPptLoading(true);
    setPptError(null);
    try {
      const data = await fetchJsonCached<PptCorpusRecord[]>(
        'ppt-corpus',
        `${import.meta.env.BASE_URL}ppt-corpus.json`,
      );
      setPptCorpus(data);
    } catch (err) {
      setPptError(err instanceof Error ? err.message : '网络读取失败');
    } finally {
      setPptLoading(false);
    }
  }, []);

  const fetchNotesCorpus = useCallback(async () => {
    setNotesLoading(true);
    setNotesError(null);
    try {
      const data = await fetchJsonCached<NotesCorpusRecord[]>(
        'notes-corpus',
        `${import.meta.env.BASE_URL}notes-corpus.json`,
      );
      setNotesCorpus(data);
    } catch (err) {
      setNotesError(err instanceof Error ? err.message : '网络读取失败');
    } finally {
      setNotesLoading(false);
    }
  }, []);

  const fetchManifest = useCallback(async () => {
    setManifestLoading(true);
    setManifestError(null);
    try {
      const data = await fetchJsonCached<MaterialsManifest>(
        'materials-manifest',
        `${import.meta.env.BASE_URL}materials-manifest.json`,
      );
      setManifest(data);
    } catch (err) {
      setManifestError(err instanceof Error ? err.message : '网络读取失败');
    } finally {
      setManifestLoading(false);
    }
  }, []);

  const fetchMockExams = useCallback(async () => {
    setMockLoading(true);
    setMockError(null);
    try {
      const data = await fetchJsonCached<MockExamDataset>(
        'mock-exams',
        `${import.meta.env.BASE_URL}mock-exams.json`,
      );
      setMockDataset(data);
    } catch (err) {
      setMockError(err instanceof Error ? err.message : '网络读取失败');
    } finally {
      setMockLoading(false);
    }
  }, []);

  useEffect(() => {
    if (
      (activeView === 'reader' || drawerTarget?.kind === 'textbook') &&
      !corpus &&
      !corpusLoading &&
      !corpusError
    ) {
      void fetchCorpus();
    }
  }, [activeView, drawerTarget, corpus, corpusLoading, corpusError, fetchCorpus]);

  useEffect(() => {
    if (
      (activeView === 'reader' || drawerTarget?.kind === 'ppt') &&
      !pptCorpus &&
      !pptLoading &&
      !pptError
    ) {
      void fetchPptCorpus();
    }
  }, [activeView, drawerTarget, pptCorpus, pptLoading, pptError, fetchPptCorpus]);

  useEffect(() => {
    if (
      (activeView === 'reader' || (drawerTarget?.kind === 'pdf' && Boolean(drawerTarget.docKey))) &&
      !notesCorpus &&
      !notesLoading &&
      !notesError
    ) {
      void fetchNotesCorpus();
    }
  }, [activeView, drawerTarget, notesCorpus, notesLoading, notesError, fetchNotesCorpus]);

  useEffect(() => {
    if (activeView === 'framework' && !manifest && !manifestLoading && !manifestError) {
      void fetchManifest();
    }
  }, [activeView, manifest, manifestLoading, manifestError, fetchManifest]);

  useEffect(() => {
    if (
      (activeView === 'mockbank' ||
        activeView === 'feedback' ||
        (uiMode === 'minimal' && minimalSection === 'practice')) &&
      !mockDataset &&
      !mockLoading &&
      !mockError
    ) {
      void fetchMockExams();
    }
  }, [uiMode, minimalSection, activeView, mockDataset, mockLoading, mockError, fetchMockExams]);

  // Handlers for annotations & problems (supports optional aliasKey for cross-view textbook sync)
  const handleToggleChecked = useCallback(
    (key: string, aliasKey?: string) => {
      setUserState((prev) => {
        const nextVal = !(prev.checkedIds[key] || (aliasKey ? prev.checkedIds[aliasKey] : false));
        const nextChecked = { ...prev.checkedIds, [key]: nextVal };
        if (aliasKey) nextChecked[aliasKey] = nextVal;
        return { ...prev, checkedIds: nextChecked };
      });
      bumpBackupCounter();
    },
    [bumpBackupCounter],
  );

  const handleUpdateCustomNote = useCallback((key: string, note: string, aliasKey?: string) => {
    setUserState((prev) => {
      const nextNotes = { ...prev.customNotes, [key]: note };
      if (aliasKey) nextNotes[aliasKey] = note;
      return { ...prev, customNotes: nextNotes };
    });
  }, []);

  const handleToggleSolved = useCallback((pid: string) => {
    setUserState((prev) => ({
      ...prev,
      solvedProblems: { ...prev.solvedProblems, [pid]: !prev.solvedProblems[pid] },
    }));
  }, []);

  const handlePracticeMcqPick = useCallback((pid: string, label: string, isCorrect: boolean) => {
    setUserState((prev) => {
      // Lock once picked for this attempt; require clicking 「重置重刷」 to retry
      if (prev.problemMcqPicks[pid]) return prev;
      const rec: ProblemAttemptRecord = { ts: Date.now(), selected: label, isCorrect };
      const prevHist = prev.problemAttempts[pid] ?? [];
      return {
        ...prev,
        problemMcqPicks: { ...prev.problemMcqPicks, [pid]: label },
        solvedProblems: isCorrect ? { ...prev.solvedProblems, [pid]: true } : prev.solvedProblems,
        problemAttempts: { ...prev.problemAttempts, [pid]: [rec, ...prevHist].slice(0, 20) },
      };
    });
  }, []);

  const handlePracticeDraftChange = useCallback((pid: string, draft: string) => {
    setUserState((prev) => ({
      ...prev,
      problemDrafts: { ...prev.problemDrafts, [pid]: draft },
    }));
  }, []);

  const handlePracticeRate = useCallback((pid: string, rating: 'mastered' | 'fuzzy' | 'missed') => {
    setUserState((prev) => {
      const draft = prev.problemDrafts[pid]?.trim();
      const rec: ProblemAttemptRecord = {
        ts: Date.now(),
        selfRating: rating,
        draft: draft ? draft.slice(0, 100) : undefined,
      };
      const prevHist = prev.problemAttempts[pid] ?? [];
      return {
        ...prev,
        problemRatings: { ...prev.problemRatings, [pid]: rating },
        solvedProblems:
          rating === 'mastered' ? { ...prev.solvedProblems, [pid]: true } : prev.solvedProblems,
        problemAttempts: { ...prev.problemAttempts, [pid]: [rec, ...prevHist].slice(0, 20) },
      };
    });
  }, []);

  const handlePracticeReset = useCallback((pid: string) => {
    setUserState((prev) => {
      const nextPicks = { ...prev.problemMcqPicks };
      const nextRatings = { ...prev.problemRatings };
      const nextDrafts = { ...prev.problemDrafts };
      delete nextPicks[pid];
      delete nextRatings[pid];
      delete nextDrafts[pid];
      return {
        ...prev,
        problemMcqPicks: nextPicks,
        problemRatings: nextRatings,
        problemDrafts: nextDrafts,
      };
    });
  }, []);

  // Handlers for Mock Exam Bank + automatic SRS 1/3/7 day scheduling
  const handleToggleMockDone = useCallback((dedupeKey: string) => {
    setMockPractice((prev) => ({
      ...prev,
      doneKeys: { ...prev.doneKeys, [dedupeKey]: !prev.doneKeys[dedupeKey] },
    }));
  }, []);

  const handleToggleMockBookmark = useCallback((dedupeKey: string) => {
    setMockPractice((prev) => ({
      ...prev,
      bookmarkedKeys: { ...prev.bookmarkedKeys, [dedupeKey]: !prev.bookmarkedKeys[dedupeKey] },
    }));
  }, []);

  const handleRecordOptionSelect = useCallback(
    (
      dedupeKey: string,
      optionKey: string,
      isMulti: boolean,
      instantGrade: boolean,
      answerKeys: string[] | undefined,
      round: number,
    ) => {
      // Lock graded questions in the current round so clicking the right option cannot overwrite a wrong grade
      if (mockPractice.submittedKeys[dedupeKey]) {
        return;
      }

      const curNow = mockPractice.selectedOptions[dedupeKey] ?? [];
      const nextNow = isMulti
        ? curNow.includes(optionKey)
          ? curNow.filter((k) => k !== optionKey)
          : [...curNow, optionKey].sort()
        : [optionKey];

      const srsGrade =
        !isMulti && instantGrade && answerKeys && answerKeys.length > 0
          ? [...nextNow].sort().join('') === [...answerKeys].sort().join('')
          : undefined;

      setMockPractice((prev) => {
        if (prev.submittedKeys[dedupeKey]) {
          return prev;
        }
        const cur = prev.selectedOptions[dedupeKey] ?? [];
        const next = isMulti
          ? cur.includes(optionKey)
            ? cur.filter((k) => k !== optionKey)
            : [...cur, optionKey].sort()
          : [optionKey];

        if (!isMulti && instantGrade) {
          const ok =
            answerKeys && answerKeys.length > 0
              ? [...next].sort().join('') === [...answerKeys].sort().join('')
              : undefined;
          const rec: MockAttemptRecord = {
            ts: Date.now(),
            mode: 'instant',
            round,
            selected: next,
            isCorrect: ok,
          };
          const prevHist = prev.attemptHistory[dedupeKey] ?? [];
          return {
            ...prev,
            selectedOptions: { ...prev.selectedOptions, [dedupeKey]: next },
            submittedKeys: { ...prev.submittedKeys, [dedupeKey]: true },
            doneKeys: { ...prev.doneKeys, [dedupeKey]: true },
            attemptHistory: {
              ...prev.attemptHistory,
              [dedupeKey]: [rec, ...prevHist].slice(0, 30),
            },
          };
        }

        return {
          ...prev,
          selectedOptions: { ...prev.selectedOptions, [dedupeKey]: next },
          submittedKeys: { ...prev.submittedKeys, [dedupeKey]: false },
        };
      });

      if (srsGrade !== undefined) {
        setSrsState((prev) => applySrsOutcome(prev, dedupeKey, srsGrade));
      }
      bumpBackupCounter();
    },
    [bumpBackupCounter, mockPractice.selectedOptions, mockPractice.submittedKeys],
  );

  const handleSubmitMultiOption = useCallback(
    (dedupeKey: string, answerKeys: string[] | undefined, round: number) => {
      if (mockPractice.submittedKeys[dedupeKey]) return;
      const selNow = mockPractice.selectedOptions[dedupeKey] ?? [];
      if (selNow.length === 0) return;

      const srsGrade =
        answerKeys && answerKeys.length > 0
          ? [...selNow].sort().join('') === [...answerKeys].sort().join('')
          : undefined;

      setMockPractice((prev) => {
        if (prev.submittedKeys[dedupeKey]) return prev;
        const sel = prev.selectedOptions[dedupeKey] ?? [];
        if (sel.length === 0) return prev;
        const ok =
          answerKeys && answerKeys.length > 0 && sel.length > 0
            ? [...sel].sort().join('') === [...answerKeys].sort().join('')
            : undefined;
        const rec: MockAttemptRecord = {
          ts: Date.now(),
          mode: 'instant',
          round,
          selected: sel,
          isCorrect: ok,
        };
        const prevHist = prev.attemptHistory[dedupeKey] ?? [];
        return {
          ...prev,
          submittedKeys: { ...prev.submittedKeys, [dedupeKey]: true },
          doneKeys: { ...prev.doneKeys, [dedupeKey]: true },
          attemptHistory: {
            ...prev.attemptHistory,
            [dedupeKey]: [rec, ...prevHist].slice(0, 30),
          },
        };
      });

      if (srsGrade !== undefined) {
        setSrsState((prev) => applySrsOutcome(prev, dedupeKey, srsGrade));
      }
      bumpBackupCounter();
    },
    [bumpBackupCounter, mockPractice.selectedOptions, mockPractice.submittedKeys],
  );

  const handleRecordSubjective = useCallback(
    (
      dedupeKey: string,
      rating: 'mastered' | 'fuzzy' | 'missed',
      mode: 'exam' | 'instant',
      round: number,
    ) => {
      setMockPractice((prev) => {
        const noteText = prev.selfNotes[dedupeKey]?.trim();
        const rec: MockAttemptRecord = {
          ts: Date.now(),
          mode,
          round,
          selfRating: rating,
          note: noteText ? noteText.slice(0, 80) : undefined,
        };
        const prevHist = prev.attemptHistory[dedupeKey] ?? [];
        return {
          ...prev,
          selfRatings: { ...prev.selfRatings, [dedupeKey]: rating },
          doneKeys: { ...prev.doneKeys, [dedupeKey]: true },
          attemptHistory: {
            ...prev.attemptHistory,
            [dedupeKey]: [rec, ...prevHist].slice(0, 30),
          },
        };
      });
      if (rating === 'missed') {
        setSrsState((prev) => applySrsOutcome(prev, dedupeKey, false));
      } else if (rating === 'mastered') {
        setSrsState((prev) => applySrsOutcome(prev, dedupeKey, true));
      }
    },
    [],
  );

  const handleResetQuestionRound = useCallback((dedupeKey: string) => {
    setMockPractice((prev) => {
      const nextSel = { ...prev.selectedOptions };
      const nextSub = { ...prev.submittedKeys };
      const nextRate = { ...prev.selfRatings };
      delete nextSel[dedupeKey];
      delete nextSub[dedupeKey];
      delete nextRate[dedupeKey];
      return {
        ...prev,
        selectedOptions: nextSel,
        submittedKeys: nextSub,
        selfRatings: nextRate,
      };
    });
  }, []);

  const handleSubmitExamRound = useCallback(
    (
      paperId: number,
      paperTitle: string,
      round: number,
      questions: MockQuestion[],
    ): MockPaperSubmission => {
      const now = Date.now();
      let answeredCount = 0;
      let objectiveCorrect = 0;
      let objectiveTotal = 0;
      let subjectiveMastered = 0;
      let subjectiveTotal = 0;
      const wrongQuestionIds: string[] = [];
      const answersSnapshot: Record<string, string[]> = {};
      const srsBatch: Array<{ key: string; ok: boolean }> = [];

      for (const q of questions) {
        const sel = mockPractice.selectedOptions[q.dedupeKey] ?? [];
        const note = mockPractice.selfNotes[q.dedupeKey]?.trim() ?? '';
        const rating = mockPractice.selfRatings[q.dedupeKey];
        const hasObj = Boolean(q.answerKeys && q.answerKeys.length > 0);
        if (hasObj) {
          objectiveTotal += 1;
          if (sel.length > 0) {
            answeredCount += 1;
            answersSnapshot[q.id] = sel;
            const ok = [...sel].sort().join('') === [...(q.answerKeys ?? [])].sort().join('');
            srsBatch.push({ key: q.dedupeKey, ok });
            if (ok) objectiveCorrect += 1;
            else wrongQuestionIds.push(q.id);
          } else {
            wrongQuestionIds.push(q.id);
          }
        } else {
          subjectiveTotal += 1;
          if (rating || note.length > 0) answeredCount += 1;
          if (rating === 'mastered') subjectiveMastered += 1;
          else if (rating === 'missed') wrongQuestionIds.push(q.id);
        }
      }

      const denom = objectiveTotal > 0 ? objectiveTotal : Math.max(1, subjectiveTotal);
      const numer = objectiveTotal > 0 ? objectiveCorrect : subjectiveMastered;
      const accuracyPct = Math.round((numer / denom) * 100);

      const submission: MockPaperSubmission = {
        id: `sub-${paperId}-r${round}-${now}`,
        paperId,
        paperTitle,
        round,
        ts: now,
        answeredCount,
        totalQuestions: questions.length,
        objectiveCorrect,
        objectiveTotal,
        subjectiveMastered,
        subjectiveTotal,
        accuracyPct,
        wrongQuestionIds,
        answersSnapshot,
      };

      setMockPractice((prev) => {
        const nextSubmitted = { ...prev.submittedKeys };
        const nextDone = { ...prev.doneKeys };
        const nextHistory = { ...prev.attemptHistory };

        for (const q of questions) {
          const sel = prev.selectedOptions[q.dedupeKey] ?? [];
          const hasObj = Boolean(q.answerKeys && q.answerKeys.length > 0);
          if (hasObj && sel.length > 0) {
            const alreadyLoggedThisRound = Boolean(prev.submittedKeys[q.dedupeKey]);
            nextSubmitted[q.dedupeKey] = true;
            nextDone[q.dedupeKey] = true;
            if (!alreadyLoggedThisRound) {
              const ok = [...sel].sort().join('') === [...(q.answerKeys ?? [])].sort().join('');
              const rec: MockAttemptRecord = {
                ts: now,
                mode: 'exam',
                round,
                selected: sel,
                isCorrect: ok,
              };
              nextHistory[q.dedupeKey] = [rec, ...(nextHistory[q.dedupeKey] ?? [])].slice(0, 30);
            }
          }
        }

        return {
          ...prev,
          submittedKeys: nextSubmitted,
          doneKeys: nextDone,
          attemptHistory: nextHistory,
          paperSubmissions: [submission, ...prev.paperSubmissions].slice(0, 80),
        };
      });

      if (srsBatch.length > 0) {
        setSrsState((prev) => {
          let next = prev;
          for (const item of srsBatch) {
            next = applySrsOutcome(next, item.key, item.ok, now);
          }
          return next;
        });
      }

      return submission;
    },
    [mockPractice],
  );

  const handleStartNewRound = useCallback((paperId: number, dedupeKeys: string[]) => {
    setMockPractice((prev) => {
      const nextSel = { ...prev.selectedOptions };
      const nextSub = { ...prev.submittedKeys };
      const nextRate = { ...prev.selfRatings };
      const nextDone = { ...prev.doneKeys };
      const nextNotes = { ...prev.selfNotes };
      const nextHist = { ...prev.attemptHistory };
      for (const dk of dedupeKeys) {
        delete nextSel[dk];
        delete nextSub[dk];
        delete nextRate[dk];
        if (dk.includes('::reinf_')) {
          delete nextDone[dk];
          delete nextNotes[dk];
          delete nextHist[dk];
        }
      }
      const nextRound = (prev.paperRounds[paperId] ?? 1) + 1;
      return {
        ...prev,
        selectedOptions: nextSel,
        submittedKeys: nextSub,
        selfRatings: nextRate,
        doneKeys: nextDone,
        selfNotes: nextNotes,
        attemptHistory: nextHist,
        paperRounds: { ...prev.paperRounds, [paperId]: nextRound },
      };
    });
  }, []);

  const handleClearReinforcementKeys = useCallback((keys: string[]) => {
    if (keys.length === 0) return;
    setMockPractice((prev) => {
      const nextSel = { ...prev.selectedOptions };
      const nextSub = { ...prev.submittedKeys };
      const nextRate = { ...prev.selfRatings };
      const nextDone = { ...prev.doneKeys };
      const nextNotes = { ...prev.selfNotes };
      const nextHist = { ...prev.attemptHistory };
      for (const dk of keys) {
        delete nextSel[dk];
        delete nextSub[dk];
        delete nextRate[dk];
        delete nextDone[dk];
        delete nextNotes[dk];
        delete nextHist[dk];
      }
      return {
        ...prev,
        selectedOptions: nextSel,
        submittedKeys: nextSub,
        selfRatings: nextRate,
        doneKeys: nextDone,
        selfNotes: nextNotes,
        attemptHistory: nextHist,
      };
    });
  }, []);

  const handleUpdateMockSelfNote = useCallback((dedupeKey: string, note: string) => {
    setMockPractice((prev) => ({
      ...prev,
      selfNotes: { ...prev.selfNotes, [dedupeKey]: note },
    }));
  }, []);

  const handleExportUnifiedBackup = useCallback(() => {
    const payload = {
      app: 'ae-exam-studio',
      schemaVersion: BACKUP_SCHEMA_VERSION,
      exportedAt: new Date().toISOString(),
      practiceState: mockPractice,
      userState,
      srsState,
      examDate: examDate || null,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ae-exam-studio-backup-v${BACKUP_SCHEMA_VERSION}-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setBackupMeta((prev) => ({
      ...prev,
      lastBackupAt: Date.now(),
      answersSinceBackup: 0,
      dismissedUntil: null,
    }));
    flashToast('已导出全站进度与笔记备份（v2 JSON）');
  }, [mockPractice, userState, srsState, examDate, flashToast]);

  const handleImportUnifiedBackup = useCallback(
    (rawText: string): { ok: boolean; message: string } => {
      const res = validateBackupJson(rawText);
      if (!res.ok) {
        return { ok: false, message: res.error };
      }
      const { practiceState: nextPractice, userState: nextUser, srsState: nextSrs, examDate: nextExam } =
        res.data;
      if (nextPractice) {
        setMockPractice((prev) => ({
          ...prev,
          ...nextPractice,
          paperSubmissions: Array.isArray(nextPractice.paperSubmissions)
            ? nextPractice.paperSubmissions
            : prev.paperSubmissions,
        }));
      }
      if (nextUser) {
        setUserState((prev) => ({
          ...prev,
          ...nextUser,
          checkedIds: { ...prev.checkedIds, ...(nextUser.checkedIds ?? {}) },
          customNotes: { ...prev.customNotes, ...(nextUser.customNotes ?? {}) },
          solvedProblems: { ...prev.solvedProblems, ...(nextUser.solvedProblems ?? {}) },
        }));
      }
      if (nextSrs) setSrsState(nextSrs);
      if (typeof nextExam === 'string') handleChangeExamDate(nextExam);
      setBackupMeta((prev) => ({
        ...prev,
        lastBackupAt: Date.now(),
        answersSinceBackup: 0,
      }));
      return {
        ok: true,
        message: `已成功导入备份（v${res.data.schemaVersion}），刷题进度与笔记已同步恢复`,
      };
    },
    [handleChangeExamDate],
  );

  const buildNotesAndExport = useCallback(
    async (mode: 'download' | 'print') => {
      const [sd, notesMod] = await Promise.all([
        ensureFullStudyData(),
        import('./utils/notesExport'),
      ]);
      let ds = mockDataset;
      if (!ds) {
        try {
          ds = await fetchJsonCached<MockExamDataset>(
            'mock-exams',
            `${import.meta.env.BASE_URL}mock-exams.json`,
          );
          setMockDataset(ds);
        } catch {
          ds = null;
        }
      }
      const wrongQs: MockQuestion[] = ds
        ? ds.questions.filter((q) => {
            if (mockPractice.selfRatings[q.dedupeKey] === 'missed') return true;
            if (!q.answerKeys?.length || !mockPractice.submittedKeys[q.dedupeKey]) return false;
            const picked = mockPractice.selectedOptions[q.dedupeKey] ?? [];
            if (picked.length === 0) return false;
            return [...picked].sort().join('') !== [...q.answerKeys].sort().join('');
          })
        : [];
      const { markdown, stats } = notesMod.buildPersonalNotesMarkdown({
        chapters: sd.chapters,
        cards: sd.knowledgeCards,
        problems: sd.problems,
        userState,
        wrongQuestions: wrongQs,
      });
      if (mode === 'download') {
        const fname = `模拟电子技术工作台_我的复习笔记_${new Date().toISOString().slice(0, 10)}.md`;
        notesMod.downloadMarkdownFile(fname, markdown);
        flashToast(`已导出个人笔记（${stats.notes} 条笔记 · ${stats.mastered} 项掌握 · ${stats.wrongs} 道错题）`);
      } else {
        notesMod.openPrintableNotesWindow(markdown);
      }
    },
    [ensureFullStudyData, mockDataset, mockPractice, userState, flashToast],
  );

  const handleExportNotesMd = useCallback(() => {
    void buildNotesAndExport('download');
  }, [buildNotesAndExport]);

  const handlePrintNotes = useCallback(() => {
    void buildNotesAndExport('print');
  }, [buildNotesAndExport]);

  // Cross-view jumps
  const handleOpenContext = useCallback((corpusId: string, highlight?: string) => {
    setDrawerTarget({ kind: 'textbook', corpusId, highlight });
  }, []);

  const handleOpenPptRef = useCallback(
    (docFile: string, slideNum: number, highlight?: string) => {
      setDrawerTarget({ kind: 'ppt', docFile, slideNum, highlight });
    },
    [],
  );

  const handleOpenPdf = useCallback(
    (target: Extract<ContextDrawerTarget, { kind: 'pdf' }>) => {
      setDrawerTarget(target);
    },
    [],
  );

  const handleJumpToCard = useCallback((cardId: string) => {
    setSelectedChapter('all');
    setSelectedCardId(cardId);
    setActiveView('knowledge');
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const handleJumpToProblem = useCallback((problemId: string) => {
    setSelectedChapter('all');
    setSelectedProblemId(problemId);
    setActiveView('problems');
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const handleJumpToReaderQuery = useCallback((q: string) => {
    setReaderSeedQuery(q);
    setReaderSeedSubTab('search');
    setReaderSeedDoc('all');
    setActiveView('reader');
    setReaderFocusNonce((n) => n + 1);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const handleJumpToReaderDoc = useCallback((docFile: string, isPpt: boolean) => {
    setReaderSeedQuery('');
    setReaderSeedSubTab(isPpt ? 'ppt' : 'search');
    setReaderSeedDoc(docFile);
    setActiveView('reader');
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const handleJumpToChapterCards = useCallback((chapterId: string) => {
    setSelectedChapter(chapterId);
    const first = STUDY_INDEX.cardIndex.find((c) => c.chapterId === chapterId);
    if (first) setSelectedCardId(first.id);
    setActiveView('knowledge');
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const handleJumpToChapterProblems = useCallback((chapterId: string) => {
    setSelectedChapter(chapterId);
    const first = STUDY_INDEX.problemIndex.find((p) => p.chapterId === chapterId);
    if (first) setSelectedProblemId(first.id);
    setActiveView('problems');
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const handleMinimalJumpToChapterPractice = useCallback((chapterId: string) => {
    const paperId = CHAPTER_TEXTBOOK_PAPER_ID[chapterId];
    setMockSeedChapter(undefined);
    setMockSeedQuestionIdx(0);
    setMockSeedComposePreset(undefined);
    if (paperId) {
      setMockSeedTab('paper');
      setMockSeedPaperId(paperId);
    } else {
      setMockSeedTab('teacher');
      setMockSeedPaperId(undefined);
    }
    setMockJumpNonce((n) => n + 1);
    setMinimalSection('practice');
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const handleJumpToChapterQuiz = useCallback((chapterId: string) => {
    setMockSeedPaperId(undefined);
    setMockSeedQuestionIdx(undefined);
    setMockSeedTab(undefined);
    setMockSeedChapter(chapterId);
    setMockJumpNonce((n) => n + 1);
    setActiveView('mockbank');
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const handleJumpToPaper = useCallback((paperId: number, questionIdx?: number) => {
    setMockSeedChapter(undefined);
    setMockSeedTab('paper');
    setMockSeedPaperId(paperId);
    setMockSeedQuestionIdx(questionIdx);
    setMockJumpNonce((n) => n + 1);
    setActiveView('mockbank');
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const handleJumpToSrsReview = useCallback(() => {
    setMockSeedChapter(undefined);
    setMockSeedPaperId(undefined);
    setMockSeedQuestionIdx(undefined);
    setMockSeedComposePreset(undefined);
    setMockSeedTab('srs');
    setMockJumpNonce((n) => n + 1);
    setActiveView('mockbank');
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const handleJumpToTeacherFocus = useCallback(
    (mode: 'core23' | 'related_calc' | 'related_obj' | 'related_all' = 'core23') => {
      setMockSeedChapter(undefined);
      setMockSeedPaperId(undefined);
      setMockSeedQuestionIdx(undefined);
      setMockSeedComposePreset(undefined);
      setMockSeedTeacherMode(mode);
      setMockSeedTab('teacher');
      setMockJumpNonce((n) => n + 1);
      setActiveView('mockbank');
      window.scrollTo({ top: 0, behavior: 'auto' });
    },
    [],
  );

  const handleJumpToTeacherCompose = useCallback(() => {
    setMockSeedChapter(undefined);
    setMockSeedPaperId(undefined);
    setMockSeedQuestionIdx(undefined);
    setMockSeedTab('compose');
    setMockSeedComposePreset('teacher');
    setMockJumpNonce((n) => n + 1);
    setActiveView('mockbank');
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const solvedCount = useMemo(
    () => Object.values(userState.solvedProblems).filter(Boolean).length,
    [userState.solvedProblems],
  );

  const dueSrsCount = useMemo(() => {
    const now = Date.now();
    return Object.values(srsState).filter((item) => isSrsDue(item, now)).length;
  }, [srsState]);

  const latestRoundAcc =
    mockPractice.paperSubmissions.length > 0
      ? `${mockPractice.paperSubmissions[0].accuracyPct}%`
      : '待刷';

  const planMetrics = useMemo(() => {
    let weakCount = 0;
    let weakestId = STUDY_INDEX.chapters[0]?.id ?? 'ch1';
    let weakestLabel = '第1章 绪论';
    let minScore = 999;

    for (const ch of STUDY_INDEX.chapters) {
      const chCards = STUDY_INDEX.cardIndex.filter((c) => c.chapterId === ch.id);
      let aTot = 0;
      let aDone = 0;
      for (const c of chCards) {
        aTot += c.anchorCount;
        for (let i = 0; i < c.anchorCount; i += 1) {
          if (userState.checkedIds[`${c.id}-a-${i}`]) aDone += 1;
        }
      }
      const chProbs = STUDY_INDEX.problemIndex.filter((p) => p.chapterId === ch.id);
      const pDone = chProbs.filter((p) => Boolean(userState.solvedProblems[p.id])).length;
      const pct =
        chProbs.length > 0
          ? Math.round(((aTot > 0 ? (aDone / aTot) * 100 : 0) + (pDone / chProbs.length) * 100) / 2)
          : aTot > 0
            ? Math.round((aDone / aTot) * 100)
            : 0;
      if (pct < 80) weakCount += 1;
      if (pct < minScore) {
        minScore = pct;
        weakestId = ch.id;
        weakestLabel = ch.num === 8 ? `第8–9章 ${ch.title}` : `第${ch.num}章 ${ch.title}`;
      }
    }

    const donePapers = new Set(
      mockPractice.paperSubmissions.filter((s) => s.paperId > 0 && s.paperId <= 22).map((s) => s.paperId),
    ).size;
    const remainingSets = Math.max(0, 22 - donePapers);

    return { weakCount, weakestId, weakestLabel, remainingSets };
  }, [userState.checkedIds, userState.solvedProblems, mockPractice.paperSubmissions]);

  const isMac =
    typeof navigator !== 'undefined' &&
    /mac|iphone|ipad/i.test(navigator.platform || navigator.userAgent);

  const appearanceControl = (
    <div className="appearance-wrap" ref={appearanceRef}>
      <button
        type="button"
        className={appearanceOpen ? 'appearance-btn appearance-btn--open' : 'appearance-btn'}
        aria-expanded={appearanceOpen}
        aria-haspopup="dialog"
        aria-label="切换外观与界面布局"
        title="切换极简版/完整版与浅色/深色外观"
        onClick={() => setAppearanceOpen((v) => !v)}
      >
        {theme === 'dark' ? (
          <Moon size={15} aria-hidden="true" />
        ) : (
          <Sun size={15} aria-hidden="true" />
        )}
        <span>外观</span>
      </button>

      {appearanceOpen && (
        <div className="appearance-popover" role="dialog" aria-label="外观设置">
          <div className="appearance-popover__group">
            <span className="appearance-popover__label">界面布局</span>
            <div className="appearance-seg" role="group" aria-label="选择界面布局">
              <button
                type="button"
                className={
                  uiMode === 'minimal'
                    ? 'appearance-seg__btn appearance-seg__btn--active'
                    : 'appearance-seg__btn'
                }
                aria-pressed={uiMode === 'minimal'}
                onClick={() => handleSetUiMode('minimal')}
              >
                极简版
              </button>
              <button
                type="button"
                className={
                  uiMode === 'classic'
                    ? 'appearance-seg__btn appearance-seg__btn--active'
                    : 'appearance-seg__btn'
                }
                aria-pressed={uiMode === 'classic'}
                onClick={() => handleSetUiMode('classic')}
              >
                完整工作台
              </button>
            </div>
            <p className="appearance-popover__hint">
              {uiMode === 'minimal'
                ? '只保留「公式与应用」与「题目与详解」两大板块'
                : '展开全部七板块工作台与统计面板'}
            </p>
          </div>

          <div className="appearance-popover__divider" />

          <div className="appearance-popover__group">
            <span className="appearance-popover__label">配色主题</span>
            <div className="appearance-seg" role="group" aria-label="选择配色主题">
              <button
                type="button"
                className={
                  theme === 'light'
                    ? 'appearance-seg__btn appearance-seg__btn--active'
                    : 'appearance-seg__btn'
                }
                aria-pressed={theme === 'light'}
                onClick={() => handleSetTheme('light')}
              >
                <Sun size={13} aria-hidden="true" />
                <span>米黄浅色</span>
              </button>
              <button
                type="button"
                className={
                  theme === 'dark'
                    ? 'appearance-seg__btn appearance-seg__btn--active'
                    : 'appearance-seg__btn'
                }
                aria-pressed={theme === 'dark'}
                onClick={() => handleSetTheme('dark')}
              >
                <Moon size={13} aria-hidden="true" />
                <span>墨黑深色</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <div
      className={[
        'app-shell',
        mobileQuizFocus ? 'app-shell--quiz-focus' : '',
        uiMode === 'minimal' ? 'app-shell--minimal' : '',
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <ToastNotice message={globalToast} />

      <a className="skip-link" href="#main-workspace">
        跳至模拟电子技术复习工作区
      </a>

      <WeChatNoticeBanner
        visible={inWeChat && !wechatDismissed}
        onDismiss={() => setWechatDismissed(true)}
        onExportBackup={handleExportUnifiedBackup}
      />

      {uiMode === 'minimal' ? (
        <header className={scrolled ? 'minimal-topbar minimal-topbar--scrolled' : 'minimal-topbar'}>
          <div className="minimal-topbar__inner">
            <a
              href="?section=formulas"
              className="brand minimal-brand"
              onClick={(e) => {
                e.preventDefault();
                setMinimalSection('formulas');
              }}
            >
              <span className="brand__mark" aria-hidden="true">
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none">
                  <path
                    d="M1.8 8.8H5M1.8 15.2H5"
                    stroke="currentColor"
                    strokeWidth="1.9"
                    strokeLinecap="round"
                  />
                  <path
                    d="M5 4.2L15.4 12L5 19.8Z"
                    stroke="currentColor"
                    strokeWidth="1.9"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M7.2 9.6H9.6M8.4 8.4V10.8M7.2 14.4H9.6"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  />
                  <path
                    d="M15.4 12C16.2 12 16.5 7.2 17.6 7.2C18.7 7.2 18.9 16.8 20 16.8C21.1 16.8 21.4 12 22.2 12"
                    stroke="currentColor"
                    strokeWidth="1.9"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
              <span className="brand__name">模拟电子技术</span>
            </a>

            <nav className="minimal-nav" role="tablist" aria-label="极简双板块导航">
              <button
                id="minimal-tab-formulas"
                type="button"
                role="tab"
                className={
                  minimalSection === 'formulas'
                    ? 'minimal-nav__tab minimal-nav__tab--active'
                    : 'minimal-nav__tab'
                }
                aria-selected={minimalSection === 'formulas'}
                aria-controls="minimal-panel-formulas"
                onClick={() => {
                  setMinimalSection('formulas');
                  window.scrollTo({ top: 0, behavior: 'auto' });
                }}
              >
                <SlidersHorizontal size={15} aria-hidden="true" />
                <span>公式与应用</span>
              </button>
              <button
                id="minimal-tab-practice"
                type="button"
                role="tab"
                className={
                  minimalSection === 'practice'
                    ? 'minimal-nav__tab minimal-nav__tab--active'
                    : 'minimal-nav__tab'
                }
                aria-selected={minimalSection === 'practice'}
                aria-controls="minimal-panel-practice"
                onClick={() => {
                  if (!mockSeedTab) setMockSeedTab('teacher');
                  setMinimalSection('practice');
                  window.scrollTo({ top: 0, behavior: 'auto' });
                }}
              >
                <Layers size={15} aria-hidden="true" />
                <span>题目与详解</span>
              </button>
            </nav>

            <div className="minimal-topbar__actions">
              <button
                type="button"
                className="icon-btn"
                onClick={() => setPaletteOpen(true)}
                aria-label="全局快搜"
                title={isMac ? '全局快搜 ⌘K' : '全局快搜 Ctrl K'}
              >
                <Search size={16} aria-hidden="true" />
              </button>
              {appearanceControl}
            </div>
          </div>
        </header>
      ) : (
      <header className={scrolled ? 'topbar topbar--scrolled' : 'topbar'}>
        <div className="topbar__inner">
          <a
            href="?view=framework"
            className="brand"
            onClick={(e) => {
              e.preventDefault();
              setActiveView('framework');
            }}
          >
            <span className="brand__mark" aria-hidden="true">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                <path
                  d="M1.8 8.8H5M1.8 15.2H5"
                  stroke="currentColor"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                />
                <path
                  d="M5 4.2L15.4 12L5 19.8Z"
                  stroke="currentColor"
                  strokeWidth="1.9"
                  strokeLinejoin="round"
                />
                <path
                  d="M7.2 9.6H9.6M8.4 8.4V10.8M7.2 14.4H9.6"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
                <path
                  d="M15.4 12C16.2 12 16.5 7.2 17.6 7.2C18.7 7.2 18.9 16.8 20 16.8C21.1 16.8 21.4 12 22.2 12"
                  stroke="currentColor"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                />
              </svg>
            </span>
            <span className="brand__name">模拟电子技术工作台</span>
          </a>

          <nav className="primary-tabs" role="tablist" aria-label="复习工作台主视图">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const selected = activeView === item.id;
              return (
                <button
                  key={item.id}
                  id={`tab-${item.id}`}
                  type="button"
                  role="tab"
                  className="primary-tab"
                  aria-selected={selected}
                  aria-controls={`panel-${item.id}`}
                  title={item.title}
                  onClick={() => setActiveView(item.id)}
                >
                  <Icon size={16} aria-hidden="true" />
                  <span className="primary-tab__full">{item.label}</span>
                  <span className="primary-tab__short">{item.shortLabel}</span>
                </button>
              );
            })}
          </nav>

          <div className="topbar__actions">
            <button
              type="button"
              className="topbar-search-btn"
              onClick={() => setPaletteOpen(true)}
              aria-label="打开全局快搜与直达（快捷键 Ctrl+K）"
              title="打开全局快搜与直达（Ctrl/⌘ K）"
            >
              <Search size={15} aria-hidden="true" />
              <span className="topbar-search-btn__label">搜索</span>
              <kbd className="kbd-hint">{isMac ? '⌘K' : 'Ctrl K'}</kbd>
            </button>

            {dueSrsCount > 0 && (
              <button
                type="button"
                className="srs-due-pill num"
                onClick={handleJumpToSrsReview}
                title="点击前往今日待复习错题"
              >
                今日待复习 {dueSrsCount} 题
              </button>
            )}

            <ExamCountdownPopover
              solvedCount={solvedCount}
              totalProblems={STUDY_INDEX.problemIndex.length}
              latestRoundAcc={latestRoundAcc}
              examDate={examDate}
              onChangeExamDate={handleChangeExamDate}
              weakChaptersCount={planMetrics.weakCount}
              weakestChapterLabel={planMetrics.weakestLabel}
              remainingSetsCount={planMetrics.remainingSets}
              dueSrsCount={dueSrsCount}
              onJumpToWeakest={() => handleJumpToChapterCards(planMetrics.weakestId)}
              onJumpToProblems={() => setActiveView('problems')}
              onExportNotesMd={handleExportNotesMd}
              onPrintNotes={handlePrintNotes}
              onExportBackup={handleExportUnifiedBackup}
            />

            <button
              type="button"
              className="icon-btn topbar-help-btn"
              onClick={() => setShortcutsOpen(true)}
              aria-label="键盘快捷键速查（按 ?）"
              title="键盘快捷键速查（?）"
            >
              <Keyboard size={16} aria-hidden="true" />
            </button>

            {appearanceControl}
          </div>
        </div>
      </header>
      )}

      <main id="main-workspace" className={uiMode === 'minimal' ? 'workspace workspace--minimal' : 'workspace'}>
        {uiMode === 'minimal' ? (
          <div
            id={`minimal-panel-${minimalSection}`}
            role="tabpanel"
            aria-labelledby={`minimal-tab-${minimalSection}`}
            className="workspace__panel workspace__panel--minimal"
          >
            <Suspense fallback={<SkeletonCards count={4} label="正在加载页面内容…" />}>
              {minimalSection === 'formulas' ? (
                <MinimalFormulaStudio onJumpToPractice={handleMinimalJumpToChapterPractice} />
              ) : (
                <MockExamBank
                  minimalMode
                  dataset={mockDataset}
                  loading={mockLoading}
                  error={mockError}
                  onRetryLoad={fetchMockExams}
                  chapters={STUDY_INDEX.chapters}
                  initialChapterFilter={mockSeedChapter}
                  initialPaperId={mockSeedPaperId}
                  initialQuestionIdx={mockSeedQuestionIdx}
                  initialTab={mockSeedTab ?? 'teacher'}
                  initialComposePreset={mockSeedComposePreset}
                  initialTeacherMode={mockSeedTeacherMode}
                  initialJumpNonce={mockJumpNonce}
                  userState={userState}
                  onToggleChecked={handleToggleChecked}
                  onUpdateCustomNote={handleUpdateCustomNote}
                  practiceState={mockPractice}
                  srsState={srsState}
                  resumeState={resumeState}
                  onTrackQuizProgress={handleTrackQuizProgress}
                  onQuizFocusChange={setMobileQuizFocus}
                  onToggleDone={handleToggleMockDone}
                  onToggleBookmark={handleToggleMockBookmark}
                  onRecordOptionSelect={handleRecordOptionSelect}
                  onSubmitMultiOption={handleSubmitMultiOption}
                  onRecordSubjective={handleRecordSubjective}
                  onResetQuestionRound={handleResetQuestionRound}
                  onSubmitExamRound={handleSubmitExamRound}
                  onStartNewRound={handleStartNewRound}
                  onClearReinforcementKeys={handleClearReinforcementKeys}
                  onUpdateSelfNote={handleUpdateMockSelfNote}
                  onExportUnifiedBackup={handleExportUnifiedBackup}
                  onImportUnifiedBackup={handleImportUnifiedBackup}
                  onOpenContext={handleOpenContext}
                  onOpenPptRef={handleOpenPptRef}
                  onOpenPdf={handleOpenPdf}
                  onJumpToDeepProblem={(pid) => {
                    setUiMode('classic');
                    handleJumpToProblem(pid);
                  }}
                />
              )}
            </Suspense>
          </div>
        ) : (
        <div
          id={`panel-${activeView}`}
          role="tabpanel"
          aria-labelledby={`tab-${activeView}`}
          className="workspace__panel"
        >
          {activeView === 'knowledge' && (
            <header className="page-header" aria-label="考点精读页眉">
              <div className="page-header__main">
                <h1>考点精读</h1>
                <p className="page-header__sub">
                  44 节全书分节教材勾画卡（P2 → P281），金橙色标出 206 处可能考点原句，右栏配套「建议写在该段书旁」批注与逐节带读。
                </p>
              </div>
              <div className="page-header__meta">
                {resumeState.knowledgeCardId && resumeState.knowledgeCardId !== selectedCardId && (
                  <button
                    type="button"
                    className="btn btn--secondary btn--sm"
                    onClick={() => handleJumpToCard(resumeState.knowledgeCardId!)}
                  >
                    继续上次卡片
                  </button>
                )}
                <button
                  type="button"
                  className="btn btn--secondary btn--sm"
                  onClick={handleExportNotesMd}
                >
                  <FileText size={14} aria-hidden="true" />
                  <span>导出我的笔记</span>
                </button>
                <span className="badge badge--accent num">
                  {STUDY_INDEX.meta.verifiedQuotesCount} 处教材定位
                </span>
                <UsageTipPopover summary="左侧按章切换考点卡；上方为 PPT 提炼要点与避坑提醒，下方左栏为教材逐字原文（可复制段首或打开上下文），右栏可勾选掌握并自动保存个人笔记。" />
              </div>
            </header>
          )}

          {activeView === 'problems' && (
            <header className="page-header" aria-label="真题精讲页眉">
              <div className="page-header__main">
                <h1>真题精讲</h1>
                <p className="page-header__sub">
                  覆盖全九章的 25 道期末与 A 卷代表题（含第 5 章负反馈 6 道核心压轴大题），配 8 个交互电路原理图解与分步精讲。
                </p>
              </div>
              <div className="page-header__meta">
                {resumeState.problemId && resumeState.problemId !== selectedProblemId && (
                  <button
                    type="button"
                    className="btn btn--secondary btn--sm"
                    onClick={() => handleJumpToProblem(resumeState.problemId!)}
                  >
                    继续上次真题
                  </button>
                )}
                <span className="badge badge--accent num">
                  已掌握 {solvedCount} / {STUDY_INDEX.problemIndex.length}
                </span>
                <UsageTipPopover summary="暖白强边框卡片为试卷原题；下方提供 PPT/教材直达定位、审题触发信号、逐项排除、分步演练播放器及松绿标准答案卡。右上角可切换三种学习模式。" />
              </div>
            </header>
          )}

          {activeView === 'reader' && (
            <header className="page-header" aria-label="全文检索页眉">
              <div className="page-header__main">
                <h1>全文检索</h1>
                <p className="page-header__sub">
                  跨 9 章教材 Word（4,531 段）、25 份雨课堂/专题 PPT（461 页）与真题/实验/课堂笔记智能检索。
                </p>
              </div>
              <div className="page-header__meta">
                <span className="badge badge--accent num">
                  {(
                    STUDY_INDEX.meta.wordParagraphsIndexed +
                    STUDY_INDEX.meta.pptSlidesIndexed +
                    211
                  ).toLocaleString()}{' '}
                  检索单元
                </span>
                <UsageTipPopover
                  summary="支持专业同义词与缩写（BJT→三极管、FET→场效应管、KCMR→共模抑制比、Q点→静态工作点、OCL→互补对称）、拼音首字母（ffk / cffd / zhbjq）与拼写容错；任意界面按 Ctrl/⌘ K 可全局直达。"
                  showRoleLegend={false}
                />
              </div>
            </header>
          )}

          <Suspense fallback={<SkeletonCards count={4} label="正在加载视图模块…" />}>
            {activeView === 'framework' && (
              <KnowledgeFramework
                chapters={STUDY_INDEX.chapters}
                cardIndex={STUDY_INDEX.cardIndex}
                problemIndex={STUDY_INDEX.problemIndex}
                userState={userState}
                mockPractice={mockPractice}
                resumeState={resumeState}
                dueSrsCount={dueSrsCount}
                inWeChat={inWeChat}
                manifest={manifest}
                manifestLoading={manifestLoading}
                manifestError={manifestError}
                onRetryManifest={fetchManifest}
                onClearResume={handleClearResume}
                onExportNotesMd={handleExportNotesMd}
                onSwitchView={setActiveView}
                onJumpToCard={handleJumpToCard}
                onJumpToProblem={handleJumpToProblem}
                onJumpToChapterCards={handleJumpToChapterCards}
                onJumpToChapterProblems={handleJumpToChapterProblems}
                onJumpToChapterQuiz={handleJumpToChapterQuiz}
                onJumpToPaper={handleJumpToPaper}
                onJumpToTeacherFocus={handleJumpToTeacherFocus}
                onJumpToTeacherCompose={handleJumpToTeacherCompose}
                onJumpToSrsReview={handleJumpToSrsReview}
                onJumpToReaderDoc={handleJumpToReaderDoc}
                onOpenPptRef={handleOpenPptRef}
                onOpenPdf={handleOpenPdf}
              />
            )}

            {activeView === 'feedback' && (
              <FeedbackSprintStudio
                cardIndex={STUDY_INDEX.cardIndex}
                problemIndex={STUDY_INDEX.problemIndex}
                userState={userState}
                mockPractice={mockPractice}
                mockDataset={mockDataset}
                onToggleChecked={handleToggleChecked}
                onUpdateCustomNote={handleUpdateCustomNote}
                onOpenContext={handleOpenContext}
                onJumpToPaper={handleJumpToPaper}
                onJumpToChapterQuiz={handleJumpToChapterQuiz}
                onJumpToCard={handleJumpToCard}
                onJumpToProblem={handleJumpToProblem}
                onOpenPptRef={handleOpenPptRef}
              />
            )}

            {activeView === 'cram' && (
              <ExamCramStudio
                onJumpToProblem={handleJumpToProblem}
                onJumpToChapterQuiz={handleJumpToChapterQuiz}
                onJumpToChapterCards={handleJumpToChapterCards}
                onSwitchToFeedback={() => setActiveView('feedback')}
              />
            )}

            {activeView === 'knowledge' &&
              (fullStudyData ? (
                <KnowledgeStudio
                  chapters={fullStudyData.chapters}
                  cards={fullStudyData.knowledgeCards}
                  problems={fullStudyData.problems}
                  selectedChapter={selectedChapter}
                  selectedCardId={selectedCardId}
                  userState={userState}
                  onSelectChapter={setSelectedChapter}
                  onSelectCard={setSelectedCardId}
                  onToggleChecked={handleToggleChecked}
                  onUpdateCustomNote={handleUpdateCustomNote}
                  onOpenContext={handleOpenContext}
                  onOpenPptRef={handleOpenPptRef}
                  onJumpToProblem={handleJumpToProblem}
                />
              ) : (
                <SkeletonCards count={4} label="正在载入 44 节全书教材勾画卡片（206 处考点）…" />
              ))}

            {activeView === 'problems' &&
              (fullStudyData ? (
                <ProblemWalkthrough
                  chapters={fullStudyData.chapters}
                  problems={fullStudyData.problems}
                  selectedChapter={selectedChapter}
                  selectedProblemId={selectedProblemId}
                  studyMode={studyMode}
                  userState={userState}
                  onSelectChapter={setSelectedChapter}
                  onSelectProblem={setSelectedProblemId}
                  onChangeStudyMode={setStudyMode}
                  onToggleChecked={handleToggleChecked}
                  onUpdateCustomNote={handleUpdateCustomNote}
                  onToggleSolved={handleToggleSolved}
                  onPracticeMcqPick={handlePracticeMcqPick}
                  onPracticeDraftChange={handlePracticeDraftChange}
                  onPracticeRate={handlePracticeRate}
                  onPracticeReset={handlePracticeReset}
                  onOpenContext={handleOpenContext}
                  onOpenPptRef={handleOpenPptRef}
                />
              ) : (
                <SkeletonCards count={4} label="正在载入 25 道模电真题精讲与交互电路图解…" />
              ))}

            {activeView === 'mockbank' && (
              <MockExamBank
                dataset={mockDataset}
                loading={mockLoading}
                error={mockError}
                onRetryLoad={fetchMockExams}
                chapters={STUDY_INDEX.chapters}
                initialChapterFilter={mockSeedChapter}
                initialPaperId={mockSeedPaperId}
                initialQuestionIdx={mockSeedQuestionIdx}
                initialTab={mockSeedTab}
                initialComposePreset={mockSeedComposePreset}
                initialTeacherMode={mockSeedTeacherMode}
                initialJumpNonce={mockJumpNonce}
                userState={userState}
                onToggleChecked={handleToggleChecked}
                onUpdateCustomNote={handleUpdateCustomNote}
                practiceState={mockPractice}
                srsState={srsState}
                resumeState={resumeState}
                onTrackQuizProgress={handleTrackQuizProgress}
                onQuizFocusChange={setMobileQuizFocus}
                onToggleDone={handleToggleMockDone}
                onToggleBookmark={handleToggleMockBookmark}
                onRecordOptionSelect={handleRecordOptionSelect}
                onSubmitMultiOption={handleSubmitMultiOption}
                onRecordSubjective={handleRecordSubjective}
                onResetQuestionRound={handleResetQuestionRound}
                onSubmitExamRound={handleSubmitExamRound}
                onStartNewRound={handleStartNewRound}
                onClearReinforcementKeys={handleClearReinforcementKeys}
                onUpdateSelfNote={handleUpdateMockSelfNote}
                onExportUnifiedBackup={handleExportUnifiedBackup}
                onImportUnifiedBackup={handleImportUnifiedBackup}
                onOpenContext={handleOpenContext}
                onOpenPptRef={handleOpenPptRef}
                onOpenPdf={handleOpenPdf}
                onJumpToDeepProblem={handleJumpToProblem}
              />
            )}

            {activeView === 'reader' && (
              <TextbookReader
                corpus={corpus}
                loading={corpusLoading}
                error={corpusError}
                pptCorpus={pptCorpus}
                pptLoading={pptLoading}
                pptError={pptError}
                notesCorpus={notesCorpus}
                notesLoading={notesLoading}
                notesError={notesError}
                cards={fullStudyData?.knowledgeCards ?? []}
                problems={fullStudyData?.problems ?? []}
                userState={userState}
                initialQuery={readerSeedQuery}
                initialSubTab={readerSeedSubTab}
                initialDocFilter={readerSeedDoc}
                focusSearchNonce={readerFocusNonce}
                onRetryLoad={fetchCorpus}
                onRetryPptLoad={fetchPptCorpus}
                onRetryNotesLoad={fetchNotesCorpus}
                onToggleChecked={handleToggleChecked}
                onOpenContext={handleOpenContext}
                onOpenPptRef={handleOpenPptRef}
                onOpenPdf={handleOpenPdf}
                onExportNotesMd={handleExportNotesMd}
                onPrintNotes={handlePrintNotes}
              />
            )}
          </Suspense>
        </div>
        )}
      </main>

      {/* Mobile bottom tab bar (< 768px; automatically hidden during phone quiz focus mode) */}
      {uiMode === 'minimal' ? (
        <nav className="mobile-bottom-nav mobile-bottom-nav--minimal" role="tablist" aria-label="移动端双板块导航">
          <button
            type="button"
            role="tab"
            className="mobile-bottom-nav__btn"
            aria-selected={minimalSection === 'formulas'}
            onClick={() => setMinimalSection('formulas')}
          >
            <SlidersHorizontal size={19} aria-hidden="true" />
            <span>公式与应用</span>
          </button>
          <button
            type="button"
            role="tab"
            className="mobile-bottom-nav__btn"
            aria-selected={minimalSection === 'practice'}
            onClick={() => {
              if (!mockSeedTab) setMockSeedTab('teacher');
              setMinimalSection('practice');
            }}
          >
            <Layers size={19} aria-hidden="true" />
            <span>题目与详解</span>
          </button>
        </nav>
      ) : (
      <nav className="mobile-bottom-nav" role="tablist" aria-label="移动端主导航">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const selected = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              className="mobile-bottom-nav__btn"
              aria-selected={selected}
              aria-controls={`panel-${item.id}`}
              onClick={() => setActiveView(item.id)}
            >
              <Icon size={20} aria-hidden="true" />
              <span>{item.shortLabel}</span>
            </button>
          );
        })}
      </nav>
      )}

      {drawerTarget && (
        <Suspense fallback={null}>
          <ContextDrawer
            target={drawerTarget}
            corpus={corpus}
            corpusLoading={corpusLoading}
            corpusError={corpusError}
            onRetryCorpus={fetchCorpus}
            pptCorpus={pptCorpus}
            pptLoading={pptLoading}
            pptError={pptError}
            onRetryPpt={fetchPptCorpus}
            notesCorpus={notesCorpus}
            onClose={() => setDrawerTarget(null)}
          />
        </Suspense>
      )}

      {paletteOpen && (
        <Suspense fallback={null}>
          <CommandPaletteModal
            open={paletteOpen}
            cards={STUDY_INDEX.cardIndex}
            problems={STUDY_INDEX.problemIndex}
            papers={mockDataset?.papers}
            onClose={() => setPaletteOpen(false)}
            onSelectCard={(cid) => {
              setUiMode('classic');
              handleJumpToCard(cid);
            }}
            onSelectProblem={(pid) => {
              setUiMode('classic');
              handleJumpToProblem(pid);
            }}
            onSelectPaper={(pid) => {
              if (uiMode === 'minimal') {
                setMockSeedChapter(undefined);
                setMockSeedTab('paper');
                setMockSeedPaperId(pid);
                setMockSeedQuestionIdx(0);
                setMockJumpNonce((n) => n + 1);
                setMinimalSection('practice');
              } else {
                handleJumpToPaper(pid);
              }
            }}
            onSearchReader={(q) => {
              setUiMode('classic');
              handleJumpToReaderQuery(q);
            }}
          />
        </Suspense>
      )}

      {swWaitingWorker && (
        <div className="sw-update-toast no-print" role="status" aria-live="polite">
          <span>发现新版本内容已就绪</span>
          <button
            type="button"
            className="btn btn--primary btn--xs"
            onClick={() => swWaitingWorker.postMessage({ type: 'SKIP_WAITING' })}
          >
            <RefreshCw size={13} aria-hidden="true" />
            <span>点击刷新</span>
          </button>
          <button
            type="button"
            className="icon-btn icon-btn--xs"
            aria-label="稍后刷新"
            onClick={() => setSwWaitingWorker(null)}
          >
            <X size={14} aria-hidden="true" />
          </button>
        </div>
      )}

      {shortcutsOpen && (
        <Suspense fallback={null}>
          <ShortcutsHelpModal open={shortcutsOpen} onClose={() => setShortcutsOpen(false)} />
        </Suspense>
      )}
    </div>
  );
}
