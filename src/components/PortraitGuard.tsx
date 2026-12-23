import { mdiPhoneRotateLandscape } from '@mdi/js';
import { MdiIcon } from './MdiIcon';

interface PortraitGuardProps {
  visible: boolean;
}

export function PortraitGuard({ visible }: PortraitGuardProps) {
  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="rotate-prompt-title"
      data-testid="portrait-guard"
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-white px-8 text-center"
    >
      <div className="animate-rotate-hint flex h-24 w-24 items-center justify-center rounded-3xl bg-[#f4f4f4] border border-[#dcdcdc] text-[#0877ee]">
        <MdiIcon path={mdiPhoneRotateLandscape} size={52} />
      </div>
      <h2
        id="rotate-prompt-title"
        className="mt-7 font-calligraphy text-[26px] font-normal text-black tracking-wide"
      >
        横画面にしてください
      </h2>
      <p className="mt-2 font-montserrat text-[13px] font-semibold tracking-wide text-[#737373]">
        Please rotate your device to landscape
      </p>
      <p className="mt-4 max-w-[330px] text-[14px] text-[#737373] leading-relaxed">
        百人一首読み上げくんは横画面専用です。
        <br />
        端末を横向きにしてご利用ください。
      </p>
    </div>
  );
}
