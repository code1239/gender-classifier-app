import { useState, type DragEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';

type Props = {
  disabled?: boolean;
  onFile: (file: File) => void;
};

export function UploadDropzone({ disabled, onFile }: Props) {
  const { t } = useTranslation();
  const [dragging, setDragging] = useState(false);

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(false);
    if (disabled) return;
    const file = e.dataTransfer.files?.[0];
    if (file) onFile(file);
  };

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        if (!disabled) setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={handleDrop}
      className={cn(
        'flex flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed p-10 text-center transition-colors',
        dragging ? 'border-primary bg-primary/5' : 'border-muted-foreground/30',
        disabled && 'opacity-60',
      )}
    >
      <p className="font-medium">{t('analyze.dropzone')}</p>
      <p className="text-xs text-muted-foreground">{t('analyze.dropzoneHint')}</p>
      <label
        className={cn(
          buttonVariants({ variant: 'outline', size: 'sm' }),
          disabled ? 'pointer-events-none cursor-not-allowed' : 'cursor-pointer',
        )}
      >
        {t('analyze.browse')}
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="sr-only"
          disabled={disabled}
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) onFile(file);
            e.target.value = '';
          }}
        />
      </label>
    </div>
  );
}
