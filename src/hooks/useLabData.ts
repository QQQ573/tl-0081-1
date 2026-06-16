import { useMemo } from 'react';
import { useLabStore } from '@/store/useLabStore';
import { getOriginById } from '@/data/mockData';
import { linearInterpolate } from '@/utils/interpolation';
import type { PredictionResult, OriginData, TimeBrush } from '@/types';
import { SAFETY_BAND } from '@/types';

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

function getBrushPeak(origin: OriginData, brush: TimeBrush) {
  let maxFlavor = 0;
  let maxTime = 0;
  const filteredPoints = origin.points.filter(
    (p) => p.time >= brush.min && p.time <= brush.max
  );
  if (filteredPoints.length === 0) {
    const leftInterp = linearInterpolate(origin.points, brush.min);
    const rightInterp = linearInterpolate(origin.points, brush.max);
    if (leftInterp.flavorIndex >= rightInterp.flavorIndex) {
      return { peakFlavor: leftInterp.flavorIndex, peakTime: brush.min };
    }
    return { peakFlavor: rightInterp.flavorIndex, peakTime: brush.max };
  }
  filteredPoints.forEach((p) => {
    if (p.flavorIndex > maxFlavor) {
      maxFlavor = p.flavorIndex;
      maxTime = p.time;
    }
  });
  return { peakFlavor: maxFlavor, peakTime: maxTime };
}

export function useTopFlavors(): Array<{
  origin: OriginData;
  peakFlavor: number;
  peakTime: number;
  prediction: PredictionResult | null;
  outOfBounds: boolean;
}> {
  const visibleOriginIds = useLabStore((s) => s.visibleOriginIds);
  const brushRange = useLabStore((s) => s.brushRange);
  const predictions = usePredictions();

  return useMemo(() => {
    const predictionMap = new Map(predictions.map((p) => [p.originId, p]));

    const ranking = visibleOriginIds
      .map((id) => {
        const origin = getOriginById(id);
        if (!origin) return null;

        const { peakFlavor, peakTime } = getBrushPeak(origin, brushRange);
        const prediction = predictionMap.get(id) || null;

        let outOfBounds = false;
        if (peakFlavor < SAFETY_BAND.min || peakFlavor > SAFETY_BAND.max) {
          outOfBounds = true;
        }
        if (prediction) {
          if (
            prediction.predictedFlavor < SAFETY_BAND.min ||
            prediction.predictedFlavor > SAFETY_BAND.max
          ) {
            outOfBounds = true;
          }
        }

        return {
          origin,
          peakFlavor,
          peakTime,
          prediction,
          outOfBounds,
        };
      })
      .filter(Boolean) as Array<{
      origin: OriginData;
      peakFlavor: number;
      peakTime: number;
      prediction: PredictionResult | null;
      outOfBounds: boolean;
    }>;

    ranking.sort((a, b) => b.peakFlavor - a.peakFlavor);
    return ranking.slice(0, 5);
  }, [visibleOriginIds, brushRange, predictions]);
}

export function useOutOfBoundsCount(): number {
  const topFlavors = useTopFlavors();
  return useMemo(
    () => topFlavors.filter((item) => item.outOfBounds).length,
    [topFlavors]
  );
}

export function useOutOfBoundsIds(): Set<string> {
  const topFlavors = useTopFlavors();
  return useMemo(
    () => new Set(topFlavors.filter((item) => item.outOfBounds).map((item) => item.origin.id)),
    [topFlavors]
  );
}

export function useVisibleOrigins(): OriginData[] {
  const origins = useLabStore((s) => s.origins);
  const visibleOriginIds = useLabStore((s) => s.visibleOriginIds);

  return useMemo(
    () => origins.filter((o) => visibleOriginIds.includes(o.id)),
    [origins, visibleOriginIds]
  );
}
