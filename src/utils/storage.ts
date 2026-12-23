import {
  buildDeckOrder,
  DEFAULT_SETTINGS,
  HistoryRecord,
  normalizeSettings,
  ReadingSettings,
} from './readingLogic';

const SETTINGS_KEY = 'hyakunin_isshu_settings_v3';
const HISTORY_KEY = 'hyakunin_isshu_history_v1';

function createSeedHistory(): HistoryRecord[] {
  const makeOrderWithChihayaburuAt = (index: number): number[] => {
    const base = buildDeckOrder(100, false);
    // Swap poem #17 (ちはやぶる) to target index so preview matches 2.png faithfully
    const pos = base.indexOf(17);
    if (pos !== -1 && index >= 0 && index < base.length) {
      [base[pos], base[index]] = [base[index], base[pos]];
    }
    return base;
  };

  const seeds: Array<{ title: string; offsetHours: number; idx: number }> = [
    { title: '対戦履歴 1', offsetHours: 2, idx: 48 },
    { title: '対戦履歴 2', offsetHours: 26, idx: 32 },
    { title: '対戦履歴 3', offsetHours: 51, idx: 18 },
    { title: '対戦履歴 4', offsetHours: 78, idx: 64 },
    { title: '対戦履歴 5', offsetHours: 120, idx: 48 },
  ];

  const baseTime = new Date('2026-12-23T02:00:00+09:00').getTime();

  return seeds.map((s, i) => {
    const order = makeOrderWithChihayaburuAt(s.idx);
    const readPoemIds = order.slice(0, s.idx + 1);
    return {
      id: `seed-${i + 1}`,
      title: s.title,
      createdAt: new Date(baseTime - s.offsetHours * 3600 * 1000).toISOString(),
      order,
      currentIndex: s.idx,
      lastPoemId: order[s.idx],
      readPoemIds,
      settingsSnapshot: { ...DEFAULT_SETTINGS },
    };
  });
}

export function loadSettings(): ReadingSettings {
  try {
    const raw = window.localStorage.getItem(SETTINGS_KEY);
    if (!raw) return { ...DEFAULT_SETTINGS };
    return normalizeSettings(JSON.parse(raw));
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveSettings(settings: ReadingSettings): void {
  try {
    window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(normalizeSettings(settings)));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadHistory(): HistoryRecord[] {
  try {
    const raw = window.localStorage.getItem(HISTORY_KEY);
    if (raw === null) {
      const seeds = createSeedHistory();
      saveHistory(seeds);
      return seeds;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveHistory(records: HistoryRecord[]): void {
  try {
    window.localStorage.setItem(HISTORY_KEY, JSON.stringify(records));
  } catch {
    // Ignore storage quota errors
  }
}

export function generateNextHistoryTitle(records: HistoryRecord[]): string {
  const maxNum = records.reduce((max, rec) => {
    const m = rec.title.match(/(\d+)\s*$/);
    return m ? Math.max(max, Number(m[1])) : max;
  }, 0);
  return `対戦履歴 ${maxNum + 1}`;
}
