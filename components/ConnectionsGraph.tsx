
import React, { useState, useMemo, useEffect, useRef } from 'react';
import { Character } from '../types';

interface ConnectionsGraphProps {
  characters: Character[];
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
}

interface Link extends SimulationLinkDatum<Node> {
  source: string | Node;
  target: string | Node;
  role?: string;
  color?: string;
  isDouble?: boolean;
}

const ConnectionsGraph: React.FC<ConnectionsGraphProps> = ({ characters, onSelectCharacter }) => {
  const [hideLoners, setHideLoners] = useState(false);
  const [focusedCharacterId, setFocusedCharacterId] = useState<string | null>(null);
  const [activeMenuNode, setActiveMenuNode] = useState<{ id: string; x: number; y: number } | null>(null);
  const [tick, setTick] = useState(0); 
  
  const svgRef = useRef<SVGSVGElement>(null);
  const containerRef = useRef<SVGGElement>(null);
  const simulationRef = useRef<any>(null);
  const [currentZoom, setCurrentZoom] = useState({ x: 0, y: 0, k: 1 });

  const { nodes, links, uniqueColors } = useMemo(() => {
    let baseChars = [...characters];
    
    if (hideLoners && !focusedCharacterId) {
      baseChars = baseChars.filter(char => {
        const outgoing = char.connections || [];
        const incoming = characters.filter(c => 
          c.id !== char.id && c.connections?.some(conn => conn.id === char.id)
        );
        const uniquePartners = new Set([
          ...outgoing.map(c => c.id),
          ...incoming.map(c => c.id)
        ]);
        return uniquePartners.size >= 2;
      });
    }

    if (focusedCharacterId) {
      const connectedIds = new Set<string>();
      connectedIds.add(focusedCharacterId);
      characters.forEach(c => {
        if (c.id === focusedCharacterId) {
          c.connections?.forEach(conn => connectedIds.add(conn.id));
        }
        if (c.connections?.some(conn => conn.id === focusedCharacterId)) {
          connectedIds.add(c.id);
        }
      });
      baseChars = characters.filter(c => connectedIds.has(c.id));
    }

    const characterIds = new Set(baseChars.map(c => c.id));
    const finalNodes: Node[] = baseChars.map(c => ({
      id: c.id,
      name: c.name,
      imageUrl: c.imageUrl,
      miniImageScale: c.miniImageScale,
      miniImageX: c.miniImageX,
      miniImageY: c.miniImageY
    }));

    const finalLinks: Link[] = [];
    const linkPairs = new Map<string, boolean>();
    const colors = new Set<string>();

    baseChars.forEach(char => {
      char.connections?.forEach(conn => {
        if (characterIds.has(conn.id)) {
          if (focusedCharacterId && char.id !== focusedCharacterId && conn.id !== focusedCharacterId) return;
          const color = conn.color || '#10b981';
          colors.add(color);
          finalLinks.push({
            source: char.id,
            target: conn.id,
            role: conn.role,
            color: color,
            isDouble: false
          });
          linkPairs.set(`${char.id}-${conn.id}`, true);
        }
      });
    });

    finalLinks.forEach(link => {
      const sId = typeof link.source === 'string' ? link.source : (link.source as Node).id;
      const tId = typeof link.target === 'string' ? link.target : (link.target as Node).id;
      if (linkPairs.has(`${tId}-${sId}`)) {
        link.isDouble = true;
      }
    });

    return { nodes: finalNodes, links: finalLinks, uniqueColors: Array.from(colors) };
  }, [characters, hideLoners, focusedCharacterId]);

  useEffect(() => {
    if (!svgRef.current) return;
    const width = 1000;
    const height = 700;
    import('https://esm.sh/d3@7').then(d3 => {
      const svg = d3.select(svgRef.current);
      const container = d3.select(containerRef.current);
      const zoom = d3.zoom().scaleExtent([0.1, 4]).on('zoom', (event: any) => {
        container.attr('transform', event.transform);
        setCurrentZoom({ x: event.transform.x, y: event.transform.y, k: event.transform.k });
        setActiveMenuNode(null);
      });
      svg.call(zoom);
      const simulation = d3.forceSimulation(nodes)
        .force("link", d3.forceLink(links).id((d: any) => d.id).distance(240))
        .force("charge", d3.forceManyBody().strength(-1800))
        .force("center", d3.forceCenter(width / 2, height / 2))
        .force("collision", d3.forceCollide().radius(120));
      simulation.on("tick", () => setTick(t => t + 1));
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
    const s = link.source as Node;
    const t = link.target as Node;
    if (!s || !t || s.x === undefined || s.y === undefined || t.x === undefined || t.y === undefined) return null;
    const r = 52; // Радиус для стрелки
    const dx = t.x - s.x;
    const dy = t.y - s.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    if (dist < r * 2) return null;
    const unitX = dx / dist;
    const unitY = dy / dist;
    const startX = s.x + r * unitX;
    const startY = s.y + r * unitY;
    const endX = t.x - r * unitX;
    const endY = t.y - r * unitY;
    let path = "";
    let textPos = { x: 0, y: 0 };
    if (link.isDouble) {
      const bend = 60;
      const midControlX = (s.x + t.x) / 2 + (-unitY * bend);
      const midControlY = (s.y + t.y) / 2 + (unitX * bend);
      path = `M${startX},${startY} Q${midControlX},${midControlY} ${endX},${endY}`;
      textPos.x = 0.25 * startX + 0.5 * midControlX + 0.25 * endX;
      textPos.y = 0.25 * startY + 0.5 * midControlY + 0.25 * endY;
    } else {
      path = `M${startX},${startY} L${endX},${endY}`;
      textPos.x = (startX + endX) / 2;
      textPos.y = (startY + endY) / 2;
    }
    return { path, textPos };
  };

  const handleNodeClick = (e: React.MouseEvent, node: Node) => {
    e.stopPropagation();
    if (node.x === undefined || node.y === undefined) return;
    const menuX = node.x * currentZoom.k + currentZoom.x;
    const menuY = node.y * currentZoom.k + currentZoom.y;
    setActiveMenuNode({ id: node.id, x: menuX, y: menuY });
  };

  const sanitizeColorId = (color: string) => color.replace('#', '');

  return (
    <div className="flex flex-col h-full space-y-6 animate-in fade-in duration-700 select-none relative" onClick={() => setActiveMenuNode(null)}>
      <div className="bg-[#0f0f0f]/50 border border-stone-900 rounded-2xl p-6 flex items-center justify-between backdrop-blur-sm shadow-lg">
        <div className="flex items-center gap-6">
          <label className="flex items-center gap-2 cursor-pointer group">
            <input type="checkbox" checked={hideLoners} disabled={!!focusedCharacterId} onChange={(e) => setHideLoners(e.target.checked)} className="sr-only" />
            <div className={`w-4 h-4 border border-stone-700 rounded transition-colors ${hideLoners ? 'bg-emerald-600 border-emerald-500' : 'bg-transparent'}`}>
              {hideLoners && <svg className="w-3.5 h-3.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>}
            </div>
            <span className={`text-[11px] uppercase tracking-wider font-bold text-stone-500 group-hover:text-stone-300 transition-colors ${focusedCharacterId ? 'opacity-30' : ''}`}>Скрыть одиночек (меньше 2 связей)</span>
          </label>
          <div className="h-4 w-px bg-stone-900 mx-2"></div>
          <div className="text-[9px] uppercase tracking-[0.2em] font-bold text-stone-700">Скролл: зум • ЛКМ: перемещение • Детали: клик по аватару</div>
        </div>
      </div>
      <div className="relative w-full h-[700px] bg-[#030303] border border-stone-900 rounded-2xl overflow-hidden shadow-2xl">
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
              return (
                <g key={`link-group-${i}-${tick}`}>
                  <path d={graphics.path} fill="none" stroke={color} strokeWidth={focusedCharacterId ? "3" : "1.5"} strokeOpacity={focusedCharacterId ? "0.8" : "0.25"} markerEnd={`url(#arrow-${sanitizeColorId(color)})`} />
                  {focusedCharacterId && link.role && (
                    <g transform={`translate(${graphics.textPos.x}, ${graphics.textPos.y})`}>
                      <text dy="-14" textAnchor="middle" className="fill-[#030303] text-[10px] font-bold uppercase tracking-[0.2em]" style={{ paintOrder: 'stroke', stroke: '#030303', strokeWidth: '5px' }}>{link.role}</text>
                      <text dy="-14" textAnchor="middle" fill={color} className="text-[10px] font-bold uppercase tracking-[0.2em] opacity-90">{link.role}</text>
                    </g>
                  )}
                </g>
              );
            })}
            {nodes.map((node) => {
              const scale = node.miniImageScale ?? 1;
              const posX = node.miniImageX ?? 50;
              const posY = node.miniImageY ?? 50;
              return (
                <g key={node.id} transform={`translate(${node.x || 0}, ${node.y || 0})`} className={`node-group cursor-pointer group ${focusedCharacterId && node.id !== focusedCharacterId && !links.some(l => (typeof l.source === 'object' && l.source.id === node.id && (l.target as Node).id === focusedCharacterId) || (typeof l.source === 'object' && l.source.id === focusedCharacterId && (l.target as Node).id === node.id)) ? 'opacity-20' : 'opacity-100'}`} onClick={(e) => handleNodeClick(e, node)}>
                  <circle r="48" fill="#1c1917" className="transition-all group-hover:fill-emerald-600/20" />
                  <circle r="46" fill="#050505" stroke={focusedCharacterId === node.id ? "#10b981" : "#292524"} strokeWidth={focusedCharacterId === node.id ? "4" : "1.5"} />
                  <clipPath id={`clip-${node.id}`}><circle r="45" /></clipPath>
                  
                  <foreignObject x="-45" y="-45" width="90" height="90" clipPath={`url(#clip-${node.id})`}>
                    <div className="w-full h-full bg-black flex items-center justify-center overflow-hidden">
                      <img 
                        src={node.imageUrl} 
                        alt=""
                        style={{
                          width: '100%',
                          height: '100%',
                          objectFit: 'cover',
                          objectPosition: `${posX}% ${posY}%`,
                          transform: `scale(${scale})`,
                        }}
                        className="opacity-90 transition-all duration-300 group-hover:opacity-100 group-hover:scale-[scale * 1.05]"
                      />
                    </div>
                  </foreignObject>
                  
                  <text y="70" textAnchor="middle" className="fill-stone-500 text-[12px] font-bold uppercase tracking-[0.15em] group-hover:fill-stone-100 transition-colors drop-shadow-[0_2px_2px_rgba(0,0,0,0.8)] font-serif">{node.name}</text>
                </g>
              );
            })}
          </g>
        </svg>
        {activeMenuNode && (
          <div className="absolute z-[100] animate-in zoom-in-95 fade-in duration-200" style={{ left: activeMenuNode.x + 40, top: activeMenuNode.y - 40 }} onClick={(e) => e.stopPropagation()}>
            <div className="bg-[#0f0f0f]/95 border border-stone-800 rounded-xl overflow-hidden shadow-2xl min-w-[200px] backdrop-blur-md">
              <button onClick={() => onSelectCharacter(activeMenuNode.id)} className="w-full text-left px-5 py-3 text-[11px] uppercase tracking-wider font-bold text-stone-200 hover:bg-emerald-900/40 transition-all border-b border-stone-900">Открыть анкету</button>
              <button onClick={() => { setFocusedCharacterId(activeMenuNode.id); setActiveMenuNode(null); }} className="w-full text-left px-5 py-3 text-[11px] uppercase tracking-wider font-bold text-emerald-400 hover:bg-emerald-900/40 transition-all">Сфокусировать связи</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ConnectionsGraph;
