
import React, { useState, useMemo, useEffect, useRef } from 'react';
import { Character } from '../types';

interface ConnectionsGraphProps {
  characters: Character[];
  availableTags: string[];
  filterStates: Record<string, 'include' | 'exclude' | 'none'>;
  onToggleTag: (tag: string) => void;
  onClearFilters: () => void;
  onSelectCharacter: (id: string) => void;
}

interface SimulationNodeDatum {
  index?: number;
  x?: number;
  y?: number;
  vx?: number;
  vy?: number;
  fx?: number | null;
  fy?: number | null;
}

interface SimulationLinkDatum<NodeDatum extends SimulationNodeDatum> {
  source: NodeDatum | string | number;
  target: NodeDatum | string | number;
  index?: number;
}

interface Node extends SimulationNodeDatum {
  id: string;
  name: string;
  imageUrl: string;
  miniImageScale?: number;
  miniImageX?: number;
  miniImageY?: number;
  isDimmed?: boolean;
  tags?: string[];
}

interface Link extends SimulationLinkDatum<Node> {
  source: string | Node;
  target: string | Node;
  role?: string;
  color?: string;
  isDouble?: boolean;
  isHidden?: boolean;
}

const ConnectionsGraph: React.FC<ConnectionsGraphProps> = ({ 
  characters, 
  availableTags,
  filterStates,
  onToggleTag,
  onClearFilters,
  onSelectCharacter 
}) => {
  const [hideLoners, setHideLoners] = useState(false);
  const [focusedCharacterId, setFocusedCharacterId] = useState<string | null>(null);
  const [activeMenuNode, setActiveMenuNode] = useState<{ id: string; x: number; y: number } | null>(null);
  const [tick, setTick] = useState(0); 
  const [isInitializing, setIsInitializing] = useState(true);
  const [isMounting, setIsMounting] = useState(false);
  
  const svgRef = useRef<SVGSVGElement>(null);
  const containerRef = useRef<SVGGElement>(null);
  const simulationRef = useRef<any>(null);
  const zoomRef = useRef<any>(null);
  const preservedNodes = useRef<Map<string, Node>>(new Map());
  const [currentZoom, setCurrentZoom] = useState({ x: 0, y: 0, k: 1 });

  const activeFiltersCount = Object.keys(filterStates).length;

  // Эффект "материализации" при смене фильтров или открытии вкладки
  useEffect(() => {
    setIsMounting(true);
    // Даем симуляции "прогреться" без видимых рывков
    const timer = setTimeout(() => setIsMounting(false), 2200);
    return () => clearTimeout(timer);
  }, [focusedCharacterId, hideLoners, activeFiltersCount]);

  const { nodes, links, uniqueColors } = useMemo(() => {
    const baseChars = characters.filter(c => {
      return Object.entries(filterStates).every(([tag, state]) => {
        if (state === 'include') return c.tags?.includes(tag);
        if (state === 'exclude') return !c.tags?.includes(tag);
        return true;
      });
    });

    const characterIds = new Set(baseChars.map(c => c.id));
    
    const activeInFocusIds = new Set<string>();
    if (focusedCharacterId) {
      activeInFocusIds.add(focusedCharacterId);
      baseChars.forEach(c => {
        if (c.id === focusedCharacterId) {
          c.connections?.forEach(conn => {
            if (characterIds.has(conn.id)) activeInFocusIds.add(conn.id);
          });
        }
        if (c.connections?.some(conn => conn.id === focusedCharacterId)) {
          activeInFocusIds.add(c.id);
        }
      });
    }

    // --- Логика позиционирования по тегам (Умный спавн) ---
    const tagCenters = new Map<string, { x: number, y: number }>();
    const sortedTags = [...availableTags].sort();
    const orbitRadiusX = 380;
    const orbitRadiusY = 260;
    
    // Распределяем теги по эллипсу вокруг центра
    sortedTags.forEach((tag, index) => {
      const angle = (index / sortedTags.length) * 2 * Math.PI;
      tagCenters.set(tag, {
        x: 500 + Math.cos(angle) * orbitRadiusX,
        y: 350 + Math.sin(angle) * orbitRadiusY
      });
    });

    const finalNodes: Node[] = baseChars.map(c => {
      const prev = preservedNodes.current.get(c.id);
      let isDimmed = false;
      
      if (focusedCharacterId) {
        isDimmed = !activeInFocusIds.has(c.id);
      } else if (hideLoners) {
        const outgoing = c.connections || [];
        const incoming = baseChars.filter(other => 
          other.id !== c.id && other.connections?.some(conn => conn.id === c.id)
        );
        isDimmed = (outgoing.length + incoming.length) === 0;
      }

      // Вычисляем точку спавна
      let spawnX = 500;
      let spawnY = 350;

      // Если нода уже была, используем её координаты, иначе вычисляем новые
      if (!prev) {
        if (c.tags && c.tags.length > 0) {
          let totalX = 0;
          let totalY = 0;
          let count = 0;

          c.tags.forEach(tag => {
            const center = tagCenters.get(tag);
            if (center) {
              totalX += center.x;
              totalY += center.y;
              count++;
            }
          });

          if (count > 0) {
            // Средняя точка между всеми тегами персонажа
            spawnX = totalX / count;
            spawnY = totalY / count;
            // Добавляем случайность, чтобы не слипались
            spawnX += (Math.random() - 0.5) * 80; 
            spawnY += (Math.random() - 0.5) * 80;
          } else {
             // Теги есть, но их нет в availableTags (редкий случай)
             spawnX += (Math.random() - 0.5) * 150;
             spawnY += (Math.random() - 0.5) * 150;
          }
        } else {
          // Без тегов - спавним ближе к центру, но рассыпчато
          spawnX += (Math.random() - 0.5) * 120;
          spawnY += (Math.random() - 0.5) * 120;
        }
      }

      return {
        id: c.id,
        name: c.name,
        imageUrl: c.imageUrl,
        miniImageScale: c.miniImageScale,
        miniImageX: c.miniImageX,
        miniImageY: c.miniImageY,
        x: prev?.x ?? spawnX,
        y: prev?.y ?? spawnY,
        vx: prev?.vx,
        vy: prev?.vy,
        isDimmed,
        tags: c.tags // Передаем теги в ноду для физики
      };
    });

    const nextPreserved = new Map<string, Node>();
    finalNodes.forEach(n => nextPreserved.set(n.id, n));
    preservedNodes.current = nextPreserved;

    const finalLinks: Link[] = [];
    const colors = new Set<string>();
    const linkPairs = new Map<string, boolean>();

    baseChars.forEach(char => {
      char.connections?.forEach(conn => {
        if (characterIds.has(conn.id)) {
          const color = conn.color || '#10b981';
          colors.add(color);
          let isHidden = false;
          if (focusedCharacterId) {
            isHidden = char.id !== focusedCharacterId && conn.id !== focusedCharacterId;
          }
          finalLinks.push({
            source: char.id, target: conn.id, role: conn.role, 
            color, isDouble: false, isHidden
          });
          linkPairs.set(`${char.id}-${conn.id}`, true);
        }
      });
    });

    finalLinks.forEach(link => {
      const sId = typeof link.source === 'string' ? link.source : (link.source as Node).id;
      const tId = typeof link.target === 'string' ? link.target : (link.target as Node).id;
      if (linkPairs.has(`${tId}-${sId}`)) link.isDouble = true;
    });

    return { nodes: finalNodes, links: finalLinks, uniqueColors: Array.from(colors) };
  }, [characters, hideLoners, focusedCharacterId, filterStates, availableTags]);

  const transitionToNode = (nodeId: string) => {
    if (!svgRef.current || !zoomRef.current) return;
    const node = nodes.find(n => n.id === nodeId);
    if (!node || node.x === undefined || node.y === undefined) return;

    import('https://esm.sh/d3@7').then(d3 => {
      const svg = d3.select(svgRef.current);
      const width = 1000;
      const height = 700;
      const k = 0.8; 
      const x = width / 2 - node.x * k;
      const y = height / 2 - node.y * k;

      svg.transition()
        .duration(1200)
        .ease(d3.easePolyInOut.exponent(3))
        .call(zoomRef.current.transform, d3.zoomIdentity.translate(x, y).scale(k));
    });
  };

  useEffect(() => {
    if (focusedCharacterId) {
      const timer = setTimeout(() => transitionToNode(focusedCharacterId), 100);
      return () => clearTimeout(timer);
    }
  }, [focusedCharacterId]);

  useEffect(() => {
    if (!svgRef.current) return;
    setIsInitializing(true);

    import('https://esm.sh/d3@7').then(d3 => {
      const svg = d3.select(svgRef.current);
      const container = d3.select(containerRef.current);
      
      const zoom = d3.zoom().scaleExtent([0.1, 4]).on('zoom', (event: any) => {
        container.attr('transform', event.transform);
        setCurrentZoom({ x: event.transform.x, y: event.transform.y, k: event.transform.k });
        setActiveMenuNode(null);
      });
      zoomRef.current = zoom;
      svg.call(zoom as any);

      // Физика графа
      const simulation = d3.forceSimulation(nodes)
        .force("link", d3.forceLink(links.filter(l => !l.isHidden))
          .id((d: any) => d.id)
          .distance((d: any) => {
            // Эластичная логика работает всегда (включая фокус)
            const sourceTags = (d.source as Node).tags || [];
            const targetTags = (d.target as Node).tags || [];
            
            const hasSharedTag = sourceTags.some(t => targetTags.includes(t));
            
            if (sourceTags.length === 0 || targetTags.length === 0) return 250;

            return hasSharedTag ? 150 : 450;
          })
          // Сила тоже остается маленькой, чтобы сохранялась эластичность
          .strength(focusedCharacterId ? 0.05 : 0.03)) 
        .force("charge", d3.forceManyBody()
          // Усиленное отталкивание
          .strength(focusedCharacterId ? -2000 : -1200)) 
        .force("center", d3.forceCenter(500, 350)) // Центр масс
        .force("gravityX", d3.forceX(500).strength(0.005)) // Гравитация X
        .force("gravityY", d3.forceY(350).strength(0.005)) // Гравитация Y
        .force("collision", d3.forceCollide().radius(75)) // Коллизия
        .alphaDecay(0.06); // Медленное затухание для плавного дрейфа

      simulation.on("tick", () => {
        setTick(t => t + 1);
        if (simulation.alpha() < 0.2) setIsInitializing(false);
      });
      simulationRef.current = simulation;

      const drag = (sim: any) => {
        function dragstarted(event: any, d: Node) {
          if (!event.active) sim.alphaTarget(0.3).restart();
          d.fx = d.x; d.fy = d.y;
          setActiveMenuNode(null);
        }
        function dragged(event: any, d: Node) { d.fx = event.x; d.fy = event.y; }
        function dragended(event: any, d: Node) {
          if (!event.active) sim.alphaTarget(0);
          d.fx = null; d.fy = null;
        }
        return d3.drag().on("start", dragstarted).on("drag", dragged).on("end", dragended);
      };

      container.selectAll(".node-group").data(nodes).call(drag(simulation) as any);
      return () => simulation.stop();
    });
  }, [nodes, links]);

  const getLinkGraphics = (link: Link) => {
    const s = typeof link.source === 'string' ? nodes.find(n => n.id === link.source) : link.source as Node;
    const t = typeof link.target === 'string' ? nodes.find(n => n.id === link.target) : link.target as Node;
    if (!s?.x || !s?.y || !t?.x || !t?.y) return null;
    const r = 52; 
    const dx = t.x - s.x;
    const dy = t.y - s.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    if (dist < r * 2.2) return null;
    const unitX = dx / dist; const unitY = dy / dist;
    const startX = s.x + r * unitX; const startY = s.y + r * unitY;
    const endX = t.x - r * unitX; const endY = t.y - r * unitY;
    
    let path = "";
    let textPos = { x: 0, y: 0 };
    if (link.isDouble) {
      const bend = 50;
      const midX = (s.x + t.x) / 2 + (-unitY * bend);
      const midY = (s.y + t.y) / 2 + (unitX * bend);
      path = `M${startX},${startY} Q${midX},${midY} ${endX},${endY}`;
      textPos.x = 0.25 * startX + 0.5 * midX + 0.25 * endX;
      textPos.y = 0.25 * startY + 0.5 * midY + 0.25 * endY;
    } else {
      path = `M${startX},${startY} L${endX},${endY}`;
      textPos.x = (startX + endX) / 2;
      textPos.y = (startY + endY) / 2;
    }
    return { path, textPos };
  };

  const sanitizeColorId = (color: string) => color.replace('#', '');

  return (
    <div className={`flex flex-col h-full space-y-4 md:space-y-4 select-none relative ${isMounting ? 'is-mounting' : ''}`} onClick={() => setActiveMenuNode(null)}>
      <div className="bg-[#0f0f0f]/50 border border-stone-900 rounded-2xl p-4 flex flex-col gap-4 backdrop-blur-sm shadow-lg">
        
        {/* Верхний ряд: Настройки отображения */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-4 md:gap-6">
            <label className="flex items-center gap-2 cursor-pointer group">
              <input type="checkbox" checked={hideLoners} disabled={!!focusedCharacterId} onChange={(e) => setHideLoners(e.target.checked)} className="sr-only" />
              <div className={`w-4 h-4 border border-stone-700 rounded transition-colors ${hideLoners ? 'bg-emerald-600 border-emerald-500' : 'bg-transparent'}`}>
                {hideLoners && <svg className="w-3.5 h-3.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>}
              </div>
              <span className={`text-[11px] uppercase tracking-wider font-bold text-stone-500 group-hover:text-stone-300 transition-colors ${focusedCharacterId ? 'opacity-30' : ''}`}>Скрыть одиночек</span>
            </label>
            <div className="hidden md:block h-4 w-px bg-stone-900 mx-2"></div>
            <div className="text-[9px] uppercase tracking-[0.2em] font-bold text-stone-700">
              ЛКМ: тянуть • Скролл: зум
            </div>
          </div>
          {focusedCharacterId && (
            <button onClick={() => { setFocusedCharacterId(null); setIsInitializing(true); }} className="w-full md:w-auto bg-emerald-950/30 border border-emerald-900/50 text-emerald-500 px-4 py-2 rounded-full text-[10px] uppercase tracking-[0.2em] font-black hover:bg-emerald-900/40 transition-all">Сбросить фокус</button>
          )}
        </div>

        {/* Нижний ряд: Фильтры по тегам */}
        {availableTags.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-stone-800/50 animate-in fade-in slide-in-from-top-1 duration-500">
            <span className="text-[9px] uppercase tracking-[0.2em] font-black text-stone-600 mr-2">Фильтр:</span>
            {availableTags.sort().map(tag => {
              const state = filterStates[tag] || 'none';
              return (
                <button
                  key={tag}
                  onClick={() => onToggleTag(tag)}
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
                onClick={onClearFilters}
                className="ml-2 text-[9px] uppercase tracking-[0.2em] font-black text-stone-700 hover:text-red-500 transition-colors"
              >
                Сбросить
              </button>
            )}
          </div>
        )}
      </div>
      
      <div className="relative w-full h-[500px] md:h-[700px] bg-[#030303] border border-stone-900 rounded-2xl overflow-hidden shadow-2xl graph-container-reveal">
        <svg ref={svgRef} viewBox="0 0 1000 700" className="w-full h-full touch-none cursor-grab active:cursor-grabbing">
          <defs>
            {uniqueColors.map(color => (
              <marker key={`arrow-${sanitizeColorId(color)}`} id={`arrow-${sanitizeColorId(color)}`} markerWidth="8" markerHeight="6" refX="7.5" refY="3" orient="auto">
                <path d="M0,0 L8,3 L0,6" fill={color} />
              </marker>
            ))}
          </defs>
          <g ref={containerRef}>
            {links.map((link, i) => {
              const graphics = getLinkGraphics(link);
              if (!graphics) return null;
              const color = link.color || '#10b981';
              const isHidden = link.isHidden;
              
              return (
                <g key={`link-${i}-${tick}`} className={`transition-opacity duration-700 ${isHidden ? 'opacity-0' : 'opacity-100'}`}>
                  <path 
                    d={graphics.path} 
                    fill="none" 
                    stroke={color} 
                    strokeWidth={focusedCharacterId ? "3" : "1.5"} 
                    strokeOpacity={focusedCharacterId ? "0.8" : "0.3"} 
                    markerEnd={`url(#arrow-${sanitizeColorId(color)})`} 
                    className="link-path"
                    style={isMounting ? { animationDelay: `${i * 0.015}s` } : {}}
                  />
                  {focusedCharacterId && link.role && !isHidden && (
                     <g transform={`translate(${graphics.textPos.x}, ${graphics.textPos.y})`}>
                       <text dy="-14" textAnchor="middle" className="fill-[#030303] text-[10px] font-bold uppercase tracking-[0.2em]" style={{ paintOrder: 'stroke', stroke: '#030303', strokeWidth: '5px' }}>{link.role}</text>
                       <text dy="-14" textAnchor="middle" fill={color} className="text-[10px] font-bold uppercase tracking-[0.2em] opacity-90">{link.role}</text>
                     </g>
                  )}
                </g>
              );
            })}
            {nodes.map((node, i) => {
              const isFocused = focusedCharacterId === node.id;
              return (
                <g 
                  key={node.id} 
                  transform={`translate(${node.x || 500}, ${node.y || 350})`} 
                  className={`node-group cursor-pointer group ${node.isDimmed ? 'opacity-0 pointer-events-none' : 'opacity-100'}`} 
                  onClick={(e) => {
                    e.stopPropagation();
                    if (node.x && node.y) {
                      const menuX = node.x * currentZoom.k + currentZoom.x;
                      const menuY = node.y * currentZoom.k + currentZoom.y;
                      setActiveMenuNode({ id: node.id, x: menuX, y: menuY });
                    }
                  }}
                >
                  <g className="node-animator" style={isMounting ? { animationDelay: `${i * 0.06}s` } : {}}>
                    <g className="node-content">
                      <circle r="48" fill="#1c1917" />
                      <circle r="46" fill="#050505" stroke={isFocused ? "#10b981" : "#292524"} strokeWidth={isFocused ? "4" : "1.5"} />
                      <clipPath id={`clip-${node.id}`}><circle r="45" /></clipPath>
                      <foreignObject x="-45" y="-45" width="90" height="90" clipPath={`url(#clip-${node.id})`}>
                        <div className="w-full h-full bg-black flex items-center justify-center overflow-hidden">
                          <img 
                            src={node.imageUrl} 
                            alt=""
                            style={{
                              width: '100%', height: '100%', objectFit: 'cover',
                              objectPosition: `${node.miniImageX ?? 50}% ${node.miniImageY ?? 50}%`,
                              transformOrigin: `${node.miniImageX ?? 50}% ${node.miniImageY ?? 50}%`,
                              transform: `scale(${node.miniImageScale ?? 1})`,
                            }}
                            className="opacity-90 group-hover:opacity-100 group-hover:scale-110 transition-all duration-500"
                          />
                        </div>
                      </foreignObject>
                    </g>
                    <text y="70" textAnchor="middle" className="fill-stone-500 text-[12px] font-bold uppercase tracking-[0.15em] group-hover:fill-stone-100 transition-colors drop-shadow-[0_2px_2px_rgba(0,0,0,0.8)] font-serif">{node.name}</text>
                  </g>
                </g>
              );
            })}
          </g>
        </svg>

        {isInitializing && (
          <div className="absolute inset-0 bg-[#030303]/40 flex items-center justify-center backdrop-blur-[1px] pointer-events-none">
            <div className="text-[10px] uppercase tracking-[0.4em] font-black text-emerald-500/50 animate-pulse">Синхронизация душ...</div>
          </div>
        )}

        {activeMenuNode && (
          <div className="absolute z-[100] animate-in zoom-in-95 fade-in duration-300" style={{ left: activeMenuNode.x + 40, top: activeMenuNode.y - 40 }} onClick={(e) => e.stopPropagation()}>
            <div className="bg-[#0f0f0f]/95 border border-stone-800 rounded-xl overflow-hidden shadow-2xl min-w-[200px] backdrop-blur-md">
              <button onClick={() => onSelectCharacter(activeMenuNode.id)} className="w-full text-left px-5 py-3 text-[11px] uppercase tracking-wider font-bold text-stone-200 hover:bg-emerald-900/40 border-b border-stone-900">Открыть анкету</button>
              <button onClick={() => { setFocusedCharacterId(activeMenuNode.id); setActiveMenuNode(null); setIsInitializing(true); }} className="w-full text-left px-5 py-3 text-[11px] uppercase tracking-wider font-bold text-emerald-400 hover:bg-emerald-900/40">Сфокусировать связи</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ConnectionsGraph;
