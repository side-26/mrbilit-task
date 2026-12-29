import styles from './styles.module.css';
import { cn } from '@/lib/utils';
export function Separator({ className, ...props }: React.ComponentProps<'hr'>) {
  return <hr className={cn(styles.Separator, className)} {...props} />;
}
