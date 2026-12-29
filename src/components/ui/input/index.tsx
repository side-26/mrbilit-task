import styles from './styles.module.css';
import { cn } from '@/lib/utils';
export function Input({ className, ...props }: React.ComponentProps<'input'>) {
  return <input className={cn(styles.Input, className)} {...props} />;
}
