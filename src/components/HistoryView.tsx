import { useState } from 'react';
import { mdiCheck, mdiChevronDown, mdiChevronUp, mdiClose, mdiHistory, mdiTrashCanOutline } from '@mdi/js';
import { POEMS } from '../data/poems';
import {
  formatHistoryDate,
  formatLastPoemPreview,
  HistoryRecord,
} from '../utils/readingLogic';
import { MdiIcon } from './MdiIcon';
import { ConfirmDialog } from './ConfirmDialog';

interface HistoryViewProps {
  records: HistoryRecord[];
  onClose: () => void;
  onResume: (record: HistoryRecord) => void;
  onDelete: (id: string) => void;
}

const poemById = new Map(POEMS.map((p) => [p.id, p]));

export function HistoryView({
  records,
  onClose,
  onResume,
  onDelete,
}: HistoryViewProps) {
  const [deleteTarget, setDeleteTarget] = useState<HistoryRecord | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  return (
    <div className="min-h-screen w-full bg-white flex flex-col">
      {/* Header matching 2.png */}
      <header className="sticky top-0 z-20 flex items-center justify-between bg-white/95 backdrop-blur-md px-8 sm:px-10 pt-7 pb-5">
        <button
          type="button"
          onClick={onClose}
          aria-label="トップページに戻る"
          className="btn-circle-close flex h-[54px] w-[54px] items-center justify-center rounded-full shrink-0"
        >
          <MdiIcon path={mdiClose} size={26} />
        </button>

        <h1 className="text-[26px] font-bold tracking-[0.02em] text-black">
          履歴
        </h1>

        <button
          type="button"
          onClick={onClose}
          aria-label="履歴画面を閉じる"
          className="btn-circle-blue flex h-[54px] w-[54px] items-center justify-center rounded-full shrink-0"
        >
          <MdiIcon path={mdiCheck} size={26} />
        </button>
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-[920px] flex-1 px-8 sm:px-10 pt-4 pb-14">
        {records.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#f4f4f4] text-[#b4b4b4]">
              <MdiIcon path={mdiHistory} size={32} />
            </div>
            <p className="mt-5 text-[18px] font-bold text-[#373737]">
              履歴はまだありません
            </p>
            <p className="mt-1.5 text-[14px] text-[#737373]">
              読み上げを開始して終了すると、ここに記録が保存されます。
            </p>
            <button
              type="button"
              onClick={onClose}
              className="btn-pill-blue mt-7 h-[48px] rounded-full px-8 text-[15px] font-bold"
            >
              トップへ戻る
            </button>
          </div>
        ) : (
          <ul className="divide-y divide-black/[0.04]">
            {records.map((rec) => {
              const lastPoem = poemById.get(rec.lastPoemId);
              const isExpanded = expandedId === rec.id;
              const readPoems = rec.readPoemIds
                .map((id) => poemById.get(id))
                .filter((p): p is NonNullable<typeof p> => Boolean(p));

              return (
                <li key={rec.id} className="py-3.5">
                  <div className="flex items-center justify-between gap-4 sm:gap-6">
                    {/* Left title & preview (clickable to expand read poems list) */}
                    <button
                      type="button"
                      onClick={() => setExpandedId(isExpanded ? null : rec.id)}
                      aria-expanded={isExpanded}
                      className="group flex flex-1 min-w-0 items-center gap-4 sm:gap-7 text-left rounded-2xl py-2 px-2 -ml-2 transition-colors hover:bg-[#f9f9f9]"
                    >
                      <span className="text-[22px] sm:text-[24px] font-bold tracking-[0.01em] text-black whitespace-nowrap shrink-0">
                        {rec.title}
                      </span>

                      <div className="flex flex-col min-w-0 flex-1">
                        <span className="text-[16px] sm:text-[18px] font-medium text-[#737373] truncate">
                          {formatLastPoemPreview(lastPoem)}
                        </span>
                        <span className="mt-0.5 text-[12px] font-montserrat font-medium text-[#b4b4b4] tabular-nums whitespace-nowrap">
                          {formatHistoryDate(rec.createdAt)} · {rec.readPoemIds.length}/100首
                        </span>
                      </div>

                      <MdiIcon
                        path={isExpanded ? mdiChevronUp : mdiChevronDown}
                        size={20}
                        className="text-[#b4b4b4] group-hover:text-[#737373] transition-colors hidden sm:block"
                      />
                    </button>

                    {/* Right actions matching 2.png */}
                    <div className="flex items-center gap-4 sm:gap-6 shrink-0">
                      <button
                        type="button"
                        onClick={() => onResume(rec)}
                        aria-label={`${rec.title}を再開する`}
                        className="btn-pill-gray flex h-[50px] items-center justify-center gap-2 rounded-full px-6 sm:px-7 text-[16px] font-bold text-black whitespace-nowrap"
                      >
                        <MdiIcon path={mdiHistory} size={23} className="text-[#ea3323]" />
                        <span>再開する</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setDeleteTarget(rec)}
                        aria-label={`${rec.title}を削除`}
                        className="flex h-[44px] w-[44px] items-center justify-center rounded-full text-[#ea3323] transition-colors hover:bg-[#ea3323]/10 active:scale-95"
                      >
                        <MdiIcon path={mdiTrashCanOutline} size={28} />
                      </button>
                    </div>
                  </div>

                  {/* Expandable list of read poems */}
                  {isExpanded && (
                    <div className="mt-2 mb-2 ml-1 rounded-2xl bg-[#f7f7f7] px-5 py-4">
                      <p className="text-[12.5px] font-bold text-[#737373] mb-2.5">
                        これまでに詠まれた歌（{readPoems.length}首）
                      </p>
                      <div className="max-h-48 overflow-y-auto pr-2 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2">
                        {readPoems.slice().reverse().map((poem, idx) => (
                          <div
                            key={`${rec.id}-${poem.id}-${idx}`}
                            className="flex items-baseline gap-2.5 text-[13.5px] text-[#373737] py-1 border-b border-black/[0.05] last:border-b-0"
                          >
                            <span className="font-montserrat text-[11.5px] font-semibold text-[#737373] tabular-nums shrink-0 w-7">
                              #{poem.id}
                            </span>
                            <span className="truncate">{poem.kami}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </main>

      {/* Delete confirmation alert matching 3.png */}
      <ConfirmDialog
        open={deleteTarget !== null}
        title="この履歴を削除しますか"
        description="この操作は取り消せません。"
        leftLabel="キャンセル"
        rightLabel="削除"
        leftVariant="blue"
        rightVariant="danger-gray"
        onLeftClick={() => setDeleteTarget(null)}
        onRightClick={() => {
          if (deleteTarget) {
            onDelete(deleteTarget.id);
          }
          setDeleteTarget(null);
        }}
        onBackdropClick={() => setDeleteTarget(null)}
      />
    </div>
  );
}
