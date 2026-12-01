import test from 'node:test';
import assert from 'node:assert/strict';
import { recipes } from '../src/data.ts';
import { allocateWater, buildTimeline, createTimerState, defaultBrewConfig, formatDuration, normalizeBrewConfig, parseNumberInput, pauseTimer, runTimer, skipTimer, tickTimer, timelineSnapshot } from '../src/brewModel.ts';

const v60 = recipes.find(recipe => recipe.id === 'v60');
const timeline = buildTimeline(v60, defaultBrewConfig(v60));

test('all recipes allocate exactly the requested volume, including awkward volumes', () => {
  for (const recipe of recipes) for (const volume of [50, 51, 70, 90, 137, 251, 333, 499, 500, 999, 1000]) {
    const pours = allocateWater(volume, recipe.steps.map(step => step.waterFraction));
    assert.equal(pours.reduce((a, b) => a + b), volume, `${recipe.id}, ${volume} ml`);
    assert.ok(pours.every(Number.isInteger));
    recipe.steps.forEach((step, index) => { if (step.waterFraction === 0) assert.equal(pours[index], 0); });
  }
});

test('invalid water and stage inputs cannot create NaN or divide-by-zero timelines', () => {
  for (const invalid of [0, -1, 1.5, NaN, Infinity]) assert.throws(() => allocateWater(invalid, [.2, .8]), RangeError);
  for (const invalid of [[], [0, 0], [-.1, 1.1], [NaN, 1]]) assert.throws(() => allocateWater(250, invalid), RangeError);
  assert.throws(() => buildTimeline(v60, { ...defaultBrewConfig(v60), stepSeconds: [0, 45, 40, 50] }), RangeError);
  assert.throws(() => buildTimeline(v60, { ...defaultBrewConfig(v60), recipeId: 'sencha' }), RangeError);
});

test('editable numeric fields reject blank, zero, nonfinite, fractional and out-of-range values', () => {
  for (const value of ['', ' ', '0', '-12', '49', '1001', '1e999', 'NaN', '250.5']) assert.equal(parseNumberInput(value, 50, 1000, true), null);
  assert.equal(parseNumberInput('500', 50, 1000, true), 500);
  assert.equal(parseNumberInput('0.85', .7, 1.3), .85);
});

test('restored brew configurations are bounded, independent and match the selected recipe', () => {
  const input = { recipeId: 'v60', volume: 0, temperature: 999, strength: Infinity, stepSeconds: [0, 2000, NaN, 7.3] };
  const normalized = normalizeBrewConfig(v60, input);
  assert.deepEqual(normalized, { recipeId: 'v60', volume: 50, temperature: 100, strength: 1, stepSeconds: [1, 1800, 40, 7] });
  assert.deepEqual(normalizeBrewConfig(v60, { ...input, recipeId: 'sencha' }), defaultBrewConfig(v60));
  normalized.stepSeconds[0] = 99;
  assert.equal(v60.steps[0].seconds, 45);
});

test('pause and resume preserve elapsed milliseconds instead of losing fractional seconds', () => {
  const running = runTimer(createTimerState(), timeline, 1000);
  const paused = pauseTimer(running, timeline, 2250, false);
  assert.equal(paused.status, 'paused');
  assert.equal(paused.elapsedMs, 1250);
  assert.equal(tickTimer(paused, timeline, 9000, false).elapsedMs, 1250);
  const resumed = runTimer(paused, timeline, 10000);
  assert.equal(tickTimer(resumed, timeline, 10750, false).elapsedMs, 2000);
});

test('automatic timing catches up after delayed background ticks and completes once', () => {
  const running = runTimer(createTimerState(), timeline, 1000);
  const afterBackgroundDelay = tickTimer(running, timeline, 100000, false);
  assert.equal(afterBackgroundDelay.elapsedMs, 99000);
  assert.equal(afterBackgroundDelay.stageIndex, 2);
  const finished = tickTimer(afterBackgroundDelay, timeline, 999999, false);
  assert.equal(finished.status, 'complete');
  assert.equal(finished.elapsedMs, 180000);
  assert.equal(tickTimer(finished, timeline, 1000000, false), finished);
});

test('manual timing stops at the current boundary until explicitly confirmed', () => {
  const running = runTimer(createTimerState(), timeline, 1000);
  const waiting = tickTimer(running, timeline, 200000, true);
  assert.equal(waiting.status, 'waiting');
  assert.equal(waiting.elapsedMs, 45000);
  assert.equal(waiting.stageIndex, 0);
  assert.equal(tickTimer(waiting, timeline, 500000, true), waiting);
  const confirmed = runTimer(waiting, timeline, 500000);
  assert.equal(confirmed.stageIndex, 1);
  assert.equal(tickTimer(confirmed, timeline, 500500, true).elapsedMs, 45500);
});

test('manual skip preserves a pause, and skipping the last stage completes the ritual', () => {
  let state = pauseTimer(runTimer(createTimerState(), timeline, 0), timeline, 1250, false);
  state = skipTimer(state, timeline, 2000);
  assert.equal(state.status, 'paused');
  assert.equal(state.stageIndex, 1);
  assert.equal(state.elapsedMs, 45000);
  state = skipTimer(state, timeline, 2500);
  state = skipTimer(state, timeline, 3000);
  state = skipTimer(state, timeline, 3500);
  assert.equal(state.status, 'complete');
  assert.equal(state.elapsedMs, 180000);
});

test('new cup restarts at zero and snapshots stay bounded at exact boundaries', () => {
  const complete = tickTimer(runTimer(createTimerState(), timeline, 0), timeline, 999999, false);
  const again = runTimer(complete, timeline, 1000000);
  assert.equal(again.elapsedMs, 0);
  assert.equal(again.stageIndex, 0);
  assert.equal(timelineSnapshot(timeline, 45000).stageIndex, 1);
  assert.equal(timelineSnapshot(timeline, -1).progress, 0);
  assert.equal(timelineSnapshot(timeline, Infinity).progress, 0);
  const end = timelineSnapshot(timeline, 999999);
  assert.equal(end.progress, 1);
  assert.equal(end.fill, 1);
  assert.equal(end.remainingMs, 0);
});

test('display rounds remaining partial seconds up and never prints fractional seconds', () => {
  assert.equal(formatDuration(44.751), '00:45');
  assert.equal(formatDuration(60), '01:00');
  assert.equal(formatDuration(0), '00:00');
  assert.equal(formatDuration(-1), '00:00');
});
