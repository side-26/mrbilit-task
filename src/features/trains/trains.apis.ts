import { InternalApiError } from '@/lib/http/customFetcher';
import { TRAIN_SEARCH_API_VERSION } from './trains.constants';
import { getAvailableTrainsService } from './trains.services';
import { trainSearchSchema, trainSearchResponseSchema } from './trains.validation';
import type { TrainSearchInput } from './trains.types';
export async function getAvailableTrains(input: TrainSearchInput, signal?: AbortSignal) {
  const params = trainSearchSchema.parse(input);
  const result = await getAvailableTrainsService(params, {
    apiVersion: TRAIN_SEARCH_API_VERSION,
    signal,
    parseSuccess: (data) => trainSearchResponseSchema.parse(data),
  });
  if (!result.isSuccess)
    throw new InternalApiError(result.message ?? 'خطا در دریافت نتایج', result.data, result.status);
  return result.data;
}
