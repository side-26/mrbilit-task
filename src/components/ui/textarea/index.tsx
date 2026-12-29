import styles from './styles.module.css';
import { cn } from '@/lib/utils';
export function Textarea({ className, ...props }: React.ComponentProps<'textarea'>) {
  return <textarea className={cn(styles.Textarea, className)} {...props} />;
}
