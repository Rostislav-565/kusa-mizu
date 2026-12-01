import {useEffect, useRef, useState} from 'react';
import {recipes, sources} from './data';
import type {BrewRecipe} from './data';
import {HeroArt, SmallSprig} from './Botanical';
import {PlantGuide} from './PlantGuide';
import {BlendLab, Journal, WaterGuide} from './Labs';
import type {SavedRecord} from './Labs';
import {MoodLab} from './MoodLab';
import {LivingPaper, setNatureSound} from './ritual';
import {Icon} from './Icons';
import {BrewLab} from './BrewLab';
import type {BrewConfig} from './brewModel';
import type {BlendConfig} from './Labs';
import {normalizeRecords} from './labModel';
import {DrinkCatalog} from './DrinkCatalog';
import {plants} from './plants';
import './theme.css';

const storageKey = 'kusa-mizu-collection-v1';
type Tab = 'catalog'|'brew'|'blend'|'mood'|'journal'|'water'|'plants';
const tabs: {id:Tab,label:string,icon:string}[] = [{id:'catalog',label:'Каталог',icon:'book'},{id:'brew',label:'Заваривание',icon:'cup'},{id:'blend',label:'Купажи',icon:'leaf'},{id:'mood',label:'Настроение',icon:'sun'},{id:'journal',label:'Дневник',icon:'book'},{id:'water',label:'Вода',icon:'drop'},{id:'plants',label:'Растения',icon:'sprig'}];
export default function App() {
  const [tab,setTab] = useState<Tab>('brew');
  const [theme,setTheme] = useState<'light'|'dark'>(()=>{try{return localStorage.getItem('kusa-mizu-theme')==='light'?'light':'dark';}catch{return 'dark';}});
  const [recipe,setRecipe]=useState(recipes.find(r=>r.id==='sencha') || recipes[0]);
  const [brewConfig,setBrewConfig]=useState<BrewConfig|undefined>();
  const [brewVersion,setBrewVersion]=useState(0);
  const [blendConfig,setBlendConfig]=useState<BlendConfig|undefined>();
  const [blendVersion,setBlendVersion]=useState(0);
  const [sound,setSound] = useState(false);
  const [soundBusy,setSoundBusy] = useState(false);
  const [toast,setToast]=useState('');
  const [records,setRecords] = useState<SavedRecord[]>(()=>{try{return normalizeRecords(JSON.parse(localStorage.getItem(storageKey)||'[]'));}catch{return [];}});
  const labRef=useRef<HTMLElement>(null);
  useEffect(()=>{document.documentElement.dataset.theme=theme;document.querySelector('meta[name="theme-color"]')?.setAttribute('content',theme==='dark'?'#101310':'#f4f0e6');try{localStorage.setItem('kusa-mizu-theme',theme);}catch{}},[theme]);
  useEffect(()=>{try{localStorage.setItem(storageKey,JSON.stringify(records));}catch{setToast('Хранилище недоступно. Экспортируйте коллекцию, чтобы сохранить записи.');}},[records]);
  useEffect(()=>{if(!toast)return;const timeout=setTimeout(()=>setToast(''),4500);return()=>clearTimeout(timeout);},[toast]);
  const save = (record:SavedRecord)=> {setRecords(prev=>[record,...prev]);setToast('Сохранено на вашей полке');};
  function openTab(next:Tab) {setTab(next);requestAnimationFrame(()=>{document.getElementById(`tab-${next}`)?.focus({preventScroll:true});labRef.current?.scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start'});});}
  function chooseRecipe(next:BrewRecipe) {setBrewConfig(undefined);setRecipe(next);}
  function openRecipe(id:string) {const found=recipes.find(r=>r.id===id);if(found){chooseRecipe(found);setBrewVersion(v=>v+1);openTab('brew');}}
  function restoreBrew(config:BrewConfig) {const found=recipes.find(r=>r.id===config.recipeId);if(found){setRecipe(found);setBrewConfig(config);setBrewVersion(v=>v+1);openTab('brew');setToast('Параметры рецепта восстановлены');}}
  function restoreBlend(config:BlendConfig) {setBlendConfig(config);setBlendVersion(v=>v+1);openTab('blend');setToast('Купаж открыт для редактирования');}
  function tabKey(event:React.KeyboardEvent<HTMLButtonElement>,id:Tab) {
    if (!['ArrowLeft','ArrowRight','Home','End'].includes(event.key)) return;
    event.preventDefault(); const index=tabs.findIndex(t=>t.id===id);
    const next=event.key==='Home'?0:event.key==='End'?tabs.length-1:(index+(event.key==='ArrowRight'?1:-1)+tabs.length)%tabs.length;
    setTab(tabs[next].id);document.getElementById(`tab-${tabs[next].id}`)?.focus();
  }
  async function toggleSound() {if(soundBusy)return;setSoundBusy(true);try{await setNatureSound(!sound);setSound(!sound);}catch{setToast('Звук недоступен в этом браузере.');}finally{setSoundBusy(false);}}
  return <><LivingPaper/><a className="skip-link" href="#laboratory">Перейти к лаборатории</a><div className="site-shell"><header className="site-header"><a href="#" className="brand" aria-label="Kusa and Mizu — на главную"><span className="brand-symbol">草<br/>水</span><span><strong>KUSA <i>&</i> MIZU</strong><small>BOTANICAL BREW LAB</small></span></a><nav className="header-nav" aria-label="Основная навигация"><button onClick={()=>openTab('brew')} className={tab==='brew'?'active':''}>Лаборатория</button><button onClick={()=>openTab('catalog')} className={tab==='catalog'?'active':''}>Каталог</button><button onClick={()=>openTab('journal')} className={tab==='journal'?'active':''}>Моя полка <span>{records.length.toString().padStart(2,'0')}</span></button></nav><div className="header-controls"><button className="theme-button" onClick={()=>setTheme(theme==="dark"?"light":"dark")} aria-label={theme==="dark"?"Включить светлую тему":"Включить чёрную тему"} title={theme==="dark"?"Светлая тема":"Чёрная тема"}><Icon name={theme==="dark"?"moon":"sun"}/><span>{theme==="dark"?"Чёрная тема":"Светлая тема"}</span></button><button className={`sound-button ${sound?'on':''}`} onClick={toggleSound} disabled={soundBusy} aria-pressed={sound}><Icon name={sound?'sound':'mute'}/><span>{sound?'Шум ручья':'Звук природы'}</span></button></div></header>
    <main><section className="hero"><div className="hero-copy"><span className="eyebrow hero-eyebrow"><span/> ТРАВА И ВОДА. НИЧЕГО ЛИШНЕГО.</span><h1>Маленький ритуал.<br/><em>Большая тишина.</em></h1><p>Исследуйте характер чая и кофе. Смешивайте<br className="desktop-break"/> ботанические купажи. Находите время для себя.</p><div className="hero-actions"><button className="button primary" onClick={()=>openTab('brew')}><Icon name="cup"/>Начать ритуал</button><button className="button quiet" onClick={()=>openTab('mood')}>Что мне заварить?</button></div><div className="hero-footnote"><span className="short-rule"/> СОЗДАНО ПРИРОДОЙ. ЗАВАРЕНО ВАМИ.</div></div><div className="hero-visual"><div className="hero-halo"/><HeroArt className="hero-art"/><div className="specimen-label"><span>CAMELLIA SINENSIS</span><small>В каждом листе — целый мир.</small></div><span className="vertical-note" aria-hidden="true">一 葉 一 会<br/>один лист · одна встреча</span></div></section>
    <div className="philosophy-strip"><span><Icon name="leaf"/>Натуральные ингредиенты</span><span><Icon name="drop"/>Точные пропорции</span><span><Icon name="sun"/>Осознанные моменты</span><span className="strip-end">ゆっくり · не спешите</span></div>
    <section className="laboratory-section" id="laboratory" ref={labRef}><div className="section-intro lab-intro"><div><span className="eyebrow">ВАША БОТАНИЧЕСКАЯ МАСТЕРСКАЯ</span><h2>Найдите свой ритуал.</h2></div><p>Немного любопытства.<br/>Правильная вода. И ваш любимый лист.</p></div><div className="lab-tabs" role="tablist" aria-label="Разделы лаборатории">{tabs.map(t=><button key={t.id} id={`tab-${t.id}`} role="tab" tabIndex={tab===t.id?0:-1} onKeyDown={e=>tabKey(e,t.id)} aria-controls={`panel-${t.id}`} aria-selected={tab===t.id} className={tab===t.id?'selected':''} onClick={()=>setTab(t.id)}><Icon name={t.icon}/>{t.label}{t.id==='journal'&&records.length>0&&<span className="tab-count">{records.length}</span>}</button>)}</div>
    <div className="lab-content">
      <div role="tabpanel" id="panel-catalog" aria-labelledby="tab-catalog" hidden={tab!=='catalog'}><DrinkCatalog onBrew={openRecipe}/></div>
      <div role="tabpanel" id="panel-brew" aria-labelledby="tab-brew" hidden={tab!=='brew'}><BrewLab key={`${recipe.id}-${brewVersion}`} recipe={recipe} onRecipe={chooseRecipe} onSave={save} initialConfig={brewConfig}/></div>
      <div role="tabpanel" id="panel-blend" aria-labelledby="tab-blend" hidden={tab!=='blend'}><BlendLab key={blendVersion} onSave={save} initialConfig={blendConfig}/></div>
      <div role="tabpanel" id="panel-mood" aria-labelledby="tab-mood" hidden={tab!=='mood'}><MoodLab onBrew={openRecipe} onCatalog={()=>openTab('catalog')}/></div>
      <div role="tabpanel" id="panel-journal" aria-labelledby="tab-journal" hidden={tab!=='journal'}><Journal records={records} onChange={setRecords} onBrew={restoreBrew} onBlend={restoreBlend}/></div>
      <div role="tabpanel" id="panel-water" aria-labelledby="tab-water" hidden={tab!=='water'}><WaterGuide/></div>
      <div role="tabpanel" id="panel-plants" aria-labelledby="tab-plants" hidden={tab!=='plants'}><PlantGuide/></div>
    </div></section>
    <section className="collection-invitation"><div><span className="eyebrow">КОЛЛЕКЦИЯ ПРИРОДНЫХ ХАРАКТЕРОВ</span><h3>Больше поводов для открытия.</h3><p>{recipes.length} напитка с рецептами и {plants.length} растений с подробными памятками ухода.</p></div><div><button className="button primary" onClick={()=>openTab('catalog')}>Исследовать напитки</button><button className="button" onClick={()=>openTab('plants')}>Атлас растений</button></div></section>
    <section className="closing-note"><SmallSprig/><span className="eyebrow">ПРАКТИКА ВНИМАНИЯ</span><p>Хорошая чашка начинается<br/>с маленькой паузы.</p><span>Оставьте спешку за порогом.</span></section>
    <details className="source-note"><summary>О рецептах, расчётах и источниках</summary><p>Рецепты — отправные точки для эксперимента. Вкус зависит от урожая, помола, воды и посуды. Содержание кофеина оценочное; рекомендации по настроению описывают вкусовой ритуал, а не лечебный эффект. Коллекция хранится только в этом браузере — экспортируйте её в дневнике для резервной копии.</p><ul>{sources.map(s=><li key={s.url}><a href={s.url} target="_blank" rel="noreferrer">{s.title}</a></li>)}</ul></details>
    </main><footer className="site-footer"><span>KUSA <i>&</i> MIZU</span><span>Трава. Вода. Время.</span><span>Сделано с вниманием к природе <Icon name="sprig"/></span></footer></div>{toast&&<div className="toast" role="status"><Icon name="check"/>{toast}</div>}</>;
}
