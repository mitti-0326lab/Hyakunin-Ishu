import { useEffect, useRef, useState } from 'react';
import {
  mdiCheck,
  mdiClose,
  mdiRabbit,
  mdiTortoise,
  mdiUnfoldMoreHorizontal,
} from '@mdi/js';
import {
  clampSpeed,
  formatSpeed,
  getRepeatPickerStates,
  ReadingMode,
  ReadingSettings,
  REPEAT_OPTIONS,
  SPEED_PRESETS,
} from '../utils/readingLogic';
import { MdiIcon } from './MdiIcon';
import { ConfirmDialog } from './ConfirmDialog';

interface SettingsViewProps {
  initialSettings: ReadingSettings;
  onClose: () => void;
  onConfirmAndStart: (settings: ReadingSettings, shouldSave: boolean) => void;
}

type OpenPopover = null | 'speed' | 'kami' | 'shimo' | 'kimariji';

const MODE_OPTIONS: Array<{ id: ReadingMode; label: string }> = [
  { id: 'kimariji', label: '決まり字だけ' },
  { id: 'kami', label: '上の句のみ' },
  { id: 'shimo', label: '下の句のみ' },
  { id: 'all', label: '全部読み上げ' },
];

export function SettingsView({
  initialSettings,
  onClose,
  onConfirmAndStart,
}: SettingsViewProps) {
  const [draft, setDraft] = useState<ReadingSettings>({ ...initialSettings });
  const [openPopover, setOpenPopover] = useState<OpenPopover>(null);
  const [showSaveDialog, setShowSaveDialog] = useState(false);
  const popoverAreaRef = useRef<HTMLDivElement>(null);

  const pickerStates = getRepeatPickerStates(draft.mode);

  // Close popover on outside click or Escape
  useEffect(() => {
    if (!openPopover) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (
        popoverAreaRef.current &&
        !popoverAreaRef.current.contains(e.target as Node)
      ) {
        setOpenPopover(null);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenPopover(null);
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKey);
    };
  }, [openPopover]);

  const speedPercent = ((draft.speed - 0.1) / (4.0 - 0.1)) * 100;

  return (
    <div
      ref={popoverAreaRef}
      className="min-h-screen w-full bg-white flex flex-col select-none"
    >
      {/* Header matching 4.png */}
      <header className="sticky top-0 z-20 flex items-center justify-between bg-white/95 backdrop-blur-md px-8 sm:px-10 pt-7 pb-4">
        <button
          type="button"
          onClick={onClose}
          aria-label="トップページに戻る"
          className="btn-circle-close flex h-[54px] w-[54px] items-center justify-center rounded-full shrink-0"
        >
          <MdiIcon path={mdiClose} size={26} />
        </button>

        <h1 className="text-[26px] font-bold tracking-[0.02em] text-black">
          設定
        </h1>

        <button
          type="button"
          onClick={() => {
            setOpenPopover(null);
            setShowSaveDialog(true);
          }}
          aria-label="設定を完了して読み上げを開始"
          className="btn-circle-blue flex h-[54px] w-[54px] items-center justify-center rounded-full shrink-0"
        >
          <MdiIcon path={mdiCheck} size={26} />
        </button>
      </header>

      {/* Main Content matching 4.png spacing & hierarchy */}
      <main className="mx-auto w-full max-w-[920px] flex-1 flex flex-col justify-center px-8 sm:px-10 pb-12 gap-12">
        {/* Speed Slider Section */}
        <section aria-labelledby="speed-label">
          <label
            id="speed-label"
            htmlFor="reading-speed-slider"
            className="block text-[17px] font-bold text-[#737373] mb-5"
          >
            速度調節 (0.1x - 4.0x)
          </label>

          <div className="flex items-center gap-6 sm:gap-8">
            <button
              type="button"
              onClick={() =>
                setDraft((s) => ({ ...s, speed: clampSpeed(s.speed - 0.1) }))
              }
              aria-label="速度を少し遅くする"
              className="text-black hover:opacity-70 active:scale-95 transition-opacity shrink-0 p-1"
            >
              <MdiIcon path={mdiTortoise} size={46} />
            </button>

            {/* Slider track + tick dots matching 4.png — dots at exact 1.0x, 2.0x, 3.0x, 4.0x beneath thumb */}
            <div className="relative flex-1 flex flex-col justify-center pt-1 pb-4 isolate">
              <div
                className="pointer-events-none absolute left-0 right-0 bottom-0 z-0 h-[8px]"
                aria-hidden="true"
              >
                {[1, 2, 3, 4].map((tick) => {
                  const frac = (tick - 0.1) / (4.0 - 0.1);
                  const thumbOffset = 29 - frac * 58;
                  return (
                    <span
                      key={tick}
                      style={{
                        left: `calc(${frac * 100}% + ${thumbOffset}px)`,
                      }}
                      className="absolute top-0 -translate-x-1/2 h-[8px] w-[8px] rounded-full bg-[#dcdcdc]"
                    />
                  );
                })}
              </div>
              <input
                id="reading-speed-slider"
                type="range"
                min={0.1}
                max={4.0}
                step={0.1}
                value={draft.speed}
                onChange={(e) =>
                  setDraft((s) => ({
                    ...s,
                    speed: clampSpeed(parseFloat(e.target.value)),
                  }))
                }
                style={{
                  background: `linear-gradient(to right, #0488fe 0%, #0488fe ${speedPercent}%, #dcdcdc ${speedPercent}%, #dcdcdc 100%)`,
                }}
                className="speed-slider w-full relative z-10"
              />
            </div>

            <button
              type="button"
              onClick={() =>
                setDraft((s) => ({ ...s, speed: clampSpeed(s.speed + 0.1) }))
              }
              aria-label="速度を少し速くする"
              className="text-black hover:opacity-70 active:scale-95 transition-opacity shrink-0 p-1"
            >
              <MdiIcon path={mdiRabbit} size={44} />
            </button>

            {/* Speed readout button — opens preset popover (5.png/6.png style) */}
            <div className="relative shrink-0">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setOpenPopover(openPopover === 'speed' ? null : 'speed');
                }}
                aria-label={`読み上げ速度 ${formatSpeed(draft.speed)} を選択`}
                aria-expanded={openPopover === 'speed'}
                className="font-montserrat min-w-[96px] rounded-2xl px-2 py-1.5 text-right text-[34px] font-bold tracking-[-0.02em] text-[#0877ee] tabular-nums transition-colors hover:bg-[#0877ee]/[0.06] active:scale-[0.98]"
              >
                {formatSpeed(draft.speed)}
              </button>

              {openPopover === 'speed' && (
                <div
                  role="listbox"
                  aria-label="読み上げ速度の選択肢"
                  className="popover-menu animate-modal-enter absolute right-0 top-full mt-2 z-30 w-[136px] p-1.5"
                >
                  {SPEED_PRESETS.map((preset) => {
                    const selected = Math.abs(draft.speed - preset) < 0.05;
                    return (
                      <button
                        key={preset}
                        type="button"
                        role="option"
                        aria-selected={selected}
                        onClick={() => {
                          setDraft((s) => ({ ...s, speed: preset }));
                          setOpenPopover(null);
                        }}
                        className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-[16px] font-montserrat font-semibold text-black hover:bg-black/[0.06] transition-colors tabular-nums"
                      >
                        <span className="w-5 flex items-center justify-center text-[#1f1f1f]">
                          {selected && <MdiIcon path={mdiCheck} size={18} />}
                        </span>
                        <span>{formatSpeed(preset)}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Random Order Toggle Row matching 4.png */}
        <section className="flex items-center justify-between gap-6">
          <span
            id="random-order-label"
            className="text-[19px] sm:text-[21px] font-bold tracking-[0.01em] text-black"
          >
            ランダムな読み上げ順番にする（標準は歌番号順）
          </span>

          <button
            type="button"
            role="switch"
            aria-checked={draft.random}
            aria-labelledby="random-order-label"
            onClick={() => setDraft((s) => ({ ...s, random: !s.random }))}
            className="relative flex h-[44px] w-[96px] shrink-0 items-center rounded-full p-1 transition-colors duration-200"
            style={{
              backgroundColor: draft.random ? '#36c75a' : '#dcdcdc',
            }}
          >
            <span
              className="h-[36px] w-[54px] rounded-full bg-white shadow-sm transition-transform duration-200"
              style={{
                transform: draft.random ? 'translateX(34px)' : 'translateX(0px)',
              }}
            />
          </button>
        </section>

        {/* Reading Mode Pills matching 4.png */}
        <section
          aria-label="読み上げ範囲"
          className="grid grid-cols-2 sm:grid-cols-4 gap-4"
        >
          {MODE_OPTIONS.map((opt) => {
            const active = draft.mode === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  setOpenPopover(null);
                  setDraft((s) => ({ ...s, mode: opt.id }));
                }}
                className={`h-[54px] rounded-full px-5 text-[16px] font-bold whitespace-nowrap ${
                  active ? 'btn-pill-blue' : 'btn-pill-gray'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </section>

        {/* Repeat Count Pickers matching 4.png & 6.png popover */}
        <section
          aria-label="読み上げ回数"
          className="flex flex-wrap items-center justify-between gap-x-6 gap-y-4 pt-1"
        >
          <RepeatPicker
            label="上の句読み上げ回数"
            value={draft.kamiRepeat}
            enabled={pickerStates.kamiEnabled}
            isOpen={openPopover === 'kami'}
            onToggle={() =>
              setOpenPopover(openPopover === 'kami' ? null : 'kami')
            }
            onSelect={(val) => {
              setDraft((s) => ({ ...s, kamiRepeat: val }));
              setOpenPopover(null);
            }}
          />

          <RepeatPicker
            label="下の句読み上げ回数"
            value={draft.shimoRepeat}
            enabled={pickerStates.shimoEnabled}
            isOpen={openPopover === 'shimo'}
            onToggle={() =>
              setOpenPopover(openPopover === 'shimo' ? null : 'shimo')
            }
            onSelect={(val) => {
              setDraft((s) => ({ ...s, shimoRepeat: val }));
              setOpenPopover(null);
            }}
          />

          <RepeatPicker
            label="決まり字読み上げ回数"
            value={draft.kimarijiRepeat}
            enabled={pickerStates.kimarijiEnabled}
            isOpen={openPopover === 'kimariji'}
            onToggle={() =>
              setOpenPopover(openPopover === 'kimariji' ? null : 'kimariji')
            }
            onSelect={(val) => {
              setDraft((s) => ({ ...s, kimarijiRepeat: val }));
              setOpenPopover(null);
            }}
          />
        </section>
      </main>

      {/* Save Confirmation Dialog matching 5.png */}
      <ConfirmDialog
        open={showSaveDialog}
        title="この設定を保存しますか？"
        description="この設定はトップページのボタンから変更できます。"
        leftLabel="保存しない"
        rightLabel="保存する"
        leftVariant="gray"
        rightVariant="blue"
        onLeftClick={() => {
          setShowSaveDialog(false);
          onConfirmAndStart(draft, false);
        }}
        onRightClick={() => {
          setShowSaveDialog(false);
          onConfirmAndStart(draft, true);
        }}
        onBackdropClick={() => setShowSaveDialog(false)}
      />
    </div>
  );
}

interface RepeatPickerProps {
  label: string;
  value: number;
  enabled: boolean;
  isOpen: boolean;
  onToggle: () => void;
  onSelect: (val: number) => void;
}

function RepeatPicker({
  label,
  value,
  enabled,
  isOpen,
  onToggle,
  onSelect,
}: RepeatPickerProps) {
  return (
    <div className="relative flex items-center gap-3">
      <span
        className={`text-[15.5px] font-bold whitespace-nowrap transition-colors ${
          enabled ? 'text-black' : 'text-[#c6c6c6]'
        }`}
      >
        {label}
      </span>

      <button
        type="button"
        disabled={!enabled}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-label={`${label}: ${value}回`}
        onClick={(e) => {
          e.stopPropagation();
          if (enabled) onToggle();
        }}
        className={`flex h-[40px] items-center gap-1 rounded-xl px-2.5 text-[15.5px] font-semibold tabular-nums transition-colors whitespace-nowrap ${
          enabled
            ? 'text-[#737373] hover:bg-black/[0.05] hover:text-black'
            : 'text-[#d4d4d4] cursor-not-allowed'
        }`}
      >
        <span>{value}回</span>
        <MdiIcon path={mdiUnfoldMoreHorizontal} size={18} />
      </button>

      {/* Popover menu matching 6.png */}
      {isOpen && enabled && (
        <div
          role="listbox"
          aria-label={`${label}の選択`}
          className="popover-menu animate-modal-enter absolute right-0 bottom-0 z-30 w-[112px] p-1.5"
        >
          {REPEAT_OPTIONS.map((opt) => {
            const selected = opt === value;
            return (
              <button
                key={opt}
                type="button"
                role="option"
                aria-selected={selected}
                onClick={() => onSelect(opt)}
                className="flex w-full items-center gap-2 rounded-xl px-2.5 py-2 text-[15.5px] font-semibold text-black hover:bg-black/[0.06] transition-colors tabular-nums"
              >
                <span className="w-4 flex items-center justify-center text-[#1f1f1f]">
                  {selected && <MdiIcon path={mdiCheck} size={17} />}
                </span>
                <span>{opt}回</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
