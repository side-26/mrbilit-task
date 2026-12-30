import type { FilterConfig, FilterCodec } from '@/hooks';
import type { TrainSearchParams } from './trains.types';

import { z } from 'zod';
import { ALLOWED_TRAIN_DATES, cityName, TRAIN_SELL_TYPE } from './trains.constants';
const city = z
  .int({ error: 'شهر را انتخاب کنید' })
  .refine((code) => !!cityName(code), 'شهر را از فهرست انتخاب کنید');
export const trainSearchSchema = z
  .object({
    from: city,
    to: city,
    date: z.iso
      .date({ error: 'تاریخ حرکت را انتخاب کنید' })
      .pipe(z.enum(ALLOWED_TRAIN_DATES, { error: 'تاریخ را از روزهای مجاز انتخاب کنید' })),
  })
  .refine((route) => route.from !== route.to, {
    path: ['to'],
    message: 'مبدأ و مقصد باید متفاوت باشند',
  });

const trainClass = z.object({
  id: z.int(),
  wagonName: z.string(),
  price: z.number(),
  capacity: z.number(),
});
// Only the selected sell type contributes rows. Check its classes strictly.
const classesSchema = z.array(trainClass);
const group = z.object({ sellType: z.int(), classes: z.unknown() }).transform((value, ctx) => {
  if (value.sellType !== TRAIN_SELL_TYPE) return { sellType: value.sellType, classes: [] };
  const result = classesSchema.safeParse(value.classes);
  if (!result.success) {
    for (const issue of result.error.issues)
      ctx.addIssue({ code: 'custom', message: issue.message, path: ['classes', ...issue.path] });
    return z.NEVER;
  }
  return { sellType: value.sellType, classes: result.data };
});
export const trainSearchResponseSchema = z.object({
  trains: z.array(
    z.object({
      id: z.int(),
      providerName: z.string(),
      departureTime: z.iso
        .datetime({ local: true })
        .refine((value) => /T\d{2}:\d{2}:\d{2}(?:\.\d+)?$/.test(value)),
      prices: z.array(group),
    }),
  ),
});

function searchField<T extends string | number>(
  queryKey: string,
  schema: z.ZodType<T>,
): FilterCodec<T | null> {
  return {
    queryKey,
    defaultValue: null,
    decode: (values) => (values.length === 1 ? schema.parse(values[0]) : null),
    encode: (value) => (value === null ? [] : [String(value)]),
  };
}
const cityParam = z.string().regex(/^\d+$/).transform(Number).pipe(city);
export const TRAIN_SEARCH_FILTERS = {
  from: searchField('from', cityParam),
  to: searchField('to', cityParam),
  date: searchField('date', trainSearchSchema.shape.date),
} satisfies FilterConfig<{ [K in keyof TrainSearchParams]: TrainSearchParams[K] | null }>;
