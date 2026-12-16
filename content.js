/* Файл редактируется прямо на GitHub — этого достаточно, сборки нет.
   Пути указываются относительно index.html.

   Кадр: { type: "image", src: "/assets/name.webp", w: 2000, h: 1125, alt: "Описание" }
   `w` и `h` — настоящие размеры файла в пикселях. По ним страница считает
   пропорцию кадра и раскладывает три кадра кейса коллажем: вертикальные
   встают рядом, широкие — крупным кадром и парой под ним. Без размеров кадр
   считается широким и раскладка портится.
   Кроме того, объявленная `w` подключает узкие копии name-800.webp и
   name-1400.webp для телефонов — положите их рядом с оригиналом.
   Размеры и узкие копии делает скрипт fix-assets.py в корне репозитория:
   положите оригинал в assets/, впишите путь сюда и запустите его.

   Видео: { type: "video", src: "/assets/name.mp4", poster: "/assets/poster.webp", alt: "Описание" }
   Сначала положите файл, потом добавляйте запись. */
/* Куда уходят заявки из формы.

   На наш сервер (Cloudflare Worker, адрес ниже), а он пересылает их в
   Telegram-бота. Ключ бота хранится на сервере как секрет
   (npx wrangler secret put TG_BOT_TOKEN), сюда его НЕ вписывать: этот
   файл лежит на сайте открыто. Если сервер не ответил, форма предложит
   написать почтой на contactEmail с уже подставленным текстом. */
window.PLAIR_CONFIG = {
  formService: "worker",
  formEndpoint: "https://plair-counts.timurshorts.workers.dev/contact",
  // Запасной путь: им форма пользуется, если отправка не прошла.
  contactEmail: "fazullin@me.com"
};
/* Логотипы клиентов для ленты «Нас выбрали» перед подвалом.

   Картинки уже сведены к одному серому силуэту — страница их не
   красит. Чтобы добавить логотип: положите исходник (хоть цветной,
   хоть на белом фоне) в отдельную папку и прогоните

       python3 tools/greyify-logos.py <папка> assets/clients

   скрипт обрежет поля, перекрасит и приведёт к общей высоте, а потом
   напечатает готовые размеры — их и впишите в w и h. Порядок записей
   здесь — порядок в ленте. `name` не виден глазами, его читают вслух
   программы для незрячих, так что пишите настоящее имя компании. */
window.PLAIR_CLIENTS = [];
window.PLAIR_CASES = [
  {
    id: "run-robot-run",
    title: "Беги, робот, беги!",
    category: "Стенд / web",
    description: "Раннер в стиле Subway Surfers для стенда ИТ-конференции Китай AI × Open Source 2026",
    media: [
      { type: "image", src: "/assets/run-robot-run-1.webp", w: 2048, h: 1162, alt: "Игровой экран «Беги, робот, беги!»: робот бежит по городской улице, объезжая машины и собирая бонусы" },
      { type: "image", src: "/assets/run-robot-run-2.webp", w: 2048, h: 1164, alt: "Стартовый экран «Беги, робот, беги!» с QR-кодом для входа через Telegram и подсказками управления геймпадом" },
      { type: "image", src: "/assets/run-robot-run-3.webp", w: 2048, h: 1638, alt: "Посетители ИТ-конференции Китай AI × Open Source 2026 собрались у экрана с игрой «Беги, робот, беги!»" },
      { type: "image", src: "/assets/run-robot-run-4.webp", w: 2048, h: 1536, alt: "Гость стенда играет в «Беги, робот, беги!» с геймпадом перед большим экраном на конференции" }
    ]
  },
  {
    id: "dron",
    title: "Дрон",
    category: "Стенд / web",
    description: "Игра с однокнопочным физическим управлением про промышленный дрон InnoSpector на выставке форума KDW",
    media: [
      { type: "image", src: "/assets/dron-5.webp", w: 1470, h: 1470, alt: "Гости форума KDW у стенда с игрой «Дрон» и буклетами PLAIR Studio" },
      { type: "image", src: "/assets/dron-6.webp", w: 1448, h: 1086, alt: "Посетители стенда Университета Иннополис играют в «Дрон» на большом экране" },
      { type: "image", src: "/assets/dron-7.webp", w: 1920, h: 1280, alt: "Разговор с гостьей стенда у экрана с игрой «Дрон» и буклета PLAIR Studio" },
      { type: "image", src: "/assets/dron-1.webp", w: 1920, h: 1006, alt: "Игровой экран «Дрона»: промышленный дрон со сканером летит по подземной шахте между каменными выступами, вверху — защита, заряд и пройденные метры" }
    ]
  },
  {
    id: "puteshestvie-po-rossii",
    title: "Путешествие по России",
    category: "Стенд",
    description: "Игра для выставки «Николай II: семья и престол» в казанском Эрмитаже",
    media: [
      { type: "image", src: "/assets/puteshestvie-po-rossii-1.webp", w: 1919, h: 1079, alt: "Стартовый экран игры «Путешествие по России»: старинная настольная игра-бродилка от Санкт-Петербурга до Казани и кнопка «Начать путешествие»" },
      { type: "image", src: "/assets/puteshestvie-po-rossii-2.webp", w: 1919, h: 1079, alt: "Экран победы: собранные памятные монеты городов, оставшиеся билеты первого класса и время" },
      { type: "image", src: "/assets/puteshestvie-po-rossii-3.webp", w: 1470, h: 1470, alt: "Малыш с мамой играют на сенсорном столе с игровым полем на выставке «Николай II: семья и престол»" },
      { type: "image", src: "/assets/puteshestvie-po-rossii-4.webp", w: 1470, h: 1472, alt: "Посетители выставки у стенда с игрой: сенсорный стол под окном вагона с видом на Макарьевский монастырь" }
    ]
  },
  {
    id: "vernye-resheniya",
    title: "Верные решения",
    category: "Web / стенд",
    description: "Математический раннер на скорость мышления и реакции для стенда Почтатеха",
    media: [
      { type: "image", src: "/assets/vernye-resheniya-1.webp", w: 2000, h: 1143, alt: "Заставка игры «Верные решения» с ровером Почтатеха на городской улице" },
      { type: "image", src: "/assets/vernye-resheniya-2.webp", w: 2000, h: 1143, alt: "Ровер едет к кубикам с ответами на пример «4 − 2» в игре «Верные решения»" },
      { type: "image", src: "/assets/vernye-resheniya-4.webp", w: 2000, h: 1143, alt: "Экран итога «Доставлено» с набранными баллами в игре «Верные решения»" },
      { type: "image", src: "/assets/vernye-resheniya-5.webp", w: 2000, h: 1143, alt: "Посетители стенда Почтатеха играют в «Верные решения» на большом экране" }
    ]
  },
  {
    id: "gaica",
    title: "GAICA",
    category: "Хакатон / платформа",
    description: "Международный кибер-турнир для разработчиков по созданию игровых ИИ-агентов",
    note: "250 участников из 3 стран, финал на РВФ",
    media: [
      { type: "image", src: "/assets/gaica-1.webp", w: 1600, h: 1067, alt: "Награждение победителей хакатона «GAICA: игровая арена ИИ» на сцене" },
      { type: "image", src: "/assets/gaica-2.webp", w: 1600, h: 1067, alt: "Участники GAICA на пуфах смотрят трансляцию матчей ИИ-агентов" },
      { type: "image", src: "/assets/gaica-3.webp", w: 1600, h: 1067, alt: "Призы GAICA в виде гаек на стенде турнира" },
      { type: "image", src: "/assets/gaica-4.webp", w: 1600, h: 1067, alt: "Общее фото участников и жюри финала GAICA на сцене стенда на РВФ" }
    ]
  },
  {
    id: "innosim",
    title: "Инносим",
    category: "Web / стенд",
    description: "Симулятор городского движения для стенда выставки Smart City",
    media: [
      { type: "image", src: "/assets/innosim-1.webp", w: 2000, h: 1033, alt: "3D-модель круглого здания с автономным такси и пешеходами в симуляторе «Инносим»" },
      { type: "image", src: "/assets/innosim-2.webp", w: 2000, h: 1036, alt: "Роботы-доставщики и беспилотный транспорт на городской улице в симуляторе «Инносим»" },
      { type: "image", src: "/assets/innosim-3.webp", w: 2000, h: 1044, alt: "Панорама квартала с беспилотным транспортом в симуляторе «Инносим»" },
      { type: "image", src: "/assets/innosim-4.webp", w: 1735, h: 906, alt: "Посетители выставки управляют симулятором «Инносим» на сенсорном экране стенда" }
    ]
  },
  {
    id: "game-open-lab",
    title: "Game Open Lab",
    category: "Ивент",
    description: "Всероссийская лаборатория и игрофицированный геймджем",
    note: "500 участников, 160 проектов, 30 топовых экспертов и блогеров в жюри",
    media: [
      { type: "image", src: "/assets/game-open-lab-1.webp", w: 1280, h: 853, alt: "Общее фото участников Game Open Lab с дипломами на фоне экрана GOL Direct" },
      { type: "image", src: "/assets/game-open-lab-2.webp", w: 1280, h: 853, alt: "Паблик-ток «Будущее игровой индустрии» в полном зале на Game Open Lab" },
      { type: "image", src: "/assets/game-open-lab-3.webp", w: 1280, h: 853, alt: "Рабочая зона геймджема с командами за компьютерами на Game Open Lab" },
      { type: "image", src: "/assets/game-open-lab-4.webp", w: 1280, h: 853, alt: "Двое экспертов с микрофонами отвечают залу на Game Open Lab" }
    ]
  },
  {
    id: "vk-fest",
    title: "VK Fest",
    category: "Стенд",
    description: "Интерактивный геймбус для Университета Иннополис",
    media: [
      { type: "image", src: "/assets/vk-fest-1.webp", w: 1280, h: 853, alt: "Гость с геймпадом у геймбуса Университета Иннополис: игра на экране в багажнике фургона на VK Fest" },
      { type: "image", src: "/assets/vk-fest-2.webp", w: 1280, h: 853, alt: "Очередь гостей VK Fest у фургона-геймбуса Университета Иннополис" },
      { type: "image", src: "/assets/vk-fest-3.webp", w: 1280, h: 853, alt: "Чиллаут-зона с креслами-мешками у геймбуса Университета Иннополис на VK Fest в Казани" },
      { type: "image", src: "/assets/vk-fest-4.webp", w: 1280, h: 853, alt: "Очередь гостей VK Fest к геймбусу Университета Иннополис" }
    ]
  },
  {
    id: "naydi-oshibku",
    title: "Найди ошибку",
    category: "Web / стенд",
    description: "Игра на поиск ошибок в интерфейсе для Почтатеха",
    media: [
      { type: "image", src: "/assets/naydi-oshibku-1.webp", w: 2000, h: 1124, alt: "Интерфейс отслеживания отправления со спрятанными ошибками в игре «Найди ошибку»" },
      { type: "image", src: "/assets/naydi-oshibku-2.webp", w: 2000, h: 1123, alt: "Экран регистрации участника с маскотом Почтатеха в игре «Найди ошибку»" },
      { type: "image", src: "/assets/naydi-oshibku-3.webp", w: 2000, h: 1125, alt: "Экран правил игры «Найди ошибку» для Почтатеха" },
      { type: "image", src: "/assets/naydi-oshibku-4.webp", w: 960, h: 1280, alt: "Стенд Почтатеха с игрой «Найди ошибку» на планшете и мерчем для победителей" }
    ]
  },
  {
    id: "memsbox",
    title: "Мемсбокс",
    category: "Веб / карточная",
    description: "Карточный коллекционный лутбокс-рогалик про мемы в стиле Таро",
    media: [
      { type: "image", src: "/assets/memsbox-1.webp", w: 2000, h: 1143, alt: "Выпавшая карта «Капибара» в оформлении таро на синем фоне с лучами в игре «Мемсбокс»" },
      { type: "image", src: "/assets/memsbox-2.webp", w: 2000, h: 1143, alt: "Три карты в руке с бафами и дебафами в игре «Мемсбокс»" },
      { type: "image", src: "/assets/memsbox-3.webp", w: 2000, h: 1143, alt: "Коллекция из рубашек карт и нескольких открытых мемов в игре «Мемсбокс»" },
      { type: "image", src: "/assets/memsbox-4.webp", w: 2000, h: 1143, alt: "Разбор броска судьбы: шансы на новую карту, повтор и фантик в игре «Мемсбокс»" }
    ]
  },
  {
    id: "ochag",
    title: "Очаг",
    category: "Web / Mobile",
    description: "Игра для ресторана уральской кухни",
    media: [
      { type: "image", src: "/assets/ochag-phone-1.webp", w: 856, h: 1712, alt: "Стартовый экран игры «Очаг»: сковорода на очаге, свечи и кнопка «Разжечь очаг»" },
      { type: "image", src: "/assets/ochag-phone-2.webp", w: 856, h: 1712, alt: "Рецепт «Ремесленный хлеб» и падающие продукты, которые нужно ловить, в игре «Очаг»" },
      { type: "image", src: "/assets/ochag-phone-3.webp", w: 856, h: 1712, alt: "Итог смены: 410 очков и пороги комплиментов от ресторана в игре «Очаг»" }
    ]
  },
  {
    id: "marshrut-perestroen",
    title: "Маршрут перестроен",
    category: "Web",
    description: "Игра для промо фильма о путешествии по зимней Якутии",
    media: [
      { type: "image", src: "/assets/marshrut-perestroen-1.webp", w: 2000, h: 1134, alt: "Заставка «Маршрут перестроен» с автомобилем на заснеженной дороге" },
      { type: "image", src: "/assets/marshrut-perestroen-2.webp", w: 2000, h: 1138, alt: "Экран окончания поездки с пройденным расстоянием в игре «Маршрут перестроен»" },
      { type: "image", src: "/assets/marshrut-perestroen-3.webp", w: 2000, h: 1138, alt: "Олень на дороге перед автомобилем в игре «Маршрут перестроен»" }
    ]
  },
  {
    id: "hotlime",
    title: "Hotlime",
    category: "PC",
    description: "Аркадный PvP-экшен для 2–4 игроков",
    media: [
      { type: "image", src: "/assets/hotlime-1.webp", w: 1280, h: 720, alt: "Взрыв в офисе и двое игроков на карте в игре Hotlime" },
      { type: "image", src: "/assets/hotlime-2.webp", w: 1280, h: 720, alt: "Перестрелка во дворе с разбросанным оружием в игре Hotlime" },
      { type: "image", src: "/assets/hotlime-3.webp", w: 1280, h: 720, alt: "Схватка в офисных помещениях в игре Hotlime" }
    ]
  },
  {
    id: "sportivnye-vyzhivateli",
    title: "Самые спортивные выживатели",
    category: "PC",
    description: "Игра про популяризацию ЗОЖ с брендом художницы Beco",
    media: [
      { type: "image", src: "/assets/sportivnye-vyzhivateli-1.webp", w: 937, h: 512, alt: "Встреча с сектантом и диалоговое окно в игре «Самые спортивные выживатели»" },
      { type: "image", src: "/assets/sportivnye-vyzhivateli-2.webp", w: 1280, h: 720, alt: "Бой с толпой противников у дома лесника в игре «Самые спортивные выживатели»" },
      { type: "image", src: "/assets/sportivnye-vyzhivateli-3.webp", w: 1280, h: 720, alt: "Экран выбора артефакта с тремя вариантами в игре «Самые спортивные выживатели»" }
    ]
  },
  {
    id: "2nd-chance",
    title: "2nd Chance",
    category: "Mobile",
    description: "Образовательная игра в жанре «алхимия» (500K+ установок)",
    media: [
      { type: "image", src: "/assets/2nd-chance-1.webp", w: 2000, h: 921, alt: "Постапокалиптическая локация для поиска предметов в игре 2nd Chance" },
      { type: "image", src: "/assets/2nd-chance-2.webp", w: 921, h: 2000, alt: "Карточка открытого элемента «Данные» в игре 2nd Chance" },
      { type: "image", src: "/assets/2nd-chance-3.webp", w: 921, h: 2000, alt: "Список достижений игрока в игре 2nd Chance" },
      { type: "image", src: "/assets/2nd-chance-4.webp", w: 921, h: 2000, alt: "Сетка открытых и закрытых элементов с прогрессом 6 из 300 в игре 2nd Chance" }
    ]
  },
  {
    id: "simple-sandbox",
    title: "Simple Sandbox 3",
    category: "Mobile",
    description: "Геймдизайн для мобильной песочницы с 1М+ установок",
    media: [
      { type: "image", src: "/assets/simple-sandbox-1.webp", w: 1280, h: 755, alt: "Кат-сцена с персонажами и гробом в стилистике Simple Sandbox 3" },
      { type: "image", src: "/assets/simple-sandbox-2.webp", w: 1280, h: 718, alt: "Игровой автомобиль на городской улице в Simple Sandbox 3" },
      { type: "image", src: "/assets/simple-sandbox-3.webp", w: 1280, h: 720, alt: "Сцена в школьном классе с игровым интерфейсом в Simple Sandbox 3" }
    ]
  },
  {
    id: "polka-chudes",
    title: "Полка чудес",
    category: "Web / Mobile",
    description: "Игра для федеральной сети магазинов",
    media: [
      { type: "image", src: "/assets/polka-chudes-1.webp", w: 1094, h: 1708, alt: "Прыгающий персонаж-медвежонок на игровой локации в «Полке чудес»" },
      { type: "image", src: "/assets/polka-chudes-2.webp", w: 1094, h: 1708, alt: "Экран награды с воздушными шарами и подарком в «Полке чудес»" },
      { type: "image", src: "/assets/polka-chudes-3.webp", w: 1094, h: 1708, alt: "Финальный экран со счётом игрока в «Полке чудес»" }
    ]
  },
  {
    id: "tehnopark",
    title: "Геймификация технопарка",
    category: "Web",
    description: "Разработка системы геймификации технопарков Иннополиса",
    media: [
      { type: "image", src: "/assets/tehnopark-1.webp", w: 1280, h: 853, alt: "Технопарк Иннополиса с высоты птичьего полёта с подсвеченными секторами направлений" },
      { type: "image", src: "/assets/tehnopark-2.webp", w: 1280, h: 853, alt: "Схема уровней участника с наградами и значками в системе геймификации технопарка" }
    ]
  },
  {
    id: "t-quest",
    title: "T-Quest",
    category: "Web / Mobile",
    description: "Игра для геймификации HR-активностей Т-банка на конференциях",
    media: [
      { type: "image", src: "/assets/t-quest-1.webp", w: 751, h: 1013, alt: "Персонаж и золотистое существо на игровой локации в T-Quest"},
      { type: "image", src: "/assets/t-quest-2.webp", w: 747, h: 1015, alt: "Экран выбора стихии с командой персонажей в T-Quest" },
      { type: "image", src: "/assets/t-quest-3.webp", w: 757, h: 1006, alt: "Персонаж-бык Хнум в T-Quest" }
    ]
  },
  {
    id: "travel-quest",
    title: "Travel Quest",
    category: "Mobile",
    description: "AR-паззл с квестами для изучения городов",
    media: [
      { type: "image", src: "/assets/travel-quest-1.webp", w: 701, h: 623, alt: "Карта с точкой квеста и список заданий в приложении Travel Quest" },
      { type: "image", src: "/assets/travel-quest-2.webp", w: 657, h: 582, alt: "Сканирование QR-кода в городе и японский кроссворд в приложении Travel Quest" },
      { type: "image", src: "/assets/travel-quest-3.webp", w: 663, h: 592, alt: "Экраны завершения квеста с промокодом и новым персонажем в приложении Travel Quest" }
    ]
  }
];

