import { useQuery, useQueryClient, skipToken } from '@tanstack/react-query';
import { useState } from 'react';
import { getAvailableTrains } from './trains.apis';
import { trainQueryKeys } from './trains.query-keys';
import { prepareTrainResults, selectTrainOptions } from './trains.transformations';
import type { TrainSearchParams, TrainResultControls } from './trains.types';
type Attempt = { params: TrainSearchParams; key: ReturnType<typeof trainQueryKeys.search> };

export function useTrainSearch() {
  const client = useQueryClient();
  const [attempt, setAttempt] = useState<Attempt>();
  const [controls, setControls] = useState<TrainResultControls>({
    sortByPrice: false,
    afterNoonOnly: false,
  });
  function submit(params: TrainSearchParams) {
    if (attempt) void client.cancelQueries({ queryKey: attempt.key, exact: true });
    const snapshot = { ...params };
    setAttempt({ params: snapshot, key: trainQueryKeys.search(snapshot, crypto.randomUUID()) });
  }
  const submitted = attempt?.params;
  const query = useQuery({
    queryKey: attempt?.key ?? trainQueryKeys.idle(),
    queryFn: submitted ? ({ signal }) => getAvailableTrains(submitted, signal) : skipToken,
    select: prepareTrainResults,
    retry: false,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    refetchOnMount: false,
    retryOnMount: false,
    networkMode: 'always',
    gcTime: 60000,
    staleTime: Infinity,
  });
  const common = { submit, controls, setControls };
  if (!submitted) return { ...common, phase: 'idle' as const };
  if (query.isError)
    return {
      ...common,
      submitted,
      phase: 'error' as const,
      error: query.error,
      retry: () => submit(submitted),
    };
  if (query.isPending) return { ...common, submitted, phase: 'loading' as const };
  return {
    ...common,
    submitted,
    phase: 'success' as const,
    prepared: query.data,
    options: selectTrainOptions(query.data, controls),
  };
}
export type TrainSearchState = ReturnType<typeof useTrainSearch>;
