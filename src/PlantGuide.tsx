import { useEffect, useRef, useState } from 'react';
import { SmallSprig } from './Botanical';
import { filterPlants, getPlantWaterAdvice, plantDifficultyLabels, plantGroupLabels, plantLightLabels, plants } from './plants';
import type { PlantDifficulty, PlantFilters, PlantGroup, PlantLight, PlantProfile, SoilState } from './plants';
import './plants.css';

function Leaf({ x, y, angle = 0, size = 1, kind = 'oval', variant = 0 }: { x: number; y: number; angle?: number; size?: number; kind?: string; variant?: number }) {
  const outline = kind === 'heart' ? 'M0 0C-8-15-47-35-38-63C-31-86-9-75 0-62C10-80 37-84 39-62C45-36 10-13 0 0Z'
    : kind === 'split' ? 'M0 0C-15-8-29-21-38-37L-13-29L-43-48L-44-62L-15-45L-41-72Q-27-95-5-75L0-66Q15-91 34-76L14-51L42-63L42-47L16-32L37-38Q26-14 0 0Z'
    : kind === 'spear' ? 'M0 0L-33-57L-15-53L0-96L17-53L34-58Z'
    : kind === 'round' ? 'M0 0C-47-7-48-66-7-79C29-89 51-34 28-13Q15-3 0 0Z'
    : kind === 'fig' ? 'M0 0C-28-9-19-29-28-42Q-50-73-16-83Q13-93 25-71C40-46 18-38 25-21Q27-5 0 0Z'
    : 'M0 0C-28-13-30-58-7-81C18-76 36-30 0 0Z';
  return <g className="herbarium-leaf" transform={`translate(${x} ${y}) rotate(${angle}) scale(${size})`}>
    <path d={outline} fill="var(--accent-matcha)" fillOpacity={.18 + (variant % 3) * .045} stroke="var(--accent-matcha)" strokeWidth="1.05" />
    <path d={`M0 0Q-3-39 ${kind === 'spear' ? '0-93' : '-5-77'}`} fill="none" stroke="var(--accent-matcha)" strokeWidth={variant === 5 || variant === 8 ? 1.7 : .9} />
    {[0,1,2,3,4].map(i => <path key={i} d={`M-2 ${-16-i*10}q-${12-i} -3 -${19-i} -14m${19-i} 14q${16-i} -5 ${23-i*2} -15`} stroke="var(--accent-matcha)" strokeWidth=".65" fill="none" opacity=".65" />)}
    {variant === 2 && [[-14,-22],[-20,-47],[-9,-66],[11,-27],[16,-49],[1,-41]].map(([cx,cy],i) => <ellipse key={i} cx={cx} cy={cy} rx="2.5" ry="1.8" fill="var(--ink-sumi)" opacity=".65" />)}
    {kind === 'split' && <g fill="var(--bg-clay)" stroke="var(--accent-matcha)" strokeWidth=".6"><ellipse cx="-9" cy="-57" rx="3" ry="6" transform="rotate(-25 -9 -57)" /><ellipse cx="10" cy="-46" rx="3" ry="6" transform="rotate(30 10 -46)" /></g>}
    {variant === 14 && [0,1,2,3,4].map(i => <path key={i} d={`M-3 ${-18-i*11}Q-24 ${-17-i*11}-30 ${-30-i*9}M-3 ${-18-i*11}Q24 ${-17-i*11}30 ${-30-i*9}`} stroke="var(--ink-muted)" strokeWidth="3" opacity=".32" fill="none" />)}
    {variant === 15 && [0,1,2,3].map(i => <g key={i} fill="var(--accent-terracotta)" opacity=".55"><ellipse cx={-13+i} cy={-21-i*13} rx="5" ry="3" transform={`rotate(30 ${-13+i} ${-21-i*13})`} /><ellipse cx={14-i} cy={-23-i*13} rx="5" ry="3" transform={`rotate(-30 ${14-i} ${-23-i*13})`} /></g>)}
  </g>;
}

function Flower({ x, y, size = 1, orchid = false }: { x: number; y: number; size?: number; orchid?: boolean }) {
  return <g transform={`translate(${x} ${y}) scale(${size})`}>{[0,72,144,216,288].map(angle => <path key={angle} transform={`rotate(${angle})`} d={orchid ? 'M0 2Q-23-4-16-18Q-4-25 2-6Z' : 'M0 2Q-18-3-11-15Q-2-20 2-6Z'} fill="var(--bg-washi)" stroke="var(--ink-muted)" strokeWidth=".8" />)}<circle r="4" fill="var(--accent-terracotta)" opacity=".8" /></g>;
}

function PlantIllustration({ plant }: { plant: PlantProfile }) {
  const { shape, variant: v } = plant;
  const line = 'var(--accent-matcha)';
  const leafPositions = [{x:112,y:155,a:-47,s:.83},{x:137,y:143,a:45,s:.92},{x:122,y:111,a:-15,s:.85},{x:145,y:99,a:29,s:.65}];
  return <svg className={`herbarium-illustration herbarium-shape-${shape}`} viewBox="0 0 260 235" role="img" aria-label={`Ботанический рисунок: ${plant.name}`}>
    <ellipse cx="130" cy="216" rx="77" ry="7" fill="var(--ink-muted)" opacity=".06" />
    {shape !== 'air' && <g stroke="var(--ink-muted)" strokeWidth="1.1"><path d={`M91 172L${98+(v%3)} 209Q130 222 162 209L169 172Z`} fill="var(--bg-clay)" /><ellipse cx="130" cy="172" rx="39" ry="8" fill="var(--bg-washi)" /><path d="M95 185Q129 196 166 184M97 199Q132 210 163 198" fill="none" opacity=".25" /><path d="M106 181L111 210M115 182L118 213M124 183L126 215M133 183L134 215M142 182L141 213M151 181L148 211" fill="none" opacity=".16" strokeWidth=".7" /></g>}
    {['heart','split','spear','round'].includes(shape) && v !== 10 && v !== 16 && <g>{leafPositions.slice(0,v===8?3:4).map((l,i) => <g key={i}><path d={`M130 173Q${125+i*6} ${139-i*7} ${l.x} ${l.y}`} stroke={line} fill="none" strokeWidth="1.2" /><Leaf x={l.x} y={l.y} angle={l.a+(v%3)*4} size={l.s} kind={shape==='round'&&v===17?'oval':shape} variant={v} /></g>)}</g>}
    {v === 16 && <g>{[{x:83,y:101,r:23},{x:157,y:84,r:28},{x:119,y:55,r:21},{x:182,y:130,r:18},{x:102,y:148,r:19}].map((l,i) => <g key={i}><path d={`M129 174Q${l.x+15} ${l.y+40} ${l.x} ${l.y}`} fill="none" stroke={line} strokeWidth="1" /><circle cx={l.x} cy={l.y} r={l.r} fill={line} fillOpacity=".2" stroke={line} strokeWidth="1" />{[0,60,120,180,240,300].map(a => <path key={a} transform={`rotate(${a} ${l.x} ${l.y})`} d={`M${l.x} ${l.y}q${l.r*.4} -3 ${l.r*.8} 0`} fill="none" stroke={line} opacity=".55" strokeWidth=".6" />)}</g>)}</g>}
    {v === 10 && <g>{[-31,-16,0,16,31].map((dx,i) => <g key={i} transform={`translate(${130+dx} 173) rotate(${dx/5})`}><path d={`M -7 0 Q -16 ${-64-i*3} -4 ${-104-(i%3)*20} Q 12 ${-84-i*2} 7 0 Z`} fill={line} fillOpacity=".26" stroke={line} strokeWidth="1" />{[0,1,2,3,4,5,6].map(j => <path key={j} d={`M-8-${15+j*13}l14-5`} stroke="var(--ink-muted)" strokeWidth="3" opacity=".4" />)}</g>)}</g>}
    {shape === 'tree' && <g><path d="M130 174Q127 102 132 45M130 126L96 101M130 105L161 81M130 82L108 62" fill="none" stroke={line} strokeWidth="2" />{[{x:97,y:102,a:-49,s:.7},{x:159,y:82,a:44,s:.72},{x:111,y:65,a:-31,s:.6},{x:133,y:49,a:20,s:.53},{x:133,y:148,a:58,s:.58}].map((l,i) => <Leaf key={i} x={l.x} y={l.y} angle={l.a} size={v===23?l.s*.72:l.s} kind={v===13?'fig':v===23?'round':'oval'} variant={v} />)}{v===30&&[0,1,2].map(i=><g key={i} fill="var(--accent-terracotta)" stroke="var(--ink-muted)" strokeWidth=".5"><ellipse cx={125-i*2} cy={101+i*13} rx="5" ry="6"/><ellipse cx={138+i*2} cy={104+i*12} rx="5" ry="6"/></g>)}{v===31&&<><Flower x={164} y={111} size={.7}/><Flower x={106} y={124} size={.55}/></>}{v===32&&<g fill="#b59d5a" stroke="var(--ink-muted)" strokeWidth="1"><path d="M92 113Q78 124 87 143L92 147Q110 137 102 121Z"/><path d="M163 111Q149 120 157 139L164 143Q181 132 173 118Z"/></g>}</g>}
    {shape === 'trailing' && <g>{[0,1,2,3].map((i)=><g key={i}><path d={`M${107+i*15} 168Q${71+i*27} ${91-i*4} ${61+i*48} ${199-i*13}`} fill="none" stroke={line} strokeWidth="1" />{[0,1,2,3,4,5].map(j => v===0 ? <path key={j} d={`M${74+i*33+Math.sin(j)*7} ${130+j*11-i*3}q-9 10-7 21m7-21q7 12 5 21`} fill="none" stroke={line} strokeWidth="2.2" opacity=".75" /> : <Leaf key={j} x={72+i*34+Math.sin(j)*8} y={135+j*11-i*5} angle={(j%2?1:-1)*(55+i*4)+180} size={v===35?.18:.26} kind="heart" variant={v} />)}</g>)}</g>}
    {shape === 'staghorn' && <g fill={line} fillOpacity=".22" stroke={line} strokeWidth="1">{[-63,-35,-6,25,55].map((a,i)=><g key={a} transform={`translate(130 172) rotate(${a}) scale(${.85+(i%2)*.12})`}><path d="M-5 0Q-18-35-20-55L-36-80L-37-108L-23-89L-10-76L-10-106L0-128L2-94L9-73L23-94L34-105L28-78L15-53Q15-25 5 0Z"/><path d="M0 0L-4-68L0-111M-4-68L-30-95M-4-68L27-94" fill="none" strokeWidth=".6"/></g>)}</g>}
    {shape === 'fern' && <g>{[-63,-34,0,33,61].map((a,i)=><g key={a} transform={`translate(130 172) rotate(${a}) scale(${.8+(i%2)*.1})`}><path d="M0 0Q-7-63 2-133" fill="none" stroke={line} strokeWidth={v===11?2:1} />{[0,1,2,3,4,5,6,7].map(j=><g key={j} transform={`translate(${-Math.sin(j/7*Math.PI)*4} ${-20-j*14})`}>{v===19 ? <g stroke={line} strokeWidth=".7" fill={line} fillOpacity=".23"><path d={`M0 0L-${20-j} -12M0 0L${20-j}-12`} fill="none"/><path d={`M-${20-j}-12q-18-11-18 4q7 16 18-4M${20-j}-12q18-11 18 4q-7 16-18-4`}/></g> : <><ellipse cx={-(14-j*.9)} cy="-5" rx={15-j*.9} ry={v===11?7:3.5} transform="rotate(28)" fill={line} fillOpacity=".3" stroke={line} strokeWidth=".7"/><ellipse cx={14-j*.9} cy="-5" rx={15-j*.9} ry={v===11?7:3.5} transform="rotate(-28)" fill={line} fillOpacity=".3" stroke={line} strokeWidth=".7"/></>}</g>)}</g>)}</g>}
    {shape === 'ribbon' && <g>{[-68,-47,-27,-7,15,36,58].map((a,i)=><g key={a} transform={`translate(130 174) rotate(${a}) scale(${.85+(i%2)*.15})`}><path d={v===3?'M0 0C-12-18-10-33-18-49S-12-87-6-126Q4-143 5-142Q4-105 13-80T9-38Q12-16 0 0Z':'M0 0Q-15-93 23-143Q-5-91 5 0Z'} fill={line} fillOpacity=".25" stroke={line} strokeWidth=".8"/><path d={v===3?'M0 0Q-6-73 5-138':'M1 0Q-9-92 23-143'} fill="none" stroke="var(--ink-muted)" strokeWidth={v===3?1:2}/></g>)}</g>}
    {shape === 'rosette' && <g>{[...Array(v===21?14:11)].map((_,i)=>{const a=i*(v===21?137.5:32.7);const s=v===21?.7+(i%3)*.14:.75+(i%4)*.1;return <g key={i} transform={`translate(130 158) rotate(${a}) scale(${s})`}><path d={v===21?'M0 0Q-45-31-14-67Q5-77 17-56Q26-24 0 0Z':'M0 0Q-27-35 0-98Q21-34 0 0Z'} fill="var(--bg-clay)" stroke={line} strokeWidth="1"/><path d={v===21?'M0 0Q-45-31-14-67Q5-77 17-56Q26-24 0 0Z':'M0 0Q-27-35 0-98Q21-34 0 0Z'} fill={line} fillOpacity=".18"/>{v===22&&[0,1,2,3,4,5].map(j=><path key={j} d={`M-${10-j} -${16+j*11}h${20-j*2}`} fill="none" stroke="var(--ink-sumi)" opacity=".65" strokeWidth="1.7"/>)}{v===24&&[0,1,2,3,4,5].map(j=><path key={j} d={`M-${11-j} -${12+j*12}l-3-3m${24-j*2} 3l3-3`} fill="none" stroke={line} strokeWidth=".7"/>)}</g>})}</g>}
    {shape === 'cactus' && <g>{[{x:101,y:174,h:104,w:25},{x:132,y:173,h:136,w:33},{x:161,y:174,h:84,w:23}].map((c,i)=><g key={i}><rect x={c.x-c.w/2} y={c.y-c.h} width={c.w} height={c.h} rx={c.w/2} fill={line} fillOpacity=".24" stroke={line}/><path d={`M${c.x-5} ${c.y}v-${c.h-10}M${c.x+5} ${c.y}v-${c.h-10}`} fill="none" stroke={line} opacity=".5" strokeWidth=".6"/>{Array.from({length:Math.floor(c.h/13)},(_,j)=><path key={j} d={`M${c.x-7} ${c.y-10-j*13}l-4-3m4 3l-3 4m16-4l4-3m-4 3l3 4`} fill="none" stroke="var(--ink-muted)" strokeWidth=".65"/>)}</g>)}<Flower x={132} y={47} size={.42}/></g>}
    {shape === 'orchid' && <g>{v===25?<><Leaf x={128} y={174} angle={-69} size={.7} variant={v}/><Leaf x={130} y={174} angle={65} size={.8} variant={v}/><path d="M130 170Q157 80 106 52Q76 33 61 58" fill="none" stroke={line} strokeWidth="1.6"/>{[{x:64,y:58,s:.9},{x:94,y:49,s:.95},{x:122,y:67,s:.9},{x:139,y:97,s:.7}].map((f,i)=><Flower key={i} x={f.x} y={f.y} size={f.s} orchid />)}</>:<>{[-24,0,25].map((dx,i)=><g key={i}><path d={`M${130+dx} 172Q${130+dx} 100 ${123+dx} ${49+i*12}`} fill="none" stroke={line} strokeWidth="4"/>{[0,1,2,3].map(j=><Leaf key={j} x={127+dx} y={83+j*23} angle={j%2?63:-58} size={.35} variant={v}/>)}<Flower x={116+dx} y={67+i*14} size={.65} orchid/><Flower x={144+dx} y={102+i*10} size={.6} orchid/></g>)}</>}</g>}
    {shape === 'herb' && <g>{[-35,-17,0,18,34].map((dx,i)=><g key={i}><path d={`M130 173Q${130+dx} 122 ${123+dx} ${59+(i%2)*12}`} fill="none" stroke={line} strokeWidth="1.1"/>{[0,1,2,3,4].map(j=><g key={j}>{v===27?<path d={`M${127+dx} ${148-j*18}q-18-8-21-20m21 20q14-12 16-23`} fill="none" stroke={line} strokeWidth="2.5"/>:<><Leaf x={128+dx} y={151-j*20} angle={-53} size={.3+(j%2)*.04} variant={v}/><Leaf x={128+dx} y={150-j*20} angle={52} size={.28+(j%2)*.04} variant={v}/></>}</g>)}</g>)}</g>}
    {shape === 'air' && <g><path d="M80 190Q105 161 159 172L184 193Q132 213 80 190Z" fill="var(--bg-clay)" stroke="var(--ink-muted)"/><path d="M93 190Q129 176 169 187M101 198Q142 185 176 194" fill="none" stroke="var(--ink-muted)" opacity=".3"/>{Array.from({length:21},(_,i)=><path key={i} d={`M130 181Q${80+i*5} ${127-i%4*13} ${64+i*6.6} ${72+(i%5)*12}`} fill="none" stroke={i%4===0?'var(--accent-terracotta)':line} strokeWidth={2+(i%3)*.3} opacity=".65"/>)}</g>}
  </svg>;
}

const careFields: { key: 'light' | 'watering' | 'humidity' | 'temperature' | 'soil' | 'feeding' | 'repotting' | 'propagation'; title: string; sign: string }[] = [
  {key:'light',title:'Свет',sign:'☼'},{key:'watering',title:'Полив',sign:'◒'},{key:'humidity',title:'Влажность воздуха',sign:'≈'},{key:'temperature',title:'Температура',sign:'°'},
  {key:'soil',title:'Субстрат',sign:'⋮'},{key:'feeding',title:'Подкормка',sign:'✳'},{key:'repotting',title:'Пересадка',sign:'⌑'},{key:'propagation',title:'Размножение',sign:'♧'},
];

export function PlantGuide() {
  const [filters,setFilters] = useState<PlantFilters>({query:'',group:'all',light:'all',difficulty:'all'});
  const [visibleCount,setVisibleCount] = useState(12);
  const [selected,setSelected] = useState<PlantProfile|null>(null);
  const [soilChecks,setSoilChecks] = useState<Record<string,SoilState>>({});
  const dialog = useRef<HTMLDialogElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const lastTrigger = useRef<HTMLButtonElement|null>(null);
  const grid = useRef<HTMLDivElement>(null);
  const filtered = filterPlants(filters);
  const visible = filtered.slice(0,visibleCount);
  const hasFilters = Boolean(filters.query?.trim() || filters.group !== 'all' || filters.light !== 'all' || filters.difficulty !== 'all');
  const updateFilters = (next: Partial<PlantFilters>) => { setFilters(prev=>({...prev,...next}));setVisibleCount(12); };
  const reset = () => { setFilters({query:'',group:'all',light:'all',difficulty:'all'});setVisibleCount(12); };
  const showMore = () => {
    const firstNewCard = visible.length;
    setVisibleCount(count=>Math.min(count+12,filtered.length));
    requestAnimationFrame(()=>grid.current?.querySelectorAll<HTMLButtonElement>('.herbarium-open')[firstNewCard]?.focus());
  };
  useEffect(()=>{
    if(!selected || !dialog.current) return;
    const node = dialog.current;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow='hidden';
    if(!node.open) node.showModal();
    closeButton.current?.focus();
    return ()=>{ if(node.open) node.close();document.body.style.overflow=previousOverflow;lastTrigger.current?.focus({preventScroll:true}); };
  },[selected]);
  return <section className="herbarium" aria-labelledby="herbarium-title">
    <div className="herbarium-intro"><div><p className="eyebrow">ЖИВОЙ ГЕРБАРИЙ · {plants.length} ХАРАКТЕРОВ</p><h2 id="herbarium-title" className="section-title">У каждого листа — свой ритм.</h2><p>От первого хлорофитума до бархатного антуриума. Найдите растение для своего света и откройте подробную памятку ухода.</p></div><SmallSprig /></div>
    <div className="herbarium-filters">
      <label className="herbarium-search"><span>Поиск по имени, семейству или происхождению</span><input type="search" value={filters.query} onChange={e=>updateFilters({query:e.target.value})} placeholder="Монстера, чай, папоротник, Бразилия…" /></label>
      <label><span>Коллекция</span><select value={filters.group} onChange={e=>updateFilters({group:e.target.value as PlantGroup|'all'})}><option value="all">Все растения</option>{Object.entries(plantGroupLabels).map(([id,label])=><option key={id} value={id}>{label}</option>)}</select></label>
      <label><span>Освещение</span><select value={filters.light} onChange={e=>updateFilters({light:e.target.value as PlantLight|'all'})}><option value="all">Любое освещение</option>{Object.entries(plantLightLabels).map(([id,label])=><option key={id} value={id}>{label}</option>)}</select></label>
      <label><span>Опыт ухода</span><select value={filters.difficulty} onChange={e=>updateFilters({difficulty:e.target.value as PlantDifficulty|'all'})}><option value="all">Любой уровень</option>{Object.entries(plantDifficultyLabels).map(([id,label])=><option key={id} value={id}>{label}</option>)}</select></label>
    </div>
    <div className="herbarium-status"><span aria-live="polite">Найдено <strong>{filtered.length}</strong> из {plants.length} · показано {visible.length}</span><button type="button" disabled={!hasFilters} onClick={reset}>Сбросить фильтры</button></div>
    <div className="herbarium-grid" ref={grid}>{visible.map(plant=><article className="herbarium-card" key={plant.id}><div className="herbarium-card-top"><span>{plantGroupLabels[plant.group]}</span><span className={`herbarium-level herbarium-level-${plant.difficulty}`} title={plantDifficultyLabels[plant.difficulty]} aria-label={plantDifficultyLabels[plant.difficulty]}>{plant.difficulty==='easy'?'●○○':plant.difficulty==='medium'?'●●○':'●●●'}</span></div><PlantIllustration plant={plant}/><p className="herbarium-latin">{plant.latin}</p><h3>{plant.name}</h3><p className="herbarium-origin">{plant.origin}</p><div className="herbarium-card-facts"><span>{plantLightLabels[plant.lightLevel]}</span><span>{plantDifficultyLabels[plant.difficulty]}</span></div><button type="button" className="herbarium-open" onClick={e=>{lastTrigger.current=e.currentTarget;setSelected(plant);}} aria-label={`Открыть памятку: ${plant.name}`}>Подробная памятка<span aria-hidden="true">＋</span></button></article>)}</div>
    {!filtered.length&&<div className="herbarium-empty"><SmallSprig/><h3>Здесь пока тихо.</h3><p>По выбранным условиям растений не найдено. Попробуйте убрать один фильтр или изменить запрос.</p><button type="button" className="button" onClick={reset}>Показать весь гербарий</button></div>}
    {visibleCount<filtered.length&&<div className="herbarium-more"><button type="button" className="button" onClick={showMore}>Показать ещё {Math.min(12,filtered.length-visibleCount)} растений</button><span>Открыто {visible.length} из {filtered.length}</span></div>}
    <p className="herbarium-footnote">Уровень сложности и условия — практические ориентиры для комнатного выращивания. Проверяйте влажность перед поливом: сезон, размер горшка и свет меняют потребность в воде. Источники находятся в каждой памятке.</p>
    <dialog className="herbarium-dialog" ref={dialog} aria-labelledby="herbarium-detail-title" onCancel={e=>{e.preventDefault();setSelected(null);}} onClick={e=>{if(e.target===dialog.current){const r=dialog.current.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)setSelected(null);}}}>
      {selected&&<div className="herbarium-detail"><div className="herbarium-detail-bar"><span className="eyebrow">ПОЛЕВАЯ ПАМЯТКА · {plantGroupLabels[selected.group]}</span><button ref={closeButton} type="button" onClick={()=>setSelected(null)} aria-label="Закрыть памятку растения">Закрыть <span aria-hidden="true">×</span></button></div>
        <div className="herbarium-detail-hero"><div className="herbarium-detail-art"><PlantIllustration plant={selected}/></div><div><p className="herbarium-latin">{selected.latin}</p><h2 id="herbarium-detail-title">{selected.name}</h2><p className="herbarium-description">{selected.description}</p><dl className="herbarium-identity"><div><dt>Семейство</dt><dd>{selected.family}</dd></div><div><dt>Происхождение</dt><dd>{selected.origin}</dd></div><div><dt>Уровень ухода</dt><dd>{plantDifficultyLabels[selected.difficulty]}</dd></div></dl></div></div>
        <div className="herbarium-care-grid">{careFields.map(field=><section key={field.key}><h3><span aria-hidden="true">{field.sign}</span>{field.title}</h3><p>{selected[field.key]}</p></section>)}</div>
        <section className="herbarium-water-check"><div><p className="eyebrow">ПРОВЕРКА СЕГОДНЯ</p><h3>{selected.waterStyle==='air'?'Нужно ли смачивать розетку?':'Нужен ли полив?'}</h3><p>Проверьте растение перед выбором. Это подсказка по состоянию, а не расписание.</p></div><div><label htmlFor="herbarium-soil-state">{selected.waterStyle==='air'?'Состояние розетки':'Состояние субстрата'}<select id="herbarium-soil-state" value={soilChecks[selected.id]||''} onChange={e=>setSoilChecks(prev=>({...prev,[selected.id]:e.target.value as SoilState}))}><option value="" disabled>Выберите наблюдение</option>{selected.waterStyle==='air'?<><option value="dry">Листья сухие, подошло время полива</option><option value="wet">В пазухах ещё есть вода</option></>:<><option value="surface">Подсохла только поверхность</option><option value="dry">Ком просох по всей глубине</option><option value="moist">Внутри ещё влажно</option><option value="wet">Мокрый, есть стоящая вода</option></>}</select></label><p className="herbarium-advice" aria-live="polite">{soilChecks[selected.id]?getPlantWaterAdvice(selected,soilChecks[selected.id]):'Выберите наблюдение — здесь появится действие именно для этого растения.'}</p></div></section>
        <div className="herbarium-extra"><section><h3>Если что-то пошло не так</h3><p>{selected.troubleshooting}</p></section><section><h3>Особенности и безопасность</h3><p>{selected.toxicity}</p></section></div>
        <footer className="herbarium-detail-footer"><p>Уход составлен по садоводческим источникам; конкретный сорт и условия дома могут требовать корректировок.</p><a href={selected.source.url} target="_blank" rel="noreferrer">{selected.source.title}</a><button type="button" className="button" onClick={()=>setSelected(null)}>Вернуться в гербарий</button></footer>
      </div>}
    </dialog>
  </section>;
}
