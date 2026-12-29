import styles from './styles.module.css';
import { cn } from '@/lib/utils';
import { Drawer, DrawerContent, DrawerTitle, DrawerClose, DrawerTrigger } from '../drawer';
import { Button } from '../button';
import { X } from 'lucide-react';
import { useState, useRef } from 'react';
export function NavigationDrawer({
  title,
  trigger,
  children,
  className,
  ...props
}: Omit<React.ComponentProps<'nav'>, 'title'> & { title: string; trigger: React.ReactElement }) {
  const [open, setOpen] = useState(false);
  const opener = useRef<HTMLElement | null>(null);
  return (
    <Drawer swipeDirection="right" open={open} onOpenChange={setOpen} showSwipeHandle={false}>
      <DrawerTrigger
        onClick={(e) => {
          opener.current = e.currentTarget;
        }}
        render={trigger}
      />
      <DrawerContent
        onClickCapture={(event) => {
          if (event.target instanceof Element && event.target.closest('a')) {
            setOpen(false);
            requestAnimationFrame(() => opener.current?.focus({ preventScroll: true }));
          }
        }}
      >
        <header className={styles.header}>
          <DrawerTitle>{title}</DrawerTitle>
          <DrawerClose
            render={
              <Button aria-label="بستن" variant="outlined">
                <X />
              </Button>
            }
          />
        </header>
        <nav aria-label={title} className={cn(styles.root, className)} {...props}>
          {children}
        </nav>
      </DrawerContent>
    </Drawer>
  );
}
