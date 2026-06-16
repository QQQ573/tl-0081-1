import { useCallback } from 'react';
import { Award } from 'lucide-react';
import { useTopFlavors } from '@/hooks/useLabData';
import { useLabStore } from '@/store/useLabStore';

export default function FlavorRanking() {
  const topFlavors = useTopFlavors();
  const selectedRankOriginId = useLabStore((s) => s.selectedRankOriginId);
  const setSelectedRankOriginId = useLabStore((s) => s.setSelectedRankOriginId);
  const setHoveredRankOriginId = useLabStore((s) => s.setHoveredRankOriginId);

  const handleItemClick = useCallback((id: string) => {
    setSelectedRankOriginId(id);
  }, [setSelectedRankOriginId]);

  const handleItemHover = useCallback((id: string | null) => {
    setHoveredRankOriginId(id);
  }, [setHoveredRankOriginId]);

  return (
    <div className="bg-coffee-card rounded-2xl p-5 border border-coffee-border shadow-xl">
      <div className="flex items-center gap-2 mb-5">
        <div className="w-8 h-8 rounded-lg bg-amber-500/20 flex items-center justify-center">
          <Award className="w-4 h-4 text-amber-400" />
        </div>
        <h3 className="text-lg font-bold text-coffee-text font-serif">
          浜у湴椋庡懗姒?
        </h3>
        <span className="text-xs text-coffee-text/50 ml-auto">鍖洪棿宄板€?Top5</span>
      </div>

      <div className="space-y-3">
        {topFlavors.map((item, index) => {
          const isSelected = selectedRankOriginId === item.origin.id;
          const isOOB = item.outOfBounds;

          return (
            <div
              key={item.origin.id}
              onClick={() => handleItemClick(item.origin.id)}
              onMouseEnter={() => handleItemHover(item.origin.id)}
              onMouseLeave={() => handleItemHover(null)}
              className={`group relative pl-10 pr-3 py-3 rounded-xl bg-coffee-bg/50 hover:bg-coffee-bg/80 transition-all duration-300 cursor-pointer ${
                isSelected
                  ? 'ring-2 ring-offset-1 ring-offset-coffee-card'
                  : ''
              } ${
                isOOB
                  ? 'border border-amber-500/70 animate-pulse'
                  : isSelected
                    ? 'border border-coffee-text/30'
                    : 'border border-transparent hover:border-coffee-border'
              }`}
              style={isSelected ? { borderColor: item.origin.color, boxShadow: `0 0 0 2px ${item.origin.color}` } : {}}
            >
              <div
                className={`absolute left-3 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                  index === 0
                    ? 'bg-gradient-to-br from-amber-400 to-amber-600 text-amber-900'
                    : index === 1
                      ? 'bg-gradient-to-br from-slate-300 to-slate-500 text-slate-800'
                      : index === 2
                        ? 'bg-gradient-to-br from-orange-400 to-orange-600 text-orange-900'
                        : 'bg-coffee-border text-coffee-text/70'
                }`}
              >
                {index + 1}
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <div className="font-semibold text-coffee-text text-sm flex items-center gap-2">
                    <span
                      className="w-2 h-2 rounded-full"
                      style={{ backgroundColor: item.origin.color }}
                    />
                    {item.origin.name}
                    {isOOB && (
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-400">
                        瓒婄晫
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-coffee-text/50 mt-0.5">
                    {item.origin.standardTemp}鈩?路 {item.origin.standardTime}s
                  </div>
                </div>

                <div className="text-right">
                  <div
                    className={`text-lg font-bold ${isOOB ? 'text-amber-400' : ''}`}
                    style={!isOOB ? { color: item.origin.color } : {}}
                  >
                    {item.peakFlavor.toFixed(1)}
                  </div>
                  <div className="text-xs text-coffee-text/50">
                    宄板€?{item.peakTime}s
                  </div>
                </div>
              </div>

              <div className="mt-2 h-1.5 bg-coffee-border/50 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{
                    width: `${item.peakFlavor}%`,
                    backgroundColor: isOOB ? '#f59e0b' : item.origin.color,
                  }}
                />
              </div>

              {item.prediction && (
                <div className="mt-2 pt-2 border-t border-coffee-border/50 flex items-center justify-between text-xs">
                  <span className="text-coffee-text/50">褰撳墠棰勬祴</span>
                  <span
                    className={`font-semibold ${isOOB ? 'text-amber-400' : ''}`}
                    style={!isOOB ? { color: item.origin.color } : {}}
                  >
                    {item.prediction.predictedFlavor.toFixed(1)} 椋庡懗
                  </span>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
