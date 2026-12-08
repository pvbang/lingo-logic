import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import {
  PHRASAL_PARTICLES,
  PREPOSITION_CONCEPTS,
  TENSE_LESSONS,
} from '../data/grammarData';
import { APP_IMAGES } from '../data/images';
import { IPA_44_SOUNDS, IRREGULAR_VERB_FAMILIES } from '../data/referenceData';
import { normalizeSearchText } from '../utils/learningEngine';
import { AnatomyStrip } from './AnatomyStrip';
import { AudioButton } from './AudioButton';
import { SafeImage } from './SafeImage';
import { TenseTimelineSvg } from './TenseTimelineSvg';

type GrammarSubTab = 'timeline' | 'prepositions' | 'phrasals' | 'ipa' | 'irregular';

const IPA_GROUPS = [
  { id: 'monophthong', label: '12 Nguyên âm đơn' },
  { id: 'diphthong', label: '8 Nguyên âm đôi' },
  { id: 'consonant-unvoiced', label: 'Phụ âm vô thanh (không rung cổ)' },
  { id: 'consonant-voiced', label: 'Phụ âm hữu thanh (rung cổ)' },
] as const;

export function GrammarView() {
  const [subTab, setSubTab] = useState<GrammarSubTab>('timeline');
  const [activeTenseId, setActiveTenseId] = useState<string>(TENSE_LESSONS[0].id);
  const [activePrepId, setActivePrepId] = useState<'in' | 'on' | 'at'>('in');
  const [activeParticleId, setActiveParticleId] = useState<string>(PHRASAL_PARTICLES[0].id);
  const [activeIpaSymbol, setActiveIpaSymbol] = useState<string>(IPA_44_SOUNDS[0].symbol);
  const [activeVerbFamilyId, setActiveVerbFamilyId] = useState<string>('ALL');
  const [verbQuery, setVerbQuery] = useState<string>('');

  const activeTense = TENSE_LESSONS.find((t) => t.id === activeTenseId) ?? TENSE_LESSONS[0];
  const activePrep =
    PREPOSITION_CONCEPTS.find((p) => p.id === activePrepId) ?? PREPOSITION_CONCEPTS[0];
  const activeParticle =
    PHRASAL_PARTICLES.find((p) => p.id === activeParticleId) ?? PHRASAL_PARTICLES[0];
  const activeIpa =
    IPA_44_SOUNDS.find((s) => s.symbol === activeIpaSymbol) ?? IPA_44_SOUNDS[0];

  const totalIrregularVerbs = useMemo(
    () => IRREGULAR_VERB_FAMILIES.reduce((sum, f) => sum + f.verbs.length, 0),
    [],
  );

  const filteredVerbFamilies = useMemo(() => {
    const q = normalizeSearchText(verbQuery);
    return IRREGULAR_VERB_FAMILIES.filter(
      (f) => activeVerbFamilyId === 'ALL' || f.id === activeVerbFamilyId,
    )
      .map((family) => ({
        ...family,
        verbs: q
          ? family.verbs.filter((v) =>
              normalizeSearchText(`${v.v1} ${v.v2} ${v.v3} ${v.vi}`).includes(q),
            )
          : family.verbs,
      }))
      .filter((family) => family.verbs.length > 0);
  }, [activeVerbFamilyId, verbQuery]);

  return (
    <div className="mx-auto max-w-6xl px-4 pb-8 pt-8 sm:px-6 sm:pt-12">
      {/* Header & Sub-tab Switcher */}
      <div className="flex flex-col justify-between gap-6 border-b border-slate-200 pb-6 lg:flex-row lg:items-end">
        <div>
          <p className="text-xs font-medium text-blue-700">
            Ngữ pháp trực quan · Hiểu bản chất thời gian và không gian
          </p>
          <h1 className="mt-1.5 text-3xl font-bold tracking-tight text-slate-900">
            Phòng Mô Phỏng Ngữ Pháp Hình Ảnh
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">
            Thay vì học thuộc lòng công thức khô cứng, hãy nhìn trực tiếp vào trục thời gian, hình
            học IN/ON/AT và quy luật hướng vật lý của Phrasal Verbs để dùng đúng ngay từ lần đầu.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Chủ đề ngữ pháp và phát âm"
          className="flex w-full items-center gap-1 overflow-x-auto rounded-lg bg-slate-100 p-1 lg:inline-flex lg:w-auto shrink-0"
        >
          {(
            [
              { id: 'timeline', label: 'Trục thời gian' },
              { id: 'prepositions', label: 'IN / ON / AT' },
              { id: 'phrasals', label: 'Phrasal Verbs' },
              { id: 'ipa', label: '44 Âm IPA' },
              { id: 'irregular', label: `${totalIrregularVerbs} Bất quy tắc` },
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

      {/* SUB-TAB 1: INTERACTIVE TENSE TIMELINE */}
      {subTab === 'timeline' && (
        <div className="mt-8 grid items-start gap-8 lg:grid-cols-12">
          {/* Left: 8 essential tenses selector */}
          <aside className="space-y-2 lg:col-span-4" aria-label="Danh sách 8 thì cốt lõi">
            <p className="mb-2 text-xs font-medium text-slate-500">
              8 thì phủ hơn 95% tiếng Anh giao tiếp thực tế
            </p>
            {TENSE_LESSONS.map((tense) => {
              const selected = tense.id === activeTense.id;
              return (
                <button
                  key={tense.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setActiveTenseId(tense.id)}
                  className={`flex w-full items-center justify-between gap-3 rounded-xl border px-4 py-3.5 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 ${
                    selected
                      ? 'border-blue-700 bg-blue-50/60 text-blue-900'
                      : 'border-slate-200 bg-white text-slate-800 hover:border-slate-300'
                  }`}
                >
                  <div>
                    <p
                      className={`text-sm font-semibold ${
                        selected ? 'text-blue-700' : 'text-slate-900'
                      }`}
                    >
                      {tense.nameVi}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500">{tense.nameEn}</p>
                  </div>
                  <span
                    className={`font-mono text-xs whitespace-nowrap ${
                      selected ? 'font-semibold text-blue-700' : 'text-slate-500'
                    }`}
                  >
                    Lv.{tense.level}
                  </span>
                </button>
              );
            })}
          </aside>

          {/* Right: Visual SVG Timeline & Deep Explanation */}
          <article className="space-y-6 rounded-xl border border-slate-200 bg-white p-6 sm:p-8 lg:col-span-8">
            <div className="border-b border-slate-100 pb-5">
              <p className="text-xs font-medium text-blue-700">
                Level {activeTense.level} · {activeTense.nameEn}
              </p>
              <h2 className="mt-1 text-2xl font-bold text-slate-900">{activeTense.nameVi}</h2>
              <p className="mt-1.5 text-sm text-slate-600">{activeTense.coreConcept}</p>
            </div>

            <TenseTimelineSvg
              shape={activeTense.timelineShape}
              title={activeTense.nameVi}
              caption={activeTense.timelineCaption}
            />

            <div className="grid gap-6 border-b border-slate-100 pb-6 sm:grid-cols-2">
              <div>
                <p className="text-xs font-semibold text-blue-700">
                  Tại sao người bản ngữ chọn thì này?
                </p>
                <p className="mt-2 text-sm leading-relaxed text-slate-700">
                  {activeTense.whyNativeUsesIt}
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold text-rose-700">
                  Bẫy tư duy tiếng Việt cần tránh
                </p>
                <p className="mt-2 text-sm leading-relaxed text-slate-700">{activeTense.vnTrap}</p>
              </div>
            </div>

            <div className="border-b border-slate-100 pb-6">
              <AnatomyStrip
                chunks={activeTense.formulaParts}
                heading="Cấu trúc câu mẫu giải phẫu theo màu"
              />
              <p className="mt-4 text-xs text-slate-600">
                <span className="font-semibold text-slate-800">Dấu hiệu / Cụm tín hiệu quen gặp:</span>{' '}
                <span className="font-mono">{activeTense.signalChunks.join('  ·  ')}</span>
              </p>
            </div>

            <div>
              <p className="text-xs font-semibold text-slate-800">Ví dụ giao tiếp thực tế</p>
              <div className="mt-3 divide-y divide-slate-100">
                {activeTense.examples.map((ex, idx) => (
                  <div
                    key={idx}
                    className="flex flex-col justify-between gap-3 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-start"
                  >
                    <div>
                      <p className="text-base font-semibold text-slate-900">{ex.en}</p>
                      <p className="mt-0.5 font-mono text-xs text-slate-500">{ex.ipa}</p>
                      {ex.connectedSpeech && (
                        <p className="mt-1 text-xs text-blue-700">
                          Nối âm: <span className="font-medium">{ex.connectedSpeech}</span>
                        </p>
                      )}
                      <p className="mt-1 text-sm text-slate-700">{ex.vi}</p>
                      <p className="mt-0.5 text-xs text-slate-500">{ex.contextNote}</p>
                    </div>
                    <AudioButton text={ex.en} compact />
                  </div>
                ))}
              </div>
            </div>
          </article>
        </div>
      )}

      {/* SUB-TAB 2: SPATIAL GEOMETRY IN / ON / AT */}
      {subTab === 'prepositions' && (
        <div className="mt-8 space-y-8">
          <div className="grid items-start gap-8 lg:grid-cols-12">
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white lg:col-span-5">
              <div className="bg-[#ECEBE6] p-3">
                <SafeImage
                  src={APP_IMAGES.timeSpaceGeometry}
                  alt="Minh họa hình học 3 giới từ IN (quả cầu trong hộp kính 3D), ON (quả cầu trên mặt phẳng 2D) và AT (mũi kim chỉ đúng một điểm 0D)"
                  caption="Mô hình hình học IN (3D) · ON (2D) · AT (0D)"
                  className="aspect-[4/3] w-full rounded-lg object-contain"
                />
              </div>
              <div className="grid grid-cols-3 divide-x divide-slate-100 border-t border-slate-100 text-center">
                {PREPOSITION_CONCEPTS.map((prep) => (
                  <button
                    key={prep.id}
                    type="button"
                    onClick={() => setActivePrepId(prep.id)}
                    className={`px-2 py-3 text-xs transition-colors ${
                      activePrep.id === prep.id
                        ? 'bg-blue-50/70 font-semibold text-blue-800'
                        : 'bg-white text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <span className="block font-mono text-sm font-bold">{prep.word}</span>
                    <span className="mt-0.5 block text-[11px] text-slate-500">
                      {prep.id === 'in'
                        ? 'Hộp 3D'
                        : prep.id === 'on'
                          ? 'Mặt phẳng 2D'
                          : 'Tọa độ 0D'}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 sm:p-8 lg:col-span-7">
              <div>
                <p className="text-xs font-medium text-blue-700">
                  Quy tắc chiếc phễu duy nhất cho cả Không gian lẫn Thời gian
                </p>
                <div
                  role="tablist"
                  aria-label="Chọn giới từ IN, ON hoặc AT"
                  className="mt-4 grid grid-cols-3 gap-2 rounded-lg bg-slate-100 p-1"
                >
                  {PREPOSITION_CONCEPTS.map((prep) => (
                    <button
                      key={prep.id}
                      type="button"
                      role="tab"
                      aria-selected={activePrep.id === prep.id}
                      onClick={() => setActivePrepId(prep.id)}
                      className={`h-11 rounded-md font-display text-base font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 ${
                        activePrep.id === prep.id
                          ? 'bg-white text-blue-700 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {prep.word}
                    </button>
                  ))}
                </div>

                <h2 className="mt-6 text-2xl font-bold text-slate-900">
                  {activePrep.word} — {activePrep.geometryTitle}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-700">
                  {activePrep.geometrySummary}
                </p>
              </div>

              <div className="mt-6 grid gap-5 border-t border-slate-100 pt-6 sm:grid-cols-2">
                <div>
                  <p className="text-xs font-semibold text-blue-700">Trong Không Gian (Ở đâu?)</p>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                    {activePrep.spaceRule}
                  </p>
                  <ul className="mt-3 space-y-2">
                    {activePrep.spaceExamples.map((ex) => (
                      <li key={ex.en} className="text-sm">
                        <span className="font-mono font-semibold text-slate-900">{ex.en}</span>
                        <span className="block text-xs text-slate-500">{ex.vi}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <p className="text-xs font-semibold text-emerald-700">Trong Thời Gian (Khi nào?)</p>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                    {activePrep.timeRule}
                  </p>
                  <ul className="mt-3 space-y-2">
                    {activePrep.timeExamples.map((ex) => (
                      <li key={ex.en} className="text-sm">
                        <span className="font-mono font-semibold text-slate-900">{ex.en}</span>
                        <span className="block text-xs text-slate-500">{ex.vi}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="mt-6 border-t border-slate-100 pt-4 text-xs leading-relaxed text-amber-800">
                <span className="font-semibold">Mẹo tránh bẫy:</span> {activePrep.vnTrap}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 3: PHRASAL VERB PARTICLE PHYSICS */}
      {subTab === 'phrasals' && (
        <div className="mt-8 space-y-6">
          <div
            role="tablist"
            aria-label="Chọn tiểu từ Phrasal Verb"
            className="grid grid-cols-3 gap-2 rounded-xl bg-slate-100 p-1.5 sm:grid-cols-6"
          >
            {PHRASAL_PARTICLES.map((p) => {
              const selected = p.id === activeParticle.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActiveParticleId(p.id)}
                  className={`h-11 rounded-lg font-mono text-sm font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 ${
                    selected
                      ? 'bg-white text-blue-700 shadow-xs'
                      : 'text-slate-600 hover:bg-white/60 hover:text-slate-900'
                  }`}
                >
                  {p.particle}
                </button>
              );
            })}
          </div>

          <section className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8">
            <div className="border-b border-slate-100 pb-5">
              <p className="text-xs font-semibold text-blue-700">
                Bản chất vật lý của tiểu từ {activeParticle.particle}
              </p>
              <h2 className="mt-1.5 text-2xl font-bold text-slate-900">
                {activeParticle.corePhysics}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {activeParticle.extendedMeaning}
              </p>
            </div>

            <div className="mt-6 grid gap-5 md:grid-cols-3">
              {activeParticle.examples.map((ex) => (
                <div
                  key={ex.phrase}
                  className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/50 p-5"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-display text-xl font-bold text-slate-900">
                        {ex.phrase}
                      </h3>
                      <AudioButton text={ex.sentenceEn} showSlow={false} compact />
                    </div>
                    <p className="mt-2 font-mono text-xs text-blue-700">{ex.literalLogic}</p>
                    <p className="mt-1.5 text-sm font-semibold text-slate-900">{ex.realMeaning}</p>
                  </div>

                  <div className="mt-4 border-t border-slate-200/80 pt-3">
                    <p className="text-sm text-slate-800">{ex.sentenceEn}</p>
                    <p className="mt-1 text-xs text-slate-600">{ex.sentenceVi}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}
      {/* SUB-TAB 4: 44 ENGLISH IPA PHONEMES INTERACTIVE BOARD */}
      {subTab === 'ipa' && (
        <div className="mt-8 grid items-start gap-8 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-7">
            {IPA_GROUPS.map((group) => {
              const items = IPA_44_SOUNDS.filter((s) => s.group === group.id);
              return (
                <section key={group.id} className="rounded-xl border border-slate-200 bg-white p-5">
                  <p className="text-xs font-semibold text-slate-500">
                    {group.label} · Bấm từng âm để xem khẩu hình &amp; nghe mẫu
                  </p>
                  <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-6">
                    {items.map((sound) => {
                      const selected = sound.symbol === activeIpa.symbol;
                      return (
                        <button
                          key={sound.symbol}
                          type="button"
                          onClick={() => setActiveIpaSymbol(sound.symbol)}
                          className={`rounded-lg border px-2 py-2.5 text-center transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 ${
                            selected
                              ? 'border-blue-700 bg-blue-50 text-blue-900'
                              : 'border-slate-200 bg-slate-50/50 text-slate-800 hover:border-slate-300 hover:bg-white'
                          }`}
                        >
                          <span className="block font-mono text-base font-bold">
                            {sound.symbol}
                          </span>
                          <span className="mt-0.5 block truncate text-[11px] text-slate-500">
                            {sound.examples[0]?.word}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </section>
              );
            })}
          </div>

          <article className="sticky top-20 rounded-xl border border-slate-200 bg-white p-6 sm:p-8 lg:col-span-5">
            <div className="border-b border-slate-100 pb-5">
              <p className="text-xs font-medium text-blue-700">{activeIpa.groupLabel}</p>
              <h2
                data-testid="active-ipa-symbol"
                className="mt-1.5 font-mono text-4xl font-bold text-slate-900"
              >
                {activeIpa.symbol}
              </h2>
            </div>

            <div className="space-y-4 border-b border-slate-100 py-5">
              <div>
                <p className="text-xs font-semibold text-emerald-700">
                  Cách đặt miệng &amp; lưỡi cho người Việt
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-700">
                  {activeIpa.mouthTipVi}
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold text-rose-700">Lỗi người Việt hay gặp</p>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-700">{activeIpa.vnTrap}</p>
              </div>
            </div>

            <div className="pt-5">
              <p className="text-xs font-semibold text-slate-800">
                3 từ mẫu để nghe &amp; nhại theo
              </p>
              <div className="mt-3 divide-y divide-slate-100">
                {activeIpa.examples.map((ex) => (
                  <div
                    key={ex.word}
                    className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                  >
                    <div>
                      <p className="text-base font-bold text-slate-900">
                        {ex.word}{' '}
                        <span className="ml-1.5 font-mono text-xs font-normal text-slate-500">
                          {ex.ipa}
                        </span>
                      </p>
                      <p className="text-xs text-slate-600">{ex.vi}</p>
                    </div>
                    <AudioButton text={ex.word} showSlow={false} compact />
                  </div>
                ))}
              </div>
            </div>
          </article>
        </div>
      )}

      {/* SUB-TAB 5: 90+ IRREGULAR VERBS BY 8 RHYTHMIC SOUND FAMILIES */}
      {subTab === 'irregular' && (
        <div className="mt-8 space-y-6">
          <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
              <div className="relative w-full md:max-w-sm">
                <label htmlFor="irregular-verb-search" className="sr-only">
                  Tìm động từ bất quy tắc
                </label>
                <Search
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />
                <input
                  id="irregular-verb-search"
                  type="search"
                  value={verbQuery}
                  onChange={(e) => setVerbQuery(e.target.value)}
                  placeholder="Tìm động từ (VD: go, went, ăn, nói)..."
                  className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 pl-10 pr-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-700 focus:bg-white focus:outline-none"
                />
              </div>

              <p className="text-xs text-slate-500">
                Thay vì học bảng chữ cái A–Z rời rạc, gom {totalIrregularVerbs} động từ theo{' '}
                <strong className="text-slate-800">8 nhóm vần điệu</strong> nhớ nhanh gấp 3 lần.
              </p>
            </div>

            <div className="mt-4 flex flex-wrap gap-1.5 border-t border-slate-100 pt-4">
              <button
                type="button"
                onClick={() => setActiveVerbFamilyId('ALL')}
                className={`h-8 rounded-md border px-3 text-xs font-medium transition-colors whitespace-nowrap ${
                  activeVerbFamilyId === 'ALL'
                    ? 'border-blue-700 bg-blue-50 text-blue-800'
                    : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                }`}
              >
                Tất cả 8 nhóm ({totalIrregularVerbs})
              </button>
              {IRREGULAR_VERB_FAMILIES.map((family, idx) => (
                <button
                  key={family.id}
                  type="button"
                  onClick={() => setActiveVerbFamilyId(family.id)}
                  className={`h-8 rounded-md border px-3 text-xs font-medium transition-colors whitespace-nowrap ${
                    activeVerbFamilyId === family.id
                      ? 'border-blue-700 bg-blue-50 text-blue-800'
                      : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                  }`}
                >
                  Nhóm {idx + 1} ({family.verbs.length})
                </button>
              ))}
            </div>
          </div>

          {filteredVerbFamilies.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
              <p className="text-base font-semibold text-slate-900">
                Không tìm thấy động từ khớp với “{verbQuery}”
              </p>
              <button
                type="button"
                onClick={() => {
                  setVerbQuery('');
                  setActiveVerbFamilyId('ALL');
                }}
                className="mt-4 inline-flex h-10 items-center rounded-lg bg-blue-700 px-4 text-xs font-semibold text-white hover:bg-blue-800"
              >
                Hiện toàn bộ 8 nhóm
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              {filteredVerbFamilies.map((family) => (
                <section
                  key={family.id}
                  className="overflow-hidden rounded-xl border border-slate-200 bg-white"
                >
                  <div className="border-b border-slate-100 px-6 py-4">
                    <h2 className="text-lg font-bold text-slate-900">{family.patternTitle}</h2>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">
                      <span className="font-semibold text-blue-700">Mẹo vần điệu:</span>{' '}
                      {family.rhythmTrick}
                    </p>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[560px] text-left text-sm">
                      <thead className="border-b border-slate-100 bg-slate-50/70 text-xs font-semibold text-slate-500">
                        <tr>
                          <th className="px-6 py-3">V1 (Nguyên mẫu)</th>
                          <th className="px-4 py-3">V2 (Quá khứ)</th>
                          <th className="px-4 py-3">V3 (Phân từ)</th>
                          <th className="px-4 py-3">Nghĩa tiếng Việt</th>
                          <th className="px-6 py-3 text-right">Nghe đọc bộ 3</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {family.verbs.map((v) => (
                          <tr key={`${family.id}-${v.v1}`} className="hover:bg-slate-50/60">
                            <td className="px-6 py-3 font-mono font-semibold text-slate-900">
                              {v.v1}
                            </td>
                            <td className="px-4 py-3 font-mono font-semibold text-blue-800">
                              {v.v2}
                            </td>
                            <td className="px-4 py-3 font-mono font-semibold text-emerald-800">
                              {v.v3}
                            </td>
                            <td className="px-4 py-3 text-slate-700">{v.vi}</td>
                            <td className="px-6 py-3 text-right">
                              <div className="inline-flex justify-end">
                                <AudioButton
                                  text={`${v.v1}, ${v.v2}, ${v.v3}`}
                                  showSlow={false}
                                  compact
                                />
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
