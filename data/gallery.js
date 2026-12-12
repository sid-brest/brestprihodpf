/*
 * Галерея прихода — фото и видеоматериалы для gallery.html.
 *
 * Как добавить фото:
 *   {
 *     id: 'unique-id',
 *     type: 'photo',
 *     album: 'Храм и святыни', // или 'Приходская жизнь', 'Богослужения', 'История'
 *     title: 'Название фотографии',
 *     date: '2026',
 *     src: 'img/gallery/my-photo.webp',
 *     thumb: 'img/gallery/my-photo-thumb.webp', // необязательно, иначе используется src
 *     caption: 'Подробная подпись в модальном окне'
 *   }
 *
 * Как добавить видео с YouTube (открывается строго в модальном окне на сайте!):
 *   {
 *     id: 'video-unique-id',
 *     type: 'video',
 *     album: 'Богослужения',
 *     title: 'Название видео',
 *     date: '2026',
 *     youtube: 'https://www.youtube.com/watch?v=XXXXXXXXXXX', // подходит любая ссылка YouTube или ID
 *     poster: 'img/gallery/video-poster.webp', // обложка (если не указать — подгрузится превью YouTube)
 *     duration: '04:15',
 *     caption: 'Краткое описание видеоролика'
 *   }
 */
window.PARISH_GALLERY = [
  {
    id: 'video-hram-obzor-demo',
    type: 'video',
    album: 'Храм и святыни',
    title: 'Храм Иверской иконы Божией Матери — видеообзор прихода',
    isoDate: '2026-11-12',
    date: '12 ноября 2026',
    views: 584,
    uniqueViews: 446,
    recentViews: 78,
    demo: true,
    youtube: '', // Вставьте ссылку с YouTube-канала прихода (работают и видео «Доступ по ссылке» / Unlisted)
    poster: 'img/gallery/video-hram.webp',
    duration: 'Видео',
    caption: 'Тестовый ролик-заглушка. Как только видео на YouTube-канале прихода откроют, достаточно вставить ссылку в data/gallery.js — плеер сразу переключится на YouTube.'
  },
  {
    id: 'video-prestolnyj-prazdnik-demo',
    type: 'video',
    album: 'Богослужения',
    title: 'Праздничное богослужение и колокольный звон',
    isoDate: '2026-10-26',
    date: '26 октября 2026',
    views: 642,
    uniqueViews: 498,
    recentViews: 84,
    demo: true,
    youtube: '',
    poster: 'img/gallery/video-prazdnik.webp',
    duration: 'Видео',
    caption: 'Тестовый ролик-заглушка: демонстрирует работу встроенного видеоплеера в модальном окне без ухода на сторонние сайты.'
  },
  {
    id: 'video-voskresnaya-shkola-demo',
    type: 'video',
    album: 'Приходская жизнь',
    title: 'Жизнь прихода и воскресной школы',
    isoDate: '2026-10-18',
    date: '18 октября 2026',
    views: 492,
    uniqueViews: 379,
    recentViews: 56,
    demo: true,
    youtube: '',
    poster: 'img/gallery/video-shkola.webp',
    duration: 'Видео',
    caption: 'Тестовый ролик-заглушка для согласования дизайна галереи с заказчиком.'
  },
  {
    id: 'photo-hram-exterior',
    type: 'photo',
    album: 'Храм и святыни',
    title: 'Храм в честь Иверской иконы Божией Матери',
    isoDate: '2026-09-10',
    date: '10 сентября 2026',
    views: 834,
    uniqueViews: 648,
    recentViews: 72,
    src: 'img/gallery/hram-1.webp',
    thumb: 'img/gallery/hram-1-thumb.webp',
    caption: 'Малый храм прихода святых благоверных Петра и Февронии Муромских в микрорайоне Южный г. Бреста.'
  },
  {
    id: 'photo-hram-view-2',
    type: 'photo',
    album: 'Храм и святыни',
    title: 'Храм Иверской иконы Божией Матери — общий вид',
    isoDate: '2026-08-22',
    date: '22 августа 2026',
    views: 618,
    uniqueViews: 472,
    recentViews: 41,
    src: 'img/gallery/hram-2.webp',
    thumb: 'img/gallery/hram-2-thumb.webp',
    caption: 'Освящён архиепископом Брестским и Кобринским Иоанном 7 декабря 2017 года.'
  },
  {
    id: 'photo-hram-view-3',
    type: 'photo',
    album: 'Храм и святыни',
    title: 'Убранство и благолепие храма',
    isoDate: '2026-08-14',
    date: '14 августа 2026',
    views: 576,
    uniqueViews: 441,
    recentViews: 38,
    src: 'img/gallery/hram-3.webp',
    thumb: 'img/gallery/hram-3-thumb.webp',
    caption: 'Храм открыт для молитвы в богослужебные и будние дни.'
  },
  {
    id: 'photo-icon-pf',
    type: 'photo',
    album: 'Храм и святыни',
    title: 'Икона святых благоверных князя Петра и княгини Февронии',
    isoDate: '2026-07-08',
    date: '8 июля 2026',
    views: 942,
    uniqueViews: 728,
    recentViews: 86,
    src: 'img/gallery/ikona-petr-fevroniya.webp',
    thumb: 'img/gallery/ikona-petr-fevroniya-thumb.webp',
    caption: 'Покровители семьи, любви и верности. С июля 2014 года в приходе пребывает ковчег с частицами их святых мощей.'
  },
  {
    id: 'photo-iverskaya-feast',
    type: 'photo',
    album: 'Богослужения',
    title: 'Престольный праздник Иверской иконы Божией Матери',
    isoDate: '2020-10-26',
    date: '26 октября 2020',
    views: 688,
    uniqueViews: 534,
    recentViews: 49,
    src: 'img/gallery/iverskaya-prazdnik.webp',
    thumb: 'img/gallery/iverskaya-prazdnik-thumb.webp',
    caption: 'Праздничное богослужение перед списком Иверской иконы Божией Матери со Святой Горы Афон.'
  },
  {
    id: 'photo-verbnoe',
    type: 'photo',
    album: 'Богослужения',
    title: 'Вербное воскресенье',
    isoDate: '2022-04-17',
    date: '17 апреля 2022',
    views: 462,
    uniqueViews: 358,
    recentViews: 24,
    src: 'img/gallery/verbnoe.webp',
    thumb: 'img/gallery/verbnoe-thumb.webp',
    caption: 'Вход Господень в Иерусалим — освящение вербы в нашем приходе.'
  },
  {
    id: 'photo-mironosicy',
    type: 'photo',
    album: 'Богослужения',
    title: 'День святых жён-мироносиц',
    isoDate: '2022-05-08',
    date: '8 мая 2022',
    views: 384,
    uniqueViews: 296,
    recentViews: 18,
    src: 'img/gallery/mironosicy.webp',
    thumb: 'img/gallery/mironosicy-thumb.webp',
    caption: 'Пасхальная радость и поздравление прихожанок после Литургии.'
  },
  {
    id: 'photo-beseda-2026',
    type: 'photo',
    album: 'Приходская жизнь',
    title: 'Беседа с детьми «Я и моя семья без сквернословия»',
    isoDate: '2026-10-18',
    date: '18 октября 2026',
    views: 548,
    uniqueViews: 424,
    recentViews: 62,
    src: 'img/gallery/beseda-2026.webp',
    thumb: 'img/gallery/beseda-2026-thumb.webp',
    caption: 'Духовно-нравственная встреча с воспитанниками и родителями.'
  },
  {
    id: 'photo-rozhdestvo-2023',
    type: 'photo',
    album: 'Приходская жизнь',
    title: 'Рождественский утренник воскресной школы',
    isoDate: '2023-01-08',
    date: '8 января 2023',
    views: 712,
    uniqueViews: 552,
    recentViews: 54,
    src: 'img/gallery/rozhdestvo-2023.webp',
    thumb: 'img/gallery/rozhdestvo-2023-thumb.webp',
    caption: 'Праздничное выступление воспитанников воскресной школы.'
  },
  {
    id: 'photo-palomnichestvo',
    type: 'photo',
    album: 'Приходская жизнь',
    title: 'Паломническая поездка к святыням Минска',
    isoDate: '2022-09-24',
    date: '24 сентября 2022',
    views: 528,
    uniqueViews: 406,
    recentViews: 33,
    src: 'img/gallery/palomnichestvo.webp',
    thumb: 'img/gallery/palomnichestvo-thumb.webp',
    caption: 'Прихожане в паломничестве по святым местам Беларуси.'
  },
  {
    id: 'photo-voskresnaya-shkola',
    type: 'photo',
    album: 'Приходская жизнь',
    title: 'Воскресная школа прихода',
    isoDate: '2022-09-04',
    date: '4 сентября 2022',
    views: 478,
    uniqueViews: 368,
    recentViews: 29,
    src: 'img/gallery/voskresnaya-shkola.webp',
    thumb: 'img/gallery/voskresnaya-shkola-thumb.webp',
    caption: 'Занятия и совместные мероприятия детей прихода.'
  },
  {
    id: 'photo-sestrichestvo',
    type: 'photo',
    album: 'Приходская жизнь',
    title: 'Приходское сестричество',
    isoDate: '2022-05-15',
    date: '15 мая 2022',
    views: 396,
    uniqueViews: 308,
    recentViews: 21,
    src: 'img/gallery/sestrichestvo.webp',
    thumb: 'img/gallery/sestrichestvo-thumb.webp',
    caption: 'Сёстры милосердия прихода храма святых Петра и Февронии.'
  },
  {
    id: 'photo-history-zakladka',
    type: 'photo',
    album: 'История',
    title: 'Закладка храма Иверской иконы Божией Матери',
    isoDate: '2013-05-15',
    date: 'май 2013',
    views: 514,
    uniqueViews: 394,
    recentViews: 27,
    src: 'img/gallery/history-zakladka.webp',
    thumb: 'img/gallery/history-zakladka-thumb.webp',
    caption: 'Начало строительства первого малого храма прихода в микрорайоне Южный.'
  },
  {
    id: 'photo-history-palatka',
    type: 'photo',
    album: 'История',
    title: 'Первые богослужения во временном храме-палатке',
    isoDate: '2014-06-10',
    date: '2013–2016',
    views: 492,
    uniqueViews: 381,
    recentViews: 25,
    src: 'img/gallery/history-palatka.webp',
    thumb: 'img/gallery/history-palatka-thumb.webp',
    caption: 'Три года прихожане собирались на молитву во временном храме-палатке.'
  },
  {
    id: 'photo-history-stroitelstvo',
    type: 'photo',
    album: 'История',
    title: 'Возведение стен храма',
    isoDate: '2015-09-20',
    date: '2015–2016',
    views: 468,
    uniqueViews: 362,
    recentViews: 22,
    src: 'img/gallery/history-stroitelstvo.webp',
    thumb: 'img/gallery/history-stroitelstvo-thumb.webp',
    caption: 'Строительство храма в честь Иверской иконы Божией Матери велось всем миром.'
  }
];
