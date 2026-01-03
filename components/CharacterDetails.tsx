
import React, { useState } from 'react';
import { Character } from '../types';
import ImageAdjuster from './ImageAdjuster';

interface CharacterDetailsProps {
  character: Character;
  isAdmin: boolean;
  allCharacters: Character[];
  availableTags: string[];
  onBack: () => void;
  onSave: (char: Character) => void;
  onSelectCharacter: (id: string) => void;
}

const CharacterDetails: React.FC<CharacterDetailsProps> = ({ 
  character, 
  isAdmin, 
  allCharacters,
  availableTags,
  onBack, 
  onSave,
  onSelectCharacter
}) => {
  const [connectionsOpen, setConnectionsOpen] = useState(false);
  const [isAddingConnection, setIsAddingConnection] = useState(false);

  const updateField = (field: keyof Character, value: any) => {
    onSave({
      ...character,
      [field]: value
    });
  };

  const handleImageUpdate = (updates: { scale?: number; x?: number; y?: number }) => {
    onSave({
      ...character,
      imageScale: updates.scale ?? character.imageScale,
      imageX: updates.x ?? character.imageX,
      imageY: updates.y ?? character.imageY,
    });
  };

  const handleMiniImageUpdate = (updates: { scale?: number; x?: number; y?: number }) => {
    onSave({
      ...character,
      miniImageScale: updates.scale ?? character.miniImageScale,
      miniImageX: updates.x ?? character.miniImageX,
      miniImageY: updates.y ?? character.miniImageY,
    });
  };

  const toggleTag = (tag: string) => {
    const currentTags = character.tags || [];
    const newTags = currentTags.includes(tag)
      ? currentTags.filter(t => t !== tag)
      : [...currentTags, tag];
    updateField('tags', newTags);
  };

  const addConnection = (targetChar: Character) => {
    const newConnection = {
      id: targetChar.id,
      name: targetChar.name,
      role: 'Связь',
      color: '#10b981' 
    };
    const currentConnections = character.connections || [];
    if (!currentConnections.some(c => c.id === targetChar.id)) {
      updateField('connections', [...currentConnections, newConnection]);
    }
    setIsAddingConnection(false);
  };

  const removeConnection = (id: string) => {
    const currentConnections = character.connections || [];
    updateField('connections', currentConnections.filter(c => c.id !== id));
  };

  const updateConnectionRole = (id: string, newRole: string) => {
    const currentConnections = character.connections || [];
    updateField('connections', currentConnections.map(c => 
      c.id === id ? { ...c, role: newRole } : c
    ));
  };

  const updateConnectionColor = (id: string, color: string) => {
    const currentConnections = character.connections || [];
    updateField('connections', currentConnections.map(c => 
      c.id === id ? { ...c, color: color } : c
    ));
  };

  return (
    <div className="animate-in fade-in duration-500 space-y-6 md:space-y-8 pb-20">
      <div className="flex justify-between items-center mb-4">
        <button 
          onClick={onBack}
          className="flex items-center text-stone-500 hover:text-emerald-500 transition-colors group text-sm md:text-base"
        >
          <svg className="w-5 h-5 mr-2 transition-transform group-hover:-translate-x-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          Назад
        </button>

        {isAdmin && (
          <div className="flex items-center gap-2 text-[8px] md:text-[10px] uppercase tracking-widest font-bold text-emerald-500/50 bg-emerald-500/5 px-3 py-1 rounded-full border border-emerald-500/10">
            <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></span>
            Режим правки
          </div>
        )}
      </div>

      <div className="flex flex-col lg:flex-row gap-8 lg:gap-12">
        <div className="w-full lg:w-1/3 space-y-8">
          {/* Main Profile Image */}
          <div className="space-y-4">
            <h4 className="text-[10px] uppercase tracking-widest font-bold text-stone-600 px-1">Основное фото</h4>
            {isAdmin ? (
              <div className="space-y-4">
                <ImageAdjuster 
                  imageUrl={character.imageUrl}
                  scale={character.imageScale ?? 1}
                  x={character.imageX ?? 50}
                  y={character.imageY ?? 50}
                  onUpdate={handleImageUpdate}
                />
                <input 
                  className="w-full bg-[#050505] border border-stone-800 rounded-lg px-3 py-2 text-[10px] text-stone-400 outline-none focus:border-emerald-500"
                  placeholder="URL изображения..."
                  value={character.imageUrl}
                  onChange={e => updateField('imageUrl', e.target.value)}
                />
              </div>
            ) : (
              <div className="aspect-[4/5] rounded-2xl overflow-hidden border border-stone-800 shadow-2xl bg-black">
                <img 
                  src={character.imageUrl} 
                  alt={character.name} 
                  style={{
                    objectFit: 'cover',
                    objectPosition: `${character.imageX ?? 50}% ${character.imageY ?? 50}%`,
                    transformOrigin: `${character.imageX ?? 50}% ${character.imageY ?? 50}%`,
                    transform: `scale(${character.imageScale ?? 1})`
                  }}
                  className="w-full h-full"
                />
              </div>
            )}
          </div>

          {/* Admin-only Mini-profile Adjuster */}
          {isAdmin && (
            <div className="space-y-4 pt-4 border-t border-stone-900/50">
              <h4 className="text-[10px] uppercase tracking-widest font-bold text-emerald-500/60 px-1">Мини-профиль (кружок)</h4>
              <ImageAdjuster 
                imageUrl={character.imageUrl}
                scale={character.miniImageScale ?? 1}
                x={character.miniImageX ?? 50}
                y={character.miniImageY ?? 50}
                isCircular={true}
                onUpdate={handleMiniImageUpdate}
              />
            </div>
          )}

          {/* Tags Section */}
          <div className="space-y-5 p-5 md:p-7 bg-[#0f0f0f]/40 border border-stone-900 rounded-[2rem] md:rounded-[2.5rem] shadow-inner">
            <h4 className="text-[10px] uppercase tracking-[0.3em] font-black text-emerald-500/60 px-1 text-center">Теги</h4>
            
            <div className="flex flex-wrap gap-2 justify-center min-h-[40px]">
              {isAdmin ? (
                // Admin Selection Mode
                availableTags.length === 0 ? (
                  <p className="text-[9px] text-stone-700 italic text-center w-full py-4 uppercase tracking-widest">Теги не созданы</p>
                ) : (
                  availableTags.sort().map(tag => {
                    const isSelected = character.tags?.includes(tag);
                    return (
                      <button
                        key={tag}
                        onClick={() => toggleTag(tag)}
                        className={`px-3 py-1.5 rounded-xl text-[9px] uppercase tracking-wider font-black transition-all border ${
                          isSelected 
                            ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.1)]' 
                            : 'bg-stone-950 border-stone-800/50 text-stone-700 hover:text-stone-400 hover:border-stone-700'
                        }`}
                      >
                        {tag}
                      </button>
                    );
                  })
                )
              ) : (
                // Regular Display Mode
                (character.tags && character.tags.length > 0) ? (
                  character.tags.map(tag => (
                    <span key={tag} className="px-3 py-1.5 md:px-4 md:py-2 bg-emerald-500/5 border border-emerald-500/10 text-emerald-500/70 text-[9px] md:text-[10px] uppercase tracking-widest font-black rounded-xl">
                      {tag}
                    </span>
                  ))
                ) : (
                  <p className="text-[10px] text-stone-800 italic text-center w-full py-2">Метки отсутствуют</p>
                )
              )}
            </div>
          </div>
        </div>

        <div className="w-full lg:w-2/3 space-y-6 md:space-y-8">
          <div>
            {isAdmin ? (
              <div className="space-y-4 mb-4">
                <div className="flex flex-col md:flex-row gap-4">
                  <div className="flex-grow">
                    <label className="text-[10px] uppercase tracking-widest font-bold text-stone-600 block mb-1">Имя</label>
                    <input 
                      className="w-full bg-transparent border-b border-stone-800 text-3xl md:text-4xl font-serif font-bold text-stone-100 outline-none focus:border-emerald-800 transition-colors py-1"
                      value={character.name}
                      onChange={e => updateField('name', e.target.value)}
                    />
                  </div>
                  <div className="w-full md:w-32">
                    <label className="text-[10px] uppercase tracking-widest font-bold text-stone-600 block mb-1">Возраст</label>
                    <input 
                      className="w-full bg-transparent border-b border-stone-800 text-xl font-light text-stone-500 outline-none focus:border-emerald-800 transition-colors py-2"
                      value={character.age}
                      onChange={e => updateField('age', e.target.value)}
                    />
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-4 mb-6">
                <div className="flex flex-col md:flex-row md:items-baseline gap-2 md:gap-4">
                  <h1 className="text-3xl md:text-5xl font-serif font-bold text-stone-100 leading-tight">{character.name}</h1>
                  <span className="text-emerald-600/60 text-lg md:text-xl font-light">{character.age}</span>
                </div>
              </div>
            )}
            <div className="h-px bg-stone-900 w-full mb-6 md:mb-8"></div>
            
            <section className="space-y-4">
              <h4 className="text-emerald-500 text-sm font-semibold uppercase tracking-wider">Сведения</h4>
              {isAdmin ? (
                <textarea 
                  className="w-full bg-stone-900/20 border border-stone-800 rounded-xl p-4 text-stone-200 text-base md:text-lg leading-relaxed font-light outline-none focus:border-emerald-900 transition-colors resize-none"
                  rows={12}
                  value={character.additionalInfo}
                  onChange={e => updateField('additionalInfo', e.target.value)}
                />
              ) : (
                <p className="text-stone-300 text-base md:text-lg leading-relaxed font-light whitespace-pre-wrap">
                  {character.additionalInfo}
                </p>
              )}
            </section>
          </div>

          <div className="space-y-4 pt-4">
            <button 
              onClick={() => setConnectionsOpen(!connectionsOpen)}
              className="w-full flex items-center justify-between bg-[#0f0f0f]/30 border border-stone-900 p-4 md:p-5 rounded-xl transition-all group hover:border-emerald-900/30 shadow-md"
            >
              <div className="flex items-center gap-3">
                <span className="text-emerald-500 font-bold tracking-widest text-xs uppercase">Связи</span>
                <span className="text-stone-600 text-sm">({character.connections?.length || 0})</span>
              </div>
              <svg 
                className={`w-4 h-4 text-stone-600 transition-transform duration-300 ${connectionsOpen ? 'rotate-180' : ''}`} 
                fill="none" 
                viewBox="0 0 24 24" 
                stroke="currentColor"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" />
              </svg>
            </button>

            {connectionsOpen && (
              <div className="space-y-3 animate-in slide-in-from-top-2 duration-300">
                {isAdmin && (
                  <div className="space-y-2">
                    <button 
                      onClick={() => setIsAddingConnection(!isAddingConnection)}
                      className="w-full py-2.5 bg-emerald-700/80 hover:bg-emerald-600 text-stone-100 text-[11px] font-bold uppercase tracking-wider rounded-lg transition-all shadow-lg shadow-emerald-900/20 flex items-center justify-center gap-2"
                    >
                      Привязать персонажа
                    </button>

                    {isAddingConnection && (
                      <div className="p-3 bg-stone-950 border border-stone-900 rounded-xl grid grid-cols-1 gap-2 max-h-48 overflow-y-auto shadow-2xl">
                        {allCharacters
                          .filter(c => c.id !== character.id && !character.connections?.some(conn => conn.id === c.id))
                          .map(c => (
                            <button 
                              key={c.id}
                              onClick={() => addConnection(c)}
                              className="flex items-center gap-3 p-2 hover:bg-stone-900 rounded-lg text-left transition-colors"
                            >
                              <div className="w-8 h-8 rounded-full overflow-hidden border border-stone-700 bg-black">
                                <img 
                                  src={c.imageUrl} 
                                  style={{
                                    objectFit: 'cover',
                                    objectPosition: `${c.miniImageX ?? 50}% ${c.miniImageY ?? 50}%`,
                                    transformOrigin: `${c.miniImageX ?? 50}% ${c.miniImageY ?? 50}%`,
                                    transform: `scale(${c.miniImageScale ?? 1})`
                                  }}
                                  className="w-full h-full" 
                                  alt="" 
                                />
                              </div>
                              <span className="text-stone-300 text-sm">{c.name}</span>
                            </button>
                          ))}
                      </div>
                    )}
                  </div>
                )}

                <div className="bg-[#0f0f0f]/30 border border-stone-900 rounded-xl overflow-hidden divide-y divide-stone-900/50">
                  {character.connections?.map((conn) => {
                    const connChar = allCharacters.find(c => c.id === conn.id);
                    const currentColor = conn.color || '#10b981';
                    
                    return (
                      <div key={conn.id} className="p-4 flex items-center gap-4 group hover:bg-stone-900/20 transition-colors">
                        <div className="w-10 h-10 md:w-12 md:h-12 rounded-full overflow-hidden border border-stone-800 shrink-0 shadow-inner bg-black">
                          <img 
                            src={connChar?.imageUrl || 'https://via.placeholder.com/48'} 
                            style={{
                              objectFit: 'cover',
                              objectPosition: `${connChar?.miniImageX ?? 50}% ${connChar?.miniImageY ?? 50}%`,
                              transformOrigin: `${connChar?.miniImageX ?? 50}% ${connChar?.miniImageY ?? 50}%`,
                              transform: `scale(${connChar?.miniImageScale ?? 1})`
                            }}
                            className="w-full h-full" 
                            alt="" 
                          />
                        </div>
                        
                        <div className="flex-grow min-w-0">
                          <p className="text-stone-200 font-bold text-sm tracking-wide truncate">{conn.name}</p>
                          {isAdmin ? (
                            <input 
                              className="w-full bg-stone-950/50 border border-transparent hover:border-stone-800 focus:border-emerald-900 rounded px-2 py-0.5 mt-1 text-xs text-stone-500 outline-none transition-all"
                              value={conn.role}
                              onChange={(e) => updateConnectionRole(conn.id, e.target.value)}
                            />
                          ) : (
                            <p className="text-stone-600 text-xs mt-1 font-medium truncate">{conn.role}</p>
                          )}
                        </div>

                        <div className="flex items-center gap-3 md:gap-4 shrink-0">
                          <div className="relative">
                            <button 
                              onClick={() => isAdmin && document.getElementById(`picker-${conn.id}`)?.click()}
                              className={`w-4 h-4 md:w-5 md:h-5 rounded-[4px] shadow-sm transition-transform ${isAdmin ? 'hover:scale-110 cursor-pointer active:scale-95' : 'cursor-default'}`}
                              style={{ backgroundColor: currentColor }}
                            />
                            {isAdmin && (
                              <input 
                                id={`picker-${conn.id}`}
                                type="color" 
                                value={currentColor}
                                onChange={(e) => updateConnectionColor(conn.id, e.target.value)}
                                className="sr-only"
                              />
                            )}
                          </div>

                          <button 
                            onClick={() => onSelectCharacter(conn.id)}
                            className="text-stone-700 hover:text-emerald-500 transition-colors text-[9px] md:text-[10px] uppercase font-bold tracking-[0.1em]"
                          >
                            ПРОФИЛЬ
                          </button>

                          {isAdmin && (
                            <button 
                              onClick={() => removeConnection(conn.id)}
                              className="text-stone-800 hover:text-red-500 transition-colors p-1"
                            >
                              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                              </svg>
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CharacterDetails;
