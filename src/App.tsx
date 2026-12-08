import { useEffect, useMemo, useState } from 'react';
import { Footer } from './components/Footer';
import { GrammarView } from './components/GrammarView';
import { Header } from './components/Header';
import { PhraseLibraryView } from './components/PhraseLibraryView';
import { ReflexView } from './components/ReflexView';
import { RoadmapView } from './components/RoadmapView';
import { VocabHubView } from './components/VocabHubView';
import { REFLEX_DRILL_CARDS } from './data/reflexData';
import { LEVELS, ROADMAP_LESSONS } from './data/roadmapData';
import type { AppTab, LevelId, UserProgress, VocabSrsStatus } from './types/learning';
import {
  calculateProgressStats,
  DEFAULT_PROGRESS,
  parseProgressState,
  serializeProgressState,
} from './utils/learningEngine';
import { stopSpeaking } from './utils/speech';

const STORAGE_KEY = 'lingologic_progress_v1';

const VALID_TABS: ReadonlySet<AppTab> = new Set([
  'roadmap',
  'vocab',
  'grammar',
  'phrases',
  'reflex',
]);

function getInitialTabFromHash(): AppTab {
  if (typeof window === 'undefined') return 'roadmap';
  const raw = window.location.hash.replace(/^#\/?/, '').trim();
  if (raw === 'wordlab') return 'vocab';
  return VALID_TABS.has(raw as AppTab) ? (raw as AppTab) : 'roadmap';
}

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>(() => getInitialTabFromHash());
  const [reflexInitialSubTab, setReflexInitialSubTab] = useState<'scenarios' | 'drill'>('scenarios');

  const [progress, setProgress] = useState<UserProgress>(() => {
    if (typeof window === 'undefined') return DEFAULT_PROGRESS;
    try {
      return parseProgressState(window.localStorage.getItem(STORAGE_KEY));
    } catch {
      return DEFAULT_PROGRESS;
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, serializeProgressState(progress));
    } catch {
      // Ignore storage quota errors in restricted sandboxes
    }
  }, [progress]);

  useEffect(() => {
    const onHashChange = () => {
      const next = getInitialTabFromHash();
      setActiveTab(next);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const stats = useMemo(
    () => calculateProgressStats(progress, ROADMAP_LESSONS, REFLEX_DRILL_CARDS.length, LEVELS),
    [progress],
  );

  const handleSelectTab = (tab: AppTab) => {
    stopSpeaking();
    setActiveTab(tab);
    if (tab === 'reflex') {
      setReflexInitialSubTab('scenarios');
    }
    if (typeof window !== 'undefined') {
      window.history.replaceState(null, '', `#${tab}`);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleStartReflexDrill = () => {
    stopSpeaking();
    setReflexInitialSubTab('drill');
    setActiveTab('reflex');
    if (typeof window !== 'undefined') {
      window.history.replaceState(null, '', '#reflex');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleSelectLevel = (level: LevelId) => {
    setProgress((prev) => ({ ...prev, activeLevel: level }));
  };

  const handleToggleLessonComplete = (lessonId: string, forceComplete?: boolean) => {
    setProgress((prev) => {
      const exists = prev.completedLessonIds.includes(lessonId);
      if (forceComplete) {
        if (exists) return prev;
        return { ...prev, completedLessonIds: [...prev.completedLessonIds, lessonId] };
      }
      return {
        ...prev,
        completedLessonIds: exists
          ? prev.completedLessonIds.filter((id) => id !== lessonId)
          : [...prev.completedLessonIds, lessonId],
      };
    });
  };

  const handleMarkDrillMastered = (drillId: string) => {
    setProgress((prev) => {
      if (prev.masteredDrillIds.includes(drillId)) return prev;
      return {
        ...prev,
        masteredDrillIds: [...prev.masteredDrillIds, drillId],
      };
    });
  };

  const handleSetVocabStatus = (rank: number, status: VocabSrsStatus | null) => {
    const key = String(rank);
    setProgress((prev) => {
      const nextVocab = { ...prev.vocabStatus };
      if (status === null) {
        delete nextVocab[key];
      } else {
        nextVocab[key] = status;
      }
      return { ...prev, vocabStatus: nextVocab };
    });
  };

  const handleTogglePhraseMastered = (phraseId: string, forceMastered?: boolean) => {
    setProgress((prev) => {
      const exists = prev.masteredPhraseIds.includes(phraseId);
      if (forceMastered) {
        if (exists) return prev;
        return { ...prev, masteredPhraseIds: [...prev.masteredPhraseIds, phraseId] };
      }
      return {
        ...prev,
        masteredPhraseIds: exists
          ? prev.masteredPhraseIds.filter((id) => id !== phraseId)
          : [...prev.masteredPhraseIds, phraseId],
      };
    });
  };

  const handleResetProgress = () => {
    setProgress(DEFAULT_PROGRESS);
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      <Header
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        onStartReflex={handleStartReflexDrill}
      />

      <main className="flex-1">
        {activeTab === 'roadmap' && (
          <RoadmapView
            progress={progress}
            stats={stats}
            onSelectLevel={handleSelectLevel}
            onToggleLessonComplete={handleToggleLessonComplete}
            onResetProgress={handleResetProgress}
            onNavigateTab={handleSelectTab}
          />
        )}

        {activeTab === 'vocab' && (
          <VocabHubView
            vocabStatus={progress.vocabStatus}
            onSetVocabStatus={handleSetVocabStatus}
          />
        )}

        {activeTab === 'grammar' && <GrammarView />}

        {activeTab === 'phrases' && (
          <PhraseLibraryView
            masteredPhraseIds={progress.masteredPhraseIds}
            onTogglePhraseMastered={handleTogglePhraseMastered}
          />
        )}

        {activeTab === 'reflex' && (
          <ReflexView
            initialSubTab={reflexInitialSubTab}
            masteredDrillIds={progress.masteredDrillIds}
            onMarkDrillMastered={handleMarkDrillMastered}
          />
        )}
      </main>

      <Footer onSelectTab={handleSelectTab} />
    </div>
  );
}
