import { useState } from 'react';
import { Volume2 } from 'lucide-react';
import { speakEnglish } from '../utils/speech';

interface AudioButtonProps {
  text: string;
  showSlow?: boolean;
  compact?: boolean;
}

export function AudioButton({ text, showSlow = true, compact = false }: AudioButtonProps) {
  const [speakingMode, setSpeakingMode] = useState<'normal' | 'slow' | null>(null);

  const handlePlay = (mode: 'normal' | 'slow') => {
    speakEnglish(text, {
      rate: mode === 'slow' ? 0.72 : 0.96,
      onStart: () => setSpeakingMode(mode),
      onEnd: () => setSpeakingMode(null),
    });
  };

  return (
    <div className="inline-flex items-center gap-1.5 shrink-0">
      <button
        type="button"
        onClick={() => handlePlay('normal')}
        aria-label={`Nghe phát âm chuẩn: ${text}`}
        className={`inline-flex items-center gap-1.5 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 ${
          compact ? 'h-9 px-3' : 'h-10 px-3.5'
        } ${
          speakingMode === 'normal'
            ? 'border-blue-700 bg-blue-700 text-white'
            : 'border-slate-200 bg-white text-slate-700 hover:border-blue-300 hover:text-blue-700'
        }`}
      >
        <Volume2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>{speakingMode === 'normal' ? 'Đang đọc' : 'Nghe'}</span>
      </button>

      {showSlow && (
        <button
          type="button"
          onClick={() => handlePlay('slow')}
          aria-label={`Nghe chậm 0.7x để nhại theo: ${text}`}
          className={`inline-flex items-center justify-center rounded-lg border font-mono text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 ${
            compact ? 'h-9 px-2.5' : 'h-10 px-3'
          } ${
            speakingMode === 'slow'
              ? 'border-blue-700 bg-blue-50 text-blue-800'
              : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300 hover:text-slate-900'
          }`}
        >
          0.7x
        </button>
      )}
    </div>
  );
}
