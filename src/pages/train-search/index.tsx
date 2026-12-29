import styles from './styles.module.css';
import { TrainFront, Menu, Ticket } from 'lucide-react';
import { NavigationDrawer } from '@/components/ui/navigation-drawer';
import { Button } from '@/components/ui/button';
import { JalaliDate } from '@/components/ui/jalali-date';
import { useState } from 'react';
export function TrainSearch() {
  const [today] = useState(() => new Date());
  return (
    <>
      <header className={styles.bar}>
        <div className={styles.row}>
          <NavigationDrawer
            title="فهرست"
            trigger={
              <Button aria-label="فهرست" variant="outlined">
                <Menu />
              </Button>
            }
          >
            <a href="#train">بلیط قطار</a>
          </NavigationDrawer>
          <strong>مستربلیط</strong>
          <JalaliDate date={today} as="time" />
        </div>
      </header>
      <main id="train" className={styles.main}>
        <div className={styles.hero}>
          <div>
            <span className={styles.label}>
              <Ticket /> سفر با قطار
            </span>
            <h1>خرید بلیط قطار</h1>
            <p>جستجوی بلیط قطار به‌زودی در دسترس خواهد بود.</p>
          </div>
          <TrainFront className={styles.train} strokeWidth={1.2} aria-hidden />
        </div>
      </main>
    </>
  );
}
