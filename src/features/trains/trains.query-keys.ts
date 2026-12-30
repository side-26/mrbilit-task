import type { TrainSearchParams } from './trains.types';
export const trainQueryKeys = {
  all: ['trains'] as const,
  idle: () => [...trainQueryKeys.all, 'idle'] as const,
  availability: () => [...trainQueryKeys.all, 'availability'] as const,
  search: (params: TrainSearchParams, id: string) =>
    [...trainQueryKeys.availability(), params, id] as const,
};
