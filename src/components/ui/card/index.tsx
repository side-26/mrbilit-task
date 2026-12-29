import styles from './styles.module.css';
import { cn } from '@/lib/utils';
export function Card({ className, ...props }: React.ComponentProps<'div'>) {
  return <div className={cn(styles.Card, className)} {...props} />;
}
export function CardHeader({ className, ...props }: React.ComponentProps<'div'>) {
  return <div className={cn(styles.CardHeader, className)} {...props} />;
}
export function CardTitle({ className, ...props }: React.ComponentProps<'h2'>) {
  return (
    <h2 className={cn(styles.CardTitle, className)} {...props}>
      {props.children}
    </h2>
  );
}
export function CardDescription({ className, ...props }: React.ComponentProps<'div'>) {
  return <div className={cn(styles.CardDescription, className)} {...props} />;
}
export function CardContent({ className, ...props }: React.ComponentProps<'div'>) {
  return <div className={cn(styles.CardContent, className)} {...props} />;
}
export function CardFooter({ className, ...props }: React.ComponentProps<'div'>) {
  return <div className={cn(styles.CardFooter, className)} {...props} />;
}
