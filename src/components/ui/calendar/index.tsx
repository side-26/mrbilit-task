import styles from './styles.module.css';
import { cn } from '@/lib/utils';
import { DayPicker } from '@daypicker/persian';
export function Calendar({ className, ...props }: React.ComponentProps<typeof DayPicker>) {
  return <DayPicker dir="rtl" className={cn(styles.root, className)} {...props} />;
}
