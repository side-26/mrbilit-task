import type {
  TrainOption,
  TrainSearchResponseDTO,
  PreparedTrainResults,
  TrainResultControls,
} from './trains.types';
import { NOON_MINUTES, TRAIN_SELL_TYPE } from './trains.constants';
export function flattenBookableTrainOptions({ trains }: TrainSearchResponseDTO) {
  const rows: TrainOption[] = [];
  const occurrences = new Map<string, number>();
  for (const train of trains) {
    const departureTime = train.departureTime.slice(11, 16);
    const [hour, minute] = departureTime.split(':').map(Number);
    for (const group of train.prices) {
      if (group.sellType !== TRAIN_SELL_TYPE) continue;
      for (const item of group.classes) {
        if (item.capacity <= 0) continue;
        const identity = train.id + ':' + item.id;
        const index = occurrences.get(identity) ?? 0;
        occurrences.set(identity, index + 1);
        rows.push({
          key: identity + ':' + index,
          trainId: train.id,
          classId: item.id,
          trainName: train.providerName,
          className: item.wagonName,
          departureTime,
          departureMinutes: hour * 60 + minute,
          price: item.price,
        });
      }
    }
  }
  return rows;
}
function fromNoon(option: TrainOption) {
  return option.departureMinutes >= NOON_MINUTES;
}
export function prepareTrainResults(response: TrainSearchResponseDTO): PreparedTrainResults {
  const all = flattenBookableTrainOptions(response);
  const priceAscending = all.toSorted((a, b) => a.price - b.price);
  return {
    all,
    afterNoon: all.filter(fromNoon),
    priceAscending,
    afterNoonPriceAscending: priceAscending.filter(fromNoon),
  };
}
export function selectTrainOptions(
  results: PreparedTrainResults,
  { sortByPrice, afterNoonOnly }: TrainResultControls,
) {
  if (sortByPrice) return afterNoonOnly ? results.afterNoonPriceAscending : results.priceAscending;
  return afterNoonOnly ? results.afterNoon : results.all;
}
