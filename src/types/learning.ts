export type LevelId = '1A' | '1B' | '2A' | '2B' | '3';

export type MacroTierId = 'beginner' | 'intermediate' | 'advanced';

export interface LevelMeta {
  id: LevelId;
  tier: MacroTierId;
  tierLabel: string;
  shortTitle: string;
  title: string;
  targetLearner: string;
  coreGoal: string;
  estimatedTime: string;
}

export type GrammarRole = 'subject' | 'aux' | 'verb' | 'object' | 'modifier';

export interface AnatomyChunk {
  text: string;
  role: GrammarRole;
  note: string;
}

export interface SpokenExample {
  en: string;
  ipa: string;
  connectedSpeech?: string;
  vi: string;
  contextNote: string;
}

export interface LessonQuiz {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface RoadmapLesson {
  id: string;
  level: LevelId;
  order: number;
  title: string;
  subtitle: string;
  durationMin: number;
  category: 'Tư duy nền tảng' | 'Từ vựng & Ghép từ' | 'Ngữ pháp trực quan' | 'Phản xạ & Phát âm';
  bigPictureTitle: string;
  bigPicture: string;
  vnThinking: string;
  enLogic: string;
  anatomy: AnatomyChunk[];
  tips: string[];
  examples: SpokenExample[];
  quiz: LessonQuiz;
}

export interface WordRoot {
  id: string;
  root: string;
  origin: string;
  coreMeaning: string;
  visualMetaphor: string;
  level: LevelId;
}

export interface WordAffix {
  id: string;
  label: string;
  meaning: string;
  effect: string;
}

export interface AssembledWord {
  word: string;
  rootId: string;
  prefixId: string;
  suffixId: string;
  partOfSpeech: 'Động từ' | 'Danh từ' | 'Tính từ' | 'Trạng từ';
  ipa: string;
  viMeaning: string;
  logicBreakdown: string;
  collocation: string;
  exampleEn: string;
  exampleVi: string;
  level: LevelId;
}

export interface AffixFamilyGroup {
  id: string;
  title: string;
  type: 'Tiền tố (Đầu từ)' | 'Hậu tố (Đuôi từ)';
  affixes: string[];
  coreMeaning: string;
  whyItHelps: string;
  examples: { word: string; parts: string; vi: string }[];
}

export interface VisualVocabCard {
  id: string;
  word: string;
  ipa: string;
  mouthTip: string;
  viMeaning: string;
  level: LevelId;
  category: string;
  whyLogic: string;
  collocations: string[];
  avoidTrap: string;
  exampleEn: string;
  exampleVi: string;
}

export type TimelineShape =
  | 'habit-dots'
  | 'now-wave'
  | 'past-point'
  | 'future-arrow'
  | 'perfect-bridge'
  | 'past-interrupted'
  | 'past-before-past'
  | 'perfect-continuous-flow';

export interface TenseLesson {
  id: string;
  nameVi: string;
  nameEn: string;
  level: LevelId;
  coreConcept: string;
  whyNativeUsesIt: string;
  vnTrap: string;
  formulaParts: AnatomyChunk[];
  timelineShape: TimelineShape;
  timelineCaption: string;
  signalChunks: string[];
  examples: SpokenExample[];
}

export interface PrepositionConcept {
  id: 'in' | 'on' | 'at';
  word: 'IN' | 'ON' | 'AT';
  geometryTitle: string;
  geometrySummary: string;
  spaceRule: string;
  timeRule: string;
  spaceExamples: { en: string; vi: string }[];
  timeExamples: { en: string; vi: string }[];
  vnTrap: string;
}

export interface PhrasalParticle {
  id: string;
  particle: string;
  corePhysics: string;
  extendedMeaning: string;
  examples: {
    phrase: string;
    literalLogic: string;
    realMeaning: string;
    sentenceEn: string;
    sentenceVi: string;
  }[];
}

export interface ScenarioDialogueLine {
  speaker: string;
  textbookEn?: string;
  nativeEn: string;
  connectedSpeech: string;
  vi: string;
  tip: string;
}

export interface CommunicationScenario {
  id: string;
  level: LevelId;
  title: string;
  setting: string;
  imageKey: 'cafe' | 'workplace' | 'atlas';
  culturalTip: string;
  lines: ScenarioDialogueLine[];
}

export interface ReflexDrillCard {
  id: string;
  level: LevelId;
  situationVi: string;
  vnLiteralTrap: string;
  nativeResponse: string;
  ipa: string;
  connectedSpeech: string;
  alternatives: string[];
  whyItSoundsNatural: string;
  contextTag: string;
}

export type AppTab = 'roadmap' | 'vocab' | 'grammar' | 'phrases' | 'reflex';

export interface PriorityVocabEntry {
  /** Priority rank 1..3357 (CEFR tier + real-world frequency) */
  r: number;
  /** English word */
  w: string;
  /** Vietnamese translation */
  v: string;
  /** Mapped app level 1A..3 */
  l: LevelId;
  /** CEFR level A1..C1 */
  c: string;
  /** Part of speech in Vietnamese */
  t: string;
  /** US IPA pronunciation */
  p: string;
  /** Short English learner definition */
  d: string;
  /** Illustration filename (e.g. 0059-JhJ6TN7.webp) */
  i: string;
}

export type VocabSrsStatus = 'learning' | 'mastered';

export interface PhraseTopic {
  id: string;
  title: string;
  levelRange: string;
  description: string;
}

export interface CommunicationPhrase {
  id: string;
  topicId: string;
  level: LevelId;
  en: string;
  vi: string;
  pronTip: string;
}

export interface IpaSoundItem {
  symbol: string;
  group: 'monophthong' | 'diphthong' | 'consonant-unvoiced' | 'consonant-voiced';
  groupLabel: string;
  mouthTipVi: string;
  vnTrap: string;
  examples: { word: string; ipa: string; vi: string }[];
}

export interface IrregularVerbItem {
  v1: string;
  v2: string;
  v3: string;
  vi: string;
}

export interface IrregularVerbFamily {
  id: string;
  patternTitle: string;
  rhythmTrick: string;
  verbs: IrregularVerbItem[];
}

export interface UserProgress {
  completedLessonIds: string[];
  masteredDrillIds: string[];
  activeLevel: LevelId;
  /** Map of vocab word rank (as string) -> SRS status */
  vocabStatus: Record<string, VocabSrsStatus>;
  /** Saved/mastered communication phrase IDs */
  masteredPhraseIds: string[];
}
