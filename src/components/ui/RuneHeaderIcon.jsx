import React, { useState } from 'react';

export function RuneHeaderIcon({ index }) {
  const [imgError, setImgError] = useState(false);

  const renderShapeFallback = () => {
    switch (index) {
      case 0:
        return (
          <svg viewBox="0 0 28 28" className="w-6 h-6 drop-shadow">
            <circle
              cx="14"
              cy="14"
              r="10"
              fill="#94a3b8"
              fillOpacity="0.35"
              stroke="#cbd5e1"
              strokeWidth="2"
            />
          </svg>
        );
      case 1:
        return (
          <svg viewBox="0 0 28 28" className="w-6 h-6 drop-shadow">
            <polygon
              points="14,4 25,23 3,23"
              fill="#94a3b8"
              fillOpacity="0.35"
              stroke="#cbd5e1"
              strokeWidth="2"
              strokeLinejoin="round"
            />
          </svg>
        );
      case 2:
        return (
          <svg viewBox="0 0 28 28" className="w-6 h-6 drop-shadow">
            <polygon
              points="14,3 25,14 14,25 3,14"
              fill="#94a3b8"
              fillOpacity="0.35"
              stroke="#cbd5e1"
              strokeWidth="2"
              strokeLinejoin="round"
            />
          </svg>
        );
      case 3:
        return (
          <svg viewBox="0 0 28 28" className="w-6 h-6 drop-shadow">
            <polygon
              points="14,3 24.5,10.6 20.5,23 7.5,23 3.5,10.6"
              fill="#94a3b8"
              fillOpacity="0.35"
              stroke="#cbd5e1"
              strokeWidth="2"
              strokeLinejoin="round"
            />
          </svg>
        );
      default:
        return (
          <svg viewBox="0 0 28 28" className="w-6 h-6 drop-shadow">
            <polygon
              points="14,3 23.5,8.5 23.5,19.5 14,25 4.5,19.5 4.5,8.5"
              fill="#94a3b8"
              fillOpacity="0.35"
              stroke="#cbd5e1"
              strokeWidth="2"
              strokeLinejoin="round"
            />
          </svg>
        );
    }
  };

  return (
    <div className="flex flex-col items-center justify-center gap-1" title={`Runa ${index + 1}`}>
      {!imgError ? (
        <img
          src={`./runes/runa${index + 1}.png`}
          alt={`Runa ${index + 1}`}
          onError={() => setImgError(true)}
          className="w-6 h-6 object-contain drop-shadow"
        />
      ) : (
        renderShapeFallback()
      )}
      <span className="text-[10px] font-medium text-zinc-400 normal-case tracking-normal leading-none">
        Slot {index + 1}
      </span>
    </div>
  );
}
