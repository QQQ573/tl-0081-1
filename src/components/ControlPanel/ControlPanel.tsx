import { Clock, RotateCcw, Minus, Plus, Info, Eye, EyeOff } from 'lucide-react';
import { useLabStore } from '@/store/useLabStore';
import { usePredictions, useOutOfBoundsIds } from '@/hooks/useLabData';
import { getOriginById } from '@/data/mockData';
import { SAFETY_BAND } from '@/types';

export default function ControlPanel() {
  const controlPoints = useLabStore((s) => s.controlPoints);
  const extendAllByFive = useLabStore((s) => s.extendAllByFive);
  const shortenAllByFive = useLabStore((s) => s.shortenAllByFive);
  const resetControlPoints = useLabStore((s) => s.resetControlPoints);
  const showBitternessAxis = useLabStore((s) => s.showBitternessAxis);
  const toggleBitternessAxis = useLabStore((s) => s.toggleBitternessAxis);
  const predictions = usePredictions();
  const outOfBoundsIds = useOutOfBoundsIds();
  const controlPointMap = new Map(Object.entries(controlPoints));

  return (
    <div className="bg-coffee-card rounded-2xl p-5 border border-coffee-border shadow-xl">
      <div className="flex items-center gap-2 mb-5">
        <div className="w-8 h-8 rounded-lg bg-blue-500/20 flex items-center justify-center">
          <Clock className="w-4 h-4 text-blue-400" />
        </div>
        <h3 className="text-lg font-bold text-coffee-text font-serif">
          钀冨彇鎺у埗
        </h3>
      </div>

      <div className="flex gap-2 mb-4">
        <button
          onClick={shortenAllByFive}
          className="flex-1 py-2.5 px-3 rounded-xl bg-coffee-bg hover:bg-coffee-border/30 text-coffee-text font-medium transition-all flex items-center justify-center gap-2 border border-coffee-border/50 hover:border-coffee-border"
        >
          <Minus className="w-4 h-4" />
          -5绉?
        </button>
        <button
          onClick={extendAllByFive}
          className="flex-1 py-2.5 px-3 rounded-xl bg-coffee-bg hover:bg-coffee-border/30 text-coffee-text font-medium transition-all flex items-center justify-center gap-2 border border-coffee-border/50 hover:border-coffee-border"
        >
          <Plus className="w-4 h-4" />
          +5绉?
        </button>
        <button
          onClick={resetControlPoints}
          className="py-2.5 px-3 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-400 font-medium transition-all flex items-center gap-2 border border-amber-500/30"
        >
          <RotateCcw className="w-4 h-4" />
          閲嶇疆
        </button>
      </div>

      <button
        onClick={toggleBitternessAxis}
        className={`w-full mb-4 py-2.5 px-3 rounded-xl font-medium transition-all flex items-center justify-center gap-2 border ${
          showBitternessAxis
            ? 'bg-purple-500/20 text-purple-400 border-purple-500/30'
            : 'bg-coffee-bg text-coffee-text/60 border-coffee-border/50 hover:border-coffee-border'
        }`}
      >
        {showBitternessAxis ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
        鑻﹀害鍓酱 {showBitternessAxis ? '寮€' : '鍏?}
      </button>

      <div className="space-y-3 mb-4">
        {predictions.map((pred) => {
          const origin = getOriginById(pred.originId);
          if (!origin) return null;
          const offset = controlPointMap.get(pred.originId) || 0;
          const isOOB = outOfBoundsIds.has(pred.originId);

          return (
            <div
              key={pred.originId}
              className={`p-3 rounded-xl bg-coffee-bg/50 border transition-all ${
                isOOB ? 'border-amber-500/70 animate-pulse' : 'border-coffee-border/50'
              }`}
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
                  {isOOB && (
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-400">
                      瓒婄晫
                    </span>
                  )}
                </div>
                <span
                  className="text-xs font-bold px-2 py-0.5 rounded-full"
                  style={{
                    backgroundColor: `${origin.color}20`,
                    color: origin.color,
                  }}
                >
                  {offset > 0 ? '+' : ''}
                  {offset.toFixed(0)}绉?
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2 text-center">
                <div>
                  <div className="text-coffee-text/50 text-xs">鏃堕暱</div>
                  <div className="text-coffee-text font-semibold text-sm">
                    {pred.predictedTime.toFixed(0)}s
                  </div>
                </div>
                <div>
                  <div className="text-coffee-text/50 text-xs">椋庡懗</div>
                  <div
                    className={`font-bold text-sm ${isOOB ? 'text-amber-400' : ''}`}
                    style={!isOOB ? { color: origin.color } : {}}
                  >
                    {pred.predictedFlavor.toFixed(1)}
                  </div>
                </div>
                <div>
                  <div className="text-coffee-text/50 text-xs">鑻﹀害</div>
                  <div className="text-coffee-text font-semibold text-sm">
                    {pred.predictedBitterness.toFixed(1)}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="p-3 rounded-xl bg-green-500/10 border border-green-500/20 mb-3">
        <div className="flex items-start gap-2">
          <Info className="w-4 h-4 text-green-400 mt-0.5 flex-shrink-0" />
          <div className="text-xs text-coffee-text/70 leading-relaxed">
            <p className="font-medium text-green-400 mb-1">椋庡懗瀹夊叏甯?{SAFETY_BAND.min}鈥搟SAFETY_BAND.max}</p>
            <p>
              缁胯壊鍖哄煙涓哄畨鍏ㄩ鍛冲尯闂淬€傞娴嬪€兼垨绐楀彛宄板€艰秴鍑烘鑼冨洿鏃讹紝瀵瑰簲鍗＄墖涓庢鍗曢」浼?amber 鑴夊啿璀︾ず銆?
            </p>
          </div>
        </div>
      </div>

      <div className="p-3 rounded-xl bg-blue-500/10 border border-blue-500/20">
        <div className="flex items-start gap-2">
          <Info className="w-4 h-4 text-blue-400 mt-0.5 flex-shrink-0" />
          <div className="text-xs text-coffee-text/70 leading-relaxed">
            <p className="font-medium text-blue-400 mb-1">绾挎€ф彃鍊奸娴?/p>
            <p>
              鎷栨嫿鏇茬嚎涓婄殑鎺у埗鐐硅皟鏁磋悆鍙栨椂闀匡紝绯荤粺浼氬熀浜庡巻鍙叉暟鎹繘琛岀嚎鎬ф彃鍊硷紝瀹炴椂棰勬祴椋庡懗鎸囨暟鍜岃嫤搴﹀彉鍖栥€?
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
