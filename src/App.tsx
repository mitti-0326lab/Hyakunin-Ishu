import { useCallback, useEffect, useState } from 'react';
import { POEMS } from './data/poems';
import {
  buildDeckOrder,
  HistoryRecord,
  ReadingSettings,
} from './utils/readingLogic';
import {
  generateNextHistoryTitle,
  loadHistory,
  loadSettings,
  saveHistory,
  saveSettings,
} from './utils/storage';
import { HomeView } from './components/HomeView';
import { HistoryView } from './components/HistoryView';
import { SettingsView } from './components/SettingsView';
import { ReadingView } from './components/ReadingView';
import { PortraitGuard } from './components/PortraitGuard';

type Screen = 'home' | 'history' | 'settings' | 'reading';

interface ActiveSession {
  historyId: string | null;
  order: number[];
  initialIndex: number;
  settings: ReadingSettings;
}

function checkIsPortrait(): boolean {
  if (typeof window === 'undefined') return false;
  return window.innerHeight > window.innerWidth;
}

export default function App() {
  const [settings, setSettings] = useState<ReadingSettings>(() => loadSettings());
  const [history, setHistory] = useState<HistoryRecord[]>(() => loadHistory());
  const [isPortrait, setIsPortrait] = useState<boolean>(() => checkIsPortrait());

  const [screen, setScreen] = useState<Screen>(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('autostart') === '1') return 'reading';
    }
    return 'home';
  });

  const [activeSession, setActiveSession] = useState<ActiveSession | null>(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('autostart') === '1') {
        const s = loadSettings();
        return {
          historyId: null,
          order: buildDeckOrder(POEMS.length, s.random),
          initialIndex: 0,
          settings: s,
        };
      }
    }
    return null;
  });

  // Track landscape vs portrait orientation
  useEffect(() => {
    const update = () => setIsPortrait(checkIsPortrait());
    update();
    window.addEventListener('resize', update);
    window.addEventListener('orientationchange', update);
    return () => {
      window.removeEventListener('resize', update);
      window.removeEventListener('orientationchange', update);
    };
  }, []);

  const startNewSession = useCallback((runSettings: ReadingSettings) => {
    const order = buildDeckOrder(POEMS.length, runSettings.random);
    setActiveSession({
      historyId: null,
      order,
      initialIndex: 0,
      settings: { ...runSettings },
    });
    setScreen('reading');
  }, []);

  const handleConfirmSettingsAndStart = useCallback(
    (draft: ReadingSettings, shouldSave: boolean) => {
      if (shouldSave) {
        setSettings(draft);
        saveSettings(draft);
      }
      startNewSession(draft);
    },
    [startNewSession]
  );

  const handleResumeHistory = useCallback((record: HistoryRecord) => {
    const validOrder =
      record.order.length === POEMS.length
        ? record.order
        : buildDeckOrder(POEMS.length, false);
    setActiveSession({
      historyId: record.id,
      order: validOrder,
      initialIndex: record.currentIndex,
      settings: { ...record.settingsSnapshot },
    });
    setScreen('reading');
  }, []);

  const handleDeleteHistory = useCallback((id: string) => {
    setHistory((prev) => {
      const next = prev.filter((item) => item.id !== id);
      saveHistory(next);
      return next;
    });
  }, []);

  const handleExitReading = useCallback(
    (lastIndex: number, readPoemIds: number[]) => {
      if (activeSession) {
        const lastPoemId =
          activeSession.order[Math.max(0, Math.min(activeSession.order.length - 1, lastIndex))];
        const nowIso = new Date().toISOString();

        setHistory((prev) => {
          let next: HistoryRecord[];
          if (activeSession.historyId) {
            next = prev.map((rec) =>
              rec.id === activeSession.historyId
                ? {
                    ...rec,
                    createdAt: nowIso,
                    currentIndex: lastIndex,
                    lastPoemId,
                    readPoemIds,
                  }
                : rec
            );
          } else {
            const newRecord: HistoryRecord = {
              id: `hist-${Date.now()}`,
              title: generateNextHistoryTitle(prev),
              createdAt: nowIso,
              order: activeSession.order,
              currentIndex: lastIndex,
              lastPoemId,
              readPoemIds,
              settingsSnapshot: activeSession.settings,
            };
            next = [newRecord, ...prev];
          }
          saveHistory(next);
          return next;
        });
      }
      setActiveSession(null);
      setScreen('home');
    },
    [activeSession]
  );

  const handleRestartReading = useCallback(() => {
    const runSettings = activeSession?.settings ?? settings;
    startNewSession(runSettings);
  }, [activeSession, settings, startNewSession]);

  return (
    <>
      <div
        className={isPortrait ? 'hidden' : 'block min-h-screen w-full'}
        aria-hidden={isPortrait}
      >
        {screen === 'home' && (
          <HomeView
            onStart={() => startNewSession(settings)}
            onOpenSettings={() => setScreen('settings')}
            onOpenHistory={() => setScreen('history')}
          />
        )}

        {screen === 'history' && (
          <HistoryView
            records={history}
            onClose={() => setScreen('home')}
            onResume={handleResumeHistory}
            onDelete={handleDeleteHistory}
          />
        )}

        {screen === 'settings' && (
          <SettingsView
            initialSettings={settings}
            onClose={() => setScreen('home')}
            onConfirmAndStart={handleConfirmSettingsAndStart}
          />
        )}

        {screen === 'reading' && activeSession && (
          <ReadingView
            key={`${activeSession.historyId ?? 'new'}-${activeSession.order[0]}-${activeSession.initialIndex}`}
            order={activeSession.order}
            initialIndex={activeSession.initialIndex}
            settings={activeSession.settings}
            onExit={handleExitReading}
            onRestart={handleRestartReading}
          />
        )}
      </div>

      <PortraitGuard visible={isPortrait} />
    </>
  );
}
