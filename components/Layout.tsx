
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

  const menuItems: { id: Tab; label: string; icon: React.ReactNode; adminOnly?: boolean }[] = [
    { 
      id: 'characters', 
      label: 'Герои',
      icon: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
    },
    { 
      id: 'connections', 
      label: 'Связи',
      icon: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
    },
    { 
      id: 'worlds', 
      label: 'Мир',
      icon: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
    },
    { 
      id: 'notes', 
      label: 'Заметки',
      icon: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
    },
    { 
      id: 'admin', 
      label: 'Админ', 
      adminOnly: true,
      icon: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
    },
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
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-[#050505] text-stone-300">
      
      {/* Mobile Header */}
      <div className="md:hidden flex items-center justify-between px-6 py-5 border-b border-stone-900 bg-[#050505]/95 backdrop-blur sticky top-0 z-40">
        <h1 className="text-lg font-serif font-bold tracking-[0.2em] text-stone-400 uppercase">Разлом</h1>
        <button 
          onClick={onToggleAdmin}
          className={`p-2 rounded-lg transition-all border ${
            isAdmin 
              ? 'bg-emerald-950/20 border-emerald-900/50 text-emerald-500' 
              : 'bg-stone-900/50 border-stone-800 text-stone-500'
          }`}
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
          </svg>
        </button>
      </div>

      {/* Desktop Sidebar */}
      <aside className="hidden md:flex w-64 border-r border-stone-900 flex-col fixed h-screen bg-[#050505] z-50">
        <div className="p-8">
          <h1 className="text-xl font-serif font-bold tracking-[0.2em] text-stone-400 uppercase">Разлом</h1>
        </div>

        <nav className="flex-grow px-4 space-y-2">
          {menuItems.filter(item => !item.adminOnly || isAdmin).map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full text-left px-4 py-3 rounded-lg text-sm font-medium transition-all flex items-center gap-3 ${
                activeTab === item.id
                  ? 'bg-stone-900 text-stone-100 border-l-2 border-emerald-500 rounded-l-none'
                  : 'hover:bg-stone-900/50 text-stone-500 hover:text-stone-300'
              } ${item.adminOnly ? 'text-emerald-500/70' : ''}`}
            >
              <svg className="w-5 h-5 opacity-70" fill="none" viewBox="0 0 24 24" stroke="currentColor">{item.icon}</svg>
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

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 w-full bg-[#050505]/95 backdrop-blur-xl border-t border-stone-900 z-50 px-2 pb-safe-area">
        <div className="flex justify-around items-center">
          {menuItems.filter(item => !item.adminOnly || isAdmin).map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center justify-center py-3 px-2 w-full transition-all ${
                activeTab === item.id
                  ? 'text-emerald-500'
                  : 'text-stone-600'
              }`}
            >
              <svg className="w-6 h-6 mb-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                {item.icon}
              </svg>
              <span className="text-[9px] uppercase font-bold tracking-wider">{item.label}</span>
            </button>
          ))}
        </div>
      </nav>

      {/* Main Content Area */}
      <main className="flex-grow md:ml-64 min-h-screen relative pb-24 md:pb-0">
        <div className="max-w-6xl mx-auto px-4 py-8 md:px-12 md:py-12">
          {children}
        </div>
        
        {/* Floating Controls */}
        <div className="fixed bottom-24 md:bottom-8 right-4 md:right-8 flex gap-3 z-40 scale-90 md:scale-100 origin-bottom-right">
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileChange} 
            accept=".json" 
            className="hidden" 
          />
          <button 
            onClick={() => fileInputRef.current?.click()}
            className="px-4 py-2 md:px-5 md:py-2.5 bg-emerald-900/20 hover:bg-emerald-900/30 border border-emerald-900/50 rounded-full text-[9px] md:text-[10px] uppercase tracking-widest font-bold text-emerald-500 transition-all backdrop-blur-sm shadow-lg shadow-emerald-900/10"
          >
            Загрузить БД
          </button>
          <button 
            onClick={onDownloadDB}
            className="px-4 py-2 md:px-5 md:py-2.5 bg-stone-900/80 hover:bg-stone-800 border border-stone-700 rounded-full text-[9px] md:text-[10px] uppercase tracking-widest font-bold text-stone-300 transition-all backdrop-blur-sm"
          >
            Скачать БД
          </button>
        </div>
      </main>
    </div>
  );
};

export default Layout;
