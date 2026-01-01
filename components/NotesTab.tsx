
import React, { useState } from 'react';
import { Note } from '../types';

interface NotesTabProps {
  notes: Note[];
  onUpdate: (notes: Note[]) => void;
  isAdmin: boolean;
}

const NotesTab: React.FC<NotesTabProps> = ({ notes, onUpdate, isAdmin }) => {
  const [isAdding, setIsAdding] = useState(false);
  const [newNote, setNewNote] = useState<Partial<Note>>({});

  const handleAdd = () => {
    if (!newNote.title) return;
    const note: Note = {
      id: Date.now().toString(),
      title: newNote.title || '',
      content: newNote.content || '',
      date: new Date().toLocaleDateString('ru-RU')
    };
    onUpdate([note, ...notes]);
    setIsAdding(false);
    setNewNote({});
  };

  return (
    <div className="space-y-12 animate-in fade-in duration-700 max-w-4xl mx-auto">
      <div className="flex justify-between items-baseline">
        <h1 className="text-5xl font-serif font-medium text-stone-100">Хроники</h1>
        {isAdmin && (
          <button onClick={() => setIsAdding(true)} className="text-emerald-500 text-[10px] uppercase tracking-widest font-bold hover:text-emerald-400 transition-colors">
            + Новая запись
          </button>
        )}
      </div>

      <div className="space-y-8">
        {notes.length === 0 && (
          <div className="py-20 text-center text-stone-700 italic font-serif">Здесь пока пусто. История еще не написана.</div>
        )}
        {notes.map(note => (
          <article key={note.id} className="border-l border-stone-800 pl-8 relative space-y-4 py-2 group">
            <div className="absolute -left-[5px] top-4 w-2 h-2 rounded-full bg-stone-800 group-hover:bg-emerald-500 transition-colors" />
            <div className="flex justify-between items-baseline">
              <h3 className="text-2xl font-serif text-stone-200">{note.title}</h3>
              <span className="text-[10px] font-bold text-stone-600 uppercase tracking-widest">{note.date}</span>
            </div>
            <p className="text-stone-400 leading-relaxed whitespace-pre-wrap font-light">{note.content}</p>
            {isAdmin && (
              <button 
                onClick={() => onUpdate(notes.filter(n => n.id !== note.id))}
                className="text-[9px] uppercase font-bold text-red-900/30 hover:text-red-500 pt-2 transition-colors"
              >
                Удалить запись
              </button>
            )}
          </article>
        ))}
      </div>

      {isAdding && (
        <div className="fixed inset-0 z-[110] bg-black/90 backdrop-blur-md flex items-center justify-center p-6">
          <div className="bg-[#0f0f0f] border border-stone-800 w-full max-w-2xl rounded-2xl p-10 space-y-8 shadow-2xl">
            <h2 className="text-3xl font-serif text-stone-100 italic">Перо и чернила</h2>
            <div className="space-y-6">
              <input 
                placeholder="Заголовок истории..." 
                className="w-full bg-transparent border-b border-stone-800 pb-2 text-2xl font-serif text-stone-100 outline-none focus:border-emerald-900 transition-colors"
                value={newNote.title || ''}
                onChange={e => setNewNote({...newNote, title: e.target.value})}
              />
              <textarea 
                placeholder="Что произошло сегодня в вашем мире?.." 
                className="w-full bg-[#050505] border border-stone-900 p-6 rounded-xl text-stone-300 h-64 outline-none focus:border-emerald-900/50 transition-all resize-none leading-relaxed"
                value={newNote.content || ''}
                onChange={e => setNewNote({...newNote, content: e.target.value})}
              />
            </div>
            <div className="flex gap-6">
              <button onClick={() => setIsAdding(false)} className="flex-1 py-4 text-[10px] font-bold uppercase text-stone-600 hover:text-stone-300 transition-colors">Отложить перо</button>
              <button onClick={handleAdd} className="flex-2 py-4 bg-emerald-900/20 text-emerald-500 border border-emerald-900/50 rounded-lg font-bold text-[10px] uppercase hover:bg-emerald-900/30 transition-all">Запечатлеть в вечности</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default NotesTab;
