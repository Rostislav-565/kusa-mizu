import test from 'node:test';
import assert from 'node:assert/strict';
import { coffeeAdditions, coffeeDetails } from '../src/catalogCoffees.ts';

test('Coffee expansion has exactly twenty unique additions and details for all twenty-four entries', () => {
  assert.equal(coffeeAdditions.length, 20);
  assert.equal(new Set(coffeeAdditions.map(recipe => recipe.id)).size, 20);
  assert.equal(Object.keys(coffeeDetails).length, 24);
  for (const id of ['v60', 'chemex', 'aeropress', 'french-press', ...coffeeAdditions.map(recipe => recipe.id)]) assert.ok(coffeeDetails[id], id);
  assert.ok(coffeeAdditions.every(recipe => recipe.id.startsWith('coffee-')));
});

test('Every coffee recipe has coherent method steps, conserved water and practical starting values', () => {
  const notes = new Set(['floral', 'citrus', 'nutty', 'woody', 'berry', 'spice']);
  const methods = new Set(['V60', 'Кемекс', 'Аэропресс', 'Френч-пресс']);
  for (const recipe of coffeeAdditions) {
    assert.equal(recipe.kind, 'coffee', recipe.id);
    assert.ok(methods.has(recipe.method), recipe.id);
    assert.ok(recipe.notes.length >= 2 && recipe.notes.every(note => notes.has(note)), recipe.id);
    assert.ok(recipe.ratio >= 12 && recipe.ratio <= 20, recipe.id);
    assert.ok(recipe.temp >= 85 && recipe.temp <= 97, recipe.id);
    assert.ok(recipe.defaultVolume >= 150 && recipe.defaultVolume <= 500, recipe.id);
    assert.ok(Math.abs(recipe.steps.reduce((sum, step) => sum + step.waterFraction, 0) - 1) < 1e-9, recipe.id);
    assert.ok(recipe.steps.every(step => Number.isInteger(step.seconds) && step.seconds > 0 && step.description.length > 40), recipe.id);
    const duration = recipe.steps.reduce((sum, step) => sum + step.seconds, 0);
    assert.ok(duration >= 120 && duration <= 300, recipe.id);
    if (recipe.method === 'Аэропресс') assert.ok(recipe.defaultVolume <= 250, recipe.id);
  }
  assert.ok(new Set(coffeeAdditions.map(recipe => recipe.temp)).size >= 5);
  assert.ok(new Set(coffeeAdditions.map(recipe => recipe.steps.map(step => step.seconds).join(','))).size >= 15);
});

test('Details contain substantial distinct explanatory material and primary-source links', () => {
  for (const [id, value] of Object.entries(coffeeDetails)) {
    for (const field of ['subtitle', 'processing', 'character', 'body', 'finish', 'preparation', 'storage', 'pairing', 'tip']) assert.ok(typeof value[field] === 'string' && value[field].length >= 20, `${id}:${field}`);
    assert.ok(value.aroma.length >= 3, id);
    assert.ok(['Арабика', 'Робуста', 'Декаф', 'Кофейная смесь'].includes(value.family), id);
    assert.ok(['low', 'moderate', 'high'].includes(value.caffeineLevel), id);
    assert.equal(new URL(value.source.url).protocol, 'https:', id);
    assert.ok(value.source.title.length > 5, id);
  }
  assert.equal(new Set(Object.values(coffeeDetails).map(value => value.character)).size, 24);
  assert.equal(new Set(Object.values(coffeeDetails).map(value => value.preparation)).size, 24);
});

test('Decaf is explicitly low rather than caffeine-free, and robusta uses a relative high category', () => {
  const decaf = coffeeAdditions.filter(recipe => coffeeDetails[recipe.id].family === 'Декаф');
  const robusta = coffeeAdditions.filter(recipe => coffeeDetails[recipe.id].family === 'Робуста');
  assert.equal(decaf.length, 2);
  assert.equal(robusta.length, 2);
  assert.ok(decaf.every(recipe => coffeeDetails[recipe.id].caffeineLevel === 'low' && recipe.caffeine.includes('не обязательно равен нулю')));
  assert.ok(robusta.every(recipe => coffeeDetails[recipe.id].caffeineLevel === 'high' && recipe.caffeine.includes('Миллиграммы без измерения не указаны')));
});
