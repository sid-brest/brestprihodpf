# prihodpfbrest.by

Одностраничный статический сайт прихода храма свв. Петра и Февронии Муромских в Бресте.
Без сторонних JS/CSS-фреймворков: чистый HTML5, SCSS и ванильный JavaScript.

## Структура

| Путь | Назначение |
|---|---|
| `index.html` | единственная страница (расписание обновляется скриптом из `schedule/`) |
| `scss/` | исходники стилей (`_custom-settings.scss`, `_base.scss`, `style.scss`) → `css/style.min.css` |
| `js/custom.js` | собственный JS без зависимостей → `js/custom.min.js` |
| `fonts/` | `Miama Nueva` (OFL, self-hosted subset) и `icomoon` (3 глифа) |
| `schedule/` | локальные скрипты обновления расписания (не деплоятся) |
| `update.sh` | деплой на сервере: `git pull` + rsync только нужных файлов |

## Сборка

```bash
npm install
npm run build        # css + custom js
npm run watch:css    # пересборка scss при изменениях
```

В браузер попадают только: `index.html`, `robots.txt`, `sitemap.xml`, `css/style.min.css`, `js/custom.min.js`, `img/`, `fonts/**/*.woff2`.

## Автор

Dzmitry Struneuski · https://t.me/DmitryStrunewsky · https://www.linkedin.com/in/dzmitry-struneuski
