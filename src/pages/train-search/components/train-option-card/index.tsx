import styles from './styles.module.css';
import { TrainFront } from 'lucide-react';
import { Card } from '@/components/ui/card';
import type { TrainOption } from '@/features/trains/trains.types';
import { Price } from '@/components/ui/price';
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
        <Price price={option.price} className={styles.amount} />
      </div>
    </Card>
  );
}
