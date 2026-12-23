import { useEffect } from 'react';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description: string;
  leftLabel: string;
  rightLabel: string;
  leftVariant: 'blue' | 'gray';
  rightVariant: 'blue' | 'danger-gray';
  onLeftClick: () => void;
  onRightClick: () => void;
  onBackdropClick?: () => void;
}

export function ConfirmDialog({
  open,
  title,
  description,
  leftLabel,
  rightLabel,
  leftVariant,
  rightVariant,
  onLeftClick,
  onRightClick,
  onBackdropClick,
}: ConfirmDialogProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && onBackdropClick) {
        onBackdropClick();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onBackdropClick]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-6"
      style={{
        backgroundColor: 'rgba(200, 200, 200, 0.56)',
        backdropFilter: 'blur(3.5px)',
        WebkitBackdropFilter: 'blur(3.5px)',
      }}
      onClick={onBackdropClick}
    >
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-dialog-title"
        aria-describedby="confirm-dialog-desc"
        className="dialog-card animate-modal-enter w-full max-w-[332px] px-7 pt-7 pb-6"
        onClick={(e) => e.stopPropagation()}
      >
        <h2
          id="confirm-dialog-title"
          className="text-[20px] font-bold tracking-[-0.015em] text-black leading-[1.35]"
        >
          {title}
        </h2>
        <p
          id="confirm-dialog-desc"
          className="mt-2.5 text-[14.5px] font-normal text-[#1f1f1f] leading-[1.52]"
        >
          {description}
        </p>

        <div className="mt-6 grid grid-cols-2 gap-3.5">
          <button
            type="button"
            onClick={onLeftClick}
            className={`h-[52px] rounded-full text-[17.5px] font-bold tracking-[-0.01em] whitespace-nowrap ${
              leftVariant === 'blue' ? 'btn-dialog-blue' : 'btn-dialog-gray'
            }`}
          >
            {leftLabel}
          </button>
          <button
            type="button"
            onClick={onRightClick}
            className={`h-[52px] rounded-full text-[17.5px] font-bold tracking-[-0.01em] whitespace-nowrap ${
              rightVariant === 'blue'
                ? 'btn-dialog-blue'
                : 'btn-dialog-gray !text-[#ea3323]'
            }`}
          >
            {rightLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
