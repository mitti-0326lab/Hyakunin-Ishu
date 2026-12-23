import { estimateSegmentDurationMs } from './readingLogic';

export interface SpeakSessionHandle {
  cancel: () => void;
}

function getJapaneseVoice(): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return null;
  }
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;
  const preferred = voices.find((v) => v.lang === 'ja-JP' && /Kyoko|Otoya|O-Ren|Google 日本語|Haruka|Ayumi/i.test(v.name));
  if (preferred) return preferred;
  return voices.find((v) => v.lang.toLowerCase().startsWith('ja')) ?? null;
}

/**
 * Speaks a sequence of Japanese segments sequentially with pause gaps.
 * Falls back cleanly to a timer-based progression if no Japanese speech voice is available.
 */
export function speakSegments(
  segments: string[],
  speed: number,
  onComplete: () => void
): SpeakSessionHandle {
  let cancelled = false;
  let timerId: number | null = null;
  const hasSpeech = typeof window !== 'undefined' && 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined';

  const clearPendingTimer = () => {
    if (timerId !== null) {
      window.clearTimeout(timerId);
      timerId = null;
    }
  };

  const cancel = () => {
    cancelled = true;
    clearPendingTimer();
    if (hasSpeech) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore browser speech cancel errors
      }
    }
  };

  const runStep = (idx: number) => {
    if (cancelled) return;
    if (idx >= segments.length) {
      onComplete();
      return;
    }

    const text = segments[idx];
    const gapMs = Math.max(250, Math.round(700 / Math.max(0.5, speed)));
    const fallbackMs = estimateSegmentDurationMs(text, speed);

    const voice = hasSpeech ? getJapaneseVoice() : null;
    if (!hasSpeech || !voice) {
      timerId = window.setTimeout(() => {
        runStep(idx + 1);
      }, fallbackMs + gapMs);
      return;
    }

    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'ja-JP';
      utterance.voice = voice;
      utterance.rate = Math.min(4.0, Math.max(0.1, speed));

      let settled = false;
      const finish = () => {
        if (settled || cancelled) return;
        settled = true;
        clearPendingTimer();
        timerId = window.setTimeout(() => runStep(idx + 1), gapMs);
      };

      utterance.onend = finish;
      utterance.onerror = finish;

      // Safety timeout in case Chromium speechSynthesis hangs silently without firing onend
      timerId = window.setTimeout(finish, fallbackMs + 4500);

      window.speechSynthesis.speak(utterance);
    } catch {
      timerId = window.setTimeout(() => runStep(idx + 1), fallbackMs + gapMs);
    }
  };

  runStep(0);

  return { cancel };
}
