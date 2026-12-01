import test from 'node:test';
import assert from 'node:assert/strict';
import { plants, plantGroupLabels, plantLightLabels, plantDifficultyLabels, normalizePlantText, filterPlants, getPlantWaterAdvice } from '../src/plants.ts';

const plant = id => {
  const found = plants.find(item => item.id === id);
  assert.ok(found, `Missing plant ${id}`);
  return found;
};

test('Plant library has 36 unique profiles, retains the original four and represents all groups', () => {
  assert.equal(plants.length, 36);
  assert.equal(new Set(plants.map(item => item.id)).size, 36);
  assert.equal(new Set(plants.map(item => item.latin)).size, 36);
  for (const id of ['hoya', 'fern', 'begonia', 'asplenium']) plant(id);
  for (const group of Object.keys(plantGroupLabels)) assert.ok(plants.some(item => item.group === group), group);
  for (const light of Object.keys(plantLightLabels)) assert.ok(plants.some(item => item.lightLevel === light), light);
  for (const difficulty of Object.keys(plantDifficultyLabels)) assert.ok(plants.some(item => item.difficulty === difficulty), difficulty);
});

test('Every profile has substantial care, propagation, troubleshooting and source information', () => {
  const fields = ['description', 'light', 'watering', 'humidity', 'temperature', 'soil', 'feeding', 'repotting', 'propagation', 'troubleshooting', 'toxicity'];
  const shapes = new Set(['heart', 'split', 'spear', 'round', 'fern', 'staghorn', 'trailing', 'cactus', 'rosette', 'orchid', 'tree', 'herb', 'ribbon', 'air']);
  for (const entry of plants) {
    for (const field of fields) assert.ok(typeof entry[field] === 'string' && entry[field].trim().length >= 20, `${entry.id}:${field}`);
    assert.ok(entry.name.length > 3 && entry.origin.length > 3 && entry.family.length > 3, entry.id);
    assert.ok(entry.aliases.length > 0 && entry.aliases.every(alias => typeof alias === 'string' && alias.trim()), entry.id);
    assert.ok(shapes.has(entry.shape), entry.id);
    assert.ok(Number.isInteger(entry.variant) && entry.variant >= 0, entry.id);
    const url = new URL(entry.source.url);
    assert.equal(url.protocol, 'https:', entry.id);
    assert.ok(['plants.ces.ncsu.edu', 'www.rhs.org.uk', 'libguides.nybg.org'].includes(url.hostname), entry.id);
    assert.ok(!fields.some(field => /TODO|TBD|заглушка/i.test(entry[field])), entry.id);
  }
  assert.equal(new Set(plants.map(entry => entry.description)).size, 36);
  assert.equal(new Set(plants.map(entry => entry.troubleshooting)).size, 36);
});

test('Search is case-insensitive, handles whitespace, aliases, Latin names and ё/е', () => {
  assert.equal(normalizePlantText('  ЗЕЛЁНЫЙ \n ЛИСТ  '), 'зеленый лист');
  assert.deepEqual(filterPlants({ query: ' ОЛЕНИЙ \n РОГ ' }).map(entry => entry.id), ['fern']);
  assert.deepEqual(filterPlants({ query: 'Coffea ARABICA' }).map(entry => entry.id), ['coffee']);
  assert.deepEqual(filterPlants({ query: 'арабика' }).map(entry => entry.id), ['coffee']);
  assert.deepEqual(filterPlants({ query: 'воздушное растение' }).map(entry => entry.id), ['tillandsia']);
  assert.equal(filterPlants({ query: 'заведомо-несуществующий-вид' }).length, 0);
  assert.equal(filterPlants({ query: ' \t\n ' }).length, 36);
});

test('Combined filters intersect rather than broaden results and leave the source collection intact', () => {
  const before = plants.map(entry => entry.id);
  const selected = filterPlants({ group: 'succulents', light: 'sun', difficulty: 'easy' });
  assert.ok(selected.length > 0);
  assert.ok(selected.every(entry => entry.group === 'succulents' && entry.lightLevel === 'sun' && entry.difficulty === 'easy'));
  assert.equal(filterPlants({ query: 'монстера', group: 'ferns' }).length, 0);
  assert.equal(filterPlants({ group: 'all', light: 'all', difficulty: 'all' }).length, 36);
  assert.deepEqual(plants.map(entry => entry.id), before);
  assert.deepEqual(filterPlants({}, [plant('tea'), plant('coffee')]).map(entry => entry.id), ['tea', 'coffee']);
});

test('All wet or still-moist plants advise waiting or drying, not another automatic watering', () => {
  for (const entry of plants) {
    assert.match(getPlantWaterAdvice(entry, 'wet'), /отложите полив|Не добавляйте воду/, entry.id);
    assert.match(getPlantWaterAdvice(entry, 'moist'), /добавлять воду не нужно|Не добавляйте воду/, entry.id);
  }
});

test('Dry-tolerant plants distinguish a dry surface from a fully dry root ball and account for dormancy', () => {
  for (const entry of plants.filter(item => item.waterStyle === 'dry')) {
    assert.match(getPlantWaterAdvice(entry, 'surface'), /подождите/, entry.id);
    assert.match(getPlantWaterAdvice(entry, 'surface'), /по всей глубине/, entry.id);
    assert.match(getPlantWaterAdvice(entry, 'dry'), /растение растёт/, entry.id);
    assert.match(getPlantWaterAdvice(entry, 'dry'), /покое/, entry.id);
  }
  assert.equal(plant('snake').waterStyle, 'dry');
  assert.equal(plant('zz').waterStyle, 'dry');
});

test('Moisture-loving plants avoid prolonged complete drought and require drainage', () => {
  for (const id of ['asplenium', 'maidenhair', 'boston', 'basil', 'mint', 'coffee', 'tea']) {
    const entry = plant(id);
    assert.equal(entry.waterStyle, 'moist', id);
    assert.match(getPlantWaterAdvice(entry, 'dry'), /Не оставляйте.*полной засухе/, id);
    assert.match(getPlantWaterAdvice(entry, 'dry'), /стечь/, id);
    assert.match(getPlantWaterAdvice(entry, 'surface'), /не ждите просыхания всего кома/, id);
  }
});

test('Orchids and air plants retain their special substrate, crown and seasonal advice', () => {
  const orchid = plant('phalaenopsis');
  assert.match(getPlantWaterAdvice(orchid, 'surface'), /кору или мох внутри/);
  assert.match(getPlantWaterAdvice(orchid, 'dry'), /не оставляйте.*в центре розетки/);
  for (const state of ['surface', 'dry']) assert.match(getPlantWaterAdvice(plant('dendrobium'), state), /определите фазу.*прохладном покое/);
  const air = plant('tillandsia');
  assert.equal(air.waterStyle, 'air');
  assert.match(getPlantWaterAdvice(air, 'dry'), /смочите листья/);
  assert.match(getPlantWaterAdvice(air, 'dry'), /просушите/);
  assert.match(getPlantWaterAdvice(air, 'wet'), /Стряхните капли/);
  assert.ok(!getPlantWaterAdvice(air, 'dry').includes('грунт'));
});

test('All 144 plant/state combinations return usable guidance without missing or undefined output', () => {
  for (const entry of plants) for (const state of ['surface', 'dry', 'moist', 'wet']) {
    const advice = getPlantWaterAdvice(entry, state);
    assert.ok(typeof advice === 'string' && advice.length >= 80, `${entry.id}:${state}`);
    assert.doesNotMatch(advice, /undefined|NaN|TODO/, `${entry.id}:${state}`);
  }
});
