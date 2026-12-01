import type { BrewConfig } from './brewModel';
import { recipes } from './data.ts';

export type Part = { id: string; percent: number };
export type BlendConfig = { parts: Part[]; total: number; name: string };
export type SavedRecord = {
  id: string;
  type: 'blend' | 'brew' | 'tasting';
  name: string;
  date: string;
  details: string;
  rating?: number;
  acidity?: number;
  sweetness?: number;
  body?: number;
  brew?: BrewConfig;
  blend?: BlendConfig;
};

export const ingredientIds = ['green', 'black', 'rooibos', 'buckwheat', 'lavender', 'lemongrass', 'fig', 'cardamom', 'yuzu'];
const baseIds = ingredientIds.slice(0, 4);
const object = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value);
const finite = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value);
const between = (value: unknown, low: number, high: number): value is number => finite(value) && value >= low && value <= high;
const text = (value: unknown, max: number): value is string => typeof value === 'string' && value.trim().length > 0 && value.length <= max;

/** Largest remainder allocation keeps integer slider values and an exact total. */
export function distribute(parts: Part[], total = 100): Part[] {
  if (!parts.length) return [];
  const safeTotal = Math.max(0, Math.min(100, Math.round(Number.isFinite(total) ? total : 100)));
  const weights = parts.map(p => Number.isFinite(p.percent) ? Math.max(0, p.percent) : 0);
  const sum = weights.reduce((s, weight) => s + weight, 0);
  const raw = parts.map((p, i) => ({ id: p.id, exact: sum ? weights[i] / sum * safeTotal : safeTotal / parts.length }));
  const result = raw.map(p => ({ id: p.id, percent: Math.floor(p.exact) }));
  const remaining = safeTotal - result.reduce((s, p) => s + p.percent, 0);
  const order = raw.map((p, i) => ({ i, rest: p.exact % 1 })).sort((a, b) => b.rest - a.rest);
  for (let n = 0; n < remaining; n++) result[order[n % order.length].i].percent++;
  return result;
}

export function changePart(parts: Part[], id: string, value: number): Part[] {
  if (parts.length < 2 || !parts.some(p => p.id === id) || !Number.isFinite(value)) return parts;
  const percent = Math.round(Math.max(0, Math.min(100, value)));
  const others = distribute(parts.filter(p => p.id !== id), 100 - percent);
  return parts.map(p => p.id === id ? { id, percent } : others.find(o => o.id === p.id)!);
}

export function isBlendConfig(value: unknown): value is BlendConfig {
  if (!object(value) || !text(value.name, 70) || ![30, 50, 100].includes(value.total as number) || !Array.isArray(value.parts) || !value.parts.length || value.parts.length > 6) return false;
  if (!value.parts.every(p => object(p) && typeof p.id === 'string' && ingredientIds.includes(p.id) && between(p.percent, 0, 100) && Number.isInteger(p.percent))) return false;
  const parts = value.parts as Part[];
  return new Set(parts.map(p => p.id)).size === parts.length && parts.filter(p => baseIds.includes(p.id)).length === 1 && parts.reduce((s, p) => s + p.percent, 0) === 100;
}

export function isBrewConfig(value: unknown): value is BrewConfig {
  if (!object(value) || typeof value.recipeId !== 'string') return false;
  const recipe = recipes.find(r => r.id === value.recipeId);
  return Boolean(recipe && between(value.volume, 50, 1000) && Number.isInteger(value.volume) && between(value.temperature, 40, 100) && Number.isInteger(value.temperature) && between(value.strength, .7, 1.3) && Array.isArray(value.stepSeconds) && value.stepSeconds.length === recipe.steps.length && value.stepSeconds.every(s => between(s, 1, 1800) && Number.isInteger(s)));
}

export function parseCollection(raw: string): SavedRecord[] {
  if (raw.length > 2_000_000) throw new Error('Файл больше 2 МБ. Разделите коллекцию на несколько файлов.');
  let data: unknown;
  try { data = JSON.parse(raw); } catch { throw new Error('Файл не является корректным JSON.'); }
  if (!object(data) || data.application !== 'KUSA & MIZU' || data.version !== 1 || !Array.isArray(data.records)) throw new Error('Нужен экспорт KUSA & MIZU версии 1 с массивом records.');
  if (data.records.length > 1000) throw new Error('В одном файле можно импортировать не более 1000 записей.');
  return data.records.map((value, index) => {
    const bad = () => { throw new Error(`Запись ${index + 1} содержит неполные или недопустимые данные. Импорт отменён.`); };
    if (!object(value)) return bad();
    if (!text(value.id, 160) || !text(value.name, 90) || !text(value.details, 10000) || !text(value.date, 40) || !/^\d{4}-\d{2}-\d{2}T/.test(value.date) || !Number.isFinite(Date.parse(value.date)) || !['blend', 'brew', 'tasting'].includes(value.type as string)) return bad();
    const record: SavedRecord = { id: value.id, name: value.name, details: value.details, date: new Date(value.date).toISOString(), type: value.type as SavedRecord['type'] };
    for (const field of ['rating', 'acidity', 'sweetness', 'body'] as const) {
      if (value[field] !== undefined || value.type === 'tasting') {
        if (!between(value[field], 1, 5) || !Number.isInteger(value[field])) return bad();
        record[field] = value[field];
      }
    }
    if (value.brew !== undefined) {
      if (value.type !== 'brew' || !isBrewConfig(value.brew)) return bad();
      record.brew = { recipeId: value.brew.recipeId, volume: value.brew.volume, temperature: value.brew.temperature, strength: value.brew.strength, stepSeconds: [...value.brew.stepSeconds] };
    }
    if (value.blend !== undefined) {
      if (value.type !== 'blend' || !isBlendConfig(value.blend)) return bad();
      record.blend = { name: value.blend.name, total: value.blend.total, parts: value.blend.parts.map(p => ({ id: p.id, percent: p.percent })) };
    }
    return record;
  });
}

export function mergeCollection(existing: SavedRecord[], incoming: SavedRecord[]) {
  const ids = new Set(existing.map(r => r.id));
  const added: SavedRecord[] = [];
  let duplicates = 0;
  for (const record of incoming) {
    if (ids.has(record.id)) { duplicates++; continue; }
    ids.add(record.id); added.push(record);
  }
  return { records: [...added, ...existing], added: added.length, duplicates };
}

/** Stored collections are recovered entry by entry; malformed entries cannot crash the UI. */
export function normalizeRecords(input: unknown): SavedRecord[] {
  if (!Array.isArray(input)) return [];
  const valid: SavedRecord[] = [];
  for (const value of input) {
    try { valid.push(...parseCollection(JSON.stringify({ application: 'KUSA & MIZU', version: 1, records: [value] }))); } catch { /* A corrupt stored entry is omitted; other entries remain available. */ }
  }
  return mergeCollection([], valid).records;
}

export function dilution(source: number, soft: number, target: number, volume: number): { hard: number; soft: number } | null {
  if (![source, soft, target, volume].every(Number.isFinite) || source < 0 || soft < 0 || target < 0 || source > 5000 || soft > 5000 || target > 5000 || volume <= 0 || volume > 10000 || source < soft || target < soft || target > source) return null;
  if (source === soft) return target === source ? { hard: volume / 2, soft: volume / 2 } : null;
  const hard = volume * (target - soft) / (source - soft);
  return { hard, soft: volume - hard };
}

export function coolingMinutes(volume: number, room: number, target: number, vessel: string): number | null {
  if (![volume, room, target].every(Number.isFinite) || volume < 50 || volume > 2000 || room < 0 || room > 45 || target <= room || target >= 100 || !['closed', 'open', 'cup'].includes(vessel)) return null;
  const rates: Record<string, number> = { closed: .028, open: .055, cup: .095 };
  const coefficient = rates[vessel] * Math.pow(250 / volume, .33);
  return -Math.log((target - room) / (100 - room)) / coefficient;
}

export function waterHardness(calcium: number, magnesium: number): number | null {
  return between(calcium, 0, 1000) && between(magnesium, 0, 1000) ? 2.497 * calcium + 4.118 * magnesium : null;
}
