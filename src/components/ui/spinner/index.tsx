import styles from './styles.module.css';
import { cn } from '@/lib/utils';
import { LoaderCircle } from 'lucide-react';
export function Spinner({
  className,
  'aria-label': label = 'در حال بارگذاری',
  ...props
}: React.ComponentProps<typeof LoaderCircle>) {
  return (
    <LoaderCircle
      role={props['aria-hidden'] ? undefined : 'status'}
      aria-label={props['aria-hidden'] ? undefined : label}
      className={cn(styles.root, className)}
      {...props}
    />
  );
}
