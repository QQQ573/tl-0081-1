import type { ExtractionPoint } from '@/types';

export function linearInterpolate(
  points: ExtractionPoint[],
  targetTime: number
): { flavorIndex: number; bitterness: number } {
  if (points.length === 0) {
    return { flavorIndex: 0, bitterness: 0 };
  }

  if (targetTime <= points[0].time) {
    return {
      flavorIndex: points[0].flavorIndex,
      bitterness: points[0].bitterness,
    };
  }

  if (targetTime >= points[points.length - 1].time) {
    return {
      flavorIndex: points[points.length - 1].flavorIndex,
      bitterness: points[points.length - 1].bitterness,
    };
  }

  for (let i = 0; i < points.length - 1; i++) {
    const p1 = points[i];
    const p2 = points[i + 1];

    if (targetTime >= p1.time && targetTime <= p2.time) {
      const ratio = (targetTime - p1.time) / (p2.time - p1.time);
      return {
        flavorIndex: p1.flavorIndex + (p2.flavorIndex - p1.flavorIndex) * ratio,
        bitterness: p1.bitterness + (p2.bitterness - p1.bitterness) * ratio,
      };
    }
  }

  return { flavorIndex: 0, bitterness: 0 };
}

export function generateSmoothPath(
  points: ExtractionPoint[],
  xScale: (time: number) => number,
  yScale: (value: number) => number,
  valueKey: 'flavorIndex' | 'bitterness' = 'flavorIndex'
): string {
  if (points.length < 2) return '';

  const path: string[] = [];

  for (let i = 0; i < points.length; i++) {
    const point = points[i];
    const x = xScale(point.time);
    const y = yScale(point[valueKey]);

    if (i === 0) {
      path.push(`M ${x.toFixed(2)} ${y.toFixed(2)}`);
    } else {
      const prevPoint = points[i - 1];
      const prevX = xScale(prevPoint.time);
      const prevY = yScale(prevPoint[valueKey]);
      const cpx = (prevX + x) / 2;
      path.push(`Q ${prevX.toFixed(2)} ${prevY.toFixed(2)} ${cpx.toFixed(2)} ${((prevY + y) / 2).toFixed(2)}`);
    }
  }

  const lastPoint = points[points.length - 1];
  const lastX = xScale(lastPoint.time);
  const lastY = yScale(lastPoint[valueKey]);
  path.push(`L ${lastX.toFixed(2)} ${lastY.toFixed(2)}`);

  return path.join(' ');
}

export function generateAreaPath(
  points: ExtractionPoint[],
  xScale: (time: number) => number,
  yScale: (value: number) => number,
  baselineY: number,
  valueKey: 'flavorIndex' | 'bitterness' = 'flavorIndex'
): string {
  if (points.length < 2) return '';

  const linePath = generateSmoothPath(points, xScale, yScale, valueKey);
  const firstX = xScale(points[0].time);
  const lastX = xScale(points[points.length - 1].time);

  return `${linePath} L ${lastX.toFixed(2)} ${baselineY.toFixed(2)} L ${firstX.toFixed(2)} ${baselineY.toFixed(2)} Z`;
}
