import React from 'react';
import artwork from './tool-icons.webp?inline';

// Row-major order of the 4 × 3 illustration sheet, independent of portal sorting.
const tiles = [
  'tto-analysis', 'jb-booking', 'dl-to-excel', 'cz-dataset',
  'dl-analysis', 'yield-summary', 'cp-mss-converter', 'dongle-summary',
  'writer', 'eng_report', 'te_tto', 'datasheet-diff',
];

export default function ToolIcon({ id, className = '' }) {
  const tile = tiles.indexOf(id);
  if (tile < 0) return null;
  return (
    <span
      aria-hidden="true"
      className={`tool-pictogram ${className}`}
      style={{
        backgroundImage: `url("${artwork}")`,
        backgroundPosition: `${(tile % 4) * 100 / 3}% ${Math.floor(tile / 4) * 50}%`,
      }}
    />
  );
}
