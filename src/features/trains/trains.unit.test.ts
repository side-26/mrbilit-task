import { it, expect, vi, afterEach } from 'vitest';
import {
  trainSearchResponseSchema as response,
  trainSearchSchema as search,
} from './trains.validation';
import { serializeDate, jalali } from '@/lib/date';
import { defaultRoute, ALLOWED_TRAIN_DATES } from './trains.constants';
import { getAvailableTrains } from './trains.apis';
import { prepareTrainResults, selectTrainOptions } from './trains.transformations';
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

afterEach(() => vi.unstubAllGlobals());
it('accepts the documented input and ignores unrelated metadata', () => {
  expect(search.parse(defaultRoute)).toEqual(defaultRoute);
  expect(response.parse({ trains: [train('12:23:45.1234567')], meta: true }).trains).toHaveLength(
    1,
  );
  expect(prepareTrainResults(response.parse({ trains: [] })).all).toEqual([]);
});
it.each([
  { from: 0 },
  { to: 191.5 },
  { from: 12 },
  { to: 1 },
  { date: '2026-02-31' },
  { date: '2026-11-22' === defaultRoute.date ? '2026-11-23' : '2026-11-22' },
  { date: '2026-1-1' },
])('rejects %o before transport', async (change) => {
  const request = vi.fn();
  vi.stubGlobal('fetch', request);
  await expect(getAvailableTrains({ ...defaultRoute, ...change })).rejects.toThrow();
  expect(request).not.toHaveBeenCalled();
});
it.each([
  {},
  { trains: null },
  ...['24:00:00', '12:60:00', '12:00:60', '12:00:00Z', '12:00:00.', '12:00'].map((time) => ({
    trains: [train(time)],
  })),
  ...[
    { id: 3.2 },
    { prices: null },
    { providerName: null },
    { departureTime: '2026-02-30T12:00:00' },
    { prices: [{ sellType: 1 }] },
    { prices: [{ sellType: '1' }] },
  ].map((change) => ({ trains: [{ ...train('00:00:00'), ...change }] })),
  ...[
    { price: '1' },
    { price: Infinity },
    { capacity: null },
    { capacity: '2' },
    { wagonName: 1 },
  ].map((change) => ({
    trains: [
      { ...train('12:00:00'), prices: [{ sellType: 1, classes: [{ ...price, ...change }] }] },
    ],
  })),
])('rejects invalid data %#', (value) => {
  expect(response.safeParse(value).success).toBe(false);
});
it('keeps each positive capacity, even repeated IDs, false flags and free tickets', () => {
  const item = train('18:00:00', [
    price,
    { ...price, price: 0 },
    { ...price, capacity: -1 },
    { ...price, capacity: 0 },
  ]);
  item.prices.push({ sellType: 2, classes: [price] });
  const { all } = prepareTrainResults(response.parse({ trains: [item, item] }));
  expect(all.map((x) => x.price)).toEqual([100, 0, 100, 0]);
  expect(new Set(all.map((x) => x.key)).size).toBe(4);
  expect(all[0]).toMatchObject({
    trainName: 'قطار سریع',
    className: 'کوپه',
    departureTime: '18:00',
  });
});
it('preserves wall time, stable price ties and references in all four views', () => {
  const times = ['00:00', '11:59', '12:00', '12:01', '18:00', '23:59'];
  const prices = [100, 9, 11, 9, 100, 2];
  const input = response.parse({
    trains: times.map((time, i) => train(time + ':00', [{ ...price, price: prices[i] }])),
  });
  const copy = structuredClone(input);
  const views = prepareTrainResults(input);
  expect(input).toEqual(copy);
  expect(views.all.map((x) => x.departureMinutes)).toEqual([0, 719, 720, 721, 1080, 1439]);
  expect(views.all.map((x) => x.price)).toEqual(prices);
  expect(views.afterNoon.map((x) => x.departureTime)).toEqual(times.slice(2));
  expect(views.priceAscending.map((x) => x.departureTime)).toEqual([
    '23:59',
    '11:59',
    '12:01',
    '12:00',
    '00:00',
    '18:00',
  ]);
  expect(views.afterNoonPriceAscending.map((x) => x.price)).toEqual([2, 9, 11, 100]);
  expect(views.afterNoonPriceAscending[0]).toBe(views.all[5]);
  for (const sortByPrice of [true, false])
    for (const afterNoonOnly of [true, false]) {
      const expected = sortByPrice
        ? afterNoonOnly
          ? views.afterNoonPriceAscending
          : views.priceAscending
        : afterNoonOnly
          ? views.afterNoon
          : views.all;
      expect(selectTrainOptions(views, { sortByPrice, afterNoonOnly })).toBe(expected);
    }
});

it('defaults to the local day and accepts every day of Dey 1405', () => {
  expect(defaultRoute.date).toBe(serializeDate(new Date()));
  const dey = ALLOWED_TRAIN_DATES.filter((day) => jalali(day).startsWith('۱۴۰۵/۱۰/'));
  expect(dey).toHaveLength(30);
  expect(dey[0]).toBe('2026-12-22');
  expect(dey[29]).toBe('2027-01-20');
  for (const date of dey) expect(search.parse({ ...defaultRoute, date }).date).toBe(date);
});
