import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { APP_IMAGES } from '../data/images';
import {
  AFFIX_FAMILIES,
  ASSEMBLED_WORDS,
  VISUAL_VOCAB_CARDS,
  WORD_PREFIXES,
  WORD_ROOTS,
  WORD_SUFFIXES,
} from '../data/wordLabData';
import type { AssembledWord, LevelId } from '../types/learning';
import { assembleWord, filterVocab } from '../utils/learningEngine';
import { AudioButton } from './AudioButton';
import { SafeImage } from './SafeImage';

type WordLabSubTab = 'builder' | 'affixes' | 'vocab';

const LEVEL_FILTERS: { id: LevelId | 'ALL'; label: string }[] = [
  { id: 'ALL', label: 'Tất cả' },
  { id: '1A', label: 'Level 1A' },
  { id: '1B', label: 'Level 1B' },
  { id: '2A', label: 'Level 2A' },
  { id: '2B', label: 'Level 2B' },
  { id: '3', label: 'Level 3' },
];

interface WordLabViewProps {
  embeddedSection?: 'builder' | 'affixes';
}

export function WordLabView({ embeddedSection }: WordLabViewProps = {}) {
  const [subTab, setSubTab] = useState<WordLabSubTab>(embeddedSection ?? 'builder');
  const activeSubTab: WordLabSubTab = embeddedSection ?? subTab;
  const [rootId, setRootId] = useState<string>('port');
  const [prefixId, setPrefixId] = useState<string>('trans');
  const [suffixId, setSuffixId] = useState<string>('none');

  const [vocabLevel, setVocabLevel] = useState<LevelId | 'ALL'>('ALL');
  const [vocabQuery, setVocabQuery] = useState<string>('');

  const activeRoot = WORD_ROOTS.find((r) => r.id === rootId) ?? WORD_ROOTS[0];

  const assembly = useMemo(
    () => assembleWord(rootId, prefixId, suffixId, ASSEMBLED_WORDS),
    [rootId, prefixId, suffixId],
  );

  const availablePrefixIds = useMemo(
    () => new Set(assembly.relatedForRoot.map((w) => w.prefixId)),
    [assembly.relatedForRoot],
  );

  const availableSuffixIds = useMemo(
    () => new Set(assembly.relatedForRoot.map((w) => w.suffixId)),
    [assembly.relatedForRoot],
  );

  const filteredPrefixes = WORD_PREFIXES.filter((p) => availablePrefixIds.has(p.id));
  const filteredSuffixes = WORD_SUFFIXES.filter((s) => availableSuffixIds.has(s.id));

  const filteredVocab = useMemo(
    () => filterVocab(VISUAL_VOCAB_CARDS, vocabLevel, vocabQuery),
    [vocabLevel, vocabQuery],
  );

  const handleSelectRoot = (newRootId: string) => {
    setRootId(newRootId);
    const firstWordForRoot = ASSEMBLED_WORDS.find((w) => w.rootId === newRootId);
    if (firstWordForRoot) {
      setPrefixId(firstWordForRoot.prefixId);
      setSuffixId(firstWordForRoot.suffixId);
    }
  };

  const handleSnapWord = (wordObj: AssembledWord) => {
    setRootId(wordObj.rootId);
    setPrefixId(wordObj.prefixId);
    setSuffixId(wordObj.suffixId);
  };

  return (
    <div className={embeddedSection ? '' : 'mx-auto max-w-6xl px-4 pb-8 pt-8 sm:px-6 sm:pt-12'}>
      {!embeddedSection && (
        <div className="flex flex-col justify-between gap-6 border-b border-slate-200 pb-6 lg:flex-row lg:items-end">
          <div>
            <p className="text-xs font-medium text-blue-700">
              Nhân 5 tốc độ nhớ từ · Tư duy lắp ghép như tiếng Hán–Việt
            </p>
            <h1 className="mt-1.5 text-3xl font-bold tracking-tight text-slate-900">
              Xưởng Ghép Từ &amp; Kho Từ Vựng Trực Quan
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">
              Tiếng Anh ghép từ theo 3 mảnh: Đầu từ (đổi hướng) + Gốc từ (nghĩa lõi) + Đuôi từ (từ
              loại). Tự tay lắp ghép bên dưới để thấy 1 gốc từ mở khóa cả chục từ vựng ngay lập tức.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Chế độ học từ vựng"
            className="inline-flex items-center gap-1 self-start rounded-lg bg-slate-100 p-1 shrink-0"
          >
            {(
              [
                { id: 'builder', label: 'Xưởng lắp ghép' },
                { id: 'affixes', label: 'Bảng mã tiền/hậu tố' },
                { id: 'vocab', label: 'Kho từ trực quan' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={activeSubTab === tab.id}
                onClick={() => setSubTab(tab.id)}
                className={`h-9 rounded-md px-3.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 ${
                  activeSubTab === tab.id
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* SUB-TAB 1: INTERACTIVE WORD MORPHEME BUILDER */}
      {activeSubTab === 'builder' && (
        <div className="mt-8 space-y-10">
          <div className="grid items-start gap-8 lg:grid-cols-12">
            {/* Left: 3-step interactive morpheme controls */}
            <div className="space-y-6 rounded-xl border border-slate-200 bg-white p-6 lg:col-span-7">
              {/* Step 1: Root Selector */}
              <div>
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-semibold text-rose-700">
                    Bước 1 · Chọn Gốc Từ Lõi (Root)
                  </p>
                  <span className="font-mono text-xs text-slate-500">{activeRoot.origin}</span>
                </div>
                <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {WORD_ROOTS.map((r) => {
                    const selected = r.id === rootId;
                    return (
                      <button
                        key={r.id}
                        type="button"
                        onClick={() => handleSelectRoot(r.id)}
                        className={`rounded-lg border px-3 py-2.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 ${
                          selected
                            ? 'border-rose-600 bg-rose-50 text-rose-950'
                            : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                        }`}
                      >
                        <p className="font-mono text-sm font-semibold">{r.root}</p>
                        <p className="mt-0.5 text-xs text-slate-600 line-clamp-1">
                          {r.coreMeaning}
                        </p>
                      </button>
                    );
                  })}
                </div>
                <p className="mt-3 text-xs leading-relaxed text-slate-600">
                  Hình ảnh ghi nhớ: <span className="font-medium text-slate-800">{activeRoot.visualMetaphor}</span>
                </p>
              </div>

              {/* Step 2: Prefix Selector */}
              <div className="border-t border-slate-100 pt-5">
                <p className="text-xs font-semibold text-blue-700">
                  Bước 2 · Chọn Tiền Tố (Prefix — định hướng nghĩa)
                </p>
                <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {filteredPrefixes.map((p) => {
                    const selected = p.id === prefixId;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setPrefixId(p.id)}
                        className={`rounded-lg border px-3 py-2.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 ${
                          selected
                            ? 'border-blue-700 bg-blue-50 text-blue-950'
                            : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                        }`}
                      >
                        <p className="font-mono text-sm font-semibold">{p.label}</p>
                        <p className="mt-0.5 text-xs text-slate-600">{p.meaning}</p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Step 3: Suffix Selector */}
              <div className="border-t border-slate-100 pt-5">
                <p className="text-xs font-semibold text-emerald-700">
                  Bước 3 · Chọn Hậu Tố (Suffix — quyết định từ loại)
                </p>
                <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {filteredSuffixes.map((s) => {
                    const selected = s.id === suffixId;
                    return (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => setSuffixId(s.id)}
                        className={`rounded-lg border px-3 py-2.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 ${
                          selected
                            ? 'border-emerald-700 bg-emerald-50 text-emerald-950'
                            : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                        }`}
                      >
                        <p className="font-mono text-sm font-semibold">{s.label}</p>
                        <p className="mt-0.5 text-xs text-slate-600">{s.meaning}</p>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Right: Live Assembled Word Output + Visual Architecture Illustration */}
            <div className="space-y-5 lg:col-span-5">
              <div className="rounded-xl border border-slate-200 bg-white p-6">
                {assembly.matched ? (
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-xs font-medium text-slate-500">
                          Level {assembly.matched.level} · {assembly.matched.partOfSpeech}
                        </p>
                        <h2
                          data-testid="assembled-word-title"
                          className="mt-1 font-display text-3xl font-bold text-slate-900"
                        >
                          {assembly.matched.word}
                        </h2>
                        <p className="mt-1 font-mono text-sm text-slate-500">
                          {assembly.matched.ipa}
                        </p>
                      </div>
                      <AudioButton text={assembly.matched.word} compact />
                    </div>

                    <p className="mt-4 text-base font-semibold text-blue-800">
                      {assembly.matched.viMeaning}
                    </p>

                    <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50 p-3.5">
                      <p className="text-xs font-semibold text-slate-500">
                        Logic ghép mảnh (vì sao nghĩa là vậy?)
                      </p>
                      <p className="mt-1 text-sm font-medium text-slate-800">
                        {assembly.matched.logicBreakdown}
                      </p>
                    </div>

                    <div className="mt-4 border-t border-slate-100 pt-4">
                      <p className="text-xs text-slate-500">
                        Cụm từ đi kèm tự nhiên:{' '}
                        <span className="font-mono font-medium text-slate-800">
                          {assembly.matched.collocation}
                        </span>
                      </p>
                      <div className="mt-3 flex items-start justify-between gap-3">
                        <div>
                          <p className="text-sm font-medium text-slate-900">
                            {assembly.matched.exampleEn}
                          </p>
                          <p className="mt-1 text-xs text-slate-600">
                            {assembly.matched.exampleVi}
                          </p>
                        </div>
                        <AudioButton
                          text={assembly.matched.exampleEn}
                          showSlow={false}
                          compact
                        />
                      </div>
                    </div>
                  </div>
                ) : (
                  <div>
                    <p className="text-xs font-semibold text-amber-700">
                      Tổ hợp chưa tạo thành từ thông dụng
                    </p>
                    <h2 className="mt-1 font-display text-xl font-bold text-slate-900">
                      Thử chọn một tổ hợp có thật với gốc “{activeRoot.root}”
                    </h2>
                    <p className="mt-2 text-sm text-slate-600">
                      Không phải mọi đuôi đều gắn được vào mọi đầu từ. Bấm vào một trong các từ có
                      thật dưới đây để xem cách ghép chuẩn xác:
                    </p>
                    <div className="mt-4 flex flex-wrap gap-2">
                      {assembly.relatedForRoot.map((item) => (
                        <button
                          key={item.word}
                          type="button"
                          onClick={() => handleSnapWord(item)}
                          className="h-9 rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-slate-800 transition-colors hover:border-blue-300 hover:bg-blue-50 hover:text-blue-800"
                        >
                          {item.word}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
                <SafeImage
                  src={APP_IMAGES.wordArchitecture}
                  alt="Minh họa cấu trúc ghép từ 3 khối: tiền tố màu xanh lam, gốc từ màu đỏ thẫm và hậu tố màu xanh lục"
                  caption="Mô hình 3 mảnh: Tiền tố + Gốc từ + Hậu tố"
                  className="aspect-[4/3] w-full object-cover"
                />
                <div className="border-t border-slate-100 px-4 py-3 text-xs text-slate-600">
                  Màu sắc tương ứng: <span className="font-semibold text-blue-700">Tiền tố (hướng)</span> ·{' '}
                  <span className="font-semibold text-rose-700">Gốc từ (nghĩa lõi)</span> ·{' '}
                  <span className="font-semibold text-emerald-700">Hậu tố (từ loại)</span>
                </div>
              </div>
            </div>
          </div>

          {/* Complete Word Family Matrix for Active Root */}
          <section className="border-t border-slate-200 pt-8">
            <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
              <div>
                <p className="text-xs font-medium text-slate-500">
                  Học 1 gốc biết cả chùm từ · Bấm vào bất kỳ thẻ nào để nạp lên xưởng ghép
                </p>
                <h3 className="mt-1 text-xl font-bold text-slate-900">
                  Gia đình từ của gốc “{activeRoot.root}” ({assembly.relatedForRoot.length} từ)
                </h3>
              </div>
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {assembly.relatedForRoot.map((item) => {
                const isSelected = assembly.matched?.word === item.word;
                return (
                  <button
                    key={item.word}
                    type="button"
                    onClick={() => handleSnapWord(item)}
                    className={`rounded-xl border p-4 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 ${
                      isSelected
                        ? 'border-blue-700 bg-blue-50/40'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="font-display text-lg font-bold text-slate-900">
                        {item.word}
                      </span>
                      <span className="text-xs text-slate-500">
                        {item.partOfSpeech} · Lv.{item.level}
                      </span>
                    </div>
                    <p className="mt-1 text-sm font-medium text-slate-700">{item.viMeaning}</p>
                    <p className="mt-1.5 text-xs text-slate-500">{item.logicBreakdown}</p>
                  </button>
                );
              })}
            </div>
          </section>
        </div>
      )}

      {/* SUB-TAB 2: AFFIX FAMILY CHEAT SHEET */}
      {activeSubTab === 'affixes' && (
        <div className="mt-8 grid gap-6 md:grid-cols-2">
          {AFFIX_FAMILIES.map((group) => (
            <section
              key={group.id}
              className="rounded-xl border border-slate-200 bg-white p-6"
            >
              <p className="text-xs font-medium text-blue-700">{group.type}</p>
              <h2 className="mt-1 text-lg font-bold text-slate-900">{group.title}</h2>
              <p className="mt-2 font-mono text-sm font-semibold text-slate-800">
                {group.affixes.join('   ·   ')}
              </p>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-700">
                <strong className="font-semibold text-slate-900">Nghĩa chung:</strong>{' '}
                {group.coreMeaning}
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{group.whyItHelps}</p>

              <div className="mt-4 divide-y divide-slate-100 border-t border-slate-100">
                {group.examples.map((ex) => (
                  <div
                    key={ex.word}
                    className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-sm"
                  >
                    <div>
                      <span className="font-semibold text-slate-900">{ex.word}</span>
                      <span className="ml-2 font-mono text-xs text-slate-500">({ex.parts})</span>
                    </div>
                    <span className="text-xs text-slate-700">{ex.vi}</span>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}

      {/* SUB-TAB 3: VISUAL VOCABULARY EXPLORER */}
      {activeSubTab === 'vocab' && (
        <div className="mt-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="relative w-full sm:max-w-sm">
              <label htmlFor="vocab-search" className="sr-only">
                Tìm kiếm từ vựng theo tiếng Anh hoặc tiếng Việt
              </label>
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                id="vocab-search"
                type="search"
                value={vocabQuery}
                onChange={(e) => setVocabQuery(e.target.value)}
                placeholder="Tìm từ tiếng Anh, nghĩa Việt hoặc chủ đề..."
                className="h-10 w-full rounded-lg border border-slate-200 bg-white pl-10 pr-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-700 focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1">
              {LEVEL_FILTERS.map((lv) => (
                <button
                  key={lv.id}
                  type="button"
                  onClick={() => setVocabLevel(lv.id)}
                  className={`h-8 rounded-md px-3 text-xs font-medium transition-colors whitespace-nowrap ${
                    vocabLevel === lv.id
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {lv.label}
                </button>
              ))}
            </div>
          </div>

          {filteredVocab.length === 0 ? (
            <div className="mt-8 rounded-xl border border-slate-200 bg-white p-10 text-center">
              <p className="text-base font-semibold text-slate-900">
                Không tìm thấy từ vựng khớp với “{vocabQuery}”
              </p>
              <p className="mt-1 text-sm text-slate-600">
                Thử từ khóa ngắn hơn hoặc chuyển bộ lọc sang “Tất cả”.
              </p>
              <button
                type="button"
                onClick={() => {
                  setVocabQuery('');
                  setVocabLevel('ALL');
                }}
                className="mt-4 inline-flex h-10 items-center rounded-lg bg-blue-700 px-4 text-xs font-semibold text-white hover:bg-blue-800"
              >
                Xóa bộ lọc
              </button>
            </div>
          ) : (
            <div className="mt-6 grid gap-5 md:grid-cols-2">
              {filteredVocab.map((card) => (
                <article
                  key={card.id}
                  className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-xs font-medium text-slate-500">
                          Level {card.level} · {card.category}
                        </p>
                        <h3 className="mt-1 font-display text-2xl font-bold text-slate-900">
                          {card.word}
                        </h3>
                        <p className="mt-0.5 font-mono text-xs text-slate-500">{card.ipa}</p>
                      </div>
                      <AudioButton text={card.word} compact />
                    </div>

                    <p className="mt-3 text-base font-semibold text-blue-800">{card.viMeaning}</p>
                    <p className="mt-2 text-xs text-slate-600">
                      <span className="font-semibold text-slate-800">Khẩu hình:</span>{' '}
                      {card.mouthTip}
                    </p>
                    <p className="mt-2 text-sm leading-relaxed text-slate-700">{card.whyLogic}</p>
                    <p className="mt-2.5 text-xs text-slate-600">
                      <span className="font-semibold text-slate-800">Cụm bản ngữ hay dùng:</span>{' '}
                      {card.collocations.join('  ·  ')}
                    </p>
                    <p className="mt-2 text-xs text-amber-800">
                      <span className="font-semibold">Lưu ý tránh nhầm:</span> {card.avoidTrap}
                    </p>
                  </div>

                  <div className="mt-4 flex items-start justify-between gap-3 border-t border-slate-100 pt-4">
                    <div>
                      <p className="text-sm font-medium text-slate-900">{card.exampleEn}</p>
                      <p className="mt-0.5 text-xs text-slate-600">{card.exampleVi}</p>
                    </div>
                    <AudioButton text={card.exampleEn} showSlow={false} compact />
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
