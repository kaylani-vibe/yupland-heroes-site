const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.resolve(__dirname, '..');
const script = fs.readFileSync(path.join(root, 'layered.js'), 'utf8');
const marker = 'const en = ';
const start = script.indexOf(marker);
const end = script.indexOf('\n  };', start);
if (start < 0 || end < 0) throw new Error('English copy object not found');
const dictionary = vm.runInNewContext(`(${script.slice(start + marker.length, end + 4)})`);

let html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const escapeHtml = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const missing = new Set();
let translated = 0;
html = html.replace(/(<[a-z][^>]*\bdata-i18n="([^"]+)"[^>]*>)([^<]*)(<\/[^>]+>)/gi, (full, open, key, _copy, close) => {
  if (!(key in dictionary)) { missing.add(key); return full; }
  translated++;
  return open + escapeHtml(dictionary[key]) + close;
});
if (missing.size) throw new Error(`Missing English copy: ${[...missing].join(', ')}`);
const total = (html.match(/data-i18n="/g) || []).length;
if (translated !== total) throw new Error(`Translated ${translated} of ${total} labels; inspect nested data-i18n markup`);

html = html.replace('<html lang="ru">', '<html lang="en">');
html = html.replace(/<meta name="description" content="[^"]*">/, '<meta name="description" content="Yupland Heroes is a fantasy world where you choose your own path. Explore, build, trade and fight. Try the demo and start playing.">');
html = html.replace(/<title>[^<]*<\/title>/, '<title>Yupland Heroes — explore a world, choose your path</title>');
html = html.replace('<link rel="canonical" href="https://heroes.yupland.io/">', '<link rel="canonical" href="https://heroes.yupland.io/en/">');
html = html.replace(/<link rel="alternate" hreflang="x-default" href="https:\/\/heroes\.yupland\.io\/">/, '<link rel="alternate" hreflang="x-default" href="https://heroes.yupland.io/">');

// Static labels without data-i18n are used in dialogs and accessible names.
const literals = new Map([
  ['aria-label="Yupland Heroes — наверх"', 'aria-label="Yupland Heroes — back to top"'],
  ['aria-label="Разделы сайта"', 'aria-label="Site sections"'],
  ['aria-label="Открыть меню"', 'aria-label="Open menu"'],
  ['aria-label="Играть в первый рейд"', 'aria-label="Play the first raid"'],
  ['aria-label="Играть в «Корону гречневого королевства»"', 'aria-label="Play Crown of the Buckwheat Kingdom"'],
  ['aria-label="Открыть газету за 31 октября 2026 года"', 'aria-label="Open the English newspaper from 9 November 2026 with the treasure map"'],
  ['aria-label="Закрыть путеводитель"', 'aria-label="Close the field guide"'],
  ['aria-label="Закрыть выбор способа игры"', 'aria-label="Close game options"'],
  ['aria-label="Закрыть демо"', 'aria-label="Close demo"'],
  ['aria-label="Открыть игрового бота в Telegram"', 'aria-label="Open the game bot in Telegram"'],
  ['aria-label="Меньше движения"', 'aria-label="Reduce motion"'],
  ['aria-label="Карта Юпленда"', 'aria-label="Map of Yupland"'],
  ['aria-label="Леса"', 'aria-label="Forests"'],
  ['aria-label="Замок"', 'aria-label="Castle"'],
  ['aria-label="Рубрики и архив газеты"', 'aria-label="Newspaper sections and archive"'],
  ['aria-label="Планы развития платформы"', 'aria-label="Platform development plans"'],
  ['aria-label="Закрыть меню"', 'aria-label="Close menu"'],
  ['alt="Рыцарь со светящимся мечом готовится к реваншу со скелетом на лесной поляне; рядом сундук с находкой"', 'alt="A knight with a glowing sword faces a skeleton in a forest clearing beside a treasure chest"'],
  ['alt="Золотая корона и фишки на фоне гречневых полей"', 'alt="A golden crown and puzzle tiles set against buckwheat fields"'],
  ['alt="Газета «Вестник героев», выпуск за 31 октября 2026 года, две страницы рядом"', 'alt="The Heroes Gazette from 31 October 2026, two pages side by side"'],
  ['title="Yupland Heroes — первый рейд"', 'title="Yupland Heroes — first raid"'],
  ['title="Игровое демо Yupland Heroes"', 'title="Yupland Heroes game demo"'],
  ['<span>Играть</span>', '<span>Play</span>'],
  ['>Меньше движения<', '>Reduce motion<'],
  ['>Закрыть демо<', '>Close demo<'],
  ['>Загружаем рейд…<', '>Loading the raid…<'],
  ['>Повторить<', '>Retry<'],
  ['>ОТКРОЙ ЮПЛЕНД<', '>EXPLORE YUPLAND<'],
  ['>ПЕРВЫЙ РЕЙД<', '>FIRST RAID<'],
  ['>Загружаем приключение<', '>Loading your adventure<'],
  ['>Сейчас здесь появится игровое поле.<', '>The game board will appear here.<'],
  ['>Выбери удобный способ игры.<', '>Choose how you want to play.<'],
]);
for (const [from, to] of literals) html = html.replaceAll(from, to);

// The English edition has its own newspaper and archive, not translated RU images.
const newsStart = html.indexOf('<section data-paper-loading id="news"');
const creatorStart = html.indexOf('<section id="creator-vision"', newsStart);
if (newsStart < 0 || creatorStart < 0) throw new Error('News/creator section boundary not found');
let newsHtml = html.slice(newsStart, creatorStart);
for (const [from, to] of [
  ['assets/gazette-2026-10-31-lite.webp', 'assets/gazette-2026-11-09-en.png'],
  ['assets/gazette-2026-10-31-preview.webp', 'assets/gazette-2026-11-09-en-preview.webp'],
  ['assets/news-daily-stack-lite.webp', 'assets/news-daily-stack-en-20261110.webp'],
  ['assets/news-weekly-stack-lite.webp', 'assets/news-weekly-stack-en-20261110.webp'],
  ['alt="The Heroes Gazette from 31 October 2026, two pages side by side"', 'alt="English issue of The Heroes Herald from 9 November 2026 with a treasure map"'],
]) newsHtml = newsHtml.replaceAll(from, to);
newsHtml = newsHtml.replaceAll('width="1536" height="1024" style="aspect-ratio:1536/1024"', 'width="960" height="640" style="aspect-ratio:1536/1024"');
newsHtml = newsHtml.replaceAll('width="1536" height="1024" style="aspect-ratio:1024/683"', 'width="1024" height="683" style="aspect-ratio:1024/683"');
newsHtml = newsHtml.replace(
  /<div class="news-archive-list">[\s\S]*?<\/div>/,
  '<div class="news-archive-list"><a href="assets/gazette-2026-11-09-en.png" target="_blank" rel="noopener noreferrer">9 NOVEMBER · DAILY</a><a href="assets/gazette-2026-11-08-en-1.png" target="_blank" rel="noopener noreferrer">8 NOVEMBER · WEEKLY, SPREAD 1</a><a href="assets/gazette-2026-11-08-en-2.png" target="_blank" rel="noopener noreferrer">8 NOVEMBER · WEEKLY, SPREAD 2</a><a href="assets/gazette-2026-11-07-en.png" target="_blank" rel="noopener noreferrer">7 NOVEMBER · DAILY</a></div>'
);
html = html.slice(0, newsStart) + newsHtml + html.slice(creatorStart);
if (/[А-Яа-яЁё]/.test(html)) throw new Error('Cyrillic copy remains in en.html; update the English translation');

// The English page lives at /en/. Prefix shared relative files, but keep
// fragment links untouched so navigation and inline SVG references stay local.
const cleanHtml = html.replace(/\b(src|srcset|href|data-deferred-src|data-deferred-srcset|data-blink-src)="([^"]+)"/g,
  (full, attribute, value) => /^(assets\/|guides\/|demos\/|[^/]+\.(?:js|css)(?:\?|$))/.test(value)
    ? `${attribute}="../${value}"` : full);
const output = path.join(root, 'en', 'index.html');
const legacyOutput = path.join(root, 'en.html');
const legacyHtml = '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="canonical" href="https://heroes.yupland.io/en/"><meta http-equiv="refresh" content="0;url=/en/"><script>location.replace("/en/" + location.search + location.hash);</script><title>Yupland Heroes — explore a world, choose your path</title></head><body><a href="/en/">English version</a></body></html>\n';
if (process.argv.includes('--check')) {
  if (!fs.existsSync(output) || fs.readFileSync(output, 'utf8') !== cleanHtml ||
      !fs.existsSync(legacyOutput) || fs.readFileSync(legacyOutput, 'utf8') !== legacyHtml) {
    console.error('English pages are out of date; run scripts/build-en.cjs');
    process.exitCode = 1;
  } else {
    console.log('English pages are current');
  }
} else {
  fs.mkdirSync(path.dirname(output), { recursive: true });
  fs.writeFileSync(output, cleanHtml);
  fs.writeFileSync(legacyOutput, legacyHtml);
  console.log('Generated en/index.html and en.html redirect');
}
