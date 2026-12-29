import styles from './styles.module.css';
import { cn } from '@/lib/utils';
export function Label({ className, ...props }: React.ComponentProps<'label'>) {
  return <label htmlFor={props.htmlFor} className={cn(styles.Label, className)} {...props} />;
}
