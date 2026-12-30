import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils';
import styles from './styles.module.css';

export const currencies = ['ریال', 'تومان'] as const;
export type PriceProps = Omit<ComponentProps<'div'>, 'children'> & {
  price: number;
  currency?: (typeof currencies)[number];
};

const formatter = new Intl.NumberFormat('fa-IR', { maximumSignificantDigits: 21 });

export function Price({ price, currency = 'تومان', className, ...props }: PriceProps) {
  return (
    <div {...props} className={cn(styles.root, className)}>
      <bdi>{formatter.format(price)}</bdi> {currency}
    </div>
  );
}
