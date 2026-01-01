
import React from 'react';
import { Character } from '../types';

interface AdminPanelProps {
  characters: Character[];
  onDelete: (id: string) => void;
  onEdit: (character: Character) => void;
  onAdd: () => void;
}

const AdminPanel: React.FC<AdminPanelProps> = ({ 
  characters, 
  onDelete, 
  onEdit, 
  onAdd
}) => {
  return (
    <div className="space-y-12 animate-in fade-in duration-700 pb-20">
      <div className="flex justify-between items-end">
        <div className="space-y-2">
          <h1 className="text-5xl font-serif font-medium text-stone-100">Контроль</h1>
          <p className="text-stone-500">Управление миром и душами.</p>
        </div>
      </div>

      <div className="max-w-4xl">
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-serif text-stone-100 italic">Список душ</h2>
            <button 
              onClick={onAdd}
              className="bg-emerald-900/20 border border-emerald-900/50 hover:bg-emerald-900/30 text-emerald-500 px-4 py-2 rounded-lg text-[10px] uppercase tracking-widest font-bold transition-all"
            >
              Добавить
            </button>
          </div>
          
          <div className="bg-[#0f0f0f]/30 border border-stone-900 rounded-2xl overflow-hidden shadow-xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-stone-900 bg-[#050505]/50">
                    <th className="px-6 py-4 text-[10px] uppercase tracking-widest font-bold text-stone-500">Герой</th>
                    <th className="px-6 py-4 text-[10px] uppercase tracking-widest font-bold text-stone-500">Возраст</th>
                    <th className="px-6 py-4 text-[10px] uppercase tracking-widest font-bold text-stone-500 text-right">Судьба</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-900">
                  {characters.map((char) => (
                    <tr key={char.id} className="hover:bg-stone-900/20 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full overflow-hidden border border-stone-800 bg-black">
                            <img 
                              src={char.imageUrl} 
                              alt="" 
                              style={{
                                objectFit: 'cover',
                                objectPosition: `${char.miniImageX ?? 50}% ${char.miniImageY ?? 50}%`,
                                transform: `scale(${char.miniImageScale ?? 1})`
                              }}
                              className="w-full h-full" 
                            />
                          </div>
                          <span className="font-medium text-stone-200">{char.name}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-xs text-stone-500 italic">{char.age}</span>
                      </td>
                      <td className="px-6 py-4 text-right space-x-4">
                        <button onClick={() => onEdit(char)} className="text-emerald-500/70 hover:text-emerald-500 text-xs font-bold uppercase tracking-tighter transition-colors">Правка</button>
                        <button onClick={() => onDelete(char.id)} className="text-stone-700 hover:text-red-500 text-xs font-bold uppercase tracking-tighter transition-colors">Стереть</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminPanel;
