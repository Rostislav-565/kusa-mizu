import type { BrewRecipe } from './data';

export type BrewConfig = {
  recipeId: string;
  volume: number;
  temperature: number;
  strength: number;
  stepSeconds: number[];
};
export type BrewStage = BrewRecipe['steps'][number] & { index: number; startMs: number; endMs: number; waterMl: number };
export type TimerStatus = 'idle' | 'running' | 'paused' | 'waiting' | 'complete';
export type BrewTimerState = { status: TimerStatus; elapsedMs: number; stageIndex: number; anchorTime: number; anchorElapsedMs: number };

const finite = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value);
const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

export function parseNumberInput(input: string, min: number, max: number, integer = false): number | null {
  if (!input.trim()) return null;
  const value = Number(input);
  if (!Number.isFinite(value) || value < min || value > max || (integer && !Number.isInteger(value))) return null;
  return value;
}

export function defaultBrewConfig(recipe: BrewRecipe): BrewConfig {
  return { recipeId: recipe.id, volume: recipe.defaultVolume, temperature: recipe.temp, strength: 1, stepSeconds: recipe.steps.map(step => step.seconds) };
}

export function normalizeBrewConfig(recipe: BrewRecipe, value?: unknown): BrewConfig {
  const base = defaultBrewConfig(recipe);
  if (!value || typeof value !== 'object') return base;
  const input = value as Partial<BrewConfig>;
  if (input.recipeId !== recipe.id) return base;
  return {
    recipeId: recipe.id,
    volume: finite(input.volume) ? Math.round(clamp(input.volume, 50, 1000)) : base.volume,
    temperature: finite(input.temperature) ? Math.round(clamp(input.temperature, 40, 100)) : base.temperature,
    strength: finite(input.strength) ? Math.round(clamp(input.strength, .7, 1.3) * 100) / 100 : 1,
    stepSeconds: recipe.steps.map((step, index) => {
      const seconds = Array.isArray(input.stepSeconds) ? input.stepSeconds[index] : undefined;
      return finite(seconds) ? Math.round(clamp(seconds, 1, 1800)) : step.seconds;
    }),
  };
}

export function allocateWater(volume: number, fractions: number[]): number[] {
  if (!Number.isInteger(volume) || volume <= 0) throw new RangeError('Water volume must be a positive integer.');
  if (!fractions.length || fractions.some(value => !finite(value) || value < 0)) throw new RangeError('Invalid water fractions.');
  const sum = fractions.reduce((a, b) => a + b, 0);
  if (sum <= 0) throw new RangeError('At least one stage must add water.');
  const exact = fractions.map(fraction => fraction / sum * volume);
  const result = exact.map(Math.floor);
  const order = exact.map((amount, index) => ({ index, rest: amount - result[index] })).filter(item => fractions[item.index] > 0).sort((a, b) => b.rest - a.rest || a.index - b.index);
  const remainder = volume - result.reduce((a, b) => a + b, 0);
  for (let index = 0; index < remainder; index++) result[order[index % order.length].index]++;
  return result;
}

export function buildTimeline(recipe: BrewRecipe, config: BrewConfig): BrewStage[] {
  if (config.recipeId !== recipe.id || config.stepSeconds.length !== recipe.steps.length) throw new RangeError('Recipe and configuration do not match.');
  const water = allocateWater(config.volume, recipe.steps.map(step => step.waterFraction));
  let endMs = 0;
  return recipe.steps.map((step, index) => {
    const seconds = config.stepSeconds[index];
    if (!Number.isInteger(seconds) || seconds < 1 || seconds > 1800) throw new RangeError('Invalid stage duration.');
    const startMs = endMs;
    endMs += seconds * 1000;
    return { ...step, seconds, index, startMs, endMs, waterMl: water[index] };
  });
}

export function timelineSnapshot(stages: BrewStage[], elapsedMs: number) {
  if (!stages.length) throw new RangeError('A timeline needs at least one stage.');
  const totalMs = stages[stages.length - 1].endMs;
  const elapsed = clamp(Number.isFinite(elapsedMs) ? elapsedMs : 0, 0, totalMs);
  const stageIndex = Math.max(0, stages.findIndex(stage => elapsed < stage.endMs));
  const index = elapsed >= totalMs ? stages.length - 1 : stageIndex;
  const totalWater = stages.reduce((sum, stage) => sum + stage.waterMl, 0);
  const fill = stages.reduce((sum, stage) => sum + stage.waterMl * clamp((elapsed - stage.startMs) / (stage.endMs - stage.startMs), 0, 1), 0) / totalWater;
  return { totalMs, elapsedMs: elapsed, stageIndex: index, remainingMs: Math.max(0, stages[index].endMs - elapsed), progress: elapsed / totalMs, fill, complete: elapsed >= totalMs };
}

export function createTimerState(): BrewTimerState {
  return { status: 'idle', elapsedMs: 0, stageIndex: 0, anchorTime: 0, anchorElapsedMs: 0 };
}

export function tickTimer(state: BrewTimerState, stages: BrewStage[], now: number, manual: boolean): BrewTimerState {
  if (state.status !== 'running') return state;
  const total = stages[stages.length - 1].endMs;
  const elapsed = Math.min(total, state.anchorElapsedMs + Math.max(0, now - state.anchorTime));
  const boundary = stages[state.stageIndex].endMs;
  if (manual && elapsed >= boundary && state.stageIndex < stages.length - 1) {
    return { ...state, status: 'waiting', elapsedMs: boundary, anchorElapsedMs: boundary };
  }
  const snapshot = timelineSnapshot(stages, elapsed);
  return { ...state, elapsedMs: elapsed, stageIndex: snapshot.stageIndex, status: snapshot.complete ? 'complete' : 'running' };
}

export function runTimer(state: BrewTimerState, stages: BrewStage[], now: number): BrewTimerState {
  if (state.status === 'running') return state;
  const fresh = state.status === 'complete' ? createTimerState() : state;
  const stageIndex = fresh.status === 'waiting' ? Math.min(fresh.stageIndex + 1, stages.length - 1) : fresh.stageIndex;
  return { ...fresh, status: 'running', stageIndex, anchorTime: now, anchorElapsedMs: fresh.elapsedMs };
}

export function pauseTimer(state: BrewTimerState, stages: BrewStage[], now: number, manual: boolean): BrewTimerState {
  const next = tickTimer(state, stages, now, manual);
  return next.status === 'running' ? { ...next, status: 'paused', anchorElapsedMs: next.elapsedMs } : next;
}

export function skipTimer(state: BrewTimerState, stages: BrewStage[], now: number): BrewTimerState {
  if (state.status === 'complete') return state;
  const elapsedMs = stages[state.stageIndex].endMs;
  if (state.stageIndex === stages.length - 1) return { ...state, status: 'complete', elapsedMs };
  const status = state.status === 'running' || state.status === 'waiting' ? 'running' : 'paused';
  return { status, elapsedMs, stageIndex: state.stageIndex + 1, anchorTime: now, anchorElapsedMs: elapsedMs };
}

export function formatDuration(seconds: number): string {
  const rounded = Math.max(0, Math.ceil(Number.isFinite(seconds) ? seconds : 0));
  return `${Math.floor(rounded / 60).toString().padStart(2, '0')}:${(rounded % 60).toString().padStart(2, '0')}`;
}
