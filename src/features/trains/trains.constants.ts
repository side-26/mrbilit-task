import type { FilterCodec, FilterConfig } from '@/hooks';
import type { TrainResultControls } from './trains.types';
import { newDate } from 'date-fns-jalali';
import { serializeDate } from '@/lib/date';

export const TRAIN_SELL_TYPE = 1;
export const NOON_MINUTES = 12 * 60;
export const TRAIN_SEARCH_API_VERSION = 2;
export const TRAIN_SEARCH_ENDPOINT = '/GetAvailable';
export const TRAIN_SEARCH_DISABLE_CACHE = true;
const today = serializeDate(new Date());
const deyDates = Array.from({ length: 30 }, (_, index) =>
  serializeDate(newDate(1405, 9, index + 1)),
);
export const ALLOWED_TRAIN_DATES = Array.from(
  new Set(['2026-11-19', '2026-11-20', '2026-11-21', ...deyDates, today]),
).sort();
export const CITIES = [
  { code: 1, label: 'تهران' },
  { code: 191, label: 'مشهد' },
  { code: 21, label: 'اصفهان' },
  { code: 255, label: 'شیراز' },
  { code: 165, label: 'کرج' },
  { code: 167, label: 'کرمان' },
  { code: 161, label: 'قم' },
  { code: 117, label: 'همدان' },
  { code: 219, label: 'یزد' },
] as const;
export const defaultRoute = {
  from: CITIES[0].code,
  to: CITIES[1].code,
  date: today,
};
export function cityName(code: number) {
  return CITIES.find((city) => city.code === code)?.label;
}

function flag(queryKey: string, active: string): FilterCodec<boolean> {
  return {
    queryKey,
    defaultValue: false,
    decode: (values) => values.length === 1 && values[0] === active,
    encode: (value) => (value ? [active] : []),
  };
}
export const TRAIN_RESULT_FILTERS = {
  afterNoonOnly: flag('afterNoon', '1'),
  sortByPrice: flag('sort', 'price-asc'),
} satisfies FilterConfig<TrainResultControls>;
