import { Award } from 'lucide-react';
import { useTopFlavors } from '@/hooks/useLabData';

export default function FlavorRanking() {
  const topFlavors = useTopFlavors();

  return (
    <div className="bg-coffee-card rounded-2xl p-5 border border-coffee-border shadow-xl">
      <div className="flex items-center gap-2 mb-5">
        <div className="w-8 h-8 rounded-lg bg-amber-500/20 flex items-center justify-center">
          <Award className="w-4 h-4 text-amber-400" />
        </div>
        <h3 className="text-lg font-bold text-coffee-text font-serif">
          产地风味榜
        </h3>
        <span className="text-xs text-coffee-text/50 ml-auto">Top 5</span>
      </div>

      <div className="space-y-3">
        {topFlavors.map((item, index) => (
          <div
            key={item.origin.id}
            className="group relative pl-10 pr-3 py-3 rounded-xl bg-coffee-bg/50 hover:bg-coffee-bg/80 transition-all duration-300 border border-transparent hover:border-coffee-border"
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
                </div>
                <div className="text-xs text-coffee-text/50 mt-0.5">
                  {item.origin.standardTemp}℃ · {item.origin.standardTime}s
                </div>
              </div>

              <div className="text-right">
                <div
                  className="text-lg font-bold"
                  style={{ color: item.origin.color }}
                >
                  {item.peakFlavor.toFixed(1)}
                </div>
                <div className="text-xs text-coffee-text/50">
                  峰值 {item.peakTime}s
                </div>
              </div>
            </div>

            <div className="mt-2 h-1.5 bg-coffee-border/50 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{
                  width: `${item.peakFlavor}%`,
                  backgroundColor: item.origin.color,
                }}
              />
            </div>

            {item.prediction && (
              <div className="mt-2 pt-2 border-t border-coffee-border/50 flex items-center justify-between text-xs">
                <span className="text-coffee-text/50">当前预测</span>
                <span className="font-semibold" style={{ color: item.origin.color }}>
                  {item.prediction.predictedFlavor.toFixed(1)} 风味
                </span>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
