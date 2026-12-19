/*
 * События прихода — единый каталог для events.html и event.html.
 *
 * Как добавить новое событие:
 *   1. Скопируйте закомментированный шаблон ниже в начало массива PARISH_EVENTS (новые сверху).
 *   2. Задайте уникальный id (латиницей, без пробелов — будет в адресе event.html?id=...).
 *   3. Укажите isoDate ('ГГГГ-ММ-ДД' для сортировки), date, year, category, title,
 *      image (основное фото), thumb (миниатюра для карточки) и alt.
 *   4. При желании добавьте:
 *      - excerpt: краткий анонс события для карточки и подзаголовка;
 *      - description: массив абзацев подробного описания;
 *      - quote: { text, author } — выделенная цитата;
 *      - photos: массив фото { src, thumb, alt, caption } —
 *        если фото 2 и более, под текстом появится блок «Фотографии события» с лайтбоксом;
 *      - videos: массив видео { title, youtube: 'https://youtu.be/...', poster, caption }
 *        (поддерживаются также embedUrl для встраиваемого плеера и videoSrc для локального файла;
 *        видео открывается в модальном окне прямо на сайте, без перехода на YouTube).
 */
window.PARISH_EVENTS = [
  /* ==========================================================================
   * ШАБЛОН СОБЫТИЯ НА БУДУЩЕЕ (с описанием, цитатой, дополнительными фото и видео)
   * Раскомментируйте объект ниже, заполните поля и добавьте в начало массива.
   * ==========================================================================
  {
    id: 'nazvanie-sobytiya-2027',
    isoDate: '2027-01-08',
    date: '8 января 2027',
    views: 0,
    uniqueViews: 0,
    recentViews: 0,
    year: '2027',
    category: 'Праздники', // Варианты: 'Праздники', 'Семья и дети', 'Община и служение', 'Просвещение и паломничество'
    title: 'Заголовок нового события',
    excerpt:
      'Краткий анонс события в одно-два предложения для карточки и подзаголовка на странице.',
    image: 'img/events/novoe-sobytie-1.webp',
    thumb: 'img/events/novoe-sobytie-1-400.webp',
    alt: 'Краткое описание главного фото, январь 2027',
    featured: true, // Оставьте true только у самого нового события (у остальных уберите)
    description: [
      'Первый абзац: когда и где прошло событие, кто принял участие и чему оно было посвящено.',
      'Второй абзац: основные моменты встречи, богослужения, поездки или праздника.',
      'Третий абзац: итоги события, слова благодарности и впечатления участников.'
    ],
    quote: {
      text: 'Текст подходящей цитаты из Священного Писания или святых отцов.',
      author: 'Источник цитаты'
    },
    // Дополнительные фотографии события (первой укажите обложку, затем остальные кадры).
    // Если фото будет больше одного, на карточке появится значок количества фото,
    // а под текстом события автоматически отобразится фотогалерея с увеличением.
    photos: [
      {
        src: 'img/events/novoe-sobytie-1.webp',
        thumb: 'img/events/novoe-sobytie-1-400.webp',
        alt: 'Описание первого фото',
        caption: 'Подпись под главным фото (и в режиме увеличения)'
      },
      {
        src: 'img/events/novoe-sobytie-2.webp',
        thumb: 'img/events/novoe-sobytie-2-400.webp',
        alt: 'Описание второго фото',
        caption: 'Подпись ко второму фото'
      },
      {
        src: 'img/events/novoe-sobytie-3.webp',
        thumb: 'img/events/novoe-sobytie-3-400.webp',
        alt: 'Описание третьего фото',
        caption: 'Подпись к третьему фото'
      }
    ],
    // Видеоматериалы события (открываются во встроенном окне прямо на сайте).
    // Можно добавить один или несколько роликов с YouTube (или embedUrl / локальный videoSrc).
    // Поле poster необязательно: если его не указать, автоматически подставится превью YouTube.
    videos: [
      {
        title: 'Название видеосюжета',
        youtube: 'https://youtu.be/XXXXXXXXXXX',
        poster: 'img/events/novoe-sobytie-video-poster.webp', // необязательно
        caption: 'Краткая подпись к видеоролику'
      }
      // Пример локального видеофайла:
      // {
      //   title: 'Локальный видеосюжет',
      //   videoSrc: 'video/sobytie-2027.mp4',
      //   poster: 'img/events/novoe-sobytie-1.webp',
      //   caption: 'Краткая подпись к локальному видео'
      // }
    ]
  },
  ========================================================================== */
  {
    id: 'beseda-bez-skvernosloviya-2026',
    isoDate: '2026-10-18',
    date: '18 октября 2026',
    views: 0,
    uniqueViews: 0,
    recentViews: 0,
    year: '2026',
    category: 'Семья и дети',
    title: 'Беседа с детьми: «Я и моя семья без сквернословия»',
    image: 'img/events/img_square_23.webp',
    thumb: 'img/events/img_square_23-400.webp',
    alt: 'Беседа с детьми «Я и моя семья без сквернословия», октябрь 2026',
    featured: true
  },
  {
    id: 'rozhdestvenskij-utrennik-2023',
    isoDate: '2023-01-08',
    date: '8 января 2023',
    views: 0,
    uniqueViews: 0,
    recentViews: 0,
    year: '2023',
    category: 'Праздники',
    title: 'Утренник, посвящённый Рождеству Христову',
    image: 'img/events/img_square_22.webp',
    thumb: 'img/events/img_square_22-400.webp',
    alt: 'Утренник, посвящённый Рождеству Христову, январь 2023'
  },
  {
    id: 'utrennik-den-materi-2022',
    isoDate: '2022-10-16',
    date: '16 октября 2022',
    views: 0,
    uniqueViews: 0,
    recentViews: 0,
    year: '2022',
    category: 'Семья и дети',
    title: 'Утренник, посвящённый Дню матери',
    image: 'img/events/img_square_21.webp',
    thumb: 'img/events/img_square_21-400.webp',
    alt: 'Утренник, посвящённый Дню матери, октябрь 2022'
  },
  {
    id: 'vystavka-pravoslavnoj-knigi-2022',
    isoDate: '2022-10-14',
    date: '14 октября 2022',
    views: 0,
    uniqueViews: 0,
    recentViews: 0,
    year: '2022',
    category: 'Просвещение и паломничество',
    title: 'Выставка православной книги на празднование Покрова Пресвятой Богородицы и Дня матери',
    image: 'img/events/img_square_20.webp',
    thumb: 'img/events/img_square_20-400.webp',
    alt: 'Выставка православной книги на Покров и День матери, октябрь 2022'
  },
  {
    id: 'urok-nravstvennosti-2022',
    isoDate: '2022-10-12',
    date: '12 октября 2022',
    views: 0,
    uniqueViews: 0,
    recentViews: 0,
    year: '2022',
    category: 'Семья и дети',
    title: 'День матери. Урок нравственности',
    image: 'img/events/img_square_18.webp',
    thumb: 'img/events/img_square_18-400.webp',
    alt: 'День матери: урок нравственности, октябрь 2022'
  },
  {
    id: 'den-chasti-111-brigada-2022',
    isoDate: '2022-10-08',
    date: '8 октября 2022',
    views: 0,
    uniqueViews: 0,
    recentViews: 0,
    year: '2022',
    category: 'Община и служение',
    title: 'День части в 111-й гвардейской артиллерийской бригаде',
    image: 'img/events/img_square_19.webp',
    thumb: 'img/events/img_square_19-400.webp',
    alt: 'День части в 111-й гвардейской артиллерийской бригаде, октябрь 2022'
  },
  {
    id: 'palomnichestvo-minsk-2022',
    isoDate: '2022-09-24',
    date: '24 сентября 2022',
    views: 0,
    uniqueViews: 0,
    recentViews: 0,
    year: '2022',
    category: 'Просвещение и паломничество',
    title: 'Паломническая поездка к православным святыням г. Минска',
    image: 'img/events/img_square_16.webp',
    thumb: 'img/events/img_square_16-400.webp',
    alt: 'Паломническая поездка к православным святыням Минска, сентябрь 2022',
    photos: [
      {
        src: 'img/events/img_square_16.webp',
        thumb: 'img/events/img_square_16-400.webp',
        alt: 'Паломническая поездка к православным святыням Минска, сентябрь 2022',
        caption: 'Паломническая поездка к православным святыням г. Минска'
      },
      {
        src: 'img/events/img_square_17.webp',
        thumb: 'img/events/img_square_17-400.webp',
        alt: 'Паломники у святынь Минска, сентябрь 2022',
        caption: 'Паломники у святынь Минска'
      }
    ]
  },
  {
    id: 'bratstvo-2022',
    isoDate: '2022-09-18',
    date: '18 сентября 2022',
    views: 0,
    uniqueViews: 0,
    recentViews: 0,
    year: '2022',
    category: 'Община и служение',
    title: 'Братство',
    image: 'img/events/img_square_15.webp',
    thumb: 'img/events/img_square_15-400.webp',
    alt: 'Братство прихода, сентябрь 2022'
  },
  {
    id: 'voskresnaya-shkola-2022',
    isoDate: '2022-09-04',
    date: '4 сентября 2022',
    views: 0,
    uniqueViews: 0,
    recentViews: 0,
    year: '2022',
    category: 'Семья и дети',
    title: 'Воскресная школа',
    image: 'img/events/img_square_14.webp',
    thumb: 'img/events/img_square_14-400.webp',
    alt: 'Воскресная школа, сентябрь 2022'
  },
  {
    id: 'sestrichestvo-2022',
    isoDate: '2022-05-15',
    date: '15 мая 2022',
    views: 0,
    uniqueViews: 0,
    recentViews: 0,
    year: '2022',
    category: 'Община и служение',
    title: 'Сестричество',
    image: 'img/events/img_square_13.webp',
    thumb: 'img/events/img_square_13-400.webp',
    alt: 'Сестричество прихода, май 2022'
  },
  {
    id: 'den-zhen-mironosic-2022',
    isoDate: '2022-05-08',
    date: '8 мая 2022',
    views: 0,
    uniqueViews: 0,
    recentViews: 0,
    year: '2022',
    category: 'Праздники',
    title: 'День жён-мироносиц',
    image: 'img/events/img_square_9.webp',
    thumb: 'img/events/img_square_9-400.webp',
    alt: 'День жён-мироносиц, май 2022'
  },
  {
    id: 'verbnoe-voskresenie-2022',
    isoDate: '2022-04-17',
    date: '17 апреля 2022',
    views: 0,
    uniqueViews: 0,
    recentViews: 0,
    year: '2022',
    category: 'Праздники',
    title: 'Вербное воскресение',
    image: 'img/events/img_square_11.webp',
    thumb: 'img/events/img_square_11-400.webp',
    alt: 'Вербное воскресение, апрель 2022'
  },
  {
    id: 'peredacha-literatury-2022',
    isoDate: '2022-04-10',
    date: '10 апреля 2022',
    views: 0,
    uniqueViews: 0,
    recentViews: 0,
    year: '2022',
    category: 'Просвещение и паломничество',
    title: 'Передача духовной литературы в библиотеку',
    image: 'img/events/img_square_7.webp',
    thumb: 'img/events/img_square_7-400.webp',
    alt: 'Передача духовной литературы в библиотеку, апрель 2022'
  },
  {
    id: 'den-semi-2021',
    isoDate: '2021-05-15',
    date: '15 мая 2021',
    views: 0,
    uniqueViews: 0,
    recentViews: 0,
    year: '2021',
    category: 'Семья и дети',
    title: 'День Семьи',
    image: 'img/events/img_square_8.webp',
    thumb: 'img/events/img_square_8-400.webp',
    alt: 'День Семьи, май 2021'
  },
  {
    id: 'okormlenie-voennyh-2021',
    isoDate: '2021-02-23',
    date: '23 февраля 2021',
    views: 0,
    uniqueViews: 0,
    recentViews: 0,
    year: '2021',
    category: 'Община и служение',
    title: 'Духовное окормление военных',
    image: 'img/events/img_square_10.webp',
    thumb: 'img/events/img_square_10-400.webp',
    alt: 'Духовное окормление военных, февраль 2021'
  },
  {
    id: 'den-pamyati-iverskoj-2020',
    isoDate: '2020-10-26',
    date: '26 октября 2020',
    views: 0,
    uniqueViews: 0,
    recentViews: 0,
    year: '2020',
    category: 'Праздники',
    title: 'День памяти Иверской иконы Божией Матери',
    image: 'img/events/img_square_12.webp',
    thumb: 'img/events/img_square_12-400.webp',
    alt: 'День памяти Иверской иконы Божией Матери, октябрь 2020'
  }
];
