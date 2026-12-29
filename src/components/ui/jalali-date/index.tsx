import styles from './styles.module.css';
import { cn } from '@/lib/utils';
import { jalali } from '@/lib/date';
import { createElement, type ComponentPropsWithRef } from 'react';
export function JalaliDate<T extends keyof React.JSX.IntrinsicElements = 'div'>({
  as,
  date,
  className,
  ...props
}: { as?: T; date: Date | string; children?: never } & Omit<
  ComponentPropsWithRef<NoInfer<T>>,
  'children' | 'date' | 'as'
>) {
  return createElement(
    as ?? 'div',
    { ...props, className: cn(styles.root, className) },
    jalali(date),
  );
}
