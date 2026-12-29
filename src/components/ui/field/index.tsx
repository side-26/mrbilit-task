import styles from './styles.module.css';
import { cn } from '@/lib/utils';
export function Field({ className, ...props }: React.ComponentProps<'div'>) {
  return <div className={cn(styles.Field, className)} {...props} />;
}
export function FieldDescription({ className, ...props }: React.ComponentProps<'div'>) {
  return <div className={cn(styles.FieldDescription, className)} {...props} />;
}
export function FieldError({ className, ...props }: React.ComponentProps<'div'>) {
  return <div className={cn(styles.FieldError, className)} {...props} />;
}
export function FieldGroup({ className, ...props }: React.ComponentProps<'div'>) {
  return <div className={cn(styles.FieldGroup, className)} {...props} />;
}
export function FieldSet({ className, ...props }: React.ComponentProps<'fieldset'>) {
  return <fieldset className={cn(styles.FieldSet, className)} {...props} />;
}
export function FieldLegend({ className, ...props }: React.ComponentProps<'legend'>) {
  return <legend className={cn(styles.FieldLegend, className)} {...props} />;
}
export { Label as FieldLabel } from '../label';
import { useId } from 'react';
import { Label } from '../label';
export function FormField({
  label,
  description,
  error,
  children,
}: {
  label: string;
  description?: string;
  error?: string;
  children: (props: {
    id: string;
    'aria-invalid': boolean;
    'aria-describedby'?: string;
  }) => React.ReactNode;
}) {
  const id = useId();
  return (
    <Field>
      <Label htmlFor={id}>{label}</Label>
      {children({
        id,
        'aria-invalid': !!error,
        'aria-describedby':
          [description && id + '-help', error && id + '-error'].filter(Boolean).join(' ') ||
          undefined,
      })}
      {description && <FieldDescription id={id + '-help'}>{description}</FieldDescription>}
      {error && (
        <FieldError role="alert" id={id + '-error'}>
          {error}
        </FieldError>
      )}
    </Field>
  );
}
