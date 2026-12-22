import React from 'react';
import { CharacterAvatar } from './CharacterAvatar';

export function CharacterBadge({
  char,
  isFavorite = false,
  onToggleFavorite,
  compact = false,
  isDragging,
  isDragOver,
}) {
  const isLightBg = char.textHex === '#18181b';

  return (
    <div
      style={{
        backgroundColor: char.bgHex,
        color: char.textHex,
      }}
      className={`flex items-center justify-between gap-1.5 ${
        compact ? 'px-2 py-1' : 'px-2.5 py-1.5'
      } rounded-lg border select-none cursor-grab active:cursor-grabbing transition-all ${
        isLightBg ? 'border-black/15' : 'border-white/15'
      } ${
        isDragging ? 'opacity-60 scale-[0.99] ring-2 ring-indigo-400' : ''
      } ${isDragOver ? 'ring-2 ring-amber-300' : ''}`}
      title="Arraste para reordenar"
    >
      <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
        <span className={`hidden sm:inline ${isLightBg ? 'text-zinc-900/60' : 'text-white/75'} text-xs leading-none`}>
          ⋮⋮
        </span>
        <CharacterAvatar char={char} compact={compact} location="tables" />
        <span className="font-semibold text-xs sm:text-[13px] tracking-tight truncate">
          {char.name}
        </span>
      </div>
      {onToggleFavorite && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleFavorite();
          }}
          title={isFavorite ? 'Remover dos favoritos' : 'Marcar como favorito'}
          className={`text-xs leading-none px-1 py-0.5 rounded transition-transform hover:scale-110 shrink-0 ${
            isFavorite
              ? isLightBg
                ? 'text-amber-700 font-bold'
                : 'text-amber-300 font-bold'
              : isLightBg
              ? 'text-zinc-900/45 hover:text-zinc-900'
              : 'text-white/45 hover:text-white'
          }`}
        >
          {isFavorite ? '★' : '☆'}
        </button>
      )}
    </div>
  );
}
