import { useEffect, useState } from 'react';
import { ArrowRight, Check, CheckCircle2, RotateCcw } from 'lucide-react';
import { APP_IMAGES } from '../data/images';
import { LEVELS, ROADMAP_LESSONS } from '../data/roadmapData';
import type { AppTab, LevelId, RoadmapLesson, UserProgress } from '../types/learning';
import type { ProgressStats } from '../utils/learningEngine';
import { AnatomyStrip } from './AnatomyStrip';
import { AudioButton } from './AudioButton';
import { SafeImage } from './SafeImage';

interface RoadmapViewProps {
  progress: UserProgress;
  stats: ProgressStats;
  onSelectLevel: (level: LevelId) => void;
  onToggleLessonComplete: (lessonId: string, forceComplete?: boolean) => void;
  onResetProgress: () => void;
  onNavigateTab: (tab: AppTab) => void;
}

export function RoadmapView({
  progress,
  stats,
  onSelectLevel,
  onToggleLessonComplete,
  onResetProgress,
  onNavigateTab,
}: RoadmapViewProps) {
  const activeLevelMeta = LEVELS.find((l) => l.id === progress.activeLevel) ?? LEVELS[0];
  const levelLessons = ROADMAP_LESSONS.filter((l) => l.level === progress.activeLevel);

  const [selectedLessonId, setSelectedLessonId] = useState<string>(levelLessons[0]?.id ?? 'l1a-1');
  const [selectedQuizOption, setSelectedQuizOption] = useState<number | null>(null);

  useEffect(() => {
    const belongsToLevel = levelLessons.some((l) => l.id === selectedLessonId);
    if (!belongsToLevel && levelLessons[0]) {
      setSelectedLessonId(levelLessons[0].id);
      setSelectedQuizOption(null);
    }
  }, [progress.activeLevel, levelLessons, selectedLessonId]);

  const activeLesson: RoadmapLesson =
    levelLessons.find((l) => l.id === selectedLessonId) ?? levelLessons[0];
  const isLessonCompleted = progress.completedLessonIds.includes(activeLesson.id);

  const handleSelectLesson = (lessonId: string) => {
    setSelectedLessonId(lessonId);
    setSelectedQuizOption(null);
  };

  const handleJumpToRecommended = () => {
    const targetLesson =
      ROADMAP_LESSONS.find((l) => l.id === stats.nextRecommendedLessonId) ?? ROADMAP_LESSONS[0];
    onSelectLevel(targetLesson.level);
    setSelectedLessonId(targetLesson.id);
    setSelectedQuizOption(null);
    const section = document.getElementById('study-stage');
    section?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleChooseQuizOption = (optionIndex: number) => {
    setSelectedQuizOption(optionIndex);
    if (optionIndex === activeLesson.quiz.correctIndex) {
      onToggleLessonComplete(activeLesson.id, true);
    }
  };

  const currentLessonIndex = ROADMAP_LESSONS.findIndex((l) => l.id === activeLesson.id);
  const nextLesson =
    currentLessonIndex >= 0 && currentLessonIndex < ROADMAP_LESSONS.length - 1
      ? ROADMAP_LESSONS[currentLessonIndex + 1]
      : null;

  return (
    <div className="mx-auto max-w-6xl px-4 pb-8 pt-8 sm:px-6 sm:pt-12">
      {/* Hero 2-column balanced split */}
      <section className="grid items-stretch gap-8 lg:grid-cols-12">
        <div className="flex flex-col justify-center lg:col-span-6">
          <p className="text-xs font-medium text-blue-700">
            Lộ trình 5 cấp độ · Từ số 0 đến giao tiếp bản ngữ
          </p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-5xl sm:leading-[1.12]">
            Học tiếng Anh theo tư duy hình ảnh và logic, không học vẹt
          </h1>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-600">
            Hiểu rõ <strong className="font-semibold text-slate-800">vì sao</strong> người bản ngữ
            ghép từ, chia thì và nối âm như vậy. Kết hợp gốc từ Latin, trục thời gian trực quan và
            phản xạ theo cụm để nói tự nhiên trong mọi tình huống thực tế.
          </p>

          <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4">
            <button
              type="button"
              onClick={handleJumpToRecommended}
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-blue-700 px-5 text-sm font-semibold text-white transition-colors hover:bg-blue-800 whitespace-nowrap sm:w-auto focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
            >
              <span>
                {stats.completedLessonsCount > 0 ? 'Học tiếp bài kế tiếp' : 'Bắt đầu từ Level 1A'}
              </span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => onNavigateTab('vocab')}
              className="inline-flex h-11 w-full items-center justify-center rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 transition-colors hover:border-slate-300 hover:text-slate-900 whitespace-nowrap sm:w-auto focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
            >
              Mở kho 3.357 từ &amp; Flashcard
            </button>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="h-full overflow-hidden rounded-xl border border-slate-200 bg-white">
            <SafeImage
              src={APP_IMAGES.heroAtlas}
              alt="Minh họa không gian học tiếng Anh trực quan với các khối từ ghép, trục thời gian và hội thoại đời thường"
              caption="Bản đồ học tiếng Anh trực quan"
              className="aspect-video w-full object-cover lg:h-full lg:aspect-auto"
            />
          </div>
        </div>
      </section>

      {/* Full-width 4-column progress summary strip below hero */}
      <section
        aria-label="Tiến độ học tập của bạn"
        className="mt-8 grid gap-px overflow-hidden rounded-xl border border-slate-200 bg-slate-200 sm:grid-cols-2 lg:grid-cols-4"
      >
        <div className="bg-white p-5">
          <p className="text-xs font-medium text-slate-500">Tiến độ lộ trình</p>
          <p className="mt-1.5 font-display text-2xl font-bold text-slate-900 tabular-nums">
            {stats.completedLessonsCount} / {stats.totalLessonsCount} bài
          </p>
          <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-blue-700 transition-all duration-300"
              style={{ width: `${stats.lessonPercent}%` }}
            />
          </div>
        </div>

        <div className="bg-white p-5">
          <p className="text-xs font-medium text-slate-500">Kho 3.357 từ ưu tiên</p>
          <p className="mt-1.5 font-display text-2xl font-bold text-slate-900 tabular-nums">
            {stats.masteredVocabCount.toLocaleString('vi-VN')} / 3.357 từ
          </p>
          <p className="mt-1 text-xs text-slate-500 tabular-nums">
            {stats.learningVocabCount > 0
              ? `${stats.learningVocabCount} từ đang cần ôn Flashcard`
              : 'Kèm hình ảnh, IPA & thẻ lật SRS'}
          </p>
        </div>

        <div className="bg-white p-5">
          <p className="text-xs font-medium text-slate-500">Kho 300 câu giao tiếp</p>
          <p className="mt-1.5 font-display text-2xl font-bold text-slate-900 tabular-nums">
            {stats.masteredPhrasesCount} / 300 câu
          </p>
          <p className="mt-1 text-xs text-slate-500 tabular-nums">
            {stats.masteredDrillsCount}/{stats.totalDrillsCount} mẫu phản xạ 5 giây
          </p>
        </div>

        <div className="flex flex-col justify-between bg-white p-5">
          <div>
            <p className="text-xs font-medium text-slate-500">Cấp độ đang mở</p>
            <p className="mt-1.5 font-display text-2xl font-bold text-slate-900">
              Level {activeLevelMeta.id}
            </p>
            <p className="mt-0.5 text-xs text-slate-600 truncate">{activeLevelMeta.title}</p>
          </div>
          {stats.completedLessonsCount > 0 ||
          stats.masteredDrillsCount > 0 ||
          stats.masteredVocabCount > 0 ||
          stats.masteredPhrasesCount > 0 ? (
            <button
              type="button"
              onClick={onResetProgress}
              className="mt-2 inline-flex items-center gap-1.5 self-start text-xs font-medium text-slate-500 transition-colors hover:text-rose-700"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Đặt lại tiến độ</span>
            </button>
          ) : (
            <p className="mt-2 text-xs text-slate-500">Tự động lưu trên trình duyệt</p>
          )}
        </div>
      </section>

      {/* 5-Level Selector */}
      <section id="study-stage" className="mt-14 scroll-mt-20">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-medium text-slate-500">
              Chia 3 chặng lớn thành 5 cấp độ chi tiết để không bị hụt hơi
            </p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Chọn cấp độ phù hợp với bạn
            </h2>
          </div>
          <p className="text-xs text-slate-500">
            Level 1 (1A–1B) · Level 2 (2A–2B) · Level 3 (Chuyên sâu)
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Danh sách 5 cấp độ học"
          className="mt-6 grid grid-cols-2 gap-2 rounded-xl bg-slate-100 p-1.5 sm:grid-cols-3 lg:grid-cols-5"
        >
          {LEVELS.map((level) => {
            const isSelected = level.id === progress.activeLevel;
            const levelStat = stats.byLevel[level.id];
            return (
              <button
                key={level.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => onSelectLevel(level.id)}
                className={`flex flex-col items-start rounded-lg px-3.5 py-3 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 ${
                  isSelected
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:bg-white/60 hover:text-slate-900'
                }`}
              >
                <div className="flex w-full items-center justify-between gap-2">
                  <span
                    className={`text-sm font-semibold whitespace-nowrap ${
                      isSelected ? 'text-blue-700' : 'text-slate-800'
                    }`}
                  >
                    {level.shortTitle}
                  </span>
                  <span className="font-mono text-xs text-slate-500 tabular-nums">
                    {levelStat.completed}/{levelStat.total}
                  </span>
                </div>
                <span className="mt-1 text-xs text-slate-500 line-clamp-1">
                  {level.tierLabel}
                </span>
              </button>
            );
          })}
        </div>

        {/* Active Level Context Banner (unboxed clean editorial bar) */}
        <div className="mt-6 flex flex-col justify-between gap-3 border-b border-slate-200 pb-6 md:flex-row md:items-center">
          <div>
            <p className="text-xs font-medium text-blue-700">
              {activeLevelMeta.tierLabel} · {activeLevelMeta.estimatedTime}
            </p>
            <h3 className="mt-1 text-xl font-bold text-slate-900">
              Level {activeLevelMeta.id}: {activeLevelMeta.title}
            </h3>
            <p className="mt-1 text-sm text-slate-600">{activeLevelMeta.coreGoal}</p>
          </div>
          <p className="text-xs text-slate-500 md:max-w-xs md:text-right">
            Dành cho: <span className="font-medium text-slate-700">{activeLevelMeta.targetLearner}</span>
          </p>
        </div>

        {/* Two-Zone Study Stage: Lesson List + Interactive Lesson Reader */}
        <div className="mt-8 grid items-start gap-8 lg:grid-cols-12">
          {/* Left: Ordered lesson list */}
          <aside className="space-y-2.5 lg:col-span-4" aria-label="Danh sách bài học trong cấp độ">
            {levelLessons.map((lesson) => {
              const isCurrent = lesson.id === activeLesson.id;
              const isDone = progress.completedLessonIds.includes(lesson.id);
              return (
                <button
                  key={lesson.id}
                  type="button"
                  onClick={() => handleSelectLesson(lesson.id)}
                  className={`w-full rounded-xl border p-4 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 ${
                    isCurrent
                      ? 'border-blue-700 bg-white'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                    <span className="font-mono font-medium text-slate-700 tabular-nums">
                      Bài 0{lesson.order} · {lesson.durationMin} phút
                    </span>
                    {isDone && (
                      <span className="inline-flex items-center gap-1 font-medium text-emerald-700">
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        Đã nắm
                      </span>
                    )}
                  </div>
                  <p
                    className={`mt-1.5 text-sm font-semibold leading-snug ${
                      isCurrent ? 'text-blue-800' : 'text-slate-900'
                    }`}
                  >
                    {lesson.title}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">{lesson.category}</p>
                </button>
              );
            })}

            <div className="pt-4">
              <p className="text-xs font-medium text-slate-500">Kho tài nguyên &amp; thực hành</p>
              <div className="mt-2.5 flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => onNavigateTab('vocab')}
                  className="flex h-10 items-center justify-between rounded-lg border border-slate-200 bg-white px-3.5 text-xs font-medium text-slate-700 transition-colors hover:border-blue-300 hover:text-blue-700"
                >
                  <span>Kho 3.357 từ, Flashcard &amp; Gốc từ</span>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigateTab('phrases')}
                  className="flex h-10 items-center justify-between rounded-lg border border-slate-200 bg-white px-3.5 text-xs font-medium text-slate-700 transition-colors hover:border-blue-300 hover:text-blue-700"
                >
                  <span>300 câu giao tiếp theo 15 chủ đề</span>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigateTab('grammar')}
                  className="flex h-10 items-center justify-between rounded-lg border border-slate-200 bg-white px-3.5 text-xs font-medium text-slate-700 transition-colors hover:border-blue-300 hover:text-blue-700"
                >
                  <span>Ngữ pháp, 44 âm IPA &amp; Bất quy tắc</span>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigateTab('reflex')}
                  className="flex h-10 items-center justify-between rounded-lg border border-slate-200 bg-white px-3.5 text-xs font-medium text-slate-700 transition-colors hover:border-blue-300 hover:text-blue-700"
                >
                  <span>Luyện phản xạ nói 5 giây</span>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                </button>
              </div>
            </div>
          </aside>

          {/* Right: Active Lesson Detailed Study Sheet */}
          <article className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8 lg:col-span-8">
            <div className="flex flex-col justify-between gap-4 border-b border-slate-100 pb-6 sm:flex-row sm:items-start">
              <div>
                <p className="text-xs font-medium text-slate-500">
                  Level {activeLesson.level} · {activeLesson.category} · {activeLesson.durationMin} phút đọc &amp; nghe
                </p>
                <h3 className="mt-2 text-2xl font-bold text-slate-900">{activeLesson.title}</h3>
                <p className="mt-1.5 text-sm text-slate-600">{activeLesson.subtitle}</p>
              </div>

              <button
                type="button"
                onClick={() => onToggleLessonComplete(activeLesson.id)}
                className={`inline-flex h-10 items-center gap-1.5 rounded-lg border px-3.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 ${
                  isLessonCompleted
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-blue-300 hover:text-blue-700'
                }`}
              >
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                <span>{isLessonCompleted ? 'Đã hoàn thành' : 'Đánh dấu đã hiểu'}</span>
              </button>
            </div>

            {/* Section 1: Big Picture */}
            <div className="border-b border-slate-100 py-6">
              <p className="text-xs font-semibold text-blue-700">
                01. Bức tranh toàn cục — Vì sao tiếng Anh lại như vậy?
              </p>
              <h4 className="mt-1.5 text-lg font-semibold text-slate-900">
                {activeLesson.bigPictureTitle}
              </h4>
              <p className="mt-2.5 text-sm leading-7 text-slate-700">{activeLesson.bigPicture}</p>
            </div>

            {/* Section 2: VN vs EN logic contrast */}
            <div className="grid gap-6 border-b border-slate-100 py-6 sm:grid-cols-2">
              <div>
                <p className="text-xs font-semibold text-rose-700">
                  Thói quen dịch tiếng Việt dễ vướng
                </p>
                <p className="mt-2 text-sm leading-relaxed text-slate-700">
                  {activeLesson.vnThinking}
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold text-emerald-700">
                  Tư duy chuẩn bản ngữ cần chuyển sang
                </p>
                <p className="mt-2 text-sm leading-relaxed text-slate-700">
                  {activeLesson.enLogic}
                </p>
              </div>
            </div>

            {/* Section 3: Visual Anatomy */}
            <div className="border-b border-slate-100 py-6">
              <AnatomyStrip
                chunks={activeLesson.anatomy}
                heading="02. Giải phẫu cấu trúc trực quan"
              />
            </div>

            {/* Section 4: Tips & Tricks */}
            <div className="border-b border-slate-100 py-6">
              <p className="text-xs font-semibold text-amber-700">
                03. Mẹo nhớ sâu &amp; bí kíp thực chiến
              </p>
              <ol className="mt-3 space-y-3">
                {activeLesson.tips.map((tip, index) => (
                  <li key={index} className="flex gap-3 text-sm leading-relaxed text-slate-700">
                    <span className="font-mono text-xs font-semibold text-slate-400 pt-1 tabular-nums">
                      0{index + 1}.
                    </span>
                    <span>{tip}</span>
                  </li>
                ))}
              </ol>
            </div>

            {/* Section 5: Spoken examples with Audio */}
            <div className="border-b border-slate-100 py-6">
              <p className="text-xs font-semibold text-slate-800">
                04. Mẫu câu giao tiếp thực tế — Nghe &amp; nhại theo (Shadowing)
              </p>
              <div className="mt-4 divide-y divide-slate-100">
                {activeLesson.examples.map((ex, idx) => (
                  <div
                    key={idx}
                    className="flex flex-col justify-between gap-3 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-start"
                  >
                    <div className="min-w-0">
                      <p className="text-base font-semibold text-slate-900">{ex.en}</p>
                      <p className="mt-1 font-mono text-xs text-slate-500">{ex.ipa}</p>
                      {ex.connectedSpeech && (
                        <p className="mt-1 text-xs text-blue-700">
                          Đọc nối âm tự nhiên: <span className="font-medium">{ex.connectedSpeech}</span>
                        </p>
                      )}
                      <p className="mt-1.5 text-sm text-slate-700">{ex.vi}</p>
                      <p className="mt-1 text-xs text-slate-500">{ex.contextNote}</p>
                    </div>
                    <AudioButton text={ex.en} compact />
                  </div>
                ))}
              </div>
            </div>

            {/* Section 6: Interactive 30-second understanding check */}
            <div className="pt-6">
              <p className="text-xs font-semibold text-blue-700">
                05. Kiểm tra tư duy nhanh (chọn đúng để hoàn thành bài)
              </p>
              <p className="mt-2 text-base font-semibold text-slate-900">
                {activeLesson.quiz.question}
              </p>

              <div className="mt-4 space-y-2.5">
                {activeLesson.quiz.options.map((opt, idx) => {
                  const isPicked = selectedQuizOption === idx;
                  const isCorrect = idx === activeLesson.quiz.correctIndex;
                  const hasAnswered = selectedQuizOption !== null;

                  let stateClasses =
                    'border-slate-200 bg-white text-slate-800 hover:border-blue-300 hover:bg-slate-50';
                  if (hasAnswered && isCorrect) {
                    stateClasses = 'border-emerald-600 bg-emerald-50 text-emerald-950';
                  } else if (hasAnswered && isPicked && !isCorrect) {
                    stateClasses = 'border-rose-500 bg-rose-50 text-rose-950';
                  }

                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleChooseQuizOption(idx)}
                      className={`flex w-full items-start gap-3 rounded-lg border px-4 py-3 text-left text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 ${stateClasses}`}
                    >
                      <span className="font-mono text-xs font-semibold pt-0.5">
                        {String.fromCharCode(65 + idx)}.
                      </span>
                      <span className="flex-1">{opt}</span>
                      {hasAnswered && isCorrect && (
                        <span className="text-xs font-semibold text-emerald-700 whitespace-nowrap">
                          Đáp án đúng
                        </span>
                      )}
                      {hasAnswered && isPicked && !isCorrect && (
                        <span className="text-xs font-semibold text-rose-700 whitespace-nowrap">
                          Chưa chuẩn
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {selectedQuizOption !== null && (
                <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm leading-relaxed text-slate-700">
                  <p className="font-semibold text-slate-900">
                    {selectedQuizOption === activeLesson.quiz.correctIndex
                      ? 'Chính xác — Bài học đã được lưu hoàn thành.'
                      : 'Chưa đúng rồi — Hãy xem lại lý do bên dưới và thử chọn lại:'}
                  </p>
                  <p className="mt-1">{activeLesson.quiz.explanation}</p>
                </div>
              )}

              {nextLesson && (
                <div className="mt-6 flex justify-end border-t border-slate-100 pt-5">
                  <button
                    type="button"
                    onClick={() => {
                      onSelectLevel(nextLesson.level);
                      setSelectedLessonId(nextLesson.id);
                      setSelectedQuizOption(null);
                    }}
                    className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-800 transition-colors hover:border-blue-300 hover:text-blue-700"
                  >
                    <span>
                      Bài tiếp theo: {nextLesson.title} (Level {nextLesson.level})
                    </span>
                    <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                  </button>
                </div>
              )}
            </div>
          </article>
        </div>
      </section>
    </div>
  );
}
