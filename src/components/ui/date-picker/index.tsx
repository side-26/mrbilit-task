import styles from './styles.module.css';
import { cn } from '@/lib/utils';
import { useState } from 'react';
import { CalendarDays } from 'lucide-react';
import { parseDate, serializeDate, jalali } from '@/lib/date';
import { Popover, PopoverTrigger, PopoverContent } from '../popover';
import { Calendar } from '../calendar';
import { Button, type ButtonProps } from '../button';
export function DatePicker({
  value,
  onChange,
  allowedDates,
  className,
  ...props
}: Omit<ButtonProps, 'value' | 'onChange' | 'children'> & {
  value?: string;
  onChange: (next: string | undefined) => void;
  allowedDates?: readonly string[];
}) {
  const [open, setOpen] = useState(false);
  const focusOnOpen = { autoFocus: true };
  const selected = parseDate(value);
  const allowed = allowedDates && new Set(allowedDates);
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={<Button variant="outlined" {...props} className={cn(styles.root, className)} />}
      >
        <CalendarDays />
        {selected ? jalali(selected) : 'انتخاب تاریخ'}
      </PopoverTrigger>
      <PopoverContent aria-label="تقویم">
        <Calendar
          {...focusOnOpen}
          mode="single"
          selected={selected}
          defaultMonth={selected ?? allowedDates?.map(parseDate).find(Boolean)}
          disabled={(d) => !!allowed && !allowed.has(serializeDate(d))}
          onSelect={(day) => {
            onChange(day && serializeDate(day));
            setOpen(false);
          }}
        />
      </PopoverContent>
    </Popover>
  );
}
