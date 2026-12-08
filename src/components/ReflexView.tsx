import { useEffect, useState } from 'react';
import { Check, Eye, RefreshCw, Timer } from 'lucide-react';
import { APP_IMAGES } from '../data/images';
import { COMMUNICATION_SCENARIOS, REFLEX_DRILL_CARDS } from '../data/reflexData';
import type { LevelId } from '../types/learning';
import { getNextReflexCard } from '../utils/learningEngine';
import { AudioButton } from './AudioButton';
import { SafeImage } from './SafeImage';

type ReflexSubTab = 'scenarios' | 'drill';
type TimerMode = 0 | 5 | 8;

interface ReflexViewProps {
  initialSubTab?: ReflexSubTab;
  masteredDrillIds: string[];
  onMarkDrillMastered: (drillId: string) => void;
}

const DRILL_LEVELS: { id: LevelId | 'ALL'; label: string }[] = [
  { id: 'ALL', label: 'Tất cả' },
  { id: '1A', label: '1A' },
  { id: '1B', label: '1B' },
  { id: '2A', label: '2A' },
  { id: '2B', label: '2B' },
  { id: '3', label: '3' },
];

export function ReflexView({
  initialSubTab = 'scenarios',
  masteredDrillIds,
  onMarkDrillMastered,
}: ReflexViewProps) {
  const [subTab, setSubTab] = useState<ReflexSubTab>(initialSubTab);
  const [selectedScenarioId, setSelectedScenarioId] = useState<string>(
    COMMUNICATION_SCENARIOS[0].id,
  );

  // Reflex Trainer state
  const [drillLevel, setDrillLevel] = useState<LevelId | 'ALL'>('ALL');
  const [timerMode, setTimerMode] = useState<TimerMode>(5);
  const [secondsLeft, setSecondsLeft] = useState<number>(5);
  const [timerActive, setTimerActive] = useState<boolean>(false);
  const [isRevealed, setIsRevealed] = useState<boolean>(false);

  const [currentCardId, setCurrentCardId] = useState<string>(REFLEX_DRILL_CARDS[0].id);

  useEffect(() => {
    setSubTab(initialSubTab);
  }, [initialSubTab]);

  const activeScenario =
    COMMUNICATION_SCENARIOS.find((s) => s.id === selectedScenarioId) ?? COMMUNICATION_SCENARIOS[0];

  const poolForLevel =
    drillLevel === 'ALL'
      ? REFLEX_DRILL_CARDS
      : REFLEX_DRILL_CARDS.filter((c) => c.level === drillLevel);

  const currentCard =
    poolForLevel.find((c) => c.id === currentCardId) ?? poolForLevel[0] ?? REFLEX_DRILL_CARDS[0];

  const isCurrentMastered = masteredDrillIds.includes(currentCard.id);
  const masteredInPoolCount = poolForLevel.filter((c) => masteredDrillIds.includes(c.id)).length;

  useEffect(() => {
    if (!timerActive || timerMode === 0 || isRevealed) return;
    if (secondsLeft <= 0) {
      setTimerActive(false);
      setIsRevealed(true);
      return;
    }
    const id = window.setTimeout(() => {
      setSecondsLeft((prev) => prev - 1);
    }, 1000);
    return () => window.clearTimeout(id);
  }, [timerActive, timerMode, secondsLeft, isRevealed]);

  const handleChangeDrillLevel = (level: LevelId | 'ALL') => {
    setDrillLevel(level);
    const next = getNextReflexCard(REFLEX_DRILL_CARDS, level, masteredDrillIds, null);
    if (next) {
      setCurrentCardId(next.id);
    }
    setIsRevealed(false);
    setTimerActive(false);
    setSecondsLeft(timerMode);
  };

  const handleChangeTimerMode = (mode: TimerMode) => {
    setTimerMode(mode);
    setSecondsLeft(mode);
    setTimerActive(false);
  };

  const handleStartCountdown = () => {
    if (timerMode === 0) return;
    setIsRevealed(false);
    setSecondsLeft(timerMode);
    setTimerActive(true);
  };

  const handleAdvanceCard = (markMastered: boolean) => {
    const nextMastered = markMastered
      ? Array.from(new Set([...masteredDrillIds, currentCard.id]))
      : masteredDrillIds;

    if (markMastered) {
      onMarkDrillMastered(currentCard.id);
    }

    const next = getNextReflexCard(REFLEX_DRILL_CARDS, drillLevel, nextMastered, currentCard.id);
    if (next) {
      setCurrentCardId(next.id);
    }
    setIsRevealed(false);
    setTimerActive(false);
    setSecondsLeft(timerMode);
  };

  const scenarioImage =
    activeScenario.imageKey === 'cafe'
      ? APP_IMAGES.scenarioCafe
      : activeScenario.imageKey === 'workplace'
        ? APP_IMAGES.scenarioWorkplace
        : APP_IMAGES.heroAtlas;

  return (
    <div className="mx-auto max-w-6xl px-4 pb-8 pt-8 sm:px-6 sm:pt-12">
      {/* Header & Sub-tab Switcher */}
      <div className="flex flex-col justify-between gap-6 border-b border-slate-200 pb-6 lg:flex-row lg:items-end">
        <div>
          <p className="text-xs font-medium text-blue-700">
            Giao tiếp tự nhiên · Phản xạ không dịch ngầm · Nối âm chuẩn bản ngữ
          </p>
          <h1 className="mt-1.5 text-3xl font-bold tracking-tight text-slate-900">
            Phòng Luyện Phản Xạ &amp; Tình Huống Thực Tế
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">
            So sánh trực tiếp cách nói dịch từ tiếng Việt với cách người bản ngữ thực sự nói, sau đó
            luyện bật câu phản xạ trong 5 giây để bỏ hoàn toàn cảm giác ấp úng.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Chế độ luyện phản xạ"
          className="inline-flex items-center gap-1 self-start rounded-lg bg-slate-100 p-1 shrink-0"
        >
          <button
            type="button"
            role="tab"
            aria-selected={subTab === 'scenarios'}
            onClick={() => setSubTab('scenarios')}
            className={`h-9 rounded-md px-3.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 ${
              subTab === 'scenarios'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Tình huống thực tế
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={subTab === 'drill'}
            onClick={() => setSubTab('drill')}
            className={`h-9 rounded-md px-3.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 ${
              subTab === 'drill'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Luyện phản xạ 5 giây
          </button>
        </div>
      </div>

      {/* SUB-TAB 1: REAL-LIFE DIALOGUE SCENARIOS */}
      {subTab === 'scenarios' && (
        <div className="mt-8 space-y-8">
          <div
            role="tablist"
            aria-label="Chọn tình huống giao tiếp"
            className="grid gap-2 sm:grid-cols-2 lg:grid-cols-5"
          >
            {COMMUNICATION_SCENARIOS.map((sc) => {
              const selected = sc.id === activeScenario.id;
              return (
                <button
                  key={sc.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setSelectedScenarioId(sc.id)}
                  className={`rounded-xl border p-3.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 ${
                    selected
                      ? 'border-blue-700 bg-white text-blue-900'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                  }`}
                >
                  <p className="font-mono text-xs text-slate-500">Level {sc.level}</p>
                  <p
                    className={`mt-1 text-sm font-semibold leading-snug ${
                      selected ? 'text-blue-700' : 'text-slate-900'
                    }`}
                  >
                    {sc.title}
                  </p>
                </button>
              );
            })}
          </div>

          <div className="grid items-stretch gap-8 lg:grid-cols-12">
            {/* Left visual & cultural context */}
            <div className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white lg:col-span-5">
              <SafeImage
                src={scenarioImage}
                alt={`Minh họa bối cảnh giao tiếp: ${activeScenario.title}`}
                caption={activeScenario.title}
                className="aspect-[4/3] w-full object-cover"
              />
              <div className="flex flex-1 flex-col justify-between p-6">
                <div>
                  <p className="text-xs font-medium text-blue-700">
                    Level {activeScenario.level} · {activeScenario.setting}
                  </p>
                  <h2 className="mt-1.5 text-xl font-bold text-slate-900">
                    {activeScenario.title}
                  </h2>
                  <div className="mt-4 border-t border-slate-100 pt-4">
                    <p className="text-xs font-semibold text-amber-800">
                      Bí quyết văn hóa giao tiếp bản ngữ
                    </p>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-700">
                      {activeScenario.culturalTip}
                    </p>
                  </div>
                </div>

                <div className="mt-6 border-t border-slate-100 pt-4">
                  <button
                    type="button"
                    onClick={() => setSubTab('drill')}
                    className="inline-flex h-10 w-full items-center justify-center rounded-lg bg-blue-700 px-4 text-xs font-semibold text-white transition-colors hover:bg-blue-800"
                  >
                    Chuyển sang luyện phản xạ 5 giây
                  </button>
                </div>
              </div>
            </div>

            {/* Right dialogue lines */}
            <div className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8 lg:col-span-7">
              <p className="text-xs font-semibold text-slate-500">
                Hội thoại mẫu · Bấm “Nghe” hoặc “0.7x” để luyện nhại theo đúng nhịp điệu
              </p>

              <div className="mt-5 divide-y divide-slate-100">
                {activeScenario.lines.map((line, index) => (
                  <div key={index} className="py-5 first:pt-0 last:pb-0">
                    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-semibold text-slate-500">
                          0{index + 1}. {line.speaker}
                        </p>

                        {line.textbookEn && (
                          <p className="mt-1.5 text-xs text-rose-700">
                            <span className="font-semibold">Tránh dịch từng chữ:</span>{' '}
                            <span className="line-through opacity-80">{line.textbookEn}</span>
                          </p>
                        )}

                        <p className="mt-1.5 text-base font-semibold text-slate-900">
                          {line.nativeEn}
                        </p>
                        <p className="mt-1 text-xs text-blue-700">
                          Nối âm tự nhiên: <span className="font-medium">{line.connectedSpeech}</span>
                        </p>
                        <p className="mt-1.5 text-sm text-slate-700">{line.vi}</p>
                        <p className="mt-1 text-xs text-slate-500">{line.tip}</p>
                      </div>

                      <AudioButton text={line.nativeEn} compact />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 2: TIMED REFLEX & SHADOWING TRAINER */}
      {subTab === 'drill' && (
        <div className="mt-8 space-y-6">
          {/* Control toolbar */}
          <div className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium text-slate-500">Cấp độ:</span>
              <div className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1">
                {DRILL_LEVELS.map((lv) => (
                  <button
                    key={lv.id}
                    type="button"
                    onClick={() => handleChangeDrillLevel(lv.id)}
                    className={`h-8 rounded-md px-2.5 text-xs font-medium transition-colors whitespace-nowrap ${
                      drillLevel === lv.id
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {lv.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1">
                {(
                  [
                    { mode: 0, label: 'Tự do' },
                    { mode: 5, label: '5 giây' },
                    { mode: 8, label: '8 giây' },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.mode}
                    type="button"
                    onClick={() => handleChangeTimerMode(item.mode)}
                    className={`h-8 rounded-md px-2.5 text-xs font-medium transition-colors whitespace-nowrap ${
                      timerMode === item.mode
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              <span
                data-testid="reflex-mastered-count"
                className="font-mono text-xs font-semibold text-slate-700 tabular-nums"
              >
                Đã phản xạ tốt: {masteredInPoolCount}/{poolForLevel.length}
              </span>
            </div>
          </div>

          {/* Active Reflex Card Stage */}
          <section className="mx-auto max-w-3xl rounded-xl border border-slate-200 bg-white p-6 sm:p-10">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
              <span>
                Level {currentCard.level} · {currentCard.contextTag}
                {isCurrentMastered ? ' · Đã thuộc phản xạ' : ''}
              </span>

              {timerMode > 0 && !isRevealed && (
                <div className="flex items-center gap-2">
                  <Timer className="h-4 w-4 text-blue-700" aria-hidden="true" />
                  <span className="font-mono text-sm font-semibold text-blue-700 tabular-nums">
                    {timerActive ? `Còn ${secondsLeft} giây` : `Sẵn sàng (${timerMode}s)`}
                  </span>
                </div>
              )}
            </div>

            {timerMode > 0 && !isRevealed && (
              <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-blue-700 transition-all duration-300"
                  style={{
                    width: `${timerActive ? (secondsLeft / timerMode) * 100 : 100}%`,
                  }}
                />
              </div>
            )}

            <div className="mt-6">
              <p className="text-xs font-semibold text-blue-700">
                Tình huống thực tế — Hãy nói to câu tiếng Anh của bạn ngay bây giờ:
              </p>
              <h2 className="mt-2.5 text-2xl font-bold leading-snug text-slate-900 sm:text-3xl">
                {currentCard.situationVi}
              </h2>
            </div>

            {!isRevealed ? (
              <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-slate-100 pt-6">
                {timerMode > 0 && !timerActive && (
                  <button
                    type="button"
                    onClick={handleStartCountdown}
                    className="inline-flex h-11 items-center gap-2 rounded-lg border border-blue-700 bg-blue-50 px-5 text-sm font-semibold text-blue-800 transition-colors hover:bg-blue-100 whitespace-nowrap"
                  >
                    <Timer className="h-4 w-4" aria-hidden="true" />
                    <span>Bắt đầu đếm {timerMode} giây</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    setTimerActive(false);
                    setIsRevealed(true);
                  }}
                  className="inline-flex h-11 items-center gap-2 rounded-lg bg-blue-700 px-5 text-sm font-semibold text-white transition-colors hover:bg-blue-800 whitespace-nowrap"
                >
                  <Eye className="h-4 w-4" aria-hidden="true" />
                  <span>Xem đáp án bản ngữ</span>
                </button>
              </div>
            ) : (
              <div className="mt-8 space-y-5 border-t border-slate-100 pt-6">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                  <div>
                    <p className="text-xs font-semibold text-emerald-700">
                      Cách nói chuẩn bản ngữ
                    </p>
                    <p className="mt-1.5 font-display text-2xl font-bold text-slate-900">
                      {currentCard.nativeResponse}
                    </p>
                    <p className="mt-1 font-mono text-xs text-slate-500">{currentCard.ipa}</p>
                    <p className="mt-1.5 text-xs text-blue-700">
                      Đọc nối âm tự nhiên:{' '}
                      <span className="font-semibold">{currentCard.connectedSpeech}</span>
                    </p>
                  </div>
                  <AudioButton text={currentCard.nativeResponse} />
                </div>

                <div className="grid gap-4 border-y border-slate-100 py-4 sm:grid-cols-2">
                  <div>
                    <p className="text-xs font-semibold text-rose-700">
                      Bẫy dịch từng chữ cần bỏ
                    </p>
                    <p className="mt-1 text-sm text-slate-600 line-through">
                      {currentCard.vnLiteralTrap}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-slate-800">Vì sao câu này nghe rất Tây?</p>
                    <p className="mt-1 text-sm text-slate-700">{currentCard.whyItSoundsNatural}</p>
                  </div>
                </div>

                {currentCard.alternatives.length > 0 && (
                  <p className="text-xs text-slate-600">
                    <span className="font-semibold text-slate-800">Cách nói khác tương đương:</span>{' '}
                    {currentCard.alternatives.join('  ·  ')}
                  </p>
                )}

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => handleAdvanceCard(false)}
                    className="inline-flex h-11 items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 transition-colors hover:border-slate-300 hover:text-slate-900 whitespace-nowrap"
                  >
                    <RefreshCw className="h-4 w-4" aria-hidden="true" />
                    <span>Cần luyện thêm · Thẻ kế tiếp</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleAdvanceCard(true)}
                    className="inline-flex h-11 items-center gap-2 rounded-lg bg-emerald-700 px-5 text-sm font-semibold text-white transition-colors hover:bg-emerald-800 whitespace-nowrap"
                  >
                    <Check className="h-4 w-4" aria-hidden="true" />
                    <span>Đã phản xạ tốt</span>
                  </button>
                </div>
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
