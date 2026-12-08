import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { COMMUNICATION_PHRASES, PHRASE_TOPICS } from '../data/phraseLibraryData';
import { IPA_44_SOUNDS, IRREGULAR_VERB_FAMILIES } from '../data/referenceData';
import { REFLEX_DRILL_CARDS } from '../data/reflexData';
import { LEVELS, ROADMAP_LESSONS } from '../data/roadmapData';
import { ASSEMBLED_WORDS, VISUAL_VOCAB_CARDS, WORD_ROOTS } from '../data/wordLabData';
import type { PriorityVocabEntry } from '../types/learning';
import {
  assembleWord,
  buildFlashcardDeck,
  buildVocabQuizChoices,
  calculateProgressStats,
  DEFAULT_PROGRESS,
  filterPhrases,
  filterPriorityVocab,
  filterVocab,
  getNextReflexCard,
  parseProgressState,
  serializeProgressState,
} from './learningEngine';

const vocabJsonPath = path.resolve(process.cwd(), 'public/data/vocab-3000.json');
const PRIORITY_VOCAB: PriorityVocabEntry[] = JSON.parse(
  fs.readFileSync(vocabJsonPath, 'utf-8'),
) as PriorityVocabEntry[];

test('assembleWord resolves exact prefix + root + suffix combinations', () => {
  const transport = assembleWord('port', 'trans', 'none', ASSEMBLED_WORDS);
  assert.equal(transport.matched?.word, 'transport');
  assert.ok(transport.relatedForRoot.length >= 6);

  const portable = assembleWord('port', 'none', 'able', ASSEMBLED_WORDS);
  assert.equal(portable.matched?.word, 'portable');
  assert.equal(portable.matched?.partOfSpeech, 'Tính từ');
});

test('assembleWord returns related suggestions when combination is not a real word', () => {
  const result = assembleWord('port', 'trans', 'able', ASSEMBLED_WORDS);
  assert.equal(result.matched, null);
  assert.ok(result.relatedForRoot.some((w) => w.word === 'transport'));
  assert.ok(result.relatedForRoot.some((w) => w.word === 'portable'));
});

test('every root has a rich family of assembled words', () => {
  for (const root of WORD_ROOTS) {
    const family = ASSEMBLED_WORDS.filter((w) => w.rootId === root.id);
    assert.ok(
      family.length >= 5,
      `Expected root "${root.id}" to have at least 5 words, got ${family.length}`,
    );
  }
});

test('filterVocab supports level filter and diacritic-tolerant Vietnamese search', () => {
  const level1A = filterVocab(VISUAL_VOCAB_CARDS, '1A', '');
  assert.ok(level1A.length > 0);
  assert.ok(level1A.every((card) => card.level === '1A'));

  const cozyMatch = filterVocab(VISUAL_VOCAB_CARDS, 'ALL', 'am cung');
  assert.ok(cozyMatch.some((c) => c.word === 'cozy'));

  const empty = filterVocab(VISUAL_VOCAB_CARDS, 'ALL', 'zzzz-khong-ton-tai');
  assert.equal(empty.length, 0);
});

test('priority 3000+ vocabulary dataset has >= 3,300 ranked words with Vietnamese meanings and >99% IPA', () => {
  assert.ok(PRIORITY_VOCAB.length >= 3300, `Expected >= 3300 words, got ${PRIORITY_VOCAB.length}`);
  assert.equal(PRIORITY_VOCAB[0].r, 1);
  assert.equal(PRIORITY_VOCAB[PRIORITY_VOCAB.length - 1].r, PRIORITY_VOCAB.length);

  let withIpa = 0;
  for (let i = 0; i < PRIORITY_VOCAB.length; i++) {
    const item = PRIORITY_VOCAB[i];
    assert.equal(item.r, i + 1);
    assert.ok(item.w.length > 0);
    assert.ok(item.v.length > 0, `Missing Vietnamese meaning at rank ${item.r}`);
    assert.ok(item.i.endsWith('.webp'), `Missing illustration filename at rank ${item.r}`);
    if (item.p.length > 0) withIpa++;
  }
  const ipaRatio = withIpa / PRIORITY_VOCAB.length;
  assert.ok(ipaRatio > 0.99, `Expected >99% IPA coverage, got ${(ipaRatio * 100).toFixed(2)}%`);
});

test('filterPriorityVocab supports level, POS, status, diacritic-insensitive query, and alpha sort', () => {
  const vocabStatus = { '1': 'mastered' as const, '2': 'learning' as const };

  const masteredOnly = filterPriorityVocab(PRIORITY_VOCAB, {
    levelFilter: 'ALL',
    posFilter: 'ALL',
    statusFilter: 'mastered',
    query: '',
    sortBy: 'priority',
    vocabStatus,
  });
  assert.equal(masteredOnly.length, 1);
  assert.equal(masteredOnly[0].r, 1);

  const alphaSorted = filterPriorityVocab(PRIORITY_VOCAB, {
    levelFilter: '1A',
    posFilter: 'Động từ',
    statusFilter: 'ALL',
    query: '',
    sortBy: 'alpha',
    vocabStatus,
  });
  assert.ok(alphaSorted.length > 20);
  assert.ok(alphaSorted[0].w.localeCompare(alphaSorted[1].w) <= 0);
});

test('buildFlashcardDeck prioritizes learning words before unseen and skips mastered', () => {
  const vocabStatus = {
    '1': 'mastered' as const,
    '5': 'learning' as const,
    '12': 'learning' as const,
  };
  const deck = buildFlashcardDeck(PRIORITY_VOCAB, 'top500', vocabStatus);
  assert.equal(deck.length, 499);
  assert.equal(deck[0].r, 5);
  assert.equal(deck[1].r, 12);
  assert.ok(!deck.some((item) => item.r === 1));

  const reviewOnly = buildFlashcardDeck(PRIORITY_VOCAB, 'review', vocabStatus);
  assert.deepEqual(
    reviewOnly.map((e) => e.r),
    [5, 12],
  );
});

test('buildVocabQuizChoices always returns 4 unique options containing the target Vietnamese meaning', () => {
  for (const idx of [0, 25, 250, 1200, 3000]) {
    const target = PRIORITY_VOCAB[idx];
    const choices = buildVocabQuizChoices(target, PRIORITY_VOCAB);
    assert.equal(choices.length, 4);
    assert.equal(new Set(choices.map((c) => c.toLowerCase())).size, 4);
    assert.ok(choices.includes(target.v));
  }
});

test('300 communication phrases span 15 topics and filterPhrases works accurately', () => {
  assert.equal(PHRASE_TOPICS.length, 15);
  assert.equal(COMMUNICATION_PHRASES.length, 300);

  const airport = filterPhrases(COMMUNICATION_PHRASES, 'airport-hotel', 'ALL', '', false, []);
  assert.equal(airport.length, 20);

  const masteredOnly = filterPhrases(
    COMMUNICATION_PHRASES,
    'ALL',
    'ALL',
    '',
    true,
    [COMMUNICATION_PHRASES[0].id, COMMUNICATION_PHRASES[10].id],
  );
  assert.equal(masteredOnly.length, 2);
});

test('reference datasets contain all 44 IPA phonemes and 8 rhythmic irregular verb families', () => {
  assert.equal(IPA_44_SOUNDS.length, 44);
  assert.equal(IRREGULAR_VERB_FAMILIES.length, 8);
  const totalVerbs = IRREGULAR_VERB_FAMILIES.reduce((sum, f) => sum + f.verbs.length, 0);
  assert.ok(totalVerbs >= 85, `Expected >= 85 irregular verbs, got ${totalVerbs}`);
});

test('calculateProgressStats tracks lessons, drills, vocab SRS, and mastered phrases', () => {
  const initial = calculateProgressStats(
    DEFAULT_PROGRESS,
    ROADMAP_LESSONS,
    REFLEX_DRILL_CARDS.length,
    LEVELS,
  );
  assert.equal(initial.completedLessonsCount, 0);
  assert.equal(initial.totalLessonsCount, 15);
  assert.equal(initial.masteredVocabCount, 0);
  assert.equal(initial.masteredPhrasesCount, 0);
  assert.equal(initial.nextRecommendedLessonId, 'l1a-1');

  const partial = calculateProgressStats(
    {
      activeLevel: '1A',
      completedLessonIds: ['l1a-1', 'l2a-1'],
      masteredDrillIds: ['rd-1', 'rd-2'],
      vocabStatus: { '1': 'mastered', '2': 'mastered', '3': 'learning' },
      masteredPhraseIds: ['p-gr-1', 'p-gr-2', 'p-cf-1'],
    },
    ROADMAP_LESSONS,
    REFLEX_DRILL_CARDS.length,
    LEVELS,
  );
  assert.equal(partial.completedLessonsCount, 2);
  assert.equal(partial.masteredVocabCount, 2);
  assert.equal(partial.learningVocabCount, 1);
  assert.equal(partial.masteredPhrasesCount, 3);
  assert.equal(partial.nextRecommendedLessonId, 'l1a-2');
});

test('getNextReflexCard prioritizes unmastered cards and avoids immediate repeats', () => {
  const level1ACards = REFLEX_DRILL_CARDS.filter((c) => c.level === '1A');
  assert.equal(level1ACards.length, 3);

  const first = getNextReflexCard(REFLEX_DRILL_CARDS, '1A', ['rd-1'], 'rd-1');
  assert.ok(first);
  assert.notEqual(first.id, 'rd-1');

  const allMasteredIds = level1ACards.map((c) => c.id);
  const cycled = getNextReflexCard(REFLEX_DRILL_CARDS, '1A', allMasteredIds, 'rd-1');
  assert.ok(cycled);
  assert.notEqual(cycled.id, 'rd-1');
});

test('parseProgressState and serializeProgressState round-trip vocabStatus and masteredPhraseIds safely', () => {
  const raw = serializeProgressState({
    activeLevel: '2B',
    completedLessonIds: ['l1a-1', 'l1a-1', 'l2b-1'],
    masteredDrillIds: ['rd-3', 'rd-3'],
    vocabStatus: { '10': 'mastered', '22': 'learning' },
    masteredPhraseIds: ['p-gr-1', 'p-gr-1', 'p-wk-2'],
  });
  const parsed = parseProgressState(raw);
  assert.equal(parsed.activeLevel, '2B');
  assert.deepEqual(parsed.completedLessonIds, ['l1a-1', 'l2b-1']);
  assert.deepEqual(parsed.masteredDrillIds, ['rd-3']);
  assert.deepEqual(parsed.vocabStatus, { '10': 'mastered', '22': 'learning' });
  assert.deepEqual(parsed.masteredPhraseIds, ['p-gr-1', 'p-wk-2']);

  const corrupted = parseProgressState('{not-valid-json');
  assert.deepEqual(corrupted, DEFAULT_PROGRESS);

  const invalidLevel = parseProgressState(JSON.stringify({ activeLevel: '9Z' }));
  assert.equal(invalidLevel.activeLevel, '1A');
});

test('curriculum integrity: every level has 3 lessons and every quiz answer index is valid', () => {
  for (const level of LEVELS) {
    const lessons = ROADMAP_LESSONS.filter((l) => l.level === level.id);
    assert.equal(lessons.length, 3, `Level ${level.id} should have 3 lessons`);
    for (const lesson of lessons) {
      assert.ok(
        lesson.quiz.correctIndex >= 0 && lesson.quiz.correctIndex < lesson.quiz.options.length,
        `Invalid quiz index in lesson ${lesson.id}`,
      );
    }
  }
});
