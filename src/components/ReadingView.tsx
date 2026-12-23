import { useCallback, useEffect, useRef, useState } from 'react';
import {
  mdiChevronLeft,
  mdiChevronRight,
  mdiClose,
  mdiEyeOffOutline,
  mdiEyeOutline,
  mdiPause,
  mdiPlay,
  mdiReplay,
} from '@mdi/js';
import { POEMS } from '../data/poems';
import {
  buildUtteranceSegments,
  getRemainingCount,
  ReadingSettings,
} from '../utils/readingLogic';
import { speakSegments, SpeakSessionHandle } from '../utils/speech';
import { MdiIcon } from './MdiIcon';

interface ReadingViewProps {
  order: number[];
  initialIndex: number;
  settings: ReadingSettings;
  onExit: (lastIndex: number, readPoemIds: number[]) => void;
  onRestart: () => void;
}

const poemById = new Map(POEMS.map((p) => [p.id, p]));

export function ReadingView({
  order,
  initialIndex,
  settings,
  onExit,
  onRestart,
}: ReadingViewProps) {
  const safeInitial = Math.max(0, Math.min(order.length - 1, initialIndex));
  const [currentIndex, setCurrentIndex] = useState(safeInitial);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isCompleted, setIsCompleted] = useState(false);
  const [showPoem, setShowPoem] = useState(false);
  const [replayNonce, setReplayNonce] = useState(0);

  const speakHandleRef = useRef<SpeakSessionHandle | null>(null);
  const readSetRef = useRef<Set<number>>(new Set(order.slice(0, safeInitial + 1)));

  const total = order.length;
  const remainingCount = getRemainingCount(total, currentIndex);
  const currentPoemId = order[currentIndex];
  const currentPoem = poemById.get(currentPoemId);

  const stopSpeech = useCallback(() => {
    if (speakHandleRef.current) {
      speakHandleRef.current.cancel();
      speakHandleRef.current = null;
    }
  }, []);

  // Speak current poem when playing and auto-advance countdown
  useEffect(() => {
    stopSpeech();
    if (!isPlaying || isCompleted || !currentPoem) return;

    readSetRef.current.add(currentPoem.id);
    const segments = buildUtteranceSegments(currentPoem, settings);

    speakHandleRef.current = speakSegments(segments, settings.speed, () => {
      if (currentIndex + 1 < order.length) {
        setCurrentIndex((idx) => idx + 1);
      } else {
        setIsPlaying(false);
        setIsCompleted(true);
      }
    });

    return () => {
      stopSpeech();
    };
  }, [currentIndex, isPlaying, isCompleted, currentPoem, settings, order.length, replayNonce, stopSpeech]);

  // Stop speech cleanly on unmount
  useEffect(() => stopSpeech, [stopSpeech]);

  const handleTogglePlay = () => {
    if (isCompleted) {
      setIsCompleted(false);
      setCurrentIndex(0);
      setIsPlaying(true);
      return;
    }
    if (isPlaying) {
      stopSpeech();
      setIsPlaying(false);
    } else {
      setIsPlaying(true);
    }
  };

  const handleExit = () => {
    stopSpeech();
    onExit(currentIndex, Array.from(readSetRef.current));
  };

  const handlePrev = () => {
    stopSpeech();
    setIsCompleted(false);
    setCurrentIndex((idx) => Math.max(0, idx - 1));
    setReplayNonce((n) => n + 1);
  };

  const handleNext = () => {
    stopSpeech();
    if (currentIndex + 1 < order.length) {
      setIsCompleted(false);
      const next = currentIndex + 1;
      readSetRef.current.add(order[next]);
      setCurrentIndex(next);
      setReplayNonce((n) => n + 1);
    } else {
      setIsPlaying(false);
      setIsCompleted(true);
    }
  };

  const handleReplay = () => {
    stopSpeech();
    setIsCompleted(false);
    setIsPlaying(true);
    setReplayNonce((n) => n + 1);
  };

  return (
    <div className="relative min-h-screen w-full bg-white flex flex-col select-none">
      {/* Header matching 7.png */}
      <header className="flex items-center justify-between px-8 sm:px-10 pt-7 pb-4">
        <button
          type="button"
          onClick={handleExit}
          aria-label="読み上げを終了してトップページに戻る"
          className="btn-circle-close flex h-[54px] w-[54px] items-center justify-center rounded-full shrink-0"
        >
          <MdiIcon path={mdiClose} size={26} />
        </button>

        <h1 className="text-[24px] sm:text-[26px] font-bold tracking-[0.02em] text-black">
          百人一首読み上げ
        </h1>

        <button
          type="button"
          onClick={handleTogglePlay}
          aria-label={isPlaying ? '読み上げを一時停止' : '読み上げを再開'}
          aria-pressed={!isPlaying}
          className="btn-circle-blue flex h-[54px] w-[54px] items-center justify-center rounded-full shrink-0"
        >
          <MdiIcon path={isPlaying ? mdiPause : mdiPlay} size={30} />
        </button>
      </header>

      {/* Main Countdown Centerpiece matching 7.png */}
      <main className="flex-1 flex flex-col items-center justify-center px-8 py-4 min-h-0">
        {isCompleted ? (
          <div className="flex flex-col items-center text-center animate-modal-enter">
            <h2 className="font-calligraphy text-[clamp(2.2rem,5vw,3.6rem)] text-black">
              読み上げ完了
            </h2>
            <p className="font-inter mt-3 text-[20px] font-semibold text-[#737373]">
              100 / 100首
            </p>
            <div className="mt-9 flex items-center gap-4">
              <button
                type="button"
                onClick={onRestart}
                className="btn-pill-blue h-[54px] rounded-full px-9 text-[17px] font-bold whitespace-nowrap"
              >
                もう一度読む
              </button>
              <button
                type="button"
                onClick={handleExit}
                className="btn-pill-gray h-[54px] rounded-full px-9 text-[17px] font-bold whitespace-nowrap"
              >
                トップへ戻る
              </button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center text-center w-full">
            <div
              data-testid="countdown-number"
              className="font-inter text-[clamp(7.5rem,min(26vw,34vh),18.5rem)] font-bold leading-[0.88] tracking-[-0.04em] text-black tabular-nums"
            >
              {remainingCount}
            </div>
            <div className="font-inter mt-4 sm:mt-6 text-[clamp(1.5rem,min(3.4vw,4.5vh),2.75rem)] font-medium tracking-[0.01em] text-[#737373] tabular-nums">
              / {total}首
            </div>

            {showPoem && currentPoem && (
              <div className="mt-6 max-w-2xl rounded-3xl bg-[#f4f4f4] border border-[#e0e0e0] px-8 py-4 text-center animate-modal-enter">
                <p className="font-calligraphy text-[19px] sm:text-[22px] text-black tracking-wide leading-relaxed">
                  <span className="inline-block whitespace-nowrap">{currentPoem.kamiKanji}</span>
                  <span className="mx-3 text-[#b4b4b4] hidden sm:inline">／</span>
                  <span className="block sm:inline-block whitespace-nowrap">{currentPoem.shimoKanji}</span>
                </p>
                <p className="mt-1.5 text-[13px] text-[#737373]">
                  #{currentPoem.id} · {currentPoem.author} · 決まり字「{currentPoem.kimariji}」
                </p>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Clean flat pill-grouped bottom control dock — sits in normal flow so it never overlaps poem card */}
      {!isCompleted && (
        <footer className="shrink-0 flex items-center justify-center px-6 pt-3 pb-7">
          <div className="flex items-center gap-1 rounded-full bg-[#f4f4f4] border border-[#dcdcdc] p-1.5">
            <button
              type="button"
              onClick={handlePrev}
              disabled={currentIndex <= 0}
              aria-label="前の札へ"
              className="flex h-[42px] w-[42px] items-center justify-center rounded-full text-[#373737] hover:bg-white active:scale-95 disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:bg-transparent transition-all"
            >
              <MdiIcon path={mdiChevronLeft} size={24} />
            </button>

            <button
              type="button"
              onClick={handleReplay}
              aria-label="現在の札をもう一度読む"
              className="flex h-[42px] w-[42px] items-center justify-center rounded-full text-[#373737] hover:bg-white active:scale-95 transition-all"
            >
              <MdiIcon path={mdiReplay} size={20} />
            </button>

            <button
              type="button"
              onClick={handleNext}
              aria-label="次の札へ"
              className="flex h-[42px] w-[42px] items-center justify-center rounded-full text-[#373737] hover:bg-white active:scale-95 transition-all"
            >
              <MdiIcon path={mdiChevronRight} size={24} />
            </button>

            <span className="mx-1.5 h-5 w-[1px] bg-[#d4d4d4]" aria-hidden="true" />

            <button
              type="button"
              onClick={() => setShowPoem((v) => !v)}
              aria-pressed={showPoem}
              className={`flex h-[42px] items-center gap-2 rounded-full px-4 text-[14px] font-bold transition-all whitespace-nowrap active:scale-95 ${
                showPoem
                  ? 'bg-[#0877ee] text-white'
                  : 'text-[#373737] hover:bg-white'
              }`}
            >
              <MdiIcon path={showPoem ? mdiEyeOffOutline : mdiEyeOutline} size={18} />
              <span>{showPoem ? '札を隠す' : '札を表示'}</span>
            </button>
          </div>
        </footer>
      )}
    </div>
  );
}
