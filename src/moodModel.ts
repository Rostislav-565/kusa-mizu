import { recipes } from './data.ts';
import type { BrewRecipe } from './data.ts';

export const moodTimes = ['morning', 'day', 'evening', 'night'] as const;
export const moodGoals = ['focus', 'warm', 'wake', 'rest'] as const;
export const caffeinePreferences = ['none', 'allow'] as const;
export type MoodTime = typeof moodTimes[number];
export type MoodGoal = typeof moodGoals[number];
export type CaffeinePreference = typeof caffeinePreferences[number];
export type MoodSelection = { time: MoodTime; goal: MoodGoal; caffeine: CaffeinePreference };

export function getMoodRecommendations({ time, goal, caffeine }: MoodSelection): BrewRecipe[] {
  const late = time === 'evening' || time === 'night';
  const ids = goal === 'rest' ? ['rooibos', 'buckwheat']
    : caffeine === 'none' ? (goal === 'warm' ? ['rooibos', 'buckwheat'] : ['buckwheat', 'rooibos'])
    : goal === 'focus' ? ['sencha', late ? 'rooibos' : 'buckwheat']
    : goal === 'warm' ? ['oolong', 'rooibos'] : ['sencha', 'v60'];
  return ids.map(id => {
    const recipe = recipes.find(item => item.id === id);
    if (!recipe) throw new Error(`Unknown mood recipe: ${id}`);
    return recipe;
  });
}
