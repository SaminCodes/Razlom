
import React, { useState, useEffect } from 'react';
import { Character } from '../types';

interface CharacterFormProps {
  initialData?: Character | null;
  onSave: (character: Character) => void;
  onClose: () => void;
}

const CharacterForm: React.FC<CharacterFormProps> = ({ initialData, onSave, onClose }) => {
  const [formData, setFormData] = useState({
    name: '',
    age: '',
    imageUrl: '',
    additionalInfo: '',
    imageScale: 1,
    imageX: 50,
    imageY: 50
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
        imageY: initialData.imageY ?? 50
      });
    }
  }, [initialData]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData({ ...formData, imageUrl: reader.result as string });
      };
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
      connections: initialData?.connections || [],
      imageScale: formData.imageScale,
      imageX: formData.imageX,
      imageY: formData.imageY
    };
    onSave(character);
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-300">
      <div className="bg-[#0f0f0f] border border-stone-800 w-full max-w-xl rounded-2xl overflow-hidden shadow-2xl">
        <div className="p-8 border-b border-stone-900 flex justify-between items-center">
          <h2 className="text-2xl font-serif text-stone-100 italic">
            {initialData ? 'Редактирование' : 'Новое воплощение'}
          </h2>
          <button onClick={onClose} className="text-stone-500 hover:text-emerald-500 transition-colors">
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-6 max-h-[70vh] overflow-y-auto">
          <div className="space-y-2">
            <label className="text-[10px] uppercase tracking-widest font-bold text-stone-500">Имя</label>
            <input 
              required
              className="w-full bg-[#050505] border border-stone-800 rounded-lg px-4 py-2.5 text-stone-200 outline-none focus:border-emerald-900/50 transition-colors"
              value={formData.name}
              onChange={e => setFormData({...formData, name: e.target.value})}
            />
          </div>

          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-[10px] uppercase tracking-widest font-bold text-stone-500">Возраст</label>
              <input 
                required
                className="w-full bg-[#050505] border border-stone-800 rounded-lg px-4 py-2.5 text-stone-200 outline-none focus:border-emerald-900/50 transition-colors"
                value={formData.age}
                onChange={e => setFormData({...formData, age: e.target.value})}
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] uppercase tracking-widest font-bold text-stone-500">Портрет (URL или Файл)</label>
              <div className="flex flex-col gap-2">
                <input 
                  className="w-full bg-[#050505] border border-stone-800 rounded-lg px-4 py-1 text-xs text-stone-400 outline-none focus:border-emerald-900/50"
                  placeholder="https://..."
                  value={formData.imageUrl.startsWith('data:') ? 'Локальный файл загружен' : formData.imageUrl}
                  onChange={e => setFormData({...formData, imageUrl: e.target.value})}
                />
                <input type="file" accept="image/*" onChange={handleFileChange} className="text-[10px] text-stone-600" />
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] uppercase tracking-widest font-bold text-stone-500">Описание / История</label>
            <textarea 
              required
              rows={8}
              className="w-full bg-[#050505] border border-stone-800 rounded-lg px-4 py-2.5 text-stone-200 outline-none focus:border-emerald-900/50 transition-colors resize-none"
              value={formData.additionalInfo}
              onChange={e => setFormData({...formData, additionalInfo: e.target.value})}
            />
          </div>
        </form>

        <div className="p-8 border-t border-stone-900 bg-[#050505]/50 flex gap-4">
          <button type="button" onClick={onClose} className="flex-1 py-3 text-[10px] uppercase tracking-widest font-bold text-stone-500">Отмена</button>
          <button onClick={handleSubmit} className="flex-1 py-3 bg-emerald-900/30 border border-emerald-800/50 text-emerald-500 rounded-lg text-[10px] uppercase tracking-widest font-bold">Сохранить</button>
        </div>
      </div>
    </div>
  );
};

export default CharacterForm;
