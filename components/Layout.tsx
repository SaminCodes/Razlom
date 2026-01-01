
import React, { useRef } from 'react';
import { Tab } from '../types';

interface LayoutProps {
  children: React.ReactNode;
  activeTab: Tab;
  setActiveTab: (tab: Tab) => void;
  isAdmin: boolean;
  onToggleAdmin: () => void;
  onDownloadDB: () => void;
  onUploadDB: (data: string) => void;
}

const Layout: React.FC<LayoutProps> = ({ 
  children, 
  activeTab, 
  setActiveTab, 
  isAdmin, 
  onToggleAdmin, 
  onDownloadDB,
  onUploadDB
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const menuItems: { id: Tab; label: string; adminOnly?: boolean }[] = [
    { id: 'characters', label: 'Персонажи' },
    { id: 'connections', label: 'Связи' },
    { id: 'worlds', label: 'Миры' },
    { id: 'notes', label: 'Заметки' },
    { id: 'admin', label: 'Админ-панель', adminOnly: true },
  ];

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result;
      if (typeof content === 'string') {
        onUploadDB(content);
      }
    };
    reader.readAsText(file);
    // Reset input
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="min-h-screen flex bg-[#050505] text-stone-300">
      {/* Sidebar */}
      <aside className="w-64 border-r border-stone-900 flex flex-col fixed h-screen bg-[#050505] z-50">
        <div className="p-8">
          <h1 className="text-xl font-serif font-bold tracking-[0.2em] text-stone-400 uppercase">Разлом</h1>
        </div>

        <nav className="flex-grow px-4 space-y-2">
          {menuItems.filter(item => !item.adminOnly || isAdmin).map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full text-left px-4 py-3 rounded-lg text-sm font-medium transition-all ${
                activeTab === item.id
                  ? 'bg-stone-900 text-stone-100 border-l-2 border-emerald-500 rounded-l-none'
                  : 'hover:bg-stone-900/50 text-stone-500 hover:text-stone-300'
              } ${item.adminOnly ? 'text-emerald-500/70' : ''}`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <div className="p-6 space-y-4">
          <button 
            onClick={onToggleAdmin}
            className={`w-full py-3 text-[10px] uppercase tracking-widest font-bold rounded-md transition-all border ${
              isAdmin 
                ? 'bg-emerald-950/20 border-emerald-900/50 text-emerald-500 shadow-lg shadow-emerald-900/10' 
                : 'bg-stone-900/50 hover:bg-stone-900 border-stone-800 text-stone-400'
            }`}
          >
            {isAdmin ? 'Выйти (Админ)' : 'Войти как админ'}
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-grow ml-64 min-h-screen relative">
        <div className="max-w-6xl mx-auto px-12 py-12">
          {children}
        </div>
        
        {/* Floating Controls */}
        <div className="fixed bottom-8 right-8 flex gap-3 z-50">
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileChange} 
            accept=".json" 
            className="hidden" 
          />
          <button 
            onClick={() => fileInputRef.current?.click()}
            className="px-5 py-2.5 bg-emerald-900/20 hover:bg-emerald-900/30 border border-emerald-900/50 rounded-full text-[10px] uppercase tracking-widest font-bold text-emerald-500 transition-all backdrop-blur-sm shadow-lg shadow-emerald-900/10"
          >
            Загрузить БД
          </button>
          <button 
            onClick={onDownloadDB}
            className="px-5 py-2.5 bg-stone-900/80 hover:bg-stone-800 border border-stone-700 rounded-full text-[10px] uppercase tracking-widest font-bold text-stone-300 transition-all backdrop-blur-sm"
          >
            Скачать БД
          </button>
        </div>
      </main>
    </div>
  );
};

export default Layout;
