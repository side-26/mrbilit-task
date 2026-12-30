import styles from './styles.module.css';
import { ArrowLeft, Ticket, TrainFront, TriangleAlert, Sun } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Empty, EmptyTitle, EmptyDescription } from '@/components/ui/empty';
import { JalaliDate } from '@/components/ui/jalali-date';
import { Spinner } from '@/components/ui/spinner';
import { cityName } from '@/features/trains/trains.constants';
import type { TrainSearchState } from '@/features/trains/trains.hooks';
import { ResultControls } from '../result-controls';
import { TrainOptionCard } from '../train-option-card';
const count = new Intl.NumberFormat('fa-IR');
export function TrainResults({ state }: { state: TrainSearchState }) {
  if (state.phase === 'idle')
    return (
      <Empty className={styles.prompt}>
        <div className={styles.line}>
          <Ticket aria-hidden size={40} />
        </div>
        <EmptyTitle>هنوز جست‌وجویی انجام نداده‌اید</EmptyTitle>
        <EmptyDescription>برای دیدن قطارهای موجود، دکمهٔ جست‌وجو را بزنید.</EmptyDescription>
      </Empty>
    );
  const { submitted, phase } = state;
  return (
    <section className={styles.results} aria-labelledby="route" aria-busy={phase === 'loading'}>
      <div className={styles.summary}>
        <h2 id="route" aria-label={cityName(submitted.from) + ' به ' + cityName(submitted.to)}>
          {cityName(submitted.from)} <ArrowLeft size={20} aria-hidden />
          {cityName(submitted.to)}
        </h2>
        <JalaliDate as="time" dateTime={submitted.date} date={submitted.date} />
        <output aria-live="polite">
          {phase === 'success'
            ? count.format(state.options.length) + ' نتیجه'
            : phase === 'loading'
              ? 'در حال جست‌وجوی قطارها…'
              : ''}
        </output>
      </div>
      {phase === 'loading' && (
        <Empty>
          <Spinner aria-hidden />
        </Empty>
      )}
      {phase === 'error' && (
        <Empty role="alert">
          <TriangleAlert aria-hidden />
          <EmptyTitle>دریافت اطلاعات قطارها ممکن نشد</EmptyTitle>
          <Button onClick={state.retry}>تلاش دوباره</Button>
        </Empty>
      )}
      {phase === 'success' &&
        (state.prepared.all.length === 0 ? (
          <Empty>
            <TrainFront aria-hidden />
            <EmptyTitle>
              <output>برای این مسیر و تاریخ قطاری با ظرفیت خالی پیدا نشد.</output>
            </EmptyTitle>
          </Empty>
        ) : (
          <>
            <ResultControls controls={state.controls} onChange={state.setControls} />
            {state.options.length === 0 ? (
              <Empty>
                <Sun aria-hidden />
                <EmptyTitle>
                  <output>از ساعت ۱۲ به بعد قطاری پیدا نشد.</output>
                </EmptyTitle>
                <Button
                  variant="outlined"
                  onClick={() => state.setControls({ ...state.controls, afterNoonOnly: false })}
                >
                  حذف فیلتر ساعت
                </Button>
              </Empty>
            ) : (
              <ul className={styles.list}>
                {state.options.map((option) => (
                  <li key={option.key}>
                    <TrainOptionCard option={option} />
                  </li>
                ))}
              </ul>
            )}
          </>
        ))}
    </section>
  );
}
