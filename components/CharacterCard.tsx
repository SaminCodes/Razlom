
import React from 'react';
import { Character } from '../types';

interface CharacterCardProps {
  character: Character;
  onClick: (id: string) => void;
}

const CharacterCard: React.FC<CharacterCardProps> = ({ character, onClick }) => {
  const imageStyle: React.CSSProperties = {
    objectFit: 'cover',
    objectPosition: `${character.miniImageX ?? 50}% ${character.miniImageY ?? 50}%`,
    transformOrigin: `${character.miniImageX ?? 50}% ${character.miniImageY ?? 50}%`,
    transform: `scale(${character.miniImageScale ?? 1})`,
  };

  const nameLength = character.name.length;
  const fontSizeClass = nameLength > 20 ? 'text-sm' : nameLength > 15 ? 'text-base' : 'text-xl';

  return (
    <div 
      onClick={() => onClick(character.id)}
      className="bg-[#0f0f0f]/30 border border-stone-900 rounded-2xl p-6 flex flex-col items-center transition-all duration-300 hover:bg-stone-900/40 hover:border-emerald-900/30 group cursor-pointer shadow-lg h-full min-h-[320px] active:scale-95"
    >
      <div className="relative mt-2 shrink-0">
        <div className="w-32 h-32 rounded-full overflow-hidden border-2 border-stone-800 group-hover:border-emerald-600/50 transition-all duration-500 bg-black shadow-2xl">
          <img 
            src={character.imageUrl} 
            alt={character.name}
            style={imageStyle}
            className="w-full h-full opacity-80 group-hover:opacity-100 transition-all duration-700 group-hover:scale-110"
          />
        </div>
        <div className="absolute inset-0 bg-emerald-500/10 rounded-full blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-700 -z-10"></div>
      </div>
      
      <div className="mt-6 h-14 flex items-center justify-center w-full px-2 shrink-0">
        <h3 className={`font-serif font-medium text-stone-100 group-hover:text-emerald-100 transition-colors text-center leading-tight line-clamp-2 ${fontSizeClass}`}>
          {character.name}
        </h3>
      </div>

      <div className="mt-2 flex flex-wrap gap-1.5 justify-center content-start min-h-[28px] w-full px-1">
        {character.tags && character.tags.length > 0 ? (
          <>
            {character.tags.slice(0, 3).map(tag => (
              <span 
                key={tag} 
                className="px-2 py-0.5 bg-emerald-500/5 border border-emerald-500/10 text-emerald-500/60 text-[8px] uppercase tracking-wider font-black rounded-md whitespace-nowrap"
              >
                {tag}
              </span>
            ))}
            {character.tags.length > 3 && (
              <span className="text-[8px] text-stone-700 font-black self-center ml-0.5">
                +{character.tags.length - 3}
              </span>
            )}
          </>
        ) : (
          <div className="h-4"></div>
        )}
      </div>

      <div className="mt-auto pt-6 border-t border-stone-900/50 w-full flex justify-center shrink-0">
        <span className="text-[8px] uppercase tracking-[0.3em] font-black text-stone-700 group-hover:text-emerald-900 transition-colors">
          Посмотреть анкету
        </span>
      </div>
    </div>
  );
};

export default CharacterCard;
