
import React, { useState, useMemo, useEffect } from 'react';
import Layout from './components/Layout';
import CharacterCard from './components/CharacterCard';
import CharacterDetails from './components/CharacterDetails';
import CharacterForm from './components/CharacterForm';
import AdminPanel from './components/AdminPanel';
import ConnectionsGraph from './components/ConnectionsGraph';
import WorldsTab from './components/WorldsTab';
import NotesTab from './components/NotesTab';
import { INITIAL_CHARACTERS } from './constants';
import { Tab, Character, RPData, WorldItem, Note } from './types';

const STORAGE_KEY = 'rp_haven_master_data_v3';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<Tab>('characters');
  const [selectedCharacterId, setSelectedCharacterId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isAdmin, setIsAdmin] = useState(false);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingCharacter, setEditingCharacter] = useState<Character | null>(null);
  const [showSaveIndicator, setShowSaveIndicator] = useState(false);

  // Состояние данных
  const [data, setData] = useState<RPData>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        return {
          characters: parsed.characters || INITIAL_CHARACTERS,
          worlds: parsed.worlds || [],
          notes: parsed.notes || []
        };
      } catch (e) {
        console.error('Failed to parse storage', e);
      }
    }
    return { characters: INITIAL_CHARACTERS, worlds: [], notes: [] };
  });

  // Автосохранение
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    setShowSaveIndicator(true);
    const timer = setTimeout(() => setShowSaveIndicator(false), 2000);
    return () => clearTimeout(timer);
  }, [data]);

  const filteredCharacters = useMemo(() => {
    return data.characters.filter(c => 
      c.name.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [searchQuery, data.characters]);

  const selectedCharacter = useMemo(() => {
    return data.characters.find(c => c.id === selectedCharacterId);
  }, [selectedCharacterId, data.characters]);

  const handleSaveCharacter = (char: Character) => {
    setData(prev => ({
      ...prev,
      characters: prev.characters.some(c => c.id === char.id)
        ? prev.characters.map(c => c.id === char.id ? char : c)
        : [...prev.characters, char]
    }));
    setIsFormOpen(false);
    setEditingCharacter(null);
  };

  const handleUpdateWorlds = (worlds: WorldItem[]) => setData(prev => ({ ...prev, worlds }));
  const handleUpdateNotes = (notes: Note[]) => setData(prev => ({ ...prev, notes }));

  const handleDeleteCharacter = (id: string) => {
    if (window.confirm('Стереть эту душу из истории?')) {
      setData(prev => ({
        ...prev,
        characters: prev.characters.filter(c => c.id !== id)
      }));
      if (selectedCharacterId === id) setSelectedCharacterId(null);
    }
  };

  const handleDownloadDB = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `rp-vault-${new Date().toISOString().slice(0,10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleUploadDB = (jsonContent: string) => {
    try {
      const parsed = JSON.parse(jsonContent);
      
      if (!window.confirm('Внимание! Загрузка файла полностью заменит текущий прогресс. Продолжить?')) {
        return;
      }

      // Формируем новый объект данных, поддерживая оба формата (массив или объект)
      const newData: RPData = {
        characters: Array.isArray(parsed) ? parsed : (parsed.characters || []),
        worlds: parsed.worlds || [],
        notes: parsed.notes || []
      };

      // Сброс всех состояний выбора
      setSelectedCharacterId(null);
      setEditingCharacter(null);
      setIsFormOpen(false);

      // Принудительное обновление через новый объект
      setData({ ...newData });
      
      // Маленький хак для обновления DOM: переключаем вкладку туда-сюда
      const current = activeTab;
      setActiveTab('notes');
      setTimeout(() => {
        setActiveTab(current);
        alert(`Мир успешно воссоздан!\nГероев: ${newData.characters.length}\nЗаписей: ${newData.notes.length}`);
      }, 10);

    } catch (e) {
      console.error('Critical Upload Error:', e);
      alert('Ошибка: Файл поврежден или имеет неверную структуру.');
    }
  };

  return (
    <Layout 
      activeTab={activeTab} 
      setActiveTab={(t) => { setActiveTab(t); setSelectedCharacterId(null); }} 
      isAdmin={isAdmin} 
      onToggleAdmin={() => setIsAdmin(!isAdmin)}
      onDownloadDB={handleDownloadDB}
      onUploadDB={handleUploadDB}
    >
      {/* Save Indicator */}
      <div className={`fixed top-6 right-6 z-[100] transition-all duration-500 pointer-events-none ${showSaveIndicator ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-4'}`}>
        <div className="bg-emerald-950/80 border border-emerald-500/30 backdrop-blur-2xl px-5 py-2.5 rounded-2xl flex items-center gap-3 shadow-2xl">
          <div className="relative">
            <div className="w-2 h-2 bg-emerald-500 rounded-full"></div>
            <div className="absolute inset-0 w-2 h-2 bg-emerald-500 rounded-full animate-ping"></div>
          </div>
          <span className="text-[10px] uppercase tracking-[0.2em] font-black text-emerald-400">Хроники синхронны</span>
        </div>
      </div>

      {activeTab === 'characters' && (
        <>
          {!selectedCharacterId ? (
            <div className="space-y-12 animate-in fade-in slide-in-from-bottom-8 duration-1000">
              <div className="flex justify-between items-end border-b border-stone-900 pb-8">
                <div className="space-y-3">
                   <h1 className="text-7xl font-serif font-medium text-stone-100 tracking-tight">Души</h1>
                   <p className="text-stone-500 font-light tracking-widest uppercase text-[10px]">Те, чьи судьбы переплетены в Разломе</p>
                </div>
                {isAdmin && (
                  <button onClick={() => { setEditingCharacter(null); setIsFormOpen(true); }} className="bg-white hover:bg-emerald-50 text-black px-10 py-4 rounded-full text-[11px] uppercase tracking-widest font-black transition-all shadow-xl active:scale-95">
                    Создать героя
                  </button>
                )}
              </div>
              <div className="relative">
                <input 
                  type="text" 
                  placeholder="Найти по имени..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-transparent border-none text-stone-300 placeholder-stone-800 focus:ring-0 text-3xl outline-none font-serif italic py-4"
                />
                <div className="h-px w-full bg-gradient-to-r from-stone-900 via-emerald-900/30 to-stone-900"></div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
                {filteredCharacters.map((char) => (
                  <CharacterCard key={char.id} character={char} onClick={setSelectedCharacterId} />
                ))}
              </div>
            </div>
          ) : (
            selectedCharacter && (
              <CharacterDetails 
                character={selectedCharacter} 
                isAdmin={isAdmin}
                allCharacters={data.characters}
                onBack={() => setSelectedCharacterId(null)} 
                onSave={handleSaveCharacter}
                onSelectCharacter={setSelectedCharacterId}
              />
            )
          )}
        </>
      )}

      {activeTab === 'connections' && (
        <ConnectionsGraph characters={data.characters} onSelectCharacter={(id) => { setSelectedCharacterId(id); setActiveTab('characters'); }} />
      )}

      {activeTab === 'worlds' && (
        <WorldsTab worlds={data.worlds} onUpdate={handleUpdateWorlds} isAdmin={isAdmin} />
      )}

      {activeTab === 'notes' && (
        <NotesTab notes={data.notes} onUpdate={handleUpdateNotes} isAdmin={isAdmin} />
      )}

      {activeTab === 'admin' && isAdmin && (
        <AdminPanel 
          characters={data.characters}
          onDelete={handleDeleteCharacter}
          onEdit={(c) => { setEditingCharacter(c); setIsFormOpen(true); }}
          onAdd={() => { setEditingCharacter(null); setIsFormOpen(true); }}
        />
      )}

      {isFormOpen && (
        <CharacterForm 
          initialData={editingCharacter}
          onSave={handleSaveCharacter} 
          onClose={() => { setIsFormOpen(false); setEditingCharacter(null); }} 
        />
      )}
    </Layout>
  );
};

export default App;
