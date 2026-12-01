import { useId, useState } from 'react';
import './botanical.css';

function EngravedLeaf({ x, y, angle = 0, scale = 1, shade = '#76836a' }: { x: number; y: number; angle?: number; scale?: number; shade?: string }) {
  return <g className="botanical-engraved-leaf" transform={`translate(${x} ${y}) rotate(${angle}) scale(${scale})`}>
    <path d="M0 0 C-25-12-38-52-8-91 C7-79 29-35 0 0Z" fill={shade} fillOpacity=".2" stroke="#475640" strokeWidth="1.1" />
    <path d="M0 0 Q-2-48-8-91" fill="none" stroke="#475640" strokeWidth="1.1" />
    {Array.from({ length: 9 }, (_, i) => { const yy = -10 - i * 7.5; return <g key={i} stroke="#475640" strokeWidth=".6" opacity=".7"><path d={`M${-i * .45} ${yy} Q${-12 - i * .15} ${yy - 4} ${-14 - Math.sin(i / 8 * Math.PI) * 10} ${yy - 14}`} fill="none" /><path d={`M${-i * .45} ${yy - 2} Q${8 - i * .4} ${yy - 8} ${13 - i * .7} ${yy - 18}`} fill="none" /></g>; })}
    <path d="M-5-12 Q-28-43-10-77 M4-18 Q19-47-6-81" fill="none" stroke="#475640" strokeWidth=".45" opacity=".5" />
  </g>;
}

function TeaFlower({ x, y, scale = 1, angle = 0 }: { x: number; y: number; scale?: number; angle?: number }) {
  return <g transform={`translate(${x} ${y}) rotate(${angle}) scale(${scale})`}>
    {[0, 72, 144, 216, 288].map((a) => <g key={a} transform={`rotate(${a})`}><path d="M0 4 C-27-4-33-31-16-35 C-1-39 12-20 0 4Z" fill="#f8f4e9" stroke="#6f7965" strokeWidth=".9" /><path d="M-2-1 Q-13-11-16-29 M-5-2 Q-20-12-22-25" fill="none" stroke="#89907a" strokeWidth=".6" opacity=".6" /></g>)}
    <circle r="10" fill="#b2a064" stroke="#77744c" strokeWidth=".7" />
    {Array.from({ length: 20 }, (_, i) => { const a = i * 2.4, r = 2 + Math.sqrt(i) * 1.7; return <circle key={i} cx={Math.cos(a) * r} cy={Math.sin(a) * r} r="1.1" fill="#e9d99d" stroke="#81744a" strokeWidth=".4" />; })}
  </g>;
}

export function HeroArt({ className = '' }: { className?: string }) {
  const uid = useId().replace(/:/g, '');
  return <svg className={`botanical-hero ${className}`} viewBox="0 0 700 440" role="img" aria-label="Ботаническая гравюра: ветка чайной камелии, керамический чайник кюсу и пиала">
    <defs>
      <pattern id={`${uid}-hatch`} width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(-18)"><path d="M0 0V7" stroke="#59493b" strokeWidth=".6" opacity=".17" /></pattern>
      <pattern id={`${uid}-speckle`} width="17" height="21" patternUnits="userSpaceOnUse"><circle cx="2" cy="4" r=".7" fill="#6f5941" opacity=".22" /><circle cx="10" cy="16" r=".45" fill="#79634e" opacity=".3" /><path d="M8 3h1" stroke="#82684d" strokeWidth=".5" /></pattern>
      <linearGradient id={`${uid}-clay`} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#dbcfb8" /><stop offset=".6" stopColor="#cec0a5" /><stop offset="1" stopColor="#bbab8e" /></linearGradient>
    </defs>
    <ellipse cx="396" cy="381" rx="218" ry="16" fill="#7b8067" opacity=".055" />
    <ellipse cx="396" cy="381" rx="205" ry="12" fill="none" stroke="#6e775e" strokeWidth=".7" opacity=".2" />
    <g className="botanical-growing-branch">
      <path d="M200 356 C236 273 268 176 333 64 M238 266 Q191 196 140 147 M273 179 Q321 145 377 130 M297 132 Q258 89 231 48 M229 285 Q166 273 116 250" fill="none" stroke="#526145" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M201 356 Q278 161 332 64 M238 266 Q188 195 140 147" fill="none" stroke="#a7a78b" strokeWidth=".7" />
      <EngravedLeaf x={232} y={278} angle={-77} scale={1.05} />
      <EngravedLeaf x={247} y={243} angle={47} scale={1.21} shade="#617651" />
      <EngravedLeaf x={257} y={215} angle={-42} scale={1.02} />
      <EngravedLeaf x={273} y={180} angle={30} scale={1.08} />
      <EngravedLeaf x={289} y={149} angle={-61} scale={.9} />
      <EngravedLeaf x={303} y={119} angle={26} scale={.95} shade="#687d52" />
      <EngravedLeaf x={320} y={87} angle={-9} scale={.86} />
      <EngravedLeaf x={222} y={240} angle={-108} scale={.87} />
      <EngravedLeaf x={202} y={212} angle={-43} scale={1.02} />
      <EngravedLeaf x={180} y={186} angle={-106} scale={1.04} />
      <EngravedLeaf x={159} y={166} angle={-48} scale={.92} />
      <EngravedLeaf x={142} y={148} angle={-69} scale={.84} />
      <EngravedLeaf x={313} y={153} angle={75} scale={1.12} shade="#7a8461" />
      <EngravedLeaf x={348} y={137} angle={31} scale={.76} />
      <EngravedLeaf x={373} y={131} angle={77} scale={.9} />
      <EngravedLeaf x={268} y={97} angle={-73} scale={.7} />
      <EngravedLeaf x={243} y={65} angle={-18} scale={.62} />
      <EngravedLeaf x={193} y={277} angle={-112} scale={.94} />
      <EngravedLeaf x={158} y={266} angle={-54} scale={.82} />
      <EngravedLeaf x={125} y={253} angle={-75} scale={.67} />
      <path d="M258 214Q291 211 305 199 M318 88 Q348 89 357 71" fill="none" stroke="#526145" strokeWidth="1" />
      <TeaFlower x={308} y={204} scale={.85} angle={17} />
      <TeaFlower x={360} y={70} scale={.55} angle={25} />
      <g transform="translate(211 185) rotate(-32)"><path d="M0 0Q-18-14-2-28Q14-12 0 0" fill="#e4dfc9" stroke="#657257" strokeWidth="1" /><path d="M0 0Q-6-14-2-27" fill="none" stroke="#7e886e" strokeWidth=".8" /></g>
    </g>
    <g className="botanical-teapot">
      <path d="M430 254 C446 213 488 213 505 242 C511 253 513 274 511 286 L497 286 C497 265 493 246 484 239 C471 228 452 236 447 258Z" fill={`url(#${uid}-clay)`} stroke="#706d59" strokeWidth="1.5" />
      <path d="M444 255Q461 219 483 236Q499 250 498 281" fill="none" stroke="#a29478" strokeWidth="2" />
      <path d="M309 302 C283 291 275 257 257 252 L240 249 C239 243 251 237 261 242 C283 245 306 267 326 269Z" fill={`url(#${uid}-clay)`} stroke="#706d59" strokeWidth="1.5" />
      <path d="M244 246Q262 248 269 260" fill="none" stroke="#8c8168" strokeWidth="1.1" />
      <path d="M309 268 C316 238 414 227 451 262 C480 288 470 338 444 360 C411 384 335 377 311 348 C294 329 291 297 309 268Z" fill={`url(#${uid}-clay)`} stroke="#706d59" strokeWidth="1.4" />
      <path d="M309 268 C316 238 414 227 451 262 C480 288 470 338 444 360 C411 384 335 377 311 348 C294 329 291 297 309 268Z" fill={`url(#${uid}-speckle)`} />
      <path d="M309 268 C316 238 414 227 451 262 C480 288 470 338 444 360 C411 384 335 377 311 348 C294 329 291 297 309 268Z" fill={`url(#${uid}-hatch)`} />
      <path d="M316 347Q375 373 444 354 M309 340Q365 366 451 345 M303 325Q363 351 459 333" fill="none" stroke="#8d8067" strokeWidth=".8" opacity=".36" />
      <ellipse cx="381" cy="262" rx="69" ry="17" fill="#c8b99c" stroke="#81765e" strokeWidth="1.2" />
      <path d="M321 258Q347 233 382 234Q420 235 440 256Q386 274 321 258Z" fill="#e1d6bf" stroke="#81765e" strokeWidth="1.2" />
      <path d="M321 258Q347 233 382 234Q420 235 440 256Q386 274 321 258Z" fill={`url(#${uid}-speckle)`} />
      <ellipse cx="382" cy="235" rx="12" ry="6" fill="#b8a98c" stroke="#81765e" strokeWidth="1" />
      <path d="M374 234Q371 222 381 221Q391 221 390 233" fill="#d7cbb2" stroke="#81765e" strokeWidth="1" />
      <path d="M362 249Q397 240 423 253" fill="none" stroke="#f2ead8" opacity=".65" strokeWidth="1.5" />
      <path d="M449 290 L528 280 Q544 282 545 291 Q544 303 530 306 L454 318Z" fill="#c5b392" stroke="#706d59" strokeWidth="1.4" />
      <path d="M449 290 L528 280 Q544 282 545 291 Q544 303 530 306 L454 318Z" fill={`url(#${uid}-speckle)`} />
      <ellipse cx="534" cy="293" rx="7" ry="10" transform="rotate(18 534 293)" fill="#b09d7e" stroke="#81765e" strokeWidth="1" />
      <path d="M468 297L522 289 M469 310L523 301" stroke="#e9dec9" strokeWidth=".7" opacity=".6" />
    </g>
    <g transform="translate(513 335)">
      <ellipse cx="36" cy="40" rx="44" ry="6" fill="#657357" opacity=".09" />
      <path d="M-12-7 C-11 16 1 35 24 39 L48 39 C71 33 82 11 83-7Z" fill="#b26a48" stroke="#805b43" strokeWidth="1.2" />
      <path d="M-12-7 C-11 16 1 35 24 39 L48 39 C71 33 82 11 83-7Z" fill={`url(#${uid}-hatch)`} />
      <ellipse cx="35" cy="-7" rx="48" ry="13" fill="#e0c4a2" stroke="#805b43" strokeWidth="1.3" />
      <ellipse cx="35" cy="-6" rx="41" ry="9" fill="#747e45" fillOpacity=".8" stroke="#8a8052" strokeWidth=".8" />
      <path d="M6-9Q28-15 51-10" fill="none" stroke="#d6d3a1" strokeWidth="1.4" opacity=".65" />
      <path d="M-3 13Q29 26 72 12 M7 27Q35 34 64 25" fill="none" stroke="#d49b74" strokeWidth=".8" opacity=".7" />
      <path d="M21 38V43Q35 47 51 42V37" fill="#9c5b3d" stroke="#805b43" strokeWidth=".9" />
    </g>
    <g className="botanical-steam" fill="none" stroke="#818773" strokeWidth="1.05" opacity=".35"><path d="M545 310C528 286 557 278 542 254" /><path d="M564 304C580 279 550 266 565 245" /></g>
    <g fill="var(--ink-muted)" fontFamily="Georgia,serif" fontStyle="italic" fontSize="13"><text x="400" y="118">Camellia sinensis</text><path d="M399 124H437L451 145" fill="none" stroke="var(--ink-muted)" strokeWidth=".6" /><text x="125" y="386">a little leaf, a little water.</text></g>
    <g transform="translate(608 100) rotate(3)" fill="var(--accent-terracotta)" color="var(--accent-terracotta)"><rect x="-11" y="-30" width="31" height="66" rx="2" fill="none" stroke="currentColor" strokeWidth="1.5" /><text x="4" y="-7" textAnchor="middle" fontSize="19" fontFamily="serif">草</text><text x="4" y="19" textAnchor="middle" fontSize="19" fontFamily="serif">水</text></g>
  </svg>;
}

export function SmallSprig({ className = '' }: { className?: string }) {
  return <svg className={`botanical-small-sprig ${className}`} viewBox="0 0 110 150" aria-hidden="true"><path d="M25 145Q65 70 79 12" fill="none" stroke="currentColor" strokeWidth="1.2" /><EngravedLeaf x={39} y={116} angle={-55} scale={.5} /><EngravedLeaf x={53} y={88} angle={45} scale={.54} /><EngravedLeaf x={65} y={60} angle={-37} scale={.48} /><EngravedLeaf x={74} y={31} angle={19} scale={.35} /></svg>;
}

const flavorNotes = [
  { id: 'floral', label: 'Цветочные', color: '#909775', detail: 'жасмин · орхидея' },
  { id: 'citrus', label: 'Цитрусовые', color: '#b1a46f', detail: 'юдзу · бергамот' },
  { id: 'nutty', label: 'Ореховые', color: '#ac8863', detail: 'миндаль · каштан' },
  { id: 'woody', label: 'Древесные', color: '#6f7c62', detail: 'кедр · влажный лес' },
  { id: 'berry', label: 'Ягодные', color: '#ab7461', detail: 'вишня · смородина' },
  { id: 'spice', label: 'Пряные', color: '#c09c76', detail: 'корица · кардамон' },
];

export function FlavorWheel({ active, onSelect }: { active: string | null; onSelect: (id: string | null) => void }) {
  const [preview, setPreview] = useState<string | null>(null);
  const selected = flavorNotes.find(n => n.id === active);
  const highlighted = preview ?? active;
  const choose = (id: string) => { setPreview(null); onSelect(active === id ? null : id); };
  return <div className="wheel-component">
    <svg viewBox="0 0 390 380" className={`wheel-svg ${highlighted ? 'wheel-is-active' : ''}`} role="group" aria-label="Интерактивное колесо вкусов: выберите лепесток или кнопку под ним">
      <circle cx="195" cy="183" r="139" fill="none" stroke="currentColor" strokeWidth=".65" strokeDasharray="1 6" opacity=".24" />
      <g className="wheel-orbit">
        {flavorNotes.map((note, i) => { const a = i * 60, angle = (a - 90) * Math.PI / 180; const x = 195 + Math.cos(angle) * 158, y = 184 + Math.sin(angle) * 158; return <g key={note.id} className={`wheel-petal ${highlighted === note.id ? 'wheel-petal-active' : ''} ${active === note.id ? 'wheel-petal-selected' : ''}`} role="button" tabIndex={0} aria-label={`${note.label}: ${note.detail}`} aria-pressed={active === note.id} onPointerEnter={e => { if (e.pointerType !== 'touch') setPreview(note.id); }} onPointerLeave={() => setPreview(null)} onFocus={() => setPreview(note.id)} onBlur={() => setPreview(null)} onClick={() => choose(note.id)} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choose(note.id); } }}>
          <g transform={`translate(195 183) rotate(${a})`}>
            <path className="wheel-petal-fill" d="M0-53C-23-70-60-108-42-131C-18-157 19-157 42-131C61-108 23-70 0-53Z" fill={note.color} stroke={note.color} strokeWidth="1" />
            <path className="wheel-veins" d="M0-63Q-4-104 0-143 M-1-81Q-24-94-33-122 M-1-97Q-21-112-23-136 M0-81Q25-97 34-122 M0-99Q21-114 24-135" stroke="var(--ink-sumi)" strokeWidth=".8" fill="none" opacity=".45" pointerEvents="none" />
          </g>
          <text className="wheel-label" x={x} y={y} dominantBaseline="middle" textAnchor="middle" fontSize="12" fill={active === note.id ? 'var(--accent-matcha)' : 'var(--ink-muted)'} fontWeight={active === note.id ? '600' : '400'}>{note.label}</text>
        </g>; })}
      </g>
      <circle cx="195" cy="183" r="47" fill="var(--bg-washi)" stroke="var(--ink-muted)" strokeWidth=".7" />
      <path d="M185 167Q199 163 205 150Q190 150 185 167 M185 167L182 173" stroke="var(--accent-matcha)" strokeWidth="1" fill="none" />
      <text x="195" y="187" textAnchor="middle" fontSize="10.5" letterSpacing="1.8" fill="var(--ink-sumi)">ПАЛИТРА</text><text x="195" y="203" textAnchor="middle" fontSize="10.5" letterSpacing="1.8" fill="var(--ink-sumi)">ВКУСА</text>
    </svg>
    <div className="wheel-note-buttons" role="group" aria-label="Выбрать вкусовую ноту">{flavorNotes.map(note => <button key={note.id} type="button" className={active === note.id ? 'wheel-note-selected' : ''} aria-pressed={active === note.id} onClick={() => choose(note.id)}><span style={{ backgroundColor: note.color }} aria-hidden="true" />{note.label}</button>)}</div>
    <div className="wheel-caption" aria-live="polite"><span>{selected ? `${selected.label}: ${selected.detail}` : 'Все направления вкуса'}</span><button type="button" disabled={!active} onClick={() => { setPreview(null); onSelect(null); }} className="wheel-clear">Сбросить</button></div>
  </div>;
}
