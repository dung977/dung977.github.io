import React from 'react';
import { cpToWinPercent, evalToEffectiveCp, formatEvalScore } from '../engine/stockfishService';

interface EvalBarProps {
  scoreCp: number | null;
  scoreMate: number | null;
  flipped: boolean;
  loading?: boolean;
  orientation?: 'vertical' | 'horizontal';
}

export const EvalBar: React.FC<EvalBarProps> = ({
  scoreCp,
  scoreMate,
  flipped,
  loading = false,
  orientation = 'vertical',
}) => {
  const effectiveCp = evalToEffectiveCp(scoreCp, scoreMate);
  const whitePct = Math.max(4, Math.min(96, cpToWinPercent(effectiveCp)));
  const label = formatEvalScore(scoreCp, scoreMate);
  const whiteAhead = effectiveCp >= 0;

  if (orientation === 'horizontal') {
    const whiteWidthStyle = { width: `${whitePct}%` };
    return (
      <div
        className="relative flex h-4 w-full shrink-0 rounded-sm overflow-hidden border border-strong bg-[#1E2024] select-none"
        title={`Stockfish Eval: ${label}`}
      >
        {flipped ? (
          <>
            <div className="flex-1 bg-[#1E2024]" />
            <div
              className="h-full bg-[#ECEEF1] transition-[width] duration-300 ease-out"
              style={whiteWidthStyle}
            />
          </>
        ) : (
          <>
            <div
              className="h-full bg-[#ECEEF1] transition-[width] duration-300 ease-out"
              style={whiteWidthStyle}
            />
            <div className="flex-1 bg-[#1E2024]" />
          </>
        )}

        {/* Center 0.0 tick mark */}
        <div className="pointer-events-none absolute inset-y-0 left-1/2 w-[1px] bg-amber-500/60" />

        {/* Score label */}
        <div
          className={`pointer-events-none absolute inset-y-0 flex items-center px-1.5 text-[10px] font-bold font-mono-tabular leading-none ${
            whiteAhead
              ? flipped
                ? 'right-0 text-[#181A1F]'
                : 'left-0 text-[#181A1F]'
              : flipped
              ? 'left-0 text-[#ECEEF1]'
              : 'right-0 text-[#ECEEF1]'
          }`}
        >
          {loading ? '···' : label}
        </div>
      </div>
    );
  }

  // Vertical layout (desktop / tablet)
  const whiteHeightStyle = { height: `${whitePct}%` };

  return (
    <div
      className="relative flex flex-col w-7 sm:w-8 shrink-0 rounded-sm overflow-hidden border border-strong bg-[#1E2024] select-none"
      title={`Stockfish Eval: ${label}`}
    >
      {flipped ? (
        <>
          <div
            className="w-full bg-[#ECEEF1] transition-[height] duration-300 ease-out"
            style={whiteHeightStyle}
          />
          <div className="flex-1 bg-[#1E2024]" />
        </>
      ) : (
        <>
          <div className="flex-1 bg-[#1E2024]" />
          <div
            className="w-full bg-[#ECEEF1] transition-[height] duration-300 ease-out"
            style={whiteHeightStyle}
          />
        </>
      )}

      {/* Center 0.0 tick mark */}
      <div className="pointer-events-none absolute inset-x-0 top-1/2 h-[1px] bg-amber-500/50" />

      {/* Score label */}
      <div
        className={`pointer-events-none absolute inset-x-0 px-0.5 text-center text-[9px] sm:text-[10px] font-bold font-mono-tabular leading-tight ${
          whiteAhead
            ? flipped
              ? 'top-1.5 text-[#181A1F]'
              : 'bottom-1.5 text-[#181A1F]'
            : flipped
            ? 'bottom-1.5 text-[#ECEEF1]'
            : 'top-1.5 text-[#ECEEF1]'
        }`}
      >
        {loading ? '···' : label}
      </div>
    </div>
  );
};
