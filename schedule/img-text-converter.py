import re
import os
import platform
from html import escape as html_escape
from PIL import Image
import pytesseract
from pathlib import Path
import shutil
import tempfile
from datetime import date, datetime
import logging
from urllib.parse import urlsplit
import docx  # Для работы с DOCX файлами
from docx.document import Document as DocxDocument
from docx.oxml.table import CT_Tbl
from docx.oxml.text.paragraph import CT_P
from docx.table import Table
from docx.text.paragraph import Paragraph

# Определяем операционную систему
OPERATING_SYSTEM = platform.system()

# Устанавливаем путь к Tesseract в зависимости от операционной системы
if OPERATING_SYSTEM == "Windows":
    pytesseract.pytesseract.tesseract_cmd = r"C:\Program Files\Tesseract-OCR\tesseract.exe"
else:  # Linux/Ubuntu
    pytesseract.pytesseract.tesseract_cmd = r"/usr/bin/tesseract"

# Пути к файлам и папкам
SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
PARENT_DIR = os.path.dirname(SCRIPT_DIR)
IMAGES_FOLDER = os.path.join(SCRIPT_DIR, "images")
TEXT_FOLDER = os.path.join(SCRIPT_DIR, "text")  # Новая папка для текстовых файлов
OUTPUT_FILE = os.path.join(SCRIPT_DIR, "result.txt")
INDEX_FILE = os.path.join(PARENT_DIR, "index.html")
SITEMAP_FILE = os.path.join(PARENT_DIR, "sitemap.xml")
LOG_DIR = os.path.join(SCRIPT_DIR, "logs")


# Настройка логирования
def setup_logging():
    """Настраивает логирование в файл с текущей датой в имени"""
    Path(LOG_DIR).mkdir(exist_ok=True)

    # Удаляем старые логи, если их больше 10
    log_files = sorted(Path(LOG_DIR).glob("log_*.txt"), key=os.path.getmtime)
    if len(log_files) > 10:
        for old_log in log_files[:-10]:
            os.remove(old_log)

    # Создаем новый лог-файл
    log_filename = f"log_{datetime.now().strftime('%Y-%m-%d')}.txt"
    log_filepath = os.path.join(LOG_DIR, log_filename)

    logging.basicConfig(
        filename=log_filepath,
        level=logging.INFO,
        format="%(asctime)s - %(levelname)s - %(message)s",
        encoding="utf-8",
    )
    logging.info("Логирование настроено.")
    logging.info(f"Операционная система: {OPERATING_SYSTEM}")
    logging.info(f"Путь к Tesseract: {pytesseract.pytesseract.tesseract_cmd}")


def check_files_in_folders():
    """Проверяет наличие файлов в папках images и text"""
    # Создаем папки, если они не существуют
    Path(IMAGES_FOLDER).mkdir(exist_ok=True)
    Path(TEXT_FOLDER).mkdir(exist_ok=True)
    
    # Получаем списки файлов
    image_files = sorted(
        f for f in os.listdir(IMAGES_FOLDER)
        if f.lower().endswith((".png", ".jpg", ".jpeg"))
    )

    text_files = sorted(
        f for f in os.listdir(TEXT_FOLDER)
        if f.lower().endswith((".txt", ".docx"))
    )
    
    return image_files, text_files


def extract_text_from_txt(file_path):
    """Извлекает текст из TXT файла"""
    try:
        with open(file_path, 'r', encoding='utf-8-sig') as file:
            return file.read()
    except UnicodeDecodeError:
        # Пробуем другие кодировки, если utf-8 не работает
        try:
            with open(file_path, 'r', encoding='cp1251') as file:
                return file.read()
        except Exception as e:
            logging.error(f"Не удалось прочитать файл {file_path}: {str(e)}")
            return ""


def _iter_docx_blocks(document):
    """Yield Paragraph and Table objects in document order."""
    if not isinstance(document, DocxDocument):
        return
    for child in document.element.body.iterchildren():
        if isinstance(child, CT_P):
            yield Paragraph(child, document)
        elif isinstance(child, CT_Tbl):
            yield Table(child, document)


def extract_text_from_docx(file_path):
    """Извлекает текст из абзацев и таблиц DOCX в порядке документа."""
    try:
        doc = docx.Document(file_path)
        lines = []
        for block in _iter_docx_blocks(doc):
            if isinstance(block, Paragraph):
                if block.text.strip():
                    lines.append(block.text)
            elif isinstance(block, Table):
                for row in block.rows:
                    seen_cells = set()
                    row_parts = []
                    for cell in row.cells:
                        cell_id = id(cell._tc)
                        if cell_id in seen_cells:
                            continue
                        seen_cells.add(cell_id)
                        cell_text = " ".join(
                            p.text.strip() for p in cell.paragraphs if p.text.strip()
                        )
                        if cell_text:
                            row_parts.append(cell_text)
                    if row_parts:
                        lines.append(" ".join(row_parts))
        return "\n".join(lines)
    except Exception as e:
        logging.error(f"Не удалось прочитать файл {file_path}: {str(e)}")
        return ""


def read_text_from_files():
    """Читает текст из файлов в папке text"""
    extracted_text = ""
    
    # Получаем список текстовых файлов
    text_files = sorted(
        f for f in os.listdir(TEXT_FOLDER)
        if f.lower().endswith((".txt", ".docx"))
    )
    
    if not text_files:
        logging.warning("В папке text нет текстовых файлов.")
        print("В папке text нет текстовых файлов.")
        print(f"Пожалуйста, добавьте файлы DOCX или TXT в папку: {TEXT_FOLDER}")
        return ""
    
    logging.info(f"Найдено текстовых файлов: {len(text_files)}")
    print(f"Найдено текстовых файлов: {len(text_files)}")
    print("Начинаю чтение текстовых файлов...")
    
    # Обрабатываем каждый файл
    for i, text_file in enumerate(text_files, 1):
        file_path = os.path.join(TEXT_FOLDER, text_file)
        try:
            logging.info(f"Обработка файла {i}/{len(text_files)}: {text_file}")
            print(f"Обработка файла {i}/{len(text_files)}: {text_file}")
            
            # Определяем формат и извлекаем текст
            if text_file.lower().endswith(".txt"):
                text = extract_text_from_txt(file_path)
            elif text_file.lower().endswith(".docx"):
                text = extract_text_from_docx(file_path)
            
            extracted_text += text + "\n"
            logging.info(f"✓ Успешно извлечен текст из файла: {text_file}")
            print(f"✓ Успешно извлечен текст из файла: {text_file}")
            
        except Exception as e:
            logging.error(f"❌ Ошибка при обработке файла {text_file}: {str(e)}")
            print(f"❌ Ошибка при обработке файла {text_file}: {str(e)}")
            continue
    
    return extracted_text


def recognize_text_from_images():
    """Распознает текст со всех изображений в указанной папке"""
    recognized_text = ""

    # Создаем папку images, если она не существует
    Path(IMAGES_FOLDER).mkdir(exist_ok=True)

    # Получаем список всех файлов изображений в папке
    image_files = sorted(
        f
        for f in os.listdir(IMAGES_FOLDER)
        if f.lower().endswith((".png", ".jpg", ".jpeg"))
    )

    if not image_files:
        logging.warning("В папке images нет изображений.")
        print("В папке images нет изображений.")
        print(f"Пожалуйста, добавьте изображения в папку: {IMAGES_FOLDER}")
        return ""

    logging.info(f"Найдено изображений: {len(image_files)}")
    print(f"Найдено изображений: {len(image_files)}")
    print("Начинаю распознавание текста...")

    # Обрабатываем каждое изображение
    for i, image_file in enumerate(image_files, 1):
        image_path = os.path.join(IMAGES_FOLDER, image_file)
        try:
            logging.info(f"Обработка изображения {i}/{len(image_files)}: {image_file}")
            print(f"Обработка изображения {i}/{len(image_files)}: {image_file}")

            # Открываем изображение
            image = Image.open(image_path)

            # Распознаем текст (указываем русский язык)
            text = pytesseract.image_to_string(image, lang="rus")

            recognized_text += text + "\n"
            logging.info(f"✓ Успешно распознан текст из файла: {image_file}")
            print(f"✓ Успешно распознан текст из файла: {image_file}")

        except Exception as e:
            logging.error(f"❌ Ошибка при обработке файла {image_file}: {str(e)}")
            print(f"❌ Ошибка при обработке файла {image_file}: {str(e)}")
            continue

    return recognized_text


_MONTH_PAT = (
    r"(?:Январ[ья]|Феврал[ья]|Марта?|Апрел[ья]|Ма[йя]|Июн[ья]|Июл[ья]|Августа?"
    r"|Сентябр[ья]|Октябр[ья]|Ноябр[ья]|Декабр[ья])"
)
_WEEKDAY_PAT = r"(?:Понедельник|Вторник|Сред[ау]|Четверг|Пятниц[ау]|Суббот[ау]|Воскресенье)"


def process_text(input_text):
    """Обрабатывает распознанный текст согласно заданным правилам"""
    if not input_text or not input_text.strip():
        return ""

    # Normalize line endings and non-breaking spaces (common in DOCX)
    input_text = input_text.replace("\r\n", "\n").replace("\r", "\n").replace("\xa0", " ")

    # Remove header rows starting with "Расписание Богослужений" or "Прихода"
    input_text = re.sub(
        r"(?im)^[ \t]*(?:Расписание\s+Богослужений|Прихода)[^\n]*(?:\n|$)",
        "",
        input_text,
    )

    # Remove "(" and ")" around weekday names in date rows (e.g. "декабря (суббота)")
    input_text = re.sub(
        rf"(\b{_MONTH_PAT})\s*\(\s*({_WEEKDAY_PAT})\s*\)",
        r"\1, \2",
        input_text,
        flags=re.IGNORECASE,
    )

    # Replace valid time at line start from "hh-mm" to "hh:mm - " (skipping date ranges like "15-17 декабря")
    input_text = re.sub(
        rf"(?im)^([ \t]*)([01]?\d|2[0-3])-([0-5]\d)(?!\d)(?![ \t]+{_MONTH_PAT}\b)[ \t]*(?:[-–—][ \t]*)?",
        r"\1\2:\3 - ",
        input_text,
    )

    # Replace time format from "h:mm" to "hh:mm"
    input_text = re.sub(r"(?<!\d)(\d):(\d{2})(?!\d)", r"0\1:\2", input_text)

    # Remove empty rows and more than one spaces
    input_text = re.sub(r"\n\s*\n", "\n", input_text)
    input_text = re.sub(r"[ ]{2,}", " ", input_text)

    # Split input text into rows
    rows = [row.strip() for row in input_text.strip().split("\n") if row.strip()]
    if not rows:
        return ""

    # Define output text variable
    output_text = ""
    prev_was_h3 = False  # Flag to track if previous line was h3

    # Loop through rows
    for row in rows:
        # Check if row contains month and day name
        if re.search(
            rf"\b{_MONTH_PAT}\s*,\s*{_WEEKDAY_PAT}\s*",
            row,
            flags=re.IGNORECASE,
        ):
            output_text += f"<h3>{row}</h3>\n"
            prev_was_h3 = True
        else:
            if prev_was_h3:
                # After h3, just add a single br
                output_text += f"<br />{row}\n"
                prev_was_h3 = False
            else:
                output_text += f"<br /><br />{row}\n"

    # Remove spaces after <br /> and <h3> tag
    output_text = re.sub(r"<br />\s*", "<br />", output_text)
    output_text = re.sub(r"<h3>\s*", "<h3>", output_text)

    return output_text


MONTHS_GENITIVE = {
    "января": 1, "февраля": 2, "марта": 3, "апреля": 4, "мая": 5, "июня": 6,
    "июля": 7, "августа": 8, "сентября": 9, "октября": 10, "ноября": 11, "декабря": 12,
}
MONTH_NAME_BY_NUMBER = {number: name for name, number in MONTHS_GENITIVE.items()}
WEEKDAY_NAMES = ["понедельник", "вторник", "среда", "четверг", "пятница", "суббота", "воскресенье"]
WEEKDAY_NORMALISED = {"среду": "среда", "пятницу": "пятница", "субботу": "суббота"}
TIME_LINE_RE = re.compile(r"^(\d{1,2}:\d{2})\s*(?:[-–—]\s*)?(.+)$")
DATE_HEADING_RE = re.compile(r"^(\d{1,2})\s+([а-яё]+)\s*,\s*([а-яё]+)(?:\s*\.)?$", re.IGNORECASE)
_LOC_RE = re.compile(r"<loc>\s*([^<\s]+)\s*</loc>", re.IGNORECASE)
_LASTMOD_RE = re.compile(r"<lastmod>[^<]+</lastmod>", re.IGNORECASE)


def guess_year(month: int, today: date | None = None) -> int:
    """Год расписания: текущий, с поправкой на стык декабрь/январь."""
    today = today or datetime.now().date()
    if month == 1 and today.month == 12:
        return today.year + 1
    if month == 12 and today.month == 1:
        return today.year - 1
    return today.year


def parse_day(heading: str, lines: list[str], today: date | None = None) -> dict:
    """Разбирает заголовок дня ("7 ноября, суббота") и строки расписания.

    Строка со временем ("08:30 - ...") становится записью; строка без времени,
    начинающаяся со строчной буквы, продолжает предыдущую запись (перенос OCR);
    остальные строки без времени (память святого, родительская суббота) - заметки.
    """
    match = DATE_HEADING_RE.match(heading.strip())
    if not match:
        raise ValueError(f"Не удалось разобрать дату: {heading!r}")
    day = int(match.group(1))
    month = MONTHS_GENITIVE.get(match.group(2).lower())
    if not month:
        raise ValueError(f"Неизвестный месяц в заголовке: {heading!r}")
    weekday = match.group(3).lower()
    weekday = WEEKDAY_NORMALISED.get(weekday, weekday)
    year = guess_year(month, today)
    try:
        parsed_date = date(year, month, day)
    except ValueError:
        raise ValueError(f"Некорректная дата: {heading!r}") from None

    actual_weekday = WEEKDAY_NAMES[parsed_date.weekday()]
    if weekday != actual_weekday:
        logging.warning(
            "День недели не совпадает с календарём: %d %s %d — это %s, указано %r",
            day, MONTH_NAME_BY_NUMBER[month], year, actual_weekday, weekday,
        )

    items: list[dict] = []
    for line in lines:
        time_match = TIME_LINE_RE.match(line)
        if time_match:
            items.append({"time": time_match.group(1), "text": time_match.group(2).strip()})
            continue
        last = items[-1] if items else None
        if re.match(r"^[а-яё]", line) and last and "time" in last:
            items[-1] = {**last, "text": f"{last['text']} {line}"}
            continue
        items.append({"note": line})

    return {
        "day": day,
        "month": month,
        "weekday": weekday,
        "iso": f"{year}-{month:02d}-{day:02d}",
        "items": items,
    }


def render_day(day: dict) -> str:
    """HTML-карточка одного дня."""
    rows = []
    for item in day["items"]:
        if "time" in item:
            time_str = html_escape(item["time"])
            text_str = html_escape(item["text"])
            rows.append(
                f'              <li class="schedule-item"><time>{time_str}</time><span>{text_str}</span></li>'
            )
        else:
            note_str = html_escape(item["note"])
            rows.append(f'              <li class="schedule-note">{note_str}</li>')
    rows_html = "\n".join(rows)
    month_name = MONTH_NAME_BY_NUMBER[day["month"]]
    weekday_str = html_escape(day["weekday"])
    return f"""        <div class="col-lg-3 col-sm-6 schedule-col">
          <article class="schedule-day" data-date="{day['iso']}">
            <h3 class="schedule-date">{day['day']} {month_name} <span class="schedule-weekday">{weekday_str}</span></h3>
            <ul class="schedule-list">
{rows_html}
            </ul>
          </article>
        </div>"""


def render_period(days: list[dict]) -> str:
    """Подзаголовок с периодом расписания, например "7 – 15 ноября" или "7 ноября"."""
    first, last = days[0], days[-1]
    if first["month"] == last["month"]:
        if first["day"] == last["day"]:
            text = f"{first['day']} {MONTH_NAME_BY_NUMBER[first['month']]}"
        else:
            text = f"{first['day']} – {last['day']} {MONTH_NAME_BY_NUMBER[first['month']]}"
    else:
        text = (
            f"{first['day']} {MONTH_NAME_BY_NUMBER[first['month']]} – "
            f"{last['day']} {MONTH_NAME_BY_NUMBER[last['month']]}"
        )
    return f'      <p class="schedule-period">{html_escape(text)}</p>'


def _iter_h3_sections(text: str):
    """Yield (heading, body) pairs for each <h3>...</h3> block in linear O(N) time."""
    pos = 0
    open_tag, close_tag = "<h3>", "</h3>"
    sections = []
    while True:
        start = text.find(open_tag, pos)
        if start == -1:
            break
        end = text.find(close_tag, start + len(open_tag))
        if end == -1:
            break
        sections.append((start, end + len(close_tag), text[start + len(open_tag) : end]))
        pos = end + len(close_tag)
    for idx, (_start, body_start, heading) in enumerate(sections):
        body_end = sections[idx + 1][0] if idx + 1 < len(sections) else len(text)
        yield heading, text[body_start:body_end]


def create_schedule_html(text: str, today: date | None = None) -> str:
    """Преобразует обработанный текст (<h3>дата</h3> + строки через <br />) в карточки расписания."""
    days = []
    for heading, body in _iter_h3_sections(text):
        lines = [line.strip() for line in re.split(r"<br\s*/?>", body) if line.strip()]
        days.append(parse_day(heading, lines, today=today))
    if not days:
        raise ValueError("В тексте не найдено ни одного дня расписания")

    cards = "\n".join(render_day(day) for day in days)
    return f'{render_period(days)}\n      <div class="row schedule-grid">\n{cards}\n      </div>'


def update_index_html(schedule_html):
    try:
        # Создаем резервную копию
        backup_dir = os.path.join(PARENT_DIR, "backups")
        Path(backup_dir).mkdir(exist_ok=True)

        # Удаляем старые резервные копии, если их больше 10
        backup_files = sorted(
            Path(backup_dir).glob("index.html.backup_*"), key=os.path.getmtime
        )
        if len(backup_files) > 10:
            for old_backup in backup_files[:-10]:
                os.remove(old_backup)

        # Создаем новую резервную копию
        backup_file = os.path.join(
            backup_dir, f"index.html.backup_{datetime.now().strftime('%Y%m%d_%H%M%S')}"
        )
        shutil.copy2(INDEX_FILE, backup_file)
        logging.info(f"✓ Создана резервная копия index.html: {backup_file}")
        print(f"✓ Создана резервная копия index.html: {backup_file}")

        # Читаем содержимое файла
        with open(INDEX_FILE, "r", encoding="utf-8") as file:
            content = file.read()

        # Находим секцию расписания и заменяем её
        start_marker = "<!-- Insert Schedule: start -->"
        end_marker = "<!-- Insert Schedule: end -->"

        # Формируем новое содержимое
        schedule_section = f"{start_marker}\n{schedule_html}\n      {end_marker}"

        # Заменяем старую секцию на новую (маркеры экранируем; замена через lambda,
        # чтобы обратные слэши в тексте расписания не трактовались как спецпоследовательности)
        pattern = f"{re.escape(start_marker)}.*?{re.escape(end_marker)}"
        new_content, replaced = re.subn(pattern, lambda _m: schedule_section, content, flags=re.DOTALL)
        if replaced != 1:
            raise RuntimeError(
                f"Маркеры расписания не найдены или найдены несколько раз ({replaced}). index.html не изменён."
            )

        # Записываем обновленное содержимое атомарно
        _atomic_write_text(INDEX_FILE, new_content)

        logging.info("✓ Файл index.html успешно обновлен")
        print(f"✓ Файл index.html успешно обновлен")

        update_sitemap_lastmod()

    except Exception as e:
        logging.error(f"❌ Ошибка при обновлении index.html: {str(e)}", exc_info=True)
        print(f"❌ Ошибка при обновлении index.html: {str(e)}")
        if "backup_file" in locals():
            logging.info(f"Восстанавливаем из резервной копии: {backup_file}")
            print(f"Восстанавливаем из резервной копии: {backup_file}")
            shutil.copy2(backup_file, INDEX_FILE)
        raise


def _atomic_write_text(file_path, content):
    """Атомарно записывает UTF-8 текст через временный файл в той же директории."""
    path = Path(file_path)
    fd, tmp_path = tempfile.mkstemp(dir=str(path.parent), prefix=f".{path.name}.", suffix=".tmp")
    try:
        with os.fdopen(fd, "w", encoding="utf-8") as tmp_file:
            tmp_file.write(content)
            tmp_file.flush()
            os.fsync(tmp_file.fileno())
        os.replace(tmp_path, file_path)
    except Exception:
        try:
            os.unlink(tmp_path)
        except OSError:
            pass
        raise


def _iter_url_block_spans(xml_content: str):
    """Yield (start, end) spans of <url>...</url> blocks in linear O(N) time."""
    lower = xml_content.lower()
    pos = 0
    close_tag = "</url>"
    length = len(lower)
    while pos < length:
        start = lower.find("<url", pos)
        if start == -1:
            break
        after = start + 4
        if after < length and lower[after] not in (">", " ", "\t", "\r", "\n"):
            pos = after
            continue
        open_end = lower.find(">", after)
        if open_end == -1:
            break
        close_start = lower.find(close_tag, open_end + 1)
        if close_start == -1:
            break
        end = close_start + len(close_tag)
        yield start, end
        pos = end


def replace_sitemap_lastmod(xml_content: str, today_iso: str, target_paths=("/", "/index.html")):
    """Обновляет <lastmod> только у <url> с целевым путём (адаптивно для v2 и v3 sitemap.xml)."""
    safe_iso = html_escape(today_iso, quote=True)
    replacement = f"<lastmod>{safe_iso}</lastmod>"
    normalized = {p if p.startswith("/") else f"/{p}" for p in target_paths}

    spans = list(_iter_url_block_spans(xml_content))
    matched_any = False
    pieces = []
    cursor = 0

    for start, end in spans:
        pieces.append(xml_content[cursor:start])
        block = xml_content[start:end]
        loc_match = _LOC_RE.search(block)
        loc_path = (urlsplit(loc_match.group(1).strip()).path or "/") if loc_match else None
        if loc_path in normalized:
            matched_any = True
            block, _ = _LASTMOD_RE.subn(lambda _m: replacement, block, count=1)
        pieces.append(block)
        cursor = end

    if matched_any:
        pieces.append(xml_content[cursor:])
        updated = "".join(pieces)
        return updated, updated != xml_content

    if len(spans) <= 1 and len(_LASTMOD_RE.findall(xml_content)) == 1:
        fallback, _ = _LASTMOD_RE.subn(lambda _m: replacement, xml_content, count=1)
        return fallback, fallback != xml_content

    return xml_content, False


def update_sitemap_lastmod(today_iso: str | None = None, target_paths=("/", "/index.html")):
    """Обновляет дату <lastmod> главной страницы в sitemap.xml на текущую дату."""
    if os.path.islink(SITEMAP_FILE) or not os.path.isfile(SITEMAP_FILE):
        return False
    today_iso = today_iso or datetime.now().strftime("%Y-%m-%d")
    with open(SITEMAP_FILE, "r", encoding="utf-8") as file:
        xml = file.read()
    updated, changed = replace_sitemap_lastmod(xml, today_iso, target_paths=target_paths)
    if changed:
        _atomic_write_text(SITEMAP_FILE, updated)
        logging.info(f"✓ Обновлена дата в sitemap.xml: {today_iso}")
        print(f"✓ Обновлена дата в sitemap.xml: {today_iso}")
    return changed


def check_tesseract():
    """Проверяет наличие и версию Tesseract OCR"""
    try:
        if OPERATING_SYSTEM == "Windows":
            if not os.path.exists(pytesseract.pytesseract.tesseract_cmd):
                logging.error("❌ Ошибка: Tesseract-OCR не найден!")
                print("❌ Ошибка: Tesseract-OCR не найден!")
                print(
                    "Пожалуйста, установите Tesseract-OCR и убедитесь, что путь корректный:"
                )
                print(pytesseract.pytesseract.tesseract_cmd)
                return False
        
        # Проверка версии Tesseract
        try:
            tesseract_version = pytesseract.get_tesseract_version()
            logging.info(f"Tesseract версия: {tesseract_version}")
            print(f"Tesseract версия: {tesseract_version}")
            
            # Проверка наличия русского языкового пакета
            langs = pytesseract.get_languages()
            if 'rus' not in langs:
                logging.error("❌ Ошибка: Русский языковой пакет для Tesseract не найден!")
                print("❌ Ошибка: Русский языковой пакет для Tesseract не найден!")
                print("Установите языковой пакет для русского языка (rus)")
                if OPERATING_SYSTEM == "Linux":
                    print("Для Ubuntu: sudo apt-get install tesseract-ocr-rus")
                return False
            
            logging.info(f"Доступные языки Tesseract: {', '.join(langs)}")
            return True
            
        except Exception as e:
            logging.error(f"❌ Ошибка при проверке Tesseract: {str(e)}")
            print(f"❌ Ошибка при проверке Tesseract: {str(e)}")
            return False
            
    except Exception as e:
        logging.error(f"❌ Ошибка при проверке Tesseract: {str(e)}")
        print(f"❌ Ошибка при проверке Tesseract: {str(e)}")
        return False


def get_user_choice(image_files, text_files):
    """Запрашивает у пользователя, какой источник использовать"""
    print("\nНайдены файлы для обработки:")
    
    if image_files:
        print(f"1. Изображения в папке '{IMAGES_FOLDER}' ({len(image_files)} файлов)")
    
    if text_files:
        print(f"2. Текстовые файлы в папке '{TEXT_FOLDER}' ({len(text_files)} файлов)")
        
    if image_files and text_files:
        valid_choices = ['1', '2']
        choice = ""
        while choice not in valid_choices:
            choice = input("\nВыберите источник данных (1 - изображения, 2 - текстовые файлы): ")
            if choice not in valid_choices:
                print("Неверный выбор. Пожалуйста, введите 1 или 2.")
        
        return int(choice)
    elif image_files:
        print("\nБудут использованы файлы изображений.")
        return 1
    else:
        print("\nБудут использованы текстовые файлы.")
        return 2


def main():
    try:
        # Настраиваем логирование
        setup_logging()
        
        print(f"Операционная система: {OPERATING_SYSTEM}")
        
        # Проверяем наличие файлов в обеих папках
        image_files, text_files = check_files_in_folders()
        
        if not image_files and not text_files:
            logging.warning("Не найдено файлов для обработки ни в images, ни в text папках")
            print("\nНе найдено файлов для обработки!")
            print(f"Пожалуйста, добавьте изображения в папку '{IMAGES_FOLDER}'")
            print(f"или текстовые файлы (docx, txt) в папку '{TEXT_FOLDER}'")
            return
            
        # Запрашиваем выбор источника, если доступно несколько
        source_choice = get_user_choice(image_files, text_files)
        
        # Получаем текст в зависимости от выбора пользователя
        if source_choice == 1:
            # Проверяем наличие Tesseract для распознавания изображений
            if not check_tesseract():
                return
                
            extracted_text = recognize_text_from_images()
        else:
            extracted_text = read_text_from_files()
            
        if not extracted_text:
            print("Не удалось извлечь текст из выбранных файлов.")
            return

        logging.info("Обработка извлеченного текста...")
        print("\nОбработка извлеченного текста...")
        # Обрабатываем извлеченный текст
        processed_text = process_text(extracted_text)

        # Записываем результат в файл
        with open(OUTPUT_FILE, "w", encoding="utf-8") as file:
            file.write(processed_text)

        logging.info(f"✓ Результат сохранен в файл: {OUTPUT_FILE}")
        print(f"✓ Результат сохранен в файл: {OUTPUT_FILE}")

        # Создаем HTML-структуру для расписания
        logging.info("Создание HTML-структуры расписания...")
        print("\nСоздание HTML-структуры расписания...")
        schedule_html = create_schedule_html(processed_text)

        # Обновляем index.html
        logging.info("Обновление index.html...")
        print("\nОбновление index.html...")
        update_index_html(schedule_html)

        logging.info("✓ Все операции успешно завершены!")
        print("\n✓ Все операции успешно завершены!")

    except Exception as e:
        logging.error(f"❌ Произошла ошибка: {str(e)}")
        print(f"\n❌ Произошла ошибка: {str(e)}")


if __name__ == "__main__":
    main()