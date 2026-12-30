import type { z } from 'zod';
import type { trainSearchSchema, trainSearchResponseSchema } from './trains.validation';
export type TrainSearchInput = z.input<typeof trainSearchSchema>;
export type TrainSearchParams = z.output<typeof trainSearchSchema>;
export type TrainSearchResponseDTO = z.output<typeof trainSearchResponseSchema>;
export type TrainOption = Readonly<{
  key: string;
  trainId: number;
  classId: number;
  trainName: string;
  className: string;
  departureTime: string;
  departureMinutes: number;
  price: number;
}>;
export type PreparedTrainResults = Readonly<{
  all: readonly TrainOption[];
  afterNoon: readonly TrainOption[];
  priceAscending: readonly TrainOption[];
  afterNoonPriceAscending: readonly TrainOption[];
}>;
export type TrainResultControls = Readonly<{ sortByPrice: boolean; afterNoonOnly: boolean }>;
