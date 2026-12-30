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
  history.replaceState(null, '', '/');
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

it('restores preferences from history and keeps the submitted results local', async () => {
  history.replaceState(null, '', '/?other=1&afterNoon=1&sort=price-asc#results');
  const { user, submit } = mount();
  expect(request).not.toHaveBeenCalled();
  const trains = ['13:00:00', '11:59:00', '12:00:00'].map((time, i) =>
    train(time, [{ ...price, price: 30 - i }]),
  );
  request
    .mockResolvedValueOnce(Response.json({ trains }))
    .mockResolvedValueOnce(Response.json({ trains: [train('09:00:00')] }));
  await user.click(submit);
  const times = () =>
    screen.queryAllByRole('listitem').map((row) => row.querySelector('time')?.dateTime);
  await screen.findByText('12:00');
  expect(times()).toEqual(['12:00', '13:00']);
  await user.click(screen.getByText('حذف همه فیلترها'));
  expect(location.search + location.hash).toBe(
    `?other=1&from=${defaultRoute.from}&to=${defaultRoute.to}&date=${defaultRoute.date}#results`,
  );
  expect(times()).toHaveLength(3);
  history.back();
  await waitFor(() => expect(times()).toEqual(['12:00', '13:00']));
  history.forward();
  await waitFor(() => expect(times()).toHaveLength(3));
  expect(request).toHaveBeenCalledOnce();
  await user.click(screen.getByText(/حرکت از ساعت/));
  await user.click(submit);
  await user.click(await screen.findByText('حذف فیلتر ساعت'));
  expect(times()).toEqual(['09:00']);
  expect(request).toHaveBeenCalledTimes(2);
});

it('publishes the search only on valid submit and restores a shared route without fetching', async () => {
  history.replaceState(null, '', '/?from=1&to=21&date=2026-11-19&sort=price-asc#results');
  const { user, destination, submit } = mount();
  expect(destination).toHaveValue('21');
  expect(request).not.toHaveBeenCalled();
  await user.selectOptions(destination, '255');
  expect(new URLSearchParams(location.search).get('to')).toBe('21');
  request.mockResolvedValueOnce(Response.json({ trains: [] }));
  await user.click(submit);
  await waitFor(() => expect(new URLSearchParams(location.search).get('to')).toBe('255'));
  expect(location.search).toContain('sort=price-asc');
  expect(location.search).toContain('date=2026-11-19');
  expect(location.hash).toBe('#results');
  expect(request).toHaveBeenCalledOnce();
});
