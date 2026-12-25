import React from 'react';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  cancelLabel?: string;
  destructive?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  open,
  title,
  description,
  confirmLabel,
  cancelLabel = 'Annuler',
  destructive = false,
  onConfirm,
  onCancel,
}) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#101D2C]/60 backdrop-blur-sm p-4 animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
    >
      <div className="bg-white dark:bg-[#132234] border border-[#101D2C]/10 dark:border-white/10 rounded-3xl max-w-md w-full p-6 shadow-xl">
        <h2 id="confirm-dialog-title" className="font-display text-xl font-semibold text-[#101D2C] dark:text-[#F4F2EC]">
          {title}
        </h2>
        <p className="mt-2.5 text-sm text-[#5F6873] dark:text-[#B4BAC3] leading-relaxed">{description}</p>
        <div className="mt-6 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2.5 rounded-xl text-sm font-medium text-[#101D2C] dark:text-[#F4F2EC] bg-[#EFECE4] dark:bg-white/10 hover:opacity-90 transition-opacity min-h-[42px]"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`px-4 py-2.5 rounded-xl text-sm font-medium transition-opacity hover:opacity-90 min-h-[42px] ${
              destructive
                ? 'bg-[#A63D40] text-white'
                : 'bg-[#101D2C] dark:bg-[#D8B66C] text-[#F8F7F3] dark:text-[#101D2C]'
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};
