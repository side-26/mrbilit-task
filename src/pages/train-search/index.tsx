import styles from './styles.module.css';
import { CalendarDays } from 'lucide-react';
import { useState } from 'react';
import { JalaliDate } from '@/components/ui/jalali-date';
import { useTrainSearch } from '@/features/trains/trains.hooks';
import { SearchForm } from './components/search-form';
import { TrainResults } from './components/train-results';
export function TrainSearch() {
  const state = useTrainSearch();
  const [today] = useState(() => new Date());
  return (
    <>
      <header className={styles.bar}>
        <div className={styles.row}>
          <strong>
            <img src="/favicon/favicon.svg" alt="" width="36" height="36" />
            مستربلیط
          </strong>
          <span>
            <CalendarDays aria-hidden size={18} /> امروز، <JalaliDate as="time" date={today} />
          </span>
        </div>
      </header>
      <main>
        <div className={styles.hero}>
          <img alt="" src="/imgs/rail.webp" fetchPriority="high" />
          <div className={styles.copy}>
            <h1>جستجوی بلیط قطار</h1>
            <p>مسیر و تاریخ سفرتان را انتخاب کنید.</p>
          </div>
        </div>
        <div className={styles.body}>
          <SearchForm route={state.formRoute} submit={state.submit} />
          <TrainResults state={state} />
        </div>
      </main>
    </>
  );
}
