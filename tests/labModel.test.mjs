import test from 'node:test';
import assert from 'node:assert/strict';
import { distribute, changePart, isBlendConfig, isBrewConfig, parseCollection, mergeCollection, normalizeRecords, dilution, coolingMinutes, waterHardness } from '../src/labModel.ts';

const tasting = { id: 'tasting-1', type: 'tasting', name: 'Первый улун', date: '2026-11-24T12:00:00.000Z', details: 'Цветочный аромат', rating: 4, acidity: 2, sweetness: 4, body: 3 };
const blend = { name: 'Сад после дождя', total: 50, parts: [{ id: 'green', percent: 65 }, { id: 'lemongrass', percent: 20 }, { id: 'yuzu', percent: 15 }] };
const brew = { recipeId: 'v60', volume: 250, temperature: 94, strength: 1, stepSeconds: [45, 45, 40, 50] };
const archive = records => JSON.stringify({ application: 'KUSA & MIZU', version: 1, records });

test('Changing a single proportion conserves 100% including 0/100 and zero-weight neighbours', () => {
  for (let value = 0; value <= 100; value++) {
    const changed = changePart(blend.parts, 'green', value);
    assert.equal(changed.reduce((sum, p) => sum + p.percent, 0), 100);
    assert.equal(changed.find(p => p.id === 'green').percent, value);
    assert.ok(changed.every(p => p.percent >= 0 && Number.isInteger(p.percent)));
  }
  assert.deepEqual(changePart([{ id: 'green', percent: 100 }, { id: 'yuzu', percent: 0 }], 'green', 0), [{ id: 'green', percent: 0 }, { id: 'yuzu', percent: 100 }]);
  assert.deepEqual(changePart([{ id: 'green', percent: 100 }], 'green', 10), [{ id: 'green', percent: 100 }]);
  assert.deepEqual(changePart(blend.parts, 'missing', 25), blend.parts);
  assert.deepEqual(changePart(blend.parts, 'green', NaN), blend.parts);
});

test('Adding/removing ingredients distributes rounding without losing a percent', () => {
  assert.deepEqual(distribute([{ id: 'green', percent: 1 }, { id: 'yuzu', percent: 1 }, { id: 'fig', percent: 1 }]), [{ id: 'green', percent: 34 }, { id: 'yuzu', percent: 33 }, { id: 'fig', percent: 33 }]);
  assert.equal(distribute(blend.parts, 90).reduce((sum, p) => sum + p.percent, 0), 90);
  assert.equal(distribute([{ id: 'green', percent: 0 }, { id: 'yuzu', percent: 0 }]).reduce((sum, p) => sum + p.percent, 0), 100);
});

test('Saved blends accept a zero-percent base but reject missing/duplicate ingredients and broken totals', () => {
  assert.ok(isBlendConfig(blend));
  assert.ok(isBlendConfig({ ...blend, parts: [{ id: 'green', percent: 0 }, { id: 'yuzu', percent: 100 }] }));
  for (const parts of [[{ id: 'yuzu', percent: 100 }], [{ id: 'green', percent: 50 }, { id: 'green', percent: 50 }], [{ id: 'green', percent: 90 }], [{ id: 'unknown', percent: 100 }]]) assert.equal(isBlendConfig({ ...blend, parts }), false);
  assert.equal(isBlendConfig({ ...blend, total: 500 }), false);
});

test('Archive round-trip preserves structured brewing and blending recipes for reuse', () => {
  const records = [tasting, { id: 'brew-1', type: 'brew', name: 'V60', date: tasting.date, details: '250 мл', brew }, { id: 'blend-1', type: 'blend', name: blend.name, date: tasting.date, details: 'Зелёный чай 65%', blend }];
  assert.deepEqual(parseCollection(archive(records)), records);
  assert.deepEqual(parseCollection(archive([{ id: 'legacy', type: 'brew', name: 'Старый рецепт', date: tasting.date, details: 'Сохранён до обновления' }])), [{ id: 'legacy', type: 'brew', name: 'Старый рецепт', date: tasting.date, details: 'Сохранён до обновления' }]);
});

test('Import rejects malformed files atomically, including invalid nested recipes', () => {
  for (const raw of ['{', '{}', archive([{ ...tasting, rating: -1 }]), archive([{ ...tasting, date: 'not a date' }]), archive([{ ...tasting, details: null }]), archive([tasting, { ...tasting, id: 'broken', acidity: 6 }]), archive([{ id: 'b', type: 'blend', name: 'B', details: 'B', date: tasting.date, blend: { ...blend, parts: [{ id: 'green', percent: 105 }] } }])]) assert.throws(() => parseCollection(raw));
  assert.throws(() => parseCollection(archive(Array(1001).fill(tasting))));
  assert.throws(() => parseCollection(' '.repeat(2_000_001)));
  assert.ok(isBrewConfig(brew));
  assert.equal(isBrewConfig({ ...brew, recipeId: 'unknown' }), false);
  assert.equal(isBrewConfig({ ...brew, volume: 49 }), false);
  assert.equal(isBrewConfig({ ...brew, stepSeconds: [45] }), false);
});

test('Import merges by id without overwriting the current collection or duplicating incoming entries', () => {
  const later = { ...tasting, id: 'later', name: 'Вторая дегустация' };
  const merged = mergeCollection([tasting], [{ ...tasting, name: 'Не перезаписывать' }, later, later]);
  assert.equal(merged.added, 1);
  assert.equal(merged.duplicates, 2);
  assert.deepEqual(merged.records, [later, tasting]);
});

test('Stored-data recovery skips corrupt rows without dropping valid collections larger than an import batch', () => {
  const records = Array.from({ length: 1001 }, (_, i) => ({ ...tasting, id: `entry-${i}` }));
  assert.equal(normalizeRecords([null, { ...tasting, rating: 99 }, ...records]).length, 1001);
  assert.deepEqual(normalizeRecords({ records }), []);
  assert.equal(normalizeRecords([tasting, tasting]).length, 1);
});

test('Dilution respects both limiting pure waters, equal mineralisation, conservation and invalid inputs', () => {
  const result = dilution(280, 20, 100, 1000);
  assert.ok(result);
  assert.ok(Math.abs((result.hard * 280 + result.soft * 20) / 1000 - 100) < 1e-9);
  assert.equal(result.hard + result.soft, 1000);
  assert.deepEqual(dilution(280, 20, 20, 1000), { hard: 0, soft: 1000 });
  assert.deepEqual(dilution(280, 20, 280, 1000), { hard: 1000, soft: 0 });
  assert.deepEqual(dilution(100, 100, 100, 500), { hard: 250, soft: 250 });
  for (const args of [[100, 100, 80, 500], [20, 280, 100, 500], [280, 20, 300, 500], [280, 20, 100, 0], [NaN, 20, 100, 500], [280, 20, 100, 10001]]) assert.equal(dilution(...args), null);
});

test('Cooling responds consistently to vessel, volume and target and rejects incomplete entries', () => {
  const normal = coolingMinutes(500, 22, 85, 'open');
  assert.ok(normal > 0 && Number.isFinite(normal));
  assert.ok(coolingMinutes(1000, 22, 85, 'open') > normal);
  assert.ok(coolingMinutes(500, 22, 75, 'open') > normal);
  assert.ok(coolingMinutes(500, 22, 85, 'closed') > normal);
  assert.ok(coolingMinutes(500, 22, 85, 'cup') < normal);
  for (const args of [[500, NaN, 85, 'open'], [NaN, 22, 85, 'open'], [49, 22, 85, 'open'], [2001, 22, 85, 'open'], [500, 46, 85, 'open'], [500, -1, 85, 'open'], [500, 22, 100, 'open'], [500, 22, 85, 'unknown']]) assert.equal(coolingMinutes(...args), null);
});

test('Hardness uses calcium and magnesium rather than TDS and rejects blank/negative concentrations', () => {
  assert.ok(Math.abs(waterHardness(24, 7) - 88.754) < 1e-9);
  assert.equal(waterHardness(0, 0), 0);
  assert.equal(waterHardness(NaN, 7), null);
  assert.equal(waterHardness(-1, 7), null);
  assert.equal(waterHardness(24, 1001), null);
});
