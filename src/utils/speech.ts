export interface SpeakOptions {
  rate?: number;
  onStart?: () => void;
  onEnd?: () => void;
}

/**
 * Speaks an English phrase using the browser's built-in Web Speech API.
 * Works 100% client-side (zero API key required, GitHub Pages friendly)
 * and degrades gracefully when speechSynthesis is unavailable.
 */
export function speakEnglish(text: string, options: SpeakOptions = {}): boolean {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    options.onEnd?.();
    return false;
  }

  try {
    const synth = window.speechSynthesis;
    synth.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-US';
    utterance.rate = options.rate ?? 0.96;
    utterance.pitch = 1.0;

    const voices = synth.getVoices();
    const preferredVoice =
      voices.find((v) => v.lang === 'en-US' && /Google|Samantha|Natural|Aria/i.test(v.name)) ??
      voices.find((v) => v.lang.startsWith('en-US')) ??
      voices.find((v) => v.lang.startsWith('en'));

    if (preferredVoice) {
      utterance.voice = preferredVoice;
    }

    let ended = false;
    const finish = () => {
      if (!ended) {
        ended = true;
        options.onEnd?.();
      }
    };

    utterance.onstart = () => options.onStart?.();
    utterance.onend = finish;
    utterance.onerror = finish;

    options.onStart?.();
    synth.speak(utterance);

    // Safety timeout in case a headless browser never fires onend
    window.setTimeout(finish, Math.max(2500, text.length * 110));
    return true;
  } catch {
    options.onEnd?.();
    return false;
  }
}

export function stopSpeaking(): void {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}
