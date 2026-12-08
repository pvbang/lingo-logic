import { PHRASES_PART_1, PHRASE_TOPICS } from './phraseLibraryPart1';
import { PHRASES_PART_2 } from './phraseLibraryPart2';
import type { CommunicationPhrase } from '../types/learning';

export { PHRASE_TOPICS };

export const COMMUNICATION_PHRASES: CommunicationPhrase[] = [
  ...PHRASES_PART_1,
  ...PHRASES_PART_2,
];
