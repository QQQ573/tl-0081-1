import { useMemo } from 'react';
import { useLabStore } from '@/store/useLabStore';
import { getOriginById } from '@/data/mockData';
import { linearInterpolate } from '@/utils/interpolation';
import type { PredictionResult, OriginData } from '@/types';

export function usePredictions(): PredictionResult[] {
  const controlPoints = useLabStore((s) => s.controlPoints);

  return useMemo(() => {
    const results: PredictionResult[] = [];

    Object.entries(controlPoints).forEach(([originId, offset]) => {
      const origin = getOriginById(originId);
      if (!origin) return;

      const targetTime = origin.standardTime + offset;
      const result = linearInterpolate(origin.points, targetTime);

      results.push({
        originId,
        predictedTime: targetTime,
        predictedFlavor: result.flavorIndex,
        predictedBitterness: result.bitterness,
      });
    });

    return results;
  }, [controlPoints]);
}

export function useTopFlavors(): Array<{
  origin: OriginData;
  peakFlavor: number;
  peakTime: number;
  prediction: PredictionResult | null;
}> {
  const visibleOriginIds = useLabStore((s) => s.visibleOriginIds);
  const predictions = usePredictions();

  return useMemo(() => {
    const predictionMap = new Map(predictions.map((p) => [p.originId, p]));

    const ranking = visibleOriginIds
      .map((id) => {
        const origin = getOriginById(id);
        if (!origin) return null;

        let maxFlavor = 0;
        let maxTime = 0;
        origin.points.forEach((p) => {
          if (p.flavorIndex > maxFlavor) {
            maxFlavor = p.flavorIndex;
            maxTime = p.time;
          }
        });

        return {
          origin,
          peakFlavor: maxFlavor,
          peakTime: maxTime,
          prediction: predictionMap.get(id) || null,
        };
      })
      .filter(Boolean) as Array<{
      origin: OriginData;
      peakFlavor: number;
      peakTime: number;
      prediction: PredictionResult | null;
    }>;

    ranking.sort((a, b) => b.peakFlavor - a.peakFlavor);
    return ranking.slice(0, 5);
  }, [visibleOriginIds, predictions]);
}

export function useVisibleOrigins(): OriginData[] {
  const origins = useLabStore((s) => s.origins);
  const visibleOriginIds = useLabStore((s) => s.visibleOriginIds);

  return useMemo(
    () => origins.filter((o) => visibleOriginIds.includes(o.id)),
    [origins, visibleOriginIds]
  );
}
