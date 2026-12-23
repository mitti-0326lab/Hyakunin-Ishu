import { mdiHistory } from '@mdi/js';
import { MdiIcon } from './MdiIcon';

interface HomeViewProps {
  onStart: () => void;
  onOpenSettings: () => void;
  onOpenHistory: () => void;
}

export function HomeView({
  onStart,
  onOpenSettings,
  onOpenHistory,
}: HomeViewProps) {
  return (
    <main className="relative flex min-h-screen w-full flex-col items-center justify-center bg-white px-8 select-none">
      {/* Centered Hero Brand Block matching 1.png */}
      <div className="flex flex-col items-center justify-center -mt-6">
        <h1 className="calligraphy-bold text-[clamp(2.4rem,5.2vw,4.3rem)] leading-tight tracking-[0.06em] text-black text-center whitespace-nowrap">
          百人一首読み上げくん
        </h1>
        <p className="font-montserrat mt-2.5 text-[clamp(1rem,1.9vw,1.65rem)] font-semibold tracking-[0.015em] text-black text-center whitespace-nowrap">
          Hyakunin Isshu YOMIAGEKUN
        </p>

        {/* Action Row matching 1.png */}
        <div className="mt-10 flex items-center justify-center gap-4 sm:gap-5">
          <button
            type="button"
            onClick={onStart}
            className="btn-pill-blue font-montserrat flex h-[60px] min-w-[172px] items-center justify-center rounded-full px-10 text-[22px] font-bold tracking-[0.01em] whitespace-nowrap shrink-0"
          >
            Start
          </button>

          <button
            type="button"
            onClick={onOpenSettings}
            className="btn-pill-gray flex h-[60px] min-w-[172px] items-center justify-center rounded-full px-10 text-[21px] font-bold tracking-[0.04em] text-black whitespace-nowrap shrink-0"
          >
            設定
          </button>

          <button
            type="button"
            onClick={onOpenHistory}
            className="ml-2 flex h-[60px] items-center justify-center gap-2 rounded-full px-4 text-[18px] font-bold text-black transition-opacity hover:opacity-70 active:scale-[0.97] whitespace-nowrap shrink-0"
          >
            <MdiIcon path={mdiHistory} size={30} className="text-[#ea3323]" />
            <span>対戦記録</span>
          </button>
        </div>
      </div>

      {/* Quiet bottom-left footer matching 1.png verbatim */}
      <footer className="absolute bottom-6 left-8 right-8 text-left pointer-events-none">
        <p className="font-montserrat text-[16px] font-bold tracking-[0.01em] text-[#b4b4b4]">
          Ver.1.0 2026/12/13 ©mitti-0326lab
        </p>
        <p className="mt-1 text-[10.5px] leading-[1.45] text-[#b4b4b4]">
          読み上げ音声: https://www.tokyo-shoseki.co.jp/product/books/downloadpage/hyakunin/
          <br />
          警告: 本アプリの音声データは、私的使用（著作権法第30条）および学校教育機関における学習利用（同
          <br />
          法第35条）の範囲内で限定公開しています。外部への再配布・転載は禁止です。
          <br />
          当アプリ及びそれに準ずるものにより生じた損害につきましては、mitti-0326labは責任を一切負いかねます。
        </p>
      </footer>
    </main>
  );
}
