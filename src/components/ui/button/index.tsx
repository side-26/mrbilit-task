import styles from './styles.module.css';
import { cn } from '@/lib/utils';
import type { ComponentProps } from 'react';
export type ButtonProps = Omit<ComponentProps<'button'>, 'color'> & {
  variant?: 'fill' | 'outlined';
  color?: 'primary' | 'gray';
};
export function Button({
  type = 'button',
  variant = 'fill',
  color = 'primary',
  className,
  ...props
}: ButtonProps) {
  return (
    <button
      {...props}
      type={type}
      data-variant={variant}
      data-color={color}
      className={cn(styles.root, className)}
    />
  );
}
