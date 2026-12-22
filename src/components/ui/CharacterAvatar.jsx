import React, { useState } from 'react';

import { InterfaceContext } from '../InterfaceContext';

export function CharacterAvatar({ char, compact = false, location }) {
  const prefs = React.useContext(InterfaceContext);
  const mode = prefs[location] || 'avatar';
  const [missingArt, setMissingArt] = useState(null);
  const [imgError, setImgError] = useState(false);
  if (mode === 'none') return null;
  const art = mode === 'art' && missingArt !== char.id;
  const initials = char.name.slice(0, 2).toUpperCase();
  const isLightBg = char.textHex === '#18181b';

  return (
    <div
      style={{
        backgroundColor: char.bgHex,
        color: char.textHex,
      }}
      className={`${art ? 'w-9 h-10' : compact ? 'w-5 h-5' : 'w-6 h-6'} rounded-md flex items-center justify-center shrink-0 overflow-hidden border ${
        isLightBg ? 'border-black/20' : 'border-white/25'
      }`}
    >
      {!imgError ? (
        <img
          src={art ? `./characters/${char.id}.webp` : `./avatars/${char.id}.png`}
          alt={char.name}
          onError={() => art ? setMissingArt(char.id) : setImgError(true)}
          className={`w-full h-full ${art && location === 'ranking' ? 'object-contain' : 'object-cover object-top'}`}
        />
      ) : (
        <span className="text-[10px] font-bold tracking-tight">{initials}</span>
      )}
    </div>
  );
}
