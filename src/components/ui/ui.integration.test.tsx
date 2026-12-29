// @vitest-environment jsdom
import { afterEach, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef } from 'react';
import { z } from 'zod';
import { Button } from './button';
import { Form, type FormHandle } from './form';
import { FormField } from './field';
import { InputGroup, InputGroupAddon, InputGroupInput } from './input-group';
import { JalaliDate } from './jalali-date';
import { DatePicker } from './date-picker';
import { Dialog, DialogTrigger, DialogContent, DialogTitle } from './dialog';
import { NavigationDrawer } from './navigation-drawer';
import { parseDate, serializeDate } from '@/lib/date';
import '@testing-library/jest-dom/vitest';
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});
it('supports four button variants, tab and native disabled', async () => {
  const user = userEvent.setup();
  const ref = createRef<HTMLButtonElement>();
  render(
    <>
      {(['primary', 'gray'] as const).flatMap((color) =>
        (['fill', 'outlined'] as const).map((variant) => (
          <Button
            key={color + variant}
            color={color}
            variant={variant}
            className="external"
            disabled={color === 'gray'}
          >
            {color + variant}
          </Button>
        )),
      )}
      <Button ref={ref}>پایان</Button>
    </>,
  );
  for (const button of screen.getAllByRole('button').slice(0, 4)) {
    expect(button).toHaveClass('external');
    expect(button).toHaveTextContent(button.dataset.color! + button.dataset.variant);
    expect(button).toHaveAttribute('type', 'button');
  }
  await user.tab();
  await user.tab();
  await user.tab();
  expect(ref.current).toHaveFocus();
});
it('associates help and errors, forwards methods and transforms Enter submissions', async () => {
  const user = userEvent.setup();
  const schema = z.object({ age: z.string().min(1, 'الزامی').transform(Number) });
  const ref = createRef<FormHandle<{ age: string }, { age: number }>>();
  const submit = vi.fn();
  const invalid = vi.fn();
  render(
    <>
      <Form
        id="test"
        validationSchema={schema}
        ref={ref}
        handleSubmit={submit}
        handleInvalid={invalid}
      >
        {({ register, formState }) => (
          <FormField label="سن" description="سال" error={formState.errors.age?.message}>
            {(props) => (
              <InputGroup>
                <InputGroupAddon>عدد</InputGroupAddon>
                <InputGroupInput {...register('age')} {...props} />
              </InputGroup>
            )}
          </FormField>
        )}
      </Form>
      <Button type="submit" form="test">
        ثبت
      </Button>
    </>,
  );
  await user.click(screen.getByText('ثبت'));
  const control = screen.getByLabelText('سن');
  expect(await screen.findByRole('alert')).toHaveTextContent('الزامی');
  expect(control).toHaveAccessibleDescription('سال الزامی');
  expect(invalid).toHaveBeenCalledOnce();
  await user.click(screen.getByText('عدد'));
  expect(control).toHaveFocus();
  await user.keyboard('23{Enter}');
  expect(ref.current?.getValues().age).toBe('23');
  expect(submit.mock.calls[0][0]).toEqual({ age: 23 });
});
it('renders the Jalali leap boundary and round trips local days', () => {
  render(
    <>
      <JalaliDate as="time" dateTime="2025-03-20" date="2025-03-20" />
      <JalaliDate date="2025-03-21" />
      <JalaliDate date="2025-02-29" />
    </>,
  );
  expect(screen.getByText('۱۴۰۳/۱۲/۳۰')).toHaveAttribute('datetime', '2025-03-20');
  expect(screen.getByText('۱۴۰۴/۰۱/۰۱')).toBeVisible();
  expect(screen.getByText('—')).toBeVisible();
  expect(serializeDate(parseDate('2025-03-21')!)).toBe('2025-03-21');
});
it('restricts keyboard selection to allowed days', async () => {
  const user = userEvent.setup();
  const onChange = vi.fn();
  render(<DatePicker allowedDates={['2025-03-21']} onChange={onChange} />);
  await user.click(screen.getByText('انتخاب تاریخ'));
  expect(await screen.findByText('۲')).toBeDisabled();
  await user.click(screen.getByText('۲'));
  expect(onChange).not.toHaveBeenCalled();
  await user.click(screen.getByText('۱'));
  expect(onChange).toHaveBeenCalledWith('2025-03-21');
});
it.each(['dialog', 'drawer'])('restores focus for %s', async (kind) => {
  const user = userEvent.setup();
  render(
    kind === 'dialog' ? (
      <Dialog>
        <DialogTrigger>باز</DialogTrigger>
        <DialogContent>
          <DialogTitle>عنوان</DialogTitle>
        </DialogContent>
      </Dialog>
    ) : (
      <NavigationDrawer trigger={<Button>باز</Button>} title="عنوان">
        <a href="#x">پیوند</a>
      </NavigationDrawer>
    ),
  );
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
  const trigger = screen.getByText('باز');
  await user.click(trigger);
  expect(await screen.findByRole('dialog', { hidden: true })).toHaveTextContent('عنوان');
  await user.keyboard('{Escape}');
  await vi.waitFor(() => expect(trigger).toHaveFocus());
});

it('moves between months and respects an empty list', async () => {
  const user = userEvent.setup();
  render(<DatePicker value="2025-03-21" allowedDates={[]} onChange={vi.fn()} />);
  await user.click(screen.getByText('۱۴۰۴/۰۱/۰۱'));
  const table = await screen.findByRole('grid', { hidden: true });
  expect(table.querySelectorAll('button:enabled')).toHaveLength(0);
  const initial = table.getAttribute('aria-label');
  await user.click(document.querySelector('.rdp-button_next')!);
  expect(screen.getByRole('grid', { hidden: true }).getAttribute('aria-label')).not.toBe(initial);
  await user.keyboard('{Escape}');
});
