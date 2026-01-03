
import React, { useState, useRef, useEffect } from 'react';

interface ImageAdjusterProps {
  imageUrl: string;
  scale: number;
  x: number;
  y: number;
  isCircular?: boolean;
  onUpdate: (updates: { scale?: number; x?: number; y?: number }) => void;
}

const ImageAdjuster: React.FC<ImageAdjusterProps> = ({ 
  imageUrl, 
  scale, 
  x, 
  y, 
  isCircular = false,
  onUpdate 
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [lastPos, setLastPos] = useState({ x: 0, y: 0 });

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    setLastPos({ x: e.clientX, y: e.clientY });
  };

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isDragging || !containerRef.current) return;

      const dx = e.clientX - lastPos.x;
      const dy = e.clientY - lastPos.y;

      // Увеличиваем диапазон и убираем clamping (зажим), 
      // чтобы можно было позиционировать картинку далеко за пределами 0-100% при зуме
      const sensitivity = 0.2; 
      const nextX = x - (dx * sensitivity) / scale;
      const nextY = y - (dy * sensitivity) / scale;

      onUpdate({ x: nextX, y: nextY });
      setLastPos({ x: e.clientX, y: e.clientY });
    };

    const handleMouseUp = () => setIsDragging(false);

    if (isDragging) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
    }

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, lastPos, x, y, scale, onUpdate]);

  return (
    <div className="space-y-4">
      <div 
        ref={containerRef}
        className={`relative overflow-hidden bg-black border border-stone-800 cursor-move group select-none shadow-2xl transition-all duration-500 hover:border-emerald-500/40 ${
          isCircular ? 'w-48 h-48 rounded-full mx-auto' : 'aspect-[4/5] rounded-3xl w-full'
        }`}
        onMouseDown={handleMouseDown}
      >
        <img 
          src={imageUrl} 
          alt="" 
          draggable={false}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: `${x}% ${y}%`,
            transformOrigin: `${x}% ${y}%`,
            transform: `scale(${scale})`,
          }}
          className="pointer-events-none transition-opacity duration-300 opacity-90 group-hover:opacity-100"
        />
        <div className="absolute inset-0 ring-1 ring-inset ring-white/5 pointer-events-none" />
        <div className="absolute inset-0 bg-emerald-500/5 opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity flex items-center justify-center">
            <div className="bg-black/60 backdrop-blur-md px-4 py-2 rounded-full border border-emerald-500/20">
              <span className="text-[9px] font-black text-emerald-400 uppercase tracking-[0.25em]">Свободное позиционирование</span>
            </div>
        </div>
      </div>
      
      <div className="bg-stone-900/60 p-4 rounded-2xl border border-stone-800/50 space-y-3 shadow-inner">
        <div className="flex justify-between items-center px-1">
          <span className="text-[10px] font-black text-stone-500 uppercase tracking-widest">Приближение</span>
          <span className="text-[10px] font-mono text-emerald-500 bg-emerald-500/10 px-2 py-0.5 rounded">{scale.toFixed(2)}x</span>
        </div>
        <input 
          type="range" 
          min="1" max="5" step="0.01" 
          value={scale} 
          onChange={(e) => onUpdate({ scale: parseFloat(e.target.value) })}
          className="w-full h-1.5 bg-stone-800 rounded-full appearance-none cursor-pointer accent-emerald-500"
        />
        <p className="text-[8px] text-stone-700 text-center uppercase tracking-tighter">Двигайте зажатой кнопкой мыши внутри окна предпросмотра</p>
      </div>
    </div>
  );
};

export default ImageAdjuster;
