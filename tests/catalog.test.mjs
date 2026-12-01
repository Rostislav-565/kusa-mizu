import test from 'node:test';
import assert from 'node:assert/strict';
import { recipes } from '../src/data.ts';
import { drinkDetails, defaultCatalogFilters, filterDrinks, catalogFamilies, flavorLabels } from '../src/catalogModel.ts';
import { buildTimeline, defaultBrewConfig } from '../src/brewModel.ts';
import { normalizeRecords } from '../src/labModel.ts';

const find = (patch = {}) => filterDrinks({ ...defaultCatalogFilters, ...patch });

test('expanded collection contains 72 unique recipes: 36 teas, 24 coffees and 12 infusions', () => {
  assert.equal(recipes.length, 72);
  assert.equal(new Set(recipes.map(r => r.id)).size, 72);
  for (const [kind, expected] of Object.entries({tea:36, coffee:24, herbal:12})) assert.equal(find({kind}).length, expected);
  assert.equal(find().length, 72);
});

test('every drink has a complete detailed card and a usable recipe', () => {
  assert.deepEqual(Object.keys(drinkDetails).sort(), recipes.map(r => r.id).sort());
  for (const recipe of recipes) {
    const detail = drinkDetails[recipe.id];
    for (const field of ['family','subtitle','processing','character','body','finish','preparation','storage','pairing','tip']) assert.ok(detail[field]?.trim().length >= 3, `${recipe.id}: ${field}`);
    assert.ok(detail.aroma.length >= 3, recipe.id);
    assert.ok(detail.source.title && new URL(detail.source.url).protocol === 'https:', recipe.id);
    assert.ok(recipe.ratio > 0 && recipe.temp >= 40 && recipe.temp <= 100 && recipe.defaultVolume >= 50 && recipe.defaultVolume <= 1000, recipe.id);
    assert.ok(recipe.steps.length >= 3 && recipe.steps.every(s => s.seconds > 0 && s.title && s.description), recipe.id);
    assert.ok(Math.abs(recipe.steps.reduce((sum,s) => sum+s.waterFraction,0)-1) < 1e-9, recipe.id);
    assert.ok(recipe.notes.every(note => flavorLabels[note]), recipe.id);
    const timeline = buildTimeline(recipe, defaultBrewConfig(recipe));
    assert.equal(timeline.at(-1).endMs, recipe.steps.reduce((sum,s) => sum+s.seconds,0)*1000);
  }
});

test('search ignores case, whitespace and ё, and accepts Latin names and origin', () => {
  assert.ok(find({query:'  ГЕКУРО  '}).some(r => r.id === 'gyokuro'));
  assert.ok(find({query:'  gEiShA  ПАНАМА '}).some(r => r.id === 'coffee-panama-geisha'));
  assert.ok(find({query:'Aspalathus linearis'}).some(r => r.id === 'rooibos'));
  assert.equal(find({query:'несуществующийсорт123'}).length, 0);
});

test('all family and flavor filters only return matching drinks', () => {
  for (const kind of ['all','tea','coffee','herbal']) for (const family of catalogFamilies(kind)) {
    const result = find({kind,family});
    assert.ok(result.length);
    assert.ok(result.every(r => drinkDetails[r.id].family === family && (kind === 'all' || r.kind === kind)));
  }
  for (const flavor of Object.keys(flavorLabels)) assert.ok(find({flavor}).every(r => r.notes.includes(flavor)));
});

test('zero-caffeine infusions and reduced-caffeine decaf stay distinct', () => {
  assert.equal(find({caffeine:'none'}).length, 12);
  assert.ok(find({caffeine:'none'}).every(r => r.kind === 'herbal'));
  const decaf = find({kind:'coffee',caffeine:'low'});
  assert.deepEqual(decaf.map(r => r.id).sort(), ['coffee-colombia-decaf','coffee-mexico-decaf']);
  assert.equal(find({kind:'coffee',caffeine:'none'}).length, 0);
  assert.ok(find({caffeine:'with'}).every(r => drinkDetails[r.id].caffeineLevel !== 'none'));
});

test('combined filters intersect and sorting does not mutate recipe order', () => {
  const original = recipes.map(r => r.id);
  const result = find({kind:'coffee',flavor:'floral',query:'Geisha'});
  assert.ok(result.some(r => r.id === 'coffee-panama-geisha'));
  assert.ok(result.every(r => r.kind === 'coffee' && r.notes.includes('floral')));
  const sorted = find({sort:'temperature'});
  assert.ok(sorted.every((r,i) => !i || r.temp >= sorted[i-1].temp));
  const names = find({sort:'name'});
  assert.ok(names.every((r,i) => !i || r.name.localeCompare(names[i-1].name,'ru') >= 0));
  assert.deepEqual(recipes.map(r => r.id), original);
});

test('all new recipes survive saving, JSON export and journal normalization', () => {
  const records = recipes.map(recipe => ({id:`catalog-test-${recipe.id}`, type:'brew', name:recipe.name, date:'2026-11-24T12:00:00.000Z', details:recipe.description, brew:defaultBrewConfig(recipe)}));
  const restored = normalizeRecords(JSON.parse(JSON.stringify(records)));
  assert.equal(restored.length, 72);
  assert.deepEqual(restored.map(r => r.brew.recipeId).sort(), recipes.map(r => r.id).sort());
});
