
import React, { useState } from 'react';
import { WorldItem } from '../types';

interface WorldsTabProps {
  worlds: WorldItem[];
  onUpdate: (worlds: WorldItem[]) => void;
  isAdmin: boolean;
}

const WorldsTab: React.FC<WorldsTabProps> = ({ worlds, onUpdate, isAdmin }) => {
  const [isAdding, setIsAdding] = useState(false);
  const [newItem, setNewItem] = useState<Partial<WorldItem>>({ type: 'Локация' });

  const handleAdd = () => {
    if (!newItem.name) return;
    const item: WorldItem = {
      id: Date.now().toString(),
      name: newItem.name || '',
      type: newItem.type as any || 'Локация',
      description: newItem.description || '',
      imageUrl: newItem.imageUrl || 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?q=80&w=800&auto=format&fit=crop'
    };
    onUpdate([...worlds, item]);
    setIsAdding(false);
    setNewItem({ type: 'Локация' });
  };

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setNewItem({ ...newItem, imageUrl: reader.result as string });
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="space-y-12 animate-in fade-in duration-700">
      <div className="flex justify-between items-baseline">
        <h1 className="text-5xl font-serif font-medium text-stone-100">Мир</h1>
        {isAdmin && (
          <button onClick={() => setIsAdding(true)} className="bg-emerald-900/20 border border-emerald-900/50 text-emerald-500 px-6 py-2 rounded-full text-[10px] uppercase tracking-widest font-bold">
            Добавить фрагмент лора
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {worlds.map(item => (
          <div key={item.id} className="bg-[#0f0f0f]/30 border border-stone-900 rounded-2xl overflow-hidden group hover:border-emerald-900/30 transition-all">
            <div className="aspect-video relative">
              <img src={item.imageUrl} className="w-full h-full object-cover opacity-60 group-hover:opacity-100 transition-opacity" alt="" />
              <div className="absolute top-4 left-4 bg-black/80 px-3 py-1 rounded text-[9px] uppercase tracking-widest font-bold text-emerald-500 border border-emerald-900/50">
                {item.type}
              </div>
            </div>
            <div className="p-6 space-y-3">
              <h3 className="text-xl font-serif text-stone-100">{item.name}</h3>
              <p className="text-stone-500 text-sm leading-relaxed line-clamp-3">{item.description}</p>
              {isAdmin && (
                <button 
                  onClick={() => onUpdate(worlds.filter(w => w.id !== item.id))}
                  className="text-red-900/50 hover:text-red-500 text-[9px] uppercase font-bold tracking-widest pt-4"
                >
                  Удалить
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {isAdding && (
        <div className="fixed inset-0 z-[110] bg-black/90 backdrop-blur-md flex items-center justify-center p-6">
          <div className="bg-[#0f0f0f] border border-stone-800 w-full max-w-lg rounded-2xl p-8 space-y-6">
            <h2 className="text-2xl font-serif text-stone-100">Новый фрагмент мира</h2>
            <div className="space-y-4">
              <input 
                placeholder="Название (напр. Замок теней)" 
                className="w-full bg-stone-900 border border-stone-800 p-3 rounded-lg text-stone-200 outline-none focus:border-emerald-900"
                value={newItem.name || ''}
                onChange={e => setNewItem({...newItem, name: e.target.value})}
              />
              <select 
                className="w-full bg-stone-900 border border-stone-800 p-3 rounded-lg text-stone-200 outline-none"
                value={newItem.type}
                onChange={e => setNewItem({...newItem, type: e.target.value as any})}
              >
                <option>Локация</option>
                <option>Фракция</option>
                <option>Артефакт</option>
                <option>Событие</option>
              </select>
              <textarea 
                placeholder="Описание..." 
                className="w-full bg-stone-900 border border-stone-800 p-3 rounded-lg text-stone-200 h-32 outline-none"
                value={newItem.description || ''}
                onChange={e => setNewItem({...newItem, description: e.target.value})}
              />
              <div className="flex gap-4 items-center">
                <input type="file" onChange={handleFile} className="text-xs text-stone-500" />
                {newItem.imageUrl && <span className="text-emerald-500 text-[9px] font-bold">Готово</span>}
              </div>
            </div>
            <div className="flex gap-4">
              <button onClick={() => setIsAdding(false)} className="flex-1 py-3 text-[10px] font-bold uppercase text-stone-500">Отмена</button>
              <button onClick={handleAdd} className="flex-1 py-3 bg-emerald-900/30 text-emerald-500 border border-emerald-900/50 rounded-lg font-bold text-[10px] uppercase">Создать</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default WorldsTab;
