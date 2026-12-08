import { useEffect, useMemo, useState } from 'react';
import { Check, ChevronLeft, ChevronRight, RotateCw, Search } from 'lucide-react';
import { COMMUNICATION_PHRASES, PHRASE_TOPICS } from '../data/phraseLibraryData';
import type { LevelId } from '../types/learning';
import { filterPhrases } from '../utils/learningEngine';
import { AudioButton } from './AudioButton';

type PhraseSubTab = 'list' | 'flashcards';

interface PhraseLibraryViewProps {
  masteredPhraseIds: string[];
  onTogglePhraseMastered: (phraseId: string, forceMastered?: boolean) => void;
}

const PAGE_SIZE = 20;

const LEVEL_OPTIONS: { id: LevelId | 'ALL'; label: string }[] = [
  { id: 'ALL', label: 'Mọi cấp độ' },
  { id: '1A', label: 'Level 1A' },
  { id: '1B', label: 'Level 1B' },
  { id: '2A', label: 'Level 2A' },
  { id: '2B', label: 'Level 2B' },
  { id: '3', label: 'Level 3' },
];

export function PhraseLibraryView({
  masteredPhraseIds,
  onTogglePhraseMastered,
}: PhraseLibraryViewProps) {
  const [subTab, setSubTab] = useState<PhraseSubTab>('list');
  const [activeTopicId, setActiveTopicId] = useState<string>('ALL');
  const [levelFilter, setLevelFilter] = useState<LevelId | 'ALL'>('ALL');
  const [query, setQuery] = useState('');
  const [onlyMastered, setOnlyMastered] = useState(false);
  const [page, setPage] = useState(1);

  // Flashcard speaking practice state
  const [cardIndex, setCardIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);

  const masteredSet = useMemo(() => new Set(masteredPhraseIds), [masteredPhraseIds]);

  const topicCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const p of COMMUNICATION_PHRASES) {
      counts[p.topicId] = (counts[p.topicId] ?? 0) + 1;
    }
    return counts;
  }, []);

  const filteredPhrases = useMemo(
    () =>
      filterPhrases(
        COMMUNICATION_PHRASES,
        activeTopicId,
        levelFilter,
        query,
        onlyMastered,
        masteredPhraseIds,
      ),
    [activeTopicId, levelFilter, query, onlyMastered, masteredPhraseIds],
  );

  const totalPages = Math.max(1, Math.ceil(filteredPhrases.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);

  useEffect(() => {
    setPage(1);
    setCardIndex(0);
    setRevealed(false);
  }, [activeTopicId, levelFilter, query, onlyMastered]);

  const pagedPhrases = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredPhrases.slice(start, start + PAGE_SIZE);
  }, [filteredPhrases, safePage]);

  const activeTopic = PHRASE_TOPICS.find((t) => t.id === activeTopicId) ?? null;
  const activeCard =
    filteredPhrases.length > 0 ? filteredPhrases[cardIndex % filteredPhrases.length] : null;

  const handleNextCard = () => {
    setRevealed(false);
    setCardIndex((prev) => (filteredPhrases.length > 0 ? (prev + 1) % filteredPhrases.length : 0));
  };

  return (
    <div className="mx-auto max-w-6xl px-4 pb-8 pt-8 sm:px-6 sm:pt-12">
      {/* Header & Mode Switcher */}
      <div className="flex flex-col justify-between gap-6 border-b border-slate-200 pb-6 lg:flex-row lg:items-end">
        <div>
          <p className="text-xs font-medium text-blue-700">
            300 câu giao tiếp sống còn · 15 chủ đề thực chiến từ sinh tồn đến công sở
          </p>
          <h1 className="mt-1.5 text-3xl font-bold tracking-tight text-slate-900">
            Kho 300 Câu Giao Tiếp Chuẩn Bản Ngữ
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">
            Học nguyên cụm câu (Chunking) kèm mẹo nối âm thực tế để bật ra tự nhiên ngay khi gặp
            tình huống — đã thuộc{' '}
            <strong className="font-semibold text-slate-900 tabular-nums">
              {masteredPhraseIds.length} / {COMMUNICATION_PHRASES.length}
            </strong>{' '}
            câu.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Chế độ học kho câu"
          className="inline-flex items-center gap-1 self-start rounded-lg bg-slate-100 p-1 shrink-0"
        >
          <button
            type="button"
            role="tab"
            aria-selected={subTab === 'list'}
            onClick={() => setSubTab('list')}
            className={`h-9 rounded-md px-3.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              subTab === 'list'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Danh sách 300 câu
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={subTab === 'flashcards'}
            onClick={() => setSubTab('flashcards')}
            className={`h-9 rounded-md px-3.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              subTab === 'flashcards'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Flashcard luyện câu
          </button>
        </div>
      </div>

      {/* Main 2-column layout: Topic Sidebar + Phrase List or Flashcard */}
      <div className="mt-8 grid items-start gap-8 lg:grid-cols-12">
        {/* Left: 15 Topics Navigation */}
        <aside className="space-y-2 lg:col-span-4" aria-label="15 chủ đề giao tiếp">
          <p className="text-xs font-medium text-slate-500">15 tình huống thực tế</p>
          <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2 lg:grid-cols-1">
            <button
              type="button"
              onClick={() => setActiveTopicId('ALL')}
              className={`flex items-center justify-between gap-2 rounded-lg border px-3.5 py-2.5 text-left text-sm transition-colors ${
                activeTopicId === 'ALL'
                  ? 'border-blue-700 bg-blue-50/60 font-semibold text-blue-900'
                  : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
              }`}
            >
              <span>Tất cả 15 chủ đề</span>
              <span className="font-mono text-xs text-slate-500 tabular-nums">
                {COMMUNICATION_PHRASES.length}
              </span>
            </button>

            {PHRASE_TOPICS.map((topic) => {
              const selected = topic.id === activeTopicId;
              return (
                <button
                  key={topic.id}
                  type="button"
                  onClick={() => setActiveTopicId(topic.id)}
                  className={`flex items-center justify-between gap-2 rounded-lg border px-3.5 py-2.5 text-left text-sm transition-colors ${
                    selected
                      ? 'border-blue-700 bg-blue-50/60 font-semibold text-blue-900'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                  }`}
                >
                  <span className="truncate">{topic.title}</span>
                  <span className="font-mono text-xs text-slate-500 tabular-nums shrink-0">
                    {topicCounts[topic.id] ?? 0}
                  </span>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Right: Active Phrase List or Flashcard Stage */}
        <div className="space-y-5 lg:col-span-8">
          {/* Topic Banner + Search & Level Controls */}
          <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
            {activeTopic && (
              <div className="mb-4 border-b border-slate-100 pb-4">
                <p className="text-xs font-medium text-blue-700">
                  Cấp độ phù hợp: {activeTopic.levelRange}
                </p>
                <h2 className="mt-1 text-xl font-bold text-slate-900">{activeTopic.title}</h2>
                <p className="mt-1 text-xs text-slate-600">{activeTopic.description}</p>
              </div>
            )}

            <div className="grid gap-3 sm:grid-cols-12">
              <div className="relative sm:col-span-6">
                <label htmlFor="phrase-search" className="sr-only">
                  Tìm câu giao tiếp theo tiếng Anh hoặc tiếng Việt
                </label>
                <Search
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />
                <input
                  id="phrase-search"
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Tìm mẫu câu (VD: cảm ơn, deadline, sân bay)..."
                  className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 pl-10 pr-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-700 focus:bg-white focus:outline-none"
                />
              </div>

              <div className="sm:col-span-3">
                <label htmlFor="phrase-level-select" className="sr-only">
                  Lọc theo cấp độ
                </label>
                <select
                  id="phrase-level-select"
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

              <div className="flex items-center sm:col-span-3">
                <button
                  type="button"
                  onClick={() => setOnlyMastered((prev) => !prev)}
                  className={`h-10 w-full rounded-lg border px-3 text-xs font-semibold transition-colors whitespace-nowrap ${
                    onlyMastered
                      ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                      : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                  }`}
                >
                  {onlyMastered ? 'Đang lọc: Đã thuộc' : 'Chỉ xem đã thuộc'}
                </button>
              </div>
            </div>

            <p className="mt-3 text-xs text-slate-500 tabular-nums">
              Tìm thấy <strong className="text-slate-800">{filteredPhrases.length}</strong> câu giao
              tiếp
            </p>
          </div>

          {filteredPhrases.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
              <p className="text-base font-semibold text-slate-900">
                Không có câu giao tiếp nào khớp với bộ lọc hiện tại
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setLevelFilter('ALL');
                  setOnlyMastered(false);
                  setActiveTopicId('ALL');
                }}
                className="mt-4 inline-flex h-10 items-center rounded-lg bg-blue-700 px-4 text-xs font-semibold text-white hover:bg-blue-800"
              >
                Xem toàn bộ 300 câu
              </button>
            </div>
          ) : subTab === 'list' ? (
            <>
              <div className="divide-y divide-slate-200 overflow-hidden rounded-xl border border-slate-200 bg-white">
                {pagedPhrases.map((phrase) => {
                  const isMastered = masteredSet.has(phrase.id);
                  const topicTitle =
                    PHRASE_TOPICS.find((t) => t.id === phrase.topicId)?.title ?? phrase.topicId;

                  return (
                    <article
                      key={phrase.id}
                      className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-start"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-medium text-slate-500">
                          Lv.{phrase.level} · {topicTitle}
                        </p>
                        <p className="mt-1 text-base font-bold text-slate-900">{phrase.en}</p>
                        <p className="mt-1 text-sm font-medium text-blue-800">{phrase.vi}</p>
                        <p className="mt-1.5 text-xs text-slate-600">
                          <span className="font-semibold text-slate-700">Mẹo nói tự nhiên:</span>{' '}
                          {phrase.pronTip}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0 sm:flex-col sm:items-end">
                        <AudioButton text={phrase.en} compact />
                        <button
                          type="button"
                          onClick={() => onTogglePhraseMastered(phrase.id)}
                          className={`inline-flex h-8 items-center gap-1 rounded-lg border px-2.5 text-xs font-medium transition-colors whitespace-nowrap ${
                            isMastered
                              ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                              : 'border-slate-200 bg-white text-slate-600 hover:border-emerald-300 hover:text-emerald-800'
                          }`}
                        >
                          {isMastered && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                          <span>{isMastered ? 'Đã thuộc' : 'Đánh dấu thuộc'}</span>
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>

              {totalPages > 1 && (
                <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                  <button
                    type="button"
                    disabled={safePage <= 1}
                    onClick={() => {
                      setPage((p) => Math.max(1, p - 1));
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-700 hover:border-slate-300 disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap"
                  >
                    <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                    <span>Trang trước</span>
                  </button>

                  <p className="font-mono text-xs text-slate-600 tabular-nums">
                    Trang {safePage} / {totalPages}
                  </p>

                  <button
                    type="button"
                    disabled={safePage >= totalPages}
                    onClick={() => {
                      setPage((p) => Math.min(totalPages, p + 1));
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-700 hover:border-slate-300 disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap"
                  >
                    <span>Trang sau</span>
                    <ChevronRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              )}
            </>
          ) : (
            /* Flashcard Speaking Mode for Phrases */
            activeCard && (
              <section
                data-testid="phrase-flashcard-stage"
                className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
                  <p className="text-xs font-medium text-blue-700">
                    Lv.{activeCard.level} ·{' '}
                    {PHRASE_TOPICS.find((t) => t.id === activeCard.topicId)?.title}
                  </p>
                  <p className="font-mono text-xs text-slate-500 tabular-nums">
                    Câu {(cardIndex % filteredPhrases.length) + 1} / {filteredPhrases.length}
                  </p>
                </div>

                <div className="py-6">
                  <p className="text-xs font-semibold text-slate-500">
                    Bạn muốn diễn đạt ý này bằng tiếng Anh tự nhiên:
                  </p>
                  <h2 className="mt-2 font-display text-2xl font-bold text-slate-900 sm:text-3xl">
                    “{activeCard.vi}”
                  </h2>
                </div>

                {!revealed ? (
                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5">
                    <p className="text-xs text-slate-500">
                      Hãy tự nói to câu tiếng Anh trước khi bấm xem đáp án
                    </p>
                    <button
                      type="button"
                      data-testid="reveal-phrase-btn"
                      onClick={() => setRevealed(true)}
                      className="inline-flex h-11 items-center gap-2 rounded-lg bg-blue-700 px-5 text-sm font-semibold text-white hover:bg-blue-800 whitespace-nowrap"
                    >
                      <RotateCw className="h-4 w-4" aria-hidden="true" />
                      <span>Xem câu chuẩn bản ngữ</span>
                    </button>
                  </div>
                ) : (
                  <div className="space-y-5 border-t border-slate-100 pt-6">
                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                      <div>
                        <p className="text-xs font-semibold text-emerald-700">
                          Câu người bản ngữ dùng
                        </p>
                        <p
                          data-testid="revealed-phrase-en"
                          className="mt-1 font-display text-2xl font-bold text-slate-900"
                        >
                          {activeCard.en}
                        </p>
                        <p className="mt-2 text-xs text-slate-600">
                          <span className="font-semibold text-slate-800">Nối âm &amp; ngữ điệu:</span>{' '}
                          {activeCard.pronTip}
                        </p>
                      </div>
                      <AudioButton text={activeCard.en} />
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5">
                      <button
                        type="button"
                        onClick={handleNextCard}
                        className="h-10 rounded-lg border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-700 hover:border-slate-300"
                      >
                        Chưa trôi chảy · Câu tiếp theo
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onTogglePhraseMastered(activeCard.id, true);
                          handleNextCard();
                        }}
                        className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-emerald-700 px-4 text-xs font-semibold text-white hover:bg-emerald-800"
                      >
                        <Check className="h-4 w-4" aria-hidden="true" />
                        <span>Đã nói trôi chảy · Lưu &amp; Tiếp</span>
                      </button>
                    </div>
                  </div>
                )}
              </section>
            )
          )}
        </div>
      </div>
    </div>
  );
}
