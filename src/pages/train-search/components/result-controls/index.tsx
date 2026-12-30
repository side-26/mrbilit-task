import styles from './styles.module.css';
import { ArrowDownWideNarrow, Sun } from 'lucide-react';
import type { TrainResultControls } from '@/features/trains/trains.types';
export function ResultControls({
  controls,
  onChange,
}: {
  controls: TrainResultControls;
  onChange: (value: TrainResultControls) => void;
}) {
  return (
    <div className={styles.root}>
      <label>
        <input
          type="checkbox"
          checked={controls.sortByPrice}
          onChange={(event) => onChange({ ...controls, sortByPrice: event.target.checked })}
        />
        <ArrowDownWideNarrow size={18} aria-hidden />
        ارزان‌ترین ابتدا
      </label>
      <label>
        <input
          type="checkbox"
          checked={controls.afterNoonOnly}
          onChange={(event) => onChange({ ...controls, afterNoonOnly: event.target.checked })}
        />
        <Sun size={18} aria-hidden />
        حرکت از ساعت ۱۲ به بعد
      </label>
    </div>
  );
}
