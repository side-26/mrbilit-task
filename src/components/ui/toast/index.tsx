import styles from './styles.module.css';

import * as React from 'react';
import * as ToastPrimitive from '@ui-sdk/react/toast';
import { cn } from '@/lib/utils';

import { Button } from '@/components/ui/button';
import {
  XIcon,
  CircleCheckIcon,
  InfoIcon,
  TriangleAlertIcon,
  OctagonXIcon,
  Loader2Icon,
} from 'lucide-react';

const toast = ToastPrimitive.toast;
const createToaster = ToastPrimitive.createToaster;

function ToastRegion({
  className,
  ...props
}: React.ComponentProps<typeof ToastPrimitive.ToastRegion>) {
  return <ToastPrimitive.ToastRegion className={cn(styles.region, className)} {...props} />;
}

function Toast({ className, ...props }: React.ComponentProps<typeof ToastPrimitive.Toast>) {
  return <ToastPrimitive.Toast className={cn(styles.root, className)} {...props} />;
}

function ToastContent({ className, ...props }: React.ComponentProps<'div'>) {
  return <div data-slot="toast-content" className={cn(styles.content, className)} {...props} />;
}

function ToastTitle({
  className,
  ...props
}: React.ComponentProps<typeof ToastPrimitive.ToastTitle>) {
  return <ToastPrimitive.ToastTitle className={cn(styles.title, className)} {...props} />;
}

function ToastDescription({
  className,
  ...props
}: React.ComponentProps<typeof ToastPrimitive.ToastDescription>) {
  return (
    <ToastPrimitive.ToastDescription className={cn(styles.description, className)} {...props} />
  );
}

function ToastAction({
  className,
  render = <Button variant="outlined" />,
  ...props
}: React.ComponentProps<typeof ToastPrimitive.ToastAction>) {
  return (
    <ToastPrimitive.ToastAction
      render={render}
      className={cn(styles.action, className)}
      {...props}
    />
  );
}

function ToastClose({
  className,
  children,
  render = <Button color="gray" variant="outlined" />,
  ...props
}: React.ComponentProps<typeof ToastPrimitive.ToastClose>) {
  return (
    <ToastPrimitive.ToastClose
      aria-label="بستن پیام"
      render={render}
      className={cn(styles.close, className)}
      {...props}
    >
      {children ?? <XIcon aria-hidden="true" />}
    </ToastPrimitive.ToastClose>
  );
}

function ToastIcon({ type }: { type: string | undefined }) {
  let icon: React.ReactNode = null;

  if (type === 'success') {
    icon = <CircleCheckIcon aria-hidden="true" />;
  }

  if (type === 'info') {
    icon = <InfoIcon aria-hidden="true" />;
  }

  if (type === 'warning') {
    icon = <TriangleAlertIcon aria-hidden="true" />;
  }

  if (type === 'error') {
    icon = <OctagonXIcon className={styles.error} aria-hidden="true" />;
  }

  if (type === 'loading') {
    icon = <Loader2Icon className={styles.loading} aria-hidden="true" />;
  }

  if (!icon) {
    return null;
  }

  return (
    <span data-slot="toast-icon" className={styles.icon}>
      {icon}
    </span>
  );
}

function Toaster({
  children,
  ...props
}: Omit<React.ComponentProps<typeof ToastPrimitive.ToastRegion>, 'children'> & {
  children?: React.ReactNode;
}) {
  return (
    <>
      {children}
      <ToastRegion {...props}>
        {(toastItem) => (
          <Toast>
            <ToastContent>
              <ToastIcon type={toastItem.type} />
              <div className={styles.copy}>
                <ToastTitle />
                <ToastDescription />
              </div>
              <ToastAction />
              <ToastClose />
            </ToastContent>
          </Toast>
        )}
      </ToastRegion>
    </>
  );
}

export {
  Toaster,
  Toast,
  ToastAction,
  ToastClose,
  ToastContent,
  ToastDescription,
  ToastRegion,
  ToastTitle,
  createToaster,
  toast,
};
