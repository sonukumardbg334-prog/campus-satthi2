import React from 'react';

interface QrBadgePreviewProps {
  value: string;
  size?: number;
  label?: string;
}

/**
 * Deterministic offline SVG QR-matrix renderer for CampusSaathi location labels and digital gate passes.
 */
export const QrBadgePreview: React.FC<QrBadgePreviewProps> = ({ value, size = 128, label }) => {
  const grid = 21;
  const cells: boolean[][] = Array.from({ length: grid }, () => Array(grid).fill(false));

  const drawFinder = (r0: number, c0: number) => {
    for (let r = 0; r < 7; r++) {
      for (let c = 0; c < 7; c++) {
        const isBorder = r === 0 || r === 6 || c === 0 || c === 6;
        const isCenter = r >= 2 && r <= 4 && c >= 2 && c <= 4;
        cells[r0 + r][c0 + c] = isBorder || isCenter;
      }
    }
  };

  drawFinder(0, 0);
  drawFinder(0, grid - 7);
  drawFinder(grid - 7, 0);

  // Deterministic data modules from value string
  let seed = 2166136261;
  for (let i = 0; i < value.length; i++) {
    seed ^= value.charCodeAt(i);
    seed = Math.imul(seed, 16777619);
  }

  for (let r = 0; r < grid; r++) {
    for (let c = 0; c < grid; c++) {
      const inTopLeft = r < 8 && c < 8;
      const inTopRight = r < 8 && c >= grid - 8;
      const inBottomLeft = r >= grid - 8 && c < 8;
      if (inTopLeft || inTopRight || inBottomLeft) continue;

      seed ^= (r * 31 + c * 17) & 0xff;
      seed = Math.imul(seed, 16777619) >>> 0;
      cells[r][c] = (seed & 1) === 1;
    }
  }

  return (
    <div className="inline-flex flex-col items-center gap-1.5 p-2.5 bg-white rounded-xl border border-slate-200 shadow-xs">
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${grid} ${grid}`}
        role="img"
        aria-label={label || `QR code for ${value}`}
        className="block"
      >
        <rect width={grid} height={grid} fill="#ffffff" />
        {cells.map((row, r) =>
          row.map((on, c) =>
            on ? <rect key={`${r}-${c}`} x={c} y={r} width={1} height={1} fill="#0f172a" /> : null
          )
        )}
      </svg>
      <span className="text-[10px] font-mono font-bold text-slate-800 tracking-wider">{value}</span>
    </div>
  );
};
