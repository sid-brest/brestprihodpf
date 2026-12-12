# prihodpfbrest.by

Многостраничный статический сайт прихода храма свв. Петра и Февронии Муромских в Бресте.
Без сторонних JS/CSS-фреймворков и серверной БД: чистый HTML5, SCSS, ванильный JavaScript и полная совместимость с cPanel.

## Структура

| Путь | Назначение |
|---|---|
| `index.html` | главная страница: слайдер, сведения о приходе, духовенство, расписание (обновляется скриптом из `schedule/`), обзор разделов и контакты |
| `history.html` | история прихода и строительства храма |
| `events.html`, `event.html` | лента и детальные страницы событий прихода (фото и видео) |
| `gallery.html` | фото- и видеогалерея с просмотром в модальных окнах на сайте |
| `articles.html`, `article.html` | раздел «Духовное чтение» со статьями на православную тему |
| `data/` | каталоги контента (`announcements.js`, `events.js`, `gallery.js`, `articles.js`) |
| `img/` | изображения по разделам (`history/`, `events/`, `gallery/`, `articles/` и общие фоны/иконы) |
| `scss/` | исходники стилей (`_custom-settings.scss`, `_base.scss`, `_pages.scss`, `_theme.scss`, `style.scss`) → `css/style.min.css` |
| `js/custom.js` | собственный JS без зависимостей → `js/custom.min.js` |
| `fonts/` | `Open Sans` и `Miama Nueva` (OFL, self-hosted WOFF2 subsets) |
| `schedule/` | локальные скрипты обновления расписания (не деплоятся) |
| `update.sh` | деплой на сервере: `git pull` + rsync только нужных файлов |

## Сборка

```bash
npm install
npm run build        # css + custom js
npm run watch:css    # пересборка scss при изменениях
```

В браузер попадают только: `*.html`, `robots.txt`, `sitemap.xml`, `css/style.min.css`, `js/custom.min.js`, `data/*.js`, `img/`, `fonts/**/*.woff2`.

## Автор

Dzmitry Struneuski · https://t.me/DmitryStrunewsky · https://www.linkedin.com/in/dzmitry-struneuski
