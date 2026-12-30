import styles from './styles.module.css';
import { TrainFront } from 'lucide-react';
import { Card } from '@/components/ui/card';
import type { TrainOption } from '@/features/trains/trains.types';
const priceFormatter = new Intl.NumberFormat('fa-IR', { maximumSignificantDigits: 21 });
export function TrainOptionCard({ option }: { option: TrainOption }) {
  return (
    <Card className={styles.ticket}>
      <div className={styles.name}>
        <TrainFront aria-hidden />
        <strong>{option.trainName}</strong>
      </div>
      <div className={styles.cell}>
        <span>ساعت حرکت</span>
        <time dir="ltr" dateTime={option.departureTime}>
          {option.departureTime}
        </time>
      </div>
      <div className={styles.cell}>
        <span>کلاس واگن</span>
        <strong>{option.className}</strong>
      </div>
      <div className={styles.price}>
        <span>قیمت</span>
        <bdi>{priceFormatter.format(option.price)}</bdi>
      </div>
    </Card>
  );
}
