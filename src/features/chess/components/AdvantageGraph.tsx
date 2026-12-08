import React from 'react';
import type { PlyAnalysis } from '../engine/stockfishService';

interface AdvantageGraphProps {
  plies: PlyAnalysis[];
  activePly: number;
  onSelectPly: (ply: number) => void;
}

const DOT_COLORS: Record<string, string> = {
  blunder: '#EF4444',
  mistake: '#F97316',
  inaccuracy: '#F59E0B',
};

export const AdvantageGraph: React.FC<AdvantageGraphProps> = ({
  plies,
  activePly,
  onSelectPly,
}) => {
  if (plies.length === 0) return null;

  const width = 320;
  const height = 84;
  const padX = 6;
  const padY = 6;
  const innerW = width - padX * 2;
  const innerH = height - padY * 2;
  const midY = padY + innerH / 2;

  const points = [
    { ply: 0, cp: plies[0].evalBeforeCp, classification: 'good' as const },
    ...plies.map((p) => ({
      ply: p.ply,
      cp: p.evalAfterCp,
      classification: p.classification,
    })),
  ];

  const toX = (idx: number) =>
    padX + (points.length <= 1 ? 0 : (idx / (points.length - 1)) * innerW);

  // Clamp graph vertically to [-600, +600] cp so moderate advantages are clearly visible
  const toY = (cp: number) => {
    const clamped = Math.max(-600, Math.min(600, cp));
    return midY - (clamped / 600) * (innerH / 2);
  };

  const linePath = points
    .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${toX(i).toFixed(1)} ${toY(pt.cp).toFixed(1)}`)
    .join(' ');

  const areaPath = `${linePath} L ${toX(points.length - 1).toFixed(1)} ${midY.toFixed(1)} L ${toX(0).toFixed(1)} ${midY.toFixed(1)} Z`;

  const activeIdx = Math.max(0, Math.min(points.length - 1, activePly));

  return (
    <div className="rounded border border-subtle bg-elevated p-2">
      <div className="flex items-center justify-between text-[10px] text-muted mb-1">
        <span>Biểu đồ Lợi thế (Advantage Graph)</span>
        <span className="font-mono-tabular">Click để nhảy tới nước đi</span>
      </div>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-20 cursor-pointer overflow-visible"
        onClick={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          const relX = (e.clientX - rect.left) / rect.width;
          const idx = Math.round(relX * (points.length - 1));
          const clamped = Math.max(0, Math.min(points.length - 1, idx));
          onSelectPly(points[clamped].ply);
        }}
      >
        {/* Background halves */}
        <rect x={padX} y={padY} width={innerW} height={innerH / 2} fill="rgba(255,255,255,0.04)" />
        <rect x={padX} y={midY} width={innerW} height={innerH / 2} fill="rgba(0,0,0,0.18)" />
        {/* Zero line */}
        <line
          x1={padX}
          y1={midY}
          x2={width - padX}
          y2={midY}
          stroke="rgba(255,255,255,0.16)"
          strokeDasharray="3 3"
          strokeWidth="1"
        />

        {/* Area & Line */}
        <path d={areaPath} fill="rgba(129, 182, 76, 0.22)" />
        <path d={linePath} fill="none" stroke="#81B64C" strokeWidth="1.6" />

        {/* Mistake/Blunder highlight dots */}
        {points.map((pt, idx) => {
          const color = DOT_COLORS[pt.classification];
          if (!color) return null;
          return (
            <circle
              key={pt.ply}
              cx={toX(idx)}
              cy={toY(pt.cp)}
              r="2.6"
              fill={color}
              stroke="#0F1115"
              strokeWidth="0.8"
            />
          );
        })}

        {/* Active ply marker */}
        <line
          x1={toX(activeIdx)}
          y1={padY}
          x2={toX(activeIdx)}
          y2={height - padY}
          stroke="#E6E8EC"
          strokeWidth="1"
          opacity="0.7"
        />
        <circle
          cx={toX(activeIdx)}
          cy={toY(points[activeIdx].cp)}
          r="3.2"
          fill="#E6E8EC"
          stroke="#0F1115"
          strokeWidth="1"
        />
      </svg>
    </div>
  );
};
