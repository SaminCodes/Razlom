
import React, { useState } from 'react';
import { Character } from '../types';

interface AdminPanelProps {
  characters: Character[];
  availableTags: string[];
  onDelete: (id: string) => void;
  onEdit: (character: Character) => void;
  onAdd: () => void;
  onUpdateTags: (tags: string[]) => void;
}

const AdminPanel: React.FC<AdminPanelProps> = ({ 
  characters, 
  availableTags,
  onDelete, 
  onEdit, 
  onAdd,
  onUpdateTags
}) => {
  const [newTag, setNewTag] = useState('');

  const handleAddTag = (e: React.FormEvent) => {
    e.preventDefault();
    const tag = newTag.trim().toLowerCase();
    if (tag && !availableTags.includes(tag)) {
      onUpdateTags([...availableTags, tag]);
      setNewTag('');
    }
  };

  const removeTag = (tagToRemove: string) => {
    onUpdateTags(availableTags.filter(t => t !== tagToRemove));
  };

  const clearAllTags = () => {
    if (window.confirm('Вы уверены, что хотите полностью очистить список всех тегов?')) {
      onUpdateTags([]);
    }
  };

  return (
    <div className="space-y-16 animate-in fade-in duration-700 pb-32">
      <div className="space-y-2">
        <h1 className="text-4xl md:text-5xl font-serif font-medium text-stone-100">Контроль</h1>
        <p className="text-stone-500 uppercase tracking-widest text-[10px]">Манипуляция реальностью и душами</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        {/* Characters Management */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-serif text-stone-100 italic">Список воплощений</h2>
            <button onClick={onAdd} className="bg-white hover:bg-emerald-50 text-black px-6 py-2 rounded-full text-[10px] uppercase tracking-widest font-black transition-all">Добавить</button>
          </div>
          <div className="bg-[#0f0f0f]/30 border border-stone-900 rounded-3xl overflow-hidden shadow-xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left min-w-[600px]">
                <thead>
                  <tr className="border-b border-stone-900 bg-stone-900/20">
                    <th className="px-6 py-5 text-[10px] uppercase tracking-widest font-black text-stone-600">Герой</th>
                    <th className="px-6 py-5 text-[10px] uppercase tracking-widest font-black text-stone-600">Теги</th>
                    <th className="px-6 py-5 text-[10px] uppercase tracking-widest font-black text-stone-600 text-right">Судьба</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-900/50">
                  {characters.map((char) => (
                    <tr key={char.id} className="hover:bg-stone-900/10 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full overflow-hidden border border-stone-800 bg-black shrink-0">
                            <img src={char.imageUrl} style={{ objectFit: 'cover', objectPosition: `${char.miniImageX ?? 50}% ${char.miniImageY ?? 50}%`, transformOrigin: `${char.miniImageX ?? 50}% ${char.miniImageY ?? 50}%`, transform: `scale(${char.miniImageScale ?? 1})` }} className="w-full h-full" alt="" />
                          </div>
                          <span className="font-bold text-stone-200 text-sm tracking-wide">{char.name}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex flex-wrap gap-1">
                          {char.tags?.slice(0, 2).map(t => <span key={t} className="text-[8px] uppercase bg-stone-900 px-1.5 py-0.5 rounded text-stone-500">{t}</span>)}
                          {(char.tags?.length || 0) > 2 && <span className="text-[8px] text-stone-700">+{char.tags!.length - 2}</span>}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-right space-x-3">
                        <button onClick={() => onEdit(char)} className="text-emerald-500/70 hover:text-emerald-500 text-[10px] font-black uppercase tracking-widest transition-colors">Правка</button>
                        <button onClick={() => onDelete(char.id)} className="text-stone-800 hover:text-red-500 text-[10px] font-black uppercase tracking-widest transition-colors">Стереть</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Tags Workshop */}
        <div className="space-y-6">
          <div className="flex items-center justify-between gap-3">
             <div className="flex items-center gap-3">
               <h2 className="text-2xl font-serif text-stone-100 italic">Теги</h2>
               <span className="text-[10px] bg-emerald-500/10 text-emerald-500 px-2 py-0.5 rounded-full font-black">{availableTags.length}</span>
             </div>
             {availableTags.length > 0 && (
               <button onClick={clearAllTags} className="text-[8px] uppercase tracking-widest font-black text-red-900/50 hover:text-red-500 transition-colors">Очистить всё</button>
             )}
          </div>
          
          <div className="bg-[#0f0f0f]/30 border border-stone-900 rounded-3xl p-8 space-y-8 shadow-xl">
            <form onSubmit={handleAddTag} className="space-y-4">
              <label className="text-[10px] uppercase tracking-[0.2em] font-black text-stone-600">Новая метка</label>
              <div className="flex gap-2">
                <input 
                  type="text" value={newTag} onChange={e => setNewTag(e.target.value)}
                  placeholder="напр. некромант"
                  className="flex-grow bg-black/50 border border-stone-800 rounded-xl px-4 py-3 text-sm text-stone-200 outline-none focus:border-emerald-500/50 transition-all"
                />
                <button className="bg-stone-800 hover:bg-stone-700 text-white p-3 rounded-xl transition-all">
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M12 4v16m8-8H4" strokeWidth={2.5} /></svg>
                </button>
              </div>
            </form>

            <div className="space-y-4">
              <label className="text-[10px] uppercase tracking-[0.2em] font-black text-stone-600">Глобальное облако</label>
              <div className="flex flex-wrap gap-2 max-h-[400px] overflow-y-auto custom-scrollbar pr-2">
                {availableTags.length === 0 ? (
                  <p className="text-stone-800 italic text-[10px] w-full text-center py-8">Список пуст. Добавьте первый тег выше.</p>
                ) : (
                  availableTags.sort().map(tag => (
                    <div key={tag} className="group relative">
                      <span className="inline-block bg-stone-900/50 border border-stone-800/50 text-stone-500 px-3 py-1.5 rounded-xl text-[10px] uppercase tracking-wider font-bold transition-all group-hover:border-red-900/30 group-hover:text-stone-400 pr-8">
                        {tag}
                      </span>
                      <button 
                        onClick={() => removeTag(tag)}
                        className="absolute right-2 top-1/2 -translate-y-1/2 text-stone-700 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100"
                      >
                        <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path d="M6 18L18 6M6 6l12 12" /></svg>
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminPanel;
