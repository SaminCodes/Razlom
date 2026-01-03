
import React, { useState, useEffect } from 'react';
import { Character } from '../types';

interface CharacterFormProps {
  initialData?: Character | null;
  availableTags: string[];
  onSave: (character: Character) => void;
  onClose: () => void;
}

const CharacterForm: React.FC<CharacterFormProps> = ({ initialData, availableTags, onSave, onClose }) => {
  const [formData, setFormData] = useState({
    name: '',
    age: '',
    imageUrl: '',
    additionalInfo: '',
    imageScale: 1,
    imageX: 50,
    imageY: 50,
    tags: [] as string[]
  });

  useEffect(() => {
    if (initialData) {
      setFormData({
        name: initialData.name,
        age: initialData.age.toString(),
        imageUrl: initialData.imageUrl,
        additionalInfo: initialData.additionalInfo,
        imageScale: initialData.imageScale ?? 1,
        imageX: initialData.imageX ?? 50,
        imageY: initialData.imageY ?? 50,
        tags: initialData.tags || []
      });
    }
  }, [initialData]);

  const toggleTag = (tag: string) => {
    setFormData(prev => ({
      ...prev,
      tags: prev.tags.includes(tag) 
        ? prev.tags.filter(t => t !== tag) 
        : [...prev.tags, tag]
    }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setFormData({ ...formData, imageUrl: reader.result as string });
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const character: Character = {
      id: initialData?.id || Date.now().toString(),
      name: formData.name,
      age: formData.age,
      imageUrl: formData.imageUrl || `https://picsum.photos/seed/${Date.now()}/400/500`,
      additionalInfo: formData.additionalInfo,
      tags: formData.tags,
      connections: initialData?.connections || [],
      imageScale: formData.imageScale,
      imageX: formData.imageX,
      imageY: formData.imageY
    };
    onSave(character);
  };

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-black/95 backdrop-blur-2xl animate-in fade-in duration-300">
      <div className="bg-[#0a0a0a] border border-stone-800 w-full max-w-2xl rounded-[2rem] md:rounded-[3rem] overflow-hidden shadow-[0_0_120px_rgba(0,0,0,1)] border-white/5 flex flex-col max-h-[90vh]">
        <div className="p-6 md:p-10 border-b border-stone-900 flex justify-between items-center bg-gradient-to-b from-stone-900/30 to-transparent shrink-0">
          <div>
            <h2 className="text-2xl md:text-3xl font-serif text-stone-100 italic">{initialData ? 'Редактирование души' : 'Новое воплощение'}</h2>
            <p className="text-stone-600 text-[10px] uppercase tracking-widest mt-1">Ткачество истории персонажа</p>
          </div>
          <button onClick={onClose} className="text-stone-700 hover:text-white transition-all p-2 md:p-3 hover:bg-white/5 rounded-full">
            <svg className="w-6 h-6 md:w-8 md:h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 md:p-10 space-y-8 md:space-y-10 overflow-y-auto custom-scrollbar flex-grow">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
            <div className="space-y-3">
              <label className="text-[10px] uppercase tracking-[0.3em] font-black text-stone-600 ml-1">Имя в Разломе</label>
              <input required className="w-full bg-stone-900/30 border border-stone-800 rounded-2xl px-5 py-4 text-stone-100 outline-none focus:border-emerald-500/30 transition-all font-serif italic text-lg shadow-inner" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})}/>
            </div>
            <div className="space-y-3">
              <label className="text-[10px] uppercase tracking-[0.3em] font-black text-stone-600 ml-1">Возраст</label>
              <input required className="w-full bg-stone-900/30 border border-stone-800 rounded-2xl px-5 py-4 text-stone-100 outline-none focus:border-emerald-500/30 transition-all shadow-inner" value={formData.age} onChange={e => setFormData({...formData, age: e.target.value})}/>
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex justify-between items-end px-1">
              <label className="text-[10px] uppercase tracking-[0.3em] font-black text-stone-600">Теги (Выбор характеристик)</label>
              <span className="text-[9px] text-stone-800 font-black uppercase tracking-widest">Выбрано: {formData.tags.length}</span>
            </div>
            <div className="flex flex-wrap gap-2 p-6 bg-black/30 border border-stone-900 rounded-[2rem] min-h-[100px] shadow-inner">
              {availableTags.length === 0 ? (
                <p className="text-stone-800 italic text-xs w-full text-center py-4">Теги еще не созданы в админ-панели</p>
              ) : (
                availableTags.sort().map(tag => {
                  const isSelected = formData.tags.includes(tag);
                  return (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => toggleTag(tag)}
                      className={`px-4 py-2 rounded-xl text-[10px] uppercase tracking-wider font-black transition-all border ${
                        isSelected 
                          ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.1)]' 
                          : 'bg-stone-900/20 border-stone-800/40 text-stone-600 hover:border-stone-700 hover:text-stone-400'
                      }`}
                    >
                      {tag}
                    </button>
                  );
                })
              )}
            </div>
          </div>

          <div className="space-y-3">
            <label className="text-[10px] uppercase tracking-[0.3em] font-black text-stone-600 ml-1">Портрет (URL)</label>
            <div className="flex flex-col md:flex-row gap-4">
              <input className="flex-grow bg-stone-900/30 border border-stone-800 rounded-2xl px-5 py-3 text-xs text-stone-500 outline-none focus:border-emerald-500/30 transition-all" value={formData.imageUrl.startsWith('data:') ? 'Локальный файл загружен' : formData.imageUrl} onChange={e => setFormData({...formData, imageUrl: e.target.value})}/>
              <label className="cursor-pointer bg-stone-900/50 hover:bg-stone-800 px-5 py-3 rounded-2xl transition-all flex items-center justify-center border border-stone-800"><input type="file" accept="image/*" onChange={handleFileChange} className="hidden" /><svg className="w-5 h-5 text-stone-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" /></svg></label>
            </div>
          </div>

          <div className="space-y-3">
            <label className="text-[10px] uppercase tracking-[0.3em] font-black text-stone-600 ml-1">Свиток истории</label>
            <textarea required rows={8} className="w-full bg-stone-900/30 border border-stone-800 rounded-[2rem] px-8 py-6 text-stone-300 text-base leading-relaxed outline-none focus:border-emerald-900/30 transition-all resize-none shadow-inner custom-scrollbar" value={formData.additionalInfo} onChange={e => setFormData({...formData, additionalInfo: e.target.value})}/>
          </div>
        </form>

        <div className="p-6 md:p-10 border-t border-stone-900 bg-stone-900/10 flex gap-4 md:gap-6 shrink-0">
          <button type="button" onClick={onClose} className="flex-1 py-4 md:py-5 text-[10px] uppercase tracking-[0.3em] font-black text-stone-600 hover:text-stone-300 transition-all">Отмена</button>
          <button onClick={handleSubmit} className="flex-[2] py-4 md:py-5 bg-white hover:bg-emerald-50 text-black rounded-2xl text-[10px] uppercase tracking-[0.3em] font-black transition-all shadow-xl">Запечатлеть</button>
        </div>
      </div>
    </div>
  );
};

export default CharacterForm;
