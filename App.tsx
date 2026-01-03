
import React, { useState, useMemo, useEffect } from 'react';
import Layout from './components/Layout';
import CharacterCard from './components/CharacterCard';
import CharacterDetails from './components/CharacterDetails';
import CharacterForm from './components/CharacterForm';
import AdminPanel from './components/AdminPanel';
import ConnectionsGraph from './components/ConnectionsGraph';
import WorldsTab from './components/WorldsTab';
import NotesTab from './components/NotesTab';
import { INITIAL_CHARACTERS, INITIAL_TAGS } from './constants';
import { Tab, Character, RPData, WorldItem, Note } from './types';

const STORAGE_KEY = 'rp_haven_master_data_v3';

export type FilterState = 'include' | 'exclude' | 'none';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<Tab>('characters');
  const [selectedCharacterId, setSelectedCharacterId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStates, setFilterStates] = useState<Record<string, FilterState>>({});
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
          notes: parsed.notes || [],
          availableTags: parsed.availableTags || INITIAL_TAGS
        };
      } catch (e) {
        console.error('Failed to parse storage', e);
      }
    }
    return { characters: INITIAL_CHARACTERS, worlds: [], notes: [], availableTags: INITIAL_TAGS };
  });

  // Автосохранение
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    setShowSaveIndicator(true);
    const timer = setTimeout(() => setShowSaveIndicator(false), 2000);
    return () => clearTimeout(timer);
  }, [data]);

  const filteredCharacters = useMemo(() => {
    return data.characters.filter(c => {
      const matchesSearch = c.name.toLowerCase().includes(searchQuery.toLowerCase());
      
      // Логика фильтрации по тегам
      const matchesTags = Object.entries(filterStates).every(([tag, state]) => {
        if (state === 'include') return c.tags?.includes(tag);
        if (state === 'exclude') return !c.tags?.includes(tag);
        return true;
      });

      return matchesSearch && matchesTags;
    });
  }, [searchQuery, filterStates, data.characters]);

  const toggleFilterTag = (tag: string) => {
    setFilterStates(prev => {
      const currentState = prev[tag] || 'none';
      let newState: FilterState = 'none';
      
      if (currentState === 'none') newState = 'include';
      else if (currentState === 'include') newState = 'exclude';
      else newState = 'none';

      const updated = { ...prev };
      if (newState === 'none') {
        delete updated[tag];
      } else {
        updated[tag] = newState;
      }
      return updated;
    });
  };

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
  const handleUpdateTags = (availableTags: string[]) => setData(prev => ({ ...prev, availableTags }));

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
      if (!window.confirm('Внимание! Загрузка файла полностью заменит текущий прогресс. Продолжить?')) return;

      const newData: RPData = {
        characters: parsed.characters || [],
        worlds: parsed.worlds || [],
        notes: parsed.notes || [],
        availableTags: parsed.availableTags || []
      };

      setSelectedCharacterId(null);
      setEditingCharacter(null);
      setIsFormOpen(false);
      setData(newData);
    } catch (e) {
      alert('Ошибка: Файл поврежден или имеет неверную структуру.');
    }
  };

  const activeFiltersCount = Object.keys(filterStates).length;

  return (
    <Layout 
      activeTab={activeTab} 
      setActiveTab={(t) => { 
        setActiveTab(t); 
        setSelectedCharacterId(null); 
        if (t !== 'characters' && t !== 'connections') {
          setFilterStates({});
        }
      }} 
      isAdmin={isAdmin} 
      onToggleAdmin={() => setIsAdmin(!isAdmin)}
      onDownloadDB={handleDownloadDB}
      onUploadDB={handleUploadDB}
    >
      <div className={`fixed top-20 md:top-6 right-6 z-[90] transition-all duration-500 pointer-events-none ${showSaveIndicator ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-4'}`}>
        <div className="bg-emerald-950/80 border border-emerald-500/30 backdrop-blur-2xl px-5 py-2.5 rounded-2xl flex items-center gap-3 shadow-2xl">
          <div className="relative"><div className="w-2 h-2 bg-emerald-500 rounded-full"></div><div className="absolute inset-0 w-2 h-2 bg-emerald-500 rounded-full animate-ping"></div></div>
          <span className="text-[10px] uppercase tracking-[0.2em] font-black text-emerald-400">Сохранено</span>
        </div>
      </div>

      <div key={activeTab} className="animate-tab-switch">
        {activeTab === 'characters' && (
          <div className="relative">
            {!selectedCharacterId ? (
              <div key="character-list" className="animate-reveal-list space-y-8">
                <div className="space-y-6">
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 sm:gap-6">
                    <div className="relative flex-grow w-full">
                      <input 
                        type="text" placeholder="Найти по имени..." value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full bg-transparent border-none text-stone-300 placeholder-stone-800 focus:ring-0 text-2xl md:text-3xl outline-none font-serif italic py-2 md:py-4"
                      />
                      <div className="h-px w-full bg-gradient-to-r from-stone-900 via-emerald-900/30 to-stone-900"></div>
                    </div>
                    {isAdmin && (
                      <button onClick={() => { setEditingCharacter(null); setIsFormOpen(true); }} className="w-full sm:w-auto whitespace-nowrap bg-white hover:bg-emerald-50 text-black px-6 md:px-8 py-3.5 rounded-full text-[10px] uppercase tracking-widest font-black transition-all shadow-xl flex items-center justify-center gap-2">
                        Создать героя
                      </button>
                    )}
                  </div>

                  {/* Tag Filter Cloud */}
                  {data.availableTags.length > 0 && (
                    <div className="flex flex-wrap items-center gap-2 py-2 animate-in fade-in slide-in-from-top-4 duration-500">
                      <span className="text-[9px] uppercase tracking-[0.2em] font-black text-stone-600 mr-2 w-full sm:w-auto mb-2 sm:mb-0">Фильтр по тегам:</span>
                      {data.availableTags.sort().map(tag => {
                        const state = filterStates[tag] || 'none';
                        return (
                          <button
                            key={tag}
                            onClick={() => toggleFilterTag(tag)}
                            className={`px-3 py-1.5 rounded-xl text-[9px] uppercase tracking-wider font-black transition-all border flex items-center gap-2 ${
                              state === 'include'
                                ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.1)]' 
                                : state === 'exclude'
                                ? 'bg-red-500/10 border-red-500/40 text-red-400 shadow-[0_0_15px_rgba(239,68,68,0.1)]'
                                : 'bg-stone-950/30 border-stone-900/50 text-stone-700 hover:text-stone-400 hover:border-stone-700'
                            }`}
                          >
                            {state === 'include' && <span className="text-emerald-500">+</span>}
                            {state === 'exclude' && <span className="text-red-500">−</span>}
                            {tag}
                          </button>
                        );
                      })}
                      {activeFiltersCount > 0 && (
                        <button 
                          onClick={() => setFilterStates({})}
                          className="ml-2 text-[9px] uppercase tracking-[0.2em] font-black text-stone-700 hover:text-red-500 transition-colors"
                        >
                          Сбросить всё
                        </button>
                      )}
                    </div>
                  )}
                </div>

                {filteredCharacters.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-10">
                    {filteredCharacters.map((char) => <CharacterCard key={char.id} character={char} onClick={setSelectedCharacterId} />)}
                  </div>
                ) : (
                  <div className="py-20 text-center space-y-4">
                    <p className="text-stone-700 italic font-serif text-xl">Ни одна душа не соответствует вашему поиску...</p>
                    <button onClick={() => {setSearchQuery(''); setFilterStates({});}} className="text-emerald-500/50 hover:text-emerald-500 text-[10px] uppercase tracking-[0.2em] font-black transition-all">Очистить критерии</button>
                  </div>
                )}
              </div>
            ) : (
              <div key={`details-${selectedCharacterId}`} className="animate-reveal-details">
                {selectedCharacter && (
                  <CharacterDetails 
                    character={selectedCharacter} 
                    isAdmin={isAdmin} 
                    allCharacters={data.characters} 
                    availableTags={data.availableTags}
                    onBack={() => setSelectedCharacterId(null)} 
                    onSave={handleSaveCharacter} 
                    onSelectCharacter={setSelectedCharacterId} 
                  />
                )}
              </div>
            )}
          </div>
        )}

        {activeTab === 'connections' && (
          <ConnectionsGraph 
            characters={data.characters} 
            availableTags={data.availableTags}
            filterStates={filterStates}
            onToggleTag={toggleFilterTag}
            onClearFilters={() => setFilterStates({})}
            onSelectCharacter={(id) => { setSelectedCharacterId(id); setActiveTab('characters'); }} 
          />
        )}
        {activeTab === 'worlds' && <WorldsTab worlds={data.worlds} onUpdate={handleUpdateWorlds} isAdmin={isAdmin} />}
        {activeTab === 'notes' && <NotesTab notes={data.notes} onUpdate={handleUpdateNotes} isAdmin={isAdmin} />}
        {activeTab === 'admin' && isAdmin && (
          <AdminPanel 
            characters={data.characters} 
            availableTags={data.availableTags}
            onDelete={handleDeleteCharacter} 
            onEdit={(c) => { setEditingCharacter(c); setIsFormOpen(true); }} 
            onAdd={() => { setEditingCharacter(null); setIsFormOpen(true); }}
            onUpdateTags={handleUpdateTags}
          />
        )}
      </div>
      {isFormOpen && <CharacterForm initialData={editingCharacter} availableTags={data.availableTags} onSave={handleSaveCharacter} onClose={() => { setIsFormOpen(false); setEditingCharacter(null); }} />}
    </Layout>
  );
};

export default App;
