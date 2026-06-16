import { useMemo, useRef, useState, useCallback, useEffect } from 'react';
import type { ChartDimensions } from '@/types';
import { SAFETY_BAND } from '@/types';
import { generateSmoothPath, generateAreaPath, linearInterpolate } from '@/utils/interpolation';
import { useLabStore } from '@/store/useLabStore';
import { useVisibleOrigins, useOutOfBoundsCount, useOutOfBoundsIds } from '@/hooks/useLabData';

const CHART_DIM: ChartDimensions = {
  width: 840,
  height: 480,
  margin: { top: 30, right: 60, bottom: 50, left: 60 },
};

const BRUSH_HEIGHT = 32;
const BRUSH_GAP = 8;

interface ExtractionChartProps {
  className?: string;
}

export default function ExtractionChart({ className }: ExtractionChartProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [dragging, setDragging] = useState<string | null>(null);
  const [brushDrag, setBrushDrag] = useState<'left' | 'right' | 'move' | null>(null);
  const [brushDragStart, setBrushDragStart] = useState<{ x: number; min: number; max: number } | null>(null);
  const [hoveredOrigin, setHoveredOrigin] = useState<string | null>(null);

  const origins = useLabStore((s) => s.origins);
  const visibleOriginIds = useLabStore((s) => s.visibleOriginIds);
  const controlPoints = useLabStore((s) => s.controlPoints);
  const setControlPointOffset = useLabStore((s) => s.setControlPointOffset);
  const timeRange = useLabStore((s) => s.timeRange);
  const valueRange = useLabStore((s) => s.valueRange);
  const brushRange = useLabStore((s) => s.brushRange);
  const setBrushRange = useLabStore((s) => s.setBrushRange);
  const showBitternessAxis = useLabStore((s) => s.showBitternessAxis);
  const selectedRankOriginId = useLabStore((s) => s.selectedRankOriginId);
  const hoveredRankOriginId = useLabStore((s) => s.hoveredRankOriginId);

  const visibleOrigins = useVisibleOrigins();
  const outOfBoundsCount = useOutOfBoundsCount();
  const outOfBoundsIds = useOutOfBoundsIds();

  const chartH = CHART_DIM.height - CHART_DIM.margin.top - CHART_DIM.margin.bottom;
  const chartW = CHART_DIM.width - CHART_DIM.margin.left - CHART_DIM.margin.right;

  const totalH = CHART_DIM.height + BRUSH_GAP + BRUSH_HEIGHT;

  const xScale = useCallback(
    (time: number) => CHART_DIM.margin.left + ((time - timeRange.min) / (timeRange.max - timeRange.min)) * chartW,
    [timeRange, chartW]
  );

  const yScale = useCallback(
    (value: number) => CHART_DIM.margin.top + (1 - (value - valueRange.min) / (valueRange.max - valueRange.min)) * chartH,
    [valueRange, chartH]
  );

  const invertX = useCallback(
    (x: number) => timeRange.min + ((x - CHART_DIM.margin.left) / chartW) * (timeRange.max - timeRange.min),
    [timeRange, chartW]
  );

  const handleMouseDown = useCallback((originId: string) => {
    setDragging(originId);
  }, []);

  const handleMouseMove = useCallback(
    (e: React.MouseEvent<SVGSVGElement>) => {
      if (!svgRef.current) return;
      const rect = svgRef.current.getBoundingClientRect();
      const scaleX = CHART_DIM.width / rect.width;
      const x = (e.clientX - rect.left) * scaleX;

      if (dragging) {
        const newTime = invertX(x);
        const origin = origins.find((o) => o.id === dragging);
        if (!origin) return;
        const offset = newTime - origin.standardTime;
        setControlPointOffset(dragging, Math.max(-30, Math.min(60, offset)));
        return;
      }

      if (brushDrag && brushDragStart) {
        const dx = x - brushDragStart.x;
        const dt = (dx / chartW) * (timeRange.max - timeRange.min);
        const MIN_SPAN = 10;

        if (brushDrag === 'left') {
          const newMin = Math.max(timeRange.min, Math.min(brushDragStart.max - MIN_SPAN, brushDragStart.min + dt));
          setBrushRange({ min: newMin, max: brushDragStart.max });
        } else if (brushDrag === 'right') {
          const newMax = Math.min(timeRange.max, Math.max(brushDragStart.min + MIN_SPAN, brushDragStart.max + dt));
          setBrushRange({ min: brushDragStart.min, max: newMax });
        } else if (brushDrag === 'move') {
          const span = brushDragStart.max - brushDragStart.min;
          let newMin = brushDragStart.min + dt;
          let newMax = brushDragStart.max + dt;
          if (newMin < timeRange.min) { newMin = timeRange.min; newMax = newMin + span; }
          if (newMax > timeRange.max) { newMax = timeRange.max; newMin = newMax - span; }
          setBrushRange({ min: newMin, max: newMax });
        }
      }
    },
    [dragging, brushDrag, brushDragStart, invertX, origins, setControlPointOffset, chartW, timeRange, setBrushRange]
  );

  const handleMouseUp = useCallback(() => {
    setDragging(null);
    setBrushDrag(null);
    setBrushDragStart(null);
  }, []);

  useEffect(() => {
    const up = () => { setDragging(null); setBrushDrag(null); setBrushDragStart(null); };
    window.addEventListener('mouseup', up);
    return () => window.removeEventListener('mouseup', up);
  }, []);

  const xTicks = useMemo(() => {
    const ticks: number[] = [];
    for (let t = Math.ceil(timeRange.min / 15) * 15; t <= timeRange.max; t += 15) ticks.push(t);
    return ticks;
  }, [timeRange]);

  const yTicks = useMemo(() => {
    const ticks: number[] = [];
    for (let v = Math.ceil(valueRange.min / 20) * 20; v <= valueRange.max; v += 20) ticks.push(v);
    return ticks;
  }, [valueRange]);

  const brushY = CHART_DIM.height + BRUSH_GAP;
  const brushInnerX = CHART_DIM.margin.left;
  const brushInnerW = chartW;

  const brushLeftX = xScale(brushRange.min);
  const brushRightX = xScale(brushRange.max);

  return (
    <div className={`relative ${className || ''}`}>
      <svg
        ref={svgRef}
        viewBox={`0 0 ${CHART_DIM.width} ${totalH}`}
        className="w-full h-auto select-none cursor-crosshair"
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
      >
        <defs>
          {visibleOrigins.map((origin) => (
            <linearGradient key={`grad-${origin.id}`} id={`area-gradient-${origin.id}`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor={origin.color} stopOpacity="0.4" />
              <stop offset="100%" stopColor={origin.color} stopOpacity="0.02" />
            </linearGradient>
          ))}
          <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="3" result="coloredBlur" />
            <feMerge>
              <feMergeNode in="coloredBlur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <filter id="pulse-glow" x="-100%" y="-100%" width="300%" height="300%">
            <feGaussianBlur stdDeviation="6" result="coloredBlur" />
            <feMerge>
              <feMergeNode in="coloredBlur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {yTicks.map((tick) => (
          <line key={`yg-${tick}`} x1={CHART_DIM.margin.left} y1={yScale(tick)} x2={CHART_DIM.width - CHART_DIM.margin.right} y2={yScale(tick)} stroke="rgba(245,230,211,0.1)" strokeDasharray="4 4" />
        ))}
        {xTicks.map((tick) => (
          <line key={`xg-${tick}`} x1={xScale(tick)} y1={CHART_DIM.margin.top} x2={xScale(tick)} y2={CHART_DIM.height - CHART_DIM.margin.bottom} stroke="rgba(245,230,211,0.08)" strokeDasharray="4 4" />
        ))}

        <line x1={CHART_DIM.margin.left} y1={CHART_DIM.height - CHART_DIM.margin.bottom} x2={CHART_DIM.width - CHART_DIM.margin.right} y2={CHART_DIM.height - CHART_DIM.margin.bottom} stroke="rgba(245,230,211,0.3)" />
        <line x1={CHART_DIM.margin.left} y1={CHART_DIM.margin.top} x2={CHART_DIM.margin.left} y2={CHART_DIM.height - CHART_DIM.margin.bottom} stroke="rgba(245,230,211,0.3)" />

        <rect
          x={CHART_DIM.margin.left}
          y={yScale(SAFETY_BAND.max)}
          width={chartW}
          height={yScale(SAFETY_BAND.min) - yScale(SAFETY_BAND.max)}
          fill="rgba(34,197,94,0.08)"
          stroke="rgba(34,197,94,0.3)"
          strokeWidth="1"
          strokeDasharray="6 3"
          rx="2"
        />
        <text x={CHART_DIM.margin.left + 6} y={yScale(SAFETY_BAND.max) + 14} fill="rgba(34,197,94,0.7)" fontSize="10" fontFamily="Inter, sans-serif">瀹夊叏甯?55鈥?2</text>

        <line x1={CHART_DIM.margin.left} y1={yScale(SAFETY_BAND.max)} x2={CHART_DIM.width - CHART_DIM.margin.right} y2={yScale(SAFETY_BAND.max)} stroke="rgba(34,197,94,0.25)" strokeDasharray="4 4" />
        <line x1={CHART_DIM.margin.left} y1={yScale(SAFETY_BAND.min)} x2={CHART_DIM.width - CHART_DIM.margin.right} y2={yScale(SAFETY_BAND.min)} stroke="rgba(34,197,94,0.25)" strokeDasharray="4 4" />

        {yTicks.map((tick) => (
          <text key={`yl-${tick}`} x={CHART_DIM.margin.left - 12} y={yScale(tick)} textAnchor="end" dominantBaseline="middle" fill="rgba(245,230,211,0.6)" fontSize="12" fontFamily="Inter, sans-serif">{tick}</text>
        ))}
        {xTicks.map((tick) => (
          <text key={`xl-${tick}`} x={xScale(tick)} y={CHART_DIM.height - CHART_DIM.margin.bottom + 20} textAnchor="middle" fill="rgba(245,230,211,0.6)" fontSize="12" fontFamily="Inter, sans-serif">{tick}s</text>
        ))}

        <text x={CHART_DIM.width / 2} y={CHART_DIM.height - 8} textAnchor="middle" fill="rgba(245,230,211,0.8)" fontSize="13" fontWeight="500" fontFamily="Inter, sans-serif">钀冨彇鏃堕暱锛堢锛?/text>
        <text x={16} y={CHART_DIM.height / 2} textAnchor="middle" fill="rgba(245,230,211,0.8)" fontSize="13" fontWeight="500" transform={`rotate(-90, 16, ${CHART_DIM.height / 2})`} fontFamily="Inter, sans-serif">椋庡懗鎸囨暟</text>

        {showBitternessAxis && (
          <>
            <line x1={CHART_DIM.width - CHART_DIM.margin.right} y1={CHART_DIM.margin.top} x2={CHART_DIM.width - CHART_DIM.margin.right} y2={CHART_DIM.height - CHART_DIM.margin.bottom} stroke="rgba(245,230,211,0.3)" />
            {yTicks.map((tick) => (
              <text key={`byl-${tick}`} x={CHART_DIM.width - CHART_DIM.margin.right + 12} y={yScale(tick)} textAnchor="start" dominantBaseline="middle" fill="rgba(245,230,211,0.5)" fontSize="11" fontFamily="Inter, sans-serif">{tick}</text>
            ))}
            <text x={CHART_DIM.width - 10} y={CHART_DIM.height / 2} textAnchor="middle" fill="rgba(245,230,211,0.6)" fontSize="12" fontWeight="500" transform={`rotate(90, ${CHART_DIM.width - 10}, ${CHART_DIM.height / 2})`} fontFamily="Inter, sans-serif">鑻﹀害</text>
          </>
        )}

        {visibleOrigins.map((origin) => {
          const areaPath = generateAreaPath(origin.points, xScale, yScale, CHART_DIM.height - CHART_DIM.margin.bottom);
          return (
            <path key={`area-${origin.id}`} d={areaPath} fill={`url(#area-gradient-${origin.id})`}
              style={{ opacity: hoveredOrigin === origin.id ? 1 : 0.6, transition: 'opacity 0.3s ease' }} />
          );
        })}

        {visibleOrigins.map((origin) => {
          const isSelected = selectedRankOriginId === origin.id;
          const isHovered = hoveredOrigin === origin.id || hoveredRankOriginId === origin.id;
          const linePath = generateSmoothPath(origin.points, xScale, yScale);
          const sw = isSelected ? 4 : isHovered ? 3 : 2;
          return (
            <path key={`line-${origin.id}`} d={linePath} fill="none" stroke={origin.color}
              strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round"
              style={{ transition: 'stroke-width 0.3s ease' }} />
          );
        })}

        {showBitternessAxis && visibleOrigins.map((origin) => {
          const bitterPath = generateSmoothPath(origin.points, xScale, yScale, 'bitterness');
          return (
            <path key={`bitter-${origin.id}`} d={bitterPath} fill="none"
              stroke={origin.color} strokeWidth="1.5" strokeDasharray="6 4"
              strokeLinecap="round" strokeLinejoin="round" opacity="0.6" />
          );
        })}

        {Object.entries(controlPoints).map(([originId, offset]) => {
          const origin = origins.find((o) => o.id === originId);
          if (!origin || !visibleOriginIds.includes(originId)) return null;

          const targetTime = origin.standardTime + offset;
          const result = linearInterpolate(origin.points, targetTime);
          const cx = xScale(targetTime);
          const cy = yScale(result.flavorIndex);
          const isDragging = dragging === originId;
          const isPulsing = hoveredRankOriginId === originId;
          const isOOB = outOfBoundsIds.has(originId);

          return (
            <g key={`ctrl-${originId}`}>
              <line x1={cx} y1={CHART_DIM.height - CHART_DIM.margin.bottom} x2={cx} y2={cy}
                stroke={origin.color} strokeWidth="1" strokeDasharray="4 4" opacity="0.6" />

              {isPulsing && (
                <circle cx={cx} cy={cy} r="18" fill="none" stroke={origin.color} strokeWidth="2" opacity="0.5">
                  <animate attributeName="r" values="14;22;14" dur="1.2s" repeatCount="indefinite" />
                  <animate attributeName="opacity" values="0.6;0.1;0.6" dur="1.2s" repeatCount="indefinite" />
                </circle>
              )}

              <circle cx={cx} cy={cy} r={isDragging ? 14 : 10} fill={origin.color}
                filter={isOOB ? 'url(#pulse-glow)' : 'url(#glow)'}
                style={{ cursor: 'grab', transition: 'r 0.2s ease' }}
                onMouseDown={() => handleMouseDown(originId)}
                onMouseEnter={() => setHoveredOrigin(originId)}
                onMouseLeave={() => setHoveredOrigin(null)} />
              <circle cx={cx} cy={cy} r="5" fill="white" opacity="0.9" style={{ pointerEvents: 'none' }} />

              <g style={{ pointerEvents: 'none' }}>
                <rect x={cx + 16} y={cy - 32} width="120" height="52" rx="6"
                  fill="rgba(44,24,16,0.95)"
                  stroke={isOOB ? '#f59e0b' : origin.color}
                  strokeWidth={isOOB ? 2 : 1} />
                <text x={cx + 24} y={cy - 18} fill="#F5E6D3" fontSize="11" fontWeight="600" fontFamily="Inter, sans-serif">{origin.name}</text>
                <text x={cx + 24} y={cy - 2} fill={origin.color} fontSize="12" fontWeight="700" fontFamily="Inter, sans-serif">{result.flavorIndex.toFixed(1)} 椋庡懗</text>
                <text x={cx + 24} y={cy + 12} fill="rgba(245,230,211,0.7)" fontSize="11" fontFamily="Inter, sans-serif">{targetTime.toFixed(0)}绉?路 {result.bitterness.toFixed(1)}鑻﹀害</text>
              </g>
            </g>
          );
        })}

        {outOfBoundsCount > 0 && (
          <g>
            <rect x={CHART_DIM.width - CHART_DIM.margin.right - 80} y={CHART_DIM.margin.top + 4} width="76" height="24" rx="12"
              fill="rgba(245,158,11,0.2)" stroke="#f59e0b" strokeWidth="1" />
            <text x={CHART_DIM.width - CHART_DIM.margin.right - 42} y={CHART_DIM.margin.top + 20}
              textAnchor="middle" fill="#f59e0b" fontSize="11" fontWeight="700" fontFamily="Inter, sans-serif">
              瓒婄晫 {outOfBoundsCount} 椤?
            </text>
          </g>
        )}

        <g>
          <rect x={brushInnerX} y={brushY} width={brushInnerW} height={BRUSH_HEIGHT} rx="4"
            fill="rgba(44,24,16,0.6)" stroke="rgba(245,230,211,0.15)" strokeWidth="1" />

          {visibleOrigins.map((origin) => {
            const miniY = (v: number) => brushY + BRUSH_HEIGHT - (v / 100) * (BRUSH_HEIGHT - 6) - 3;
            const miniX = (t: number) => brushInnerX + ((t - timeRange.min) / (timeRange.max - timeRange.min)) * brushInnerW;
            const pts = origin.points.map((p) => `${miniX(p.time).toFixed(1)},${miniY(p.flavorIndex).toFixed(1)}`).join(' ');
            return <polyline key={`mini-${origin.id}`} points={pts} fill="none" stroke={origin.color} strokeWidth="1" opacity="0.5" />;
          })}

          <rect x={brushInnerX} y={brushY} width={brushLeftX - brushInnerX} height={BRUSH_HEIGHT} rx="4"
            fill="rgba(26,15,10,0.7)" style={{ pointerEvents: 'none' }} />
          <rect x={brushRightX} y={brushY} width={brushInnerX + brushInnerW - brushRightX} height={BRUSH_HEIGHT} rx="4"
            fill="rgba(26,15,10,0.7)" style={{ pointerEvents: 'none' }} />

          <rect x={brushLeftX} y={brushY} width={brushRightX - brushLeftX} height={BRUSH_HEIGHT}
            fill="rgba(245,230,211,0.06)" stroke="rgba(245,230,211,0.4)" strokeWidth="1.5" rx="3"
            style={{ cursor: 'grab' }}
            onMouseDown={(e) => {
              const rect = svgRef.current?.getBoundingClientRect();
              if (!rect) return;
              const scaleX = CHART_DIM.width / rect.width;
              const x = (e.clientX - rect.left) * scaleX;
              setBrushDrag('move');
              setBrushDragStart({ x, min: brushRange.min, max: brushRange.max });
            }} />

          <rect x={brushLeftX - 4} y={brushY - 2} width="8" height={BRUSH_HEIGHT + 4} rx="3"
            fill="rgba(245,230,211,0.6)" style={{ cursor: 'ew-resize' }}
            onMouseDown={(e) => {
              e.stopPropagation();
              const rect = svgRef.current?.getBoundingClientRect();
              if (!rect) return;
              const scaleX = CHART_DIM.width / rect.width;
              const x = (e.clientX - rect.left) * scaleX;
              setBrushDrag('left');
              setBrushDragStart({ x, min: brushRange.min, max: brushRange.max });
            }} />

          <rect x={brushRightX - 4} y={brushY - 2} width="8" height={BRUSH_HEIGHT + 4} rx="3"
            fill="rgba(245,230,211,0.6)" style={{ cursor: 'ew-resize' }}
            onMouseDown={(e) => {
              e.stopPropagation();
              const rect = svgRef.current?.getBoundingClientRect();
              if (!rect) return;
              const scaleX = CHART_DIM.width / rect.width;
              const x = (e.clientX - rect.left) * scaleX;
              setBrushDrag('right');
              setBrushDragStart({ x, min: brushRange.min, max: brushRange.max });
            }} />

          <text x={brushLeftX + 4} y={brushY + BRUSH_HEIGHT / 2 + 4} fill="rgba(245,230,211,0.8)" fontSize="10" fontWeight="600" fontFamily="Inter, sans-serif">{brushRange.min.toFixed(0)}s</text>
          <text x={brushRightX - 4} y={brushY + BRUSH_HEIGHT / 2 + 4} textAnchor="end" fill="rgba(245,230,211,0.8)" fontSize="10" fontWeight="600" fontFamily="Inter, sans-serif">{brushRange.max.toFixed(0)}s</text>
        </g>
      </svg>
    </div>
  );
}
