import { useEffect, useState } from 'react';
import { getVocabImageUrls } from '../utils/learningEngine';

interface WordIllustrationProps {
  word: string;
  pos: string;
  imageFile: string;
  rank: number;
  className?: string;
}

const POS_ACCENTS: Record<string, string> = {
  'Danh từ': 'from-blue-50 to-slate-100 text-blue-800',
  'Động từ': 'from-rose-50 to-slate-100 text-rose-800',
  'Tính từ': 'from-emerald-50 to-slate-100 text-emerald-800',
  'Trạng từ': 'from-amber-50 to-slate-100 text-amber-800',
};

/**
 * Loads the real MIT-licensed Oxford vocabulary WebP illustration with
 * primary CDN -> raw GitHub fallback -> crisp zero-broken typographic fallback.
 */
export function WordIllustration({
  word,
  pos,
  imageFile,
  rank,
  className = '',
}: WordIllustrationProps) {
  const [stage, setStage] = useState<'primary' | 'fallback' | 'placeholder'>('primary');

  useEffect(() => {
    setStage(imageFile ? 'primary' : 'placeholder');
  }, [imageFile]);

  const { primary, fallback } = getVocabImageUrls(imageFile);

  if (stage === 'placeholder' || !imageFile) {
    const accent = POS_ACCENTS[pos] ?? 'from-slate-100 to-slate-50 text-slate-700';
    return (
      <div
        role="img"
        aria-label={`Minh họa từ vựng ${word}`}
        className={`flex flex-col items-center justify-center bg-gradient-to-br p-4 text-center ${accent} ${className}`}
      >
        <span className="font-mono text-[11px] opacity-70">#{rank}</span>
        <span className="mt-1 font-display text-2xl font-bold tracking-tight">{word}</span>
        <span className="mt-1 text-xs opacity-75">{pos}</span>
      </div>
    );
  }

  return (
    <img
      src={stage === 'primary' ? primary : fallback}
      alt={`Hình ảnh minh họa cho từ tiếng Anh ${word}`}
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => setStage((prev) => (prev === 'primary' ? 'fallback' : 'placeholder'))}
      className={className}
    />
  );
}
