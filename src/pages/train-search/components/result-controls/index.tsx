import { Button } from '@/components/ui/button';
import styles from './styles.module.css';
import { ArrowDownWideNarrow, Sun } from 'lucide-react';
import type { TrainResultControls } from '@/features/trains/trains.types';
export function ResultControls({
  controls,
  onChange,
  onReset,
}: {
  controls: TrainResultControls;
  onReset: () => void;
  onChange: (key: keyof TrainResultControls, value: boolean) => void;
}) {
  return (
    <div className={styles.root}>
      <label>
        <input
          type="checkbox"
          checked={controls.sortByPrice}
          onChange={(event) => onChange('sortByPrice', event.target.checked)}
        />
        <ArrowDownWideNarrow size={18} aria-hidden />
        ارزان‌ترین ابتدا
      </label>
      <label>
        <input
          type="checkbox"
          checked={controls.afterNoonOnly}
          onChange={(event) => onChange('afterNoonOnly', event.target.checked)}
        />
        <Sun size={18} aria-hidden />
        حرکت از ساعت ۱۲ به بعد
      </label>
      {(controls.sortByPrice || controls.afterNoonOnly) && (
        <Button variant="outlined" onClick={onReset}>
          حذف همه فیلترها
        </Button>
      )}
    </div>
  );
}
