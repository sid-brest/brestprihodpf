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
 *     src: 'img/my-photo.webp',
 *     thumb: 'img/my-photo-400.webp', // необязательно, иначе используется src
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
 *     poster: 'img/hero_bg_1-1400.webp', // обложка (если не указать — подгрузится превью YouTube)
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
    date: 'Тестовый ролик',
    demo: true,
    youtube: '', // Вставьте ссылку с YouTube-канала прихода (работают и видео «Доступ по ссылке» / Unlisted)
    poster: 'img/hero_bg_1-1400.webp',
    duration: '00:15 · Демо',
    caption: 'Тестовый ролик-заглушка. Как только видео на YouTube-канале прихода откроют, достаточно вставить ссылку в data/gallery.js — плеер сразу переключится на YouTube.'
  },
  {
    id: 'video-prestolnyj-prazdnik-demo',
    type: 'video',
    album: 'Богослужения',
    title: 'Праздничное богослужение и колокольный звон',
    date: 'Тестовый ролик',
    demo: true,
    youtube: '',
    poster: 'img/hero_bg_5-1400.webp',
    duration: '00:15 · Демо',
    caption: 'Тестовый ролик-заглушка: демонстрирует работу встроенного видеоплеера в модальном окне без ухода на сторонние сайты.'
  },
  {
    id: 'video-voskresnaya-shkola-demo',
    type: 'video',
    album: 'Приходская жизнь',
    title: 'Жизнь прихода и воскресной школы',
    date: 'Тестовый ролик',
    demo: true,
    youtube: '',
    poster: 'img/hero_bg_7-1400.webp',
    duration: '00:15 · Демо',
    caption: 'Тестовый ролик-заглушка для согласования дизайна галереи с заказчиком.'
  },
  {
    id: 'photo-hram-exterior',
    type: 'photo',
    album: 'Храм и святыни',
    title: 'Храм в честь Иверской иконы Божией Матери',
    date: 'Храм прихода',
    src: 'img/hero_bg_1-1400.webp',
    thumb: 'img/hero_bg_1-760.webp',
    caption: 'Малый храм прихода святых благоверных Петра и Февронии Муромских в микрорайоне Южный г. Бреста.'
  },
  {
    id: 'photo-hram-view-2',
    type: 'photo',
    album: 'Храм и святыни',
    title: 'Храм Иверской иконы Божией Матери — общий вид',
    date: 'Храм прихода',
    src: 'img/hero_bg_2-1400.webp',
    thumb: 'img/hero_bg_2-760.webp',
    caption: 'Освящён архиепископом Брестским и Кобринским Иоанном 7 декабря 2017 года.'
  },
  {
    id: 'photo-hram-view-3',
    type: 'photo',
    album: 'Храм и святыни',
    title: 'Убранство и благолепие храма',
    date: 'Храм прихода',
    src: 'img/hero_bg_3-1400.webp',
    thumb: 'img/hero_bg_3-760.webp',
    caption: 'Храм открыт для молитвы в богослужебные и будние дни.'
  },
  {
    id: 'photo-icon-pf',
    type: 'photo',
    album: 'Храм и святыни',
    title: 'Икона святых благоверных князя Петра и княгини Февронии',
    date: 'Святыня прихода',
    src: 'img/img_1.webp',
    thumb: 'img/img_1-480.webp',
    caption: 'Покровители семьи, любви и верности. С июля 2014 года в приходе пребывает ковчег с частицами их святых мощей.'
  },
  {
    id: 'photo-iverskaya-feast',
    type: 'photo',
    album: 'Богослужения',
    title: 'Престольный праздник Иверской иконы Божией Матери',
    date: 'октябрь 2020',
    src: 'img/img_square_12.webp',
    thumb: 'img/img_square_12-400.webp',
    caption: 'Праздничное богослужение перед списком Иверской иконы Божией Матери со Святой Горы Афон.'
  },
  {
    id: 'photo-verbnoe',
    type: 'photo',
    album: 'Богослужения',
    title: 'Вербное воскресенье',
    date: 'апрель 2022',
    src: 'img/img_square_11.webp',
    thumb: 'img/img_square_11-400.webp',
    caption: 'Вход Господень в Иерусалим — освящение вербы в нашем приходе.'
  },
  {
    id: 'photo-mironosicy',
    type: 'photo',
    album: 'Богослужения',
    title: 'День святых жён-мироносиц',
    date: 'май 2022',
    src: 'img/img_square_9.webp',
    thumb: 'img/img_square_9-400.webp',
    caption: 'Пасхальная радость и поздравление прихожанок после Литургии.'
  },
  {
    id: 'photo-beseda-2026',
    type: 'photo',
    album: 'Приходская жизнь',
    title: 'Беседа с детьми «Я и моя семья без сквернословия»',
    date: 'октябрь 2026',
    src: 'img/img_square_23.webp',
    thumb: 'img/img_square_23-400.webp',
    caption: 'Духовно-нравственная встреча с воспитанниками и родителями.'
  },
  {
    id: 'photo-rozhdestvo-2023',
    type: 'photo',
    album: 'Приходская жизнь',
    title: 'Рождественский утренник воскресной школы',
    date: 'январь 2023',
    src: 'img/img_square_22.webp',
    thumb: 'img/img_square_22-400.webp',
    caption: 'Праздничное выступление воспитанников воскресной школы.'
  },
  {
    id: 'photo-palomnichestvo',
    type: 'photo',
    album: 'Приходская жизнь',
    title: 'Паломническая поездка к святыням Минска',
    date: 'сентябрь 2022',
    src: 'img/img_square_16.webp',
    thumb: 'img/img_square_16-400.webp',
    caption: 'Прихожане в паломничестве по святым местам Беларуси.'
  },
  {
    id: 'photo-voskresnaya-shkola',
    type: 'photo',
    album: 'Приходская жизнь',
    title: 'Воскресная школа прихода',
    date: 'сентябрь 2022',
    src: 'img/img_square_14.webp',
    thumb: 'img/img_square_14-400.webp',
    caption: 'Занятия и совместные мероприятия детей прихода.'
  },
  {
    id: 'photo-sestrichestvo',
    type: 'photo',
    album: 'Приходская жизнь',
    title: 'Приходское сестричество',
    date: 'май 2022',
    src: 'img/img_square_13.webp',
    thumb: 'img/img_square_13-400.webp',
    caption: 'Сёстры милосердия прихода храма святых Петра и Февронии.'
  },
  {
    id: 'photo-history-zakladka',
    type: 'photo',
    album: 'История',
    title: 'Закладка храма Иверской иконы Божией Матери',
    date: '2013',
    src: 'img/img_square_2.webp',
    thumb: 'img/img_square_2-400.webp',
    caption: 'Начало строительства первого малого храма прихода в микрорайоне Южный.'
  },
  {
    id: 'photo-history-palatka',
    type: 'photo',
    album: 'История',
    title: 'Первые богослужения во временном храме-палатке',
    date: '2013–2016',
    src: 'img/img_square_1.webp',
    thumb: 'img/img_square_1-400.webp',
    caption: 'Три года прихожане собирались на молитву во временном храме-палатке.'
  },
  {
    id: 'photo-history-stroitelstvo',
    type: 'photo',
    album: 'История',
    title: 'Возведение стен храма',
    date: '2015–2016',
    src: 'img/img_square_3.webp',
    thumb: 'img/img_square_3-400.webp',
    caption: 'Строительство храма в честь Иверской иконы Божией Матери велось всем миром.'
  }
];
