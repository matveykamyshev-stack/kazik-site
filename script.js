'use strict';

/* =====================================================================
   223skins — ядро сайта
   Хранение: localStorage, ключ '223skins_data'
   ===================================================================== */

const DATA_KEY = '223skins_data';
const USERS_KEY = '223skins_users';      /* локальная база пользователей */
const SESSION_KEY = '223skins_session';  /* активная сессия */
const PERMS_KEY = '223skins_perms';      /* однажды выданные разрешения */
const STATE_VERSION = '2.0';

/* ---------------------------- КОНФИГУРАЦИЯ --------------------------- */
const RARITY_COLORS = {
  'Обычный':      '#8fa3b8',
  'Редкий':       '#4b69ff',
  'Эпический':    '#8847ff',
  'Легендарный':  '#eb4b4b',
  'Мифический':   '#ffd700'
};
const LOW_RARITIES = ['Обычный', 'Редкий'];
/* компактная запись пула: [[skinId, вес], ...] */
function P(arr) { return arr.map(([skinId, chance]) => ({ skinId, chance })); }

const CONFIG = {
  version: STATE_VERSION,
  siteName: '223skins',
  vkLink: 'https://vk.com/mattzew',
  startBalance: 1000,
  xpPerLevel: 100,          /* базовый порог первого уровня */
  xpLevelGrowth: 1.05,      /* каждый следующий порог на 5% выше */
  xpByRarity: { 'Обычный': 10, 'Редкий': 25, 'Эпический': 50, 'Легендарный': 100, 'Мифический': 250 },
  bonus: { shiftPercent: 4, surchargePercent: 25 },
  adminPass: 'admin223',
  roulette: {
    multipliers: { red: 2, black: 2, green: 14 },
    segmentColors: (function () {
      const s = [];
      for (let i = 0; i < 30; i++) s.push(i % 15 === 0 ? 'green' : (i % 2 === 0 ? 'red' : 'black'));
      return s; // 14 red, 14 black, 2 green
    })()
  },
  skins: [
    /* --- Обычный: дешёвый ширпотреб (цены Steam Market, ₽) --- */
    { id: 'fivenine-coolant',  name: 'Five-SeveN | Coolant',        rarity: 'Обычный', price: 30,   img: 'img/fivenine-coolant.png' },
    { id: 'ak-safarimesh',     name: 'AK-47 | Safari Mesh',         rarity: 'Обычный', price: 60,   img: 'img/ak-safarimesh.png' },
    { id: 'm4a4-urbandppat',   name: 'M4A4 | Urban DDPAT',          rarity: 'Обычный', price: 100,  img: 'img/m4a4-urbandppat.png' },
    { id: 'ump-arcticwolf',    name: 'UMP-45 | Arctic Wolf',        rarity: 'Обычный', price: 600,  img: 'img/ump-arcticwolf.png' },
    { id: 'nova-sanddune',     name: 'Nova | Sand Dune',            rarity: 'Обычный', price: 650,  img: 'img/nova-sanddune.png' },
    { id: 'p250-sanddune',     name: 'P250 | Sand Dune',            rarity: 'Обычный', price: 700,  img: 'img/p250-sanddune.png' },
    /* --- Редкий --- */
    { id: 'awp-wormgod',       name: 'AWP | Worm God',              rarity: 'Редкий',  price: 1800,  img: 'img/awp-wormgod.png' },
    { id: 'p90-desertwarfare', name: 'P90 | Desert Warfare',        rarity: 'Редкий',  price: 2000,  img: 'img/p90-desertwarfare.png' },
    { id: 'mp7-groundwater',   name: 'MP7 | Groundwater',           rarity: 'Редкий',  price: 2200,  img: 'img/mp7-groundwater.png' },
    { id: 'p250-seeya',        name: 'P250 | See Ya Later',         rarity: 'Редкий',  price: 4000,  img: 'img/p250-seeya.png' },
    { id: 'deagle-mecha',      name: 'Desert Eagle | Mecha Industries', rarity: 'Редкий', price: 6000, img: 'img/deagle-mecha.png' },
    { id: 'awp-atheris',       name: 'AWP | Atheris',               rarity: 'Редкий',  price: 6000,  img: 'img/awp-atheris.png' },
    { id: 'mp9-hotrod',        name: 'MP9 | Hot Rod',               rarity: 'Редкий',  price: 6000,  img: 'img/mp9-hotrod.png' },
    { id: 'nova-antique',      name: 'Nova | Antique',              rarity: 'Редкий',  price: 7500,  img: 'img/nova-antique.png' },
    /* --- Эпический --- */
    { id: 'galil-sugar',       name: 'Galil AR | Sugar Rush',       rarity: 'Эпический', price: 10000,  img: 'img/galil-sugar.png' },
    { id: 'glock-waterelemental', name: 'Glock-18 | Water Elemental', rarity: 'Эпический', price: 15000, img: 'img/glock-waterelemental.png' },
    { id: 'ak-redline',        name: 'AK-47 | Redline',             rarity: 'Эпический', price: 20000,  img: 'img/ak-redline.png' },
    { id: 'usp-killconfirmed', name: 'USP-S | Kill Confirmed',      rarity: 'Эпический', price: 25000,  img: 'img/usp-killconfirmed.png' },
    { id: 'awp-neonoir',       name: 'AWP | Neo-Noir',              rarity: 'Эпический', price: 30000,  img: 'img/awp-neonoir.png' },
    { id: 'm4a1-cyrex',        name: 'M4A1-S | Cyrex',              rarity: 'Эпический', price: 35000,  img: 'img/m4a1-cyrex.png' },
    { id: 'ak-asiimov',        name: 'AK-47 | Asiimov',             rarity: 'Эпический', price: 35000,  img: 'img/ak-asiimov.png' },
    { id: 'm4a4-emperor',      name: 'M4A4 | The Emperor',          rarity: 'Эпический', price: 50000,  img: 'img/m4a4-emperor.png' },
    /* --- Легендарный --- */
    { id: 'awp-asiimov',       name: 'AWP | Asiimov',               rarity: 'Легендарный', price: 350000,  img: 'img/awp-asiimov.png' },
    { id: 'glock-fade',        name: 'Glock-18 | Fade',             rarity: 'Легендарный', price: 400000,  img: 'img/glock-fade.png' },
    { id: 'ak-fireserpent',    name: 'AK-47 | Fire Serpent',        rarity: 'Легендарный', price: 600000,  img: 'img/ak-fireserpent.png' },
    /* --- Мифический --- */
    { id: 'karambit-doppler',  name: 'Karambit | Doppler',          rarity: 'Мифический',  price: 1000000, img: 'img/karambit-doppler.png' },
    { id: 'awp-medusa',        name: 'AWP | Medusa',                rarity: 'Мифический',  price: 1800000, img: 'img/awp-medusa.png' },
    { id: 'awp-dragonlore',    name: 'AWP | Dragon Lore',           rarity: 'Мифический',  price: 2000000, img: 'img/awp-dragonlore.png' },
    { id: 'deagle-blaze',      name: 'Desert Eagle | Blaze',        rarity: 'Мифический',  price: 2500000, img: 'img/deagle-blaze.png' },
    { id: 'butterfly-fade',    name: 'Butterfly Knife | Fade',      rarity: 'Мифический',  price: 2500000, img: 'img/butterfly-fade.png' },
    { id: 'm4a4-howl',         name: 'M4A4 | Howl',                 rarity: 'Мифический',  price: 8000000, img: 'img/m4a4-howl.png' }
  ],
  /* цены кейсов — рыночные, ₽; в пулах преобладает дешёвый ширпотреб */
  cases: [
    {
      id: 'case-chroma', name: 'Chroma Case', price: 100, img: 'img/case-chroma.png', pool: P([
        ['fivenine-coolant',16],['ak-safarimesh',15],['m4a4-urbandppat',14],['ump-arcticwolf',12],
        ['nova-sanddune',10],['p250-sanddune',9],['nova-antique',8],['p250-seeya',6],
        ['deagle-mecha',4],['awp-atheris',3],['ak-redline',2],['ak-asiimov',0.9],['awp-asiimov',0.1]
      ])
    },
    {
      id: 'case-chroma3', name: 'Chroma 3 Case', price: 150, img: 'img/case-chroma3.png', pool: P([
        ['fivenine-coolant',12],['ak-safarimesh',10],['m4a4-urbandppat',9],['ump-arcticwolf',9],
        ['nova-sanddune',8],['p250-sanddune',8],['mp7-groundwater',7],['p90-desertwarfare',7],
        ['nova-antique',6],['p250-seeya',5],['galil-sugar',5],['mp9-hotrod',4],['deagle-mecha',3],
        ['ak-redline',3],['usp-killconfirmed',2],['ak-asiimov',1.5],['m4a1-cyrex',0.9],['glock-fade',0.1]
      ])
    },
    {
      id: 'case-clutch', name: 'Clutch Case', price: 200, img: 'img/case-clutch.png', pool: P([
        ['fivenine-coolant',10],['ak-safarimesh',9],['m4a4-urbandppat',8],['nova-sanddune',8],
        ['p250-sanddune',7],['ump-arcticwolf',7],['mp7-groundwater',7],['p90-desertwarfare',6],
        ['awp-wormgod',6],['p250-seeya',5],['nova-antique',5],['galil-sugar',4],['deagle-mecha',4],
        ['awp-atheris',4],['ak-redline',4],['usp-killconfirmed',3],['m4a1-cyrex',3],['ak-asiimov',2],
        ['awp-neonoir',1.5],['m4a4-emperor',1],['glock-fade',0.5],['karambit-doppler',0.5]
      ])
    },
    {
      id: 'case-prisma', name: 'Prisma Case', price: 120, img: 'img/case-prisma.png', pool: P([
        ['fivenine-coolant',14],['ak-safarimesh',13],['m4a4-urbandppat',12],['ump-arcticwolf',10],
        ['nova-sanddune',9],['p250-sanddune',9],['mp7-groundwater',7],['p90-desertwarfare',7],
        ['p250-seeya',6],['nova-antique',5],['galil-sugar',4],['mp9-hotrod',3],['awp-wormgod',3],
        ['deagle-mecha',2],['ak-redline',2],['usp-killconfirmed',1.7],['ak-asiimov',1.2],['m4a4-emperor',0.6],['glock-fade',0.5]
      ])
    },
    {
      id: 'case-prisma2', name: 'Prisma 2 Case', price: 130, img: 'img/case-prisma2.png', pool: P([
        ['fivenine-coolant',13],['ak-safarimesh',12],['m4a4-urbandppat',11],['ump-arcticwolf',10],
        ['nova-sanddune',9],['p250-sanddune',9],['mp7-groundwater',8],['p90-desertwarfare',7],
        ['p250-seeya',6],['nova-antique',5],['galil-sugar',4],['mp9-hotrod',3],['awp-wormgod',3],
        ['deagle-mecha',2],['ak-redline',2],['usp-killconfirmed',1.5],['ak-asiimov',1.2],['m4a4-emperor',1],['glock-fade',0.3]
      ])
    },
    {
      id: 'case-dreams', name: 'Dreams & Nightmares Case', price: 250, img: 'img/case-dreams.png', pool: P([
        ['fivenine-coolant',10],['ak-safarimesh',9],['m4a4-urbandppat',8],['nova-sanddune',8],
        ['p250-sanddune',7],['ump-arcticwolf',7],['mp7-groundwater',6],['p90-desertwarfare',6],
        ['awp-wormgod',5],['p250-seeya',5],['nova-antique',5],['galil-sugar',5],['mp9-hotrod',5],
        ['deagle-mecha',4],['awp-atheris',4],['ak-redline',4],['usp-killconfirmed',3],['m4a1-cyrex',3],
        ['ak-asiimov',2],['awp-neonoir',2],['m4a4-emperor',1.5],['awp-asiimov',0.8],['glock-fade',0.5],
        ['ak-fireserpent',0.2]
      ])
    },
    {
      id: 'case-gamma2', name: 'Gamma 2 Case', price: 300, img: 'img/case-gamma2.png', pool: P([
        ['fivenine-coolant',9],['ak-safarimesh',8],['m4a4-urbandppat',8],['nova-sanddune',8],
        ['p250-sanddune',7],['ump-arcticwolf',7],['mp7-groundwater',6],['p90-desertwarfare',6],
        ['awp-wormgod',6],['p250-seeya',5],['nova-antique',5],['galil-sugar',5],['mp9-hotrod',5],
        ['deagle-mecha',4],['awp-atheris',4],['ak-redline',4],['usp-killconfirmed',4],['m4a1-cyrex',3],
        ['ak-asiimov',3],['awp-neonoir',2],['m4a4-emperor',1.5],['awp-asiimov',1],['glock-fade',0.5],
        ['karambit-doppler',0.5]
      ])
    },
    {
      id: 'case-horizon', name: 'Horizon Case', price: 100, img: 'img/case-horizon.png', pool: P([
        ['fivenine-coolant',15],['ak-safarimesh',14],['m4a4-urbandppat',13],['ump-arcticwolf',11],
        ['nova-sanddune',10],['p250-sanddune',10],['mp7-groundwater',8],['p90-desertwarfare',8],
        ['p250-seeya',6],['nova-antique',5],['galil-sugar',4],['mp9-hotrod',3],['deagle-mecha',2],
        ['ak-redline',1],['ak-asiimov',0.7],['m4a4-emperor',0.3]
      ])
    },
    {
      id: 'case-fracture', name: 'Fracture Case', price: 180, img: 'img/case-fracture.png', pool: P([
        ['fivenine-coolant',11],['ak-safarimesh',10],['m4a4-urbandppat',10],['nova-sanddune',9],
        ['p250-sanddune',9],['ump-arcticwolf',8],['mp7-groundwater',8],['p90-desertwarfare',7],
        ['awp-wormgod',7],['p250-seeya',6],['nova-antique',5],['galil-sugar',5],['mp9-hotrod',4],
        ['deagle-mecha',4],['awp-atheris',3],['ak-redline',3],['usp-killconfirmed',2],['ak-asiimov',2],
        ['m4a1-cyrex',1.5],['awp-neonoir',1],['m4a4-emperor',0.8],['awp-asiimov',0.5],['glock-fade',0.2]
      ])
    },
    {
      id: 'case-recoil', name: 'Recoil Case', price: 100, img: 'img/case-recoil.png', pool: P([
        ['fivenine-coolant',15],['ak-safarimesh',14],['m4a4-urbandppat',13],['nova-sanddune',11],
        ['p250-sanddune',10],['ump-arcticwolf',10],['mp7-groundwater',8],['p90-desertwarfare',8],
        ['p250-seeya',6],['nova-antique',5],['galil-sugar',4],['mp9-hotrod',3],['deagle-mecha',2],
        ['awp-atheris',1],['ak-redline',0.8],['ak-asiimov',0.2]
      ])
    },
    {
      id: 'case-kilowatt', name: 'Kilowatt Case', price: 100, img: 'img/case-kilowatt.png', pool: P([
        ['fivenine-coolant',15],['ak-safarimesh',14],['m4a4-urbandppat',13],['nova-sanddune',11],
        ['p250-sanddune',10],['ump-arcticwolf',10],['mp7-groundwater',8],['p90-desertwarfare',8],
        ['p250-seeya',6],['nova-antique',5],['galil-sugar',4],['mp9-hotrod',3],['deagle-mecha',2],
        ['awp-atheris',1],['ak-redline',0.8],['ak-asiimov',0.2]
      ])
    },
    {
      id: 'case-glove', name: 'Glove Case', price: 1500, img: 'img/case-glove.png', pool: P([
        ['fivenine-coolant',7],['ak-safarimesh',6],['m4a4-urbandppat',6],['nova-sanddune',6],
        ['p250-sanddune',6],['ump-arcticwolf',5],['mp7-groundwater',5],['p90-desertwarfare',5],
        ['awp-wormgod',5],['p250-seeya',5],['nova-antique',5],['galil-sugar',5],['mp9-hotrod',5],
        ['glock-waterelemental',5],['deagle-mecha',5],['awp-atheris',5],['ak-redline',5],
        ['usp-killconfirmed',5],['m4a1-cyrex',4],['ak-asiimov',4],['awp-neonoir',3],['m4a4-emperor',3],
        ['awp-asiimov',2],['glock-fade',2],['ak-fireserpent',1],['karambit-doppler',1],['m4a4-howl',0.3],
        ['butterfly-fade',0.2]
      ])
    }
  ],
  news: [
    {
      date: '14.12.2026', version: '3.2', tag: 'Фикс',
      title: 'Sweet Bonanza: бомбы исчезают, множители остаются',
      text: 'Исправлена механика бомб в бонусной игре Sweet Bonanza. Бомба с множителем появляется на поле, срабатывает и пропадает, а выданный ею ×2–×100 остаётся в общем множителе до конца FREE SPINS. Новые бомбы теперь складывают значения, а старые активные бонусы автоматически переносятся на новую механику.'
    },
    {
      date: '13.12.2026', version: '3.1', tag: 'Фича',
      title: 'Hot Coins — классический HOLD AND WIN',
      text: 'Вкладка «Hot Coins» переработана по оригиналу: 3 барабана и 3 ряда, 5 фиксированных линий, RTP 95,61%, высокая волатильность и максимальный выигрыш до 1387× ставки. Красная семёрка работает как WILD, а 3+ золотых HOT COINS запускают отдельный Bonus Game. В HOLD AND WIN выдаются 3 респина, новая монета сбрасывает счётчик, полностью заполненная строка исчезает и приносит сумму. Джекпоты MINI ×25, MAJOR ×150 и GRAND ×1000 показываются в отдельном бонусном экране. Работают AUTO, TURBO, диапазон ставки 0,02–1 000 000 ₽, XP и сохранение активного бонуса при перезагрузке.'
    },
    {
      date: '13.12.2026', version: '3.0', tag: 'Фича',
      title: 'Sweet Bonanza и мобильный Олимп',
      text: 'Новая вкладка «Sweet Bonanza» — слот по механике оригинала Pragmatic Play: поле 6×5 без линий, выплаты за 8/10/12+ одинаковых предметов в любом месте, каскады (tumble), леденец-скаттер на 10 FREE SPINS и бомбы-множители x2–x100. Символы — настоящие 3D-иконки оригинала (банан, виноград, арбуз, слива, яблоко, три вида желе, сердце, леденец и радужная бомба). Работают покупка бонуса, ANTE ×1.25, AUTO, начисление XP и сохранение активного бонуса при перезагрузке. В «Вратах Олимпа» на телефоне кнопки управления подняты прямо под слот, убран лишний «×1.00», таблица выплат стала горизонтальной лентой, а вкладки — компактнее.'
    },
    {
      date: '13.12.2026', version: '2.9', tag: 'Фича',
      title: 'Режим «Контракт»',
      text: 'Новая вкладка «Контракт» — оформляешь договор на любой предмет по фиксированной цене (45% рыночной). В контракт входит 3 попытки с шансом 15% и срок 5 минут. Кольцо с тиками показывает шанс, прогресс-бар считает использованные попытки, обратный отсчёт идёт до конца срока. До первой попытки контракт можно отменить с полным возвратом ₽. История контрактов и статистика — во вкладке «Аккаунт».'
    },
    {
      date: '12.12.2026', version: '2.8', tag: 'Фича',
      title: 'Авторизация и база пользователей',
      text: 'Добавлены стартовая авторизация (вход и регистрация), локальная база пользователей с хэшированием паролей (SHA-256), сессия и вкладка «Аккаунт»: редактирование профиля (логин, почта, смена пароля), статистика, список пользователей в базе и выход из аккаунта. При первом входе показывается единый диалог разрешений — дальше сайт ничего не спрашивает. Прогресс теперь привязан к аккаунту.'
    },
    {
      date: '12.12.2026', version: '2.7', tag: 'Фича',
      title: 'Имитация оплаты и выбор платёжной системы',
      text: 'Модалка пополнения переработана: банковская карта с вводом номера, срока действия, CVV и имени владельца (есть кнопка «Тестовые данные»), а также СБП, ЮMoney, WebMoney и USDT TRC20 со своими полями. После нажатия «Оплатить» идёт случайное ожидание 10–20 секунд с прогресс-баром и обратным отсчётом, затем сумма зачисляется на баланс. Во время обработки окно нельзя закрыть.'
    },
    {
      date: '12.12.2026', version: '2.6', tag: 'Фикс',
      title: 'Честная рулетка и современный вид',
      text: 'Исправлена ошибка, из-за которой выпадал всегда выбранный цвет: сектор теперь выбирается случайно из всех 30 (14 красных, 14 чёрных, 2 зелёных). Рулетка перерисована: градиентные сектора с подписями x2/x14, металлический обод, логотип в центре, светящийся указатель, всплывающий результат спина и статистика (спины, победы, винрейт). Анимация стала плавнее, градиенты кэшируются.'
    },
    {
      date: '12.12.2026', version: '2.5', tag: 'Фича',
      title: 'XP за все действия и победы',
      text: 'Теперь XP начисляется не только за открытие кейсов: очки идут за спин рулетки, апгрейд, каждую открытую плитку сапёра и кэшаут, за спин/падения/орбы/бонусы в Олимпе, продажу предмета и пополнение баланса. За победы даётся больше XP. У шкалы уровня появляется всплывающая плашка +XP, а новый уровень отмечается отдельным экраном.'
    },
    {
      date: '12.12.2026', version: '2.4', tag: 'Фича',
      title: 'Оригинальные картинки Олимпа и покупка бонуса',
      text: 'Все символы слота заменены на настоящие PNG-иконки из Gates of Olympus (корона, песочные часы, кольцо, кубок, пять камней, Зевс и крылатые орбы), добавлен фирменный логотип в баннере. Появилась полноценная бонусная игра: 15 FREE SPINS на специальных барабанах (Зевс выпадает чаще), накопительный общий множитель и отдельный баннер бонуса. Бонус можно купить за ×100 ставки, а Ante Bet (×1.25) повышает шанс выпадения Зевса.'
    },
    {
      date: '12.12.2026', version: '2.3', tag: 'Фича',
      title: 'Настоящие кейсы CS, рыночные цены и Олимп 2.0',
      text: 'Стартовая вкладка теперь — кейсы. Добавлены 12 настоящих кейсов CS2 (Chroma, Chroma 3, Clutch, Prisma, Dreams & Nightmares, Gamma 2, Glove, Horizon, Fracture, Recoil, Kilowatt) с дешёвым содержимым внутри. Цены всех 31 скина приведены к рыночным в ₽ по данным Steam Market. Слот «Врата Олимпа» переработан под оригинал: 9 тех же символов и таблица выплат 8/10/12+, сетка с линиями между совпавшими символами, нижняя панель выигрыша, крылатые орбы Зевса x2–500 и 15 FREE SPINS за 4+ Зевса.'
    },
    {
      date: '11.12.2026', version: '2.2', tag: 'Фича',
      title: 'Апгрейд, Сапёр и Врата Олимпа',
      text: 'Три новые игры: апгрейд предметов с круговым колесом (ставь скины или ₽ — при успехе получаешь выбранную цель), классический сапёр на 25 плиток с растущим множителем и кэшаутом, а также слот «Врата Олимпа» в стиле Gates of Olympus: поле 6x5, выигрыш за 8+ одинаковых символов в любом месте, падение символов (tumble) и множители Зевса до x50.'
    },
    {
      date: '11.12.2026', version: '2.1', tag: 'Фича',
      title: 'Рубли и мульти-открытие кейсов',
      text: 'Валюта переведена в рубли (₽). Добавлено мульти-открытие: можно открыть сразу 1, 2, 3, 6 или 10 кейсов — ленты крутятся одновременно, XP начисляется за все дропы, все выигрыши показываются общей сеткой.'
    },
    {
      date: '11.12.2026', version: '2.0', tag: 'Релиз',
      title: 'Полная переработка сайта',
      text: 'Реальные изображения скинов со Steam Market, новая рулетка со ставками на красное/чёрное/зелёное (x2/x14), плавная анимация прокрутки кейсов как в CS2, звуки открытия и выигрыша, уровни и XP, бонус +4% к шансу, админ-панель шансов, продажа предметов из инвентаря, тёмная тема с размытым фоном.'
    },
    {
      date: '11.12.2026', version: '1.4', tag: 'Фича',
      title: 'Система уровней и XP',
      text: 'За каждое открытие кейса начисляется XP по редкости: Обычный — 10, Редкий — 25, Эпический — 50, Легендарный — 100, Мифический — 250. Каждые 100 XP — новый уровень. Уровень и прогресс видны в шапке сайта.'
    },
    {
      date: '11.12.2026', version: '1.3', tag: 'Фича',
      title: 'Бонус +4% к шансу дропа',
      text: 'При открытии кейса можно активировать бонус: +4% к шансу редких предметов (Эпический, Легендарный, Мифический) за наценку +25% к цене кейса.'
    },
    {
      date: '11.12.2026', version: '1.2', tag: 'Фича',
      title: 'Админ-панель',
      text: 'Добавлена админ-панель: изменение шансов дропа для каждого кейса, выдача баланса, сброс инвентаря и полный сброс данных. Доступ через иконку в шапке.'
    },
    {
      date: '11.12.2026', version: '1.1', tag: 'Фикс',
      title: 'Минимализм карточек кейсов',
      text: 'С карточек кейсов убран показ шансов дропа — остались только картинка, название и цена. Шансы теперь видны внутри модалки кейса.'
    },
    {
      date: '11.12.2026', version: '1.0', tag: 'Релиз',
      title: 'Запуск 223skins',
      text: 'Старт проекта: рулетка, кейсы со скинами, инвентарь, баланс и вкладка новостей. Все данные хранятся локально в браузере.'
    }
  ]
};

/* ------------------------- СИСТЕМА УРОВНЕЙ И XP -------------------------
   XP хранится как накопленная сумма. Порог уровня N растёт на 5%:
   100 → 105 → 111 → … . Старые профили сохраняют весь накопленный XP,
   а уровень и прогресс пересчитываются новой формулой. */
function xpRequirementForLevel(level) {
  const n = Math.max(1, Math.floor(Number(level) || 1));
  return Math.max(1, Math.ceil(CONFIG.xpPerLevel * Math.pow(CONFIG.xpLevelGrowth, n - 1)));
}
function xpCumulativeForLevel(level) {
  const n = Math.max(1, Math.floor(Number(level) || 1));
  let total = 0;
  for (let i = 1; i < n; i++) total += xpRequirementForLevel(i);
  return total;
}
function levelFromXp(xp) {
  const total = Math.max(0, Number(xp) || 0);
  let level = 1;
  let base = 0;
  while (level < 10000) {
    const need = xpRequirementForLevel(level);
    if (total < base + need) break;
    base += need;
    level++;
  }
  return level;
}
function xpProgress(xp) {
  const total = Math.max(0, Number(xp) || 0);
  const level = levelFromXp(total);
  const base = xpCumulativeForLevel(level);
  const need = xpRequirementForLevel(level);
  const current = Math.max(0, Math.min(need, total - base));
  return { level, current, need, percent: need ? Math.max(0, Math.min(100, current / need * 100)) : 0 };
}
/* Участие зависит от размера ставки, выплата — от реального выигрыша.
   Логарифм не даёт крупной ставке или выигрышу ломать экономику уровней. */
function xpForStake(stake, base) {
  const amount = Math.max(0, Number(stake) || 0);
  if (amount <= 0) return 0;
  const unit = Math.max(1, Number(base) || 5);
  return Math.max(1, Math.round(unit * (1 + Math.log10(1 + amount) * 1.5)));
}
function xpForPayout(payout, base) {
  const amount = Math.max(0, Number(payout) || 0);
  if (amount <= 0) return 0;
  const unit = Math.max(1, Number(base) || 10);
  return Math.max(1, Math.round(unit * (1 + Math.log10(1 + amount) * 1.5)));
}
/* Разные категории XP намеренно разделены:
   stake — один раз за реальную ставку, payout — один раз за реальную выплату,
   event — фиксированный бонус за конкретное событие. */
function addStakeXp(stake, reason) {
  return addXp(xpForStake(stake, 5), reason + '-stake');
}
function addPayoutXp(payout, reason) {
  return addXp(xpForPayout(payout, 10), reason + '-payout');
}
function addEventXp(amount, reason) {
  return addXp(amount, reason + '-event');
}

/* ------------------------------ СОСТОЯНИЕ ---------------------------- */
function defaultState() {
  return {
    version: STATE_VERSION,
    balance: CONFIG.startBalance,
    xp: 0,
    level: 1,
    inventory: [],           // {uid, skinId, at}
    stats: { opens: 0, spins: 0, wins: 0, totalWon: 0, bestDrop: null, caseWon: 0, contracts: 0, contractWins: 0, sbSpins: 0, sbWins: 0, sbBonus: 0, hcSpins: 0, hcWins: 0, hcBonus: 0 },
    contracts: { active: null, history: [] },  // режим «Контракт»
    sbBonus: null,                           // активный бонус Sweet Bonanza
    olBonus: null,                           // активный бонус Gates of Olympus
    hcBonus: null,                           // активный раунд HOLD & WIN (Hot Coins)
    sbPendingSpin: null,                    // незавершённый платный спин Sweet Bonanza
    olPendingSpin: null,                    // незавершённый платный спин Gates of Olympus
    hcPendingSpin: null,                    // незавершённый платный спин Hot Coins
    sound: true,
    overrides: { cases: {} }, // {caseId: {skinId: chance}}
    gameSettings: {
      rouletteDuration: 8000,      // мс анимации рулетки
      olBonusPriceMult: 100,       // цена покупки бонуса Олимпа (х от ставки)
      sbBonusPriceMult: 100,       // цена покупки бонуса Sweet Bonanza (х от ставки)
      sbScatterChance: 2.2,        // шанс леденца-скаттера в ячейке Sweet Bonanza, %
      olScatterChance: 4.5,        // шанс скэттера Зевса в обычном спине, %
      caseWinChance: 40            // шанс (%) что редкий+ дроп выпадет из кейса
    }
  };
}

let state = defaultState();
let adminUnlocked = false;
let xpRuntimeToken = 0;
let authAttemptToken = 0;
let authBusy = false;

/* нормализация настроек игр */
function normalizeGameSettings(gs) {
  const def = defaultState().gameSettings;
  return Object.assign({}, def, gs || {});
}

/* ------------------------- БАЗА ПОЛЬЗОВАТЕЛЕЙ ------------------------- */
let db = { users: [] };
let currentUser = null;
let pendingState = null;  /* прогресс до регистрации — переносится в новый аккаунт */
let perms = { all: false, storage: true, games: true, sound: true, notifications: false };

/* приведение данных режима «Контракт» к корректному виду (старые профили) */
function normalizeContracts(c) {
  const def = { active: null, history: [] };
  if (!c || typeof c !== 'object') return def;
  const active = c.active && typeof c.active === 'object' && c.active.skinId ? {
    skinId: c.active.skinId,
    price: Number(c.active.price) || 0,
    chance: Number(c.active.chance) || 0,
    attempts: Number(c.active.attempts) || 0,
    used: Number(c.active.used) || 0,
    startedAt: Number(c.active.startedAt) || Date.now(),
    expiresAt: Number(c.active.expiresAt) || 0
  } : null;
  const history = Array.isArray(c.history) ? c.history.slice(-20).map(h => ({
    skinId: h.skinId,
    price: Number(h.price) || 0,
    won: !!h.won,
    at: Number(h.at) || Date.now()
  })) : [];
  return { active, history };
}

/* детерминированный генератор для незавершённых спинов:
   один и тот же seed всегда повторяет одну и ту же игру */
function randomUint32() {
  if (window.crypto && crypto.getRandomValues) {
    const data = new Uint32Array(1);
    crypto.getRandomValues(data);
    return data[0] >>> 0;
  }
  return (Math.random() * 0x100000000) >>> 0;
}
function makeSeededRandom(seed) {
  let value = (Number(seed) >>> 0) || 0x9e3779b9;
  return function () {
    value = (value + 0x6D2B79F5) >>> 0;
    let t = value;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function normalizePendingSeed(value) {
  if (value === undefined || value === null || value === '') return null;
  const seed = Number(value);
  return Number.isFinite(seed) ? (seed >>> 0) : null;
}

/* Журнал платного спина: ставка уже списана, поэтому результат после
   reload должен быть повторён без повторного списания и повторного XP. */
function normalizePendingPaidSpin(b, maxBet, keepChance) {
  if (!b || typeof b !== 'object') return null;
  const seed = normalizePendingSeed(b.seed);
  if (seed === null) return null;
  const out = {
    seed,
    bet: Math.max(0.02, Math.min(maxBet, Number(b.bet) || 1)),
    ante: !!b.ante
  };
  if (keepChance) {
    out.scatterChance = Math.max(0, Math.min(100, Number(b.scatterChance) || 0));
  }
  return out;
}

/* приведение активного бонуса Sweet Bonanza к корректному виду */
function normalizeSbBonus(b) {
  if (!b || typeof b !== 'object') return null;
  const rawFreeLeft = Math.max(0, Math.min(100, parseInt(b.freeLeft, 10) || 0));
  const spinsUsed = Math.max(0, Math.min(100, parseInt(b.spinsUsed, 10) || 0));
  const freeLeft = Math.min(rawFreeLeft, Math.max(0, 100 - spinsUsed));
  const bonusWinTotal = Math.max(0, parseInt(b.bonusWinTotal, 10) || 0);
  const pendingSeed = normalizePendingSeed(b.pendingSeed);
  if (!freeLeft && !bonusWinTotal && pendingSeed === null) return null;
  const bombs = {};
  if (b.bombs && typeof b.bombs === 'object') {
    Object.keys(b.bombs).forEach(k => {
      const i = parseInt(k, 10);
      const v = parseInt(b.bombs[k], 10);
      if (i >= 0 && i < 30 && v > 0) bombs[i] = Math.min(100, v);
    });
  }
  return {
    freeLeft,
    freeBet: Math.max(1, parseInt(b.freeBet, 10) || 100),
    totalMult: Math.max(0, Math.min(1000000, parseInt(b.totalMult, 10) || 0)),
    bonusWinTotal,
    spinsUsed,
    bombs,
    pendingSeed,
    pendingScatterChance: Math.max(0, Math.min(100, Number(b.pendingScatterChance) || 0))
  };
}

/* приведение активного бонуса Gates of Olympus к корректному виду */
function normalizeOlBonus(b) {
  if (!b || typeof b !== 'object') return null;
  const rawFreeLeft = Math.max(0, Math.min(MAX_FREE_SPINS, parseInt(b.freeLeft, 10) || 0));
  const spinsUsed = Math.max(0, Math.min(MAX_FREE_SPINS, parseInt(b.spinsUsed, 10) || 0));
  const freeLeft = Math.min(rawFreeLeft, Math.max(0, MAX_FREE_SPINS - spinsUsed));
  const bonusWinTotal = Math.max(0, parseInt(b.bonusWinTotal, 10) || 0);
  const pendingSeed = normalizePendingSeed(b.pendingSeed);
  if (!freeLeft && !bonusWinTotal && pendingSeed === null) return null;
  return {
    freeLeft,
    freeBet: Math.max(1, parseInt(b.freeBet, 10) || 100),
    totalMult: Math.max(0, Math.min(1000000, parseInt(b.totalMult, 10) || 0)),
    bonusWinTotal,
    spinsUsed,
    pendingSeed
  };
}

/* приведение активного раунда HOLD AND WIN (Hot Coins) к корректному виду */
function normalizeHcCoin(raw) {
  if (!raw) return null;
  const source = (typeof raw === 'object') ? raw : { v: raw };
  let jack = String(source.jack || '').toUpperCase();
  if (jack !== 'MINI' && jack !== 'MAJOR' && jack !== 'GRAND') jack = '';
  if (jack) {
    const jp = HC_JACKPOTS.find(j => j.label === jack);
    return { v: jp.mult, jack };
  }
  const v = Math.round((Number(source.v !== undefined ? source.v :
    (source.value !== undefined ? source.value : source.coin !== undefined ? source.coin : source.mult))) * 100) / 100;
  return HC_COIN_VALUES.includes(v) ? { v, jack: '' } : null;
}
function normalizeHcPendingGrid(grid) {
  if (!Array.isArray(grid) || grid.length !== 9) return null;
  const out = new Array(9);
  for (let i = 0; i < 9; i++) {
    const cell = grid[i];
    if (!cell || typeof cell !== 'object' || cell.blank) {
      out[i] = { blank: true };
      continue;
    }
    const coin = normalizeHcCoin(cell);
    if (!coin) return null;
    out[i] = { coin: coin.v, jack: coin.jack };
  }
  return out;
}
function normalizeHcBonus(b) {
  if (!b || typeof b !== 'object') return null;
  const respins = Math.max(0, Math.min(3, parseInt(b.respins, 10) || 0));
  const coins = {};
  if (b.coins && typeof b.coins === 'object') {
    Object.keys(b.coins).forEach(k => {
      const i = parseInt(k, 10);
      if (i < 0 || i > 8) return;
      const coin = normalizeHcCoin(b.coins[k]);
      if (coin) coins[i] = coin;
    });
  }
  const paid = Math.max(0, Math.min(1387, Number(b.paid) || 0));
  const baseWinMult = Math.max(0, Math.min(1387, Number(b.baseWinMult) || 0));
  const bonusSpinCount = Math.max(0, Math.min(10000, parseInt(b.bonusSpinCount, 10) || 0));
  const pendingGrid = normalizeHcPendingGrid(b.pendingGrid);
  let lastJack = String(b.lastJack || '').toUpperCase();
  if (lastJack !== 'MINI' && lastJack !== 'MAJOR' && lastJack !== 'GRAND') lastJack = '';
  if (!respins && !Object.keys(coins).length && !paid && !pendingGrid) return null;
  return {
    respins,
    bet: Math.max(0.02, Math.min(1000000, Number(b.bet) || 1)),
    coins,
    paid,
    baseWinMult,
    bonusSpinCount,
    pendingGrid,
    lastJack
  };
}

function loadDb() {
  try {
    const raw = localStorage.getItem(USERS_KEY);
    if (raw) {
      const d = JSON.parse(raw);
      if (d && Array.isArray(d.users)) return d;
    }
  } catch (e) {}
  return { users: [] };
}
function saveDb() {
  try { localStorage.setItem(USERS_KEY, JSON.stringify(db)); } catch (e) {}
}
function loadPerms() {
  try {
    const p = JSON.parse(localStorage.getItem(PERMS_KEY));
    if (p) perms = Object.assign(perms, p);
  } catch (e) {}
}
function savePerms() {
  try { localStorage.setItem(PERMS_KEY, JSON.stringify(perms)); } catch (e) {}
}
function randomSalt() {
  const a = new Uint8Array(8);
  if (window.crypto && crypto.getRandomValues) crypto.getRandomValues(a);
  else for (let i = 0; i < a.length; i++) a[i] = Math.floor(Math.random() * 256);
  return Array.from(a).map(b => b.toString(16).padStart(2, '0')).join('');
}
async function hashPass(pass, salt) {
  const input = salt + '::' + pass;
  if (window.crypto && crypto.subtle && window.TextEncoder) {
    try {
      const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(input));
      return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
    } catch (e) {}
  }
  /* резервный хэш для file:// без crypto.subtle */
  let h1 = 0x811c9dc5, h2 = 0x01000193;
  for (let i = 0; i < input.length; i++) {
    h1 = Math.imul(h1 ^ input.charCodeAt(i), 16777619);
    h2 = Math.imul(h2 + input.charCodeAt(i), 2246822519);
  }
  return (h1 >>> 0).toString(16) + (h2 >>> 0).toString(16);
}

function stateFromUser(u) {
  const def = defaultState();
  const xp = typeof u.xp === 'number' && isFinite(u.xp) ? Math.max(0, u.xp) : 0;
  return {
    version: STATE_VERSION,
    balance: typeof u.balance === 'number' ? u.balance : def.balance,
    xp,
    level: levelFromXp(xp),
    inventory: Array.isArray(u.inventory) ? u.inventory : [],
    stats: Object.assign(defaultState().stats, u.stats || {}),
    contracts: normalizeContracts(u.contracts),
    sbBonus: normalizeSbBonus(u.sbBonus),
    olBonus: normalizeOlBonus(u.olBonus),
    hcBonus: normalizeHcBonus(u.hcBonus),
    sbPendingSpin: normalizePendingPaidSpin(u.sbPendingSpin, 1000000, true),
    olPendingSpin: normalizePendingPaidSpin(u.olPendingSpin, 1000000, true),
    hcPendingSpin: normalizePendingPaidSpin(u.hcPendingSpin, 1000000, false),
    sound: u.sound !== false,
    overrides: Object.assign({ cases: {} }, u.overrides || {}),
    gameSettings: normalizeGameSettings(u.gameSettings || {})
  };
}

function save() {
  if (currentUser) {
    currentUser.balance = state.balance;
    currentUser.xp = state.xp;
    currentUser.level = state.level;
    currentUser.inventory = state.inventory;
    currentUser.stats = state.stats;
    currentUser.contracts = state.contracts;
    currentUser.sbBonus = state.sbBonus;
    currentUser.olBonus = state.olBonus;
    currentUser.hcBonus = state.hcBonus;
    currentUser.sbPendingSpin = state.sbPendingSpin;
    currentUser.olPendingSpin = state.olPendingSpin;
    currentUser.hcPendingSpin = state.hcPendingSpin;
    currentUser.sound = state.sound;
    currentUser.overrides = state.overrides;
    currentUser.gameSettings = state.gameSettings;
    saveDb();
  } else {
    /* гостевой прогресс тоже должен пережить перезагрузку и перейти в аккаунт */
    pendingState = state;
  }
  try { localStorage.setItem(DATA_KEY, JSON.stringify(state)); } catch (e) {}
  renderHeader();
}

function load() {
  db = loadDb();
  loadPerms();
  let raw = null;
  try { raw = localStorage.getItem(DATA_KEY); } catch (e) {}
  if (raw) {
    try {
      const d = JSON.parse(raw);
      const def = defaultState();
      pendingState = Object.assign(def, d);
      pendingState.stats = Object.assign(defaultState().stats, d.stats || {});
      pendingState.contracts = normalizeContracts(d.contracts);
      pendingState.sbBonus = normalizeSbBonus(d.sbBonus);
      pendingState.olBonus = normalizeOlBonus(d.olBonus);
      pendingState.hcBonus = normalizeHcBonus(d.hcBonus);
      pendingState.sbPendingSpin = normalizePendingPaidSpin(d.sbPendingSpin, 1000000, true);
      pendingState.olPendingSpin = normalizePendingPaidSpin(d.olPendingSpin, 1000000, true);
      pendingState.hcPendingSpin = normalizePendingPaidSpin(d.hcPendingSpin, 1000000, false);
      pendingState.overrides = Object.assign({ cases: {} }, d.overrides || {});
      pendingState.gameSettings = normalizeGameSettings(d.gameSettings || {});
      pendingState.xp = Math.max(0, Number(pendingState.xp) || 0);
      pendingState.level = levelFromXp(pendingState.xp);
      if (d.version !== STATE_VERSION && Array.isArray(d.users)) {
        const g = d.users.find(u => u.id === 'guest');
        if (g) {
          if (typeof g.balance === 'number') pendingState.balance = g.balance;
          if (typeof g.xp === 'number') pendingState.xp = g.xp;
        }
        pendingState.inventory = [];
      }
      if (!Array.isArray(pendingState.inventory)) pendingState.inventory = [];
    } catch (e) { pendingState = defaultState(); }
  }
  const sessId = localStorage.getItem(SESSION_KEY);
  if (sessId) {
    const u = db.users.find(x => x.id === sessId);
    if (u) {
      currentUser = u;
      state = stateFromUser(u);
      pendingState = null;
    }
  } else if (pendingState) {
    /* продолжаем гостевую сессию после перезагрузки */
    state = pendingState;
  }
  save();
}

/* ---------------------------- АВТОРИЗАЦИЯ ---------------------------- */
function setAuthBusy(busy) {
  authBusy = !!busy;
  const loginBtn = $('authLoginBtn');
  const regBtn = $('authRegBtn');
  if (loginBtn) loginBtn.disabled = authBusy;
  if (regBtn) regBtn.disabled = authBusy;
}

async function doRegister() {
  if (authBusy) return;
  const login = $('regLogin').value.trim();
  const email = $('regEmail').value.trim();
  const pass = $('regPass').value;
  const pass2 = $('regPass2').value;
  if (login.length < 3) { showToast('Логин — минимум 3 символа', 'error'); return; }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { showToast('Введите корректную почту', 'error'); return; }
  if (pass.length < 6) { showToast('Пароль — минимум 6 символов', 'error'); return; }
  if (pass !== pass2) { showToast('Пароли не совпадают', 'error'); return; }
  if (db.users.some(u => u.login.toLowerCase() === login.toLowerCase())) {
    showToast('Такой логин уже занят', 'error'); return;
  }
  if (db.users.some(u => u.email.toLowerCase() === email.toLowerCase())) {
    showToast('Такая почта уже зарегистрирована', 'error'); return;
  }

  const attempt = ++authAttemptToken;
  setAuthBusy(true);
  try {
    const salt = randomSalt();
    const hash = await hashPass(pass, salt);
    if (attempt !== authAttemptToken) return;

    /* Повторная проверка после async-хэширования закрывает гонку
       двух почти одновременных регистраций одного логина. */
    if (db.users.some(u => u.login.toLowerCase() === login.toLowerCase())) {
      showToast('Такой логин уже занят', 'error'); return;
    }
    if (db.users.some(u => u.email.toLowerCase() === email.toLowerCase())) {
      showToast('Такая почта уже зарегистрирована', 'error'); return;
    }

    const src = pendingState || defaultState();
    const u = {
      id: 'u' + Date.now() + '_' + Math.floor(Math.random() * 1e6),
      login, email, salt, hash, createdAt: Date.now(),
      balance: src.balance, xp: src.xp, level: src.level,
      inventory: src.inventory, stats: src.stats,
      contracts: normalizeContracts(src.contracts),
      sbBonus: normalizeSbBonus(src.sbBonus),
      olBonus: normalizeOlBonus(src.olBonus),
      hcBonus: normalizeHcBonus(src.hcBonus),
      sbPendingSpin: normalizePendingPaidSpin(src.sbPendingSpin, 1000000, true),
      olPendingSpin: normalizePendingPaidSpin(src.olPendingSpin, 1000000, true),
      hcPendingSpin: normalizePendingPaidSpin(src.hcPendingSpin, 1000000, false),
      sound: src.sound, overrides: src.overrides,
      gameSettings: normalizeGameSettings(src.gameSettings || {})
    };
    db.users.push(u);
    saveDb();
    loginAs(u.id);
    showToast('Аккаунт создан. Добро пожаловать!', 'success');
  } finally {
    if (attempt === authAttemptToken) setAuthBusy(false);
  }
}

async function doLogin() {
  if (authBusy) return;
  const id = $('loginId').value.trim();
  const pass = $('loginPass').value;
  if (!id || !pass) { showToast('Заполните логин и пароль', 'error'); return; }
  const u = db.users.find(x =>
    x.login.toLowerCase() === id.toLowerCase() || x.email.toLowerCase() === id.toLowerCase());
  if (!u) { showToast('Пользователь не найден', 'error'); return; }

  const attempt = ++authAttemptToken;
  setAuthBusy(true);
  try {
    const hash = await hashPass(pass, u.salt);
    if (attempt !== authAttemptToken) return;
    if (hash !== u.hash) { showToast('Неверный пароль', 'error'); return; }
    loginAs(u.id);
    showToast('С возвращением, ' + u.login, 'success');
  } finally {
    if (attempt === authAttemptToken) setAuthBusy(false);
  }
}

function loginAs(id) {
  const u = db.users.find(x => x.id === id);
  if (!u) return;
  currentUser = u;
  state = stateFromUser(u);
  pendingState = null;
  resetXpRuntime();
  resetBonanzaRuntime();
  restoreBonanzaBonus();
  resetOlympusRuntime();
  restoreOlympusBonus();
  resetHotCoinsRuntime();
  hcRestoreBonus();
  localStorage.setItem(SESSION_KEY, id);
  save();
  applyOverrides();
  renderCases();
  renderInventory();
  renderHeader();
  renderRouletteStats();
  renderAccount();
  if (typeof renderContract === 'function') renderContract();
  $('authOverlay').classList.remove('open');
  if (!perms.all) setTimeout(() => $('permModal').classList.add('open'), 350);
}

function logout() {
  authAttemptToken++;
  setAuthBusy(false);
  localStorage.removeItem(SESSION_KEY);
  currentUser = null;
  state = pendingState || defaultState();
  resetXpRuntime();
  resetBonanzaRuntime();
  resetOlympusRuntime();
  resetHotCoinsRuntime();
  save();
  $('authOverlay').classList.add('open');
  $('loginId').value = '';
  $('loginPass').value = '';
}

function grantPermissions() {
  perms = {
    all: true,
    storage: true,
    games: true,
    sound: !!($('permSound') && $('permSound').checked),
    notifications: !!($('permNotify') && $('permNotify').checked)
  };
  savePerms();
  state.sound = perms.sound;
  save();
  $('permModal').classList.remove('open');
  if (perms.notifications && 'Notification' in window && Notification.permission === 'default') {
    try { Promise.resolve(Notification.requestPermission()).catch(() => {}); } catch (e) {}
  }
  showToast('Разрешения сохранены — больше не спросим', 'success');
}

/* --------------------------- АККАУНТ -------------------------------- */
function renderAccount() {
  if (!$('accLogin') || !currentUser) return;
  $('accLogin').textContent = currentUser.login;
  $('accEmail').textContent = currentUser.email;
  $('accLevel').textContent = state.level;
  const accountXp = xpProgress(state.xp);
  $('accXp').textContent = accountXp.current + '/' + accountXp.need + ' XP';
  $('accBalance').textContent = fmt(state.balance) + ' ₽';
  $('accRegDate').textContent = new Date(currentUser.createdAt || Date.now()).toLocaleDateString('ru-RU');
  $('accAvatarText').textContent = currentUser.login.slice(0, 2).toUpperCase();
  const s = state.stats;
  $('accStats').innerHTML =
    'Кейсов: <b>' + s.opens + '</b> · Спинов: <b>' + s.spins + '</b> · ' +
    'Побед: <b>' + s.wins + '</b> · Винрейт: <b>' + (s.spins ? Math.round(s.wins / s.spins * 100) : 0) + '%</b>';
  const ctLine = document.getElementById('accContracts');
  if (ctLine) {
    const c = state.contracts || { active: null, history: [] };
    const done = (c.history || []).length;
    const won = (c.history || []).filter(h => h.won).length;
    ctLine.innerHTML = 'Контрактов: <b>' + done + '</b> · Выполнено: <b>' + won + '</b> · ' +
      'Винрейт: <b>' + (done ? Math.round(won / done * 100) : 0) + '%</b>';
  }
  const slotsLine = document.getElementById('accSlots');
  if (slotsLine) {
    const sbSpins = s.sbSpins || 0;
    const sbWins = s.sbWins || 0;
    const hcSpins = s.hcSpins || 0;
    const hcWins = s.hcWins || 0;
    slotsLine.innerHTML = 'Sweet Bonanza: спинов <b>' + sbSpins + '</b> · побед <b>' + sbWins + '</b> · ' +
      'винрейт <b>' + (sbSpins ? Math.round(sbWins / sbSpins * 100) : 0) + '%</b> · бонусов <b>' + (s.sbBonus || 0) + '</b><br>' +
      'Hot Coins: спинов <b>' + hcSpins + '</b> · побед <b>' + hcWins + '</b> · ' +
      'винрейт <b>' + (hcSpins ? Math.round(hcWins / hcSpins * 100) : 0) + '%</b> · HOLD & WIN <b>' + (s.hcBonus || 0) + '</b>';
  }

  $('accDbCount').textContent = db.users.length;
  $('accUsersList').innerHTML = db.users.map(u =>
    '<div class="acc-user-row">' +
      '<b>' + escapeHtml(u.login) + '</b>' +
      '<span>' + escapeHtml(u.email) + '</span>' +
      '<span>LVL ' + levelFromXp(u.xp) + '</span>' +
      '<span>' + fmt(u.balance || 0) + ' ₽</span>' +
    '</div>').join('');

  $('profLogin').value = currentUser.login;
  $('profEmail').value = currentUser.email;
  $('profOldPass').value = '';
  $('profNewPass').value = '';
}

async function saveProfile() {
  if (!currentUser) return;
  const login = $('profLogin').value.trim();
  const email = $('profEmail').value.trim();
  const oldPass = $('profOldPass').value;
  const newPass = $('profNewPass').value;
  if (login.length < 3) { showToast('Логин — минимум 3 символа', 'error'); return; }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { showToast('Введите корректную почту', 'error'); return; }
  if (db.users.some(u => u.id !== currentUser.id && u.login.toLowerCase() === login.toLowerCase())) {
    showToast('Такой логин уже занят', 'error'); return;
  }
  if (db.users.some(u => u.id !== currentUser.id && u.email.toLowerCase() === email.toLowerCase())) {
    showToast('Такая почта уже используется', 'error'); return;
  }

  if (newPass) {
    if (!oldPass) { showToast('Введите текущий пароль для смены', 'error'); return; }
    if (newPass.length < 6) { showToast('Новый пароль — минимум 6 символов', 'error'); return; }
    const h = await hashPass(oldPass, currentUser.salt);
    if (h !== currentUser.hash) { showToast('Текущий пароль неверен', 'error'); return; }
    currentUser.salt = randomSalt();
    currentUser.hash = await hashPass(newPass, currentUser.salt);
  }
  currentUser.login = login;
  currentUser.email = email;
  saveDb();
  save();
  renderAccount();
  renderHeader();
  showToast('Профиль обновлён', 'success');
}

function initAuth() {
  document.querySelectorAll('.auth-tab').forEach(t => {
    t.addEventListener('click', () => {
      Sfx.click();
      document.querySelectorAll('.auth-tab').forEach(x => x.classList.remove('active'));
      t.classList.add('active');
      const reg = t.dataset.auth === 'register';
      $('authLoginForm').style.display = reg ? 'none' : '';
      $('authRegForm').style.display = reg ? '' : 'none';
    });
  });
  const authLoginBtn = $('authLoginBtn');
  if (authLoginBtn) authLoginBtn.addEventListener('click', doLogin);
  const authRegBtn = $('authRegBtn');
  if (authRegBtn) authRegBtn.addEventListener('click', doRegister);
  ['loginPass', 'regPass2'].forEach(id => {
    const el = $(id);
    if (el) el.addEventListener('keydown', e => {
      if (e.key === 'Enter') (id === 'loginPass' ? doLogin() : doRegister());
    });
  });

  $('permAllowBtn').addEventListener('click', grantPermissions);
  const logoutBtn = $('accLogoutBtn');
  if (logoutBtn) logoutBtn.addEventListener('click', logout);
  const permsBtn = $('accPermsBtn');
  if (permsBtn) permsBtn.addEventListener('click', () => $('permModal').classList.add('open'));
  const saveBtn = $('profSaveBtn');
  if (saveBtn) saveBtn.addEventListener('click', saveProfile);
}

/* ------------------------- ПРИМЕНЕНИЕ ОВЕРРАЙДОВ --------------------- */
let cases = [];
function applyOverrides() {
  cases = JSON.parse(JSON.stringify(CONFIG.cases));
  const ov = (state.overrides && state.overrides.cases) || {};
  Object.keys(ov).forEach(caseId => {
    const c = cases.find(x => x.id === caseId);
    if (!c) return;
    c.pool.forEach(p => {
      if (typeof ov[caseId][p.skinId] === 'number' && ov[caseId][p.skinId] >= 0) {
        p.chance = ov[caseId][p.skinId];
      }
    });
  });
}

function getSkin(id) { return CONFIG.skins.find(s => s.id === id); }

/* ------------------------------- УТИЛИТЫ ----------------------------- */
function escapeHtml(t) {
  const d = document.createElement('div');
  d.textContent = t == null ? '' : String(t);
  return d.innerHTML;
}
function fmt(n) { return Number(n).toLocaleString('ru-RU'); }
function $(id) { return document.getElementById(id); }

function fallbackSvg(name, rarity) {
  const c = RARITY_COLORS[rarity] || '#00d2ff';
  const svg =
    '<svg xmlns="http://www.w3.org/2000/svg" width="220" height="220" viewBox="0 0 220 220">' +
    '<rect width="220" height="220" rx="16" fill="#0d1119"/>' +
    '<rect x="6" y="6" width="208" height="208" rx="12" fill="none" stroke="' + c + '" stroke-opacity="0.35" stroke-width="2"/>' +
    '<circle cx="110" cy="104" r="58" fill="' + c + '" opacity="0.08"/>' +
    '<path d="M36 112 h98 l10 -12 h34 v16 h-18 l-7 12 h-36 l-9 18 h-20 l7 -18 h-24 z" fill="' + c + '" opacity="0.85"/>' +
    '<text x="110" y="176" text-anchor="middle" fill="#93a0b4" font-family="Arial" font-size="13">' +
    escapeHtml(String(name || '').slice(0, 20)) + '</text></svg>';
  return 'data:image/svg+xml,' + encodeURIComponent(svg);
}

/* глобальный обработчик битых картинок — вместо эмодзи рисуем SVG */
window.imgFail = function (el) {
  el.onerror = null;
  el.src = fallbackSvg(el.dataset.name || '', el.dataset.rarity || '');
};

/* -------------------------------- ЗВУК ------------------------------- */
const Sfx = {
  ctx: null,
  ensure() {
    if (!this.ctx) {
      try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {}
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
    return this.ctx;
  },
  tone(freq, dur, type, gain, delay) {
    if (!state.sound) return;
    const c = this.ensure();
    if (!c) return;
    const t0 = c.currentTime + (delay || 0);
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = type || 'sine';
    o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(gain || 0.06, t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(c.destination);
    o.start(t0); o.stop(t0 + dur + 0.05);
  },
  tick()   { this.tone(2100, 0.035, 'square', 0.028); },
  click()  { this.tone(620, 0.05, 'sine', 0.05); },
  lose()   { this.tone(170, 0.28, 'sawtooth', 0.045); },
  win(big) {
    const notes = big ? [523, 659, 784, 1046] : [440, 554, 659];
    notes.forEach((n, i) => this.tone(n, 0.18, 'triangle', 0.07, i * 0.09));
  },
  level() {
    [392, 523, 659, 784, 1046].forEach((n, i) => this.tone(n, 0.22, 'triangle', 0.08, i * 0.1));
  }
};

/* ------------------------------- ТОСТЫ ------------------------------- */
let toastTimer = null;
function showToast(msg, type) {
  let t = $('toast');
  if (!t) {
    t = document.createElement('div');
    t.id = 'toast';
    document.body.appendChild(t);
  }
  t.textContent = msg;
  t.className = 'toast show ' + (type || 'info');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 2400);
}

/* ----------------------------- КОНФЕТТИ ------------------------------ */
function launchConfetti(count) {
  const conf = $('confetti');
  if (!conf) return;
  const colors = ['#ffcc00', '#00d2ff', '#00ff9d', '#ff4d4d', '#a855f7', '#4b69ff', '#ffd700'];
  for (let i = 0; i < (count || 70); i++) {
    const p = document.createElement('div');
    p.className = 'confetti-piece';
    p.style.left = Math.random() * 100 + 'vw';
    p.style.background = colors[Math.floor(Math.random() * colors.length)];
    p.style.animationDuration = (Math.random() * 1.6 + 1.2) + 's';
    p.style.animationDelay = (Math.random() * 0.5) + 's';
    p.style.width = (Math.random() * 6 + 5) + 'px';
    p.style.height = (Math.random() * 8 + 8) + 'px';
    conf.appendChild(p);
  }
  setTimeout(() => { conf.innerHTML = ''; }, 3400);
}

/* ------------------------------- ШАПКА ------------------------------- */
function renderHeader() {
  const bal = $('balance');
  if (bal) bal.textContent = fmt(state.balance);
  const progress = xpProgress(state.xp);
  state.level = progress.level;
  const lvl = $('lvlNum');
  if (lvl) lvl.textContent = progress.level;
  const bar = $('xpBar');
  if (bar) bar.style.width = progress.percent.toFixed(2) + '%';
  const txt = $('xpText');
  if (txt) txt.textContent = progress.current + '/' + progress.need + ' XP';
}

function showLevelUp(newLevel) {
  Sfx.level();
  launchConfetti(110);
  const ov = $('lvlUp');
  if (!ov) return;
  $('lvlUpNum').textContent = newLevel;
  ov.classList.add('open');
  setTimeout(() => ov.classList.remove('open'), 2600);
}

/* всплывающая плашка +XP у шкалы уровня */
function xpFloat(amount) {
  const chip = document.querySelector('.lvl-chip');
  if (!chip) return;
  const f = document.createElement('span');
  f.className = 'xp-float';
  f.textContent = '+' + amount + ' XP';
  chip.appendChild(f);
  setTimeout(() => f.remove(), 1300);
}

/* единое начисление XP за любое действие и за победы во всех режимах */
function addXp(amount, reason) {
  amount = Math.max(0, Math.round(amount || 0));
  if (!amount) return { leveled: false, newLevel: state.level };
  const before = levelFromXp(state.xp);
  state.xp += amount;
  const progress = xpProgress(state.xp);
  state.level = progress.level;
  renderHeader();
  xpFloat(amount);
  const leveled = state.level > before;
  if (leveled) {
    const token = xpRuntimeToken;
    const reachedLevel = state.level;
    setTimeout(() => {
      if (token === xpRuntimeToken && state.level === reachedLevel) showLevelUp(reachedLevel);
    }, 700);
  }
  return { leveled, newLevel: state.level, reason };
}

/* отменяет отложенные XP-уведомления при смене аккаунта */
function resetXpRuntime() {
  xpRuntimeToken++;
  const levelUp = $('lvlUp');
  if (levelUp) levelUp.classList.remove('open');
  document.querySelectorAll('.xp-float').forEach(el => el.remove());
}

/* ------------------------------- ТАБЫ -------------------------------- */
function initTabs() {
  document.querySelectorAll('.tab').forEach(btn => {
    btn.addEventListener('click', () => {
      Sfx.click();
      document.querySelectorAll('.tab').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
      const page = $('page-' + btn.dataset.tab);
      if (page) page.classList.add('active');
      if (btn.dataset.tab === 'inventory') renderInventory();
      if (btn.dataset.tab === 'cases') renderCases();
      if (btn.dataset.tab === 'upgrade') renderUpgrade();
      if (btn.dataset.tab === 'contract') renderContract();
      if (btn.dataset.tab === 'account') renderAccount();
    });
  });
}

/* ------------------------------ РУЛЕТКА ------------------------------ */
let roulette = { inited: false, rotation: 0, spinning: false, betColor: 'red', history: [] };

function rouletteColorHex(c) {
  return c === 'green' ? '#00ff9d' : c === 'red' ? '#ff4d4d' : '#12161f';
}

function drawWheel() {
  const canvas = $('wheelCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const segs = CONFIG.roulette.segmentColors;
  const cx = canvas.width / 2, cy = canvas.height / 2;
  const R = cx - 16, rIn = 56;
  const slice = (2 * Math.PI) / segs.length;

  /* градиенты создаём один раз — не каждый кадр анимации */
  if (!roulette.grads) {
    const rim = ctx.createLinearGradient(cx - R, cy - R, cx + R, cy + R);
    rim.addColorStop(0, '#263347'); rim.addColorStop(0.5, '#0c1018'); rim.addColorStop(1, '#1f2a3a');
    const red = ctx.createRadialGradient(cx, cy, rIn, cx, cy, R);
    red.addColorStop(0, '#7a1428'); red.addColorStop(1, '#ff3b5c');
    const black = ctx.createRadialGradient(cx, cy, rIn, cx, cy, R);
    black.addColorStop(0, '#05070a'); black.addColorStop(1, '#232b3a');
    const green = ctx.createRadialGradient(cx, cy, rIn, cx, cy, R);
    green.addColorStop(0, '#007a4f'); green.addColorStop(1, '#00ff9d');
    const hub = ctx.createLinearGradient(cx - rIn, cy - rIn, cx + rIn, cy + rIn);
    hub.addColorStop(0, '#1d2838'); hub.addColorStop(1, '#080b11');
    const ptr = ctx.createLinearGradient(cx, 12, cx, 40);
    ptr.addColorStop(0, '#ffe89a'); ptr.addColorStop(1, '#d99e00');
    roulette.grads = { rim, red, black, green, hub, ptr };
  }
  const g = roulette.grads;

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  /* металлический обод */
  ctx.beginPath(); ctx.arc(cx, cy, R + 14, 0, 2 * Math.PI);
  ctx.fillStyle = g.rim; ctx.fill();
  ctx.strokeStyle = 'rgba(0,210,255,0.35)'; ctx.lineWidth = 2; ctx.stroke();
  for (let i = 0; i < 30; i++) {
    const a = i * (2 * Math.PI / 30);
    ctx.beginPath();
    ctx.arc(cx + Math.cos(a) * (R + 7), cy + Math.sin(a) * (R + 7), 1.8, 0, 2 * Math.PI);
    ctx.fillStyle = 'rgba(255,255,255,0.16)'; ctx.fill();
  }

  /* секторы с подписями множителей */
  for (let i = 0; i < segs.length; i++) {
    const a0 = roulette.rotation + i * slice;
    const a1 = a0 + slice;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, R, a0, a1);
    ctx.closePath();
    ctx.fillStyle = g[segs[i]];
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.13)';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    const mid = a0 + slice / 2;
    const tx = cx + Math.cos(mid) * (R - 28);
    const ty = cy + Math.sin(mid) * (R - 28);
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = 'bold 13px Arial';
    ctx.fillStyle = segs[i] === 'green' ? '#042414' : '#ffffff';
    ctx.fillText(segs[i] === 'green' ? 'x14' : 'x2', tx, ty);
    ctx.restore();
  }

  /* хаб с логотипом */
  ctx.beginPath(); ctx.arc(cx, cy, rIn, 0, 2 * Math.PI);
  ctx.fillStyle = g.hub; ctx.fill();
  ctx.strokeStyle = 'rgba(0,210,255,0.5)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.beginPath(); ctx.arc(cx, cy, rIn - 8, 0, 2 * Math.PI);
  ctx.strokeStyle = 'rgba(0,210,255,0.16)'; ctx.lineWidth = 1; ctx.stroke();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#00d2ff'; ctx.font = 'bold 19px Arial';
  ctx.fillText('223', cx, cy - 5);
  ctx.fillStyle = '#8b94a7'; ctx.font = 'bold 9px Arial';
  ctx.fillText('SKINS', cx, cy + 13);

  /* светящийся указатель */
  ctx.save();
  ctx.shadowColor = 'rgba(255,204,0,0.85)'; ctx.shadowBlur = 14;
  ctx.beginPath(); ctx.moveTo(cx, 12); ctx.lineTo(cx - 12, 40); ctx.lineTo(cx + 12, 40); ctx.closePath();
  ctx.fillStyle = g.ptr; ctx.fill();
  ctx.strokeStyle = '#fff8dc'; ctx.lineWidth = 1; ctx.stroke();
  ctx.restore();
}

function segmentUnderPointer() {
  const segs = CONFIG.roulette.segmentColors;
  const slice = (2 * Math.PI) / segs.length;
  let local = (-Math.PI / 2 - roulette.rotation) % (2 * Math.PI);
  if (local < 0) local += 2 * Math.PI;
  return Math.floor(local / slice) % segs.length;
}

function initRoulette() {
  if (roulette.inited || !$('wheelCanvas')) return;
  roulette.inited = true;

  document.querySelectorAll('.bet-chip').forEach(chip => {
    chip.addEventListener('click', () => {
      Sfx.click();
      document.querySelectorAll('.bet-chip').forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      roulette.betColor = chip.dataset.color;
    });
  });

  document.querySelectorAll('.quick').forEach(q => {
    q.addEventListener('click', () => {
      Sfx.click();
      const input = $('betAmount');
      if (!input) return;
      let v = parseInt(input.value, 10) || 0;
      const act = q.dataset.act;
      if (act === 'x2') v *= 2;
      else if (act === 'half') v = Math.max(10, Math.floor(v / 2));
      else if (act === 'max') v = state.balance;
      else if (act === 'clear') v = 10;
      input.value = Math.max(1, Math.min(v, 1000000));
    });
  });

  $('btnSpin').addEventListener('click', spinRoulette);
  renderRouletteStats();
  drawWheel();
}

function spinRoulette() {
  if (roulette.spinning) return;
  const input = $('betAmount');
  const bet = parseInt(input.value, 10);
  if (!bet || bet < 1) { showToast('Введите ставку', 'error'); return; }
  if (bet > state.balance) { showToast('Недостаточно средств', 'error'); return; }

  roulette.spinning = true;
  Sfx.click();
  state.balance -= bet;
  addStakeXp(bet, 'roulette');
  save();

  const wrap = $('wheelWrap');
  if (wrap) wrap.classList.add('spinning');
  const overlay = $('wheelResult');
  if (overlay) overlay.classList.remove('show');

  const segs = CONFIG.roulette.segmentColors;
  /* честный выбор из ВСЕХ секторов: 14 красных, 14 чёрных, 2 зелёных */
  const target = Math.floor(Math.random() * segs.length);
  const slice = (2 * Math.PI) / segs.length;

  const base = -Math.PI / 2 - target * slice - slice / 2;
  const jitter = (Math.random() - 0.5) * slice * 0.7;
  const current = roulette.rotation % (2 * Math.PI);
  const finalRot = base + jitter + Math.ceil((current - base) / (2 * Math.PI) + 5) * 2 * Math.PI;

  const startRot = roulette.rotation;
  const dist = finalRot - startRot;
  const dur = (state.gameSettings && state.gameSettings.rouletteDuration) ? state.gameSettings.rouletteDuration : 8000;
  const t0 = performance.now();
  let lastSeg = segmentUnderPointer();

  function frame(now) {
    const t = Math.min((now - t0) / dur, 1);
    const ease = 1 - Math.pow(1 - t, 4);
    roulette.rotation = startRot + dist * ease;
    drawWheel();
    const seg = segmentUnderPointer();
    if (seg !== lastSeg) { lastSeg = seg; Sfx.tick(); }
    if (t < 1) {
      requestAnimationFrame(frame);
    } else {
      finishRoulette(target, bet);
    }
  }
  requestAnimationFrame(frame);
}

function finishRoulette(index, bet) {
  const segs = CONFIG.roulette.segmentColors;
  const color = segs[index];
  const mult = CONFIG.roulette.multipliers[color];
  const win = color === roulette.betColor ? bet * mult : 0;

  state.stats.spins++;
  if (win > 0) {
    state.balance += win;
    state.stats.wins++;
    state.stats.totalWon += win - bet;
    Sfx.win(color === 'green');
    addPayoutXp(win, 'roulette');
    if (color === 'green') addEventXp(15, 'roulette-green');
    showToast('+' + fmt(win - bet) + ' ₽ (x' + mult + ') • +XP', 'success');
  } else {
    Sfx.lose();
    addEventXp(2, 'roulette-loss');
    showToast('Не повезло. -' + fmt(bet) + ' ₽', 'error');
  }
  roulette.history.unshift(color);
  roulette.history = roulette.history.slice(0, 14);
  save();
  renderRouletteResult(color, mult, win);
  renderHistory();
  renderRouletteStats();

  const overlay = $('wheelResult');
  if (overlay) {
    overlay.className = 'wheel-result ' + (win > 0 ? 'win' : 'lose');
    overlay.textContent = win > 0 ? '+' + fmt(win - bet) + ' ₽' : 'МИМО';
    void overlay.offsetWidth;
    overlay.classList.add('show');
  }
  const wrap = $('wheelWrap');
  if (wrap) wrap.classList.remove('spinning');
  roulette.spinning = false;
}

function renderRouletteStats() {
  const el = $('rouletteStats');
  if (!el) return;
  const s = state.stats.spins, w = state.stats.wins;
  el.innerHTML = 'Спинов: <b>' + s + '</b> • Побед: <b>' + w + '</b> • Винрейт: <b>' +
    (s ? Math.round(w / s * 100) : 0) + '%</b>';
}

function renderRouletteResult(color, mult, win) {
  const res = $('spinResult');
  if (!res) return;
  if (win > 0) {
    res.innerHTML = 'Выпало <b style="color:' + rouletteColorHex(color) + '">' +
      ({red:'КРАСНОЕ',black:'ЧЁРНОЕ',green:'ЗЕЛЁНОЕ'})[color] + '</b> x' + mult +
      ' — выигрыш <b>+' + fmt(win) + '</b>';
  } else {
    res.innerHTML = 'Выпало <b style="color:' + rouletteColorHex(color) + '">' +
      ({red:'КРАСНОЕ',black:'ЧЁРНОЕ',green:'ЗЕЛЁНОЕ'})[color] + '</b> — мимо';
  }
}

function renderHistory() {
  const h = $('spinHistory');
  if (!h) return;
  h.innerHTML = roulette.history.map(c =>
    '<span class="hist-dot ' + c + '"></span>').join('');
}

/* ------------------------------- КЕЙСЫ ------------------------------- */
const ITEM_W = 132;   /* ширина предмета */
const ITEM_GAP = 10;  /* отступ между */
const STEP = ITEM_W + ITEM_GAP;

function casePrice(c, bonus) {
  return bonus ? Math.round(c.price * (1 + CONFIG.bonus.surchargePercent / 100)) : c.price;
}

function adjustedPool(c, bonus) {
  const pool = c.pool.map(p => ({ skinId: p.skinId, chance: p.chance, skin: getSkin(p.skinId) }));
  if (bonus) {
    const low = pool.filter(p => LOW_RARITIES.includes(p.skin.rarity));
    const high = pool.filter(p => !LOW_RARITIES.includes(p.skin.rarity));
    const lowSum = low.reduce((s, p) => s + p.chance, 0);
    const highSum = high.reduce((s, p) => s + p.chance, 0);
    if (lowSum > 0 && highSum > 0) {
      low.forEach(p => { p.chance = Math.max(0.05, p.chance - CONFIG.bonus.shiftPercent * (p.chance / lowSum)); });
      high.forEach(p => { p.chance = p.chance + CONFIG.bonus.shiftPercent * (p.chance / highSum); });
    }
  }
  /* уменьшаем шансы на редкие+ предметы согласно настройке процента побед */
  const wc = (state.gameSettings && typeof state.gameSettings.caseWinChance === 'number')
    ? state.gameSettings.caseWinChance / 100 : 0.4;
  if (wc < 1) {
    const high = pool.filter(p => !LOW_RARITIES.includes(p.skin.rarity));
    const low = pool.filter(p => LOW_RARITIES.includes(p.skin.rarity));
    const highSum = high.reduce((s, p) => s + p.chance, 0);
    const lowSum = low.reduce((s, p) => s + p.chance, 0);
    if (highSum > 0 && lowSum > 0) {
      const targetHigh = highSum * wc;
      const scale = targetHigh / highSum;
      high.forEach(p => { p.chance = Math.max(0.01, p.chance * scale); });
      const newHighSum = high.reduce((s, p) => s + p.chance, 0);
      const added = highSum - newHighSum;
      low.forEach(p => { p.chance = p.chance + added * (p.chance / lowSum); });
    }
  }
  return pool;
}

function weightedPick(pool) {
  const total = pool.reduce((s, p) => s + p.chance, 0);
  let r = Math.random() * total;
  for (const p of pool) { r -= p.chance; if (r <= 0) return p; }
  return pool[pool.length - 1];
}

function renderCases() {
  const grid = $('casesGrid');
  if (!grid) return;
  grid.innerHTML = '';
  cases.forEach(c => {
    const card = document.createElement('div');
    card.className = 'case-card';
    const best = c.pool
      .map(p => ({ s: getSkin(p.skinId), ch: p.chance }))
      .sort((a, b) => b.s.price - a.s.price)[0];
    card.innerHTML =
      '<div class="case-img-wrap" style="--glow:' + RARITY_COLORS[best.s.rarity] + '">' +
        '<img src="' + c.img + '" alt="' + escapeHtml(c.name) + '" data-name="' + escapeHtml(c.name) + '" onerror="imgFail(this)">' +
      '</div>' +
      '<div class="case-info">' +
        '<div class="case-name">' + escapeHtml(c.name) + '</div>' +
        '<div class="case-price">' + fmt(c.price) + ' ₽</div>' +
      '</div>' +
      '<button class="btn btn-primary case-open-btn" data-case="' + c.id + '">ОТКРЫТЬ</button>';
    card.querySelector('.case-open-btn').addEventListener('click', () => openCaseModal(c.id));
    grid.appendChild(card);
  });
}

/* --- модалка кейса --- */
let cm = { case: null, rolling: false, qty: 1 };

function openCaseModal(caseId) {
  const c = cases.find(x => x.id === caseId);
  if (!c) return;
  Sfx.click();
  cm.case = c;
  cm.rolling = false;

  $('cmTitle').textContent = c.name;
  $('cmResult').classList.remove('show');
  $('cmOpen').style.display = '';
  $('cmBonus').checked = false;

  document.querySelectorAll('.qty-btn').forEach(b => b.classList.toggle('active', +b.dataset.q === cm.qty));

  renderContents();
  renderStripsPreview();

  $('caseModal').classList.add('open');
}

function closeCaseModal() {
  if (cm.rolling) return;
  $('caseModal').classList.remove('open');
  cm.case = null;
}

function renderContents() {
  const c = cm.case;
  if (!c) return;
  const bonus = $('cmBonus').checked;
  const pool = adjustedPool(c, bonus);
  const total = pool.reduce((s, p) => s + p.chance, 0);

  $('cmContents').innerHTML = pool
    .slice()
    .sort((a, b) => b.skin.price - a.skin.price)
    .map(p => {
      const pct = (p.chance / total * 100);
      return '<div class="content-item" style="--rc:' + RARITY_COLORS[p.skin.rarity] + '">' +
        '<img src="' + p.skin.img + '" alt="' + escapeHtml(p.skin.name) + '" data-name="' + escapeHtml(p.skin.name) + '" data-rarity="' + escapeHtml(p.skin.rarity) + '" onerror="imgFail(this)">' +
        '<div class="ci-name">' + escapeHtml(p.skin.name) + '</div>' +
        '<div class="ci-rarity">' + escapeHtml(p.skin.rarity) + '</div>' +
        '<div class="ci-chance">' + (pct >= 1 ? pct.toFixed(1) : pct.toFixed(2)) + '%</div>' +
      '</div>';
    })
    .join('');

  $('cmChancesNote').textContent = bonus
    ? 'Бонус активен: +4% к редким'
    : 'Итого 100%';
  const totalPrice = casePrice(c, bonus) * cm.qty;
  $('cmBonusPrice').textContent = 'Цена: ' + fmt(totalPrice) + ' ₽';
  $('cmOpen').textContent = 'ОТКРЫТЬ' + (cm.qty > 1 ? ' ×' + cm.qty : '') + ' — ' + fmt(totalPrice) + ' ₽';
}

function stripItemHtml(skin) {
  return '<div class="strip-item" style="--rc:' + RARITY_COLORS[skin.rarity] + '">' +
    '<img src="' + skin.img + '" alt="' + escapeHtml(skin.name) + '" data-name="' + escapeHtml(skin.name) + '" data-rarity="' + escapeHtml(skin.rarity) + '" onerror="imgFail(this)">' +
    '<div class="si-name">' + escapeHtml(skin.name) + '</div>' +
    '<div class="si-rarity">' + escapeHtml(skin.rarity) + '</div>' +
  '</div>';
}

const STRIP_LEN = 60;
const WIN_INDEX = 52;

function stripWindowHtml(compact) {
  return '<div class="strip-window' + (compact ? ' compact' : '') + '">' +
    '<div class="strip-marker"></div><div class="strip"></div></div>';
}

function renderStripsPreview() {
  const c = cm.case;
  if (!c) return;
  const pool = adjustedPool(c, false);
  const compact = cm.qty >= 4;
  const stack = $('cmStrips');
  stack.innerHTML = '';
  for (let i = 0; i < cm.qty; i++) stack.insertAdjacentHTML('beforeend', stripWindowHtml(compact));
  stack.querySelectorAll('.strip').forEach(track => {
    track.style.transition = 'none';
    track.style.transform = 'translateX(0)';
    let html = '';
    for (let i = 0; i < STRIP_LEN; i++) html += stripItemHtml(weightedPick(pool).skin);
    track.innerHTML = html;
  });
}

function animateStrip(track, winIndex, winX, duration, withTick) {
  return new Promise(resolve => {
    const t0 = performance.now();
    let lastCell = -1;
    function frame(now) {
      const t = Math.min((now - t0) / duration, 1);
      const e = 1 - Math.pow(1 - t, 5); /* easeOutQuint — плавный хвост */
      const x = winX * e;
      track.style.transform = 'translateX(' + (-x) + 'px)';
      if (withTick) {
        const cell = Math.floor(x / STEP);
        if (cell !== lastCell) { lastCell = cell; Sfx.tick(); }
      }
      if (t < 1) requestAnimationFrame(frame);
      else resolve();
    }
    requestAnimationFrame(frame);
  });
}

function grantXpMulti(skins) {
  const gain = skins.reduce((s, sk) => s + (CONFIG.xpByRarity[sk.rarity] || 10), 0);
  return Object.assign({ gain }, addEventXp(gain, 'case-drop'));
}

function setQty(q) {
  if (cm.rolling) return;
  cm.qty = q;
  document.querySelectorAll('.qty-btn').forEach(b => b.classList.toggle('active', +b.dataset.q === q));
  const c = cm.case;
  if (c) {
    const bonus = $('cmBonus').checked;
    const totalPrice = casePrice(c, bonus) * q;
    $('cmOpen').textContent = 'ОТКРЫТЬ' + (q > 1 ? ' ×' + cm.qty : '') + ' — ' + fmt(totalPrice) + ' ₽';
    renderStripsPreview();
  }
}

function renderCaseResult(wins, xpTotal, roundWon) {
  const grid = $('cmResGrid');
  const sorted = wins.slice().sort((a, b) => b.price - a.price);
  grid.className = 'result-grid' + (wins.length === 1 ? ' single' : '');
  grid.innerHTML = sorted.map(s =>
    '<div class="rg-item" style="--rc:' + RARITY_COLORS[s.rarity] + '">' +
      '<img src="' + s.img + '" alt="' + escapeHtml(s.name) + '" data-name="' + escapeHtml(s.name) + '" data-rarity="' + escapeHtml(s.rarity) + '" onerror="imgFail(this)">' +
      '<div class="rg-name">' + escapeHtml(s.name) + '</div>' +
      '<div class="rg-rarity">' + escapeHtml(s.rarity) + '</div>' +
    '</div>'
  ).join('');
  $('cmResXp').textContent = '+' + xpTotal + ' XP';
  const res = $('cmResult');
  const wonEl = res.querySelector('.cm-res-won');
  if (wonEl) {
    wonEl.textContent = roundWon > 0
      ? 'Выигрыш этого прокрута: +' + fmt(roundWon) + ' ₽'
      : 'Выигрыша нет';
    wonEl.style.color = roundWon > 0 ? varGet('--gold', '#ffcc00') : varGet('--muted', '#8b94a7');
  }
  const totalEl = res.querySelector('.cm-res-total');
  if (totalEl) totalEl.textContent = 'Общий выигрыш с кейсов: ' + fmt(state.stats.caseWon) + ' ₽';
  res.classList.add('show');
}

async function rollCase() {
  const c = cm.case;
  if (!c || cm.rolling) return;
  const bonus = $('cmBonus').checked;
  const qty = cm.qty;
  const price = casePrice(c, bonus) * qty;

  if (price > state.balance) {
    showToast('Недостаточно средств (нужно ' + fmt(price) + ' ₽)', 'error');
    return;
  }

  cm.rolling = true;
  Sfx.click();
  state.balance -= price;
  addStakeXp(price, 'case');
  save();

  const pool = adjustedPool(c, bonus);
  const compact = qty >= 4;

  /* N лент, у каждой свой победитель */
  const stack = $('cmStrips');
  stack.innerHTML = '';
  const wins = [];
  for (let i = 0; i < qty; i++) {
    wins.push(weightedPick(pool).skin);
    stack.insertAdjacentHTML('beforeend', stripWindowHtml(compact));
  }

  const winW = stack.querySelector('.strip-window').clientWidth;
  const tracks = [];
  stack.querySelectorAll('.strip').forEach((track, i) => {
    track.style.transition = 'none';
    track.style.transform = 'translateX(0)';
    let html = '';
    for (let j = 0; j < STRIP_LEN; j++) {
      html += stripItemHtml(j === WIN_INDEX ? wins[i] : weightedPick(pool).skin);
    }
    track.innerHTML = html;
    tracks.push(track);
  });

  $('cmOpen').disabled = true;
  $('cmOpen').textContent = 'ОТКРЫТИЕ...';
  $('cmResult').classList.remove('show');

  const animations = tracks.map((track, i) => {
    const winX = WIN_INDEX * STEP - winW / 2 + ITEM_W / 2
      + (Math.random() - 0.5) * (ITEM_W * 0.4);
    return animateStrip(track, WIN_INDEX, winX, 6000 + i * 400, i === 0);
  });

  await new Promise(r => setTimeout(r, 60));
  await Promise.all(animations);

  /* подсветка победителей */
  tracks.forEach(track => {
    track.querySelectorAll('.strip-item')[WIN_INDEX].classList.add('win');
  });

  /* выдача */
  const now = Date.now();
  let roundWon = 0;
  wins.forEach(skin => {
    state.inventory.push({ uid: now + '_' + Math.floor(Math.random() * 1e6), skinId: skin.id, at: now });
    state.stats.opens++;
    if (!LOW_RARITIES.includes(skin.rarity)) roundWon += skin.price;
  });
  state.stats.caseWon += roundWon;
  const bestBefore = state.stats.bestDrop ? (getSkin(state.stats.bestDrop.skinId) || { price: 0 }).price : 0;
  const bestNow = wins.reduce((m, s) => (s.price > m.price ? s : m), wins[0]);
  if (bestNow.price > bestBefore) state.stats.bestDrop = { skinId: bestNow.id, at: now };

  const xpRes = grantXpMulti(wins);
  save();

  /* результат */
  renderCaseResult(wins, xpRes.gain, roundWon);

  const hasEpicPlus = wins.some(s => ['Эпический', 'Легендарный', 'Мифический'].includes(s.rarity));
  const hasTop = wins.some(s => ['Легендарный', 'Мифический'].includes(s.rarity));
  if (hasEpicPlus) launchConfetti(hasTop ? 130 : 70 + qty * 5);
  Sfx.win(hasTop);
  /* повышение уровня уже показывает addXp */

  cm.rolling = false;
  $('cmOpen').disabled = false;
  $('cmOpen').textContent = 'ОТКРЫТЬ ЕЩЁ ×' + qty + ' — ' + fmt(price) + ' ₽';
  save();
}

/* ------------------------------ ИНВЕНТАРЬ ---------------------------- */
function renderInventory() {
  const grid = $('inventoryGrid');
  if (!grid) return;
  const items = state.inventory
    .map(it => ({ it, skin: getSkin(it.skinId) }))
    .filter(x => x.skin)
    .sort((a, b) => b.skin.price - a.skin.price);

  const stats = $('invStats');
  if (stats) {
    const bd = state.stats.bestDrop ? getSkin(state.stats.bestDrop.skinId) : null;
    stats.innerHTML =
      'Открыто кейсов: <b>' + state.stats.opens + '</b> &nbsp;•&nbsp; ' +
      'Спинов: <b>' + state.stats.spins + '</b> &nbsp;•&nbsp; ' +
      'Лучший дроп: <b style="color:' + (bd ? RARITY_COLORS[bd.rarity] : '#8fa3b8') + '">' +
      (bd ? escapeHtml(bd.name) : '—') + '</b>';
  }

  if (!items.length) {
    grid.innerHTML = '<div class="empty-state">Инвентарь пуст. Открой кейс во вкладке «Кейсы».</div>';
    const t = $('invTotal');
    if (t) t.textContent = '';
    return;
  }

  grid.innerHTML = items.map(x =>
    '<div class="item-card" style="--rc:' + RARITY_COLORS[x.skin.rarity] + '">' +
      '<img src="' + x.skin.img + '" alt="' + escapeHtml(x.skin.name) + '" data-name="' + escapeHtml(x.skin.name) + '" data-rarity="' + escapeHtml(x.skin.rarity) + '" onerror="imgFail(this)">' +
      '<div class="item-name">' + escapeHtml(x.skin.name) + '</div>' +
      '<div class="item-rarity" style="color:' + RARITY_COLORS[x.skin.rarity] + '">' + escapeHtml(x.skin.rarity) + '</div>' +
      '<div class="item-bottom">' +
        '<span class="item-price">' + fmt(x.skin.price) + '</span>' +
        '<button class="btn btn-sell" data-uid="' + x.it.uid + '">Продать</button>' +
      '</div>' +
    '</div>'
  ).join('');

  grid.querySelectorAll('.btn-sell').forEach(b => {
    b.addEventListener('click', () => sellItem(b.dataset.uid));
  });

  const total = items.reduce((s, x) => s + x.skin.price, 0);
  const t = $('invTotal');
  if (t) t.innerHTML = 'Всего предметов: <b>' + items.length + '</b> • Общая стоимость: <b>' + fmt(total) + ' ₽</b>';
}

function sellItem(uid) {
  const idx = state.inventory.findIndex(i => String(i.uid) === String(uid));
  if (idx === -1) return;
  const skin = getSkin(state.inventory[idx].skinId);
  if (!skin) return;
  state.inventory.splice(idx, 1);
  state.balance += skin.price;
  Sfx.click();
  addPayoutXp(skin.price, 'sell');
  save();
  renderInventory();
  showToast('Продано: ' + skin.name + ' (+' + fmt(skin.price) + ' ₽)', 'success');
}

/* ------------------------------- НОВОСТИ ----------------------------- */
function renderNews() {
  document.querySelectorAll('.news-feed').forEach(feed => {
    feed.innerHTML = CONFIG.news.map(n =>
      '<article class="news-item">' +
        '<div class="news-head">' +
          '<span class="news-tag">' + escapeHtml(n.tag) + '</span>' +
          '<span class="news-version">v' + escapeHtml(n.version) + '</span>' +
          '<span class="news-date">' + escapeHtml(n.date) + '</span>' +
        '</div>' +
        '<h3 class="news-title">' + escapeHtml(n.title) + '</h3>' +
        '<p class="news-text">' + escapeHtml(n.text) + '</p>' +
      '</article>'
    ).join('');
  });
}

/* ----------------------------- ПОПОЛНЕНИЕ ---------------------------- */
/* ----------------------------- ПОПОЛНЕНИЕ ----------------------------- */
const dep = { method: 'card', paying: false, amount: 0, timer: null };

function depMethodInfo(method) {
  if (method === 'sbp') return {
    text: 'Укажите номер телефона, привязанный к СБП. После подтверждения откроется приложение банка.',
    ph: '+7 999 000-00-00', input: true
  };
  if (method === 'yoomoney') return {
    text: 'Введите номер кошелька ЮMoney или телефон для входа.',
    ph: '4100 1111 2222 333', input: true
  };
  if (method === 'webmoney') return {
    text: 'Введите номер кошелька WebMoney (R… или Z…).',
    ph: 'R123456789012', input: true
  };
  if (method === 'crypto') return {
    text: 'Адрес для перевода USDT (TRC20) — демо-адрес, реальные средства не требуются.',
    ph: 'TQ7xDemo9pK2vN4mB6sY8wL1cA3', input: true, readonly: true
  };
  return { text: '', ph: '', input: false };
}

function renderDepMethod() {
  document.querySelectorAll('.pay-method').forEach(b =>
    b.classList.toggle('active', b.dataset.method === dep.method));
  const card = $('payCardForm');
  const alt = $('payAlt');
  if (card) card.style.display = dep.method === 'card' ? '' : 'none';
  if (!alt) return;
  const info = depMethodInfo(dep.method);
  alt.style.display = dep.method === 'card' ? 'none' : '';
  $('payAltInfo').textContent = info.text;
  const inp = $('payAltInput');
  inp.style.display = info.input ? '' : 'none';
  inp.placeholder = info.ph;
  inp.readOnly = !!info.readonly;
  inp.value = info.readonly ? info.ph : '';
}

function updateDepPayBtn() {
  const n = parseInt($('depAmount').value, 10) || 0;
  const btn = $('depOk');
  if (btn) btn.textContent = n > 0 ? 'ОПЛАТИТЬ ' + fmt(n) + ' ₽' : 'ОПЛАТИТЬ';
}

function depValidate(n) {
  if (!n || n < 1) { showToast('Введите сумму пополнения', 'error'); return false; }
  if (n > 1000000) { showToast('Максимум — 1 000 000 ₽', 'error'); return false; }
  if (dep.method === 'card') {
    if ($('cardNumber').value.replace(/\D/g, '').length !== 16) {
      showToast('Введите 16 цифр номера карты', 'error'); return false;
    }
    const exp = $('cardExp').value;
    if (!/^\d{2}\/\d{2}$/.test(exp)) {
      showToast('Срок действия в формате ММ/ГГ', 'error'); return false;
    }
    const mm = parseInt(exp.slice(0, 2), 10);
    if (mm < 1 || mm > 12) { showToast('Неверный месяц', 'error'); return false; }
    if ($('cardCvv').value.length < 3) { showToast('Введите CVV (3 цифры)', 'error'); return false; }
    if (!$('cardName').value.trim()) { showToast('Укажите имя владельца карты', 'error'); return false; }
  } else {
    const info = depMethodInfo(dep.method);
    if (info.input && !info.readonly && !$('payAltInput').value.trim()) {
      showToast('Заполните поле платёжной системы', 'error'); return false;
    }
  }
  return true;
}

function startDepPayment() {
  if (dep.paying) return;
  const n = parseInt($('depAmount').value, 10);
  if (!depValidate(n)) return;

  Sfx.click();
  dep.paying = true;
  dep.amount = n;

  /* случайное ожидание от 10 до 20 секунд */
  const total = 10 + Math.floor(Math.random() * 11);
  const started = performance.now();

  $('depBody').style.display = 'none';
  $('depProcessing').style.display = 'flex';
  $('procLeft').textContent = String(total);
  $('procBar').style.width = '0%';
  $('procStatus').textContent = 'Проверяем платёж...';

  dep.timer = setInterval(() => {
    const elapsed = (performance.now() - started) / 1000;
    const left = Math.max(0, Math.ceil(total - elapsed));
    $('procLeft').textContent = String(left);
    $('procBar').style.width = Math.min(100, elapsed / total * 100) + '%';
    if (left <= 5 && left > 0) $('procStatus').textContent = 'Почти готово...';
  }, 200);

  setTimeout(() => {
    if (dep.timer) { clearInterval(dep.timer); dep.timer = null; }
    state.balance += n;
    addEventXp(5, 'deposit');
    save();

    dep.paying = false;
    $('depModal').classList.remove('open');
    $('depBody').style.display = '';
    $('depProcessing').style.display = 'none';

    Sfx.win(true);
    launchConfetti(45);
    showToast('Баланс пополнен на ' + fmt(n) + ' ₽', 'success');
  }, total * 1000);
}

function initDeposit() {
  const modal = $('depModal');
  if (!modal) return;

  $('btnDeposit').addEventListener('click', () => {
    if (dep.paying) return;
    Sfx.click();
    dep.method = 'card';
    $('depAmount').value = '';
    ['cardNumber', 'cardExp', 'cardCvv', 'cardName'].forEach(id => { if ($(id)) $(id).value = ''; });
    renderDepMethod();
    updateDepPayBtn();
    modal.classList.add('open');
    setTimeout(() => $('depAmount').focus(), 60);
  });

  const close = () => { if (!dep.paying) modal.classList.remove('open'); };
  $('depClose').addEventListener('click', close);
  modal.addEventListener('click', e => { if (e.target === modal) close(); });

  $('depAmount').addEventListener('input', updateDepPayBtn);
  document.querySelectorAll('.dep-quick').forEach(b => {
    b.addEventListener('click', () => {
      Sfx.click();
      $('depAmount').value = b.dataset.v;
      updateDepPayBtn();
    });
  });

  document.querySelectorAll('.pay-method').forEach(b => {
    b.addEventListener('click', () => {
      if (dep.paying) return;
      Sfx.click();
      dep.method = b.dataset.method;
      renderDepMethod();
    });
  });

  const cardNumber = $('cardNumber');
  if (cardNumber) cardNumber.addEventListener('input', () => {
    const v = cardNumber.value.replace(/\D/g, '').slice(0, 16);
    cardNumber.value = v.replace(/(.{4})/g, '$1 ').trim();
  });
  const cardExp = $('cardExp');
  if (cardExp) cardExp.addEventListener('input', () => {
    let v = cardExp.value.replace(/\D/g, '').slice(0, 4);
    if (v.length >= 3) v = v.slice(0, 2) + '/' + v.slice(2);
    cardExp.value = v;
  });
  const cardCvv = $('cardCvv');
  if (cardCvv) cardCvv.addEventListener('input', () => {
    cardCvv.value = cardCvv.value.replace(/\D/g, '').slice(0, 3);
  });

  $('depTestCard').addEventListener('click', () => {
    $('cardNumber').value = '4242 4242 4242 4242';
    $('cardExp').value = '12/28';
    $('cardCvv').value = '123';
    $('cardName').value = 'TEST USER';
    Sfx.click();
    showToast('Тестовые данные подставлены', 'info');
  });

  $('depOk').addEventListener('click', startDepPayment);
}

/* ---------------------------- АДМИН-ПАНЕЛЬ --------------------------- */
function initAdmin() {
  const modal = $('adminModal');
  if (!modal) return;

  $('btnAdmin').addEventListener('click', () => {
    Sfx.click();
    if (adminUnlocked) showAdminPanel();
    else {
      $('admLock').style.display = '';
      $('admPanel').style.display = 'none';
      $('admPassInput').value = '';
      modal.classList.add('open');
      setTimeout(() => $('admPassInput').focus(), 60);
    }
  });

  $('admClose').addEventListener('click', () => modal.classList.remove('open'));
  modal.addEventListener('click', e => { if (e.target === modal && !cm.rolling) modal.classList.remove('open'); });

  const tryUnlock = () => {
    if ($('admPassInput').value === CONFIG.adminPass) {
      adminUnlocked = true;
      showAdminPanel();
      showToast('Доступ разрешён', 'success');
    } else {
      showToast('Неверный пароль', 'error');
    }
  };
  $('admUnlock').addEventListener('click', tryUnlock);
  $('admPassInput').addEventListener('keydown', e => { if (e.key === 'Enter') tryUnlock(); });

  $('admCaseSel').addEventListener('change', renderAdminPool);
  $('admSaveChances').addEventListener('click', saveAdminChances);
  $('admResetChances').addEventListener('click', () => {
    const id = $('admCaseSel').value;
    if (state.overrides.cases[id]) { delete state.overrides.cases[id]; save(); applyOverrides(); renderAdminPool(); renderCases(); showToast('Шансы сброшены', 'success'); }
  });
  $('admAddBtn').addEventListener('click', () => {
    const n = parseInt($('admAddAmount').value, 10);
    if (!n) { showToast('Введите сумму', 'error'); return; }
    state.balance = Math.max(0, state.balance + n);
    save();
    showToast('Баланс изменён: ' + fmt(state.balance), 'success');
  });
  $('admResetInv').addEventListener('click', () => {
    state.inventory = [];
    save();
    renderInventory();
    showToast('Инвентарь очищен', 'success');
  });
  $('admFullReset').addEventListener('click', () => {
    state = defaultState();
    resetXpRuntime();
    resetBonanzaRuntime();
    resetOlympusRuntime();
    resetHotCoinsRuntime();
    applyOverrides();
    save();
    renderCases();
    renderInventory();
    renderHistory();
    showToast('Все данные сброшены', 'success');
    modal.classList.remove('open');
  });
  initAdminSettings();
}

function showAdminPanel() {
  $('admLock').style.display = 'none';
  $('admPanel').style.display = '';
  $('adminModal').classList.add('open');
  const sel = $('admCaseSel');
  sel.innerHTML = cases.map(c => '<option value="' + c.id + '">' + escapeHtml(c.name) + ' (' + fmt(c.price) + ' ₽)</option>').join('');
  renderAdminPool();
  renderAdminUsers();
  renderAdminSettings();
}

function renderAdminPool() {
  const c = cases.find(x => x.id === $('admCaseSel').value);
  if (!c) return;
  const rows = c.pool.map(p => {
    const s = getSkin(p.skinId);
    return '<div class="adm-row">' +
      '<span class="adm-skin" style="color:' + RARITY_COLORS[s.rarity] + '">' + escapeHtml(s.name) + '</span>' +
      '<input type="number" step="0.1" min="0" max="100" value="' + p.chance + '" data-skin="' + p.skinId + '">' +
      '<span class="adm-pct">%</span>' +
    '</div>';
  }).join('');
  const sum = c.pool.reduce((s, p) => s + p.chance, 0);
  $('admPoolRows').innerHTML = rows +
    '<div class="adm-sum">Сумма шансов: <b id="admSumVal">' + sum.toFixed(1) + '%</b> <span>(если не 100% — вероятности пересчитаются пропорционально)</span></div>';
}

function saveAdminChances() {
  const caseId = $('admCaseSel').value;
  const c = cases.find(x => x.id === caseId);
  if (!c) return;
  const vals = {};
  let valid = true;
  $('admPoolRows').querySelectorAll('input[data-skin]').forEach(inp => {
    const v = parseFloat(inp.value);
    if (isNaN(v) || v < 0) valid = false;
    vals[inp.dataset.skin] = v;
  });
  if (!valid) { showToast('Проверьте значения шансов', 'error'); return; }
  state.overrides.cases[caseId] = vals;
  save();
  applyOverrides();
  renderCases();
  showToast('Шансы кейса «' + c.name + '» сохранены', 'success');
}

/* ------------------------ АДМИН: БАЗА ПОЛЬЗОВАТЕЛЕЙ ----------------------- */
function renderAdminUsers() {
  const box = $('admUsersList');
  if (!box) return;
  if (!db.users.length) { box.innerHTML = '<div class="adm-empty">Пользователей нет</div>'; return; }
  const rows = db.users.map(u => {
    const reg = u.createdAt ? new Date(u.createdAt).toLocaleString() : '—';
    return '<div class="adm-row">' +
      '<span class="adm-skin">' + escapeHtml(u.login) + '</span>' +
      '<span class="adm-skin" style="opacity:.7">' + escapeHtml(u.email || '—') + '</span>' +
      '<span class="adm-pct">LVL ' + (u.level || 1) + ' · баланс ' + fmt(u.balance || 0) + ' ₽</span>' +
      '<span class="adm-pct" style="font-size:11px">' + reg + '</span>' +
      '<div class="adm-actions" style="display:flex;gap:6px;margin-top:6px">' +
      '<input type="number" id="admUbal_' + u.id + '" min="0" step="10" placeholder="баланс">' +
      '<button class="btn btn-primary" data-act="setbal" data-id="' + u.id + '">Выдать</button>' +
      '<button class="btn-danger" data-act="del" data-id="' + u.id + '">Удалить</button>' +
      '</div>' +
      '</div>';
  }).join('');
  box.innerHTML = rows;
  box.querySelectorAll('[data-act="setbal"]').forEach(b => {
    b.addEventListener('click', () => {
      const id = b.dataset.id;
      const n = parseInt($('admUbal_' + id).value, 10);
      if (!n) { showToast('Введите сумму', 'error'); return; }
      const u = db.users.find(x => x.id === id);
      if (u) { u.balance = Math.max(0, n); saveDb(); renderAdminUsers(); showToast('Баланс обновлён', 'success'); }
    });
  });
  box.querySelectorAll('[data-act="del"]').forEach(b => {
    b.addEventListener('click', () => {
      const id = b.dataset.id;
      if (!confirm('Удалить пользователя из базы?')) return;
      db.users = db.users.filter(x => x.id !== id);
      if (currentUser && currentUser.id === id) { currentUser = null; localStorage.removeItem(SESSION_KEY); location.reload(); }
      saveDb(); renderAdminUsers(); showToast('Пользователь удалён', 'success');
    });
  });
}

/* ------------------------- АДМИН: НАСТРОЙКИ ИГР ------------------------- */
function renderAdminSettings() {
  const gs = state.gameSettings || {};
  $('olBonusPriceMult').value = gs.olBonusPriceMult || 100;
  $('sbBonusPriceMult').value = gs.sbBonusPriceMult || 100;
  $('sbScatterChance').value = (gs.sbScatterChance || 2.2).toFixed(1);
  $('rouletteSpeed').value = Math.round((gs.rouletteDuration || 8000) / 1000);
  $('olScatterChance').value = (gs.olScatterChance || 4.5).toFixed(1);
  $('caseWinChance').value = gs.caseWinChance || 40;
}

function initAdminSettings() {
  $('admSetOlBonusPrice').addEventListener('click', () => {
    const v = parseInt($('olBonusPriceMult').value, 10);
    if (!v || v < 10) { showToast('Введите корректный множитель', 'error'); return; }
    state.gameSettings = state.gameSettings || {};
    state.gameSettings.olBonusPriceMult = v;
    save(); saveDb();
    renderAdminSettings();
    showToast('Цена бонуса Олимпа сохранена', 'success');
  });
  $('admSetSbBonusPrice').addEventListener('click', () => {
    const v = parseInt($('sbBonusPriceMult').value, 10);
    if (!v || v < 10) { showToast('Введите корректный множитель', 'error'); return; }
    state.gameSettings = state.gameSettings || {};
    state.gameSettings.sbBonusPriceMult = v;
    save(); saveDb();
    renderAdminSettings();
    showToast('Цена бонуса Sweet Bonanza сохранена', 'success');
  });
  $('admSetSbScatter').addEventListener('click', () => {
    const v = parseFloat($('sbScatterChance').value);
    if (isNaN(v) || v < 0 || v > 20) { showToast('Введите процент 0–20', 'error'); return; }
    state.gameSettings = state.gameSettings || {};
    state.gameSettings.sbScatterChance = v;
    save(); saveDb();
    renderAdminSettings();
    showToast('Шанс леденца Sweet Bonanza сохранён: ' + v + '%', 'success');
  });
  $('admSetRouletteSpeed').addEventListener('click', () => {
    const v = parseInt($('rouletteSpeed').value, 10);
    if (!v || v < 2) { showToast('Введите секунды (минимум 2)', 'error'); return; }
    state.gameSettings = state.gameSettings || {};
    state.gameSettings.rouletteDuration = v * 1000;
    save(); saveDb();
    renderAdminSettings();
    showToast('Скорость рулетки сохранена: ' + v + ' сек', 'success');
  });
  $('admSetOlScatter').addEventListener('click', () => {
    const v = parseFloat($('olScatterChance').value);
    if (isNaN(v) || v < 0 || v > 50) { showToast('Введите процент 0–50', 'error'); return; }
    state.gameSettings = state.gameSettings || {};
    state.gameSettings.olScatterChance = v;
    save(); saveDb();
    renderAdminSettings();
    showToast('Шанс скэттера сохранён: ' + v + '%', 'success');
  });
  $('admSetCaseWinChance').addEventListener('click', () => {
    const v = parseInt($('caseWinChance').value, 10);
    if (isNaN(v) || v < 0 || v > 100) { showToast('Введите процент 0–100', 'error'); return; }
    state.gameSettings = state.gameSettings || {};
    state.gameSettings.caseWinChance = v;
    save(); saveDb();
    renderAdminSettings();
    showToast('Шанс победы в кейсах сохранён: ' + v + '%', 'success');
  });
}

/* ------------------------------- КНОПКИ ------------------------------ */
const ICON_SOUND_ON = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" fill="currentColor" stroke="none"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.5 5.5a9 9 0 0 1 0 13"/></svg>';
const ICON_SOUND_OFF = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" fill="currentColor" stroke="none"/><line x1="15" y1="9" x2="21" y2="15"/><line x1="21" y1="9" x2="15" y2="15"/></svg>';

function initButtons() {
  const snd = $('btnSound');
  if (snd) {
    const paint = () => { snd.innerHTML = state.sound ? ICON_SOUND_ON : ICON_SOUND_OFF; };
    paint();
    snd.addEventListener('click', () => {
      state.sound = !state.sound;
      paint();
      save();
      Sfx.click();
    });
  }
  const cmClose = $('cmClose');
  if (cmClose) cmClose.addEventListener('click', closeCaseModal);
  const cmModal = $('caseModal');
  if (cmModal) cmModal.addEventListener('click', e => { if (e.target === cmModal) closeCaseModal(); });
  const cmOpen = $('cmOpen');
  if (cmOpen) cmOpen.addEventListener('click', rollCase);
  const cmBonus = $('cmBonus');
  if (cmBonus) cmBonus.addEventListener('change', () => { Sfx.click(); renderContents(); });
  document.querySelectorAll('.qty-btn').forEach(b => {
    b.addEventListener('click', () => { Sfx.click(); setQty(+b.dataset.q); });
  });
}

/* ------------------------------ АПГРЕЙД ------------------------------ */
let up = { sel: new Set(), target: null, spinning: false };

function upChance(stake, target) {
  return Math.min(0.85, Math.max(0.01, (stake * 0.95) / target.price));
}

function upStake() {
  let s = 0;
  state.inventory.forEach(it => {
    if (up.sel.has(String(it.uid))) {
      const sk = getSkin(it.skinId);
      if (sk) s += sk.price;
    }
  });
  const money = parseInt(($('upMoney') || {}).value, 10);
  return s + Math.max(0, money || 0);
}

/* современное кольцо апгрейда: SVG-дуги шанса, тики и светящийся маркер */
const UP_RING_C = 2 * Math.PI * 100; /* circumference при r = 100 в viewBox 240 */

function upBuildTicks() {
  const g = $('upTicks');
  if (!g || g.childNodes.length) return;
  let s = '';
  const N = 60;
  for (let i = 0; i < N; i++) {
    const a = (i / N) * 360;
    const major = i % 5 === 0;
    const r1 = major ? 76 : 84;
    s += '<line x1="120" y1="' + (120 - r1) + '" x2="120" y2="' + (120 - 92) +
         '" transform="rotate(' + a + ' 120 120)" stroke="' + (major ? 'rgba(255,255,255,.22)' : 'rgba(255,255,255,.09)') +
         '" stroke-width="' + (major ? 2 : 1.2) + '" stroke-linecap="round"/>';
  }
  g.innerHTML = s;
}

function drawUpWheel(angle, chance) {
  const ch = Math.max(0, Math.min(1, chance || 0));
  const rotor = $('upRotor');
  const win = $('upRingWin');
  const lose = $('upRingLose');

  if (win) {
    win.style.strokeDashoffset = String(UP_RING_C * (1 - ch));
    win.style.opacity = ch > 0.002 ? '1' : '0';
  }
  if (lose) {
    lose.style.strokeDashoffset = String(UP_RING_C * ch);
    lose.style.opacity = ch < 0.998 ? '1' : '0';
    lose.style.transform = 'rotate(' + (ch * 360) + 'deg)';
  }
  /* угол из логики игры (0 — вправо) → поворот маркёра (0 — вверх) */
  if (rotor && angle != null) {
    rotor.style.transform = 'rotate(' + (angle * 180 / Math.PI + 90) + 'deg)';
  }
}

function renderUpgrade() {
  const invBox = $('upInv');
  const tgtBox = $('upTargets');
  if (!invBox || !tgtBox) return;

  /* чистим выделение исчезнувших предметов */
  const alive = new Set(state.inventory.map(it => String(it.uid)));
  up.sel.forEach(uid => { if (!alive.has(uid)) up.sel.delete(uid); });

  const items = state.inventory
    .map(it => ({ it, skin: getSkin(it.skinId) }))
    .filter(x => x.skin)
    .sort((a, b) => b.skin.price - a.skin.price);

  invBox.innerHTML = items.length
    ? items.map(x =>
        '<div class="up-item' + (up.sel.has(String(x.it.uid)) ? ' sel' : '') + '" data-uid="' + x.it.uid + '" style="--rc:' + RARITY_COLORS[x.skin.rarity] + '">' +
          '<img src="' + x.skin.img + '" alt="' + escapeHtml(x.skin.name) + '" data-name="' + escapeHtml(x.skin.name) + '" data-rarity="' + escapeHtml(x.skin.rarity) + '" onerror="imgFail(this)">' +
          '<div class="ui-name">' + escapeHtml(x.skin.name) + '</div>' +
          '<div class="ui-price">' + fmt(x.skin.price) + ' ₽</div>' +
        '</div>'
      ).join('')
    : '<div class="empty-state" style="grid-column:1/-1;padding:26px">Инвентарь пуст — открой кейсы или купи предмет.</div>';

  invBox.querySelectorAll('.up-item').forEach(el => {
    el.addEventListener('click', () => {
      const uid = el.dataset.uid;
      if (up.sel.has(uid)) up.sel.delete(uid); else up.sel.add(uid);
      Sfx.click();
      renderUpgrade();
    });
  });

  const targets = CONFIG.skins.slice().sort((a, b) => a.price - b.price);
  tgtBox.innerHTML = targets.map(s =>
    '<div class="up-item' + (up.target === s.id ? ' sel' : '') + '" data-skin="' + s.id + '" style="--rc:' + RARITY_COLORS[s.rarity] + '">' +
      '<img src="' + s.img + '" alt="' + escapeHtml(s.name) + '" data-name="' + escapeHtml(s.name) + '" data-rarity="' + escapeHtml(s.rarity) + '" onerror="imgFail(this)">' +
      '<div class="ui-name">' + escapeHtml(s.name) + '</div>' +
      '<div class="ui-price">' + fmt(s.price) + ' ₽</div>' +
    '</div>'
  ).join('');

  tgtBox.querySelectorAll('.up-item').forEach(el => {
    el.addEventListener('click', () => {
      up.target = el.dataset.skin;
      Sfx.click();
      renderUpgrade();
    });
  });

  updateUpgradeUI();
}

function updateUpgradeUI() {
  const stake = upStake();
  const t = up.target ? getSkin(up.target) : null;
  const chanceEl = $('upChance');
  const multEl = $('upMult');
  const noteEl = $('upNote');
  const thumbEl = $('upThumb');
  const btn = $('upBtn');
  const stakeInfo = $('upStakeInfo');
  if (!chanceEl) return;

  stakeInfo.innerHTML = 'Ставка: <b>' + fmt(stake) + ' ₽</b>' +
    (up.sel.size ? ' • предметов: ' + up.sel.size : '');

  if (!t || stake <= 0 || stake >= t.price) {
    drawUpWheel(-Math.PI / 2, 0);
    chanceEl.textContent = '—';
    chanceEl.style.color = 'var(--muted)';
    if (multEl) multEl.innerHTML = '';
    if (thumbEl) thumbEl.classList.remove('has');
    if (noteEl) noteEl.textContent = !t
      ? 'Выбери цель справа'
      : (stake >= t.price ? 'Цель должна быть дороже ставки' : 'Ставка 0 ₽ — выбери предметы слева или добавь ₽');
    if (btn) btn.disabled = true;
    return;
  }

  const ch = upChance(stake, t);
  drawUpWheel(-Math.PI / 2, ch);
  chanceEl.textContent = (Math.round(ch * 1000) / 10).toFixed(1) + '%';
  chanceEl.style.color = ch >= 0.5 ? 'var(--green)' : (ch >= 0.25 ? 'var(--gold)' : 'var(--red)');
  if (multEl) multEl.innerHTML = '<b>×' + (t.price / stake).toFixed(2) + '</b> ' + escapeHtml(t.name);
  if (noteEl) noteEl.textContent = 'Ставка ' + fmt(stake) + ' ₽ → цель ' + fmt(t.price) + ' ₽';
  if (thumbEl) {
    if (thumbEl.querySelector('img').getAttribute('src') !== t.img) {
      thumbEl.querySelector('img').setAttribute('src', t.img);
    }
    thumbEl.classList.add('has');
  }
  if (btn) btn.disabled = false;
}

async function spinUpgrade() {
  if (up.spinning) return;
  const t = up.target ? getSkin(up.target) : null;
  if (!t) return;
  const moneyPart = Math.max(0, parseInt($('upMoney').value, 10) || 0);
  const stake = upStake();
  if (stake <= 0) { showToast('Сделай ставку предметами или ₽', 'error'); return; }
  if (stake >= t.price) { showToast('Цель должна быть дороже ставки', 'error'); return; }
  if (moneyPart > state.balance) { showToast('Недостаточно средств', 'error'); return; }

  const chance = upChance(stake, t);
  up.spinning = true;
  $('upBtn').disabled = true;
  $('upResult').textContent = '';

  /* списываем ставку */
  state.inventory = state.inventory.filter(it => !up.sel.has(String(it.uid)));
  state.balance -= moneyPart;
  addStakeXp(stake, 'upgrade');
  save();

  const win = Math.random() < chance;
  const base = -Math.PI / 2;
  let final;
  if (win) {
    final = base + (Math.random() * 0.6 - 0.3) * chance * 2 * Math.PI;
  } else {
    final = base + (chance + 0.08 + Math.random() * 0.84 * (1 - chance)) * 2 * Math.PI;
  }
  final += Math.PI * 8;

  const dur = 3800, t0 = performance.now();
  const wheel = $('upWheel');
  const rotor = $('upRotor');
  if (wheel) wheel.classList.remove('win', 'lose');
  if (wheel) wheel.classList.add('spinning');
  if (rotor) rotor.classList.add('spinning');
  await new Promise(resolve => {
    function fr(now) {
      const k = Math.min((now - t0) / dur, 1);
      const e = 1 - Math.pow(1 - k, 3);
      drawUpWheel(base + (final - base) * e, chance);
      if (k < 1) requestAnimationFrame(fr); else resolve();
    }
    requestAnimationFrame(fr);
  });
  await new Promise(r => setTimeout(r, 400));
  if (wheel) wheel.classList.remove('spinning');
  if (rotor) rotor.classList.remove('spinning');
  if (wheel) wheel.classList.add(win ? 'win' : 'lose');
  setTimeout(() => { if (wheel) wheel.classList.remove('win', 'lose'); }, 2200);
  /* запоминаем, где остановился маркер — renderUpgrade() сбросил бы его наверх */
  const finalPointer = rotor ? rotor.style.transform : '';

  if (win) {
    state.inventory.push({ uid: Date.now() + '_' + Math.floor(Math.random() * 1e6), skinId: t.id, at: Date.now() });
    addEventXp(CONFIG.xpByRarity[t.rarity] || 10, 'upgrade-reward');
    Sfx.win(true);
    launchConfetti(80);
    $('upResult').innerHTML = 'АПГРЕЙД УДАЧЕН! Получен <b style="color:' + RARITY_COLORS[t.rarity] + '">' + escapeHtml(t.name) + '</b>';
    showToast('Апгрейд успешен: ' + t.name, 'success');
  } else {
    addEventXp(5, 'upgrade-loss');
    Sfx.lose();
    $('upResult').innerHTML = 'Неудача. Ставка сгорела (' + fmt(stake) + ' ₽)';
    showToast('Апгрейд не удался', 'error');
  }

  up.sel.clear();
  up.spinning = false;
  save();
  renderUpgrade();
  /* возвращаем маркер на финальную позицию (без анимации перехода) */
  if (rotor && finalPointer) {
    rotor.style.transition = 'none';
    rotor.style.transform = finalPointer;
    requestAnimationFrame(() => { rotor.style.transition = ''; });
  }
}

function initUpgrade() {
  if (!$('upWheel')) return;
  $('upBtn').addEventListener('click', spinUpgrade);
  $('upMoney').addEventListener('input', updateUpgradeUI);
  upBuildTicks();
  drawUpWheel(-Math.PI / 2, 0);
}

/* ------------------------------ КОНТРАКТ ----------------------------- */
/* Режим «Контракт»: фиксированная цена + 3 попытки + срок 5 минут.
   Попытка выигрывает с фиксированным шансом 15%. */
const CT_CHANCE = 0.15;          /* шанс за одну попытку */
const CT_ATTEMPTS = 3;           /* количество попыток в контракте */
const CT_PRICE_RATE = 0.45;      /* цена контракта от рыночной цены предмета */
const CT_TTL = 5 * 60 * 1000;    /* срок действия контракта (5 минут) */
const CT_RING_C = 2 * Math.PI * 100;

let ct = { selected: null, spinning: false, tickTimer: null, result: null, flash: '' };

function ctPriceOf(skin) {
  return Math.max(10, Math.round(skin.price * CT_PRICE_RATE / 10) * 10);
}

/* итоговый шанс забрать предмет при n оставшихся попытках */
function ctOverall(n) {
  let p = 1;
  for (let i = 0; i < n; i++) p *= (1 - CT_CHANCE);
  return 1 - p;
}

function ctActive() {
  return (state.contracts && state.contracts.active) || null;
}

function ctBuildTicks() {
  const g = $('ctTicks');
  if (!g || g.childNodes.length) return;
  let s = '';
  const N = 40;
  for (let i = 0; i < N; i++) {
    const a = (i / N) * 360;
    const major = i % 5 === 0;
    const r1 = major ? 78 : 86;
    s += '<line x1="120" y1="' + (120 - r1) + '" x2="120" y2="90" transform="rotate(' + a + ' 120 120)"' +
         ' stroke="' + (major ? 'rgba(255,204,0,.28)' : 'rgba(255,255,255,.08)') + '"' +
         ' stroke-width="' + (major ? 2 : 1.1) + '" stroke-linecap="round"/>';
  }
  g.innerHTML = s;
}

/* дуги шанса на кольце контракта (0 — верх, по часовой стрелке) */
function ctDrawRing(chance) {
  const ch = Math.max(0, Math.min(1, chance || 0));
  const win = $('ctRingWin');
  const lose = $('ctRingLose');
  if (win) {
    win.style.strokeDashoffset = String(CT_RING_C * (1 - ch));
    win.style.opacity = ch > 0.002 ? '1' : '0';
  }
  if (lose) {
    lose.style.strokeDashoffset = String(CT_RING_C * ch);
    lose.style.opacity = ch < 0.998 ? '1' : '0';
    lose.style.transform = 'rotate(' + (ch * 360) + 'deg)';
  }
}

function ctFmtTime(ms) {
  const s = Math.max(0, Math.ceil(ms / 1000));
  const m = Math.floor(s / 60);
  return m + ':' + String(s % 60).padStart(2, '0');
}

function renderContract() {
  const cat = $('ctCatalog');
  if (!cat) return;

  const skins = CONFIG.skins.slice().sort((a, b) => a.price - b.price);
  cat.innerHTML = skins.map(s =>
    '<div class="ct-item' + (ct.selected === s.id ? ' sel' : '') + '" data-skin="' + s.id + '" style="--rc:' + RARITY_COLORS[s.rarity] + '">' +
      '<img src="' + s.img + '" alt="' + escapeHtml(s.name) + '" data-name="' + escapeHtml(s.name) + '" data-rarity="' + escapeHtml(s.rarity) + '" onerror="imgFail(this)">' +
      '<div class="ui-name">' + escapeHtml(s.name) + '</div>' +
      '<div class="ui-price">' + fmt(ctPriceOf(s)) + ' ₽</div>' +
    '</div>'
  ).join('');

  cat.querySelectorAll('.ct-item').forEach(el => {
    el.addEventListener('click', () => {
      if (ct.spinning) return;
      ct.selected = el.dataset.skin;
      ct.result = null;
      ct.flash = '';
      Sfx.click();
      renderContract();
    });
  });

  const active = ctActive();
  const res = ct.result;
  const sheet = $('ctSheet');
  const img = $('ctImg');
  const name = $('ctName');
  const rarity = $('ctRarity');
  const priceEl = $('ctPrice');
  const chanceEl = $('ctChance');
  const attemptsEl = $('ctAttempts');
  const overallEl = $('ctOverall');
  const timerEl = $('ctTimer');
  const usedEl = $('ctUsed');
  const barEl = $('ctBar');
  const ringChance = $('ctRingChance');
  const buyBtn = $('ctBuy');
  const tryBtn = $('ctTry');
  const cancelBtn = $('ctCancel');
  const statusEl = $('ctStatus');
  const seal = $('ctSeal');
  const noEl = $('ctNo');

  if (sheet) sheet.classList.remove('active', 'done', 'failed');
  if (seal) seal.className = 'ct-seal';

  if (active) {
    const sk = getSkin(active.skinId);
    if (!sk) { /* предмет исчез — контракт аннулируется */ state.contracts.active = null; save(); return renderContract(); }
    const left = Math.max(0, active.expiresAt - Date.now());
    const leftTries = Math.max(0, active.attempts - active.used);

    if (img) { img.src = sk.img; img.style.display = ''; }
    if (name) name.textContent = sk.name;
    if (rarity) { rarity.textContent = sk.rarity; rarity.style.color = RARITY_COLORS[sk.rarity]; }
    if (priceEl) priceEl.textContent = fmt(active.price) + ' ₽';
    if (chanceEl) chanceEl.textContent = (CT_CHANCE * 100).toFixed(1) + '%';
    if (attemptsEl) attemptsEl.textContent = leftTries + ' / ' + active.attempts;
    if (overallEl) overallEl.textContent = (ctOverall(leftTries) * 100).toFixed(1) + '%';
    if (timerEl) {
      timerEl.textContent = ctFmtTime(left);
      timerEl.style.color = left < 60000 ? 'var(--red)' : 'var(--gold)';
    }
    if (usedEl) usedEl.textContent = active.used + ' / ' + active.attempts;
    if (barEl) barEl.style.width = (active.attempts ? (active.used / active.attempts * 100) : 0) + '%';
    if (ringChance) ringChance.textContent = (CT_CHANCE * 100).toFixed(0) + '%';
    if (noEl) noEl.textContent = String(active.startedAt).slice(-6);
    if (sheet) sheet.classList.add('active');

    ctDrawRing(CT_CHANCE);

    if (buyBtn) buyBtn.disabled = true;
    if (tryBtn) { tryBtn.disabled = ct.spinning || leftTries <= 0 || left <= 0; tryBtn.textContent = ct.spinning ? 'ИДЁТ ПОПЫТКА…' : 'ИСПОЛНИТЬ ПОПЫТКУ'; }
    if (cancelBtn) {
      cancelBtn.disabled = ct.spinning || active.used > 0;
      cancelBtn.textContent = active.used > 0 ? 'ОТКАЗ НЕДОСТУПЕН' : 'ОТМЕНИТЬ И ВЕРНУТЬ ₽';
    }
    if (statusEl) {
      statusEl.textContent = ct.spinning
        ? 'Идёт попытка…'
        : (ct.flash || (left <= 0
            ? 'Срок контракта истёк'
            : (leftTries > 0
                ? 'Контракт активен. Осталось попыток: ' + leftTries + '. Время: ' + ctFmtTime(left)
                : 'Попытки закончились — контракт провален')));
    }
  } else if (res) {
    /* показываем итог последнего контракта */
    const sk = getSkin(res.skinId);
    if (img) { img.src = sk ? sk.img : ''; img.style.display = sk ? '' : 'none'; }
    if (name) name.textContent = sk ? sk.name : 'Контракт завершён';
    if (rarity) { rarity.textContent = sk ? sk.rarity : '—'; rarity.style.color = sk ? RARITY_COLORS[sk.rarity] : ''; }
    if (priceEl) priceEl.textContent = fmt(res.price) + ' ₽';
    if (chanceEl) chanceEl.textContent = (CT_CHANCE * 100).toFixed(1) + '%';
    if (attemptsEl) attemptsEl.textContent = res.used + ' / ' + CT_ATTEMPTS;
    if (overallEl) overallEl.textContent = (ctOverall(CT_ATTEMPTS) * 100).toFixed(1) + '%';
    if (timerEl) { timerEl.textContent = '—'; timerEl.style.color = ''; }
    if (usedEl) usedEl.textContent = res.used + ' / ' + CT_ATTEMPTS;
    if (barEl) barEl.style.width = (CT_ATTEMPTS ? (res.used / CT_ATTEMPTS * 100) : 0) + '%';
    if (ringChance) ringChance.textContent = (CT_CHANCE * 100).toFixed(0) + '%';
    if (noEl) noEl.textContent = res.no || '—';
    if (sheet) sheet.classList.add(res.won ? 'done' : 'failed');
    if (seal) seal.classList.add(res.won ? 'won' : 'lost');

    ctDrawRing(CT_CHANCE);

    const sel = ct.selected ? getSkin(ct.selected) : null;
    if (buyBtn) {
      buyBtn.disabled = !sel || state.balance < ctPriceOf(sel);
      buyBtn.textContent = sel ? 'КУПИТЬ КОНТРАКТ — ' + fmt(ctPriceOf(sel)) + ' ₽' : 'КУПИТЬ КОНТРАКТ';
    }
    if (tryBtn) { tryBtn.disabled = true; tryBtn.textContent = 'ИСПОЛНИТЬ ПОПЫТКУ'; }
    if (cancelBtn) { cancelBtn.disabled = true; cancelBtn.textContent = 'ОТМЕНИТЬ И ВЕРНУТЬ ₽'; }
    if (statusEl) statusEl.innerHTML = res.message || '';
  } else {
    const sk = ct.selected ? getSkin(ct.selected) : null;
    if (img) { img.src = sk ? sk.img : ''; img.style.display = sk ? '' : 'none'; }
    if (name) name.textContent = sk ? sk.name : 'Контракт не выбран';
    if (rarity) { rarity.textContent = sk ? sk.rarity : '—'; rarity.style.color = sk ? RARITY_COLORS[sk.rarity] : ''; }
    if (priceEl) priceEl.textContent = sk ? fmt(ctPriceOf(sk)) + ' ₽' : '—';
    if (chanceEl) chanceEl.textContent = (CT_CHANCE * 100).toFixed(1) + '%';
    if (attemptsEl) attemptsEl.textContent = CT_ATTEMPTS;
    if (overallEl) overallEl.textContent = (ctOverall(CT_ATTEMPTS) * 100).toFixed(1) + '%';
    if (timerEl) { timerEl.textContent = ctFmtTime(CT_TTL); timerEl.style.color = ''; }
    if (usedEl) usedEl.textContent = '0 / ' + CT_ATTEMPTS;
    if (barEl) barEl.style.width = '0%';
    if (ringChance) ringChance.textContent = (CT_CHANCE * 100).toFixed(0) + '%';
    if (noEl) noEl.textContent = '—';

    ctDrawRing(CT_CHANCE);

    if (buyBtn) {
      buyBtn.disabled = !sk || state.balance < ctPriceOf(sk);
      buyBtn.textContent = sk ? 'КУПИТЬ КОНТРАКТ — ' + fmt(ctPriceOf(sk)) + ' ₽' : 'КУПИТЬ КОНТРАКТ';
    }
    if (tryBtn) { tryBtn.disabled = true; tryBtn.textContent = 'ИСПОЛНИТЬ ПОПЫТКУ'; }
    if (cancelBtn) { cancelBtn.disabled = true; cancelBtn.textContent = 'ОТМЕНИТЬ И ВЕРНУТЬ ₽'; }
    if (statusEl) {
      statusEl.textContent = ct.spinning
        ? 'Идёт попытка…'
        : (ct.flash || (sk
            ? (state.balance < ctPriceOf(sk)
                ? 'Недостаточно средств: нужно ' + fmt(ctPriceOf(sk)) + ' ₽'
                : 'Контракт не оформлен. Оплата спишется с баланса сразу.')
            : 'Выбери контракт в каталоге слева'));
    }
  }

  /* история контрактов */
  const hist = $('ctHistory');
  if (hist) {
    const list = (state.contracts && state.contracts.history) || [];
    hist.innerHTML = list.length ? list.slice().reverse().map(h => {
      const sk = getSkin(h.skinId);
      return '<div class="ct-hist-item' + (h.won ? ' won' : ' lost') + '">' +
        '<img src="' + (sk ? sk.img : '') + '" alt="" onerror="imgFail(this)">' +
        '<div class="ct-hist-info">' +
          '<b>' + escapeHtml(sk ? sk.name : h.skinId) + '</b>' +
          '<span>' + (h.won ? 'Контракт выполнен' : 'Контракт провален') + ' · ' + fmt(h.price) + ' ₽</span>' +
        '</div>' +
        '<span class="ct-hist-res">' + (h.won ? '✓' : '✕') + '</span>' +
      '</div>';
    }).join('') : '<div class="empty-state" style="padding:26px">Контрактов пока не было</div>';
  }
}

/* оформление контракта: списание цены и запуск срока */
function ctBuy() {
  if (ct.spinning) return;
  const sk = ct.selected ? getSkin(ct.selected) : null;
  if (!sk) { showToast('Выбери предмет в каталоге', 'error'); return; }
  if (ctActive()) { showToast('У тебя уже есть активный контракт', 'error'); return; }
  const price = ctPriceOf(sk);
  if (state.balance < price) { showToast('Недостаточно средств', 'error'); return; }

  state.balance -= price;
  addStakeXp(price, 'contract');
  ct.result = null;
  ct.flash = '';
  const now = Date.now();
  state.contracts.active = {
    skinId: sk.id,
    price: price,
    chance: CT_CHANCE,
    attempts: CT_ATTEMPTS,
    used: 0,
    startedAt: now,
    expiresAt: now + CT_TTL
  };
  state.stats.contracts = (state.stats.contracts || 0) + 1;
  save();
  Sfx.click();
  showToast('Контракт оформлен: ' + sk.name, 'success');
  ctStartTick();
  renderContract();
}

/* одна попытка по контракту */
async function ctAttempt() {
  if (ct.spinning) return;
  const active = ctActive();
  if (!active) { showToast('Сначала оформи контракт', 'error'); return; }
  if (Date.now() > active.expiresAt) { ctExpire(); return; }
  const leftTries = active.attempts - active.used;
  if (leftTries <= 0) { showToast('Попытки закончились', 'error'); return; }
  const sk = getSkin(active.skinId);
  if (!sk) { state.contracts.active = null; save(); return renderContract(); }

  ct.spinning = true;
  ct.flash = '';
  active.used++;
  save();
  renderContract();

  const win = Math.random() < CT_CHANCE;
  const sector = CT_CHANCE * 360;
  /* финальный угол стрелки: в зелёный сектор — победа, в красный — провал */
  let final;
  if (win) final = sector * (0.15 + Math.random() * 0.7);
  else final = sector + (360 - sector) * (0.12 + Math.random() * 0.76);
  final += 360 * 5;

  const rotor = $('ctRotor');
  const wheel = $('ctRing');
  if (wheel) wheel.classList.add('spinning');
  const dur = 2600, t0 = performance.now();
  await new Promise(resolve => {
    function fr(now) {
      const k = Math.min((now - t0) / dur, 1);
      const e = 1 - Math.pow(1 - k, 3);
      if (rotor) rotor.style.transform = 'rotate(' + (final * e) + 'deg)';
      if (k < 1) requestAnimationFrame(fr); else resolve();
    }
    requestAnimationFrame(fr);
  });
  if (wheel) wheel.classList.remove('spinning');

  if (win) {
    state.inventory.push({ uid: Date.now() + '_' + Math.floor(Math.random() * 1e6), skinId: sk.id, at: Date.now() });
    state.stats.contractWins = (state.stats.contractWins || 0) + 1;
    addEventXp(CONFIG.xpByRarity[sk.rarity] || 10, 'contract-reward');
    Sfx.win(true);
    launchConfetti(90);
    state.contracts.history.push({ skinId: sk.id, price: active.price, won: true, at: Date.now() });
    state.contracts.active = null;
    ct.result = {
      skinId: sk.id, price: active.price, used: active.used, won: true,
      no: String(active.startedAt).slice(-6),
      message: 'КОНТРАКТ ВЫПОЛНЕН! Получен <b style="color:' + RARITY_COLORS[sk.rarity] + '">' + escapeHtml(sk.name) + '</b>'
    };
    showToast('Контракт выполнен: ' + sk.name, 'success');
  } else {
    addEventXp(5, 'contract-attempt');
    Sfx.lose();
    const left = active.attempts - active.used;
    if (left <= 0) {
      state.contracts.history.push({ skinId: sk.id, price: active.price, won: false, at: Date.now() });
      state.contracts.active = null;
      ct.result = {
        skinId: sk.id, price: active.price, used: active.used, won: false,
        no: String(active.startedAt).slice(-6),
        message: 'Попытки закончились — контракт провален'
      };
      showToast('Контракт провален', 'error');
    } else {
      ct.flash = 'Попытка не удалась. Осталось попыток: ' + left;
      showToast('Попытка не удалась', 'error');
    }
  }
  if (state.contracts.history.length > 20) state.contracts.history = state.contracts.history.slice(-20);
  ct.spinning = false;
  save();
  renderContract();
  renderInventory();
}

/* отмена до первой попытки — полный возврат цены */
function ctCancel() {
  if (ct.spinning) return;
  const active = ctActive();
  if (!active) return;
  if (active.used > 0) { showToast('После первой попытки отказ невозможен', 'error'); return; }
  state.balance += active.price;
  state.contracts.active = null;
  ct.result = null;
  ct.flash = 'Контракт отменён, ' + fmt(active.price) + ' ₽ возвращено';
  save();
  Sfx.click();
  showToast('Контракт отменён, ' + fmt(active.price) + ' ₽ возвращено', 'success');
  renderContract();
}

/* срок контракта истёк — попытки сгорают */
function ctExpire() {
  const active = ctActive();
  if (!active) return;
  const sk = getSkin(active.skinId);
  state.contracts.history.push({
    skinId: active.skinId, price: active.price, won: false, at: Date.now()
  });
  state.contracts.active = null;
  ct.result = {
    skinId: active.skinId, price: active.price, used: active.used, won: false,
    no: String(active.startedAt).slice(-6),
    message: 'Срок контракта истёк — попытки сгорели'
  };
  save();
  showToast('Срок контракта истёк' + (sk ? ': ' + sk.name : ''), 'error');
  renderContract();
}

/* секундный таймер: обновляет обратный отсчёт и ловит истечение срока */
function ctTick() {
  const active = ctActive();
  if (!active) {
    if (ct.tickTimer) { clearInterval(ct.tickTimer); ct.tickTimer = null; }
    return;
  }
  if (Date.now() > active.expiresAt) { ctExpire(); return; }
  const timerEl = $('ctTimer');
  if (timerEl) {
    const left = Math.max(0, active.expiresAt - Date.now());
    timerEl.textContent = ctFmtTime(left);
    timerEl.style.color = left < 60000 ? 'var(--red)' : 'var(--gold)';
  }
}

function ctStartTick() {
  if (ct.tickTimer) return;
  ct.tickTimer = setInterval(ctTick, 1000);
}

function initContract() {
  if (!$('ctCatalog')) return;
  ctBuildTicks();
  $('ctBuy').addEventListener('click', ctBuy);
  $('ctTry').addEventListener('click', ctAttempt);
  $('ctCancel').addEventListener('click', ctCancel);
  ctDrawRing(CT_CHANCE);
  /* если контракт был активен до перезагрузки — продолжаем отсчёт */
  if (ctActive()) {
    if (Date.now() > ctActive().expiresAt) ctExpire();
    else ctStartTick();
  }
  renderContract();
}

/* ------------------------------- САПЁР ------------------------------- */
const SVG_GEM = '<svg viewBox="0 0 24 24" width="30" height="30"><path d="M12 2 L20 9 L12 22 L4 9 Z" fill="#00ff9d" opacity="0.9"/><path d="M12 2 L16 9 L12 22 L8 9 Z" fill="#b8ffe3" opacity="0.85"/></svg>';
const SVG_BOMB = '<svg viewBox="0 0 24 24" width="30" height="30"><circle cx="12" cy="14" r="7" fill="#ff4d4d"/><rect x="10.8" y="3" width="2.4" height="5" rx="1.2" fill="#8b94a7"/><path d="M13.4 5.5 q4.4 -2.2 5.2 2" stroke="#ffcc00" stroke-width="1.6" fill="none"/><circle cx="9.5" cy="11.5" r="2" fill="#ffb3b3" opacity="0.7"/></svg>';

let mines = { inited: false, active: false, bet: 0, bombs: 5, mineSet: new Set(), opened: new Set(), mult: 1 };

function minesFairMult(k, b) {
  let m = 1;
  for (let i = 0; i < k; i++) m *= (25 - i) / (25 - b - i);
  return m * 0.97;
}

function minesRenderTiles(state_boards) {
  const grid = $('minesGrid');
  if (!grid) return;
  let html = '';
  for (let i = 0; i < 25; i++) {
    let cls = 'mine-tile', inner = '';
    if (state_boards === 'reveal' || mines.opened.has(i) || (mines.active === false && mines.mineSet.size)) {
      if (mines.mineSet.has(i)) { cls += ' bomb revealed' + (mines.active ? '' : ' dim'); inner = SVG_BOMB; }
      else if (mines.opened.has(i) || state_boards === 'reveal') { cls += ' gem revealed' + (mines.opened.has(i) ? '' : ' dim'); inner = SVG_GEM; }
      else { cls += ' revealed dim'; }
    }
    html += '<div class="' + cls + '" data-i="' + i + '">' + inner + '</div>';
  }
  grid.innerHTML = html;
}

function minesUpdateHud() {
  const cash = $('minesCash');
  const next = $('minesNext');
  const start = $('minesStart');
  if (mines.active) {
    const cur = Math.round(mines.bet * mines.mult);
    cash.style.display = '';
    cash.textContent = 'ЗАБРАТЬ ' + fmt(cur) + ' ₽';
    cash.disabled = mines.opened.size === 0;
    start.disabled = true;
    const k = mines.opened.size;
    next.textContent = k > 0
      ? 'Текущий: x' + mines.mult.toFixed(2) + ' • Следующая плитка: x' + minesFairMult(k + 1, mines.bombs).toFixed(2)
      : 'Следующая плитка: x' + minesFairMult(1, mines.bombs).toFixed(2);
  } else {
    cash.style.display = 'none';
    start.disabled = false;
    next.textContent = '';
  }
}

function startMines() {
  if (mines.active) return;
  const bet = parseInt($('minesBet').value, 10);
  const bombs = parseInt($('minesBombs').value, 10);
  if (!bet || bet < 1) { showToast('Введите ставку', 'error'); return; }
  if (bet > state.balance) { showToast('Недостаточно средств', 'error'); return; }

  mines.active = true;
  mines.bet = bet;
  mines.bombs = bombs;
  mines.mult = 1;
  mines.opened = new Set();
  mines.mineSet = new Set();
  const pool = [...Array(25).keys()].sort(() => Math.random() - 0.5).slice(0, bombs);
  pool.forEach(i => mines.mineSet.add(i));

  state.balance -= bet;
  Sfx.click();
  addStakeXp(bet, 'mines');
  save();
  $('minesStatus').textContent = 'Раунд идет. Открывай плитки!';
  minesRenderTiles();
  minesUpdateHud();
}

function minesPick(i) {
  if (!mines.active || mines.opened.has(i)) return;
  if (mines.mineSet.has(i)) {
    mines.active = false;
    addEventXp(5, 'mines-bomb');
    save();
    Sfx.lose();
    $('minesStatus').textContent = 'Мина! Ставка ' + fmt(mines.bet) + ' ₽ сгорела.';
    minesRenderTiles();
    minesUpdateHud();
    showToast('Сапёр: мина, -' + fmt(mines.bet) + ' ₽', 'error');
    return;
  }

  mines.opened.add(i);
  mines.mult = minesFairMult(mines.opened.size, mines.bombs);
  addEventXp(5, 'mines-safe-pick');
  save();
  Sfx.click();
  minesRenderTiles();

  if (mines.opened.size === 25 - mines.bombs) {
    minesCashout(true);
    return;
  }
  minesUpdateHud();
}

function minesCashout(perfect) {
  if (!mines.active || mines.opened.size === 0) return;
  const win = Math.round(mines.bet * mines.mult);
  state.balance += win;
  mines.active = false;
  addPayoutXp(win, 'mines');
  addEventXp(10, 'mines-cashout');
  Sfx.win(mines.mult >= 5);
  if (mines.mult >= 5) launchConfetti(60);
  $('minesStatus').innerHTML = (perfect ? 'Все безопасные плитки! ' : 'Забрано: ') +
    '<b>+' + fmt(win) + ' ₽</b> (x' + mines.mult.toFixed(2) + ')';
  minesRenderTiles();
  minesUpdateHud();
  save();
  showToast('Сапёр: +' + fmt(win) + ' ₽', 'success');
}

function initMines() {
  if (!$('minesGrid') || mines.inited) return;
  mines.inited = true;
  minesRenderTiles();
  minesUpdateHud();
  $('minesStart').addEventListener('click', startMines);
  $('minesCash').addEventListener('click', () => minesCashout(false));
  $('minesGrid').addEventListener('click', e => {
    const tile = e.target.closest('.mine-tile');
    if (tile) minesPick(parseInt(tile.dataset.i, 10));
  });
}

/* ===================== ВРАТА ОЛИМПА (Gates of Olympus) ================ */
/* Точные символы и таблица выплат Pragmatic Play:
   8–9 / 10–11 / 12+ одинаковых в любом месте поля 6x5 */
const OL_SYMBOLS = [
  { id: 'crown',   ru: 'Корона',          color: '#9b1c31', disc: true,  pay: [10, 25, 50], img: 'img/olymp/crown.png' },
  { id: 'hourglass', ru: 'Песочные часы', color: '#0d6b50', disc: true,  pay: [2.5, 10, 25], img: 'img/olymp/hourglass.png' },
  { id: 'ring',    ru: 'Кольцо',          color: '#8e1757', disc: true,  pay: [2, 5, 15],    img: 'img/olymp/ring.png' },
  { id: 'chalice', ru: 'Кубок',           color: '#3d1d7a', disc: true,  pay: [1.5, 2, 12],  img: 'img/olymp/chalice.png' },
  { id: 'pent',    ru: 'Красный камень',  color: '#ff4029', disc: false, pay: [1, 1.5, 10],  img: 'img/olymp/pent.png' },
  { id: 'tri',     ru: 'Фиолетовый камень', color: '#a259f7', disc: false, pay: [0.8, 1.2, 8], img: 'img/olymp/tri.png' },
  { id: 'hex',     ru: 'Жёлтый камень',   color: '#ffc531', disc: false, pay: [0.5, 1, 5],   img: 'img/olymp/hex.png' },
  { id: 'trigreen', ru: 'Зелёный камень', color: '#00cf6e', disc: false, pay: [0.4, 0.9, 4], img: 'img/olymp/trigreen.png' },
  { id: 'diamond', ru: 'Синий камень',    color: '#3fb8f5', disc: false, pay: [0.25, 0.75, 2], img: 'img/olymp/diamond.png' }
];
const OL_SCATTER = 'zeus';
/* крылатые орбы Зевса: 2x–500x, мелкие значения встречаются чаще */
const OL_ORBS = [2,2,2,3,3,3,4,4,5,5,6,6,8,8,10,10,12,15,15,20,25,25,50,50,100,150,250,500];
/* настоящие иконки крылатых орбов Зевса */
const OL_ORB_IMGS = [
  'img/olymp/orb-green.png', 'img/olymp/orb-blue.png',
  'img/olymp/orb-purple.png', 'img/olymp/orb-red.png'
];

let ol = {
  inited: false, spinning: false, freeLeft: 0, freeBet: 0,
  totalMult: 0, bonusWinTotal: 0, spinsUsed: 0, auto: false, shownWin: 0,
  pendingSeed: null, timer: null, runtimeToken: 0
};
const MAX_FREE_SPINS = 30; /* защита от бесконечных фриспинов */
const OL_FS_TRIGGER = 15;
const OL_FS_RETRIGGER = 5;
const OL_FS_BUY = 8;
/* скорость анимаций Олимпа: 1 — как было, 2 — вдвое медленнее
   (значение совпадает с --ol-speed в style.css) */
const OL_SPEED = 2;
const olDelay = ms => Math.round(ms * OL_SPEED);

function olGlyph(id) {
  const g = {
    crown: '<path d="M3 17.5 L6.5 6.5 L11 11 L15 4.5 L19 11 L23.5 6.5 L27 17.5 Z" fill="#ffd76a" stroke="#a97800" stroke-width=".8"/><rect x="4" y="17.5" width="22" height="4" rx="1.6" fill="#ffd76a" stroke="#a97800" stroke-width=".8"/><circle cx="15" cy="13.5" r="2.6" fill="#00d97e" stroke="#0a7a47" stroke-width=".6"/>',
    hourglass: '<path d="M5 4 h20 v3.4 l-7.2 8.6 7.2 8.6 V28 H5 v-3.4 l7.2 -8.6 L5 7.4 Z" fill="none" stroke="#f6cf6b" stroke-width="2.6" stroke-linejoin="round"/><path d="M9 8 h12 l-6 7 z" fill="#6ee7d0" opacity=".85"/><path d="M9 24 h12 l-6 -7 z" fill="#6ee7d0" opacity=".85"/><circle cx="15" cy="4" r="2" fill="#3fb8f5"/>',
    ring: '<circle cx="15" cy="17" r="8" fill="none" stroke="#ffcf5e" stroke-width="3.4"/><circle cx="15" cy="17" r="6.2" fill="none" stroke="#b8860b" stroke-width="1"/><path d="M11 6.5 L15 3 L19 6.5 L17.5 9.5 L12.5 9.5 Z" fill="#ff4f8b" stroke="#8e1757" stroke-width=".7"/><path d="M15 9.5 v4" stroke="#fff" stroke-width="1.2"/>',
    chalice: '<path d="M4 7 h22 a11 11 0 0 1 -22 0 z" fill="#e8b85c" stroke="#8a5a00" stroke-width="1"/><path d="M6 9 h18 a9 9 0 0 1 -18 0 z" fill="#f5d487" opacity=".8"/><rect x="13.6" y="17" width="2.8" height="7" fill="#e8b85c"/><path d="M9 25 h12 v2.6 H9 z" fill="#e8b85c"/>',
    pent: '<path d="M15 3 L26 12 L21.5 27 L8.5 27 L4 12 Z" fill="#ff4029"/><path d="M15 3 L15 27 L4 12 Z" fill="#fff" opacity=".22"/><path d="M15 3 L26 12 L15 17 Z" fill="#fff" opacity=".3"/><path d="M15 17 L21.5 27 L15 27 Z" fill="#000" opacity=".2"/>',
    tri: '<path d="M15 4 L28 27 H2 Z" fill="#a259f7"/><path d="M15 4 L15 27 H2 Z" fill="#fff" opacity=".22"/><path d="M15 4 L28 27 H15 Z" fill="#000" opacity=".2"/>',
    hex: '<path d="M15 3 L26 9.5 V22.5 L15 29 L4 22.5 V9.5 Z" fill="#ffc531"/><path d="M15 3 V29 L4 22.5 V9.5 Z" fill="#fff" opacity=".22"/><path d="M15 3 L26 9.5 L15 16 Z" fill="#fff" opacity=".3"/>',
    trigreen: '<path d="M15 3 L28 27 H2 Z" fill="#00cf6e"/><path d="M15 3 L15 27 H2 Z" fill="#fff" opacity=".25"/><path d="M15 3 L28 27 H15 Z" fill="#000" opacity=".18"/>',
    diamond: '<path d="M15 3 L27 16 L15 29 L3 16 Z" fill="#3fb8f5"/><path d="M15 3 L15 29 L3 16 Z" fill="#fff" opacity=".28"/><path d="M15 3 L27 16 L15 16 Z" fill="#fff" opacity=".2"/><path d="M15 16 L27 16 L15 29 Z" fill="#000" opacity=".18"/>',
    zeus: '<rect x="3" y="2" width="24" height="28" rx="3" fill="#7dd3fc" stroke="#d4af37" stroke-width="2"/><rect x="5.5" y="4.5" width="19" height="23" rx="2" fill="none" stroke="#fff" stroke-width=".7" opacity=".7"/><circle cx="15" cy="13" r="5" fill="#f8fafc"/><path d="M9 13 a6 6 0 0 1 12 0 v2 a6 6 0 0 1 -12 0 z" fill="#e2e8f0"/><path d="M9 18 q6 9 12 0 v6 H9 z" fill="#cbd5e1"/><path d="M11 14 h2 M17 14 h2" stroke="#334155" stroke-width="1.2"/><path d="M13 19 q2 1.6 4 0" stroke="#64748b" stroke-width="1" fill="none"/><text x="15" y="27" font-family="Arial" font-size="4.6" font-weight="900" fill="#8a5a00" text-anchor="middle">SCATTER</text>'
  };
  return '<svg viewBox="0 0 30 32">' + (g[id] || '') + '</svg>';
}

function olSymSvg(s) {
  if (s.id === OL_SCATTER) return olGlyph('zeus');
  if (s.disc) {
    return '<svg viewBox="0 0 30 32">' +
      '<circle cx="15" cy="16" r="13.6" fill="' + s.color + '" stroke="#d9b44a" stroke-width="1.6"/>' +
      '<circle cx="15" cy="16" r="11.2" fill="none" stroke="#ffffff" stroke-opacity=".28" stroke-width=".7"/>' +
      '<g transform="translate(0 0) scale(1)">' + olGlyph(s.id) + '</g>' +
      '</svg>';
  }
  return olGlyph(s.id);
}

/* дешёвые камни выпадают чаще — как в оригинальном слоте */
const OL_WEIGHTS = [1, 1.2, 1.5, 1.8, 2.2, 2.6, 3, 3.4, 4];
const OL_WEIGHT_SUM = OL_WEIGHTS.reduce((a, b) => a + b, 0);
/* запасная SVG-иконка на случай, если PNG недоступен */
window.olImgFail = function (el) {
  el.onerror = null;
  const s = OL_SYMBOLS.find(x => x.id === el.dataset.sym);
  const wrap = el.parentElement;
  if (wrap) wrap.innerHTML = olSymSvg(s || { id: OL_SCATTER });
};

function randomOlSym(special, ante, rng, paidScatterChance) {
  const random = typeof rng === 'function' ? rng : Math.random;
  /* в бонусных барабанах и с Ante Bet Зевс выпадает чаще */
  const configuredChance = (state.gameSettings && state.gameSettings.olScatterChance)
    ? state.gameSettings.olScatterChance / 100 : 0.02;
  const normalChance = typeof paidScatterChance === 'number' ? paidScatterChance : configuredChance;
  const p = special ? 0.04 : (ante ? 0.03 : normalChance);
  if (random() < p) return OL_SCATTER;
  let r = random() * OL_WEIGHT_SUM;
  for (let i = 0; i < OL_WEIGHTS.length; i++) {
    r -= OL_WEIGHTS[i];
    if (r <= 0) return OL_SYMBOLS[i].id;
  }
  return OL_SYMBOLS[OL_SYMBOLS.length - 1].id;
}

/* ячейки создаются один раз и больше не пересоздаются — иначе анимация
   стартует заново и между кадрами появляются разрывы */
function olBuildCells() {
  const g = $('olGrid');
  if (!g || ol.cells) return;
  g.innerHTML = '';
  ol.cells = [];
  for (let i = 0; i < 30; i++) {
    const cell = document.createElement('div');
    cell.className = 'ol-cell';
    cell.innerHTML = '<div class="ol-sym"></div>';
    g.appendChild(cell);
    ol.cells.push(cell);
  }
}

function olRender(grid, winIds, orbs) {
  const g = $('olGrid');
  if (!g) return;
  olBuildCells();

  grid.forEach((id, i) => {
    const cell = ol.cells[i];
    const s = OL_SYMBOLS.find(x => x.id === id);
    const sym = cell.firstElementChild;
    sym.classList.remove('clearing');
    const src = s ? s.img : 'img/olymp/zeus.png';

    /* картинка меняется только у тех клеток, где символ реально изменился */
    if (cell.dataset.sym !== id) {
      const img = sym.querySelector('img');
      if (!img || img.getAttribute('src') !== src) {
        sym.innerHTML = '<img src="' + src + '" alt="' + escapeHtml(s ? s.ru : 'Zeus') + '" onerror="olImgFail(this)">';
      }
      cell.dataset.sym = id;
      sym.className = 'ol-sym' + (s && s.disc ? ' disc' : '') + (id === OL_SCATTER ? ' scatter' : '');
      sym.style.setProperty('--olc', s ? s.color : '#38bdf8');
      /* мягкое падение нового символа с лёгкой задержкой по столбцам */
      sym.classList.add('dropping');
      sym.style.transitionDelay = olDelay((i % 6) * 16) + 'ms';
      requestAnimationFrame(() => requestAnimationFrame(() => {
        sym.classList.remove('dropping');
        setTimeout(() => { sym.style.transitionDelay = ''; }, olDelay(420));
      }));
    }

    /* подсветка выигрыша — просто класс, без перерисовки */
    cell.classList.toggle('win', !!(winIds && winIds.includes(id)));

    /* орбы Зевса добавляются/удаляются точечно */
    const orb = orbs && orbs[i];
    const badge = cell.querySelector('.ol-orb');
    if (orb) {
      const v = typeof orb === 'number' ? orb : (parseInt(orb, 10) || 2);
      if (!badge) {
        const el = document.createElement('span');
        el.className = 'ol-orb';
        el.innerHTML = '<img src="' + OL_ORB_IMGS[v % 4] + '" alt=""><b>x' + v + '</b>';
        cell.appendChild(el);
      } else if (badge.dataset.v !== String(v)) {
        badge.dataset.v = String(v);
        badge.querySelector('img').src = OL_ORB_IMGS[v % 4];
        badge.querySelector('b').textContent = 'x' + v;
      }
    } else if (badge) {
      badge.remove();
    }
  });

  /* линии между совпавшими символами (как подсветка выигрыша в слоте) */
  const overlay = $('olLines');
  if (!overlay) return;
  if (!winIds || !winIds.length) { overlay.innerHTML = ''; return; }
  let lines = '';
  winIds.forEach(id => {
    const idxs = [];
    grid.forEach((v, i) => { if (v === id) idxs.push(i); });
    for (let k = 1; k < idxs.length; k++) {
      const a = idxs[k - 1], b = idxs[k];
      const x1 = ((a % 6) + 0.5) / 6 * 100, y1 = (Math.floor(a / 6) + 0.5) / 5 * 100;
      const x2 = ((b % 6) + 0.5) / 6 * 100, y2 = (Math.floor(b / 6) + 0.5) / 5 * 100;
      const s = OL_SYMBOLS.find(x => x.id === id);
      lines += '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 +
        '" stroke="' + s.color + '" stroke-width="2" vector-effect="non-scaling-stroke" opacity=".85"/>';
    }
    idxs.forEach(i => {
      const x = ((i % 6) + 0.5) / 6 * 100, y = (Math.floor(i / 6) + 0.5) / 5 * 100;
      lines += '<circle cx="' + x + '" cy="' + y + '" r="1.1" fill="#ffcc00" opacity=".9"/>';
    });
  });
  overlay.innerHTML = '<svg viewBox="0 0 100 100" preserveAspectRatio="none">' + lines + '</svg>';
}

/* плавный счётчик выигрыша вместо мгновенного скачка цифр */
let olWinAnim = null;
function olBottom(win, bet, mult, tumble) {
  const set = (id, val) => { const el = $(id); if (el) el.textContent = val; };
  const el = $('olBottomWin');
  if (el) {
    const target = Math.round(win);
    const from = ol.shownWin || 0;
    if (olWinAnim) cancelAnimationFrame(olWinAnim);
    if (Math.abs(target - from) < 2) {
      ol.shownWin = target;
      el.textContent = fmt(target) + ' ₽';
    } else {
      const t0 = performance.now();
      const dur = 400;
      const step = (now) => {
        const k = Math.min((now - t0) / dur, 1);
        const e = 1 - Math.pow(1 - k, 3);
        const v = Math.round(from + (target - from) * e);
        ol.shownWin = v;
        el.textContent = fmt(v) + ' ₽';
        if (k < 1) olWinAnim = requestAnimationFrame(step);
      };
      olWinAnim = requestAnimationFrame(step);
    }
  }
  set('olBottomBet', fmt(bet) + ' ₽');
  set('olBonusWinTotal', fmt(ol.bonusWinTotal) + ' ₽');
  set('olBottomTumble', String(tumble));
  set('olBottomFs', ol.freeLeft > 0 ? String(ol.freeLeft) : '—');
}

function renderOlPaytable() {
  const box = $('olPaytable');
  if (box) {
    box.innerHTML = OL_SYMBOLS.map(s =>
      '<div class="ol-pay-row"><img src="' + s.img + '" alt="" onerror="this.style.display=\'none\'">' +
      escapeHtml(s.ru) + ' — 8+: <b>' + s.pay[0] + 'x</b> • 10+: <b>' + s.pay[1] + 'x</b> • 12+: <b>' + s.pay[2] + 'x</b></div>'
    ).join('');
  }
  const note = $('olPayNote');
  if (note) {
    note.textContent = 'Зевс (SCATTER): 4+ символа — 15 FREE SPINS, выплаты 3x/5x/100x. Крылатые орбы x2–500 умножают выигрыш; во FREE SPINS они накапливаются.';
  }
}

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

/* Множители орбов Зевса как в оригинале: x2, x3, x4, x5, x6, x8, x10, x12, x15, x25, x50, x100, x500 */

/* Защита от «прыжка» страницы во время спина:
   если браузер сам сдвинет scroll (из-за изменения высоты блоков),
   возвращаем пользователя на ту же позицию. Ручной скролл не трогаем. */
function gameScrollGuard() {
  const startY = window.scrollY;
  let userMoved = false;
  let restoring = false;

  const onUser = () => { userMoved = true; };
  const onScroll = () => {
    if (userMoved || restoring) return;
    if (Math.abs(window.scrollY - startY) > 1) {
      restoring = true;
      window.scrollTo(0, startY);
      requestAnimationFrame(() => { restoring = false; });
    }
  };

  window.addEventListener('wheel', onUser, { passive: true });
  window.addEventListener('touchmove', onUser, { passive: true });
  window.addEventListener('keydown', onUser);
  window.addEventListener('scroll', onScroll, { passive: true });

  return function release() {
    window.removeEventListener('wheel', onUser);
    window.removeEventListener('touchmove', onUser);
    window.removeEventListener('keydown', onUser);
    window.removeEventListener('scroll', onScroll);
  };
}

function olSaveBonus() {
  const active = ol.freeLeft > 0 || (ol.bonusWinTotal || 0) > 0 || ol.pendingSeed !== null;
  state.olBonus = active ? {
    freeLeft: ol.freeLeft,
    freeBet: ol.freeBet,
    totalMult: ol.totalMult,
    bonusWinTotal: ol.bonusWinTotal,
    spinsUsed: ol.spinsUsed,
    pendingSeed: ol.pendingSeed
  } : null;
  save();
}

function olScheduleSpin(delay, isFree, seed, paidJournal) {
  if (ol.timer) { clearTimeout(ol.timer); ol.timer = null; }
  const token = ol.runtimeToken;
  ol.timer = setTimeout(() => {
    ol.timer = null;
    if (token !== ol.runtimeToken) return;
    /* Отложенный платный спин продолжается только при включённом AUTO.
       Принудительное восстановление журнала всегда имеет paidJournal. */
    if (!isFree && !paidJournal && !ol.auto) return;
    olSpin(isFree, seed, paidJournal);
  }, Math.max(0, Number(delay) || 0));
}

function resetOlympusRuntime() {
  if (ol.timer) { clearTimeout(ol.timer); ol.timer = null; }
  ol.runtimeToken++;
  ol.spinning = false;
  ol.auto = false;
  ol.freeLeft = 0;
  ol.freeBet = 0;
  ol.totalMult = 0;
  ol.bonusWinTotal = 0;
  ol.spinsUsed = 0;
  ol.pendingSeed = null;
  ol.shownWin = 0;
  const auto = $('olAutoBtn');
  if (auto) {
    auto.classList.remove('active');
    auto.textContent = 'AUTO';
  }
  const mainBtn = $('olMainBtn');
  if (mainBtn) {
    mainBtn.disabled = false;
    mainBtn.textContent = 'СПИН';
    mainBtn.classList.remove('stop');
    mainBtn.classList.add('spin-btn');
  }
}

function restoreOlympusBonus() {
  const ob = normalizeOlBonus(state.olBonus);
  if (!ob) {
    ol.freeLeft = 0;
    ol.freeBet = 0;
    ol.totalMult = 0;
    ol.bonusWinTotal = 0;
    ol.spinsUsed = 0;
    ol.pendingSeed = null;
    olBonusUI();
    restoreOlympusPendingSpin();
    return;
  }
  ol.freeLeft = ob.freeLeft;
  ol.freeBet = ob.freeBet;
  ol.totalMult = ob.totalMult;
  ol.bonusWinTotal = ob.bonusWinTotal;
  ol.spinsUsed = ob.spinsUsed;
  ol.pendingSeed = ob.pendingSeed;
  olBonusUI();
  olBottom(0, ob.freeBet, Math.max(1, ol.totalMult), 0);
  if ($('olStatus')) {
    $('olStatus').textContent = ob.pendingSeed !== null
      ? 'БОНУСНАЯ ИГРА продолжается: повторяем последний спин'
      : 'БОНУСНАЯ ИГРА продолжается: осталось ' + ob.freeLeft + ' фриспинов';
  }
  if (ol.freeLeft <= 0 && ol.pendingSeed !== null) {
    /* Защитный сценарий: последний фриспин уже записан в журнал, но его
       результат ещё не зачислен. Повторяем именно этот seed и закрываем
       бонус, не оставляя freeLeft=0 в состоянии. */
    ol.spinsUsed = MAX_FREE_SPINS;
    olSaveBonus();
  }
  if (ol.freeLeft <= 0 && ol.pendingSeed === null) {
    /* Последний фриспин уже завершён, но reload случился до зачисления
       агрегированной выплаты. Закрываем бонус ровно один раз. */
    if (ol.bonusWinTotal > 0) {
      const bonusPayout = ol.bonusWinTotal;
      state.balance += bonusPayout;
      addPayoutXp(bonusPayout, 'ol-bonus');
      showToast('Бонусная игра завершена · общий выигрыш +' + fmt(bonusPayout) + ' ₽', 'success');
    }
    ol.freeBet = 0;
    ol.totalMult = 0;
    ol.bonusWinTotal = 0;
    ol.spinsUsed = 0;
    olSaveBonus();
    return;
  }
  if (ol.inited) {
    olScheduleSpin(700, true, ol.pendingSeed !== null ? ol.pendingSeed : undefined);
  }
}

function restoreOlympusPendingSpin() {
  const journal = normalizePendingPaidSpin(state.olPendingSpin, 1000000, true);
  if (!journal) {
    state.olPendingSpin = null;
    return;
  }
  const betInput = $('olBetBar');
  if (betInput) betInput.value = journal.bet.toFixed(0);
  const anteBox = $('olAnte');
  if (anteBox) anteBox.checked = journal.ante;
  if ($('olStatus')) $('olStatus').textContent = 'Восстанавливаем последний платный спин…';
  if (ol.inited) olScheduleSpin(700, false, undefined, journal);
}

async function olSpin(isFree, pendingSeed, paidJournal) {
  if (ol.spinning) return;
  const hasPending = isFree && (pendingSeed !== undefined && pendingSeed !== null || ol.pendingSeed !== null);
  if (isFree && ol.freeLeft <= 0 && !hasPending) return;
  const resumePaid = !isFree
    ? normalizePendingPaidSpin(paidJournal || state.olPendingSpin, 1000000, true)
    : null;
  const inputBet = parseInt($('olBetBar').value, 10);
  const ante = resumePaid ? resumePaid.ante : !!($('olAnte') && $('olAnte').checked);
  if (!isFree && !resumePaid) {
    if (!inputBet || inputBet < 1) { showToast('Введите ставку', 'error'); return; }
    const cost = ante ? Math.round(inputBet * 1.25) : inputBet;
    if (cost > state.balance) { showToast('Недостаточно средств', 'error'); return; }
  }
  const bet = isFree ? (ol.freeBet || inputBet || 100)
                     : (resumePaid ? resumePaid.bet : (ante ? Math.round(inputBet * 1.25) : inputBet));

  const token = ol.runtimeToken;
  const journalSeed = resumePaid
    ? resumePaid.seed
    : (hasPending
      ? (pendingSeed !== undefined && pendingSeed !== null ? Number(pendingSeed) >>> 0 : ol.pendingSeed >>> 0)
      : randomUint32());
  const rng = makeSeededRandom(journalSeed);
  const configuredScatterPercent = (state.gameSettings && state.gameSettings.olScatterChance)
    ? Number(state.gameSettings.olScatterChance) : 4.5;
  const paidScatterPercent = resumePaid
    ? resumePaid.scatterChance
    : (ante ? 3 : configuredScatterPercent);
  const paidScatterChance = Math.max(0, Math.min(100, paidScatterPercent)) / 100;
  let eventXp = isFree ? 2 : 0;

  ol.spinning = true;
  const releaseScrollGuard = gameScrollGuard();
  const mainBtn = $('olMainBtn');
  if (mainBtn) {
    mainBtn.textContent = 'СПИН';
    mainBtn.classList.remove('stop');
    mainBtn.classList.add('spin-btn');
    mainBtn.disabled = true;
  }
  if (isFree) {
    /* Seed сохраняется до анимации: reload повторяет ровно этот фриспин. */
    ol.pendingSeed = journalSeed;
    olSaveBonus();
  } else if (!resumePaid) {
    /* Ставка, stake XP и seed фиксируются одним снимком. После reload
       спин повторяется, но ставка и XP повторно не списываются. */
    state.balance -= bet;
    addStakeXp(bet, 'ol');
    state.olPendingSpin = {
      seed: journalSeed,
      bet,
      ante,
      scatterChance: paidScatterPercent
    };
    save();
  }

  $('olWin').textContent = '';
  olBottom(0, bet, isFree ? Math.max(1, ol.totalMult) : 1, 0);
  olBonusUI();
  $('olStatus').textContent = isFree
    ? 'БОНУСНАЯ ИГРА! FREE SPINS · общий множитель x' + Math.max(1, ol.totalMult)
    : (ante ? 'Ante Bet x1.25 · ставка ' + fmt(bet) + ' ₽ · ищи 8+ символов'
            : 'Спин... ищи 8+ одинаковых символов');

  let grid = Array.from({ length: 30 }, () =>
    randomOlSym(isFree, ante, rng, isFree ? undefined : paidScatterChance));
  const scatterCount = grid.filter(id => id === OL_SCATTER).length;

  const scatterPay = scatterCount >= 4
    ? bet * (scatterCount >= 6 ? 100 : (scatterCount === 5 ? 5 : 3)) : 0;

  let retriggerSpins = 0;
  let triggeredBonus = false;
  if (!isFree && scatterCount >= 4) {
    triggeredBonus = true;
    eventXp += 25;
    showToast('Зевс дарит ' + OL_FS_TRIGGER + ' FREE SPINS! +25 XP', 'success');
  } else if (isFree && scatterCount >= 3) {
    retriggerSpins = Math.min(
      OL_FS_RETRIGGER,
      Math.max(0, MAX_FREE_SPINS - ol.spinsUsed - 1)
    );
    eventXp += 15;
    showToast('+' + retriggerSpins + ' FREE SPINS! +15 XP', 'success');
  }

  let spinMult = 0;
  let spinTotalMult = isFree ? ol.totalMult : 1;
  let payoutX = 0;
  let tumbleCount = 0;

  await olRender(grid);
  await sleep(olDelay(400));
  if (token !== ol.runtimeToken) { releaseScrollGuard(); return; }

  for (let step = 0; step < 10; step++) {
    const counts = {};
    grid.forEach(id => { counts[id] = (counts[id] || 0) + 1; });
    const winSyms = OL_SYMBOLS.filter(s => (counts[s.id] || 0) >= 8);
    if (!winSyms.length) break;
    tumbleCount++;

    await olRender(grid, winSyms.map(s => s.id));
    olBottom(bet * payoutX, bet, isFree ? Math.max(1, spinTotalMult) : Math.max(1, spinMult), tumbleCount);
    await sleep(olDelay(400));
    if (token !== ol.runtimeToken) { releaseScrollGuard(); return; }

    let orbCells = null;
    if (rng() < 0.5) {
      const n = 1 + Math.floor(rng() * 3);
      const idxs = [...Array(30).keys()].sort(() => rng() - 0.5).slice(0, n);
      orbCells = {};
      idxs.forEach(i => {
        const v = OL_ORBS[Math.floor(rng() * OL_ORBS.length)];
        orbCells[i] = v;
        spinMult += v;
        if (isFree) spinTotalMult += v;
        eventXp += 5;
        olBonusUI();
      });
      await olRender(grid, winSyms.map(s => s.id), orbCells);
      await sleep(olDelay(500));
      if (token !== ol.runtimeToken) { releaseScrollGuard(); return; }
    }

    winSyms.forEach(s => {
      const c = counts[s.id];
      const factor = c >= 12 ? 2 : (c >= 10 ? 1 : 0);
      payoutX += s.pay[factor];
    });
    eventXp += 10;
    Sfx.win(false);

    const usedMult = isFree ? Math.max(1, spinTotalMult) : Math.max(1, spinMult);
    olBottom(bet * payoutX * usedMult, bet, usedMult, tumbleCount);

    ol.cells.forEach((cell, i) => {
      if (winSyms.some(s => s.id === grid[i])) cell.firstElementChild.classList.add('clearing');
    });
    await sleep(olDelay(250));
    if (token !== ol.runtimeToken) { releaseScrollGuard(); return; }

    grid = grid.map(id => winSyms.some(s => s.id === id)
      ? randomOlSym(isFree, ante, rng, isFree ? undefined : paidScatterChance)
      : id);
    await olRender(grid);
    await sleep(olDelay(400));
    if (token !== ol.runtimeToken) { releaseScrollGuard(); return; }
  }

  const usedMult = isFree ? Math.max(1, spinTotalMult) : Math.max(1, spinMult);
  const finalWin = Math.round(bet * payoutX * usedMult) + scatterPay;

  if (finalWin > 0) {
    if (!isFree) {
      state.balance += finalWin;
      addPayoutXp(finalWin, 'ol');
    }
    eventXp += usedMult >= 10 ? 10 : 5;
    const big = usedMult >= 10 || finalWin >= bet * 30;
    Sfx.win(big);
    if (big) launchConfetti(100);
    $('olWin').innerHTML = 'Выигрыш: <b>+' + fmt(finalWin) + ' ₽</b>' +
      (usedMult > 1 ? '<span class="ol-orb-total">Зевс x' + usedMult + '</span>' : '');
    $('olStatus').textContent = isFree ? 'FREE SPINS продолжаются!' :
      (usedMult > 1 ? 'Множители Зевса умножили выигрыш!' : 'Совпадение найдено!');
    olBottom(finalWin, bet, usedMult, tumbleCount);
    showToast(isFree ? 'FREE SPINS: +' + fmt(finalWin) + ' ₽' : 'Олимп: +' + fmt(finalWin) + ' ₽', 'success');
  } else {
    Sfx.lose();
    $('olStatus').textContent = isFree ? 'FREE SPINS: мимо' : 'Мимо. Крути ещё!';
    $('olWin').textContent = '';
    olBottom(0, bet, usedMult, tumbleCount);
  }

  if (token !== ol.runtimeToken) { releaseScrollGuard(); return; }

  if (isFree) {
    /* Фриспин, накопленная выплата, множитель и событийный XP
       фиксируются одним сохранением. Общий лимит считается по реально
       сыгранным фриспинам, поэтому ретриггер не может продлить бонус бесконечно. */
    ol.spinsUsed = Math.min(MAX_FREE_SPINS, ol.spinsUsed + 1);
    const nextFreeLeft = Math.min(
      Math.max(0, MAX_FREE_SPINS - ol.spinsUsed),
      Math.max(0, ol.freeLeft - 1) + retriggerSpins
    );
    ol.freeLeft = nextFreeLeft;
    ol.totalMult = spinTotalMult;
    ol.bonusWinTotal += finalWin;
    ol.pendingSeed = null;
    if (eventXp > 0) addEventXp(eventXp, 'ol-free-spin-events');

    if (nextFreeLeft > 0) {
      olSaveBonus();
    } else {
      /* Агрегированная выплата зачисляется и оплачивается XP один раз. */
      const bonusPayout = ol.bonusWinTotal;
      if (bonusPayout > 0) {
        state.balance += bonusPayout;
        addPayoutXp(bonusPayout, 'ol-bonus');
        showToast('Бонусная игра завершена · общий выигрыш +' + fmt(bonusPayout) + ' ₽', 'success');
      }
      ol.freeBet = 0;
      ol.totalMult = 0;
      ol.bonusWinTotal = 0;
      ol.spinsUsed = 0;
      olSaveBonus();
    }
  } else {
    if (eventXp > 0) addEventXp(eventXp, 'ol-events');
    state.olPendingSpin = null;
    if (triggeredBonus) {
      /* Бонус создаётся только после полного расчёта платного спина.
         Ставка, выплата, trigger XP и бонус попадают в один снимок. */
      ol.freeLeft = Math.min(MAX_FREE_SPINS, OL_FS_TRIGGER);
      ol.freeBet = bet;
      ol.totalMult = 0;
      ol.bonusWinTotal = 0;
      ol.spinsUsed = 0;
      ol.pendingSeed = null;
      olSaveBonus();
    } else {
      save();
    }
  }

  ol.spinning = false;
  releaseScrollGuard();
  olBonusUI();

  const olSpinBtnEnd = $('olMainBtn');
  if (olSpinBtnEnd) {
    olSpinBtnEnd.disabled = false;
    olSpinBtnEnd.textContent = 'СПИН';
    olSpinBtnEnd.classList.remove('stop');
    olSpinBtnEnd.classList.add('spin-btn');
  }

  if (isFree && ol.freeLeft > 0) {
    olBottom(finalWin > 0 ? finalWin : 0, bet, Math.max(1, ol.totalMult), tumbleCount);
    olScheduleSpin(olDelay(1000), true);
    return;
  }

  if (isFree) {
    olBottom(finalWin > 0 ? finalWin : 0, bet, 1, tumbleCount);
  } else if (ol.freeLeft > 0) {
    /* Оплаченный спин запустил бонус — он не расходует фриспин. */
    olScheduleSpin(olDelay(1000), true);
    return;
  }

  if (ol.auto) olScheduleSpin(olDelay(800), false);
}

function olBonusUI() {
  const b = $('olBonusBanner');
  if (!b) return;
  const active = ol.freeLeft > 0;
  b.classList.toggle('show', active);
  if (active) {
    const set = (id, val) => { const el = $(id); if (el) el.textContent = val; };
    set('olBonusCount', String(ol.freeLeft));
    set('olBonusMult', 'x' + Math.max(1, ol.totalMult));
    set('olBonusWinTotal', fmt(ol.bonusWinTotal) + ' ₽');
  }
}

function updateOlPrices() {
  const raw = parseInt($('olBetBar').value, 10) || 100;
  const mult = (state.gameSettings && state.gameSettings.olBonusPriceMult) ? state.gameSettings.olBonusPriceMult : 100;
  const buy = $('olBuyBtn');
  if (buy) buy.textContent = 'КУПИТЬ БОНУС — ' + fmt(raw * mult) + ' ₽';
  const ante = $('olAnte') && $('olAnte').checked;
  const hint = $('olCostHint');
  if (hint) hint.textContent = ante
    ? 'Ante Bet: ставка ' + fmt(Math.round(raw * 1.25)) + ' ₽ · Зевс выпадает чаще'
    : '';
}

function buyOlBonus() {
  if (ol.spinning || ol.freeLeft > 0) return;
  const raw = parseInt($('olBetBar').value, 10);
  if (!raw || raw < 1) { showToast('Введите ставку', 'error'); return; }
  const price = raw * (state.gameSettings ? state.gameSettings.olBonusPriceMult : 100);
  if (price > state.balance) {
    showToast('Недостаточно средств (нужно ' + fmt(price) + ' ₽)', 'error');
    return;
  }
  Sfx.click();
  state.balance -= price;
  addStakeXp(price, 'ol-buy');
  ol.freeLeft = Math.min(MAX_FREE_SPINS, OL_FS_BUY);
  ol.freeBet = raw;
  ol.totalMult = 0;
  ol.bonusWinTotal = 0;
  ol.spinsUsed = 0;
  ol.pendingSeed = null;
  state.olPendingSpin = null;
  olSaveBonus();
  showToast('Бонус куплен за ' + fmt(price) + ' ₽: ' + OL_FS_BUY + ' FREE SPINS!', 'success');
  olBonusUI();
  olScheduleSpin(olDelay(700), true);
}

function initOlympus() {
  if (!$('olGrid') || ol.inited) return;
  ol.inited = true;
  renderOlPaytable();
  olRender(Array.from({ length: 30 }, () => randomOlSym(false, false)));
  olBottom(0, parseInt($('olBetBar').value, 10) || 100, 1, 0);
  restoreOlympusBonus();
  const mainBtn = $('olMainBtn');
  if (mainBtn) mainBtn.addEventListener('click', () => {
    if (ol.spinning) return;
    olSpin(ol.freeLeft > 0);
  });
  if (mainBtn) mainBtn.addEventListener('touchstart', (e) => {
    e.preventDefault();
    if (ol.spinning) return;
    olSpin(ol.freeLeft > 0);
  }, { passive: false });
  const buy = $('olBuyBtn');
  if (buy) buy.addEventListener('click', buyOlBonus);
  const auto = $('olAutoBtn');
  if (auto) auto.addEventListener('click', () => {
    ol.auto = !ol.auto;
    auto.classList.toggle('active');
    auto.textContent = ol.auto ? 'СТОП AUTO' : 'AUTO';
  });
  const betBar = $('olBetBar');
  if (betBar) betBar.addEventListener('input', () => {
    const v = betBar.value.replace(/\D/g, '').slice(0, 7);
    if (v) betBar.value = v;
    updateOlPrices();
  });
  const ante = $('olAnte');
  if (ante) ante.addEventListener('change', updateOlPrices);
  updateOlPrices();
}

/* ======================= SWEET BONANZA ======================= */
/* Настоящие символы и таблица выплат Pragmatic Play (Sweet Bonanza):
     • выплаты за 8–9 / 10–11 / 12+ одинаковых символов в любом месте;
     • SCATTER (леденец): 4+ → 10 FREE SPINS, выплаты 3x/5x/100x;
     • бомбы x2–x100 только в FREE SPINS: срабатывают и исчезают,
       а выданный множитель остаётся активным до конца бонуса. */
const BN_SYMBOLS = [
  { id: 'banana',  ru: 'Банан',            color: '#ffd93d', pay: [0.25, 0.75, 2],  w: 3.2, img: 'img/bonanza/banana.png' },
  { id: 'grapes',  ru: 'Виноград',         color: '#7c4dff', pay: [0.4, 0.9, 4],    w: 2.8, img: 'img/bonanza/grapes.png' },
  { id: 'melon',   ru: 'Арбуз',            color: '#22c55e', pay: [0.5, 1, 5],      w: 2.4, img: 'img/bonanza/watermelon.png' },
  { id: 'plum',    ru: 'Слива',            color: '#e879f9', pay: [0.8, 1.2, 8],    w: 2.2, img: 'img/bonanza/plum.png' },
  { id: 'apple',   ru: 'Яблоко',           color: '#ef4444', pay: [1, 1.5, 10],     w: 2.0, img: 'img/bonanza/apple.png' },
  { id: 'jblue',   ru: 'Синяя конфета',    color: '#3b82f6', pay: [1.5, 2, 12],     w: 1.8, img: 'img/bonanza/jelly-blue.png' },
  { id: 'jgreen',  ru: 'Зелёный кристалл', color: '#16a34a', pay: [2, 5, 15],       w: 1.6, img: 'img/bonanza/jelly-green.png' },
  { id: 'jpurple', ru: 'Фиолетовый кристалл', color: '#d946ef', pay: [2.5, 10, 25], w: 1.4, img: 'img/bonanza/jelly-purple.png' },
  { id: 'heart',   ru: 'Сердце',           color: '#ff2d55', pay: [10, 25, 50],     w: 1.2, img: 'img/bonanza/heart.png' }
];
const BN_SCATTER = 'scatter';
const BN_BOMB = 'bomb';
const BN_COUNT_STEPS = [8, 10, 12];
const BN_WEIGHT_SUM = BN_SYMBOLS.reduce((a, s) => a + s.w, 0);
const BN_BOMB_VALUES = [2, 2, 2, 3, 3, 5, 5, 8, 8, 10, 10, 15, 20, 25, 50, 100];
/* 4+ леденца в основной игре — 10 FREE SPINS */
const BN_FS_BASE = 10;
/* 3+ леденца во время бонуса — +5 FREE SPINS */
const BN_FS_RETRIGGER = 5;
/* выплаты за скаттер (× ставки) */
const BN_SCATTER_PAY = { 3: 0, 4: 3, 5: 5, 6: 100, 7: 100, 8: 100 };
const BN_MAX_FS = 100;

let bn = {
  inited: false, spinning: false, freeLeft: 0, freeBet: 0,
  totalMult: 0, bonusWinTotal: 0, spinsUsed: 0, auto: false, cells: [], bombs: {}, shownWin: 0,
  pendingSeed: null, pendingScatterChance: 0, timer: null, runtimeToken: 0
};
/* скорость анимаций — как у Олимпа (×2, чтобы каскады читались) */
const BN_SPEED = 2;
const bnDelay = ms => Math.round(ms * BN_SPEED);

const BN_GLYPH_CACHE = {};
/* запасные SVG-иконки на случай, если PNG не загрузился */
function bnGlyph(id) {
  if (BN_GLYPH_CACHE[id]) return BN_GLYPH_CACHE[id];
  const g = {
    banana: '<path d="M7 25 q0 -14 13 -16 q7 -1 8 -4 q1 3 -2 6 q-5 5 -6 12 q-1 6 -7 6 q-6 0 -6 -4z" fill="#ffd93d" stroke="#d9a404" stroke-width=".8"/>' +
      '<path d="M9 24 q2 -11 13 -15" fill="none" stroke="#fff59d" stroke-width="1.4" opacity=".8"/>' +
      '<path d="M26 5 l3 -2 l-1 4z" fill="#8d6e00"/>',
    grapes: '<path d="M16 9 q0 -5 5 -6" fill="none" stroke="#7c3f00" stroke-width="2.2" stroke-linecap="round"/>' +
      '<path d="M21 3 q5 -1 6 3 q-4 2 -6 -3z" fill="#34d399"/>' +
      '<circle cx="9.5" cy="14" r="5.2" fill="#6d5cf0"/>' +
      '<circle cx="16" cy="12" r="5.6" fill="#8b7bff"/>' +
      '<circle cx="22" cy="16" r="5" fill="#5b4bd6"/>' +
      '<circle cx="12" cy="21" r="5.4" fill="#7c6bf5"/>' +
      '<circle cx="19" cy="22.5" r="5" fill="#6d5cf0"/>' +
      '<circle cx="13.5" cy="13" r="1.7" fill="#fff" opacity=".45"/>',
    melon: '<ellipse cx="15" cy="16" rx="12" ry="9.5" fill="#22c55e"/>' +
      '<path d="M8 8 q3 8 1 16 M15 6.5 q0 9 0 19 M22 8 q-3 8 -1 16" fill="none" stroke="#15803d" stroke-width="1.8"/>' +
      '<ellipse cx="10" cy="12" rx="2.6" ry="1.5" fill="#fff" opacity=".45" transform="rotate(-20 10 12)"/>',
    plum: '<circle cx="15" cy="18" r="11" fill="#e879f9"/>' +
      '<circle cx="15" cy="18" r="11" fill="none" stroke="#a21caf" stroke-width="1.2"/>' +
      '<path d="M16 7 q1 -4 5 -4" fill="none" stroke="#7c3f00" stroke-width="1.8" stroke-linecap="round"/>' +
      '<path d="M20 4 q4 -2 6 2 q-4 2 -6 -2z" fill="#22c55e"/>' +
      '<ellipse cx="11" cy="13" rx="3" ry="2" fill="#fff" opacity=".4" transform="rotate(-25 11 13)"/>',
    apple: '<path d="M15 10 q-9 -4 -10 6 q-1 10 6 13 q3 1 4 -1 q2 2 5 0 q7 -4 6 -13 q-1 -9 -10 -5z" fill="#ef4444"/>' +
      '<path d="M15 10 q0 -6 4 -8 q1 5 -4 8z" fill="#15803d"/>' +
      '<path d="M16.5 8.5 q0 -4.5 5 -5.5" fill="none" stroke="#7c3f00" stroke-width="2" stroke-linecap="round"/>' +
      '<ellipse cx="9.5" cy="17" rx="2.4" ry="3.4" fill="#fff" opacity=".35" transform="rotate(-20 9.5 17)"/>',
    jblue: '<rect x="6" y="7" width="18" height="18" rx="8" fill="#3b82f6"/>' +
      '<rect x="10" y="11" width="10" height="10" rx="4.5" fill="none" stroke="#1d4ed8" stroke-width="1.6"/>' +
      '<ellipse cx="10" cy="12" rx="2.4" ry="1.5" fill="#fff" opacity=".5" transform="rotate(-30 10 12)"/>',
    jgreen: '<path d="M15 3 L26 10 L22 25 H8 L4 10 Z" fill="#16a34a"/>' +
      '<path d="M15 3 L15 25 H8 L4 10 Z" fill="#fff" opacity=".14"/>' +
      '<path d="M11 12 q4 -3 8 0 q0 5 -4 7 q-4 -2 -4 -7z" fill="none" stroke="#bbf7d0" stroke-width="1.6" opacity=".8"/>' +
      '<ellipse cx="11" cy="9" rx="2.4" ry="1.4" fill="#fff" opacity=".45" transform="rotate(-30 11 9)"/>',
    jpurple: '<rect x="5" y="7" width="20" height="18" rx="6" fill="#d946ef"/>' +
      '<rect x="9" y="11" width="12" height="10" rx="4" fill="none" stroke="#a21caf" stroke-width="1.6"/>' +
      '<ellipse cx="10" cy="12" rx="2.6" ry="1.5" fill="#fff" opacity=".5" transform="rotate(-30 10 12)"/>',
    heart: '<path d="M15 28 C4.5 20.5 2.5 13.5 6.5 8.5 C10 4 15 6.5 15 11.5 C15 6.5 20 4 23.5 8.5 C27.5 13.5 25.5 20.5 15 28 Z" fill="#ff2d55"/>' +
      '<path d="M15 28 C4.5 20.5 2.5 13.5 6.5 8.5 C8.5 6 11.5 5.8 13.5 7.4 C10.5 11 10.5 20 15 28 Z" fill="#fff" opacity=".16"/>' +
      '<ellipse cx="9.5" cy="11.5" rx="2" ry="2.8" fill="#fff" opacity=".45" transform="rotate(-25 9.5 11.5)"/>',
    scatter: '<rect x="13.8" y="15" width="2.6" height="15" rx="1.3" fill="#f8fafc"/>' +
      '<circle cx="15" cy="12" r="10" fill="#fff"/>' +
      '<path d="M15 12 q3.6 -4 6.6 -.6 q2.6 3 -1 5.5 q-3.6 2.5 -6 -.5 q-2 -2.6 .4 -4.6" fill="none" stroke="#ff4f95" stroke-width="2.6" stroke-linecap="round"/>' +
      '<circle cx="15" cy="12" r="10" fill="none" stroke="#e11d48" stroke-width="1.2"/>' +
      '<ellipse cx="11.5" cy="7.5" rx="2.2" ry="1.5" fill="#fff" opacity=".85" transform="rotate(-25 11.5 7.5)"/>',
    bomb: '<circle cx="15" cy="17" r="11.5" fill="#ff4f95"/>' +
      '<path d="M4 11 q11 4 22 0 l0 3 q-11 4 -22 0z" fill="#fbbf24"/>' +
      '<path d="M4 18 q11 4 22 0 l0 3 q-11 4 -22 0z" fill="#38bdf8"/>' +
      '<path d="M4 24 q11 3 22 0 l-1 3 q-10 3 -20 0z" fill="#a855f7"/>' +
      '<path d="M16 6 q2 -4 5 -4" fill="none" stroke="#d97706" stroke-width="2.2" stroke-linecap="round"/>' +
      '<ellipse cx="9" cy="10" rx="3" ry="1.8" fill="#fff" opacity=".55" transform="rotate(-25 9 10)"/>'
  };
  const out = '<svg viewBox="0 0 30 32" xmlns="http://www.w3.org/2000/svg">' + (g[id] || g.heart) + '</svg>';
  BN_GLYPH_CACHE[id] = out;
  return out;
}

/* основной символ — настоящая PNG-иконка, SVG только как запасной вариант */
function bnSymHtml(id) {
  const s = BN_SYMBOLS.find(x => x.id === id);
  const src = s ? s.img : 'img/bonanza/scatter.png';
  const alt = s ? s.ru : 'Леденец';
  return '<img src="' + src + '" alt="' + escapeHtml(alt) + '" data-sym="' + escapeHtml(s ? s.id : BN_SCATTER) + '" onerror="bnImgFail(this)">';
}
window.bnImgFail = function (el) {
  el.onerror = null;
  const id = el.dataset.sym || BN_SCATTER;
  const wrap = el.parentElement;
  if (wrap) wrap.innerHTML = bnGlyph(id);
};

function bnColor(v) {
  if (v && typeof v === 'object') return '#fbbf24';
  if (v === BN_SCATTER) return '#ff4f95';
  const s = BN_SYMBOLS.find(x => x.id === v);
  return s ? s.color : '#ff6fae';
}

function bnScatterChance() {
  const gs = state.gameSettings || {};
  const v = parseFloat(gs.sbScatterChance);
  return isNaN(v) ? 2.2 : v;
}

function bnRandomSym(scatterChance, rng) {
  const random = typeof rng === 'function' ? rng : Math.random;
  if (random() < (scatterChance / 100)) return BN_SCATTER;
  let r = random() * BN_WEIGHT_SUM;
  for (let i = 0; i < BN_SYMBOLS.length; i++) {
    r -= BN_SYMBOLS[i].w;
    if (r <= 0) return BN_SYMBOLS[i].id;
  }
  return BN_SYMBOLS[BN_SYMBOLS.length - 1].id;
}

/* В оригинале символы идут «лентами» (reel strips): одинаковые предметы
   стоят подряд. Поэтому 8+ совпадений выпадают часто, а не раз в сто спинов.
   Здесь собираем колонку из групп по 1–4 одинаковых символа. */
function bnNewRuns(count, scatterChance, rng) {
  const random = typeof rng === 'function' ? rng : Math.random;
  const out = [];
  while (out.length < count) {
    const sym = bnRandomSym(scatterChance, rng);
    let run = 1;
    if (sym !== BN_SCATTER) {
      const rr = random();
      if (rr > 0.93) run = 4;
      else if (rr > 0.74) run = 3;
      else if (rr > 0.44) run = 2;
    }
    for (let k = 0; k < run && out.length < count; k++) out.push(sym);
  }
  return out;
}

/* поле 6×5: каждая колонка — лента с кластерами одинаковых символов */
function bnMakeGrid(scatterChance, rng) {
  const grid = new Array(30);
  for (let c = 0; c < 6; c++) {
    const col = bnNewRuns(5, scatterChance, rng);
    for (let r = 0; r < 5; r++) grid[r * 6 + c] = col[r];
  }
  return grid;
}

/* сумма множителей всех бомб на поле */
function bnBombSum(grid) {
  let s = 0;
  (grid || []).forEach(v => { if (v && typeof v === 'object' && v.bomb) s += v.bomb; });
  return s;
}

/* Бомба срабатывает: её множитель уже сохранён в общем множителе,
   поэтому с клетки убирается сама бомба и приходит обычный символ. */
function bnClearBombs(grid, scatterChance, rng) {
  const next = (grid || []).slice();
  next.forEach((v, i) => {
    if (v && typeof v === 'object' && v.bomb) next[i] = bnRandomSym(scatterChance, rng);
  });
  return next;
}

/* ячейки создаются один раз — иначе анимация начинается заново */
function bnBuildCells() {
  const g = $('bnGrid');
  if (!g || bn.cells.length) return;
  g.innerHTML = '';
  bn.cells = [];
  for (let i = 0; i < 30; i++) {
    const cell = document.createElement('div');
    cell.className = 'bn-cell';
    cell.innerHTML = '<div class="bn-sym"></div>';
    g.appendChild(cell);
    bn.cells.push(cell);
  }
}

function bnBombHtml(v) {
  return '<span class="bn-bomb">' +
    '<img src="img/bonanza/bomb.png" alt="" data-sym="bomb" onerror="bnImgFail(this)">' +
    '<b>x' + v + '</b></span>';
}

function bnRender(grid, winIds) {
  const g = $('bnGrid');
  if (!g) return;
  bnBuildCells();

  grid.forEach((v, i) => {
    const cell = bn.cells[i];
    const sym = cell.firstElementChild;
    sym.classList.remove('clearing');
    const bomb = !!(v && typeof v === 'object' && v.bomb);
    const key = bomb ? 'b' + v.bomb : String(v);
    if (cell.dataset.sym !== key) {
      cell.dataset.sym = key;
      sym.innerHTML = bomb ? bnBombHtml(v.bomb) : (v === BN_SCATTER ? bnSymHtml(BN_SCATTER) : bnSymHtml(v));
      sym.className = 'bn-sym' + (bomb ? ' bomb' : '') + (v === BN_SCATTER ? ' scatter' : '');
      sym.style.setProperty('--bnc', bnColor(v));
      sym.classList.add('dropping');
      sym.style.transitionDelay = bnDelay((i % 6) * 16) + 'ms';
      requestAnimationFrame(() => requestAnimationFrame(() => {
        sym.classList.remove('dropping');
        setTimeout(() => { sym.style.transitionDelay = ''; }, bnDelay(420));
      }));
    }
    cell.classList.toggle('win', !!(winIds && winIds.indexOf(v) !== -1));
  });
}

/* каскад: выигравшие конфеты исчезают, леденцы остаются на месте */
function bnTumble(grid, winSet, scatterChance, rng) {
  const next = new Array(30);
  for (let c = 0; c < 6; c++) {
    const pinned = {};
    const keep = [];
    for (let r = 0; r < 5; r++) {
      const i = r * 6 + c;
      const v = grid[i];
      if (v === BN_SCATTER) pinned[r] = v;
      else if (v && typeof v === 'object') { /* бомба уже сработала и исчезает */ }
      else if (winSet.has(v)) { /* выигравшая конфета исчезает */ }
      else keep.push(v);
    }
    /* свободные ячейки колонки: сначала внизу — уцелевшие символы */
    const freeRows = [];
    for (let r = 0; r < 5; r++) if (!(r in pinned)) freeRows.push(r);
    let k = keep.length - 1;
    const newRows = [];
    for (let idx = freeRows.length - 1; idx >= 0; idx--) {
      const r = freeRows[idx];
      if (k >= 0) next[r * 6 + c] = keep[k--];
      else { next[r * 6 + c] = null; newRows.push(r); }
    }
    /* сверху приходят новые символы — тоже лентами */
    newRows.sort((a, b) => a - b);
    const syms = bnNewRuns(newRows.length, scatterChance, rng);
    newRows.forEach((r, i) => { next[r * 6 + c] = syms[i]; });
    /* закреплённые леденцы остаются на месте */
    for (const r in pinned) next[r * 6 + c] = pinned[r];
  }
  return next;
}

/* плавный счётчик выигрыша */
let bnWinAnim = null;
function bnBottom(win, bet, mult, tumble) {
  const set = (id, val) => { const el = $(id); if (el) el.textContent = val; };
  const el = $('bnBottomWin');
  if (el) {
    const target = Math.round(win);
    const from = bn.shownWin || 0;
    if (bnWinAnim) cancelAnimationFrame(bnWinAnim);
    if (Math.abs(target - from) < 2) {
      bn.shownWin = target;
      el.textContent = fmt(target) + ' ₽';
    } else {
      const t0 = performance.now();
      const dur = 400;
      const step = (now) => {
        const k = Math.min((now - t0) / dur, 1);
        const e = 1 - Math.pow(1 - k, 3);
        const v = Math.round(from + (target - from) * e);
        bn.shownWin = v;
        el.textContent = fmt(v) + ' ₽';
        if (k < 1) bnWinAnim = requestAnimationFrame(step);
      };
      bnWinAnim = requestAnimationFrame(step);
    }
  }
  set('bnBottomBet', fmt(bet) + ' ₽');
  set('bnBonusWinTotal', fmt(bn.bonusWinTotal) + ' ₽');
  set('bnBottomTumble', String(tumble));
  set('bnBottomFs', bn.freeLeft > 0 ? String(bn.freeLeft) : '—');
}

function renderBnPaytable() {
  const box = $('bnPaytable');
  if (box) {
    box.innerHTML = BN_SYMBOLS.map(s =>
      '<div class="bn-pay-row"><img src="' + s.img + '" alt="" onerror="this.style.display=\'none\'">' +
      escapeHtml(s.ru) + ' — 8+: <b>' + s.pay[0] + 'x</b> • 10+: <b>' + s.pay[1] + 'x</b> • 12+: <b>' + s.pay[2] + 'x</b></div>'
    ).join('');
  }
  const note = $('bnPayNote');
  if (note) {
    note.textContent = 'Леденец (SCATTER): 4+ — 10 FREE SPINS, выплаты 3x/5x/100x. Бомбы x2–x100 выпадают только в FREE SPINS: бомба срабатывает и исчезает, а её множитель остаётся в общем множителе до конца бонуса.';
  }
}

function bnBonusUI() {
  const b = $('bnBonusBanner');
  if (!b) return;
  const active = bn.freeLeft > 0;
  b.classList.toggle('show', active);
  if (active) {
    const set = (id, val) => { const el = $(id); if (el) el.textContent = val; };
    set('bnBonusCount', String(bn.freeLeft));
    set('bnBonusMult', 'x' + Math.max(1, bn.totalMult));
    /* статус тоже показывает актуальный множитель */
    const st = $('bnStatus');
    if (st && bn.spinning) st.textContent = 'FREE SPINS · множитель x' + Math.max(1, bn.totalMult);
  }
}

function bnSaveBonus() {
  const active = bn.freeLeft > 0 || (bn.bonusWinTotal || 0) > 0 || bn.pendingSeed !== null;
  state.sbBonus = active ? {
    freeLeft: bn.freeLeft,
    freeBet: bn.freeBet,
    totalMult: bn.totalMult,
    bonusWinTotal: bn.bonusWinTotal,
    spinsUsed: bn.spinsUsed,
    bombs: Object.assign({}, bn.bombs),
    pendingSeed: bn.pendingSeed,
    pendingScatterChance: bn.pendingScatterChance
  } : null;
  save();
}

function bnScheduleSpin(delay, isFree, seed, paidJournal) {
  if (bn.timer) { clearTimeout(bn.timer); bn.timer = null; }
  const token = bn.runtimeToken;
  bn.timer = setTimeout(() => {
    bn.timer = null;
    if (token !== bn.runtimeToken) return;
    /* Отложенный платный спин продолжается только при включённом AUTO.
       Принудительное восстановление журнала всегда имеет paidJournal. */
    if (!isFree && !paidJournal && !bn.auto) return;
    bnSpin(isFree, seed, paidJournal);
  }, Math.max(0, Number(delay) || 0));
}

function resetBonanzaRuntime() {
  if (bn.timer) { clearTimeout(bn.timer); bn.timer = null; }
  bn.runtimeToken++;
  bn.spinning = false;
  bn.auto = false;
  bn.freeLeft = 0;
  bn.freeBet = 0;
  bn.totalMult = 0;
  bn.bonusWinTotal = 0;
  bn.spinsUsed = 0;
  bn.pendingSeed = null;
  bn.pendingScatterChance = 0;
  bn.bombs = {};
  bn.shownWin = 0;
  const auto = $('bnAutoBtn');
  if (auto) {
    auto.classList.remove('active');
    auto.textContent = 'AUTO';
  }
  const mainBtn = $('bnMainBtn');
  if (mainBtn) {
    mainBtn.disabled = false;
    mainBtn.textContent = 'СТАРТ';
  }
}

function restoreBonanzaBonus() {
  const sb = normalizeSbBonus(state.sbBonus);
  if (!sb) {
    bn.freeLeft = 0;
    bn.freeBet = 0;
    bn.totalMult = 0;
    bn.bonusWinTotal = 0;
    bn.spinsUsed = 0;
    bn.pendingSeed = null;
    bn.pendingScatterChance = 0;
    bn.bombs = {};
    bnBonusUI();
    restoreBonanzaPendingSpin();
    return;
  }
  bn.freeLeft = sb.freeLeft;
  bn.freeBet = sb.freeBet;
  bn.bonusWinTotal = sb.bonusWinTotal;
  bn.spinsUsed = sb.spinsUsed;
  const legacyBombMult = Object.values(sb.bombs || {}).reduce((a, v) => a + (Number(v) || 0), 0);
  bn.totalMult = Math.max(sb.totalMult || 0, legacyBombMult);
  bn.bombs = {};
  bn.pendingSeed = sb.pendingSeed;
  bn.pendingScatterChance = sb.pendingScatterChance;
  if (legacyBombMult > 0) bnSaveBonus();
  bnBonusUI();
  bnBottom(0, sb.freeBet, Math.max(1, bn.totalMult), 0);
  if ($('bnStatus')) {
    $('bnStatus').textContent = sb.pendingSeed !== null
      ? 'FREE SPINS продолжаются: повторяем последний спин'
      : 'FREE SPINS продолжаются: осталось ' + sb.freeLeft + ' спинов';
  }
  if (bn.freeLeft <= 0 && bn.pendingSeed !== null) {
    /* Защитный сценарий: последний фриспин уже записан в журнал, но его
       результат ещё не зачислен. Повторяем именно этот seed и закрываем
       бонус, не оставляя freeLeft=0 в состоянии. */
    bn.spinsUsed = BN_MAX_FS;
    bnSaveBonus();
  }
  if (bn.freeLeft <= 0 && bn.pendingSeed === null) {
    if (bn.bonusWinTotal > 0) {
      const bonusPayout = bn.bonusWinTotal;
      state.balance += bonusPayout;
      addPayoutXp(bonusPayout, 'sb-bonus');
      showToast('Бонусная игра завершена · общий выигрыш +' + fmt(bonusPayout) + ' ₽', 'success');
    }
    bn.freeBet = 0;
    bn.totalMult = 0;
    bn.bonusWinTotal = 0;
    bn.spinsUsed = 0;
    bn.bombs = {};
    bnSaveBonus();
    return;
  }
  if (bn.inited) {
    bnScheduleSpin(700, true, bn.pendingSeed !== null ? bn.pendingSeed : undefined);
  }
}

function restoreBonanzaPendingSpin() {
  const journal = normalizePendingPaidSpin(state.sbPendingSpin, 1000000, true);
  if (!journal) {
    state.sbPendingSpin = null;
    return;
  }
  const betInput = $('bnBetBar');
  if (betInput) betInput.value = journal.bet.toFixed(0);
  const anteBox = $('bnAnte');
  if (anteBox) anteBox.checked = journal.ante;
  if ($('bnStatus')) $('bnStatus').textContent = 'Восстанавливаем последний платный спин…';
  if (bn.inited) bnScheduleSpin(700, false, undefined, journal);
}

function bnStopAuto() {
  bn.auto = false;
  const auto = $('bnAutoBtn');
  if (auto) {
    auto.classList.remove('active');
    auto.textContent = 'AUTO';
  }
}

function updateBnPrices() {
  const raw = parseInt($('bnBetBar').value, 10) || 100;
  const mult = (state.gameSettings && state.gameSettings.sbBonusPriceMult) ? state.gameSettings.sbBonusPriceMult : 100;
  const anteBox = $('bnAnte');
  const ante = !!(anteBox && anteBox.checked);
  const buy = $('bnBuyBtn');
  if (buy) {
    buy.textContent = 'КУПИТЬ БОНУС ×' + mult;
    /* в оригинале Buy Feature недоступен при Ante Bet */
    buy.disabled = ante;
  }
  const hint = $('bnCostHint');
  if (hint) hint.textContent = ante
    ? 'Ante Bet ×1.25 — ставка ' + fmt(Math.round(raw * 1.25)) + ' ₽ · леденец выпадает чаще'
    : 'Бонус: 10 FREE SPINS за ' + fmt(raw * mult) + ' ₽';
}

async function bnSpin(isFree, pendingSeed, paidJournal) {
  if (bn.spinning) return;
  const hasPending = isFree && (pendingSeed !== undefined && pendingSeed !== null || bn.pendingSeed !== null);
  if (isFree && bn.freeLeft <= 0 && !hasPending) return;
  const resumePaid = !isFree
    ? normalizePendingPaidSpin(paidJournal || state.sbPendingSpin, 1000000, true)
    : null;
  const inputBet = parseInt($('bnBetBar').value, 10);
  /* Ante Bet: ставка ×1.25 и вдвое больше шанс леденца (как в оригинале) */
  const ante = !isFree && (resumePaid ? resumePaid.ante : !!($('bnAnte') && $('bnAnte').checked));
  if (!isFree && !resumePaid) {
    if (!inputBet || inputBet < 1) { showToast('Введите ставку', 'error'); return; }
    const cost = ante ? Math.round(inputBet * 1.25) : inputBet;
    if (cost > state.balance) {
      showToast('Недостаточно средств', 'error');
      bnStopAuto();
      return;
    }
  }
  const bet = isFree ? (bn.freeBet || inputBet || 100)
                     : (resumePaid ? resumePaid.bet : (ante ? Math.round(inputBet * 1.25) : inputBet));

  const token = bn.runtimeToken;
  const baseChance = bnScatterChance();
  const scatterChance = isFree
    ? (hasPending ? bn.pendingScatterChance : baseChance * 1.6)
    : (resumePaid
      ? resumePaid.scatterChance
      : (ante ? baseChance * 2 : baseChance));
  const journalSeed = resumePaid
    ? resumePaid.seed
    : (hasPending
      ? (pendingSeed !== undefined && pendingSeed !== null ? Number(pendingSeed) >>> 0 : bn.pendingSeed >>> 0)
      : randomUint32());
  const rng = makeSeededRandom(journalSeed);
  let eventXp = isFree ? 2 : 0;

  bn.spinning = true;
  const releaseScrollGuard = gameScrollGuard();
  const mainBtn = $('bnMainBtn');
  if (mainBtn) { mainBtn.textContent = 'СПИН'; mainBtn.disabled = true; }

  if (!isFree && !resumePaid) state.stats.sbSpins = (state.stats.sbSpins || 0) + 1;
  if (isFree) {
    /* Seed и исходное состояние сохраняются до анимации. После reload
       повторяется ровно тот же фриспин, а XP начисляется только после него. */
    bn.pendingSeed = journalSeed;
    bn.pendingScatterChance = scatterChance;
    bnSaveBonus();
  } else if (!resumePaid) {
    /* Ставка, stake XP и seed сохраняются вместе. При reload спин
       повторяется без повторного списания ставки и повторного XP. */
    state.balance -= bet;
    addStakeXp(bet, 'sb');
    state.sbPendingSpin = {
      seed: journalSeed,
      bet,
      ante,
      scatterChance
    };
    save();
  }

  $('bnWin').textContent = '';
  bnBottom(0, bet, isFree ? Math.max(1, bn.totalMult) : 1, 0);
  bnBonusUI();
  $('bnStatus').textContent = isFree
    ? 'FREE SPINS · множитель x' + Math.max(1, bn.totalMult)
    : (ante ? 'ANTE BET ×1.25 · ставка ' + fmt(bet) + ' ₽ · ищи 8+ символов'
            : 'Спин... ищи 8+ одинаковых конфет');

  /* поле: обычные конфеты; бомбы появляются только в FREE SPINS */
  let grid = bnMakeGrid(scatterChance, rng);
  if (isFree && rng() < 0.45) {
    const free = [];
    for (let i = 0; i < 30; i++) if (!(grid[i] && typeof grid[i] === 'object')) free.push(i);
    const n = Math.min(free.length, 1 + Math.floor(rng() * 2));
    for (let k = 0; k < n; k++) {
      const idx = free.splice(Math.floor(rng() * free.length), 1)[0];
      const v = BN_BOMB_VALUES[Math.floor(rng() * BN_BOMB_VALUES.length)];
      grid[idx] = { bomb: v };
      eventXp += 5;
    }
  }

  /* Множитель бомбы применяется к текущему спину и остаётся в бонусе.
     До завершения спина он хранится локально, поэтому reload не меняет результат. */
  const bombMult = bnBombSum(grid);
  const spinTotalMult = isFree ? bn.totalMult + bombMult : 1;
  const spinMult = isFree ? Math.max(1, spinTotalMult) : 1;
  if (isFree && bombMult > 0) {
    showToast('Бомбы +×' + bombMult + ' · общий множитель ×' + spinMult, 'success');
  }
  bnBonusUI();

  let payoutX = 0;
  let tumbleCount = 0;

  await bnRender(grid);
  await sleep(bnDelay(450));
  if (token !== bn.runtimeToken) { releaseScrollGuard(); return; }

  /* Бомба показалась, сработала и исчезла: её множитель уже применён
     к текущему спину, а в клетку приходит обычный символ. */
  if (bombMult > 0) {
    grid = bnClearBombs(grid, scatterChance, rng);
    await bnRender(grid);
    await sleep(bnDelay(300));
    if (token !== bn.runtimeToken) { releaseScrollGuard(); return; }
    $('bnStatus').textContent = 'FREE SPINS · множитель x' + spinMult;
  }

  /* скаттеры */
  const scatterCount = grid.filter(v => v === BN_SCATTER).length;
  const scatterPay = scatterCount >= 4
    ? bet * (scatterCount >= 6 ? 100 : (scatterCount === 5 ? 5 : 3))
    : 0;
  let retriggerSpins = 0;
  let triggeredBonus = false;
  if (!isFree && scatterCount >= 4) {
    triggeredBonus = true;
    eventXp += 20;
    showToast(BN_FS_BASE + ' FREE SPINS! +20 XP', 'success');
  } else if (isFree && scatterCount >= 3) {
    retriggerSpins = Math.min(
      BN_FS_RETRIGGER,
      Math.max(0, BN_MAX_FS - bn.spinsUsed - 1)
    );
    eventXp += 20;
    showToast('+' + retriggerSpins + ' FREE SPINS! +20 XP', 'success');
  }
  bnBonusUI();

  for (let step = 0; step < 10; step++) {
    const counts = {};
    grid.forEach(v => {
      if (typeof v === 'string' && v !== BN_SCATTER) counts[v] = (counts[v] || 0) + 1;
    });
    const winSyms = BN_SYMBOLS.filter(s => (counts[s.id] || 0) >= BN_COUNT_STEPS[0]);
    if (!winSyms.length) break;
    tumbleCount++;

    await bnRender(grid, winSyms.map(s => s.id));
    bnBottom(bet * payoutX * spinMult, bet, spinMult, tumbleCount);
    await sleep(bnDelay(380));
    if (token !== bn.runtimeToken) { releaseScrollGuard(); return; }

    winSyms.forEach(s => {
      const c = counts[s.id];
      let stepIdx = BN_COUNT_STEPS.findIndex(th => c >= th);
      if (stepIdx < 0) stepIdx = BN_COUNT_STEPS.length - 1;
      payoutX += s.pay[stepIdx];
    });
    eventXp += 10;
    Sfx.win(false);
    bnBottom(bet * payoutX * spinMult, bet, spinMult, tumbleCount);

    const winSet = new Set(winSyms.map(s => s.id));
    bn.cells.forEach((cell, i) => {
      if (winSet.has(grid[i])) cell.firstElementChild.classList.add('clearing');
    });
    await sleep(bnDelay(260));
    if (token !== bn.runtimeToken) { releaseScrollGuard(); return; }

    grid = bnTumble(grid, winSet, scatterChance, rng);
    await bnRender(grid);
    await sleep(bnDelay(380));
    if (token !== bn.runtimeToken) { releaseScrollGuard(); return; }
  }

  const finalWin = Math.round(bet * payoutX * spinMult) + scatterPay;

  if (finalWin > 0) {
    if (!isFree) {
      state.balance += finalWin;
      addPayoutXp(finalWin, 'sb');
    }
    state.stats.sbWins = (state.stats.sbWins || 0) + 1;
    eventXp += spinMult >= 10 ? 10 : 5;
    const big = spinMult >= 10 || finalWin >= bet * 30;
    Sfx.win(big);
    if (big) launchConfetti(100);
    $('bnWin').innerHTML = 'Выигрыш: <b>+' + fmt(finalWin) + ' ₽</b>' +
      (spinMult > 1 ? '<span class="bn-mult-total">Множитель x' + spinMult + '</span>' : '');
    $('bnStatus').textContent = isFree ? 'FREE SPINS продолжаются!' :
      (spinMult > 1 ? 'Бомбы-множители умножили выигрыш!' : 'Совпадение найдено!');
    bnBottom(finalWin, bet, spinMult, tumbleCount);
    showToast(isFree ? 'FREE SPINS: +' + fmt(finalWin) + ' ₽' : 'Sweet Bonanza: +' + fmt(finalWin) + ' ₽', 'success');
  } else {
    Sfx.lose();
    $('bnStatus').textContent = isFree ? 'FREE SPINS: мимо' : 'Мимо. Крути ещё!';
    $('bnWin').textContent = '';
    bnBottom(0, bet, spinMult, tumbleCount);
  }

  if (token !== bn.runtimeToken) { releaseScrollGuard(); return; }

  if (isFree) {
    /* Один завершённый фриспин фиксируется одним снимком: счётчик,
       накопленная выплата, множитель и событийный XP сохраняются вместе.
       Общий лимит не позволяет ретриггеру бесконечно продлевать бонус. */
    bn.spinsUsed = Math.min(BN_MAX_FS, bn.spinsUsed + 1);
    const nextFreeLeft = Math.min(
      Math.max(0, BN_MAX_FS - bn.spinsUsed),
      Math.max(0, bn.freeLeft - 1) + retriggerSpins
    );
    bn.freeLeft = nextFreeLeft;
    bn.totalMult = spinTotalMult;
    bn.bonusWinTotal += finalWin;
    bn.pendingSeed = null;
    bn.pendingScatterChance = 0;
    if (eventXp > 0) addEventXp(eventXp, 'sb-free-spin-events');

    if (nextFreeLeft > 0) {
      bnSaveBonus();
    } else {
      /* Финальная выплата зачисляется и оплачивается XP ровно один раз. */
      const bonusPayout = bn.bonusWinTotal;
      if (bonusPayout > 0) {
        state.balance += bonusPayout;
        addPayoutXp(bonusPayout, 'sb-bonus');
        showToast('Бонусная игра завершена · общий выигрыш +' + fmt(bonusPayout) + ' ₽', 'success');
      }
      bn.freeBet = 0;
      bn.totalMult = 0;
      bn.bonusWinTotal = 0;
      bn.spinsUsed = 0;
      bn.bombs = {};
      bnSaveBonus();
    }
  } else {
    if (eventXp > 0) addEventXp(eventXp, 'sb-events');
    state.sbPendingSpin = null;
    if (triggeredBonus) {
      /* Бонус запускается после полного расчёта платного спина, поэтому
         ставка, выплата, trigger XP и бонус сохраняются одним снимком. */
      bn.freeLeft = Math.min(BN_MAX_FS, BN_FS_BASE);
      bn.freeBet = bet;
      bn.totalMult = 0;
      bn.bonusWinTotal = 0;
      bn.spinsUsed = 0;
      bn.bombs = {};
      bn.pendingSeed = null;
      bn.pendingScatterChance = 0;
      state.stats.sbBonus = (state.stats.sbBonus || 0) + 1;
      bnSaveBonus();
    } else {
      save();
    }
  }

  bn.spinning = false;
  releaseScrollGuard();
  bnBonusUI();

  const endBtn = $('bnMainBtn');
  if (endBtn) { endBtn.disabled = false; endBtn.textContent = 'СТАРТ'; }

  if (isFree && bn.freeLeft > 0) {
    bnBottom(finalWin > 0 ? finalWin : 0, bet, Math.max(1, bn.totalMult), tumbleCount);
    bnScheduleSpin(bnDelay(900), true);
    return;
  }

  if (isFree) {
    bnBottom(finalWin > 0 ? finalWin : 0, bet, 1, tumbleCount);
  } else if (bn.freeLeft > 0) {
    /* спин запустил бонус — стартуем фриспины */
    bnBonusUI();
    bnScheduleSpin(bnDelay(900), true);
    return;
  }

  if (bn.auto) bnScheduleSpin(bnDelay(700), false);
}

function buyBnBonus() {
  if (bn.spinning || bn.freeLeft > 0) return;
  if ($('bnAnte') && $('bnAnte').checked) {
    showToast('Отключи Ante Bet, чтобы купить бонус', 'error');
    return;
  }
  const raw = parseInt($('bnBetBar').value, 10);
  if (!raw || raw < 1) { showToast('Введите ставку', 'error'); return; }
  const mult = (state.gameSettings && state.gameSettings.sbBonusPriceMult) ? state.gameSettings.sbBonusPriceMult : 100;
  const price = raw * mult;
  if (price > state.balance) {
    showToast('Недостаточно средств (нужно ' + fmt(price) + ' ₽)', 'error');
    return;
  }
  Sfx.click();
  state.balance -= price;
  addStakeXp(price, 'sb-buy');
  state.stats.sbBonus = (state.stats.sbBonus || 0) + 1;
  bn.freeLeft = Math.min(BN_MAX_FS, 10);
  bn.freeBet = raw;
  bn.totalMult = 0;
  bn.bonusWinTotal = 0;
  bn.spinsUsed = 0;
  bn.bombs = {};
  bn.pendingSeed = null;
  bn.pendingScatterChance = 0;
  state.sbPendingSpin = null;
  bnSaveBonus();
  showToast('Бонус куплен за ' + fmt(price) + ' ₽: 10 FREE SPINS!', 'success');
  bnBonusUI();
  bnScheduleSpin(bnDelay(700), true);
}

function initBonanza() {
  if (!$('bnGrid') || bn.inited) return;
  bn.inited = true;
  renderBnPaytable();
  bnRender(Array.from({ length: 30 }, () => bnRandomSym(bnScatterChance())));
  bnBottom(0, parseInt($('bnBetBar').value, 10) || 100, 1, 0);

  /* незавершённый бонус восстанавливается после перезагрузки */
  restoreBonanzaBonus();

  const mainBtn = $('bnMainBtn');
  if (mainBtn) mainBtn.addEventListener('click', () => {
    if (bn.spinning) return;
    bnSpin(bn.freeLeft > 0);
  });
  if (mainBtn) mainBtn.addEventListener('touchstart', (e) => {
    e.preventDefault();
    if (bn.spinning) return;
    bnSpin(bn.freeLeft > 0);
  }, { passive: false });
  const buy = $('bnBuyBtn');
  if (buy) buy.addEventListener('click', buyBnBonus);
  const auto = $('bnAutoBtn');
  if (auto) auto.addEventListener('click', () => {
    bn.auto = !bn.auto;
    auto.classList.toggle('active');
    auto.textContent = bn.auto ? 'СТОП AUTO' : 'AUTO';
  });  const betBar = $('bnBetBar');
  if (betBar) betBar.addEventListener('input', () => {
    const v = betBar.value.replace(/\D/g, '').slice(0, 7);
    if (v) betBar.value = v;
    updateBnPrices();
  });
  const anteBox = $('bnAnte');
  if (anteBox) anteBox.addEventListener('change', updateBnPrices);
  updateBnPrices();
}

/* ========================= HOT COINS (HOLD AND WIN) ======================= */
/* Классические 3 барабана × 3 ряда, 5 фиксированных линий.
   • красная семёрка — WILD и заменяет обычные символы;
   • золотые HOT COINS не участвуют в линиях, 3+ монеты запускают бонус;
   • в HOLD AND WIN даются 3 респина, новая монета сбрасывает счётчик на 3;
   • заполненная горизонтальная строка исчезает, её сумма добавляется к выигрышу;
   • джекпоты: MINI ×25, MAJOR ×150, GRAND ×1000. */
/* Официальная таблица выплат Playson. Вероятности символов и монет
   откалиброваны вместе с HOLD AND WIN под RTP 95,61% и максимум 1387×. */
const HC_SYMBOLS = [
  { id: 'wild',       ru: 'WILD 7',   pay: 50, w: 1,  color: '#ff4d4d', img: 'img/hotcoins/seven.png' },
  { id: 'bell',       ru: 'Колокол',  pay: 30, w: 3,  color: '#ffd76a', img: 'img/hotcoins/bell.png' },
  { id: 'bar',        ru: 'BAR',      pay: 20, w: 5,  color: '#d9e1ea', img: 'img/hotcoins/bar.png' },
  { id: 'watermelon', ru: 'Арбуз',    pay: 16, w: 8,  color: '#4ade80', img: 'img/hotcoins/watermelon.png' },
  { id: 'grape',      ru: 'Виноград', pay: 16, w: 10, color: '#c084fc', img: 'img/hotcoins/grape.png' },
  { id: 'plum',       ru: 'Слива',    pay: 4,  w: 13, color: '#f472b6', img: 'img/hotcoins/plum.png' },
  { id: 'orange',     ru: 'Апельсин', pay: 4,  w: 16, color: '#fb923c', img: 'img/hotcoins/orange.png' },
  { id: 'lemon',      ru: 'Лимон',    pay: 4,  w: 19, color: '#fde047', img: 'img/hotcoins/lemon.png' },
  { id: 'cherry',     ru: 'Вишня',    pay: 1,  w: 25, color: '#ef4444', img: 'img/hotcoins/cherry.png' }
];
const HC_WEIGHT_SUM = HC_SYMBOLS.reduce((a, s) => a + s.w, 0);
const HC_COIN_VALUES = [1, 2, 5, 10, 15];
const HC_JACKPOTS = [
  { label: 'MINI',  mult: 25,   weight: 88 },
  { label: 'MAJOR', mult: 150,  weight: 11 },
  { label: 'GRAND', mult: 1000, weight: 1 }
];
const HC_JACKPOT_WEIGHT_SUM = HC_JACKPOTS.reduce((a, j) => a + j.weight, 0);
const HC_RESPINS = 3;             /* респинов в HOLD AND WIN */
const HC_BONUS_COINS = 3;         /* сколько монет запускают бонус */
/* Калибровка по точной DP-модели: базовые линии 51,1677113125% +
   бонус 44,4422886875% = RTP 95,61% при пределе 1387×. */
const HC_COIN_CHANCE_BONUS = 9.54662753;  /* шанс новой монеты в свободной клетке, % */
const HC_JACKPOT_CHANCE = 0.5;     /* шанс джекпотной монеты среди монет, % */
const HC_MAX_MULT = 1387;         /* максимальный выигрыш, × ставки */
const HC_RTP = 95.61;
const HC_BET_MIN = 0.02;
const HC_BET_MAX = 1000000; /* максимальная ставка — 1 000 000 ₽ */

/* 5 фиксированных линий: 3 горизонтальные и 2 диагональные */
const HC_LINES = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 4, 8],
  [2, 4, 6]
];

let hc = {
  inited: false,
  spinning: false,
  auto: false,
  turbo: false,
  cells: [],
  bonusCells: [],
  respins: 0,
  bet: 0,
  coins: {},
  paid: 0,
  baseWinMult: 0,
  bonusSpinCount: 0,
  pendingGrid: null,
  shownWin: 0,
  lastJack: null,
  bonusFinished: false,
  bonusTimer: null,
  autoTimer: null,
  runtimeToken: 0,
  uiBet: 1
};
const hcDelay = ms => Math.max(18, Math.round(ms * (hc.turbo ? 0.35 : 1)));

/* запасная картинка, если PNG/SVG не загрузился */
window.hcImgFail = function (el) {
  el.onerror = null;
  el.src = 'data:image/svg+xml,' + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">' +
    '<circle cx="16" cy="16" r="13.5" fill="#f5c542" stroke="#8a5a00" stroke-width="2"/>' +
    '<circle cx="16" cy="16" r="9.5" fill="none" stroke="#fff3b0" stroke-width="1.4"/>' +
    '<path d="M16 8 l2.6 5.6 6.4 .6 -4.8 4.2 1.4 6.2 -5.6 -3.3 -5.6 3.3 1.4 -6.2 -4.8 -4.2 6.4 -.6z" fill="#b3121a"/>' +
    '</svg>');
};

function hcCoinChance() {
  /* Вероятность HOT COINS в одной клетке. 3+ монет запускают бонус
     примерно один раз в 120 спинов — как в официальной Playson-игре. */
  return 0.05;
}
function hcPayText(v) {
  const n = Number(v) || 0;
  return Number.isInteger(n) ? String(n) : n.toFixed(2).replace(/0+$/, '').replace(/\.$/, '');
}
function hcCoinValueText(v) {
  return (Math.round((Number(v) || 0) * 100) / 100).toFixed(2);
}
function hcFmt(n) {
  const v = Math.round((Number(n) || 0) * 100) / 100;
  return v.toLocaleString('ru-RU', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
}
function hcRandomSymbol(rng) {
  const random = typeof rng === 'function' ? rng : Math.random;
  let r = random() * HC_WEIGHT_SUM;
  for (let i = 0; i < HC_SYMBOLS.length; i++) {
    r -= HC_SYMBOLS[i].w;
    if (r <= 0) return HC_SYMBOLS[i].id;
  }
  return HC_SYMBOLS[HC_SYMBOLS.length - 1].id;
}
function hcRandomCoinValue(rng) {
  const random = typeof rng === 'function' ? rng : Math.random;
  return HC_COIN_VALUES[Math.floor(random() * HC_COIN_VALUES.length)];
}
function hcRandomJackpot(rng) {
  const random = typeof rng === 'function' ? rng : Math.random;
  let r = random() * HC_JACKPOT_WEIGHT_SUM;
  for (let i = 0; i < HC_JACKPOTS.length; i++) {
    r -= HC_JACKPOTS[i].weight;
    if (r <= 0) return HC_JACKPOTS[i];
  }
  return HC_JACKPOTS[0];
}
function hcRandomCoin(rng) {
  const random = typeof rng === 'function' ? rng : Math.random;
  if (random() * 100 < HC_JACKPOT_CHANCE) {
    const jack = hcRandomJackpot(rng);
    return { coin: jack.mult, jack: jack.label };
  }
  return { coin: hcRandomCoinValue(rng), jack: '' };
}

/* обычный спин: символы + случайные HOT COINS */
function hcMakeGrid(rng) {
  const random = typeof rng === 'function' ? rng : Math.random;
  const grid = new Array(9);
  const coinChance = hcCoinChance();
  for (let i = 0; i < 9; i++) {
    grid[i] = (random() < coinChance)
      ? hcRandomCoin(rng)
      : hcRandomSymbol(rng);
  }
  return grid;
}

/* респин: только монеты или пустые клетки, закреплённые монеты остаются */
function hcMakeBonusGrid(locked) {
  const grid = new Array(9);
  for (let i = 0; i < 9; i++) {
    if (locked[i] !== undefined) {
      grid[i] = { coin: locked[i].v, jack: locked[i].jack || '' };
      continue;
    }
    grid[i] = (Math.random() * 100 < HC_COIN_CHANCE_BONUS)
      ? hcRandomCoin()
      : { blank: true };
  }
  return grid;
}

function hcBonusGridFromCoins(coins) {
  const grid = new Array(9);
  for (let i = 0; i < 9; i++) {
    grid[i] = coins[i] !== undefined
      ? { coin: coins[i].v, jack: coins[i].jack || '' }
      : { blank: true };
  }
  return grid;
}

/* выплата по линии: WILD заменяет обычный символ, монеты линию обрывают */
function hcLineWin(cells) {
  if (!cells.length || typeof cells[0] !== 'string') return null;
  let base = null;
  for (let i = 0; i < cells.length; i++) {
    if (typeof cells[i] !== 'string') return null;
    if (cells[i] !== 'wild') { base = cells[i]; break; }
  }
  if (!base) base = 'wild';
  let count = 0;
  for (let i = 0; i < cells.length; i++) {
    if (cells[i] === base || cells[i] === 'wild') count++;
    else break;
  }
  if (count < 3) return null;
  const sym = HC_SYMBOLS.find(s => s.id === base);
  if (!sym) return null;
  return { id: base, mult: sym.pay, color: sym.color };
}

function hcEvalLines(grid) {
  const wins = [];
  let total = 0;
  HC_LINES.forEach((line, li) => {
    const w = hcLineWin(line.map(i => grid[i]));
    if (w) {
      wins.push({ line: li, cells: line, id: w.id, mult: w.mult, color: w.color });
      total += w.mult;
    }
  });
  return { wins, total };
}

/* ячейки создаются один раз — иначе анимация начинается заново */
function hcBuildCellSet(gridId, store) {
  const grid = $(gridId);
  if (!grid || store.length) return;
  grid.innerHTML = '';
  store.length = 0;
  for (let i = 0; i < 9; i++) {
    const cell = document.createElement('div');
    cell.className = 'hc-cell';
    cell.innerHTML = '<div class="hc-sym"></div>';
    grid.appendChild(cell);
    store.push(cell);
  }
}
function hcBuildCells() {
  hcBuildCellSet('hcGrid', hc.cells);
  hcBuildCellSet('hcBonusGrid', hc.bonusCells);
}

function hcSymHtml(v) {
  if (v && typeof v === 'object') {
    if (v.blank) return '<span class="hc-blank"></span>';
    const jp = v.jack ? HC_JACKPOTS.find(j => j.label === v.jack) : null;
    const cls = jp ? ' jackpot ' + jp.label.toLowerCase() : '';
    const face = jp ? jp.label : hcCoinValueText(v.coin);
    const sub = jp ? '×' + hcPayText(jp.mult) : '';
    const coinImage = jp ? 'img/hotcoins/coin-jackpot.png' : 'img/hotcoins/coin.png';
    return '<span class="hc-coin' + cls + '">' +
      '<img src="' + coinImage + '" alt="Монета" onerror="hcImgFail(this)">' +
      '<b>' + escapeHtml(face) + '</b>' +
      (sub ? '<i>' + escapeHtml(sub) + '</i>' : '') + '</span>';
  }
  const s = HC_SYMBOLS.find(x => x.id === v);
  return '<img src="' + (s ? s.img : 'img/hotcoins/coin.png') + '" alt="' +
    escapeHtml(s ? s.ru : 'Символ') + '" onerror="hcImgFail(this)">';
}

function hcCellKey(v) {
  if (v && typeof v === 'object') {
    if (v.blank) return '$blank';
    return '$coin' + v.coin + (v.jack || '');
  }
  return String(v);
}

function hcRender(grid, wins, bonusMode, rowWins) {
  const target = bonusMode ? 'hcBonusGrid' : 'hcGrid';
  const cells = bonusMode ? hc.bonusCells : hc.cells;
  const g = $(target);
  if (!g) return;
  hcBuildCells();

  const winSet = {};
  (wins || []).forEach(w => w.cells.forEach(i => { winSet[i] = true; }));
  const rowSet = {};
  (rowWins || []).forEach(row => row.forEach(i => { rowSet[i] = true; }));

  grid.forEach((v, i) => {
    const cell = cells[i];
    if (!cell) return;
    const sym = cell.firstElementChild;
    const key = hcCellKey(v);
    if (cell.dataset.sym !== key) {
      cell.dataset.sym = key;
      sym.innerHTML = hcSymHtml(v);
      sym.className = 'hc-sym' + (v && typeof v === 'object' && v.coin !== undefined ? ' coin' : '');
      sym.classList.add('dropping');
      requestAnimationFrame(() => requestAnimationFrame(() => sym.classList.remove('dropping')));
    }
    cell.classList.toggle('win', !!winSet[i]);
    cell.classList.toggle('row-win', !!rowSet[i]);
  });

  if (bonusMode) return;
  const overlay = $('hcLines');
  if (!overlay) return;
  if (!wins || !wins.length) { overlay.innerHTML = ''; return; }
  let lines = '';
  wins.forEach(w => {
    const pts = w.cells.map(i => {
      const x = ((i % 3) + 0.5) / 3 * 100;
      const y = (Math.floor(i / 3) + 0.5) / 3 * 100;
      return x.toFixed(2) + ',' + y.toFixed(2);
    });
    lines += '<polyline points="' + pts.join(' ') + '" fill="none" stroke="' + w.color +
      '" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" opacity=".96"/>';
    w.cells.forEach(i => {
      const x = ((i % 3) + 0.5) / 3 * 100;
      const y = (Math.floor(i / 3) + 0.5) / 3 * 100;
      lines += '<circle cx="' + x + '" cy="' + y + '" r="2.2" fill="#fff3b0" opacity=".96"/>';
    });
  });
  overlay.innerHTML = '<svg viewBox="0 0 100 100" preserveAspectRatio="none">' + lines + '</svg>';
}

/* короткая анимация настоящего прокручивания барабанов */
function hcFrameSymbol(isBonus) {
  if (isBonus) {
    if (Math.random() * 100 < HC_COIN_CHANCE_BONUS) return hcRandomCoin();
    return { blank: true };
  }
  if (Math.random() < hcCoinChance()) return hcRandomCoin();
  return hcRandomSymbol();
}
async function hcAnimateSpin(finalGrid, bonusMode) {
  const cells = bonusMode ? hc.bonusCells : hc.cells;
  hcBuildCells();
  const frames = hc.turbo ? 2 : 8;
  for (let f = 0; f < frames; f++) {
    cells.forEach(cell => {
      const sym = cell.firstElementChild;
      /* сбрасываем ключ, иначе финальный символ может не отрисоваться,
         если он совпал с предыдущим результатом */
      cell.dataset.sym = '';
      sym.innerHTML = hcSymHtml(hcFrameSymbol(bonusMode));
      sym.className = 'hc-sym reel-blur';
    });
    if (f % 2 === 0) Sfx.tick();
    await sleep(hc.turbo ? 34 : 62);
  }
  hcRender(finalGrid, [], bonusMode, []);
  await sleep(hcDelay(bonusMode ? 260 : 360));
}

/* плавный счётчик выигрыша */
let hcWinAnim = null;
function hcBottom(win, bet, respins) {
  const set = (id, val) => { const el = $(id); if (el) el.textContent = val; };
  const el = $('hcBottomWin');
  if (el) {
    const target = Math.round((Number(win) || 0) * 100) / 100;
    const from = hc.shownWin || 0;
    if (hcWinAnim) cancelAnimationFrame(hcWinAnim);
    if (Math.abs(target - from) < 0.01) {
      hc.shownWin = target;
      el.textContent = hcFmt(target) + ' ₽';
    } else {
      const t0 = performance.now();
      const dur = 450;
      const step = now => {
        const k = Math.min((now - t0) / dur, 1);
        const e = 1 - Math.pow(1 - k, 3);
        const v = Math.round((from + (target - from) * e) * 100) / 100;
        hc.shownWin = v;
        el.textContent = hcFmt(v) + ' ₽';
        if (k < 1) hcWinAnim = requestAnimationFrame(step);
      };
      hcWinAnim = requestAnimationFrame(step);
    }
  }
  set('hcBottomBet', hcFmt(bet || 0) + ' ₽');
  set('hcBottomLines', String(HC_LINES.length));
  set('hcBottomRtp', HC_RTP.toLocaleString('ru-RU') + '%');
  set('hcBottomRespins', hc.respins > 0 ? String(hc.respins) : '—');
}

function renderHcPaytable() {
  const box = $('hcPaytable');
  if (box) {
    box.innerHTML = HC_SYMBOLS.map(s =>
      '<div class="hc-pay-row"><img src="' + s.img + '" alt="" onerror="this.style.display=\'none\'">' +
      escapeHtml(s.ru) + ' — 3: <b>×' + hcPayText(s.pay) + '</b></div>'
    ).join('');
  }
  const note = $('hcPayNote');
  if (note) {
    note.textContent = 'HOT COIN: номиналы 1,00 / 2,00 / 5,00 / 10,00 / 15,00. Три и больше монет запускают HOLD AND WIN. В бонусе — 3 респина; новая монета сбрасывает счётчик, заполненная строка исчезает и приносит сумму. Джекпоты: MINI ×25, MAJOR ×150, GRAND ×1000. Максимум — 1387× ставки.';
  }
}

/* сумма закреплённых монет (во множителях ставки) */
function hcLockedSum() {
  return Object.keys(hc.coins).reduce((a, k) => a + (hc.coins[k] ? (hc.coins[k].v || 0) : 0), 0);
}
function hcBonusTotalMult() {
  return (hc.paid || 0) + hcLockedSum();
}
function hcCappedBonusMult() {
  const room = Math.max(0, HC_MAX_MULT - (hc.baseWinMult || 0));
  return Math.min(hcBonusTotalMult(), room);
}

function hcBonusUI() {
  const set = (id, val) => { const el = $(id); if (el) el.textContent = val; };
  set('hcBonusCount', String(hc.respins));
  set('hcBonusTotal', hcFmt(hcCappedBonusMult() * (hc.bet || 1)) + ' ₽');
  set('hcBottomRespins', hc.respins > 0 ? String(hc.respins) : '—');
}

function hcSaveBonus() {
  const hasCoins = Object.keys(hc.coins).length > 0;
  const active = hc.bet > 0 && (hc.respins > 0 || hasCoins || (hc.paid || 0) > 0 || !!hc.pendingGrid);
  state.hcBonus = active ? {
    respins: hc.respins,
    bet: hc.bet || 1,
    coins: Object.assign({}, hc.coins),
    paid: hc.paid || 0,
    baseWinMult: hc.baseWinMult || 0,
    bonusSpinCount: hc.bonusSpinCount || 0,
    pendingGrid: hc.pendingGrid ? normalizeHcPendingGrid(hc.pendingGrid) : null,
    lastJack: hc.lastJack || ''
  } : null;
  save();
}

function hcStopAuto() {
  hc.auto = false;
  const auto = $('hcAutoBtn');
  if (auto) {
    auto.classList.remove('active');
    auto.setAttribute('aria-pressed', 'false');
  }
}

function hcButtonState() {
  const mainBtn = $('hcMainBtn');
  if (mainBtn) {
    mainBtn.disabled = hc.spinning;
    mainBtn.classList.toggle('spinning', hc.spinning);
    const label = $('hcMainLabel');
    if (label) label.textContent = hc.spinning ? '...' : 'SPIN';
  }
  const betInput = $('hcBetBar');
  if (betInput) betInput.disabled = hc.spinning || hc.respins > 0;
  const bonusBtn = $('hcBonusSpinBtn');
  if (bonusBtn) bonusBtn.disabled = hc.spinning || hc.bonusFinished;
}

function hcCurrentBet() {
  const input = $('hcBetBar');
  if (!input) return HC_BET_MIN;
  const n = parseFloat(input.value);
  if (!isFinite(n)) return null;
  return Math.round(n * 100) / 100;
}

function updateHcPrices() {
  const raw = hcCurrentBet();
  if (raw !== null && raw >= HC_BET_MIN && raw <= HC_BET_MAX) hc.uiBet = raw;
  const setAmount = (id, mult) => {
    const el = $(id);
    if (el) el.textContent = hcFmt(hc.uiBet * mult) + ' ₽';
  };
  setAmount('hcGrandAmount', 1000);
  setAmount('hcMajorAmount', 150);
  setAmount('hcMiniAmount', 25);

  const hint = $('hcCostHint');
  if (hint) {
    hint.textContent = hc.respins > 0
      ? 'HOLD AND WIN · ставка ' + hcFmt(hc.bet) + ' ₽ · ' + hc.respins + ' RESPINS'
      : '3 барабана · 3 ряда · 5 линий · RTP 95,61% · максимум 1387×';
  }
  hcButtonState();
}

function hcOpenBonusOverlay() {
  const overlay = $('hcBonusOverlay');
  if (!overlay) return;
  overlay.classList.add('show');
  overlay.classList.remove('finished');
  overlay.setAttribute('aria-hidden', 'false');
  hc.bonusFinished = false;
  const spin = $('hcBonusSpinBtn');
  if (spin) { spin.style.display = ''; spin.disabled = false; }
  const collect = $('hcBonusCollectBtn');
  if (collect) collect.style.display = 'none';
  const result = $('hcBonusResult');
  if (result) { result.textContent = ''; result.className = 'hc-bonus-result'; }
}

function hcCloseBonusOverlay() {
  const overlay = $('hcBonusOverlay');
  if (!overlay) return;
  overlay.classList.remove('show', 'finished');
  overlay.setAttribute('aria-hidden', 'true');
  hc.bonusFinished = false;
  if (hc.bonusTimer) { clearTimeout(hc.bonusTimer); hc.bonusTimer = null; }
  updateHcPrices();
}

function hcScheduleBonusSpin(delay) {
  if (hc.bonusTimer) clearTimeout(hc.bonusTimer);
  hc.bonusTimer = setTimeout(() => {
    hc.bonusTimer = null;
    hcBonusSpin();
  }, hcDelay(delay || 850));
}

/* AUTO-спин хранится в отдельном timer: logout/login сбрасывает его,
   поэтому отложенный спин не может уйти в другой аккаунт. */
function hcScheduleAutoSpin(delay) {
  if (hc.autoTimer) { clearTimeout(hc.autoTimer); hc.autoTimer = null; }
  const token = hc.runtimeToken;
  hc.autoTimer = setTimeout(() => {
    hc.autoTimer = null;
    if (token !== hc.runtimeToken || !hc.auto) return;
    hcSpin();
  }, hcDelay(delay || 700));
}

/* завершение раунда HOLD AND WIN */
function hcEndRound(reason) {
  const bet = hc.bet || 1;
  const bonusMult = hcCappedBonusMult();
  const bonusWin = Math.round(bonusMult * bet * 100) / 100;
  const totalMult = (hc.baseWinMult || 0) + bonusMult;

  if (bonusWin > 0) {
    state.balance += bonusWin;
    addPayoutXp(bonusWin, 'hc-bonus');
    const big = bonusMult >= 25;
    Sfx.win(big);
    if (big) launchConfetti(120);
  } else if (totalMult === 0) {
    Sfx.lose();
  }
  if (totalMult > 0) state.stats.hcWins = (state.stats.hcWins || 0) + 1;

  const overlay = $('hcBonusOverlay');
  if (overlay) overlay.classList.add('finished');
  hc.bonusFinished = true;
  const spin = $('hcBonusSpinBtn');
  if (spin) spin.style.display = 'none';
  const collect = $('hcBonusCollectBtn');
  if (collect) collect.style.display = 'inline-flex';
  const result = $('hcBonusResult');
  if (result) {
    const winTitle = hc.lastJack ? hc.lastJack + ' WIN' : 'HOLD AND WIN';
    result.className = 'hc-bonus-result' + (bonusWin > 0 ? ' win' : '');
    result.innerHTML = bonusWin > 0
      ? winTitle + ': +' + hcFmt(bonusWin) + ' ₽ · ×' + hcPayText(totalMult)
      : (reason || 'HOLD AND WIN завершён');
  }
  $('hcStatus').textContent = reason || 'HOLD AND WIN завершён!';
  $('hcWin').innerHTML = totalMult > 0
    ? 'Выигрыш: <b>+' + hcFmt(totalMult * bet) + ' ₽</b>'
    : '';
  hcBottom(totalMult * bet, bet, 0);
  hcBonusUI();

  hc.respins = 0;
  hc.coins = {};
  hc.paid = 0;
  hc.bet = 0;
  hc.baseWinMult = 0;
  hc.pendingGrid = null;
  hc.lastJack = null;
  state.hcBonus = null;
  save();
  hcButtonState();
}

/* запуск отдельного Bonus Game */
function hcStartBonus(coins, bet, baseWinMult) {
  hc.coins = coins;
  hc.bet = bet;
  hc.paid = 0;
  hc.baseWinMult = baseWinMult || 0;
  hc.respins = HC_RESPINS;
  hc.bonusSpinCount = 0;
  hc.pendingGrid = null;
  state.hcPendingSpin = null;
  hc.lastJack = ['GRAND', 'MAJOR', 'MINI'].find(label =>
    Object.keys(coins || {}).some(i => coins[i] && coins[i].jack === label)
  ) || null;
  state.stats.hcBonus = (state.stats.hcBonus || 0) + 1;
  hcSaveBonus();
  hcOpenBonusOverlay();
  hcRender(hcBonusGridFromCoins(hc.coins), [], true, []);
  hcBonusUI();
  updateHcPrices();
  $('hcBonusHint').textContent = 'Заполни строку монетами — она исчезнет и принесёт выигрыш.';
  hcScheduleBonusSpin(650);
}

/* основной спин */
async function hcSpin(resumeJournal) {
  if (hc.spinning) return;
  if (hc.autoTimer) { clearTimeout(hc.autoTimer); hc.autoTimer = null; }
  if (hc.respins > 0) { hcBonusSpin(); return; }

  const resumePaid = normalizePendingPaidSpin(resumeJournal || state.hcPendingSpin, HC_BET_MAX, false);
  const inputBet = hcCurrentBet();
  if (!resumePaid && (inputBet === null || inputBet < HC_BET_MIN || inputBet > HC_BET_MAX)) {
    showToast('Ставка должна быть от 0,02 до 1 000 000 ₽', 'error');
    return;
  }
  if (!resumePaid && inputBet > state.balance) {
    showToast('Недостаточно средств', 'error');
    hcStopAuto();
    return;
  }
  const bet = resumePaid ? resumePaid.bet : inputBet;
  const journalSeed = resumePaid ? resumePaid.seed : randomUint32();
  const rng = makeSeededRandom(journalSeed);

  hc.spinning = true;
  hc.baseWinMult = 0;
  const token = hc.runtimeToken;
  const releaseScrollGuard = gameScrollGuard();
  hcButtonState();

  if (!resumePaid) {
    /* Ставка, stake XP, seed и счётчик спина фиксируются одним снимком.
       После reload результат повторяется без повторного списания ставки. */
    state.balance -= bet;
    state.stats.hcSpins = (state.stats.hcSpins || 0) + 1;
    addStakeXp(bet, 'hc');
    state.hcPendingSpin = { seed: journalSeed, bet };
    save();
  }

  $('hcWin').textContent = '';
  hcBottom(0, bet, 0);
  $('hcStatus').textContent = 'Барабаны крутятся…';

  const grid = hcMakeGrid(rng);
  await hcAnimateSpin(grid, false);
  if (token !== hc.runtimeToken) { releaseScrollGuard(); return; }
  const res = hcEvalLines(grid);
  const coinIdx = [];
  grid.forEach((v, i) => { if (v && typeof v === 'object' && v.coin !== undefined) coinIdx.push(i); });

  const lineMult = res.total;
  const lineWin = Math.round(lineMult * bet * 100) / 100;
  hc.baseWinMult = lineMult;

  if (res.wins.length) {
    await hcRender(grid, res.wins, false, []);
    hcBottom(lineWin, bet, 0);
    await sleep(hcDelay(520));
    if (token !== hc.runtimeToken) { releaseScrollGuard(); return; }
  }

  if (lineWin > 0) {
    state.balance += lineWin;
    addPayoutXp(lineWin, 'hc-line');
    const big = lineMult >= 25;
    Sfx.win(big);
    if (big) launchConfetti(70);
    $('hcWin').innerHTML = 'Выигрыш: <b>+' + hcFmt(lineWin) + ' ₽</b>';
  } else {
    Sfx.lose();
    $('hcWin').textContent = '';
  }
  hcBottom(lineWin, bet, 0);

  state.hcPendingSpin = null;

  if (coinIdx.length >= HC_BONUS_COINS) {
    const coins = {};
    coinIdx.forEach(i => { coins[i] = { v: grid[i].coin, jack: grid[i].jack || '' }; });
    addEventXp(20, 'hc-trigger');
    showToast('HOLD AND WIN! ' + coinIdx.length + ' монет · ' + HC_RESPINS + ' респина', 'success');
    hc.spinning = false;
    releaseScrollGuard();
    hcButtonState();
    hcStartBonus(coins, bet, lineMult);
    return;
  }

  if (lineWin > 0) state.stats.hcWins = (state.stats.hcWins || 0) + 1;
  $('hcStatus').textContent = lineWin > 0
    ? (res.wins.length > 1 ? 'Выигрышных линий: ' + res.wins.length : 'Комбинация собрана!')
    : (coinIdx.length ? 'Монет: ' + coinIdx.length + ' · нужно 3 для HOLD AND WIN' : 'Мимо. Крути ещё!');
  save();

  hc.spinning = false;
  releaseScrollGuard();
  updateHcPrices();
  hcButtonState();
  if (hc.auto) hcScheduleAutoSpin(700);
}

/* респин в отдельном Bonus Game */
async function hcBonusSpin() {
  if (hc.spinning || hc.respins <= 0 || hc.bonusFinished) return;
  if (hc.bonusTimer) { clearTimeout(hc.bonusTimer); hc.bonusTimer = null; }

  const token = hc.runtimeToken;
  const usingPending = !!hc.pendingGrid;
  hc.spinning = true;
  if (!usingPending) hc.bonusSpinCount++;
  const releaseScrollGuard = gameScrollGuard();
  hcButtonState();
  $('hcBonusHint').textContent = 'Респин · осталось ' + hc.respins + '. Новая монета снова даст 3 респина.';

  const locked = Object.assign({}, hc.coins);
  const grid = usingPending
    ? (normalizeHcPendingGrid(hc.pendingGrid) || hcMakeBonusGrid(locked))
    : hcMakeBonusGrid(locked);

  /* Результат сохраняется до анимации: перезагрузка не позволяет перебросить респин. */
  hc.pendingGrid = grid.map(v => Object.assign({}, v));
  hcSaveBonus();
  await hcAnimateSpin(grid, true);
  if (token !== hc.runtimeToken) { releaseScrollGuard(); return; }

  let newCoins = 0;
  const newJackpots = [];
  const nextCoins = Object.assign({}, locked);
  grid.forEach((v, i) => {
    if (!v || typeof v !== 'object' || v.coin === undefined) return;
    if (locked[i] !== undefined) return;
    nextCoins[i] = { v: v.coin, jack: v.jack || '' };
    newCoins++;
    if (v.jack) {
      hc.lastJack = v.jack;
      newJackpots.push({ label: v.jack, mult: v.coin });
    }
  });

  /* Полностью заполненные строки исчезают, их сумма переходит в выигрыш. */
  const completedRows = [[0, 1, 2], [3, 4, 5], [6, 7, 8]].filter(row =>
    row.every(i => nextCoins[i] !== undefined)
  );
  completedRows.forEach(row => {
    const sum = row.reduce((a, i) => a + (nextCoins[i] ? nextCoins[i].v : 0), 0);
    hc.paid += sum;
    row.forEach(i => { delete nextCoins[i]; });
  });
  hc.coins = nextCoins;

  /* Любая новая монета строго сбрасывает счётчик на 3. */
  if (newCoins > 0) hc.respins = HC_RESPINS;
  else hc.respins = Math.max(0, hc.respins - 1);

  /* Монеты, счётчик и событийный XP фиксируются одним снимком:
     перезагрузка не может повторить респин или потерять его XP. */
  hc.pendingGrid = null;
  if (newCoins > 0) addEventXp(newCoins * 5, 'hc-bonus-coin');
  newJackpots.forEach(j => addEventXp(30, 'hc-jackpot'));
  hcSaveBonus();
  newJackpots.forEach(j => {
    showToast(j.label + ' ×' + j.mult + '!', 'success');
  });
  hcBonusUI();
  hcBottom(hcCappedBonusMult() * (hc.bet || 1), hc.bet || 1, hc.respins);

  if (completedRows.length) {
    hcRender(grid, [], true, completedRows);
    Sfx.win(false);
    await sleep(hcDelay(620));
    if (token !== hc.runtimeToken) { releaseScrollGuard(); return; }
    hcRender(hcBonusGridFromCoins(hc.coins), [], true, []);
    $('hcBonusHint').textContent = 'Готовая строка исчезла — её сумма добавлена к выигрышу!';
  } else if (newCoins > 0) {
    Sfx.win(false);
    $('hcBonusHint').textContent = 'Новая монета! Счётчик снова: 3 респина.';
  } else {
    $('hcBonusHint').textContent = 'Респинов осталось: ' + hc.respins + '.';
  }

  hc.spinning = false;
  releaseScrollGuard();
  hcButtonState();

  if (hcBonusTotalMult() >= HC_MAX_MULT - (hc.baseWinMult || 0) || hc.respins <= 0) {
    hcEndRound('HOLD AND WIN завершён!');
    return;
  }
  hcScheduleBonusSpin(900);
}

/* восстановление активного бонуса после перезагрузки или смены аккаунта */
function hcRestoreBonus() {
  const hb = normalizeHcBonus(state.hcBonus);
  if (!hb) {
    hc.respins = 0;
    hc.bet = 0;
    hc.coins = {};
    hc.paid = 0;
    hc.baseWinMult = 0;
    hc.bonusSpinCount = 0;
    hc.pendingGrid = null;
    hc.lastJack = null;
    hcCloseBonusOverlay();
    if ($('hcGrid')) hcRender(Array.from({ length: 9 }, () => hcRandomSymbol()), [], false, []);
    restoreHotCoinsPendingSpin();
    return;
  }
  hc.respins = hb.respins;
  hc.bet = hb.bet;
  hc.coins = hb.coins || {};
  hc.paid = hb.paid || 0;
  hc.baseWinMult = hb.baseWinMult || 0;
  hc.bonusSpinCount = hb.bonusSpinCount || 0;
  hc.pendingGrid = hb.pendingGrid || null;
  hc.lastJack = hb.lastJack || ['GRAND', 'MAJOR', 'MINI'].find(label =>
    Object.keys(hb.coins || {}).some(i => hb.coins[i] && hb.coins[i].jack === label)
  ) || null;
  const betInput = $('hcBetBar');
  if (betInput) betInput.value = hc.bet.toFixed(2);
  hc.uiBet = hc.bet;
  if (hc.respins <= 0) {
    /* последний респин мог завершиться прямо перед перезагрузкой — закрываем и выплачиваем раунд */
    hcEndRound('HOLD AND WIN завершён!');
    return;
  }
  hcOpenBonusOverlay();
  hcRender(hcBonusGridFromCoins(hc.coins), [], true, []);
  hcBonusUI();
  hcBottom(hcCappedBonusMult() * hb.bet, hb.bet, hc.respins);
  $('hcStatus').textContent = 'HOLD AND WIN продолжается: осталось ' + hb.respins + ' респинов';
  hcButtonState();
  hcScheduleBonusSpin(600);
}

function restoreHotCoinsPendingSpin() {
  const journal = normalizePendingPaidSpin(state.hcPendingSpin, HC_BET_MAX, false);
  if (!journal) {
    state.hcPendingSpin = null;
    return;
  }
  const betInput = $('hcBetBar');
  if (betInput) betInput.value = journal.bet.toFixed(2);
  hc.uiBet = journal.bet;
  if ($('hcStatus')) $('hcStatus').textContent = 'Восстанавливаем последний платный спин…';
  if (!hc.inited) return;
  if (hc.bonusTimer) { clearTimeout(hc.bonusTimer); hc.bonusTimer = null; }
  const token = hc.runtimeToken;
  hc.bonusTimer = setTimeout(() => {
    hc.bonusTimer = null;
    if (token !== hc.runtimeToken) return;
    hcSpin(journal);
  }, 700);
}

/* полный сброс runtime — используется при logout и полном сбросе данных */
function resetHotCoinsRuntime() {
  if (hc.bonusTimer) { clearTimeout(hc.bonusTimer); hc.bonusTimer = null; }
  if (hc.autoTimer) { clearTimeout(hc.autoTimer); hc.autoTimer = null; }
  hc.runtimeToken++;
  hc.spinning = false;
  hc.auto = false;
  hc.turbo = false;
  hc.respins = 0;
  hc.bet = 0;
  hc.coins = {};
  hc.paid = 0;
  hc.baseWinMult = 0;
  hc.bonusSpinCount = 0;
  hc.pendingGrid = null;
  hc.bonusFinished = false;
  hc.shownWin = 0;
  hc.lastJack = null;
  const auto = $('hcAutoBtn');
  if (auto) {
    auto.classList.remove('active');
    auto.setAttribute('aria-pressed', 'false');
  }
  const turbo = $('hcTurboBtn');
  if (turbo) {
    turbo.classList.remove('active');
    turbo.setAttribute('aria-pressed', 'false');
  }
  const overlay = $('hcBonusOverlay');
  if (overlay) overlay.classList.remove('show', 'finished');
  if ($('hcGrid')) hcRender(Array.from({ length: 9 }, () => hcRandomSymbol()), [], false, []);
  hcButtonState();
}

function initHotCoins() {
  if (!$('hcGrid') || hc.inited) return;
  hc.inited = true;
  renderHcPaytable();
  hcRender(Array.from({ length: 9 }, () => hcRandomSymbol()), [], false, []);
  hcBottom(0, 1, 0);

  /* незавершённый раунд HOLD AND WIN восстанавливается после перезагрузки */
  hcRestoreBonus();

  const mainBtn = $('hcMainBtn');
  if (mainBtn) mainBtn.addEventListener('click', () => {
    if (hc.spinning) return;
    hcSpin();
  });
  if (mainBtn) mainBtn.addEventListener('touchstart', e => {
    e.preventDefault();
    if (hc.spinning) return;
    hcSpin();
  }, { passive: false });

  const auto = $('hcAutoBtn');
  if (auto) {
    auto.setAttribute('aria-pressed', 'false');
    auto.addEventListener('click', () => {
      hc.auto = !hc.auto;
      auto.classList.toggle('active', hc.auto);
      auto.setAttribute('aria-pressed', hc.auto ? 'true' : 'false');
      Sfx.click();
      if (hc.auto && hc.respins <= 0) hcSpin();
    });
  }

  const turbo = $('hcTurboBtn');
  if (turbo) {
    turbo.setAttribute('aria-pressed', 'false');
    turbo.addEventListener('click', () => {
      hc.turbo = !hc.turbo;
      turbo.classList.toggle('active', hc.turbo);
      turbo.setAttribute('aria-pressed', hc.turbo ? 'true' : 'false');
      Sfx.click();
      showToast(hc.turbo ? 'TURBO включён' : 'TURBO выключен', 'info');
    });
  }

  const betBar = $('hcBetBar');
  if (betBar) {
    betBar.addEventListener('input', () => {
      const n = parseFloat(betBar.value);
      if (isFinite(n) && n > HC_BET_MAX) betBar.value = HC_BET_MAX;
      updateHcPrices();
    });
    betBar.addEventListener('blur', () => {
      let n = parseFloat(betBar.value);
      if (!isFinite(n)) n = 1;
      n = Math.max(HC_BET_MIN, Math.min(HC_BET_MAX, Math.round(n * 100) / 100));
      betBar.value = n.toFixed(2);
      hc.uiBet = n;
      updateHcPrices();
    });
  }

  const denom = $('hcDenomBtn');
  if (denom) denom.addEventListener('click', () => {
    Sfx.click();
    showToast('Валюта Hot Coins: ₽ (виртуальный баланс сайта)', 'info');
  });

  const bonusSpin = $('hcBonusSpinBtn');
  if (bonusSpin) bonusSpin.addEventListener('click', () => {
    if (hc.bonusTimer) { clearTimeout(hc.bonusTimer); hc.bonusTimer = null; }
    hcBonusSpin();
  });
  const bonusCollect = $('hcBonusCollectBtn');
  if (bonusCollect) bonusCollect.addEventListener('click', () => {
    hcCloseBonusOverlay();
    if (hc.auto) hcScheduleAutoSpin(350);
  });

  updateHcPrices();
}

/* ------------------------------- КРАШ ------------------------------- */
let crash = {
  betting: false,
  crashing: false,
  multiplier: 1,
  crashPoint: 1,
  bet: 0,
  graph: [],
  raf: null,
  t0: 0,
  history: []
};

const CRASH_MAX = 1000;
const CRASH_DURATION = 4000;

function generateCrashPoint() {
  /* house edge ~1%: 1% шанс сразу на 1.00, иначе классическая crash-формула */
  if (Math.random() < 0.01) return 1.00;
  const r = Math.random();
  let cp = 1 / (1 - r * 0.99);
  cp = Math.max(1.00, Math.min(CRASH_MAX, cp));
  return Math.round(cp * 100) / 100;
}

function fmtMult(m) { return '×' + m.toFixed(2); }

function varGet(name, fallback) {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback;
}

function renderCrashHistory() {
  const box = $('crashHistory');
  if (!box) return;
  const dots = crash.history.slice().reverse().map(m => {
    const cls = m < 2.00 ? 'crash' : 'safe';
    return '<div class="crash-hist-dot ' + cls + '" title="' + fmtMult(m) + '">' + m.toFixed(2) + '</div>';
  }).join('');
  box.innerHTML = dots;
}

function crashGraphDraw() {
  const c = $('crashCanvas');
  if (!c) return;
  const ctx = c.getContext('2d');
  const w = c.width, h = c.height;
  ctx.clearRect(0, 0, w, h);
  if (crash.graph.length < 2) return;
  ctx.strokeStyle = varGet('--accent', '#00d2ff');
  ctx.lineWidth = 2;
  ctx.beginPath();
  const maxM = Math.max(...crash.graph.map(p => p.m), crash.crashPoint);
  const scaleY = (h - 40) / Math.log(maxM + 1);
  crash.graph.forEach((p, i) => {
    const x = (p.t / crash.graph[crash.graph.length - 1].t) * (w - 40) + 20;
    const y = h - 20 - Math.log(p.m + 1) * scaleY;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.stroke();
}

function startCrash() {
  if (crash.crashing) return;
  const input = $('crashBetBar');
  const bet = parseInt(input.value, 10);
  if (!bet || bet < 1) { showToast('Введите ставку', 'error'); return; }
  if (bet > state.balance) { showToast('Недостаточно средств', 'error'); return; }

  crash.bet = bet;
  crash.crashPoint = generateCrashPoint();
  crash.multiplier = 1;
  crash.graph = [{ t: 0, m: 1 }];
  crash.betting = true;
  crash.crashing = true;
  crash.autoCash = $('crashAutoCash') && $('crashAutoCash').checked;
  crash.autoMult = parseFloat($('crashAutoMult').value) || 2.00;
  state.balance -= bet;
  addStakeXp(bet, 'crash');
  save();

  /* unified main button */
  const mainBtn = $('crashMainBtn');
  if (mainBtn) {
    mainBtn.textContent = 'ЗАБРАТЬ ×' + fmtMult(1).slice(1);
    mainBtn.classList.add('stop');
    mainBtn.disabled = false;
  }
  $('crashBetBar').disabled = true;
  $('crashAutoCash').disabled = true;
  $('crashAutoMult').disabled = true;
  const crashStatus = $('crashStatus');
  if (crashStatus) crashStatus.textContent = 'Игра идёт · забирай до краша';
  const crashResult = $('crashResultText');
  if (crashResult) crashResult.textContent = '';
  $('crashPointDisplay').textContent = fmtMult(1);
  $('crashPointDisplay').style.color = varGet('--gold', '#ffcc00');
  $('crashMultBar').textContent = fmtMult(1);
  $('crashMultBar').classList.remove('stop');

  crash.t0 = performance.now();
  crashFrame();
}

function cashOutCrash(autoCashed) {
  if (!crash.crashing) return;
  const win = Math.round(crash.bet * crash.multiplier);
  state.balance += win;
  addPayoutXp(win, 'crash');
  state.stats.wins++;
  state.stats.totalWon += win - crash.bet;
  crash.history.push(crash.multiplier);
  if (crash.history.length > 20) crash.history.shift();
  renderCrashHistory();
  save();
  endCrash(win, true, autoCashed === true);
  crash.autoCash = false;
}

function endCrash(win, cashed, autoCashed) {
  crash.crashing = false;
  crash.betting = false;
  if (crash.raf) { cancelAnimationFrame(crash.raf); crash.raf = null; }
  const mainBtn = $('crashMainBtn');
  if (mainBtn) {
    mainBtn.textContent = 'СТАВКА';
    mainBtn.classList.remove('stop');
    mainBtn.disabled = false;
  }
  $('crashBetBar').disabled = false;
  $('crashAutoCash').disabled = false;
  $('crashAutoMult').disabled = false;
  const res = $('crashResultText');
  if (cashed) {
    if (autoCashed) {
      res.textContent = 'Авто-забор ×' + crash.multiplier.toFixed(2) + ': +' + fmt(win) + ' ₽';
      showToast('Авто-забор: +' + fmt(win) + ' ₽', 'success');
    } else {
      res.textContent = 'Забрано: +' + fmt(win) + ' ₽';
      showToast('Краш: вы забрали +' + fmt(win) + ' ₽', 'success');
    }
    res.style.color = varGet('--green', '#00ff9d');
  } else {
    res.textContent = 'КРАШ на ' + fmtMult(crash.crashPoint) + ' · ставка perdu';
    res.style.color = varGet('--red', '#ff4d4d');
    showToast('Краш на ' + fmtMult(crash.crashPoint) + ' · -' + fmt(crash.bet) + ' ₽', 'error');
  }
  $('crashPointDisplay').textContent = fmtMult(crash.crashPoint);
}

function crashFrame() {
  if (!crash.crashing) return;
  const now = performance.now();
  const elapsed = now - crash.t0;
  const progress = Math.min(elapsed / CRASH_DURATION, 1);

  const m = 1 + (crash.crashPoint - 1) * Math.pow(progress, 1.6);
  crash.multiplier = Math.max(1, Math.round(m * 100) / 100);

  crash.graph.push({ t: elapsed, m: crash.multiplier });
  if (crash.graph.length > 200) crash.graph.shift();

  $('crashPointDisplay').textContent = fmtMult(crash.multiplier);
  $('crashMultBar').textContent = fmtMult(crash.multiplier);
  if (crash.multiplier >= crash.autoMult && crash.multiplier > 1) {
    $('crashMultBar').classList.add('stop');
  }
  const mainBtn = $('crashMainBtn');
  if (mainBtn) mainBtn.textContent = 'ЗАБРАТЬ ×' + crash.multiplier.toFixed(2);
  crashGraphDraw();

  /* авто-забор при достижении целевого коэффициента */
  if (crash.autoCash && crash.multiplier >= crash.autoMult) {
    const wasAuto = crash.autoCash;
    crash.autoCash = false;
    cashOutCrash(wasAuto);
    return;
  }

  if (crash.multiplier >= crash.crashPoint) {
    state.stats.spins++;
    crash.history.push(crash.crashPoint);
    if (crash.history.length > 20) crash.history.shift();
    renderCrashHistory();
    save();
    endCrash(0, false);
    return;
  }

  crash.raf = requestAnimationFrame(crashFrame);
}

function initCrash() {
  const mainBtn = $('crashMainBtn');
  const betBar = $('crashBetBar');
  if (!mainBtn || !betBar) return;

  mainBtn.addEventListener('click', () => {
    if (crash.crashing) { cashOutCrash(); } else { startCrash(); }
  });
  mainBtn.addEventListener('touchstart', (e) => {
    e.preventDefault();
    if (crash.crashing) { cashOutCrash(); } else { startCrash(); }
  }, { passive: false });

  betBar.addEventListener('input', () => {
    const v = betBar.value.replace(/\D/g, '').slice(0, 7);
    if (v) betBar.value = v;
  });

  document.querySelectorAll('#page-crash .quick').forEach(b => {
    b.addEventListener('click', () => {
      if (crash.crashing) return;
      const act = b.dataset.act;
      const cur = parseInt(betBar.value, 10) || 0;
      let next = cur;
      if (act === 'x2') next = cur * 2;
      else if (act === 'half') next = Math.max(10, Math.floor(cur / 2));
      else if (act === 'max') next = Math.floor(state.balance / 10) * 10;
      else if (act === 'clear') next = 100;
      betBar.value = next > 0 ? next : 100;
    });
  });
}

/* ------------------ запрет масштабирования сайта ------------------ */
function blockZoom() {
  /* жест масштаба на мобильных (Safari) */
  document.addEventListener('gesturestart', (e) => e.preventDefault());
  /* Ctrl + колесо мыши */
  window.addEventListener('wheel', (e) => {
    if (e.ctrlKey || e.metaKey) e.preventDefault();
  }, { passive: false });
  /* щипок двумя пальцами */
  document.addEventListener('touchmove', (e) => {
    if (e.touches && e.touches.length > 1) e.preventDefault();
  }, { passive: false });
  /* Ctrl/Cmd + '+' / '-' / '0' — горячие клавиши зума браузера */
  document.addEventListener('keydown', (e) => {
    if (!(e.ctrlKey || e.metaKey)) return;
    const k = e.key;
    if (k === '+' || k === '=' || k === '-' || k === '_' || k === '0') {
      e.preventDefault();
    }
  });
}

/* ------------------------------- СТАРТ ------------------------------- */
window.addEventListener('DOMContentLoaded', () => {
  load();
  applyOverrides();
  renderHeader();
  initTabs();
  renderCases();
  renderInventory();
  renderNews();
  initRoulette();
  renderHistory();
  initDeposit();
  initAdmin();
  initButtons();
  initUpgrade();
  initContract();
  initMines();
  initOlympus();
  initBonanza();
  initHotCoins();
  initCrash();
  initAuth();
  blockZoom();

  if (currentUser) {
    $('authOverlay').classList.remove('open');
    renderAccount();
  } else {
    $('authOverlay').classList.add('open');
  }

  /* открытие админки по хэшу: index.html#admin */
  if (location.hash === '#admin' && $('btnAdmin')) $('btnAdmin').click();
});


