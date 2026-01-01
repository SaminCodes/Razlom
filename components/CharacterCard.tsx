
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
    transform: `scale(${character.miniImageScale ?? 1})`,
  };

  return (
    <div 
      onClick={() => onClick(character.id)}
      className="bg-[#0f0f0f]/30 border border-stone-900 rounded-xl p-8 flex flex-col items-center justify-center transition-all duration-300 hover:bg-stone-900/40 hover:border-emerald-900/30 group cursor-pointer shadow-lg h-full"
    >
      <div className="w-32 h-32 rounded-full overflow-hidden border-2 border-stone-800 mb-6 group-hover:border-emerald-600/50 transition-colors bg-black">
        <img 
          src={character.imageUrl} 
          alt={character.name}
          style={imageStyle}
          className="w-full h-full opacity-80 group-hover:opacity-100 transition-opacity"
        />
      </div>
      
      <h3 className="text-xl font-serif font-medium text-stone-100 group-hover:text-emerald-100 transition-colors text-center">
        {character.name}
      </h3>
    </div>
  );
};

export default CharacterCard;
