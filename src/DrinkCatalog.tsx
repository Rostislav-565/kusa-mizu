import {useEffect,useMemo,useRef,useState} from 'react';
import {recipes} from './data';
import type {BrewRecipe} from './data';
import {FlavorWheel,SmallSprig} from './Botanical';
import {Icon} from './Icons';
import {catalogFamilies,defaultCatalogFilters,drinkDetails,filterDrinks,flavorLabels,kindLabels} from './catalogModel';
import type {CatalogFilters} from './catalogModel';
import './catalog.css';

const time=(seconds:number)=>seconds<60?`${seconds} сек`:`${Math.floor(seconds/60)} мин${seconds%60?` ${seconds%60} сек`:''}`;
const dose=(recipe:BrewRecipe)=> (recipe.defaultVolume/recipe.ratio).toLocaleString('ru',{maximumFractionDigits:1});
const caffeineLabel=(recipe:BrewRecipe)=>drinkDetails[recipe.id].caffeineLevel==='none'?'Без кофеина':drinkDetails[recipe.id].caffeineLevel==='low'?'Пониженный кофеин':'Есть кофеин';

function DrinkDrawing({kind}:{kind:BrewRecipe['kind']}) {
  return kind==='coffee'?<svg className="catalog-drawing" viewBox="0 0 120 120" aria-hidden="true"><g transform="rotate(-28 60 60)" fill="none" stroke="currentColor"><ellipse cx="46" cy="51" rx="22" ry="32" fill="currentColor" fillOpacity=".1"/><path d="M48 19C29 48 66 56 43 82" strokeWidth="2"/><path d="M30 30Q20 57 32 70M61 31Q73 58 58 75" strokeWidth=".6"/><ellipse cx="82" cy="76" rx="17" ry="25"/><path d="M84 51C68 71 98 83 78 101" strokeWidth="1.4"/></g></svg>:<SmallSprig className={`catalog-drawing ${kind==='herbal'?'herbal-drawing':''}`}/>;
}

export function DrinkCatalog({onBrew}:{onBrew:(id:string)=>void}) {
  const [filters,setFilters]=useState<CatalogFilters>({...defaultCatalogFilters});
  const [limit,setLimit]=useState(12);
  const [selected,setSelected]=useState<string|null>(null);
  const dialog=useRef<HTMLDialogElement>(null);
  const listTop=useRef<HTMLDivElement>(null);
  const found=useMemo(()=>filterDrinks(filters),[filters]);
  const families=useMemo(()=>catalogFamilies(filters.kind),[filters.kind]);
  const current=selected?recipes.find(r=>r.id===selected):undefined;
  const details=current?drinkDetails[current.id]:undefined;
  const activeCount=Number(Boolean(filters.query))+Number(filters.family!=='all')+Number(Boolean(filters.flavor))+Number(filters.caffeine!=='all');
  const counts=useMemo(()=>({all:recipes.length,tea:recipes.filter(r=>r.kind==='tea').length,coffee:recipes.filter(r=>r.kind==='coffee').length,herbal:recipes.filter(r=>r.kind==='herbal').length}),[]);
  function update(patch:Partial<CatalogFilters>) {
    setFilters(prev=>({...prev,...patch}));setLimit(12);
    if(!('query' in patch)) requestAnimationFrame(()=>{
      if(listTop.current && listTop.current.getBoundingClientRect().top < -80) listTop.current.scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start'});
    });
  }
  function reset(){setFilters({...defaultCatalogFilters});setLimit(12);}
  function close(){dialog.current?.close();setSelected(null);}
  useEffect(()=>{
    if(!selected||!dialog.current)return;
    if(!dialog.current.open) dialog.current.showModal();
    dialog.current.scrollTop=0;
    const previous=document.body.style.overflow;document.body.style.overflow='hidden';
    return()=>{document.body.style.overflow=previous;};
  },[selected]);
  const navigate=(direction:number)=>{const index=found.findIndex(r=>r.id===selected);if(found.length)setSelected(found[(index+direction+found.length)%found.length].id);};
  return <section className="drink-catalog" aria-labelledby="catalog-title">
    <div className="catalog-heading"><div><span className="eyebrow">БИБЛИОТЕКА ЛИСТА И ЗЕРНА</span><h2 id="catalog-title">Вкус — это целый мир.</h2><p>От японской тени до вулканических склонов. Откройте карточку, узнайте характер напитка и заварите его.</p></div><span className="catalog-total"><strong>{recipes.length}</strong><span>напитка<br/>для исследования</span></span></div>
    <div className="catalog-kind-tabs" role="group" aria-label="Категория каталога">{([{id:'all',label:'Вся коллекция'},{id:'tea',label:'Чай'},{id:'coffee',label:'Кофе'},{id:'herbal',label:'Травы и настои'}] as const).map(item=><button key={item.id} aria-pressed={filters.kind===item.id} onClick={()=>update({kind:item.id,family:'all'})}>{item.label}<span>{counts[item.id]}</span></button>)}</div>
    <div className="catalog-layout"><aside className="catalog-sidebar"><details className="catalog-flavor" open><summary>Выбор по вкусу <span>{filters.flavor?flavorLabels[filters.flavor]:'6 направлений'}</span></summary><FlavorWheel active={filters.flavor} onSelect={flavor=>update({flavor})}/></details><div className="catalog-sidebar-note"><Icon name="leaf"/><p>Сорт, обработка и вода раскрываются вместе. Вкусовые ноты — ориентир, а не обещание конкретного урожая.</p></div></aside>
      <div className="catalog-results" ref={listTop}><label className="catalog-search"><Icon name="search"/><input type="search" aria-label="Поиск напитка в каталоге" value={filters.query} onChange={e=>update({query:e.target.value})} placeholder="Лунцзин, гейша, Юньнань, жасмин…"/>{filters.query&&<button onClick={()=>update({query:''})} aria-label="Очистить поиск напитков">×</button>}</label>
        <div className="catalog-filters"><label>Семейство<select value={filters.family} onChange={e=>update({family:e.target.value})}><option value="all">Все семейства</option>{families.map(f=><option key={f}>{f}</option>)}</select></label><label>Кофеин<select value={filters.caffeine} onChange={e=>update({caffeine:e.target.value as CatalogFilters['caffeine']})}><option value="all">Любой</option><option value="none">Без кофеина</option><option value="low">Пониженный</option><option value="with">С кофеином</option></select></label><label>Порядок<select value={filters.sort} onChange={e=>update({sort:e.target.value as CatalogFilters['sort']})}><option value="collection">Выбор лаборатории</option><option value="name">По алфавиту</option><option value="temperature">По температуре</option></select></label></div>
        <div className="catalog-count"><span role="status">Найдено: {found.length} · показано {Math.min(limit,found.length)}</span><button className="text-button" onClick={reset} disabled={activeCount===0&&filters.kind==='all'&&filters.sort==='collection'}>Сбросить фильтры{activeCount?` (${activeCount})`:''}</button></div>
        <div className="catalog-grid">{found.slice(0,limit).map(recipe=>{const detail=drinkDetails[recipe.id];return <article className="catalog-card" key={recipe.id}><div className="catalog-card-top"><span>{detail.family}</span><span>{recipe.temp}°C</span></div><div className="catalog-card-identity"><DrinkDrawing kind={recipe.kind}/><span className="catalog-origin">{recipe.origin}</span><h3><button onClick={()=>setSelected(recipe.id)}>{recipe.name}</button></h3><span className="catalog-latin">{recipe.latin}</span></div><p className="catalog-card-description">{detail.subtitle}</p><div className="catalog-aromas">{detail.aroma.slice(0,3).map(aroma=><span key={aroma}>{aroma}</span>)}</div><div className="catalog-card-facts"><span>{dose(recipe)} г / {recipe.defaultVolume} мл</span><span>{time(recipe.steps.reduce((s,x)=>s+x.seconds,0))}</span></div><div className="catalog-card-actions"><button className="catalog-detail-button" onClick={()=>setSelected(recipe.id)} aria-label={`Подробнее: ${recipe.name}`}>Карточка сорта</button><button className="catalog-brew-button" onClick={()=>onBrew(recipe.id)} aria-label={`Заварить: ${recipe.name}`}><Icon name="cup"/>Заварить</button></div></article>;})}</div>
        {!found.length&&<div className="catalog-empty"><SmallSprig/><h3>Попробуем другое сочетание?</h3><p>Для выбранных фильтров напитков не найдено. Снимите одно ограничение или откройте всю коллекцию.</p><button className="button" onClick={reset}>Показать все напитки</button></div>}
        {limit<found.length&&<button className="button catalog-more" onClick={()=>setLimit(n=>n+12)}>Показать ещё {Math.min(12,found.length-limit)} <span>· осталось {found.length-limit}</span></button>}
      </div>
    </div>
    <dialog className="drink-dialog" ref={dialog} onClose={()=>setSelected(null)} onClick={e=>{if(e.target===e.currentTarget)close();}} aria-labelledby="drink-detail-title">
      {current&&details&&<div className="drink-dialog-content"><div className="drink-dialog-toolbar"><span className="eyebrow">{kindLabels[current.kind]} / {details.family}</span><button className="drink-dialog-close" aria-label="Закрыть карточку напитка" onClick={close}>×</button></div><div className="drink-dialog-heading"><div><span className="catalog-origin">{current.origin}</span><h2 id="drink-detail-title">{current.name}</h2><p className="catalog-latin">{current.latin}</p><p>{details.character}</p></div><DrinkDrawing kind={current.kind}/></div><div className="drink-detail-metrics"><div><strong>{current.temp}°</strong><span>температура</span></div><div><strong>{dose(current)} г</strong><span>на {current.defaultVolume} мл</span></div><div><strong>{time(current.steps.reduce((s,x)=>s+x.seconds,0))}</strong><span>{current.method}</span></div></div>
      <div className="drink-detail-aroma"><span className="eyebrow">ВКУС И АРОМАТ</span><div>{details.aroma.map(a=><span key={a}>{a}</span>)}</div></div>
      <dl className="drink-detail-grid"><div><dt>Что делает его особенным</dt><dd>{details.processing}</dd></div><div><dt>Тело и текстура</dt><dd>{details.body}</dd></div><div><dt>Послевкусие</dt><dd>{details.finish}</dd></div><div><dt>С чем попробовать</dt><dd>{details.pairing}</dd></div><div className="drink-detail-wide"><dt>Как приготовить</dt><dd>{details.preparation}</dd></div><div><dt>Тонкость приготовления</dt><dd>{details.tip}</dd></div><div><dt>Как хранить</dt><dd>{details.storage}</dd></div><div className="drink-detail-wide"><dt>{caffeineLabel(current)}</dt><dd>{current.caffeine}</dd></div></dl>
      <details className="drink-detail-steps"><summary>Пошаговый рецепт · {current.steps.length} этапа</summary><ol>{current.steps.map((step,i)=><li key={i}><strong>{step.title}<span>{time(step.seconds)}</span></strong><p>{step.description}{step.waterFraction>0?` Добавьте около ${Math.round(current.defaultVolume*step.waterFraction)} мл воды.`:''}</p></li>)}</ol></details>
      <div className="drink-detail-source"><a href={details.source.url} target="_blank" rel="noreferrer">{details.source.title}</a><p>Сведения о типе напитка и обработке; пропорции лаборатории — стартовая точка для настройки по своему вкусу.</p></div><div className="drink-dialog-actions"><button className="button primary" onClick={()=>{const id=current.id;close();onBrew(id);}}><Icon name="cup"/>Заварить этот напиток</button><div><button onClick={()=>navigate(-1)} disabled={found.length<2}>Предыдущий</button><button onClick={()=>navigate(1)} disabled={found.length<2}>Следующий</button></div></div></div>}
    </dialog>
  </section>;
}
