import { useEffect, useMemo, useRef, useState } from 'react';
import { recipes } from './data';
import type { BrewRecipe } from './data';
import type { SavedRecord } from './Labs';
import { Icon } from './Icons';
import { Vessel, bowl, unlockAudio } from './ritual';
import { buildTimeline, createTimerState, defaultBrewConfig, formatDuration, normalizeBrewConfig, parseNumberInput, pauseTimer, runTimer, skipTimer, tickTimer, timelineSnapshot } from './brewModel';
import type { BrewConfig, BrewTimerState } from './brewModel';
import {catalogFamilies, drinkDetails} from './catalogModel';
import './brew.css';

type BrewLabProps = { recipe: BrewRecipe; onRecipe: (recipe: BrewRecipe) => void; onSave: (record: SavedRecord) => void; initialConfig?: BrewConfig };
const number = (value: number) => value.toLocaleString('ru-RU', { maximumFractionDigits: 1 });
const now = () => performance.now();
const uid = () => globalThis.crypto?.randomUUID?.() || `brew-${Date.now()}-${Math.random().toString(36).slice(2)}`;

export function BrewLab(props: BrewLabProps) {
  return <BrewSession key={`${props.recipe.id}:${JSON.stringify(props.initialConfig ?? null)}`} {...props} />;
}

function BrewSession({ recipe, onRecipe, onSave, initialConfig }: BrewLabProps) {
  const [initial] = useState(() => normalizeBrewConfig(recipe, initialConfig));
  const [volumeInput, setVolumeInput] = useState(String(initial.volume));
  const [temperatureInput, setTemperatureInput] = useState(String(initial.temperature));
  const [strength, setStrength] = useState(initial.strength);
  const [secondsInput, setSecondsInput] = useState(initial.stepSeconds.map(String));
  const [manual, setManual] = useState(false);
  const [chime, setChime] = useState(true);
  const [audioMessage, setAudioMessage] = useState('');
  const [saveLabel, setSaveLabel] = useState(false);
  const [infusion, setInfusion] = useState(1);
  const [timer, setTimer] = useState(createTimerState);
  const timerRef = useRef(timer);

  const parsedVolume = parseNumberInput(volumeInput, 50, 1000, true);
  const parsedTemperature = parseNumberInput(temperatureInput, 40, 100, true);
  const parsedSeconds = secondsInput.map(value => parseNumberInput(value, 1, 1800, true));
  const valid = parsedVolume !== null && parsedTemperature !== null && parsedSeconds.every(value => value !== null);
  const config = useMemo<BrewConfig>(() => ({
    recipeId: recipe.id,
    volume: parseNumberInput(volumeInput, 50, 1000, true) ?? initial.volume,
    temperature: parseNumberInput(temperatureInput, 40, 100, true) ?? initial.temperature,
    strength,
    stepSeconds: secondsInput.map((value, index) => parseNumberInput(value, 1, 1800, true) ?? initial.stepSeconds[index]),
  }), [recipe.id, volumeInput, temperatureInput, strength, secondsInput, initial]);
  const stages = useMemo(() => buildTimeline(recipe, config), [recipe, config]);
  const snapshot = timelineSnapshot(stages, timer.elapsedMs);
  const stage = stages[timer.stageIndex];
  const remainingMs = timer.status === 'complete' ? 0 : Math.max(0, stage.endMs - timer.elapsedMs);
  const frozen = timer.status === 'running' || timer.status === 'paused' || timer.status === 'waiting';
  const totalSeconds = snapshot.totalMs / 1000;
  const weight = config.volume / recipe.ratio * config.strength;
  const isGongfu = recipe.method.startsWith('Гунфу');

  function commit(next: BrewTimerState, signal = false) {
    const previous = timerRef.current;
    timerRef.current = next;
    setTimer(next);
    const changedStage = next.stageIndex !== previous.stageIndex;
    const reachedBoundary = (next.status === 'complete' || next.status === 'waiting') && previous.status !== next.status;
    if (signal && chime && (changedStage || reachedBoundary) && !bowl()) setAudioMessage('Звук чаши недоступен. Таймер и визуальные подсказки продолжают работать.');
  }

  useEffect(() => {
    if (timer.status !== 'running') return;
    const tick = () => commit(tickTimer(timerRef.current, stages, now(), manual), true);
    const interval = window.setInterval(tick, 100);
    const visible = () => { if (!document.hidden) tick(); };
    document.addEventListener('visibilitychange', visible);
    return () => { window.clearInterval(interval); document.removeEventListener('visibilitychange', visible); };
  }, [timer.status, stages, manual, chime]);

  function reset() { commit(createTimerState()); }
  function changed() { reset(); setSaveLabel(false); }
  async function prepareSound(test = false) {
    try {
      await unlockAudio();
      if (test && !bowl()) throw new Error('Audio is not playing.');
      setAudioMessage(test ? 'Звучит поющая чаша. Сигнал повторится на границе этапа.' : '');
    } catch {
      setAudioMessage('Браузер не разрешил звук. Нажмите «Проверить звук» или продолжайте с визуальным таймером.');
    }
  }
  function start() {
    if (!valid) return;
    if (timerRef.current.status === 'running') {
      commit(pauseTimer(timerRef.current, stages, now(), manual), true);
      return;
    }
    if (chime) void prepareSound();
    commit(runTimer(timerRef.current, stages, now()));
  }
  function skip() {
    const time = now();
    const current = tickTimer(timerRef.current, stages, time, manual);
    commit(skipTimer(current, stages, time), true);
  }
  function restoreDefaults() {
    const defaults = defaultBrewConfig(recipe);
    setVolumeInput(String(defaults.volume)); setTemperatureInput(String(defaults.temperature));
    setStrength(1); setSecondsInput(defaults.stepSeconds.map(String)); setInfusion(1); changed();
  }
  function chooseCategory(kind: BrewRecipe['kind']) {
    if (kind === recipe.kind) return;
    const next = recipes.find(item => item.kind === kind);
    if (next) onRecipe(next);
  }
  function saveRecipe() {
    if (!valid) return;
    const details = `${recipe.method}${isGongfu ? ` · пролив ${infusion}` : ''} · ${number(weight)} г / ${config.volume} мл · ${config.temperature} °C · ${formatDuration(totalSeconds)}\nКрепость: ${Math.round(strength * 100)}% от базового рецепта.\n${stages.map(item => `${item.title}: ${item.seconds} сек, добавить ${item.waterMl} мл — ${item.description.replace(/\d+\s*°C/g, `${config.temperature} °C`)}`).join('\n')}`;
    onSave({ id: uid(), type: 'brew', name: recipe.name, date: new Date().toISOString(), details, brew: { ...config, stepSeconds: [...config.stepSeconds] } });
    setSaveLabel(true);
  }
  function nextInfusion() {
    setSecondsInput(values => values.map((value, index) => index === 1 ? String(Math.min(1800, Number(value) + 5)) : value));
    setInfusion(value => value + 1); changed();
  }

  return <div className="brew-layout">
    <div className="brew-settings">
      <div className="panel-heading"><div><span className="eyebrow">ВАШ ЕЖЕДНЕВНЫЙ РИТУАЛ</span><h3>Искусство заваривания</h3></div><Icon name="sprig" /></div>
      <div className="segmented" role="group" aria-label="Категория напитка">{([{ id: 'tea', label: 'Чай' }, { id: 'coffee', label: 'Кофе' }, { id: 'herbal', label: 'Травы' }] as const).map(category => <button type="button" key={category.id} className={recipe.kind === category.id ? 'active' : ''} aria-pressed={recipe.kind === category.id} onClick={() => chooseCategory(category.id)}>{category.label}</button>)}</div>
      <div className="brew-fields"><label className="field">Сорт и способ заваривания<select value={recipe.id} onChange={event => { const selected = recipes.find(item => item.id === event.target.value); if (selected && selected.id !== recipe.id) onRecipe(selected); }}>{catalogFamilies(recipe.kind).map(family=><optgroup label={family} key={family}>{recipes.filter(item => item.kind === recipe.kind && drinkDetails[item.id].family === family).map(item => <option value={item.id} key={item.id}>{item.name} · {item.method}</option>)}</optgroup>)}</select></label><label className="field volume-field">Объём воды<div className="unit-input"><input type="number" aria-label="Объём воды в миллилитрах" aria-invalid={parsedVolume === null} aria-describedby={parsedVolume === null ? 'brew-volume-error' : undefined} min="50" max="1000" step="1" value={volumeInput} disabled={frozen} onChange={event => { setVolumeInput(event.target.value); changed(); }} /><span>мл</span></div></label></div>
      {parsedVolume === null && <p className="brew-validation" id="brew-volume-error" role="alert">Введите целый объём от 50 до 1000 мл. Пустое поле и ноль не запускают расчёт.</p>}
      <div className="brew-presets" aria-label="Быстрый выбор объёма"><span>Объём:</span>{[250, 500].map(value => <button type="button" key={value} disabled={frozen} aria-pressed={parsedVolume === value} onClick={() => { setVolumeInput(String(value)); changed(); }}>{value} мл</button>)}<button type="button" disabled={frozen} aria-pressed={parsedVolume === recipe.defaultVolume} onClick={() => { setVolumeInput(String(recipe.defaultVolume)); changed(); }}>По рецепту · {recipe.defaultVolume} мл</button></div>
      <div className="brew-metrics"><div><span className="metric-value">{parsedVolume === null ? '—' : number(weight)}<small> г</small></span><span>{infusion > 1 ? 'Тот же лист · без новой дозы' : recipe.kind === 'coffee' ? 'Молотый кофе' : recipe.id === 'matcha' ? 'Порошок матча' : 'Сухой лист / сбор'}</span></div><div><span className="metric-value">{parsedTemperature === null ? '—' : config.temperature}<small> °C</small></span><span>Температура воды</span></div><div><span className="metric-value">{parsedSeconds.some(value => value === null) ? '—' : formatDuration(totalSeconds)}</span><span>Время ритуала</span></div></div>

      <details className="brew-advanced"><summary>Настроить температуру, крепость и этапы <span>Под ваш вкус</span></summary><fieldset disabled={frozen}><legend className="brew-sr-only">Дополнительные параметры заваривания</legend><div className="brew-custom-grid"><label className="field">Температура, °C<input type="number" min="40" max="100" step="1" value={temperatureInput} aria-invalid={parsedTemperature === null} onChange={event => { setTemperatureInput(event.target.value); changed(); }} /></label><label className="field brew-strength">Крепость · {Math.round(strength * 100)}%<input type="range" min="0.7" max="1.3" step="0.05" value={strength} aria-label="Крепость относительно базового рецепта" aria-valuetext={`${Math.round(strength * 100)} процентов`} onChange={event => { setStrength(Number(event.target.value)); changed(); }} /><span>Деликатнее <span>Насыщеннее</span></span></label></div>{parsedTemperature === null && <p className="brew-validation" role="alert">Температура должна быть целым числом от 40 до 100 °C.</p>}<div className="brew-duration-fields">{stages.map((item, index) => <label className="field" key={index}><span>{index + 1}. {item.title}</span><div className="unit-input"><input type="number" min="1" max="1800" step="1" aria-label={`${item.title}, секунд`} aria-invalid={parsedSeconds[index] === null} value={secondsInput[index]} onChange={event => { setSecondsInput(values => values.map((value, i) => index === i ? event.target.value : value)); changed(); }} /><span>сек</span></div></label>)}</div>{parsedSeconds.some(value => value === null) && <p className="brew-validation" role="alert">Каждый этап должен длиться от 1 до 1800 целых секунд.</p>}<button type="button" className="text-button" onClick={restoreDefaults}>Вернуть базовый рецепт</button></fieldset>{frozen && <p className="brew-settings-note">Сбросьте таймер, чтобы изменить параметры текущего рецепта.</p>}</details>

      <div className="step-heading"><span className="eyebrow">ПУТЬ ОТ ЛИСТА К ЧАШКЕ</span><span>{isGongfu ? `Пролив ${infusion}` : `${stages.length} этапа`}</span></div>
      <ol className="brew-steps">{stages.map(item => <li key={item.index} className={`${timer.stageIndex === item.index && timer.status !== 'complete' ? 'current' : ''} ${timer.elapsedMs >= item.endMs ? 'done' : ''}`}><span className="step-dot">{timer.elapsedMs >= item.endMs ? <Icon name="check" /> : item.index + 1}</span><div><div className="step-title"><strong>{item.title}</strong><span>{parsedSeconds[item.index] === null ? '—' : formatDuration(item.seconds)}</span></div><p>{item.description.replace(/\d+\s*°C/g, `${config.temperature} °C`)}</p>{item.waterFraction > 0 && <span className="step-water">Добавить {parsedVolume === null ? '—' : item.waterMl} мл воды</span>}</div></li>)}</ol>
      <div className="brew-footnote"><Icon name="leaf" /><span>{recipe.description}</span></div><p className="brew-caffeine-note">{recipe.caffeine}</p>
    </div>

    <div className="ritual-panel">
      <div className="ritual-top"><span className="eyebrow">ПРОСТРАНСТВО ТИШИНЫ</span><span className="ritual-status">{timer.status === 'idle' ? 'Всё готово' : timer.status === 'running' ? 'Завариваем' : timer.status === 'paused' ? 'На паузе' : timer.status === 'waiting' ? 'Ждём вас' : 'Ритуал завершён'}</span></div>
      <div className="vessel-wrap"><Vessel progress={snapshot.fill} running={timer.status === 'running'} kind={recipe.kind} /><span className="vessel-orbit" /></div>
      <div className="timer-display" role="timer" aria-label={`Осталось на этапе ${formatDuration(remainingMs / 1000)}`}>{formatDuration(remainingMs / 1000)}</div>
      <p className="timer-caption" aria-live="polite">{timer.status === 'complete' ? 'Ваш напиток готов. Почувствуйте первый аромат.' : timer.status === 'waiting' ? `${stage.title} завершён. Подтвердите следующий этап.` : timer.status === 'idle' ? 'Нагрейте воду. Сделайте глубокий вдох.' : `${stage.title}${timer.status === 'paused' ? ' · пауза' : ''}`}</p>
      <div className="timer-progress" role="progressbar" aria-label="Прогресс заваривания" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(snapshot.progress * 100)}><span style={{ width: `${snapshot.progress * 100}%` }} /></div>
      <div className="brew-total-progress"><span>Этап {timer.stageIndex + 1} из {stages.length}</span><span>{formatDuration(timer.elapsedMs / 1000)} / {formatDuration(totalSeconds)}</span></div>
      <div className="timer-actions"><button type="button" className="button primary" onClick={start} disabled={!valid}><Icon name={timer.status === 'running' ? 'pause' : 'play'} />{timer.status === 'running' ? 'Пауза' : timer.status === 'paused' ? 'Продолжить' : timer.status === 'waiting' ? 'Начать следующий этап' : timer.status === 'complete' ? 'Ещё одна чашка' : 'Начать заваривание'}</button><button type="button" className="icon-button" aria-label="Сбросить таймер" title="Сбросить таймер" onClick={reset}><Icon name="reset" /></button></div>
      {(timer.status === 'running' || timer.status === 'paused') && <button type="button" className="text-button next-step" onClick={skip}>{timer.stageIndex === stages.length - 1 ? 'Завершить ритуал' : 'Перейти к следующему этапу'}</button>}
      {timer.status === 'complete' && isGongfu && <button type="button" className="text-button next-step" onClick={nextInfusion}>Следующий пролив · тот же лист, +5 сек</button>}
      {!valid && <p className="brew-validation" role="status">Исправьте параметры слева, чтобы запустить или сохранить рецепт.</p>}
      <div className="brew-timer-options"><label><input type="checkbox" checked={manual} disabled={frozen} onChange={event => setManual(event.target.checked)} /><span>Ждать подтверждения каждого этапа</span></label><label><input type="checkbox" checked={chime} onChange={event => { setChime(event.target.checked); if (event.target.checked) void prepareSound(); }} /><span>Звук чаши при смене этапа</span></label><button type="button" className="text-button" onClick={() => void prepareSound(true)}>Проверить звук</button>{audioMessage && <p className="brew-audio-message" role="status">{audioMessage}</p>}</div>
      <button type="button" className="save-brew" onClick={saveRecipe} disabled={saveLabel || !valid}><Icon name={saveLabel ? 'check' : 'save'} />{saveLabel ? 'Рецепт на вашей полке' : 'Сохранить рецепт на полку'}</button>
      <div className="ritual-footer"><span>ЛИСТ</span><span className="tiny-flower">✳</span><span>ВОДА</span><span className="tiny-flower">✳</span><span>ВРЕМЯ</span></div>
    </div>
  </div>;
}
