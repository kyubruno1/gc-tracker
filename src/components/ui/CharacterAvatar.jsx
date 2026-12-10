import React, { useState } from 'react';

export function CharacterAvatar({ char, compact = false }) {
  const [imgError, setImgError] = useState(false);
  const initials = char.name.slice(0, 2).toUpperCase();
  const isLightBg = char.textHex === '#18181b';

  return (
    <div
      style={{
        backgroundColor: char.bgHex,
        color: char.textHex,
      }}
      className={`${compact ? 'w-5 h-5' : 'w-6 h-6'} rounded-md flex items-center justify-center shrink-0 overflow-hidden border ${
        isLightBg ? 'border-black/20' : 'border-white/25'
      }`}
    >
      {!imgError ? (
        <img
          src={`./avatars/${char.id}.png`}
          alt={char.name}
          onError={() => setImgError(true)}
          className="w-full h-full object-cover"
        />
      ) : (
        <span className="text-[10px] font-bold tracking-tight">{initials}</span>
      )}
    </div>
  );
}
