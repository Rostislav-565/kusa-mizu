import test from 'node:test';
import assert from 'node:assert/strict';
import { recipes } from '../src/data.ts';
import { caffeinePreferences, getMoodRecommendations, moodGoals, moodTimes } from '../src/moodModel.ts';

for (const time of moodTimes) {
  for (const goal of moodGoals) {
    for (const caffeine of caffeinePreferences) {
      test(`mood: ${time}, ${goal}, caffeine ${caffeine}`, () => {
        const result = getMoodRecommendations({ time, goal, caffeine });
        assert.equal(result.length, 2, 'Every selection offers exactly two drinks');
        assert.equal(new Set(result.map(item => item.id)).size, 2, 'The two drinks are distinct');
        for (const item of result) {
          assert.ok(recipes.some(recipe => recipe.id === item.id), 'The recipe is available to the brewer');
          assert.ok(item.steps.length > 0 && item.defaultVolume > 0, 'A selected drink can be brewed');
          if (caffeine === 'none' || goal === 'rest') assert.equal(item.kind, 'herbal', 'No caffeinated recipe slips into caffeine-free or bedtime choices');
        }
      });
    }
  }
}

test('An explicit caffeine preference remains effective in the evening', () => {
  const options = { time: 'evening', goal: 'warm' };
  assert.deepEqual(getMoodRecommendations({ ...options, caffeine: 'allow' }).map(r => r.id), ['oolong', 'rooibos']);
  assert.deepEqual(getMoodRecommendations({ ...options, caffeine: 'none' }).map(r => r.id), ['rooibos', 'buckwheat']);
});

test('Goals still change recommendations after sunset', () => {
  const options = { time: 'night', caffeine: 'allow' };
  const combinations = moodGoals.map(goal => getMoodRecommendations({ ...options, goal }).map(r => r.id).join(','));
  assert.equal(new Set(combinations).size, 4);
});

test('Caffeine-free goal preferences still affect drink priority', () => {
  const options = { time: 'day', caffeine: 'none' };
  assert.equal(getMoodRecommendations({ ...options, goal: 'focus' })[0].id, 'buckwheat');
  assert.equal(getMoodRecommendations({ ...options, goal: 'warm' })[0].id, 'rooibos');
});
