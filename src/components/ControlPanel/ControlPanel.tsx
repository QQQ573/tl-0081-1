import { Clock, RotateCcw, Minus, Plus, Info } from 'lucide-react';
import { useLabStore } from '@/store/useLabStore';
import { usePredictions } from '@/hooks/useLabData';
import { getOriginById } from '@/data/mockData';

export default function ControlPanel() {
  const controlPoints = useLabStore((s) => s.controlPoints);
  const extendAllByFive = useLabStore((s) => s.extendAllByFive);
  const shortenAllByFive = useLabStore((s) => s.shortenAllByFive);
  const resetControlPoints = useLabStore((s) => s.resetControlPoints);
  const predictions = usePredictions();
  const controlPointMap = new Map(Object.entries(controlPoints));

  return (
    <div className="bg-coffee-card rounded-2xl p-5 border border-coffee-border shadow-xl">
      <div className="flex items-center gap-2 mb-5">
        <div className="w-8 h-8 rounded-lg bg-blue-500/20 flex items-center justify-center">
          <Clock className="w-4 h-4 text-blue-400" />
        </div>
        <h3 className="text-lg font-bold text-coffee-text font-serif">
          萃取控制
        </h3>
      </div>

      <div className="flex gap-2 mb-5">
        <button
          onClick={shortenAllByFive}
          className="flex-1 py-2.5 px-3 rounded-xl bg-coffee-bg hover:bg-coffee-border/30 text-coffee-text font-medium transition-all flex items-center justify-center gap-2 border border-coffee-border/50 hover:border-coffee-border"
        >
          <Minus className="w-4 h-4" />
          -5秒
        </button>
        <button
          onClick={extendAllByFive}
          className="flex-1 py-2.5 px-3 rounded-xl bg-coffee-bg hover:bg-coffee-border/30 text-coffee-text font-medium transition-all flex items-center justify-center gap-2 border border-coffee-border/50 hover:border-coffee-border"
        >
          <Plus className="w-4 h-4" />
          +5秒
        </button>
        <button
          onClick={resetControlPoints}
          className="py-2.5 px-3 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-400 font-medium transition-all flex items-center gap-2 border border-amber-500/30"
        >
          <RotateCcw className="w-4 h-4" />
          重置
        </button>
      </div>

      <div className="space-y-3 mb-5">
        {predictions.map((pred) => {
          const origin = getOriginById(pred.originId);
          if (!origin) return null;
          const offset = controlPointMap.get(pred.originId) || 0;

          return (
            <div
              key={pred.originId}
              className="p-3 rounded-xl bg-coffee-bg/50 border border-coffee-border/50"
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <span
                    className="w-2.5 h-2.5 rounded-full"
                    style={{ backgroundColor: origin.color }}
                  />
                  <span className="font-medium text-coffee-text text-sm">
                    {origin.name}
                  </span>
                </div>
                <span
                  className="text-xs font-bold px-2 py-0.5 rounded-full"
                  style={{
                    backgroundColor: `${origin.color}20`,
                    color: origin.color,
                  }}
                >
                  {offset > 0 ? '+' : ''}
                  {offset.toFixed(0)}秒
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2 text-center">
                <div>
                  <div className="text-coffee-text/50 text-xs">时长</div>
                  <div className="text-coffee-text font-semibold text-sm">
                    {pred.predictedTime.toFixed(0)}s
                  </div>
                </div>
                <div>
                  <div className="text-coffee-text/50 text-xs">风味</div>
                  <div
                    className="font-bold text-sm"
                    style={{ color: origin.color }}
                  >
                    {pred.predictedFlavor.toFixed(1)}
                  </div>
                </div>
                <div>
                  <div className="text-coffee-text/50 text-xs">苦度</div>
                  <div className="text-coffee-text font-semibold text-sm">
                    {pred.predictedBitterness.toFixed(1)}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="p-3 rounded-xl bg-blue-500/10 border border-blue-500/20">
        <div className="flex items-start gap-2">
          <Info className="w-4 h-4 text-blue-400 mt-0.5 flex-shrink-0" />
          <div className="text-xs text-coffee-text/70 leading-relaxed">
            <p className="font-medium text-blue-400 mb-1">线性插值预测</p>
            <p>
              拖拽曲线上的控制点调整萃取时长，系统会基于历史数据进行线性插值，实时预测风味指数和苦度变化。
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
