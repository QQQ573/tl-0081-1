import { create } from 'zustand';
import type { OriginData, TimeBrush } from '@/types';
import { mockOrigins } from '@/data/mockData';

interface LabState {
  origins: OriginData[];
  visibleOriginIds: string[];
  controlPoints: Record<string, number>;
  timeRange: { min: number; max: number };
  valueRange: { min: number; max: number };
  brushRange: TimeBrush;
  showBitternessAxis: boolean;
  selectedRankOriginId: string | null;
  hoveredRankOriginId: string | null;

  toggleOrigin: (id: string) => void;
  setControlPointOffset: (originId: string, offset: number) => void;
  resetControlPoints: () => void;
  extendAllByFive: () => void;
  shortenAllByFive: () => void;
  setBrushRange: (range: TimeBrush) => void;
  toggleBitternessAxis: () => void;
  setSelectedRankOriginId: (id: string | null) => void;
  setHoveredRankOriginId: (id: string | null) => void;
}

export const useLabStore = create<LabState>((set) => ({
  origins: mockOrigins,
  visibleOriginIds: mockOrigins.slice(0, 5).map((o) => o.id),
  controlPoints: {
    ethiopia: 0,
    colombia: 0,
  },
  timeRange: { min: 60, max: 150 },
  valueRange: { min: 0, max: 100 },
  brushRange: { min: 60, max: 150 },
  showBitternessAxis: false,
  selectedRankOriginId: null,
  hoveredRankOriginId: null,

  toggleOrigin: (id: string) => {
    set((state) => {
      const isVisible = state.visibleOriginIds.includes(id);
      return {
        visibleOriginIds: isVisible
          ? state.visibleOriginIds.filter((x) => x !== id)
          : [...state.visibleOriginIds, id],
      };
    });
  },

  setControlPointOffset: (originId: string, offset: number) => {
    set((state) => ({
      controlPoints: {
        ...state.controlPoints,
        [originId]: offset,
      },
    }));
  },

  resetControlPoints: () => {
    set(() => ({
      controlPoints: {
        ethiopia: 0,
        colombia: 0,
      },
    }));
  },

  extendAllByFive: () => {
    set((state) => {
      const newPoints: Record<string, number> = {};
      Object.entries(state.controlPoints).forEach(([id, offset]) => {
        newPoints[id] = Math.min(offset + 5, 60);
      });
      return { controlPoints: newPoints };
    });
  },

  shortenAllByFive: () => {
    set((state) => {
      const newPoints: Record<string, number> = {};
      Object.entries(state.controlPoints).forEach(([id, offset]) => {
        newPoints[id] = Math.max(offset - 5, -30);
      });
      return { controlPoints: newPoints };
    });
  },

  setBrushRange: (range: TimeBrush) => {
    set(() => ({ brushRange: range }));
  },

  toggleBitternessAxis: () => {
    set((state) => ({ showBitternessAxis: !state.showBitternessAxis }));
  },

  setSelectedRankOriginId: (id: string | null) => {
    set((state) => ({
      selectedRankOriginId: state.selectedRankOriginId === id ? null : id,
    }));
  },

  setHoveredRankOriginId: (id: string | null) => {
    set(() => ({ hoveredRankOriginId: id }));
  },
}));
