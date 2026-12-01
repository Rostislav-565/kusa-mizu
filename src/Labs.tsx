import { useRef, useState, type FormEvent, type ChangeEvent } from 'react';
import type { BrewConfig } from './brewModel';
import { changePart, distribute, isBlendConfig, parseCollection, mergeCollection, dilution, coolingMinutes, waterHardness, type BlendConfig, type SavedRecord, type Part } from './labModel';
import './labs.css';

export type { SavedRecord, BlendConfig } from './labModel';

const uid = () => globalThis.crypto?.randomUUID?.() || `kusa-${Date.now()}-${Math.random().toString(36).slice(2)}`;
const number = (n: number, digits = 1) => n.toLocaleString('ru-RU', { maximumFractionDigits: digits });
type Ingredient = { id: string; name: string; latin: string; color: string; caffeine: number; energy: number; focus: number; calm: number; base?: boolean; temp?: number };
const ingredients: Ingredient[] = [
  { id: 'green', name: 'Зелёный чай', latin: 'Camellia sinensis', color: '#687c4c', caffeine: 12, energy: 68, focus: 82, calm: 28, base: true, temp: 80 },
  { id: 'black', name: 'Чёрный чай', latin: 'Camellia sinensis', color: '#746046', caffeine: 16, energy: 90, focus: 67, calm: 15, base: true, temp: 95 },
  { id: 'rooibos', name: 'Ройбуш', latin: 'Aspalathus linearis', color: '#b46a43', caffeine: 0, energy: 12, focus: 22, calm: 88, base: true, temp: 95 },
  { id: 'buckwheat', name: 'Гречиха', latin: 'Fagopyrum tataricum', color: '#b99958', caffeine: 0, energy: 15, focus: 30, calm: 78, base: true, temp: 95 },
  { id: 'lavender', name: 'Лаванда', latin: 'Lavandula angustifolia', color: '#928b9a', caffeine: 0, energy: 5, focus: 25, calm: 95 },
  { id: 'lemongrass', name: 'Лемонграсс', latin: 'Cymbopogon citratus', color: '#a2a56b', caffeine: 0, energy: 35, focus: 55, calm: 64 },
  { id: 'fig', name: 'Сушёный инжир', latin: 'Ficus carica', color: '#ab8166', caffeine: 0, energy: 25, focus: 24, calm: 74 },
  { id: 'cardamom', name: 'Кардамон', latin: 'Elettaria cardamomum', color: '#9d9d69', caffeine: 0, energy: 45, focus: 48, calm: 45 },
  { id: 'yuzu', name: 'Цедра юдзу', latin: 'Citrus junos', color: '#c2a850', caffeine: 0, energy: 40, focus: 63, calm: 50 },
];
const ingredient = (id: string) => ingredients.find(i => i.id === id)!;

export function BlendLab({ onSave, initialConfig }: { onSave: (record: SavedRecord) => void; initialConfig?: BlendConfig }) {
  const initial = isBlendConfig(initialConfig) ? initialConfig : undefined;
  const [parts, setParts] = useState<Part[]>(initial?.parts.map(p => ({ ...p })) || [{ id: 'green', percent: 65 }, { id: 'lemongrass', percent: 20 }, { id: 'yuzu', percent: 15 }]);
  const [total, setTotal] = useState(initial?.total || 50);
  const [name, setName] = useState(initial?.name || 'Сад после дождя');
  const [saved, setSaved] = useState(false);
  const printLabel = useRef<HTMLDivElement>(null);
  const base = parts.find(p => ingredient(p.id).base)!;
  const temp = base.percent > 0 ? ingredient(base.id).temp! : 95;
  const caffeine = parts.reduce((s, p) => s + ingredient(p.id).caffeine * 3 * p.percent / 100, 0);
  const profile = (key: 'energy' | 'focus' | 'calm') => Math.round(parts.reduce((s, p) => s + ingredient(p.id)[key] * p.percent / 100, 0));
  const changePercent = (id: string, value: number) => {
    setParts(changePart(parts, id, value));
    setSaved(false);
  };
  const toggle = (id: string) => {
    if (parts.some(p => p.id === id)) setParts(distribute(parts.filter(p => p.id !== id)));
    else setParts([...distribute(parts, 90), { id, percent: 10 }]);
    setSaved(false);
  };
  const recipeDetails = `${parts.map(p => `${ingredient(p.id).name}: ${p.percent}% · ${number(total * p.percent / 100)} г`).join('\n')}\nСмесь: ${total} г. Заваривание: 3 г / 250 мл, ${temp} °C, ${temp === 80 ? '3' : '5'} мин.\nКофеин: ориентировочно ${Math.round(caffeine)} мг на порцию; реальное содержание варьируется.`;
  const save = () => {
    const savedName = name.trim() || 'Мой ботанический купаж';
    onSave({ id: uid(), type: 'blend', name: savedName, date: new Date().toISOString(), details: recipeDetails, blend: { name: savedName, total, parts: parts.map(p => ({ ...p })) } });
    setSaved(true);
  };
  const print = () => {
    if (!printLabel.current) return;
    const sheet = printLabel.current.cloneNode(true) as HTMLDivElement;
    sheet.classList.add('lab-print-sheet');
    document.body.appendChild(sheet);
    const cleanup = () => { sheet.remove(); document.body.classList.remove('printing-blend'); window.removeEventListener('afterprint', cleanup); };
    window.addEventListener('afterprint', cleanup, { once: true });
    document.body.classList.add('printing-blend');
    try { window.print(); } catch { cleanup(); }
  };
  let level = 0;
  return <div className="lab-blend-grid">
    <section className="lab-editor">
      <div className="lab-heading"><div><span className="eyebrow">HERBAL ATELIER</span><h2>Составьте свой купаж</h2></div><span className="lab-small-tag">100% вашего вкуса</span></div>
      <p className="lab-intro">Лист, цветок, пряность. Найдите пропорцию, к которой захочется вернуться.</p>
      <div className="lab-two-fields">
        <label className="lab-field">Основа<select value={base.id} onChange={e => { setParts(parts.map(p => p.id === base.id ? { ...p, id: e.target.value } : p)); setSaved(false); }}>{ingredients.filter(i => i.base).map(i => <option value={i.id} key={i.id}>{i.name}</option>)}</select></label>
        <label className="lab-field">Размер смеси<select value={total} onChange={e => { setTotal(Number(e.target.value)); setSaved(false); }}><option value={30}>30 г · пробная баночка</option><option value={50}>50 г · домашняя коллекция</option><option value={100}>100 г · большой запас</option></select></label>
      </div>
      <div className="lab-label-row"><span>Ботанические добавки</span><span>выберите сочетание</span></div>
      <div className="lab-ingredient-options">{ingredients.filter(i => !i.base).map(i => <button className={`lab-ingredient-chip ${parts.some(p => p.id === i.id) ? 'selected' : ''}`} key={i.id} onClick={() => toggle(i.id)} aria-pressed={parts.some(p => p.id === i.id)}><span aria-hidden="true">{parts.some(p => p.id === i.id) ? '−' : '+'}</span>{i.name}</button>)}</div>
      <div className="lab-proportions">{parts.map(p => { const item = ingredient(p.id); return <div className="lab-proportion" key={p.id}><span className="lab-proportion-title"><span className="lab-color-dot" style={{ background: item.color }} />{item.name}<span className="lab-percent-entry"><input type="number" min="0" max="100" step="1" value={p.percent} onChange={e => changePercent(p.id, Number(e.target.value))} disabled={parts.length === 1} aria-label={`Процент: ${item.name}`} />% <small> / {number(total * p.percent / 100)} г</small></span></span><input type="range" min="0" max="100" step="1" value={p.percent} onChange={e => changePercent(p.id, Number(e.target.value))} disabled={parts.length === 1} aria-label={`Доля: ${item.name}`} /><span className="lab-latin">{item.latin}</span></div>; })}</div>
      <p className="lab-footnote">Сумма всегда 100%: остальные доли меняются пропорционально. Используйте только пищевые растения.</p>
    </section>
    <aside className="lab-blend-preview">
      <div className="lab-jar-stage"><span className="lab-specimen">BOTANICAL COMPOSITION</span><svg className="lab-jar" viewBox="0 0 240 255" role="img" aria-label="Банка с ингредиентами вашего купажа"><defs><clipPath id="blend-jar-clip"><path d="M57 56 Q53 66 53 80V217Q53 233 70 233H170Q187 233 187 217V80Q187 66 183 56Z" /></clipPath><pattern id="blend-grain" width="16" height="18" patternUnits="userSpaceOnUse"><path d="m2 4 5 4m5 5-3 3m1-14 2 4" stroke="#243d27" strokeWidth=".8" opacity=".32" /></pattern></defs><g clipPath="url(#blend-jar-clip)">{parts.map(p => { const h = p.percent * 1.65; const y = 233 - level - h; level += h; return <rect key={p.id} x="52" y={y} width="136" height={h + 0.3} fill={ingredient(p.id).color} opacity=".72" />; })}<rect x="52" y="65" width="136" height="170" fill="url(#blend-grain)" /></g><path d="M57 56Q53 66 53 80V217Q53 233 70 233H170Q187 233 187 217V80Q187 66 183 56Z" fill="none" stroke="currentColor" strokeWidth="1.3" /><rect x="52" y="37" width="136" height="20" rx="5" fill="#b1a183" stroke="currentColor" strokeWidth="1.2" /><path d="M59 42H181M59 48H181M66 59V212Q66 219 72 220" fill="none" stroke="currentColor" strokeWidth=".7" opacity=".4" /><rect x="74" y="111" width="92" height="64" rx="1" fill="#f4f0e6" stroke="#807d67" strokeWidth=".6" /><text x="120" y="135" textAnchor="middle" fontFamily="Georgia,serif" fontSize="12" fill="#334b38">KUSA &amp; MIZU</text><path d="M94 145H146" stroke="#829179" strokeWidth=".5" /><text x="120" y="160" textAnchor="middle" fontFamily="monospace" fontSize="9" fill="#5c665e">{total} g · BLEND</text><path d="M70 245Q120 249 170 245" stroke="currentColor" opacity=".2" fill="none" /></svg><span className="lab-specimen-bottom">Собрано вами · {parts.length} ингредиента</span></div>
      <div className="lab-profile"><div className="lab-label-row"><span>Характер ритуала</span><span>условная шкала</span></div>{([{ key: 'energy', label: 'Бодрость' }, { key: 'focus', label: 'Фокус' }, { key: 'calm', label: 'Релакс' }] as const).map(p => <div className="lab-profile-row" key={p.key}><span>{p.label}</span><div><i style={{ width: `${profile(p.key)}%` }} /></div><small>{profile(p.key)}</small></div>)}<p className="lab-footnote">Это творческий профиль, а не прогноз действия. Иммунитет: не оценивается — доказанного «усиления» смесью нет.</p></div>
      <div className="lab-blend-metrics"><div><strong>~{Math.round(caffeine)}<small> мг</small></strong><span>кофеина / 3 г смеси</span></div><div><strong>{temp}<small> °C</small></strong><span>температура воды</span></div></div>
      <div className="lab-print-label" ref={printLabel}><span className="eyebrow">KUSA &amp; MIZU · PERSONAL BLEND</span><label className="lab-field">Название вашего купажа<input value={name} maxLength={70} onChange={e => { setName(e.target.value); setSaved(false); }} placeholder="Дайте купажу имя" /></label><h2 className="lab-print-name">{name || 'Мой ботанический купаж'}</h2><p className="lab-print-recipe">{recipeDetails}</p><p className="lab-label-brew">3 г / 250 мл · {temp} °C · {temp === 80 ? 3 : 5} мин</p></div>
      <div className="lab-actions"><button className="button primary" onClick={save} disabled={saved}>{saved ? 'Сохранено на полке' : 'Сохранить купаж'}</button><button className="button" onClick={print}>Печать этикетки</button></div><span className="lab-status" role="status">{saved ? 'Рецепт добавлен в вашу коллекцию.' : 'Кофеин рассчитан приблизительно: сорт и экстракция меняют результат.'}</span>
    </aside>
  </div>;
}

function download(content: string, filename: string, type: string) {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const link = document.createElement('a');
  link.href = url; link.download = filename; document.body.appendChild(link); link.click(); link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export function Journal({ records, onChange, onBrew, onBlend }: {
  records: SavedRecord[];
  onChange: (records: SavedRecord[]) => void;
  onBrew?: (config: BrewConfig) => void;
  onBlend?: (config: BlendConfig) => void;
}) {
  const [name, setName] = useState('');
  const [notes, setNotes] = useState('');
  const [rating, setRating] = useState(4);
  const [acidity, setAcidity] = useState(3);
  const [sweetness, setSweetness] = useState(3);
  const [body, setBody] = useState(3);
  const [filter, setFilter] = useState('all');
  const [message, setMessage] = useState('');
  const [showForm, setShowForm] = useState(records.length === 0);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleted, setDeleted] = useState<{ record: SavedRecord; index: number }[]>([]);
  const [importing, setImporting] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const recordsRef = useRef(records);
  recordsRef.current = records;
  const clearForm = () => { setName(''); setNotes(''); setRating(4); setAcidity(3); setSweetness(3); setBody(3); setEditingId(null); };
  const add = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!name.trim()) return;
    const old = editingId ? records.find(r => r.id === editingId) : undefined;
    const entry: SavedRecord = { id: old?.id || uid(), type: 'tasting', name: name.trim(), date: old?.date || new Date().toISOString(), details: notes.trim() || 'Тихий момент, сохранённый в коллекции.', rating, acidity, sweetness, body };
    onChange(old ? records.map(r => r.id === old.id ? entry : r) : [entry, ...records]);
    clearForm(); setShowForm(false); setFilter('all'); setMessage(old ? 'Изменения дегустации сохранены.' : 'Дегустация сохранена.');
  };
  const edit = (record: SavedRecord) => {
    setName(record.name); setNotes(record.details); setRating(record.rating || 3); setAcidity(record.acidity || 3); setSweetness(record.sweetness || 3); setBody(record.body || 3); setEditingId(record.id); setShowForm(true);
    window.setTimeout(() => { formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' }); formRef.current?.querySelector('input')?.focus({ preventScroll: true }); }, 30);
  };
  const remove = (record: SavedRecord) => {
    setDeleted(previous => [...previous, { record, index: records.findIndex(r => r.id === record.id) }]);
    onChange(records.filter(r => r.id !== record.id));
    if (editingId === record.id) { clearForm(); setShowForm(false); }
    setMessage(`Запись «${record.name}» удалена. Можно отменить удаление.`);
  };
  const undo = () => {
    const last = deleted.at(-1);
    if (!last) return;
    if (!records.some(r => r.id === last.record.id)) { const restored = [...records]; restored.splice(Math.min(last.index, restored.length), 0, last.record); onChange(restored); }
    setDeleted(previous => previous.slice(0, -1)); setFilter('all'); setMessage(`Запись «${last.record.name}» восстановлена.`);
  };
  const importFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setImporting(true);
    try {
      if (file.size > 2_000_000) throw new Error('Файл больше 2 МБ. Выберите меньший экспорт.');
      const incoming = parseCollection(await file.text());
      const merged = mergeCollection(recordsRef.current, incoming);
      onChange(merged.records); setFilter('all');
      setMessage(`Импорт завершён: добавлено ${merged.added}, повторов пропущено ${merged.duplicates}.`);
    } catch (error) { setMessage(error instanceof Error ? error.message : 'Не удалось прочитать файл. Коллекция не изменена.'); }
    finally { setImporting(false); }
  };
  const exportRecords = (format: 'json' | 'md') => {
    const stamp = new Date().toISOString().slice(0, 10);
    if (format === 'json') download(JSON.stringify({ application: 'KUSA & MIZU', version: 1, exportedAt: new Date().toISOString(), records }, null, 2), `kusa-mizu-${stamp}.json`, 'application/json;charset=utf-8');
    else download(`# KUSA & MIZU — личная коллекция\n\nЭкспорт: ${stamp}\n\n${records.map(r => `## ${r.name.replace(/[\r\n]/g, ' ')}\n\n${new Date(r.date).toLocaleDateString('ru-RU')} · ${r.type === 'blend' ? 'Купаж' : r.type === 'brew' ? 'Рецепт заваривания' : 'Дегустация'}\n\n${r.details}\n\n${r.rating ? `Оценка: ${r.rating}/5 · Кислотность: ${r.acidity}/5 · Сладость: ${r.sweetness}/5 · Тело: ${r.body}/5\n\n` : ''}`).join('---\n\n')}`, `kusa-mizu-${stamp}.md`, 'text/markdown;charset=utf-8');
    setMessage(`Коллекция экспортирована в ${format === 'md' ? 'Markdown' : 'JSON'}.`);
  };
  const shown = records.filter(r => filter === 'all' || r.type === filter);
  return <section className="lab-journal">
    <div className="lab-heading"><div><span className="eyebrow">A PERSONAL HERBARIUM</span><h2>Ваша полка воспоминаний</h2></div><button className="button primary" onClick={() => { if (showForm) { clearForm(); setShowForm(false); } else { clearForm(); setShowForm(true); } }} aria-expanded={showForm}>{showForm ? 'Закрыть форму' : '+ Новая дегустация'}</button></div>
    <p className="lab-intro">Сохраняйте не только рецепт, но и ощущение. Купажи и заваривания можно открыть снова, а коллекцию — перенести в другой браузер.</p>
    {showForm && <form onSubmit={add} className="lab-tasting-form" ref={formRef}>
      {editingId && <p className="lab-editing-note">Редактирование дегустации · дата записи сохранится</p>}
      <div className="lab-two-fields"><label className="lab-field">Что вы пробовали?<input required maxLength={90} value={name} onChange={e => setName(e.target.value)} placeholder="Например, улун Да Хун Пао" /></label><label className="lab-field">Общая оценка<select value={rating} onChange={e => setRating(Number(e.target.value))}>{[5, 4, 3, 2, 1].map(n => <option key={n} value={n}>{'★'.repeat(n)} · {n} из 5</option>)}</select></label></div>
      <div className="lab-sensory-grid">{[{ label: 'Кислотность', value: acidity, change: setAcidity, ends: ['мягкая', 'яркая'] }, { label: 'Сладость', value: sweetness, change: setSweetness, ends: ['сухая', 'медовая'] }, { label: 'Тело', value: body, change: setBody, ends: ['лёгкое', 'плотное'] }].map(item => <label className="lab-sensory" key={item.label}><span>{item.label}<b>{item.value} / 5</b></span><input type="range" min="1" max="5" value={item.value} onChange={e => item.change(Number(e.target.value))} /><small><span>{item.ends[0]}</span><span>{item.ends[1]}</span></small></label>)}</div>
      <label className="lab-field">Аромат, послевкусие, настроение<textarea rows={3} value={notes} onChange={e => setNotes(e.target.value)} maxLength={3000} placeholder="Тёплый хлеб, сухофрукты, долгий спокойный финиш…" /></label>
      <button className="button primary" type="submit">{editingId ? 'Сохранить изменения' : 'Сохранить момент'}</button>
    </form>}
    <div className="lab-collection-toolbar"><div className="lab-collection-filters" role="group" aria-label="Фильтр коллекции">{[{ id: 'all', label: 'Всё' }, { id: 'tasting', label: 'Дегустации' }, { id: 'brew', label: 'Заваривания' }, { id: 'blend', label: 'Купажи' }].map(f => <button key={f.id} onClick={() => setFilter(f.id)} aria-pressed={filter === f.id} className={filter === f.id ? 'active' : ''}>{f.label}<small>{records.filter(r => f.id === 'all' || r.type === f.id).length}</small></button>)}</div>
      <div className="lab-export"><button onClick={() => fileInput.current?.click()} disabled={importing}>{importing ? 'Читаем файл…' : 'Импорт JSON'}</button><span>Экспорт</span><button disabled={!records.length} onClick={() => exportRecords('json')}>JSON</button><button disabled={!records.length} onClick={() => exportRecords('md')}>Markdown</button><input ref={fileInput} type="file" accept=".json,application/json" onChange={importFile} className="lab-file-input" aria-label="Импорт коллекции JSON" tabIndex={-1} /></div>
    </div>
    {(message || deleted.length > 0) && <div className="lab-journal-notice"><span role="status">{message}</span>{deleted.length > 0 && <button onClick={undo}>Отменить удаление{deleted.length > 1 ? ` (${deleted.length})` : ''}</button>}</div>}
    {shown.length ? <div className="lab-records">{shown.map(record => <article className="lab-record" key={record.id}>
      <div className="lab-record-top"><span className="eyebrow">{record.type === 'blend' ? 'АВТОРСКИЙ КУПАЖ' : record.type === 'brew' ? 'РЕЦЕПТ ЗАВАРИВАНИЯ' : 'ДЕГУСТАЦИЯ'}</span><time dateTime={record.date}>{new Date(record.date).toLocaleDateString('ru-RU', { day: 'numeric', month: 'short', year: 'numeric' })}</time></div><h3>{record.name}</h3>
      {record.rating && <div className="lab-stars" aria-label={`Оценка ${record.rating} из 5`}>{'★'.repeat(record.rating)}<span>{'☆'.repeat(5 - record.rating)}</span></div>}
      <p className="lab-record-details">{record.details}</p>
      {record.type === 'tasting' && <div className="lab-taste-values"><span>Кислотность <b>{record.acidity}/5</b></span><span>Сладость <b>{record.sweetness}/5</b></span><span>Тело <b>{record.body}/5</b></span></div>}
      <div className="lab-record-actions">{record.type === 'tasting' && <button className="lab-record-open" onClick={() => edit(record)}>Редактировать</button>}{record.brew && onBrew && <button className="lab-record-open" onClick={() => onBrew(record.brew!)}>Заварить снова</button>}{record.blend && onBlend && <button className="lab-record-open" onClick={() => onBlend(record.blend!)}>Открыть купаж</button>}<button className="lab-delete" aria-label={`Удалить запись ${record.name}`} onClick={() => remove(record)}>Удалить</button></div>
    </article>)}</div> : <div className="lab-empty"><svg viewBox="0 0 100 90" aria-hidden="true"><path d="M15 68H85M25 68V31Q50 20 75 31V68M50 27V66M32 37Q40 34 44 35M32 45Q40 42 44 43M57 35Q65 34 69 37M57 43Q65 42 69 45M50 17Q59 13 62 5Q50 6 50 17ZM50 22Q39 16 37 7Q48 8 50 22Z" fill="none" stroke="currentColor" strokeWidth="1.2" /></svg><h3>{records.length ? 'Здесь пока тихо' : 'Первый лист вашей истории'}</h3><p>{records.length ? 'Записи этого типа появятся после сохранения.' : 'Запишите первую дегустацию, сохраните рецепт или импортируйте коллекцию.'}</p></div>}
    <div className="lab-journal-footer"><p>Коллекция хранится в этом браузере. JSON сохраняет рецепты для повторного открытия; Markdown подходит для заметок.</p></div>
  </section>;
}
export function WaterGuide() {
  const [source, setSource] = useState(280);
  const [soft, setSoft] = useState(20);
  const [target, setTarget] = useState(100);
  const [volume, setVolume] = useState(1000);
  const [calcium, setCalcium] = useState(24);
  const [magnesium, setMagnesium] = useState(7);
  const [waterTemp, setWaterTemp] = useState(85);
  const [roomTemp, setRoomTemp] = useState(22);
  const [coolVolume, setCoolVolume] = useState(500);
  const [vessel, setVessel] = useState('open');
  const mixture = dilution(source, soft, target, volume);
  const canMix = mixture !== null;
  const hardAmount = mixture?.hard || 0;
  const hardness = waterHardness(calcium, magnesium);
  const hardnessLabel = hardness === null ? 'Проверьте состав' : hardness < 60 ? 'мягкая' : hardness < 120 ? 'умеренно жёсткая' : hardness < 180 ? 'жёсткая' : 'очень жёсткая';
  const minutes = coolingMinutes(coolVolume, roomTemp, waterTemp, vessel);
  const coolingValid = minutes !== null;
  const coolingText = minutes === null ? '—' : minutes < 1 ? 'меньше минуты' : `${Math.max(1, Math.floor(minutes * .7))}–${Math.ceil(minutes * 1.4)} мин`;
  return <section className="lab-water"><div className="lab-heading"><div><span className="eyebrow">THE INVISIBLE INGREDIENT</span><h2>Вода меняет всё</h2></div><div className="lab-water-mark" aria-hidden="true">水</div></div><p className="lab-intro">Минералы формируют вкус, температура раскрывает лист. Начните с воды, которая нравится вам сама по себе.</p><div className="lab-water-grid">
    <article className="lab-water-card lab-dilution"><span className="eyebrow">МИНЕРАЛИЗАЦИЯ</span><h3>Найдите свой баланс</h3><p className="lab-card-intro">Смешайте две питьевые воды с известным TDS. Значения на этикетке должны быть в мг/л.</p><div className="lab-two-fields"><label className="lab-field">Исходная вода · мг/л<input type="number" min="0" max="5000" step="1" value={Number.isFinite(source) ? source : ''} onChange={e => setSource(e.target.value === '' ? NaN : Number(e.target.value))} /></label><label className="lab-field">Мягкая вода · мг/л<input type="number" min="0" max="5000" step="1" value={Number.isFinite(soft) ? soft : ''} onChange={e => setSoft(e.target.value === '' ? NaN : Number(e.target.value))} /></label><label className="lab-field">Желаемый TDS · мг/л<input type="number" min="0" max="5000" step="1" value={Number.isFinite(target) ? target : ''} onChange={e => setTarget(e.target.value === '' ? NaN : Number(e.target.value))} /></label><label className="lab-field">Итоговый объём · мл<input type="number" min="1" max="10000" step="50" value={Number.isFinite(volume) ? volume : ''} onChange={e => setVolume(e.target.value === '' ? NaN : Number(e.target.value))} /></label></div>{canMix ? <div className="lab-water-result" aria-live="polite"><div className="lab-mix-bar"><span style={{ width: `${hardAmount / volume * 100}%` }} /></div><div className="lab-two-fields"><div><strong>{number(hardAmount, 1)} <small>мл</small></strong><span>исходной воды</span></div><div><strong>{number(volume - hardAmount, 1)} <small>мл</small></strong><span>мягкой воды</span></div></div><p>Получится {number(volume)} мл с TDS ≈ {number(target)} мг/л.{source === soft && ' У обеих вод одинаковый TDS: подойдёт любая пропорция.'}</p></div> : <p className="lab-validation" role="status">Укажите объём 1–10 000 мл и TDS 0–5000 мг/л. Исходный TDS должен быть не ниже мягкой воды, а целевой — между ними.</p>}<p className="lab-footnote">TDS — общая минерализация, не жёсткость и не показатель безопасности воды. Расчёт предполагает простое смешивание без осадка.</p></article>
    <article className="lab-water-card"><span className="eyebrow">КАЛЬЦИЙ + МАГНИЙ</span><h3>Прочитайте этикетку</h3><p className="lab-card-intro">Переведите состав воды в общую жёсткость, выраженную в эквиваленте CaCO₃.</p><div className="lab-two-fields"><label className="lab-field">Кальций Ca · мг/л<input type="number" min="0" max="1000" value={Number.isFinite(calcium) ? calcium : ''} onChange={e => setCalcium(e.target.value === '' ? NaN : Number(e.target.value))} /></label><label className="lab-field">Магний Mg · мг/л<input type="number" min="0" max="1000" value={Number.isFinite(magnesium) ? magnesium : ''} onChange={e => setMagnesium(e.target.value === '' ? NaN : Number(e.target.value))} /></label></div><div className="lab-hardness-display"><strong>{hardness === null ? '—' : number(hardness, 0)}</strong><span>мг/л CaCO₃</span><b>{hardnessLabel}</b></div><div className="lab-hardness-scale"><span style={{ left: `${Math.min(100, (hardness || 0) / 240 * 100)}%` }} /></div><div className="lab-scale-labels"><span>мягкая</span><span>очень жёсткая</span></div><p className="lab-formula">H = 2,497 × Ca + 4,118 × Mg</p><p className="lab-footnote">Жёсткость не показывает щёлочность: одинаковый TDS может давать разный вкус. Сравнивайте один рецепт на двух водах.</p></article>
    <article className="lab-water-card lab-cooling"><div><span className="eyebrow">БЕЗ ТЕРМОМЕТРА</span><h3>Дайте воде выдохнуть</h3><p className="lab-card-intro">Приблизительное время охлаждения от 100 °C. Отсчёт начинается после выключения нагрева.</p><div className="lab-temperature-options" role="group" aria-label="Желаемая температура">{[75, 85, 92].map(t => <button key={t} className={waterTemp === t ? 'active' : ''} aria-pressed={waterTemp === t} onClick={() => setWaterTemp(t)}><strong>{t}°</strong><span>{t === 75 ? 'зелёный чай' : t === 85 ? 'мягкая экстракция' : 'кофе и улун'}</span></button>)}</div><div className="lab-two-fields"><label className="lab-field">Сосуд<select value={vessel} onChange={e => setVessel(e.target.value)}><option value="closed">Закрытый чайник</option><option value="open">Чайник без крышки</option><option value="cup">Открытая чашка</option></select></label><label className="lab-field">Объём воды · мл<input type="number" min="50" max="2000" step="50" value={Number.isFinite(coolVolume) ? coolVolume : ''} onChange={e => setCoolVolume(e.target.value === '' ? NaN : Number(e.target.value))} /></label><label className="lab-field">Температура комнаты · °C<input type="number" min="0" max="45" value={Number.isFinite(roomTemp) ? roomTemp : ''} onChange={e => setRoomTemp(e.target.value === '' ? NaN : Number(e.target.value))} /></label></div></div><div className="lab-cooling-result"><svg viewBox="0 0 160 120" aria-hidden="true"><path d="M34 46H122L115 94Q113 103 101 103H55Q43 103 41 94ZM122 54H136Q151 72 118 83M29 109H128M63 33Q74 22 65 11M81 34Q92 20 84 5M99 33Q111 21 103 12" fill="none" stroke="currentColor" strokeWidth="1.2" /><path d="M44 66Q77 72 114 66" fill="none" stroke="currentColor" strokeWidth=".8" opacity=".5" /></svg><span>Ориентир до {waterTemp} °C</span><strong>{coolingValid ? coolingText : '—'}</strong><p>{coolingValid ? 'Сделайте паузу. Дайте аромату место.' : 'Укажите объём 50–2000 мл и температуру комнаты 0–45 °C.'}</p></div><p className="lab-footnote lab-cooling-note">Оценка по упрощённой модели охлаждения Ньютона. Материал, форма, крышка, движение воздуха и высота над морем заметно меняют время; для точности нужен термометр.</p></article>
  </div></section>;
}
