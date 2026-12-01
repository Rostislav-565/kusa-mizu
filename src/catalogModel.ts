import { recipes } from './data.ts';
import type { BrewRecipe } from './data.ts';
import { teaDetails } from './catalogTeas.ts';
import { coffeeDetails } from './catalogCoffees.ts';
import type { DrinkDetail } from './catalogTypes.ts';

export const drinkDetails: Record<string, DrinkDetail> = { ...teaDetails, ...coffeeDetails };
export const flavorLabels: Record<string,string> = { floral:'Цветочные', citrus:'Цитрусовые', nutty:'Ореховые', woody:'Древесные', berry:'Ягодные', spice:'Пряные' };
export const kindLabels: Record<string,string> = {tea:'Чай',coffee:'Кофе',herbal:'Травы и настои'};
export type CatalogFilters = {query:string;kind:'all'|BrewRecipe['kind'];family:string;flavor:string|null;caffeine:'all'|'none'|'low'|'with';sort:'collection'|'name'|'temperature'};
export const defaultCatalogFilters: CatalogFilters = {query:'',kind:'all',family:'all',flavor:null,caffeine:'all',sort:'collection'};
export const normalizeSearch = (value:string) => value.toLocaleLowerCase('ru').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/ё/g,'е').trim();
const shelves = (['tea','coffee','herbal'] as const).map(kind => {
  const items = recipes.filter(recipe => recipe.kind === kind);
  return [...items.filter(recipe => recipe.id.startsWith(`${kind}-`)), ...items.filter(recipe => !recipe.id.startsWith(`${kind}-`))];
});
const curatedRecipes = Array.from({length:Math.max(...shelves.map(items=>items.length))}, (_,index) => shelves.flatMap(items=>items[index]?[items[index]]:[])).flat();
export function filterDrinks(filters:CatalogFilters,collection:BrewRecipe[]=curatedRecipes):BrewRecipe[] {
  const tokens=normalizeSearch(filters.query).split(/\s+/).filter(Boolean);
  const found=collection.filter(recipe=>{
    const detail=drinkDetails[recipe.id];
    if(!detail) return false;
    if(filters.kind!=='all'&&recipe.kind!==filters.kind) return false;
    if(filters.family!=='all'&&detail.family!==filters.family) return false;
    if(filters.flavor&&!recipe.notes.includes(filters.flavor)) return false;
    if(filters.caffeine==='none'&&detail.caffeineLevel!=='none') return false;
    if(filters.caffeine==='low'&&detail.caffeineLevel!=='low') return false;
    if(filters.caffeine==='with'&&detail.caffeineLevel==='none') return false;
    const text=normalizeSearch([recipe.name,recipe.latin,recipe.origin,recipe.description,recipe.method,kindLabels[recipe.kind],detail.family,detail.subtitle,detail.processing,...detail.aroma,...recipe.notes.map(n=>flavorLabels[n])].join(' '));
    return tokens.every(token=>text.includes(token));
  });
  if(filters.sort==='name') found.sort((a,b)=>a.name.localeCompare(b.name,'ru'));
  if(filters.sort==='temperature') found.sort((a,b)=>a.temp-b.temp||a.name.localeCompare(b.name,'ru'));
  return found;
}
export function catalogFamilies(kind:CatalogFilters['kind']):string[] {
  return [...new Set(recipes.filter(r=>kind==='all'||r.kind===kind).map(r=>drinkDetails[r.id]?.family).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'ru'));
}
