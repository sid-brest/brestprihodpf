/*
 * Галерея прихода — фото и видеоматериалы для gallery.html.
 *
 * Как добавить новое фото или видео:
 *   1. Скопируйте нужный закомментированный шаблон ниже в начало массива PARISH_GALLERY.
 *   2. Задайте уникальный id (латиницей, без пробелов) и дату isoDate ('ГГГГ-ММ-ДД' для сортировки).
 *   3. Для фото укажите src и thumb (миниатюра для карточки).
 *   4. Для видео поддерживаются:
 *      - youtube: ссылка на YouTube (открывается в модальном окне прямо на сайте);
 *      - embedUrl: прямая ссылка на встраиваемый плеер (например, Яндекс Видео);
 *      - videoSrc: локальный видеофайл (MP4 / WebM).
 *      Для вертикальных роликов добавьте portrait: true.
 */
window.PARISH_GALLERY = [
  /* ==========================================================================
   * ШАБЛОНЫ ДЛЯ ГАЛЕРЕИ НА БУДУЩЕЕ (фото, видео с YouTube, iframe и локальное видео)
   * Раскомментируйте нужный объект, заполните поля и добавьте в массив.
   * ==========================================================================
  // 1. Шаблон фотографии:
  {
    id: 'photo-unique-id',
    type: 'photo',
    album: 'Храм и святыни', // или 'Богослужения', 'Приходская жизнь', 'История'
    title: 'Название фотографии',
    isoDate: '2027-01-08',
    date: '8 января 2027',
    views: 0,
    uniqueViews: 0,
    recentViews: 0,
    src: 'img/gallery/my-photo.webp',
    thumb: 'img/gallery/my-photo-thumb.webp', // необязательно, иначе используется src
    caption: 'Подробная подпись в модальном окне'
  },
  // 2. Шаблон видео с YouTube (открывается во встроенном окне прямо на сайте):
  {
    id: 'video-youtube-unique-id',
    type: 'video',
    album: 'Богослужения', // или 'Приходская жизнь', 'Храм и святыни'
    title: 'Название видеосюжета с YouTube',
    isoDate: '2027-01-08',
    date: '8 января 2027',
    views: 0,
    uniqueViews: 0,
    recentViews: 0,
    youtube: 'https://youtu.be/XXXXXXXXXXX', // подходит любая ссылка YouTube (watch, youtu.be, shorts) или ID
    // poster: 'img/gallery/video-poster.webp', // необязательно: если не указать, подгрузится превью YouTube
    caption: 'Краткое описание видеоролика'
  },
  // 3. Шаблон встраиваемого видео (например, плеер Яндекс Карт / Яндекс Видео):
  {
    id: 'video-embed-unique-id',
    type: 'video',
    album: 'Храм и святыни',
    title: 'Название встраиваемого видео',
    isoDate: '2027-01-08',
    date: '8 января 2027',
    views: 0,
    uniqueViews: 0,
    recentViews: 0,
    embedUrl: 'https://runtime.strm.yandex.ru/player/video/XXXXXXXXXXXX',
    poster: 'img/gallery/video-poster.jpg',
    portrait: false, // укажите true для вертикального видео (9:16)
    caption: 'Краткое описание видеоролика'
  },
  // 4. Шаблон локального видеофайла (MP4 / WebM):
  {
    id: 'video-local-unique-id',
    type: 'video',
    album: 'Приходская жизнь',
    title: 'Название локального видеосюжета',
    isoDate: '2027-01-08',
    date: '8 января 2027',
    views: 0,
    uniqueViews: 0,
    recentViews: 0,
    videoSrc: 'video/my-video.mp4',
    poster: 'img/gallery/video-poster.webp',
    caption: 'Краткое описание видеоролика'
  },
  ========================================================================== */
  {
    id: 'photo-hram-exterior',
    type: 'photo',
    album: 'Храм и святыни',
    title: 'Храм в честь Иверской иконы Божией Матери',
    isoDate: '2026-09-10',
    date: '10 сентября 2026',
    views: 0,
    uniqueViews: 0,
    recentViews: 0,
    src: 'img/gallery/hram-1.webp',
    thumb: 'img/gallery/hram-1-thumb.webp',
    caption: 'Малый храм прихода святых благоверных Петра и Февронии Муромских в микрорайоне Южный г. Бреста.'
  },
  {
    id: 'photo-hram-view-2',
    type: 'photo',
    album: 'Храм и святыни',
    title: 'Внутреннее убранство и иконостас храма',
    isoDate: '2026-08-22',
    date: '22 августа 2026',
    views: 0,
    uniqueViews: 0,
    recentViews: 0,
    src: 'img/gallery/hram-2.webp',
    thumb: 'img/gallery/hram-2-thumb.webp',
    caption: 'Иконостас и праздничное убранство храма в честь Иверской иконы Божией Матери.'
  },
  {
    id: 'photo-hram-view-3',
    type: 'photo',
    album: 'Храм и святыни',
    title: 'Убранство и благолепие храма',
    isoDate: '2026-08-14',
    date: '14 августа 2026',
    views: 0,
    uniqueViews: 0,
    recentViews: 0,
    src: 'img/gallery/hram-3.webp',
    thumb: 'img/gallery/hram-3-thumb.webp',
    caption: 'Храм открыт для молитвы в богослужебные и будние дни.'
  },
  {
    id: 'photo-hram-kupola',
    type: 'photo',
    album: 'Храм и святыни',
    title: 'Боковой вход и золотые купола храма',
    isoDate: '2025-03-15',
    date: 'март 2025',
    views: 0,
    uniqueViews: 0,
    recentViews: 0,
    src: 'img/gallery/hram-kupola.jpg',
    thumb: 'img/gallery/hram-kupola-thumb.jpg',
    caption: 'Солнечный вид на боковой вход, арочные окна и золотые купола храма.'
  },
  {
    id: 'video-hram-zima',
    type: 'video',
    album: 'Храм и святыни',
    title: 'Храм Иверской иконы Божией Матери зимой',
    isoDate: '2025-01-18',
    date: 'январь 2025',
    views: 0,
    uniqueViews: 0,
    recentViews: 0,
    embedUrl: 'https://runtime.strm.yandex.ru/player/video/vplvqch55hi3chrt6obb',
    poster: 'img/gallery/hram-video-zima-poster.jpg',
    portrait: true,
    caption: 'Видеозарисовка заснеженного храма Иверской иконы Божией Матери в зимний день.'
  },
  {
    id: 'photo-hram-zima-kolokolnya',
    type: 'photo',
    album: 'Храм и святыни',
    title: 'Колокольня и вход в храм зимой',
    isoDate: '2023-12-15',
    date: 'декабрь 2023',
    views: 0,
    uniqueViews: 0,
    recentViews: 0,
    src: 'img/gallery/hram-zima.jpg',
    thumb: 'img/gallery/hram-zima-thumb.jpg',
    caption: 'Храм в честь Иверской иконы Божией Матери и колокольня в зимнем снегопаде.'
  },
  {
    id: 'photo-hram-zima-vhod',
    type: 'photo',
    album: 'Храм и святыни',
    title: 'Главный вход и колокольня храма зимой',
    isoDate: '2023-12-10',
    date: 'декабрь 2023',
    views: 0,
    uniqueViews: 0,
    recentViews: 0,
    src: 'img/gallery/hram-zima-vhod.jpg',
    thumb: 'img/gallery/hram-zima-vhod-thumb.jpg',
    caption: 'Главный вход в храм и золотой шпиль колокольни в зимний день.'
  },
  {
    id: 'photo-hram-vecher',
    type: 'photo',
    album: 'Храм и святыни',
    title: 'Храм в вечерней подсветке',
    isoDate: '2022-12-15',
    date: 'декабрь 2022',
    views: 0,
    uniqueViews: 0,
    recentViews: 0,
    src: 'img/gallery/hram-vecher.jpg',
    thumb: 'img/gallery/hram-vecher-thumb.jpg',
    caption: 'Вечерняя архитектурная подсветка храма в честь Иверской иконы Божией Матери.'
  },
  {
    id: 'photo-hram-osen',
    type: 'photo',
    album: 'Храм и святыни',
    title: 'Храм Иверской иконы Божией Матери осенью',
    isoDate: '2022-10-20',
    date: 'октябрь 2022',
    views: 0,
    uniqueViews: 0,
    recentViews: 0,
    src: 'img/gallery/hram-osen.jpg',
    thumb: 'img/gallery/hram-osen-thumb.jpg',
    caption: 'Храм в ясный осенний день в окружении золотой листвы.'
  },
  {
    id: 'photo-hram-zima-fasad',
    type: 'photo',
    album: 'Храм и святыни',
    title: 'Фасад храма в зимнем убранстве',
    isoDate: '2022-10-18',
    date: 'октябрь 2022',
    views: 0,
    uniqueViews: 0,
    recentViews: 0,
    src: 'img/gallery/hram-zima-fasad.jpg',
    thumb: 'img/gallery/hram-zima-fasad-thumb.jpg',
    caption: 'Вид на боковой фасад и золотые купола храма на фоне зимнего неба.'
  },
  {
    id: 'photo-hram-iverskaya',
    type: 'photo',
    album: 'Храм и святыни',
    title: 'Иверская икона Божией Матери в храме',
    isoDate: '2022-10-15',
    date: 'октябрь 2022',
    views: 0,
    uniqueViews: 0,
    recentViews: 0,
    src: 'img/gallery/hram-iverskaya.jpg',
    thumb: 'img/gallery/hram-iverskaya-thumb.jpg',
    caption: 'Чтимый список Иверской иконы Божией Матери со Святой Горы Афон в цветочном убранстве.'
  },
  {
    id: 'photo-hram-petr-fevroniya',
    type: 'photo',
    album: 'Храм и святыни',
    title: 'Икона святых благоверных Петра и Февронии в храме',
    isoDate: '2022-10-14',
    date: 'октябрь 2022',
    views: 0,
    uniqueViews: 0,
    recentViews: 0,
    src: 'img/gallery/hram-petr-fevroniya.jpg',
    thumb: 'img/gallery/hram-petr-fevroniya-thumb.jpg',
    caption: 'Храмовый образ покровителей семьи, любви и верности в праздничном цветочном убранстве.'
  }
];
