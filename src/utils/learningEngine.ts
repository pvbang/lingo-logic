import type {
  AssembledWord,
  CommunicationPhrase,
  LevelId,
  LevelMeta,
  PriorityVocabEntry,
  ReflexDrillCard,
  RoadmapLesson,
  UserProgress,
  VisualVocabCard,
  VocabSrsStatus,
} from '../types/learning';

export const DEFAULT_PROGRESS: UserProgress = {
  completedLessonIds: [],
  masteredDrillIds: [],
  activeLevel: '1A',
  vocabStatus: {},
  masteredPhraseIds: [],
};

const VALID_LEVELS: ReadonlySet<LevelId> = new Set(['1A', '1B', '2A', '2B', '3']);

export interface WordAssemblyResult {
  matched: AssembledWord | null;
  relatedForRoot: AssembledWord[];
}

export function assembleWord(
  rootId: string,
  prefixId: string,
  suffixId: string,
  dictionary: AssembledWord[],
): WordAssemblyResult {
  const relatedForRoot = dictionary.filter((item) => item.rootId === rootId);
  const matched =
    relatedForRoot.find(
      (item) => item.prefixId === prefixId && item.suffixId === suffixId,
    ) ?? null;

  return { matched, relatedForRoot };
}

export function normalizeSearchText(input: string): string {
  return input
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd');
}

export function filterVocab(
  cards: VisualVocabCard[],
  levelFilter: LevelId | 'ALL',
  query: string,
): VisualVocabCard[] {
  const normalizedQuery = normalizeSearchText(query);

  return cards.filter((card) => {
    if (levelFilter !== 'ALL' && card.level !== levelFilter) {
      return false;
    }
    if (!normalizedQuery) {
      return true;
    }

    const haystack = normalizeSearchText(
      [
        card.word,
        card.viMeaning,
        card.category,
        card.whyLogic,
        ...card.collocations,
      ].join(' '),
    );
    return haystack.includes(normalizedQuery);
  });
}

export type VocabStatusFilter = 'ALL' | 'new' | 'learning' | 'mastered';
export type VocabSortBy = 'priority' | 'alpha';

export interface PriorityVocabFilterOptions {
  levelFilter: LevelId | 'ALL';
  posFilter: string;
  statusFilter: VocabStatusFilter;
  query: string;
  sortBy: VocabSortBy;
  vocabStatus: Record<string, VocabSrsStatus>;
}

/**
 * Filters and sorts the 3,357 priority vocabulary entries cleanly in memory.
 */
export function filterPriorityVocab(
  entries: PriorityVocabEntry[],
  options: PriorityVocabFilterOptions,
): PriorityVocabEntry[] {
  const normalizedQuery = normalizeSearchText(options.query);

  const filtered = entries.filter((item) => {
    if (options.levelFilter !== 'ALL' && item.l !== options.levelFilter) {
      return false;
    }
    if (options.posFilter !== 'ALL' && item.t !== options.posFilter) {
      return false;
    }
    const status = options.vocabStatus[String(item.r)];
    if (options.statusFilter === 'new' && status !== undefined) {
      return false;
    }
    if (options.statusFilter === 'learning' && status !== 'learning') {
      return false;
    }
    if (options.statusFilter === 'mastered' && status !== 'mastered') {
      return false;
    }
    if (!normalizedQuery) {
      return true;
    }
    const haystack = normalizeSearchText(`${item.w} ${item.v} ${item.d}`);
    return haystack.includes(normalizedQuery);
  });

  if (options.sortBy === 'alpha') {
    return [...filtered].sort((a, b) => a.w.localeCompare(b.w));
  }
  return filtered;
}

export type FlashcardDeckId = 'top500' | 'top1000' | 'review' | LevelId | 'ALL';

/**
 * Builds an SRS-prioritized flashcard queue:
 * 1) Words marked 'learning' (needs review) come first
 * 2) Unseen words follow in strict priority rank order (#1..#3357)
 * 3) Mastered words are skipped unless every word in the deck is already mastered
 */
export function buildFlashcardDeck(
  entries: PriorityVocabEntry[],
  deckId: FlashcardDeckId,
  vocabStatus: Record<string, VocabSrsStatus>,
): PriorityVocabEntry[] {
  let pool: PriorityVocabEntry[];

  if (deckId === 'top500') {
    pool = entries.slice(0, 500);
  } else if (deckId === 'top1000') {
    pool = entries.slice(0, 1000);
  } else if (deckId === 'review') {
    pool = entries.filter((e) => vocabStatus[String(e.r)] === 'learning');
  } else if (deckId === 'ALL') {
    pool = entries;
  } else {
    pool = entries.filter((e) => e.l === deckId);
  }

  if (pool.length === 0) return [];

  const learning: PriorityVocabEntry[] = [];
  const unseen: PriorityVocabEntry[] = [];

  for (const item of pool) {
    const st = vocabStatus[String(item.r)];
    if (st === 'learning') {
      learning.push(item);
    } else if (!st) {
      unseen.push(item);
    }
  }

  const queue = [...learning, ...unseen];
  return queue.length > 0 ? queue : pool;
}

/**
 * Builds 4 deterministic quiz choices (1 correct + 3 distinct Vietnamese distractors).
 */
export function buildVocabQuizChoices(
  target: PriorityVocabEntry,
  pool: PriorityVocabEntry[],
): string[] {
  const samePos = pool.filter(
    (item) => item.r !== target.r && item.t === target.t && item.v !== target.v,
  );
  const source = samePos.length >= 3 ? samePos : pool.filter((item) => item.r !== target.r);

  const distractors: string[] = [];
  const used = new Set<string>([target.v.toLowerCase()]);
  const step = Math.max(1, Math.floor(source.length / 7));

  for (let i = 0; i < source.length && distractors.length < 3; i++) {
    const idx = (target.r * 13 + i * step) % source.length;
    const candidate = source[idx];
    if (candidate && !used.has(candidate.v.toLowerCase())) {
      used.add(candidate.v.toLowerCase());
      distractors.push(candidate.v);
    }
  }

  const options = [target.v, ...distractors];
  // Deterministic rotation so correct answer position varies cleanly across words
  const shift = target.r % options.length;
  return [...options.slice(shift), ...options.slice(0, shift)];
}

export function filterPhrases(
  phrases: CommunicationPhrase[],
  topicId: string,
  levelFilter: LevelId | 'ALL',
  query: string,
  onlyMastered: boolean,
  masteredPhraseIds: string[],
): CommunicationPhrase[] {
  const normalizedQuery = normalizeSearchText(query);
  const masteredSet = new Set(masteredPhraseIds);

  return phrases.filter((p) => {
    if (topicId !== 'ALL' && p.topicId !== topicId) return false;
    if (levelFilter !== 'ALL' && p.level !== levelFilter) return false;
    if (onlyMastered && !masteredSet.has(p.id)) return false;
    if (!normalizedQuery) return true;
    const haystack = normalizeSearchText(`${p.en} ${p.vi} ${p.pronTip}`);
    return haystack.includes(normalizedQuery);
  });
}

export function getVocabImageUrls(imageFile: string): { primary: string; fallback: string } {
  const clean = imageFile.replace(/^images\//, '');
  return {
    primary: `https://cdn.jsdelivr.net/gh/dnizfor/vocabulary-flashcard-dataset@main/images/${clean}`,
    fallback: `https://raw.githubusercontent.com/dnizfor/vocabulary-flashcard-dataset/main/images/${clean}`,
  };
}

export interface ProgressStats {
  completedLessonsCount: number;
  totalLessonsCount: number;
  lessonPercent: number;
  masteredDrillsCount: number;
  totalDrillsCount: number;
  drillPercent: number;
  masteredVocabCount: number;
  learningVocabCount: number;
  masteredPhrasesCount: number;
  byLevel: Record<LevelId, { completed: number; total: number }>;
  nextRecommendedLessonId: string | null;
}

export function calculateProgressStats(
  progress: UserProgress,
  lessons: RoadmapLesson[],
  totalDrillsCount: number,
  levels: LevelMeta[],
): ProgressStats {
  const completedSet = new Set(progress.completedLessonIds);
  const masteredSet = new Set(progress.masteredDrillIds);

  const validCompletedLessons = lessons.filter((l) => completedSet.has(l.id));
  const byLevel = {} as Record<LevelId, { completed: number; total: number }>;

  for (const level of levels) {
    const levelLessons = lessons.filter((l) => l.level === level.id);
    const done = levelLessons.filter((l) => completedSet.has(l.id)).length;
    byLevel[level.id] = { completed: done, total: levelLessons.length };
  }

  const totalLessonsCount = lessons.length;
  const completedLessonsCount = validCompletedLessons.length;
  const lessonPercent =
    totalLessonsCount === 0
      ? 0
      : Math.round((completedLessonsCount / totalLessonsCount) * 100);

  const masteredDrillsCount = Math.min(masteredSet.size, totalDrillsCount);
  const drillPercent =
    totalDrillsCount === 0
      ? 0
      : Math.round((masteredDrillsCount / totalDrillsCount) * 100);

  let masteredVocabCount = 0;
  let learningVocabCount = 0;
  for (const status of Object.values(progress.vocabStatus)) {
    if (status === 'mastered') masteredVocabCount++;
    else if (status === 'learning') learningVocabCount++;
  }

  const nextLesson =
    lessons.find((l) => l.level === progress.activeLevel && !completedSet.has(l.id)) ??
    lessons.find((l) => !completedSet.has(l.id)) ??
    null;

  return {
    completedLessonsCount,
    totalLessonsCount,
    lessonPercent,
    masteredDrillsCount,
    totalDrillsCount,
    drillPercent,
    masteredVocabCount,
    learningVocabCount,
    masteredPhrasesCount: progress.masteredPhraseIds.length,
    byLevel,
    nextRecommendedLessonId: nextLesson ? nextLesson.id : null,
  };
}

export function getNextReflexCard(
  drills: ReflexDrillCard[],
  levelFilter: LevelId | 'ALL',
  masteredIds: string[],
  currentId: string | null,
): ReflexDrillCard | null {
  const pool =
    levelFilter === 'ALL' ? drills : drills.filter((d) => d.level === levelFilter);
  if (pool.length === 0) return null;
  if (pool.length === 1) return pool[0];

  const masteredSet = new Set(masteredIds);
  const unmastered = pool.filter((d) => !masteredSet.has(d.id));
  const candidates = unmastered.length > 0 ? unmastered : pool;

  const currentIdx = candidates.findIndex((d) => d.id === currentId);
  if (currentIdx >= 0) {
    return candidates[(currentIdx + 1) % candidates.length];
  }

  return candidates.find((d) => d.id !== currentId) ?? candidates[0];
}

export function parseProgressState(raw: string | null): UserProgress {
  if (!raw) return { ...DEFAULT_PROGRESS };

  try {
    const parsed = JSON.parse(raw) as Partial<UserProgress>;
    const completedLessonIds = Array.isArray(parsed.completedLessonIds)
      ? Array.from(
          new Set(
            parsed.completedLessonIds.filter(
              (id): id is string => typeof id === 'string' && id.length > 0,
            ),
          ),
        )
      : [];

    const masteredDrillIds = Array.isArray(parsed.masteredDrillIds)
      ? Array.from(
          new Set(
            parsed.masteredDrillIds.filter(
              (id): id is string => typeof id === 'string' && id.length > 0,
            ),
          ),
        )
      : [];

    const masteredPhraseIds = Array.isArray(parsed.masteredPhraseIds)
      ? Array.from(
          new Set(
            parsed.masteredPhraseIds.filter(
              (id): id is string => typeof id === 'string' && id.length > 0,
            ),
          ),
        )
      : [];

    const vocabStatus: Record<string, VocabSrsStatus> = {};
    if (parsed.vocabStatus && typeof parsed.vocabStatus === 'object') {
      for (const [k, v] of Object.entries(parsed.vocabStatus)) {
        if (v === 'learning' || v === 'mastered') {
          vocabStatus[k] = v;
        }
      }
    }

    const activeLevel: LevelId =
      typeof parsed.activeLevel === 'string' && VALID_LEVELS.has(parsed.activeLevel as LevelId)
        ? (parsed.activeLevel as LevelId)
        : '1A';

    return {
      completedLessonIds,
      masteredDrillIds,
      activeLevel,
      vocabStatus,
      masteredPhraseIds,
    };
  } catch {
    return { ...DEFAULT_PROGRESS };
  }
}

export function serializeProgressState(state: UserProgress): string {
  return JSON.stringify({
    completedLessonIds: Array.from(new Set(state.completedLessonIds)),
    masteredDrillIds: Array.from(new Set(state.masteredDrillIds)),
    activeLevel: state.activeLevel,
    vocabStatus: state.vocabStatus,
    masteredPhraseIds: Array.from(new Set(state.masteredPhraseIds)),
  });
}
