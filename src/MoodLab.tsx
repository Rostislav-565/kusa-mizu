import { useState } from 'react';
import { getMoodRecommendations } from './moodModel';
import type { CaffeinePreference, MoodGoal, MoodTime } from './moodModel';
import './mood.css';

const goals: { id: MoodGoal; label: string; icon: string; detail: string }[] = [
  { id: 'focus', label: 'Фокус без перегрузки', icon: '◉', detail: 'Пространство для ясной мысли' },
  { id: 'warm', label: 'Согреться после дождя', icon: '☂', detail: 'Тёплая чашка и глубокий аромат' },
  { id: 'wake', label: 'Мягко проснуться', icon: '☼', detail: 'Спокойное начало нового дня' },
  { id: 'rest', label: 'Замедлиться перед сном', icon: '☾', detail: 'Меньше стимулов, больше тишины' },
];
const times: { id: MoodTime; name: string; span: string }[] = [{ id: 'morning', name: 'Утро', span: '06—12' }, { id: 'day', name: 'День', span: '12—17' }, { id: 'evening', name: 'Вечер', span: '17—22' }, { id: 'night', name: 'Ночь', span: '22—06' }];

const goalNotes: Record<string, { caffeineFree: string; withCaffeine: string }> = {
  focus: { caffeineFree: 'Для спокойного фокуса выбираем сенсорный ритуал без кофеина: сначала ореховую собу, затем мягкий ройбуш. Напитки не обещают повышения концентрации.', withCaffeine: 'Сенча даёт чайный профиль с кофеином и L-теанином, а второй напиток — альтернативу без кофеина. Отсутствие тревожности не гарантировано.' },
  warm: { caffeineFree: 'Для согрева на первом месте древесный ройбуш, затем жареная гречиха. Оба напитка без кофеина; уют создают тепло и аромат.', withCaffeine: 'Выбираем обжаренный улун с древесными нотами и ройбуш с мягким пряным профилем. У улунов остаётся кофеин.' },
  wake: { caffeineFree: 'Для мягкого начала дня предлагаем зерновой аромат собы и медовую древесность ройбуша. Это пробуждающий ритуал, а не действие стимулятора.', withCaffeine: 'Сенча и цветочный фильтр-кофе предлагают два разных вкуса для начала дня. Мягкость вкуса не означает низкое содержание кофеина.' },
  rest: { caffeineFree: 'Для отдыха перед сном ставим на первое место ройбуш, затем собу: оба варианта естественно не содержат кофеина. Снотворный эффект не обещается.', withCaffeine: 'Хотя вы допускаете кофеин, для цели «перед сном» рекомендуем два напитка без него. Можно выбрать другую цель, чтобы увидеть варианты с чаем или кофе.' },
};

function currentTimePeriod(): MoodTime {
  const hour = new Date().getHours();
  return hour < 6 || hour >= 22 ? 'night' : hour < 12 ? 'morning' : hour < 17 ? 'day' : 'evening';
}

const reasons: Record<string, string> = {
  sencha: 'В чайном листе есть кофеин и L-теанин. В исследованиях их сочетание улучшало отдельные показатели внимания, но эффект конкретной чашки и отсутствие тревожности не гарантированы.',
  buckwheat: 'Жареная гречиха не содержит кофеина. Её ореховый запах связан с ароматическими соединениями, возникающими при обжарке; это спокойный сенсорный ритуал без стимулятора.',
  rooibos: 'В чистом ройбуше нет кофеина. Тёплый настой с мягким древесным ароматом подходит для паузы вечером; это выбор по составу и вкусу, а не обещание снотворного эффекта.',
  oolong: 'Обжарка создаёт тёплый древесный и пряный профиль. Аромат летучих соединений и температура напитка делают ритуал уютным; кофеин в улуне сохраняется.',
  gaba: 'Обработка меняет состав и аромат листа, давая фруктовую мягкость. Кофеин остаётся: одно название GABA не доказывает успокаивающий эффект готового напитка.',
  v60: 'Кофеин может повысить бодрость. Лёгкая фильтрованная текстура и цветочный профиль делают вкус деликатным, но не уменьшают автоматически дозу кофеина.',
};

export function MoodLab({ onBrew, onCatalog }: { onBrew: (recipeId: string) => void; onCatalog: () => void }) {
  const [time, setTime] = useState(currentTimePeriod);
  const [goal, setGoal] = useState<MoodGoal>('focus');
  const [caffeine, setCaffeine] = useState<CaffeinePreference>('none');
  const late = time === 'evening' || time === 'night';
  const selected = getMoodRecommendations({ time, goal, caffeine });
  const currentGoal = goals.find(item => item.id === goal)!;
  const currentTime = times.find(item => item.id === time)!;
  const selectionNote = goalNotes[goal][caffeine === 'none' ? 'caffeineFree' : 'withCaffeine'];
  const reset = () => { setTime(currentTimePeriod()); setGoal('focus'); setCaffeine('none'); };
  return <section className="mood-lab" aria-labelledby="mood-title">
    <div className="mood-intro"><span className="eyebrow">THE ART OF LISTENING</span><h2 id="mood-title" className="section-title">Прислушайтесь к себе.</h2><p>Не каждый день просит кофе. Найдём чашку, которая подходит именно этому моменту.</p></div>
    <div className="mood-layout">
      <div className="mood-questions">
        <fieldset><legend>Какое сейчас время?</legend><div className="mood-times">{times.map(item => <button type="button" key={item.id} className={time === item.id ? 'active' : ''} onClick={() => setTime(item.id)} aria-pressed={time === item.id}><span>{item.name}</span><small>{item.span}</small></button>)}</div></fieldset>
        <fieldset><legend>Чего вам хочется?</legend><div className="mood-goals">{goals.map(item => <button type="button" key={item.id} onClick={() => setGoal(item.id)} className={goal === item.id ? 'active' : ''} aria-pressed={goal === item.id}><span className="mood-goal-icon" aria-hidden="true">{item.icon}</span><span><strong>{item.label}</strong><small>{item.detail}</small></span><span className="mood-radio" aria-hidden="true" /></button>)}</div></fieldset>
        <fieldset className="mood-caffeine-field"><legend>Как вы относитесь к кофеину?</legend><div className="mood-caffeine">{[{ id: 'none' as const, label: 'Без кофеина', detail: 'Только растительные настои' }, { id: 'allow' as const, label: 'Допускаю кофеин', detail: 'Чай, кофе и настои' }].map(option => <button key={option.id} type="button" aria-pressed={caffeine === option.id} className={caffeine === option.id ? 'active' : ''} onClick={() => setCaffeine(option.id)}><strong>{option.label}</strong><small>{option.detail}</small></button>)}</div></fieldset>
        <p className="mood-small-note">{late ? caffeine === 'allow' && goal !== 'rest' ? 'Поздний час учтён, но ваш выбор кофеина сохранён. Если скоро спать, переключитесь на «Без кофеина»: кофеин может мешать сну.' : 'Вечером и ночью напитки без кофеина помогают не добавлять стимулятор в ритуал. Температура и аромат остаются делом вкуса.' : 'Время суток добавляет контекст. Ваш выбор кофеина всегда виден и меняется отдельно от цели.'}</p>
        <button type="button" className="mood-reset" onClick={reset}>Начать подбор заново</button>
      </div>
      <div className="mood-results" aria-live="polite" aria-atomic="false"><div className="mood-result-heading"><span className="eyebrow">ВАШИ ДВЕ ЧАШКИ</span><span>{currentTime.name} · {caffeine === 'none' ? 'без кофеина' : 'кофеин допускается'}</span></div><div className="mood-selection-summary"><h3>{currentGoal.label}</h3><p>{selectionNote}</p>{caffeine === 'none' && <small>Здесь — два мягких стартовых варианта. В каталоге есть ещё травяные, цветочные и зерновые напитки без кофеина.</small>}</div>{selected.map((recipe, index) => <article className="mood-result" key={recipe.id}><div className="mood-cup-art" aria-hidden="true"><svg viewBox="0 0 140 100"><ellipse cx="65" cy="82" rx="47" ry="6" fill="none" stroke="currentColor" opacity=".2"/><path d="M26 35 Q29 77 63 78 Q97 77 100 35 Z" fill={index === 0 ? 'var(--mood-cup-sage)' : 'var(--mood-cup-clay)'} stroke="currentColor" strokeWidth="1.4"/><ellipse cx="63" cy="35" rx="37" ry="9" fill={index === 0 ? 'var(--accent-matcha)' : 'var(--accent-terracotta)'} fillOpacity=".72" stroke="currentColor" strokeWidth="1.2"/><path d="M99 42 Q124 36 116 57 Q110 68 94 64 M53 23 C44 14 62 10 53 1 M71 22 C63 12 80 8 71 0" fill="none" stroke="currentColor" strokeWidth="1.2"/><path d="M35 46 Q40 66 49 69 M39 46 Q44 66 53 69" fill="none" stroke="currentColor" opacity=".3"/></svg></div><div className="mood-result-copy"><span className="eyebrow">{recipe.kind === 'herbal' ? 'БЕЗ КОФЕИНА' : recipe.kind === 'coffee' ? 'КОФЕЙНЫЙ РИТУАЛ · КОФЕИН ЕСТЬ' : 'ЧАЙНЫЙ РИТУАЛ · КОФЕИН ЕСТЬ'}</span><h3>{recipe.name}</h3><p>{reasons[recipe.id]}</p><div className="mood-facts"><span>{recipe.temp} °C</span><span>{recipe.defaultVolume} мл</span><span>{(recipe.defaultVolume / recipe.ratio).toFixed(1).replace('.', ',')} г</span></div><button type="button" className="button primary" onClick={() => onBrew(recipe.id)} aria-label={`Заварить ${recipe.name}`}>Заварить сейчас</button></div></article>)}
        <button type="button" className="text-button" onClick={onCatalog}>Больше вкусов — открыть весь каталог →</button><details className="mood-science"><summary>На чём основан подбор</summary><p>Подбор учитывает наличие кофеина, время суток и вкусовой профиль. <a href="https://pubmed.ncbi.nlm.nih.gov/20079786/" target="_blank" rel="noreferrer">В небольшом контролируемом исследовании</a> использовали 97 мг L-теанина и 40 мг кофеина; состав обычного настоя отличается. Ароматические вещества создают запах, но сами по себе не доказывают лечебный эффект. <a href="https://www.fda.gov/consumers/consumer-updates/spilling-beans-how-much-caffeine-too-much" target="_blank" rel="noreferrer">Содержание кофеина и чувствительность к нему различаются.</a></p></details>
      </div>
    </div>
  </section>;
}
