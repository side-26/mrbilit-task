import styles from './styles.module.css';
import { cn } from '@/lib/utils';
export function Empty({ className, ...props }: React.ComponentProps<'div'>) {
  return <div className={cn(styles.Empty, className)} {...props} />;
}
export function EmptyHeader({ className, ...props }: React.ComponentProps<'div'>) {
  return <div className={cn(styles.EmptyHeader, className)} {...props} />;
}
export function EmptyTitle({ className, ...props }: React.ComponentProps<'h3'>) {
  return (
    <h3 className={cn(styles.EmptyTitle, className)} {...props}>
      {props.children}
    </h3>
  );
}
export function EmptyDescription({ className, ...props }: React.ComponentProps<'div'>) {
  return <div className={cn(styles.EmptyDescription, className)} {...props} />;
}
export function EmptyContent({ className, ...props }: React.ComponentProps<'div'>) {
  return <div className={cn(styles.EmptyContent, className)} {...props} />;
}
