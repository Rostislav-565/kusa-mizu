import {teaAdditions} from './catalogTeas.ts';
import {coffeeAdditions} from './catalogCoffees.ts';

export type BrewRecipe = {
  id: string; name: string; latin: string; origin: string; kind: 'tea' | 'coffee' | 'herbal';
  method: string; description: string; notes: string[]; ratio: number; temp: number;
  defaultVolume: number; steps: { title: string; description: string; seconds: number; waterFraction: number }[];
  caffeine: string;
};

const baseRecipes: BrewRecipe[] = [
  {
    id: 'v60', name: 'Эфиопия · Утренний сад', latin: 'Coffea arabica · washed heirloom',
    origin: 'Эфиопия · профиль мытой арабики', kind: 'coffee', method: 'V60',
    description: 'Бергамот, белые цветы и прозрачная сладость. Средне-мелкий помол; промойте бумажный фильтр. Для 500 мл возьмите V60 02 и немного укрупните помол.',
    notes: ['floral', 'citrus'], ratio: 250 / 15, temp: 94, defaultVolume: 250,
    steps: [
      { title: 'Блуминг', description: 'Равномерно смочите весь кофе. Легко покачайте воронку и дайте газам выйти.', seconds: 45, waterFraction: 0.2 },
      { title: 'Первый пролив', description: 'Лейте тонкой спиралью от центра, не задевая стенки фильтра.', seconds: 45, waterFraction: 0.4 },
      { title: 'Второй пролив', description: 'Добавьте оставшуюся воду и мягко покачайте воронку.', seconds: 40, waterFraction: 0.4 },
      { title: 'Дайте воде стечь', description: 'Дождитесь стекания. Если оно заметно дольше 3–4 минут, в следующий раз укрупните помол.', seconds: 50, waterFraction: 0 },
    ], caffeine: 'Кофеин есть; количество зависит от зерна и экстракции.',
  },
  {
    id: 'chemex', name: 'Кения · Красная смородина', latin: 'Coffea arabica · SL28 / SL34',
    origin: 'Кения · профиль мытой арабики', kind: 'coffee', method: 'Кемекс',
    description: 'Ягодная кислотность, красный апельсин и чистое послевкусие. Помол средне-крупный. Промойте плотный фильтр; тройной слой бумаги направьте к носику.',
    notes: ['berry', 'citrus'], ratio: 16, temp: 94, defaultVolume: 500,
    steps: [
      { title: 'Блуминг', description: 'Смочите кофе, избегая сухих участков. Дайте ему раскрыться.', seconds: 45, waterFraction: 0.15 },
      { title: 'Медленный круг', description: 'Ровно вливайте воду по спирали, оставляя запас до края фильтра.', seconds: 75, waterFraction: 0.45 },
      { title: 'Завершающий пролив', description: 'Долейте воду; поддерживайте спокойную тонкую струю.', seconds: 60, waterFraction: 0.4 },
      { title: 'Чистая чашка', description: 'Дайте воде стечь, уберите фильтр и перемешайте готовый напиток.', seconds: 60, waterFraction: 0 },
    ], caffeine: 'Кофеин есть; общий объём порции имеет значение.',
  },
  {
    id: 'aeropress', name: 'Колумбия · Медовая тропа', latin: 'Coffea arabica · Caturra',
    origin: 'Колумбия · профиль средней обжарки', kind: 'coffee', method: 'Аэропресс',
    description: 'Карамель, фундук и мягкая цитрусовая свежесть. Обычный, неперевёрнутый способ. Помол средне-мелкий. Объём больше 250 мл разделите на несколько завариваний.',
    notes: ['nutty', 'citrus'], ratio: 200 / 15, temp: 90, defaultVolume: 200,
    steps: [
      { title: 'Залейте и размешайте', description: 'Установите аэропресс на устойчивую чашку. Добавьте воду и осторожно перемешайте.', seconds: 20, waterFraction: 1 },
      { title: 'Настаивание', description: 'Вставьте поршень немного внутрь, чтобы ограничить капание. Дайте кофе настояться.', seconds: 100, waterFraction: 0 },
      { title: 'Мягкое давление', description: 'Плавно нажимайте на поршень без усилия. Остановитесь при появлении шипения.', seconds: 30, waterFraction: 0 },
    ], caffeine: 'Кофеин есть; способ не делает кофе бескофеиновым.',
  },
  {
    id: 'french-press', name: 'Бразилия · Тёплый орех', latin: 'Coffea arabica · Yellow Bourbon',
    origin: 'Бразилия · профиль натуральной арабики', kind: 'coffee', method: 'Френч-пресс',
    description: 'Шоколад, пекан и плотное округлое тело. Помол крупный и однородный. Сразу после приготовления перелейте весь кофе, чтобы прекратить экстракцию.',
    notes: ['nutty', 'spice'], ratio: 16, temp: 94, defaultVolume: 350,
    steps: [
      { title: 'Встреча кофе и воды', description: 'Залейте кофе и аккуратно размешайте деревянной ложкой.', seconds: 15, waterFraction: 1 },
      { title: 'Настаивание', description: 'Накройте крышкой, не опуская поршень. Общее время контакта до нажатия — 4 минуты.', seconds: 225, waterFraction: 0 },
      { title: 'Опустите поршень', description: 'Нажимайте медленно и сразу перелейте напиток в чашки.', seconds: 20, waterFraction: 0 },
    ], caffeine: 'Кофеин есть; насыщенность вкуса не измеряет его содержание.',
  },
  {
    id: 'gaba', name: 'Габа · Янтарный склон', latin: 'Camellia sinensis · GABA oolong',
    origin: 'Тайвань · улун анаэробной обработки', kind: 'tea', method: 'Гунфу · Габа',
    description: 'Печёная груша, сухофрукты и хлебная корочка. Рецепт одного пролива: 5 г на 100 мл. Следующие проливы можно продлевать на 5–10 секунд; слейте настой полностью.',
    notes: ['berry', 'nutty'], ratio: 20, temp: 90, defaultVolume: 100,
    steps: [
      { title: 'Мягкий пролив', description: 'Прогрейте гайвань заранее. Залейте листья подготовленной водой.', seconds: 5, waterFraction: 1 },
      { title: 'Раскрытие листа', description: 'Дайте скрученному листу раскрыться под крышкой.', seconds: 35, waterFraction: 0 },
      { title: 'Полный слив', description: 'Слейте весь настой в чахай. Не оставляйте лист в воде.', seconds: 10, waterFraction: 0 },
    ], caffeine: 'Содержит кофеин. Название GABA не гарантирует расслабление.',
  },
  {
    id: 'puer', name: 'Шэн пуэр · Лес после дождя', latin: 'Camellia sinensis var. assamica',
    origin: 'Юньнань, Китай · молодой шэн', kind: 'tea', method: 'Гунфу · Пуэр',
    description: 'Дикие травы, древесная глубина и долгое сладкое послевкусие. Один пролив: 5 г на 100 мл. Разберите комочек, не кроша лист. Последующие проливы корректируйте по вкусу.',
    notes: ['woody', 'floral'], ratio: 20, temp: 95, defaultVolume: 100,
    steps: [
      { title: 'Заливка', description: 'В прогретой гайвани залейте разобранный лист горячей водой.', seconds: 5, waterFraction: 1 },
      { title: 'Короткий настой', description: 'У молодого шэна яркая терпкость: держите первый пролив коротким.', seconds: 20, waterFraction: 0 },
      { title: 'Слейте до капли', description: 'Полностью перелейте настой через сито в чахай.', seconds: 10, waterFraction: 0 },
    ], caffeine: 'Содержит кофеин; пуэр не является напитком для сна.',
  },
  {
    id: 'matcha', name: 'Матча · Зелёный бархат', latin: 'Camellia sinensis · powdered tencha',
    origin: 'Япония · профиль усутя', kind: 'tea', method: 'Матча · Венчик',
    description: 'Умами, молодая зелень и сливочная текстура. Это взвесь порошка, а не настой: лист выпивается целиком. Базовая чаша — 2 г на 70 мл; большие объёмы лучше взбивать порциями.',
    notes: ['nutty', 'floral'], ratio: 35, temp: 80, defaultVolume: 70,
    steps: [
      { title: 'Просейте порошок', description: 'Просейте матча в тёплую сухую чашу. Размочите венчик в отдельной воде.', seconds: 15, waterFraction: 0 },
      { title: 'Гладкая паста', description: 'Влейте небольшую часть воды и разотрите комочки.', seconds: 10, waterFraction: 0.2 },
      { title: 'Взбейте пену', description: 'Добавьте остальную воду. Взбивайте венчиком движением W до мелкой пены.', seconds: 30, waterFraction: 0.8 },
    ], caffeine: 'Содержит кофеин; весь порошок остаётся в напитке.',
  },
  {
    id: 'oolong', name: 'Да Хун Пао · Тихая скала', latin: 'Camellia sinensis · Wuyi yancha',
    origin: 'Уишань, Китай · скальный улун', kind: 'tea', method: 'Гунфу · Улун',
    description: 'Прогретое дерево, какао и печёный фрукт. Стартовый рецепт одного пролива: 5 г на 100 мл. С последующими проливами аромат меняется; добавляйте время постепенно.',
    notes: ['woody', 'spice', 'nutty'], ratio: 20, temp: 98, defaultVolume: 100,
    steps: [
      { title: 'Пролив по стенке', description: 'Налейте воду в прогретую гайвань, полностью покрыв лист.', seconds: 5, waterFraction: 1 },
      { title: 'Раскрытие аромата', description: 'Накройте гайвань. Обжаренный лист отдаёт аромат быстро.', seconds: 25, waterFraction: 0 },
      { title: 'Перелейте настой', description: 'Слейте весь чай в чахай, затем разлейте по маленьким пиалам.', seconds: 10, waterFraction: 0 },
    ], caffeine: 'Содержит кофеин; обжарка не удаляет его полностью.',
  },
  {
    id: 'sencha', name: 'Сенча · Утренняя роса', latin: 'Camellia sinensis · Yabukita',
    origin: 'Япония · пропаренный зелёный чай', kind: 'tea', method: 'Кюсу · Сенча',
    description: 'Свежая трава, морской бриз и мягкий умами. Более лёгкая домашняя пропорция: 5 г на 200 мл. Не используйте кипяток; полностью слейте первый настой.',
    notes: ['floral', 'citrus'], ratio: 40, temp: 75, defaultVolume: 200,
    steps: [
      { title: 'Подготовленная вода', description: 'Влейте воду 75 °C к листу в кюсу. Не перемешивайте.', seconds: 10, waterFraction: 1 },
      { title: 'Зелёная тишина', description: 'Дайте чаю настояться. Для мелкого фукамуси время стоит уменьшить.', seconds: 50, waterFraction: 0 },
      { title: 'Последняя капля', description: 'Слейте чай полностью, чередуя чашки для одинаковой крепости.', seconds: 15, waterFraction: 0 },
    ], caffeine: 'Содержит кофеин и L-теанин; их количество в чашке меняется.',
  },
  {
    id: 'gyokuro', name: 'Гёкуро · Нефритовая тень', latin: 'Camellia sinensis · shaded tea',
    origin: 'Япония · затенённый зелёный чай', kind: 'tea', method: 'Сиборидаси · Гёкуро',
    description: 'Глубокий умами, сладкий горошек и шелковистое тело. Концентрированная дегустационная порция: 6 г на 90 мл. Низкая температура подчёркивает сладость, но не убирает кофеин.',
    notes: ['floral', 'nutty'], ratio: 15, temp: 60, defaultVolume: 90,
    steps: [
      { title: 'Тёплая вода', description: 'Остудите воду до 60 °C. Осторожно влейте её в маленький чайник.', seconds: 10, waterFraction: 1 },
      { title: 'Медленное раскрытие', description: 'Подождите, пока листья расправятся. Не тревожьте настой.', seconds: 110, waterFraction: 0 },
      { title: 'Маленькие глотки', description: 'Слейте до последней капли; пейте медленно из небольшой пиалы.', seconds: 15, waterFraction: 0 },
    ], caffeine: 'Содержит кофеин; затенённый чай не стоит считать низкокофеиновым.',
  },
  {
    id: 'rooibos', name: 'Ройбуш · Медный закат', latin: 'Aspalathus linearis',
    origin: 'Южная Африка · красный ройбуш', kind: 'herbal', method: 'Чайник · Ройбуш',
    description: 'Медовая древесность, ванильная мягкость и тёплый красный настой. Чистый ройбуш естественно не содержит кофеина; хороший выбор для вечернего ритуала.',
    notes: ['woody', 'spice'], ratio: 250 / 3, temp: 98, defaultVolume: 250,
    steps: [
      { title: 'Горячая вода', description: 'Поместите ройбуш в мелкое сито и залейте горячей водой.', seconds: 10, waterFraction: 1 },
      { title: 'Медный настой', description: 'Накройте чашку или чайник; дайте аромату раскрыться.', seconds: 290, waterFraction: 0 },
      { title: 'Уберите сито', description: 'Удалите листья. Перед первым глотком дайте напитку комфортно остыть.', seconds: 10, waterFraction: 0 },
    ], caffeine: '0 мг кофеина в чистом ройбуше без добавок чая.',
  },
  {
    id: 'buckwheat', name: 'Соба · Золотое зерно', latin: 'Fagopyrum tataricum · roasted seed',
    origin: 'Восточная Азия · жареная гречиха', kind: 'herbal', method: 'Чайник · Гречиха',
    description: 'Поджаренный орех, печенье и сладкий зерновой аромат. Используйте гречиху, предназначенную для напитков. Не подходит при аллергии на гречиху.',
    notes: ['nutty', 'spice'], ratio: 50, temp: 95, defaultVolume: 250,
    steps: [
      { title: 'Золотое зерно', description: 'Залейте обжаренную гречиху горячей водой в чайнике с ситом.', seconds: 10, waterFraction: 1 },
      { title: 'Пауза для аромата', description: 'Накройте чайник и дождитесь мягкого золотистого цвета.', seconds: 230, waterFraction: 0 },
      { title: 'Перелейте в чашку', description: 'Процедите настой. При желании зерно можно заварить повторно.', seconds: 10, waterFraction: 0 },
    ], caffeine: '0 мг кофеина в чистом гречишном напитке.',
  },
];

export const recipes: BrewRecipe[] = [...baseRecipes, ...teaAdditions, ...coffeeAdditions];

export const sources = [
  { title: 'Hario · базовая техника V60', url: 'https://www.hario.co.uk/pages/brew-guides-v60-expert' },
  { title: 'Ippodo · способы приготовления японского чая', url: 'https://ippodotea.com/pages/tea-guide' },
  { title: 'FDA · вариабельность содержания кофеина', url: 'https://www.fda.gov/consumers/consumer-updates/spilling-beans-how-much-caffeine-too-much' },
  { title: 'Исследование L-теанина и кофеина · 2010', url: 'https://pubmed.ncbi.nlm.nih.gov/20079786/' },
  { title: 'NCCIH · компоненты чайного листа', url: 'https://www.nccih.nih.gov/health/tea' },
];
