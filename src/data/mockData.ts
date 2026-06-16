import type { OriginData } from '@/types';

function generateFlavorCurve(
  baseFlavor: number,
  peakTime: number,
  peakHeight: number,
  decayRate: number,
  bitterBase: number,
  bitterIncrease: number,
  temp: number,
  timeRange: [number, number],
  step: number = 5
) {
  const points = [];
  const [start, end] = timeRange;

  for (let t = start; t <= end; t += step) {
    const distanceFromPeak = Math.abs(t - peakTime);
    const gaussian = Math.exp(-Math.pow(distanceFromPeak / 30, 2) * decayRate);
    const flavor = Math.min(100, Math.max(0, baseFlavor + peakHeight * gaussian));

    const bitterGrowth = Math.pow(Math.max(0, t - peakTime + 20) / 60, 1.5) * bitterIncrease;
    const bitterness = Math.min(100, Math.max(0, bitterBase + bitterGrowth));

    points.push({
      time: t,
      temperature: temp,
      flavorIndex: Math.round(flavor * 10) / 10,
      bitterness: Math.round(bitterness * 10) / 10,
    });
  }

  return points;
}

export const mockOrigins: OriginData[] = [
  {
    id: 'ethiopia',
    name: '埃塞俄比亚',
    color: '#E85D04',
    standardTemp: 92,
    standardTime: 90,
    points: generateFlavorCurve(
      58,
      85,
      28,
      2.5,
      18,
      35,
      92,
      [60, 150],
      5
    ),
  },
  {
    id: 'colombia',
    name: '哥伦比亚',
    color: '#3A86FF',
    standardTemp: 88,
    standardTime: 105,
    points: generateFlavorCurve(
      55,
      100,
      22,
      2.0,
      25,
      28,
      88,
      [60, 150],
      5
    ),
  },
  {
    id: 'guatemala',
    name: '危地马拉',
    color: '#8338EC',
    standardTemp: 90,
    standardTime: 95,
    points: generateFlavorCurve(
      52,
      92,
      24,
      2.2,
      30,
      30,
      90,
      [60, 150],
      5
    ),
  },
  {
    id: 'kenya',
    name: '肯尼亚',
    color: '#06A77D',
    standardTemp: 93,
    standardTime: 85,
    points: generateFlavorCurve(
      60,
      80,
      26,
      3.0,
      15,
      40,
      93,
      [60, 150],
      5
    ),
  },
  {
    id: 'brazil',
    name: '巴西',
    color: '#D62828',
    standardTemp: 87,
    standardTime: 110,
    points: generateFlavorCurve(
      50,
      105,
      20,
      1.8,
      35,
      25,
      87,
      [60, 150],
      5
    ),
  },
];

export const getOriginById = (id: string): OriginData | undefined =>
  mockOrigins.find((o) => o.id === id);
