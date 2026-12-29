import styles from './styles.module.css';
import { cn } from '@/lib/utils';
export function InputGroup({ className, ...props }: React.ComponentProps<'div'>) {
  return <div className={cn(styles.InputGroup, className)} {...props} />;
}
export function InputGroupAddon({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      onPointerDown={(e) => {
        if (e.target instanceof Element && e.target.closest('button,a')) return;
        e.preventDefault();
        e.currentTarget.parentElement?.querySelector<HTMLElement>('input,textarea')?.focus();
      }}
      className={cn(styles.InputGroupAddon, className)}
      {...props}
    />
  );
}
export function InputGroupText({ className, ...props }: React.ComponentProps<'div'>) {
  return <div className={cn(styles.InputGroupText, className)} {...props} />;
}
export function InputGroupInput({ className, ...props }: React.ComponentProps<'input'>) {
  return <input className={cn(styles.InputGroupInput, className)} {...props} />;
}
export function InputGroupTextarea({ className, ...props }: React.ComponentProps<'textarea'>) {
  return <textarea className={cn(styles.InputGroupTextarea, className)} {...props} />;
}
export { Button as InputGroupButton } from '../button';
