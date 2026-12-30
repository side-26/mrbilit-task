import { customFetcher } from '@/lib/http/customFetcher';
import { TRAIN_SEARCH_ENDPOINT, TRAIN_SEARCH_DISABLE_CACHE } from './trains.constants';
import type { TrainSearchParams, TrainSearchResponseDTO } from './trains.types';
export function getAvailableTrainsService(
  { from, to, date }: TrainSearchParams,
  options: {
    apiVersion: number;
    signal?: AbortSignal;
    parseSuccess: (data: unknown) => TrainSearchResponseDTO;
  },
) {
  return customFetcher<TrainSearchResponseDTO>({
    url: TRAIN_SEARCH_ENDPOINT,
    method: 'GET',
    query: { from, to, date, disableCache: TRAIN_SEARCH_DISABLE_CACHE },
    ...options,
  });
}
