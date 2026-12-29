import styles from './styles.module.css';

import * as React from 'react';
import * as DrawerPrimitive from '@ui-sdk/react/drawer';
import { cn } from '@/lib/utils';

type SwipeDirection = 'up' | 'down' | 'left' | 'right';

type DrawerContextProps = {
  hasSnapPoints: boolean;
  modal: React.ComponentProps<typeof DrawerPrimitive.Drawer>['modal'];
  showSwipeHandle: boolean;
  swipeDirection: SwipeDirection;
};

const DrawerContext = React.createContext<DrawerContextProps | null>(null);

// UI SDK names the edge a drawer comes from, not the way it swipes out.
const SIDES = {
  down: 'bottom',
  up: 'top',
  left: 'left',
  right: 'right',
} as const;

function useDrawer() {
  const context = React.useContext(DrawerContext);

  if (!context) {
    throw new Error('useDrawer must be used within a Drawer.');
  }

  return context;
}

function Drawer({
  modal = true,
  showSwipeHandle = false,
  snapPoints,
  swipeDirection = 'right',
  ...props
}: Omit<React.ComponentProps<typeof DrawerPrimitive.Drawer>, 'side'> & {
  showSwipeHandle?: boolean;
  swipeDirection?: SwipeDirection;
}) {
  const hasSnapPoints = snapPoints != null && snapPoints.length > 0;
  const contextValue = React.useMemo(
    () => ({ hasSnapPoints, modal, showSwipeHandle, swipeDirection }),
    [hasSnapPoints, modal, showSwipeHandle, swipeDirection],
  );

  return (
    <DrawerContext.Provider value={contextValue}>
      <DrawerPrimitive.Drawer
        modal={modal}
        snapPoints={snapPoints}
        side={SIDES[swipeDirection]}
        {...props}
      />
    </DrawerContext.Provider>
  );
}

function DrawerTrigger({ ...props }: React.ComponentProps<typeof DrawerPrimitive.DrawerTrigger>) {
  return <DrawerPrimitive.DrawerTrigger {...props} />;
}

function DrawerClose({ ...props }: React.ComponentProps<typeof DrawerPrimitive.DrawerClose>) {
  return <DrawerPrimitive.DrawerClose {...props} />;
}

function DrawerOverlay({
  className,
  ...props
}: React.ComponentProps<typeof DrawerPrimitive.DrawerBackdrop>) {
  return <DrawerPrimitive.DrawerBackdrop className={cn(styles.backdrop, className)} {...props} />;
}

function DrawerSwipeHandle({
  className,
  ...props
}: React.ComponentProps<typeof DrawerPrimitive.DrawerHandle>) {
  return (
    <DrawerPrimitive.DrawerHandle
      aria-label="تغییر اندازه"
      className={cn(styles.handle, className)}
      {...props}
    />
  );
}

function DrawerContent({
  className,
  children,
  ...props
}: Omit<React.ComponentProps<typeof DrawerPrimitive.DrawerContent>, 'children'> & {
  children?: React.ReactNode;
}) {
  const { hasSnapPoints, modal, showSwipeHandle, swipeDirection } = useDrawer();
  const swipeAxis = swipeDirection === 'down' || swipeDirection === 'up' ? 'y' : 'x';

  return (
    <>
      {modal === true && <DrawerOverlay />}
      <DrawerPrimitive.DrawerContent
        data-swipe-axis={swipeAxis}
        data-swipe-direction={swipeDirection}
        data-snap-points={hasSnapPoints ? '' : undefined}
        className={cn(styles.content, className)}
        {...props}
      >
        {showSwipeHandle && <DrawerSwipeHandle />}
        <div data-slot="drawer-content" className={styles.body}>
          {children}
        </div>
      </DrawerPrimitive.DrawerContent>
    </>
  );
}

function DrawerHeader({ className, ...props }: React.ComponentProps<'div'>) {
  return <div data-slot="drawer-header" className={cn(styles.header, className)} {...props} />;
}

function DrawerFooter({ className, ...props }: React.ComponentProps<'div'>) {
  return <div data-slot="drawer-footer" className={cn(styles.footer, className)} {...props} />;
}

function DrawerTitle({
  className,
  ...props
}: React.ComponentProps<typeof DrawerPrimitive.DrawerTitle>) {
  return <DrawerPrimitive.DrawerTitle className={cn(styles.title, className)} {...props} />;
}

function DrawerDescription({
  className,
  ...props
}: React.ComponentProps<typeof DrawerPrimitive.DrawerDescription>) {
  return (
    <DrawerPrimitive.DrawerDescription className={cn(styles.description, className)} {...props} />
  );
}

export {
  Drawer,
  DrawerOverlay,
  DrawerSwipeHandle,
  DrawerTrigger,
  DrawerClose,
  DrawerContent,
  DrawerHeader,
  DrawerFooter,
  DrawerTitle,
  DrawerDescription,
};
