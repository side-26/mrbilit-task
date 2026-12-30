// @vitest-environment jsdom
import { QueryClientProvider, QueryClient } from '@tanstack/react-query';
import { render, cleanup, screen, within, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, vi, it, afterEach } from 'vitest';
import '@testing-library/jest-dom/vitest';
import { TrainSearch } from './index';
import { defaultRoute } from '@/features/trains/trains.constants';
const price = {
  id: 7,
  wagonName: 'کوپه',
  price: 100,
  capacity: 2,
  isAvailable: false,
  reservationAvailable: false,
};
function train(time: string, classes = [price]) {
  return {
    id: 21,
    providerName: 'قطار سریع',
    departureTime: '2026-11-19T' + time,
    prices: [{ sellType: 1, classes }],
  };
}

const request = vi.fn<typeof fetch>();
afterEach(() => {
  cleanup();
  request.mockReset();
  vi.unstubAllGlobals();
});
function mount() {
  vi.stubGlobal('fetch', request);
  const user = userEvent.setup();
  const client = new QueryClient({ defaultOptions: { queries: { gcTime: 0 } } });
  render(
    <QueryClientProvider client={client}>
      <TrainSearch />
    </QueryClientProvider>,
  );
  const destination = screen.getByLabelText('مقصد');
  const submit = screen.getByRole('button', { name: 'جست‌وجو' });
  return { user, destination, submit };
}
it('keeps edits separate and submits valid fields with the keyboard', async () => {
  const { user, destination, submit } = mount();
  await user.selectOptions(destination, String(defaultRoute.from));
  await user.click(submit);
  expect(await screen.findByRole('alert')).toHaveTextContent('مبدأ و مقصد باید متفاوت باشند');
  expect(request).not.toHaveBeenCalled();
  expect(destination).toHaveFocus();
  await user.selectOptions(destination, '21');
  request.mockResolvedValueOnce(Response.json({ trains: [] }));
  submit.focus();
  await user.keyboard('{Enter}');
  const results = await screen.findByRole('region', { name: 'تهران به اصفهان' });
  expect(await within(results).findByText(/ظرفیت خالی/)).toBeVisible();
  await user.selectOptions(destination, '255');
  expect(results).toHaveAccessibleName('تهران به اصفهان');
  expect(request).toHaveBeenCalledOnce();
});
it('enables filtering, clearing and sorting without touching the service', async () => {
  const { user, submit } = mount();
  const first = train('11:59:00');
  const second = {
    ...train('09:00:00'),
    providerName: 'قطار دوم',
    prices: [{ sellType: 1, classes: [{ ...price, price: 2 }] }],
  };
  request
    .mockResolvedValueOnce(Response.json({ trains: [first, second] }))
    .mockResolvedValueOnce(Response.json({ trains: [train('12:00:00'), first] }));
  await user.click(submit);
  expect((await screen.findAllByRole('listitem'))[0]).toHaveTextContent(first.providerName);
  await user.click(screen.getByText('ارزان‌ترین ابتدا'));
  expect(screen.getAllByRole('listitem')[0]).toHaveTextContent(second.providerName);
  await user.click(screen.getByText(/حرکت از ساعت/));
  expect(screen.getByText('۰ نتیجه')).toBeVisible();
  await user.click(screen.getByText('حذف فیلتر ساعت'));
  expect(screen.getAllByRole('listitem')).toHaveLength(2);
  expect(request).toHaveBeenCalledOnce();
  await user.click(screen.getByText(/حرکت از ساعت/));
  await user.click(submit);
  expect(await screen.findByText('12:00')).toBeVisible();
  expect(screen.getAllByRole('listitem')).toHaveLength(1);
  expect(screen.getByText('۱ نتیجه')).toBeVisible();
  expect(screen.getAllByRole('checkbox').every((box) => box.matches(':checked'))).toBe(true);
  expect(request).toHaveBeenCalledTimes(2);
});
it('remains editable while busy and retries the submitted route after a failure', async () => {
  const { user, submit, destination } = mount();
  request
    .mockImplementationOnce(
      (_url, init) =>
        new Promise((_resolve, reject) =>
          init?.signal?.addEventListener('abort', () => reject(init.signal?.reason)),
        ),
    )
    .mockResolvedValueOnce(new Response('<h1>technical</h1>', { status: 500 }))
    .mockResolvedValueOnce(Response.json({ trains: [] }));
  await user.click(submit);
  expect(await screen.findByText(/در حال جست/)).toBeVisible();
  expect(submit).toBeEnabled();
  await user.selectOptions(destination, '255');
  await user.click(submit);
  expect(await screen.findByRole('alert')).not.toHaveTextContent('technical');
  await user.selectOptions(destination, '21');
  await user.click(screen.getByText('تلاش دوباره'));
  await waitFor(() => expect(screen.getByText(/ظرفیت خالی/)).toBeVisible());
  expect(request.mock.calls[2][0]).toBe(request.mock.calls[1][0]);
  expect(destination).toHaveValue('21');
});
