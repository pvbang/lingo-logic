import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Eye,
  RotateCw,
  Search,
  Sparkles,
} from 'lucide-react';
import type { LevelId, PriorityVocabEntry, VocabSrsStatus } from '../types/learning';
import {
  buildFlashcardDeck,
  buildVocabQuizChoices,
  filterPriorityVocab,
  type FlashcardDeckId,
  type VocabSortBy,
  type VocabStatusFilter,
} from '../utils/learningEngine';
import { AudioButton } from './AudioButton';
import { WordIllustration } from './WordIllustration';
import { WordLabView } from './WordLabView';

type VocabHubSubTab = 'catalog' | 'flashcards' | 'builder' | 'affixes';
type PracticeMode = 'flashcard' | 'quiz';

interface VocabHubViewProps {
  vocabStatus: Record<string, VocabSrsStatus>;
  onSetVocabStatus: (rank: number, status: VocabSrsStatus | null) => void;
}

const PAGE_SIZE = 24;

const LEVEL_OPTIONS: { id: LevelId | 'ALL'; label: string }[] = [
  { id: 'ALL', label: 'Tất cả cấp độ' },
  { id: '1A', label: 'Level 1A (A1)' },
  { id: '1B', label: 'Level 1B (A2)' },
  { id: '2A', label: 'Level 2A (B1)' },
  { id: '2B', label: 'Level 2B (B2)' },
  { id: '3', label: 'Level 3 (C1)' },
];

const POS_OPTIONS = [
  { id: 'ALL', label: 'Mọi từ loại' },
  { id: 'Danh từ', label: 'Danh từ' },
  { id: 'Động từ', label: 'Động từ' },
  { id: 'Tính từ', label: 'Tính từ' },
  { id: 'Trạng từ', label: 'Trạng từ' },
];

const STATUS_OPTIONS: { id: VocabStatusFilter; label: string }[] = [
  { id: 'ALL', label: 'Tất cả' },
  { id: 'new', label: 'Chưa học' },
  { id: 'learning', label: 'Cần ôn' },
  { id: 'mastered', label: 'Đã thuộc' },
];

const DECK_OPTIONS: { id: FlashcardDeckId; label: string; desc: string }[] = [
  { id: 'top500', label: 'Top 500 ưu tiên', desc: '500 từ xuất hiện nhiều nhất (#1–#500)' },
  { id: 'top1000', label: 'Top 1000 ưu tiên', desc: '1000 từ giao tiếp cốt lõi (#1–#1000)' },
  { id: 'review', label: 'Cần ôn tập', desc: 'Các từ bạn vừa đánh dấu chưa nhớ' },
  { id: '1A', label: 'Level 1A (A1)', desc: '489 từ sinh tồn cho người mới' },
  { id: '1B', label: 'Level 1B (A2)', desc: '521 từ giao tiếp hàng ngày' },
  { id: '2A', label: 'Level 2A (B1)', desc: '465 từ giao tiếp trôi chảy' },
  { id: '2B', label: 'Level 2B (B2)', desc: '882 từ công việc & thảo luận' },
  { id: '3', label: 'Level 3 (C1)', desc: '1000 từ chuyên sâu & học thuật' },
];

let cachedVocabList: PriorityVocabEntry[] | null = null;

export function VocabHubView({ vocabStatus, onSetVocabStatus }: VocabHubViewProps) {
  const [subTab, setSubTab] = useState<VocabHubSubTab>('catalog');
  const [entries, setEntries] = useState<PriorityVocabEntry[]>(() => cachedVocabList ?? []);
  const [loading, setLoading] = useState<boolean>(() => cachedVocabList === null);
  const [loadError, setLoadError] = useState<string | null>(null);

  // Catalog filters & pagination
  const [query, setQuery] = useState('');
  const [levelFilter, setLevelFilter] = useState<LevelId | 'ALL'>('ALL');
  const [posFilter, setPosFilter] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<VocabStatusFilter>('ALL');
  const [sortBy, setSortBy] = useState<VocabSortBy>('priority');
  const [page, setPage] = useState(1);

  // Flashcard SRS & Quiz state
  const [deckId, setDeckId] = useState<FlashcardDeckId>('top500');
  const [practiceMode, setPracticeMode] = useState<PracticeMode>('flashcard');
  const [cardIndex, setCardIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [showEnHint, setShowEnHint] = useState(false);
  const [sessionReviewed, setSessionReviewed] = useState(0);
  const [selectedQuizAnswer, setSelectedQuizAnswer] = useState<string | null>(null);

  const loadVocabDataset = useCallback(async () => {
    if (cachedVocabList) {
      setEntries(cachedVocabList);
      setLoading(false);
      setLoadError(null);
      return;
    }
    setLoading(true);
    setLoadError(null);
    try {
      const response = await fetch('./data/vocab-3000.json');
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      const data = (await response.json()) as PriorityVocabEntry[];
      cachedVocabList = data;
      setEntries(data);
    } catch {
      setLoadError('Không thể tải kho 3.357 từ vựng. Vui lòng thử tải lại.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadVocabDataset();
  }, [loadVocabDataset]);

  const summary = useMemo(() => {
    let mastered = 0;
    let learning = 0;
    for (const status of Object.values(vocabStatus)) {
      if (status === 'mastered') mastered++;
      else if (status === 'learning') learning++;
    }
    return { total: entries.length, mastered, learning };
  }, [entries.length, vocabStatus]);

  const filteredEntries = useMemo(
    () =>
      filterPriorityVocab(entries, {
        levelFilter,
        posFilter,
        statusFilter,
        query,
        sortBy,
        vocabStatus,
      }),
    [entries, levelFilter, posFilter, statusFilter, query, sortBy, vocabStatus],
  );

  const totalPages = Math.max(1, Math.ceil(filteredEntries.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);

  useEffect(() => {
    setPage(1);
  }, [query, levelFilter, posFilter, statusFilter, sortBy]);

  const pagedEntries = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredEntries.slice(start, start + PAGE_SIZE);
  }, [filteredEntries, safePage]);

  // Flashcard deck (snapshot order when deck changes so rating a word doesn't jump indexes unpredictably)
  const deckQueue = useMemo(
    () => buildFlashcardDeck(entries, deckId, vocabStatus),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [entries, deckId],
  );

  const activeCard: PriorityVocabEntry | null =
    deckQueue.length > 0 ? deckQueue[cardIndex % deckQueue.length] : null;

  const quizChoices = useMemo(() => {
    if (!activeCard || entries.length < 4) return [];
    return buildVocabQuizChoices(activeCard, entries);
  }, [activeCard, entries]);

  useEffect(() => {
    setCardIndex(0);
    setIsFlipped(false);
    setShowEnHint(false);
    setSelectedQuizAnswer(null);
  }, [deckId, practiceMode]);

  const handleAdvanceCard = useCallback(() => {
    setIsFlipped(false);
    setShowEnHint(false);
    setSelectedQuizAnswer(null);
    setCardIndex((prev) => (deckQueue.length > 0 ? (prev + 1) % deckQueue.length : 0));
  }, [deckQueue.length]);

  const handleRateFlashcard = (status: VocabSrsStatus) => {
    if (!activeCard) return;
    onSetVocabStatus(activeCard.r, status);
    setSessionReviewed((n) => n + 1);
    handleAdvanceCard();
  };

  const handlePickQuizAnswer = (choice: string) => {
    if (!activeCard || selectedQuizAnswer !== null) return;
    setSelectedQuizAnswer(choice);
    const isCorrect = choice === activeCard.v;
    onSetVocabStatus(activeCard.r, isCorrect ? 'mastered' : 'learning');
    setSessionReviewed((n) => n + 1);
  };

  useEffect(() => {
    if (subTab !== 'flashcards' || practiceMode !== 'flashcard') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' && document.activeElement?.tagName !== 'BUTTON') {
        e.preventDefault();
        setIsFlipped((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [subTab, practiceMode]);

  const activeDeckMeta = DECK_OPTIONS.find((d) => d.id === deckId) ?? DECK_OPTIONS[0];

  return (
    <div className="mx-auto max-w-6xl px-4 pb-8 pt-8 sm:px-6 sm:pt-12">
      {/* Page Header & 4-Tab Switcher */}
      <div className="flex flex-col justify-between gap-6 border-b border-slate-200 pb-6 lg:flex-row lg:items-end">
        <div>
          <p className="text-xs font-medium text-blue-700">
            Kho 3.357 từ cốt lõi Oxford A1–C1 · Xếp hạng ưu tiên theo tần suất giao tiếp thực tế
          </p>
          <h1 className="mt-1.5 text-3xl font-bold tracking-tight text-slate-900">
            3.000+ Từ Vựng Ưu Tiên, Flashcard &amp; Gốc Từ
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">
            Học đúng từ xuất hiện nhiều nhất trước — kèm hình ảnh minh họa, phiên âm IPA chuẩn Mỹ,
            audio nghe nhại, thẻ lật SRS thông minh và xưởng lắp ghép gốc từ Latin.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Chế độ học từ vựng"
          className="grid w-full grid-cols-2 gap-1 rounded-lg bg-slate-100 p-1 sm:inline-flex sm:w-auto sm:items-center shrink-0"
        >
          {(
            [
              { id: 'catalog', label: 'Kho 3.357 từ' },
              { id: 'flashcards', label: 'Flashcard & Quiz' },
              { id: 'builder', label: 'Xưởng gốc từ' },
              { id: 'affixes', label: 'Tiền/hậu tố' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={subTab === tab.id}
              onClick={() => setSubTab(tab.id)}
              className={`h-9 rounded-md px-3 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 ${
                subTab === tab.id
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Loading / Error State for Catalog & Flashcards */}
      {(subTab === 'catalog' || subTab === 'flashcards') && loading && (
        <div className="mt-8 rounded-xl border border-slate-200 bg-white p-12 text-center">
          <p className="text-sm font-medium text-slate-700">
            Đang nạp 3.357 từ vựng ưu tiên kèm phiên âm IPA...
          </p>
        </div>
      )}

      {(subTab === 'catalog' || subTab === 'flashcards') && !loading && loadError && (
        <div className="mt-8 rounded-xl border border-rose-200 bg-white p-10 text-center">
          <p className="text-base font-semibold text-rose-800">{loadError}</p>
          <button
            type="button"
            onClick={() => void loadVocabDataset()}
            className="mt-4 inline-flex h-10 items-center rounded-lg bg-blue-700 px-4 text-xs font-semibold text-white hover:bg-blue-800"
          >
            Thử tải lại
          </button>
        </div>
      )}

      {/* SUB-TAB 1: 3,357 PRIORITY VOCABULARY CATALOG */}
      {subTab === 'catalog' && !loading && !loadError && (
        <div className="mt-8 space-y-6">
          {/* Compact 3-metric mastery strip */}
          <div className="grid gap-px overflow-hidden rounded-xl border border-slate-200 bg-slate-200 sm:grid-cols-3">
            <div className="bg-white px-5 py-4">
              <p className="text-xs font-medium text-slate-500">Tổng kho từ ưu tiên</p>
              <p className="mt-1 font-display text-2xl font-bold text-slate-900 tabular-nums">
                {summary.total.toLocaleString('vi-VN')} từ
              </p>
              <p className="mt-0.5 text-xs text-slate-500">
                Xếp thứ tự #1 → #{summary.total} theo tần suất
              </p>
            </div>
            <div className="bg-white px-5 py-4">
              <p className="text-xs font-medium text-slate-500">Đã thuộc vững</p>
              <p
                data-testid="vocab-mastered-count"
                className="mt-1 font-display text-2xl font-bold text-emerald-700 tabular-nums"
              >
                {summary.mastered.toLocaleString('vi-VN')} từ
              </p>
              <p className="mt-0.5 text-xs text-slate-500">
                Tự động lưu trên trình duyệt của bạn
              </p>
            </div>
            <div className="flex items-center justify-between gap-4 bg-white px-5 py-4">
              <div>
                <p className="text-xs font-medium text-slate-500">Đang cần ôn lại</p>
                <p className="mt-1 font-display text-2xl font-bold text-amber-700 tabular-nums">
                  {summary.learning.toLocaleString('vi-VN')} từ
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setDeckId(summary.learning > 0 ? 'review' : 'top500');
                  setSubTab('flashcards');
                }}
                className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-blue-700 px-3.5 text-xs font-semibold text-white transition-colors hover:bg-blue-800 whitespace-nowrap shrink-0"
              >
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Luyện Flashcard</span>
              </button>
            </div>
          </div>

          {/* Search + Filters bar */}
          <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
            <div className="grid gap-3 md:grid-cols-12">
              <div className="relative md:col-span-5">
                <label htmlFor="priority-vocab-search" className="sr-only">
                  Tìm từ tiếng Anh, nghĩa tiếng Việt hoặc định nghĩa
                </label>
                <Search
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />
                <input
                  id="priority-vocab-search"
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Tìm trong 3.357 từ (Anh hoặc Việt)..."
                  className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 pl-10 pr-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-700 focus:bg-white focus:outline-none"
                />
              </div>

              <div className="md:col-span-3">
                <label htmlFor="vocab-level-select" className="sr-only">
                  Lọc theo cấp độ
                </label>
                <select
                  id="vocab-level-select"
                  value={levelFilter}
                  onChange={(e) => setLevelFilter(e.target.value as LevelId | 'ALL')}
                  className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-800 focus:border-blue-700 focus:outline-none"
                >
                  {LEVEL_OPTIONS.map((opt) => (
                    <option key={opt.id} value={opt.id}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-2">
                <label htmlFor="vocab-pos-select" className="sr-only">
                  Lọc theo từ loại
                </label>
                <select
                  id="vocab-pos-select"
                  value={posFilter}
                  onChange={(e) => setPosFilter(e.target.value)}
                  className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-800 focus:border-blue-700 focus:outline-none"
                >
                  {POS_OPTIONS.map((opt) => (
                    <option key={opt.id} value={opt.id}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-2">
                <label htmlFor="vocab-sort-select" className="sr-only">
                  Sắp xếp từ vựng
                </label>
                <select
                  id="vocab-sort-select"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as VocabSortBy)}
                  className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-800 focus:border-blue-700 focus:outline-none"
                >
                  <option value="priority">Ưu tiên #1→#3357</option>
                  <option value="alpha">Bảng chữ cái A→Z</option>
                </select>
              </div>
            </div>

            <div className="mt-3.5 flex flex-col justify-between gap-3 border-t border-slate-100 pt-3.5 sm:flex-row sm:items-center">
              <div className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1">
                {STATUS_OPTIONS.map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => setStatusFilter(st.id)}
                    className={`h-8 rounded-md px-3 text-xs font-medium transition-colors whitespace-nowrap ${
                      statusFilter === st.id
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {st.label}
                  </button>
                ))}
              </div>

              <p className="text-xs text-slate-500 tabular-nums">
                Hiển thị{' '}
                <strong className="font-semibold text-slate-800">
                  {filteredEntries.length.toLocaleString('vi-VN')}
                </strong>{' '}
                từ · Trang {safePage}/{totalPages}
              </p>
            </div>
          </div>

          {/* Vocabulary Grid */}
          {pagedEntries.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
              <p className="text-base font-semibold text-slate-900">
                Không tìm thấy từ nào khớp với bộ lọc hiện tại
              </p>
              <p className="mt-1 text-sm text-slate-600">
                Thử xóa bớt từ khóa hoặc chọn lại “Tất cả cấp độ”.
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setLevelFilter('ALL');
                  setPosFilter('ALL');
                  setStatusFilter('ALL');
                }}
                className="mt-4 inline-flex h-10 items-center rounded-lg bg-blue-700 px-4 text-xs font-semibold text-white hover:bg-blue-800"
              >
                Xóa bộ lọc
              </button>
            </div>
          ) : (
            <>
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {pagedEntries.map((item) => {
                  const status = vocabStatus[String(item.r)];
                  return (
                    <article
                      key={item.r}
                      className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white"
                    >
                      <div className="aspect-[16/10] w-full overflow-hidden border-b border-slate-100 bg-slate-100">
                        <WordIllustration
                          word={item.w}
                          pos={item.t}
                          imageFile={item.i}
                          rank={item.r}
                          className="h-full w-full object-cover"
                        />
                      </div>

                      <div className="flex flex-1 flex-col justify-between p-5">
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <p className="font-mono text-xs text-slate-500 tabular-nums">
                                #{item.r} · Lv.{item.l} ({item.c}) · {item.t}
                              </p>
                              <h2 className="mt-1 font-display text-2xl font-bold text-slate-900">
                                {item.w}
                              </h2>
                              {item.p && (
                                <p className="mt-0.5 font-mono text-xs text-slate-500">{item.p}</p>
                              )}
                            </div>
                            <AudioButton text={item.w} showSlow={false} compact />
                          </div>

                          <p className="mt-2.5 text-base font-semibold text-blue-800">{item.v}</p>
                          {item.d && (
                            <p className="mt-1.5 text-xs leading-relaxed text-slate-600 line-clamp-2">
                              {item.d}
                            </p>
                          )}
                        </div>

                        <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3.5">
                          <button
                            type="button"
                            onClick={() =>
                              onSetVocabStatus(item.r, status === 'learning' ? null : 'learning')
                            }
                            className={`h-8 flex-1 rounded-lg border px-2.5 text-xs font-medium transition-colors whitespace-nowrap ${
                              status === 'learning'
                                ? 'border-amber-300 bg-amber-50 text-amber-800'
                                : 'border-slate-200 bg-white text-slate-600 hover:border-amber-300 hover:text-amber-800'
                            }`}
                          >
                            {status === 'learning' ? 'Đang ôn' : 'Cần ôn'}
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              onSetVocabStatus(item.r, status === 'mastered' ? null : 'mastered')
                            }
                            className={`inline-flex h-8 flex-1 items-center justify-center gap-1 rounded-lg border px-2.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                              status === 'mastered'
                                ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                                : 'border-slate-200 bg-white text-slate-700 hover:border-emerald-300 hover:text-emerald-800'
                            }`}
                          >
                            {status === 'mastered' && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                            <span>{status === 'mastered' ? 'Đã thuộc' : 'Đánh dấu thuộc'}</span>
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>

              {/* Pagination Controls */}
              {totalPages > 1 && (
                <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-6">
                  <button
                    type="button"
                    disabled={safePage <= 1}
                    onClick={() => {
                      setPage((p) => Math.max(1, p - 1));
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-700 transition-colors hover:border-slate-300 disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap"
                  >
                    <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                    <span>Trang trước</span>
                  </button>

                  <p className="font-mono text-xs text-slate-600 tabular-nums">
                    Trang {safePage} / {totalPages} ({filteredEntries.length.toLocaleString('vi-VN')}{' '}
                    từ)
                  </p>

                  <button
                    type="button"
                    disabled={safePage >= totalPages}
                    onClick={() => {
                      setPage((p) => Math.min(totalPages, p + 1));
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-700 transition-colors hover:border-slate-300 disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap"
                  >
                    <span>Trang sau</span>
                    <ChevronRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* SUB-TAB 2: FLASHCARD SRS & 4-OPTION QUIZ */}
      {subTab === 'flashcards' && !loading && !loadError && (
        <div className="mt-8 grid items-start gap-8 lg:grid-cols-12">
          {/* Left: Deck Selector */}
          <aside className="space-y-4 lg:col-span-4" aria-label="Chọn bộ thẻ Flashcard">
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <p className="text-xs font-semibold text-slate-800">Chế độ luyện tập</p>
              <div className="mt-2.5 grid grid-cols-2 gap-1 rounded-lg bg-slate-100 p-1">
                <button
                  type="button"
                  onClick={() => setPracticeMode('flashcard')}
                  className={`h-9 rounded-md text-xs font-semibold transition-colors ${
                    practiceMode === 'flashcard'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Thẻ lật Flashcard
                </button>
                <button
                  type="button"
                  onClick={() => setPracticeMode('quiz')}
                  className={`h-9 rounded-md text-xs font-semibold transition-colors ${
                    practiceMode === 'quiz'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Trắc nghiệm 4 chọn 1
                </button>
              </div>
              <p className="mt-3 text-xs text-slate-500 tabular-nums">
                Phiên này đã luyện: <strong className="text-slate-900">{sessionReviewed} thẻ</strong>
              </p>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-medium text-slate-500">Chọn bộ từ ưu tiên</p>
              {DECK_OPTIONS.map((deck) => {
                const selected = deck.id === deckId;
                return (
                  <button
                    key={deck.id}
                    type="button"
                    onClick={() => setDeckId(deck.id)}
                    className={`w-full rounded-xl border px-4 py-3 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 ${
                      selected
                        ? 'border-blue-700 bg-blue-50/50'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <p
                      className={`text-sm font-semibold ${
                        selected ? 'text-blue-800' : 'text-slate-900'
                      }`}
                    >
                      {deck.label}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500">{deck.desc}</p>
                  </button>
                );
              })}
            </div>
          </aside>

          {/* Right: Interactive Flashcard or Quiz Stage */}
          <div className="lg:col-span-8">
            {!activeCard ? (
              <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
                <p className="text-base font-semibold text-slate-900">
                  {deckId === 'review'
                    ? 'Chưa có từ nào trong danh sách “Cần ôn tập”'
                    : 'Bộ thẻ này hiện đang trống'}
                </p>
                <p className="mt-1.5 text-sm text-slate-600">
                  Hãy chọn “Top 500 ưu tiên” hoặc bất kỳ cấp độ nào bên trái để bắt đầu luyện ngay.
                </p>
                <button
                  type="button"
                  onClick={() => setDeckId('top500')}
                  className="mt-4 inline-flex h-10 items-center rounded-lg bg-blue-700 px-4 text-xs font-semibold text-white hover:bg-blue-800"
                >
                  Học Top 500 ưu tiên
                </button>
              </div>
            ) : practiceMode === 'flashcard' ? (
              <section
                data-testid="vocab-flashcard-stage"
                className="overflow-hidden rounded-xl border border-slate-200 bg-white"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-6 py-4">
                  <p className="text-xs font-medium text-blue-700">
                    {activeDeckMeta.label} · Ưu tiên #{activeCard.r} · Lv.{activeCard.l} ({activeCard.c})
                  </p>
                  <p className="font-mono text-xs text-slate-500 tabular-nums">
                    Thẻ {(cardIndex % deckQueue.length) + 1} / {deckQueue.length}
                  </p>
                </div>

                {/* Word illustration banner */}
                <div className="grid items-stretch border-b border-slate-100 sm:grid-cols-12">
                  <div className="aspect-[4/3] bg-slate-100 sm:col-span-5 sm:aspect-auto">
                    <WordIllustration
                      word={activeCard.w}
                      pos={activeCard.t}
                      imageFile={activeCard.i}
                      rank={activeCard.r}
                      className="h-full w-full object-cover"
                    />
                  </div>

                  <div className="flex flex-col justify-between p-6 sm:col-span-7">
                    <div>
                      <p className="text-xs font-medium text-slate-500">{activeCard.t}</p>
                      <h2
                        data-testid="flashcard-word"
                        className="mt-1 font-display text-4xl font-bold tracking-tight text-slate-900"
                      >
                        {activeCard.w}
                      </h2>
                      {activeCard.p && (
                        <p className="mt-1.5 font-mono text-sm text-slate-500">{activeCard.p}</p>
                      )}
                      <div className="mt-4">
                        <AudioButton text={activeCard.w} />
                      </div>
                    </div>

                    {!isFlipped ? (
                      <div className="mt-6 border-t border-slate-100 pt-4">
                        {showEnHint && activeCard.d ? (
                          <p className="text-xs leading-relaxed text-slate-600">
                            <span className="font-semibold text-slate-800">Gợi ý tiếng Anh:</span>{' '}
                            {activeCard.d}
                          </p>
                        ) : (
                          activeCard.d && (
                            <button
                              type="button"
                              onClick={() => setShowEnHint(true)}
                              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-blue-700"
                            >
                              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Xem gợi ý định nghĩa tiếng Anh</span>
                            </button>
                          )
                        )}
                      </div>
                    ) : (
                      <div
                        data-testid="flashcard-back-meaning"
                        className="mt-6 border-t border-slate-100 pt-4"
                      >
                        <p className="text-xs font-semibold text-emerald-700">Nghĩa tiếng Việt</p>
                        <p className="mt-1 font-display text-2xl font-bold text-slate-900">
                          {activeCard.v}
                        </p>
                        {activeCard.d && (
                          <p className="mt-2 text-xs leading-relaxed text-slate-600">
                            {activeCard.d}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* Flip or Rate SRS Footer */}
                <div className="p-6">
                  {!isFlipped ? (
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <p className="text-xs text-slate-500">
                        Nhớ nghĩa trong đầu trước khi lật (hoặc nhấn phím Space)
                      </p>
                      <button
                        type="button"
                        data-testid="flip-flashcard-btn"
                        onClick={() => setIsFlipped(true)}
                        className="inline-flex h-11 items-center gap-2 rounded-lg bg-blue-700 px-5 text-sm font-semibold text-white transition-colors hover:bg-blue-800 whitespace-nowrap"
                      >
                        <RotateCw className="h-4 w-4" aria-hidden="true" />
                        <span>Lật xem nghĩa</span>
                      </button>
                    </div>
                  ) : (
                    <div>
                      <p className="text-xs font-medium text-slate-600">
                        Bạn nhớ từ này ở mức nào? (SRS sẽ tự ưu tiên ôn lại từ chưa vững)
                      </p>
                      <div className="mt-3 grid gap-2.5 sm:grid-cols-3">
                        <button
                          type="button"
                          onClick={() => handleRateFlashcard('learning')}
                          className="h-11 rounded-lg border border-rose-200 bg-rose-50 px-4 text-xs font-semibold text-rose-800 transition-colors hover:bg-rose-100"
                        >
                          Chưa nhớ · Ôn lại sớm
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRateFlashcard('learning')}
                          className="h-11 rounded-lg border border-amber-200 bg-amber-50 px-4 text-xs font-semibold text-amber-800 transition-colors hover:bg-amber-100"
                        >
                          Hơi lơ mơ · Cần ôn
                        </button>
                        <button
                          type="button"
                          data-testid="rate-mastered-btn"
                          onClick={() => handleRateFlashcard('mastered')}
                          className="h-11 rounded-lg bg-emerald-700 px-4 text-xs font-semibold text-white transition-colors hover:bg-emerald-800"
                        >
                          Đã thuộc vững
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </section>
            ) : (
              /* 4-Option Instant Quiz Mode */
              <section
                data-testid="vocab-quiz-stage"
                className="overflow-hidden rounded-xl border border-slate-200 bg-white"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-6 py-4">
                  <p className="text-xs font-medium text-blue-700">
                    Trắc nghiệm nhanh · {activeDeckMeta.label} · Ưu tiên #{activeCard.r}
                  </p>
                  <p className="font-mono text-xs text-slate-500 tabular-nums">
                    Câu {(cardIndex % deckQueue.length) + 1} / {deckQueue.length}
                  </p>
                </div>

                <div className="p-6 sm:p-8">
                  <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
                    <div className="h-32 w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-100 sm:w-44 shrink-0">
                      <WordIllustration
                        word={activeCard.w}
                        pos={activeCard.t}
                        imageFile={activeCard.i}
                        rank={activeCard.r}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div>
                      <p className="text-xs text-slate-500">
                        Chọn nghĩa tiếng Việt đúng cho từ ({activeCard.t}):
                      </p>
                      <h2 className="mt-1 font-display text-3xl font-bold text-slate-900">
                        {activeCard.w}
                      </h2>
                      {activeCard.p && (
                        <p className="mt-1 font-mono text-xs text-slate-500">{activeCard.p}</p>
                      )}
                      <div className="mt-3">
                        <AudioButton text={activeCard.w} showSlow={false} compact />
                      </div>
                    </div>
                  </div>

                  <div className="mt-6 grid gap-2.5 sm:grid-cols-2">
                    {quizChoices.map((choice, idx) => {
                      const answered = selectedQuizAnswer !== null;
                      const isCorrect = choice === activeCard.v;
                      const isPicked = selectedQuizAnswer === choice;

                      let style =
                        'border-slate-200 bg-white text-slate-800 hover:border-blue-300 hover:bg-slate-50';
                      if (answered && isCorrect) {
                        style = 'border-emerald-600 bg-emerald-50 text-emerald-950 font-semibold';
                      } else if (answered && isPicked && !isCorrect) {
                        style = 'border-rose-500 bg-rose-50 text-rose-950';
                      }

                      return (
                        <button
                          key={choice}
                          type="button"
                          disabled={answered}
                          onClick={() => handlePickQuizAnswer(choice)}
                          className={`flex items-center gap-3 rounded-lg border px-4 py-3.5 text-left text-sm transition-colors ${style}`}
                        >
                          <span className="font-mono text-xs font-semibold text-slate-500">
                            {String.fromCharCode(65 + idx)}.
                          </span>
                          <span className="flex-1">{choice}</span>
                        </button>
                      );
                    })}
                  </div>

                  {selectedQuizAnswer !== null && (
                    <div className="mt-5 flex flex-col justify-between gap-4 border-t border-slate-100 pt-5 sm:flex-row sm:items-center">
                      <div>
                        <p
                          className={`text-sm font-semibold ${
                            selectedQuizAnswer === activeCard.v
                              ? 'text-emerald-700'
                              : 'text-rose-700'
                          }`}
                        >
                          {selectedQuizAnswer === activeCard.v
                            ? 'Chính xác — Đã lưu “Đã thuộc” vào tiến độ.'
                            : `Chưa đúng — Đáp án đúng là “${activeCard.v}” (đã đưa vào Cần ôn).`}
                        </p>
                        {activeCard.d && (
                          <p className="mt-1 text-xs text-slate-600">{activeCard.d}</p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={handleAdvanceCard}
                        className="inline-flex h-10 items-center justify-center rounded-lg bg-blue-700 px-5 text-xs font-semibold text-white hover:bg-blue-800 whitespace-nowrap shrink-0"
                      >
                        Từ tiếp theo
                      </button>
                    </div>
                  )}
                </div>
              </section>
            )}
          </div>
        </div>
      )}

      {/* SUB-TAB 3 & 4: EMBEDDED MORPHEME BUILDER & AFFIX FAMILIES */}
      {subTab === 'builder' && <WordLabView embeddedSection="builder" />}
      {subTab === 'affixes' && <WordLabView embeddedSection="affixes" />}
    </div>
  );
}
