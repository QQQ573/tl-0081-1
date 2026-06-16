import type { ExtractionPoint, OriginData } from '@/types';

export function parseCsvData(csvContent: string): ExtractionPoint[] {
  const lines = csvContent.trim().split('\n');
  const headers = lines[0].split(',').map((h) => h.trim().toLowerCase());

  const timeIdx = headers.indexOf('time');
  const tempIdx = headers.indexOf('temperature');
  const flavorIdx = headers.indexOf('flavorindex');
  const bitterIdx = headers.indexOf('bitterness');

  if (timeIdx === -1 || tempIdx === -1 || flavorIdx === -1 || bitterIdx === -1) {
    throw new Error('CSV 格式不正确，需要包含 time, temperature, flavorIndex, bitterness 列');
  }

  const points: ExtractionPoint[] = [];

  for (let i = 1; i < lines.length; i++) {
    const values = lines[i].split(',').map((v) => v.trim());
    if (values.length < 4) continue;

    points.push({
      time: parseFloat(values[timeIdx]),
      temperature: parseFloat(values[tempIdx]),
      flavorIndex: parseFloat(values[flavorIdx]),
      bitterness: parseFloat(values[bitterIdx]),
    });
  }

  return points.sort((a, b) => a.time - b.time);
}

export function generateCsvFromOrigin(origin: OriginData): string {
  const header = 'time,temperature,flavorIndex,bitterness';
  const rows = origin.points.map(
    (p) => `${p.time},${p.temperature},${p.flavorIndex},${p.bitterness}`
  );
  return [header, ...rows].join('\n');
}
