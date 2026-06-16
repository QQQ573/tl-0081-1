import { useMemo, useRef, useState, useCallback, useEffect } from 'react';
import type { ChartDimensions } from '@/types';
import { generateSmoothPath, generateAreaPath, linearInterpolate } from '@/utils/interpolation';
import { useLabStore } from '@/store/useLabStore';
import { useVisibleOrigins } from '@/hooks/useLabData';

const DEFAULT_DIMENSIONS: ChartDimensions = {
  width: 800,
  height: 480,
  margin: { top: 30, right: 30, bottom: 50, left: 60 },
};

interface ExtractionChartProps {
  className?: string;
}

export default function ExtractionChart({ className }: ExtractionChartProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [dimensions, setDimensions] = useState(DEFAULT_DIMENSIONS);
  const [dragging, setDragging] = useState<string | null>(null);
  const [hoveredOrigin, setHoveredOrigin] = useState<string | null>(null);

  const origins = useLabStore((s) => s.origins);
  const visibleOriginIds = useLabStore((s) => s.visibleOriginIds);
  const controlPoints = useLabStore((s) => s.controlPoints);
  const setControlPointOffset = useLabStore((s) => s.setControlPointOffset);
  const timeRange = useLabStore((s) => s.timeRange);
  const valueRange = useLabStore((s) => s.valueRange);

  const visibleOrigins = useVisibleOrigins();

  const innerWidth = dimensions.width - dimensions.margin.left - dimensions.margin.right;
  const innerHeight = dimensions.height - dimensions.margin.top - dimensions.margin.bottom;

  const xScale = useCallback(
    (time: number) => {
      const ratio = (time - timeRange.min) / (timeRange.max - timeRange.min);
      return dimensions.margin.left + ratio * innerWidth;
    },
    [timeRange, innerWidth, dimensions.margin.left]
  );

  const yScale = useCallback(
    (value: number) => {
      const ratio = (value - valueRange.min) / (valueRange.max - valueRange.min);
      return dimensions.margin.top + (1 - ratio) * innerHeight;
    },
    [valueRange, innerHeight, dimensions.margin.top]
  );

  const invertX = useCallback(
    (x: number) => {
      const ratio = (x - dimensions.margin.left) / innerWidth;
      return timeRange.min + ratio * (timeRange.max - timeRange.min);
    },
    [timeRange, innerWidth, dimensions.margin.left]
  );

  const handleMouseDown = useCallback((originId: string) => {
    setDragging(originId);
  }, []);

  const handleMouseMove = useCallback(
    (e: React.MouseEvent<SVGSVGElement>) => {
      if (!dragging || !svgRef.current) return;

      const rect = svgRef.current.getBoundingClientRect();
      const scaleX = dimensions.width / rect.width;
      const x = (e.clientX - rect.left) * scaleX;

      const newTime = invertX(x);
      const origin = origins.find((o) => o.id === dragging);
      if (!origin) return;

      const offset = newTime - origin.standardTime;
      const clampedOffset = Math.max(-30, Math.min(60, offset));
      setControlPointOffset(dragging, clampedOffset);
    },
    [dragging, dimensions.width, invertX, origins, setControlPointOffset]
  );

  const handleMouseUp = useCallback(() => {
    setDragging(null);
  }, []);

  useEffect(() => {
    const handleGlobalMouseUp = () => setDragging(null);
    window.addEventListener('mouseup', handleGlobalMouseUp);
    return () => window.removeEventListener('mouseup', handleGlobalMouseUp);
  }, []);

  const xTicks = useMemo(() => {
    const ticks: number[] = [];
    const step = 15;
    for (let t = Math.ceil(timeRange.min / step) * step; t <= timeRange.max; t += step) {
      ticks.push(t);
    }
    return ticks;
  }, [timeRange]);

  const yTicks = useMemo(() => {
    const ticks: number[] = [];
    const step = 20;
    for (let v = Math.ceil(valueRange.min / step) * step; v <= valueRange.max; v += step) {
      ticks.push(v);
    }
    return ticks;
  }, [valueRange]);

  return (
    <div className={`relative ${className || ''}`}>
      <svg
        ref={svgRef}
        viewBox={`0 0 ${dimensions.width} ${dimensions.height}`}
        className="w-full h-auto select-none cursor-crosshair"
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
      >
        <defs>
          {visibleOrigins.map((origin) => (
            <linearGradient
              key={`grad-${origin.id}`}
              id={`area-gradient-${origin.id}`}
              x1="0%"
              y1="0%"
              x2="0%"
              y2="100%"
            >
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
        </defs>

        {yTicks.map((tick) => (
          <line
            key={`y-grid-${tick}`}
            x1={dimensions.margin.left}
            y1={yScale(tick)}
            x2={dimensions.width - dimensions.margin.right}
            y2={yScale(tick)}
            stroke="rgba(245, 230, 211, 0.1)"
            strokeDasharray="4 4"
          />
        ))}

        {xTicks.map((tick) => (
          <line
            key={`x-grid-${tick}`}
            x1={xScale(tick)}
            y1={dimensions.margin.top}
            x2={xScale(tick)}
            y2={dimensions.height - dimensions.margin.bottom}
            stroke="rgba(245, 230, 211, 0.08)"
            strokeDasharray="4 4"
          />
        ))}

        <line
          x1={dimensions.margin.left}
          y1={dimensions.height - dimensions.margin.bottom}
          x2={dimensions.width - dimensions.margin.right}
          y2={dimensions.height - dimensions.margin.bottom}
          stroke="rgba(245, 230, 211, 0.3)"
          strokeWidth="1"
        />
        <line
          x1={dimensions.margin.left}
          y1={dimensions.margin.top}
          x2={dimensions.margin.left}
          y2={dimensions.height - dimensions.margin.bottom}
          stroke="rgba(245, 230, 211, 0.3)"
          strokeWidth="1"
        />

        {yTicks.map((tick) => (
          <text
            key={`y-label-${tick}`}
            x={dimensions.margin.left - 12}
            y={yScale(tick)}
            textAnchor="end"
            dominantBaseline="middle"
            fill="rgba(245, 230, 211, 0.6)"
            fontSize="12"
            fontFamily="Inter, sans-serif"
          >
            {tick}
          </text>
        ))}

        {xTicks.map((tick) => (
          <text
            key={`x-label-${tick}`}
            x={xScale(tick)}
            y={dimensions.height - dimensions.margin.bottom + 20}
            textAnchor="middle"
            fill="rgba(245, 230, 211, 0.6)"
            fontSize="12"
            fontFamily="Inter, sans-serif"
          >
            {tick}s
          </text>
        ))}

        <text
          x={dimensions.width / 2}
          y={dimensions.height - 12}
          textAnchor="middle"
          fill="rgba(245, 230, 211, 0.8)"
          fontSize="13"
          fontWeight="500"
          fontFamily="Inter, sans-serif"
        >
          萃取时长（秒）
        </text>

        <text
          x={16}
          y={dimensions.height / 2}
          textAnchor="middle"
          fill="rgba(245, 230, 211, 0.8)"
          fontSize="13"
          fontWeight="500"
          transform={`rotate(-90, 16, ${dimensions.height / 2})`}
          fontFamily="Inter, sans-serif"
        >
          风味指数
        </text>

        {visibleOrigins.map((origin) => {
          const areaPath = generateAreaPath(
            origin.points,
            xScale,
            yScale,
            dimensions.height - dimensions.margin.bottom
          );
          return (
            <path
              key={`area-${origin.id}`}
              d={areaPath}
              fill={`url(#area-gradient-${origin.id})`}
              style={{
                opacity: hoveredOrigin === origin.id ? 1 : 0.6,
                transition: 'opacity 0.3s ease',
              }}
            />
          );
        })}

        {visibleOrigins.map((origin) => {
          const linePath = generateSmoothPath(origin.points, xScale, yScale);
          return (
            <path
              key={`line-${origin.id}`}
              d={linePath}
              fill="none"
              stroke={origin.color}
              strokeWidth={hoveredOrigin === origin.id ? 3 : 2}
              strokeLinecap="round"
              strokeLinejoin="round"
              style={{ transition: 'stroke-width 0.3s ease' }}
            />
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

          return (
            <g key={`ctrl-${originId}`}>
              <line
                x1={cx}
                y1={dimensions.height - dimensions.margin.bottom}
                x2={cx}
                y2={cy}
                stroke={origin.color}
                strokeWidth="1"
                strokeDasharray="4 4"
                opacity="0.6"
              />

              <circle
                cx={cx}
                cy={cy}
                r={isDragging ? 14 : 10}
                fill={origin.color}
                filter="url(#glow)"
                style={{
                  cursor: 'grab',
                  transition: 'r 0.2s ease',
                }}
                onMouseDown={() => handleMouseDown(originId)}
                onMouseEnter={() => setHoveredOrigin(originId)}
                onMouseLeave={() => setHoveredOrigin(null)}
              />

              <circle
                cx={cx}
                cy={cy}
                r="5"
                fill="white"
                opacity="0.9"
                style={{ pointerEvents: 'none' }}
              />

              <g style={{ pointerEvents: 'none' }}>
                <rect
                  x={cx + 16}
                  y={cy - 32}
                  width="120"
                  height="52"
                  rx="6"
                  fill="rgba(44, 24, 16, 0.95)"
                  stroke={origin.color}
                  strokeWidth="1"
                />
                <text
                  x={cx + 24}
                  y={cy - 18}
                  fill="#F5E6D3"
                  fontSize="11"
                  fontWeight="600"
                  fontFamily="Inter, sans-serif"
                >
                  {origin.name}
                </text>
                <text
                  x={cx + 24}
                  y={cy - 2}
                  fill={origin.color}
                  fontSize="12"
                  fontWeight="700"
                  fontFamily="Inter, sans-serif"
                >
                  {result.flavorIndex.toFixed(1)} 风味
                </text>
                <text
                  x={cx + 24}
                  y={cy + 12}
                  fill="rgba(245, 230, 211, 0.7)"
                  fontSize="11"
                  fontFamily="Inter, sans-serif"
                >
                  {targetTime.toFixed(0)}秒 · {result.bitterness.toFixed(1)}苦度
                </text>
              </g>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
