import { Poem } from '../data/poems';

export type ReadingMode = 'kimariji' | 'kami' | 'shimo' | 'all';

export interface ReadingSettings {
  speed: number; // 0.1 - 4.0
  random: boolean;
  mode: ReadingMode;
  kamiRepeat: number; // 1 - 7
  shimoRepeat: number; // 1 - 7
  kimarijiRepeat: number; // 1 - 7
}

export interface HistoryRecord {
  id: string;
  title: string;
  createdAt: string; // ISO string
  order: number[]; // poem IDs (1..100)
  currentIndex: number; // 0-based index of the last read poem (or next poem to read)
  lastPoemId: number;
  readPoemIds: number[];
  settingsSnapshot: ReadingSettings;
}

export const DEFAULT_SETTINGS: ReadingSettings = {
  speed: 1.0,
  random: false,
  mode: 'all',
  kamiRepeat: 1,
  shimoRepeat: 1,
  kimarijiRepeat: 1,
};

export const SPEED_PRESETS = [0.5, 0.75, 1.0, 1.25, 1.5, 2.0, 2.5, 3.0, 4.0];
export const REPEAT_OPTIONS = [1, 2, 3, 4, 5, 6, 7];

export function clampSpeed(speed: number): number {
  const rounded = Math.round(speed * 10) / 10;
  return Math.min(4.0, Math.max(0.1, rounded));
}

export function formatSpeed(speed: number): string {
  return `${clampSpeed(speed).toFixed(1)}x`;
}

/**
 * Generates an array of poem IDs (1..100) in sequential or shuffled order.
 */
export function buildDeckOrder(
  total: number,
  random: boolean,
  rng: () => number = Math.random
): number[] {
  const deck = Array.from({ length: total }, (_, idx) => idx + 1);
  if (!random) return deck;
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

/**
 * Computes the current card number displayed on the reading screen (starts at 1, counts up to 100).
 */
export function getRemainingCount(total: number, currentIndex: number): number {
  if (total <= 0) return 0;
  const clamped = Math.max(0, Math.min(total - 1, currentIndex));
  return clamped + 1;
}

/**
 * Builds the exact list of spoken segments for a single poem based on mode & repeats.
 */
export function buildUtteranceSegments(
  poem: Poem,
  settings: ReadingSettings
): string[] {
  const segments: string[] = [];

  if (settings.mode === 'kimariji') {
    for (let i = 0; i < settings.kimarijiRepeat; i++) {
      segments.push(poem.kimariji);
    }
    return segments;
  }

  if (settings.mode === 'kami') {
    for (let i = 0; i < settings.kamiRepeat; i++) {
      segments.push(poem.kami);
    }
    return segments;
  }

  if (settings.mode === 'shimo') {
    for (let i = 0; i < settings.shimoRepeat; i++) {
      segments.push(poem.shimo);
    }
    return segments;
  }

  // mode === 'all'
  for (let i = 0; i < settings.kamiRepeat; i++) {
    segments.push(poem.kami);
  }
  for (let i = 0; i < settings.shimoRepeat; i++) {
    segments.push(poem.shimo);
  }
  return segments;
}

/**
 * Returns whether repeat pickers should be enabled for the given reading mode.
 */
export function getRepeatPickerStates(mode: ReadingMode): {
  kamiEnabled: boolean;
  shimoEnabled: boolean;
  kimarijiEnabled: boolean;
} {
  return {
    kamiEnabled: mode === 'kami' || mode === 'all',
    shimoEnabled: mode === 'shimo' || mode === 'all',
    kimarijiEnabled: mode === 'kimariji',
  };
}

/**
 * Truncates poem preview for history rows (matches 2.png).
 */
export function formatLastPoemPreview(poem: Poem | undefined): string {
  if (!poem) return '最後の札: なし';
  const combined = `${poem.kami} ${poem.shimo}`;
  const snippet = combined.length > 15 ? `${combined.slice(0, 15)}...` : combined;
  return `最後の札:${snippet}`;
}

/**
 * Formats ISO timestamp for history display in Japanese locale.
 */
export function formatHistoryDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  const hh = String(d.getHours()).padStart(2, '0');
  const min = String(d.getMinutes()).padStart(2, '0');
  return `${yyyy}/${mm}/${dd} ${hh}:${min}`;
}

/**
 * Computes fallback duration in ms when Web Speech API voice is unavailable.
 */
export function estimateSegmentDurationMs(text: string, speed: number): number {
  const safeSpeed = clampSpeed(speed);
  const baseMs = Math.max(1200, text.length * 140);
  return Math.max(450, Math.round(baseMs / safeSpeed));
}

export function normalizeSettings(raw: Partial<ReadingSettings> | null | undefined): ReadingSettings {
  if (!raw) return { ...DEFAULT_SETTINGS };
  const validModes: ReadingMode[] = ['kimariji', 'kami', 'shimo', 'all'];
  const mode = raw.mode && validModes.includes(raw.mode) ? raw.mode : DEFAULT_SETTINGS.mode;
  const clampRepeat = (v: unknown) => {
    const n = Number(v);
    if (!Number.isFinite(n)) return 1;
    return Math.min(7, Math.max(1, Math.round(n)));
  };
  return {
    speed: typeof raw.speed === 'number' && Number.isFinite(raw.speed)
      ? clampSpeed(raw.speed)
      : DEFAULT_SETTINGS.speed,
    random: typeof raw.random === 'boolean' ? raw.random : DEFAULT_SETTINGS.random,
    mode,
    kamiRepeat: clampRepeat(raw.kamiRepeat),
    shimoRepeat: clampRepeat(raw.shimoRepeat),
    kimarijiRepeat: clampRepeat(raw.kimarijiRepeat),
  };
}
