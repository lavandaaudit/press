#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
IBONARIUM PRESS — автоматизована щоденна газета.

Щодня о 09:00 (Київ) скрипт:
  1. збирає новини з RSS-джерел України та світу;
  2. сортує за категоріями: Україна, світ, політика, економіка,
     технології, культура, спорт;
  3. складає короткі статті та підбирає фотографії;
  4. верстає 4 сторінки A3 (2 розвороти) — сітка залежить від дня
     та набору новин, тому випуск кожного дня інший;
  5. генерує PDF, прев'ю розворотів і дані для сайту (issues/data.js).

Запуск:  python3 scripts/generate_newspaper.py [--date YYYY-MM-DD] [--no-images]
"""

import argparse
import hashlib
import html
import io
import json
import os
import random
import re
import subprocess
import sys
import time
from collections import deque
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timedelta, timezone

import feedparser
import requests
from PIL import Image, ImageEnhance

try:
    from zoneinfo import ZoneInfo
    KYIV = ZoneInfo('Europe/Kyiv')
except Exception:
    KYIV = timezone(timedelta(hours=2))

# ---------------------------------------------------------------- шляхи
BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ISSUES = os.path.join(BASE, 'issues')
PREVIEWS = os.path.join(ISSUES, 'previews')
META_DIR = os.path.join(ISSUES, 'meta')
TMP = os.path.join(ISSUES, '.tmp')
for d in (ISSUES, PREVIEWS, META_DIR, TMP):
    os.makedirs(d, exist_ok=True)

UA = 'Mozilla/5.0 (X11; Linux x86_64) IBONARIUM/1.0 (automated daily edition)'

# ---------------------------------------------------------------- категорії
CATS = ['ukraine', 'world', 'politics', 'economy', 'tech', 'culture', 'sport']
CAT_LABEL = {
    'ukraine': 'УКРАЇНА', 'world': 'СВІТ', 'politics': 'ПОЛІТИКА',
    'economy': 'ЕКОНОМІКА', 'tech': 'ТЕХНОЛОГІЇ', 'culture': 'КУЛЬТУРА',
    'sport': 'СПОРТ',
}

# RSS-джерела. cat — категорія за замовчуванням; force=True — фід тематичний,
# категорія фіксована; w — вага джерела при оцінюванні. Фіди, що не відповіли,
# пропускаються без помилки (газета виходить з того, що вдалося зібрати).
FEEDS = [
    # --- Україна ---
    dict(url='https://www.pravda.com.ua/rss/', name='Українська правда', lang='uk', cat='ukraine', w=3),
    dict(url='https://www.epravda.com.ua/rss/', name='Економічна правда', lang='uk', cat='economy', force=True, w=2),
    dict(url='https://news.liga.net/all/rss', name='LIGA.net', lang='uk', cat='ukraine', w=2),
    dict(url='https://suspilne.media/rss/all.rss', name='Суспільне', lang='uk', cat='ukraine', w=3),
    dict(url='https://www.rbc.ua/ukr/rss/all.rss', name='RBC-Україна', lang='uk', cat='ukraine', w=2),
    dict(url='https://tsn.ua/rss', name='ТСН', lang='uk', cat='ukraine', w=1),
    dict(url='https://hromadske.ua/rss', name='Hromadske', lang='uk', cat='ukraine', w=2),
    dict(url='https://24tv.ua/rss', name='24 канал', lang='uk', cat='ukraine', w=1),
    dict(url='https://dev.ua/rss', name='Dev.ua', lang='uk', cat='tech', force=True, w=2),
    dict(url='https://ain.ua/feed/', name='AIN.UA', lang='uk', cat='tech', force=True, w=1),
    # --- Україна (англійською) ---
    dict(url='https://euromaidanpress.com/feed/', name='Euromaidan Press', lang='en', cat='ukraine', w=2),
    dict(url='https://kyivindependent.com/feed/', name='Kyiv Independent', lang='en', cat='ukraine', w=3),
    # --- Світ ---
    dict(url='https://feeds.bbci.co.uk/news/world/rss.xml', name='BBC World', lang='en', cat='world', w=3),
    dict(url='https://feeds.bbci.co.uk/news/politics/rss.xml', name='BBC Politics', lang='en', cat='politics', force=True, w=2),
    dict(url='https://feeds.bbci.co.uk/news/business/rss.xml', name='BBC Business', lang='en', cat='economy', force=True, w=2),
    dict(url='https://feeds.bbci.co.uk/news/technology/rss.xml', name='BBC Technology', lang='en', cat='tech', force=True, w=2),
    dict(url='https://feeds.bbci.co.uk/news/entertainment_and_arts/rss.xml', name='BBC Culture', lang='en', cat='culture', force=True, w=2),
    dict(url='https://feeds.bbci.co.uk/sport/rss.xml', name='BBC Sport', lang='en', cat='sport', force=True, w=2),
    dict(url='https://www.theguardian.com/world/rss', name='The Guardian', lang='en', cat='world', w=3),
    dict(url='https://www.theguardian.com/uk/business/rss', name='Guardian Business', lang='en', cat='economy', force=True, w=2),
    dict(url='https://www.theguardian.com/uk/culture/rss', name='Guardian Culture', lang='en', cat='culture', force=True, w=2),
    dict(url='https://www.theguardian.com/politics/rss', name='Guardian Politics', lang='en', cat='politics', force=True, w=2),
    dict(url='https://www.theguardian.com/uk/sport/rss', name='Guardian Sport', lang='en', cat='sport', force=True, w=2),
    dict(url='https://www.aljazeera.com/xml/rss/all.xml', name='Al Jazeera', lang='en', cat='world', w=3),
    dict(url='https://rss.nytimes.com/services/xml/rss/nyt/World.xml', name='NYT World', lang='en', cat='world', w=3),
    dict(url='https://rss.nytimes.com/services/xml/rss/nyt/Business.xml', name='NYT Business', lang='en', cat='economy', force=True, w=2),
    dict(url='https://rss.nytimes.com/services/xml/rss/nyt/Technology.xml', name='NYT Technology', lang='en', cat='tech', force=True, w=2),
    dict(url='https://rss.nytimes.com/services/xml/rss/nyt/Arts.xml', name='NYT Arts', lang='en', cat='culture', force=True, w=2),
    dict(url='https://rss.nytimes.com/services/xml/rss/nyt/Sports.xml', name='NYT Sports', lang='en', cat='sport', force=True, w=2),
    dict(url='https://rss.dw.com/xml/rss-en-all', name='DW', lang='en', cat='world', w=2),
    dict(url='https://search.cnbc.com/rs/search/combinedcms/view.xml?partnerId=wrss01&id=100003114', name='CNBC', lang='en', cat='economy', force=True, w=2),
    dict(url='https://techcrunch.com/feed/', name='TechCrunch', lang='en', cat='tech', force=True, w=2),
]

# ключові слова категоризації для загальних фідів (у нижньому регістрі,
# апострофи з тексту вилучаються перед пошуком)
KW = {
    'sport': [
        'футбол', 'матч', 'турнір', 'чемпіон', 'олімп', 'бокс', 'тенніс', 'теніс',
        'формула-1', 'формула 1', 'ф1', 'трансфер', 'кубок', 'ліга чемпіонів',
        'гравц', 'футбольн', 'ворота', 'гол у', 'sport', 'football', 'soccer',
        'championship', 'olympic', 'tennis', 'boxing', 'formula', 'nba', 'nhl',
        'cricket', 'rugby', 'f1 race', 'grand prix',
    ],
    'tech': [
        'технолог', 'штучний інтелект', 'смартфон', 'програм', 'стартап',
        'кібер', 'хакер', 'напівпровідник', 'чип', 'інтернет', 'додаток',
        'відеогра', 'геймер', 'чат-бот', 'нейромереж', 'openai', 'chatgpt',
        'artificial intelligence', 'chip', 'software', 'cyber', 'hacker',
        'startup', 'semiconductor', 'robot', 'quantum', 'app store', 'iphone',
        'android', 'spaceX', 'nasa',
    ],
    'culture': [
        'фільм', 'серіал', 'фестивал', 'музик', 'концерт', 'альбом', 'книга',
        'театр', 'вистав', 'мистецтв', 'музей', 'художн', 'оскар', 'греммі',
        'біенале', 'премєр', 'film', 'movie', 'series', 'festival', 'music',
        'album', 'concert', 'theatre', 'theater', 'exhibition', 'museum',
        'oscars', 'grammy', 'novel', 'sculpture', 'gallery',
    ],
    'economy': [
        'економ', 'гривн', 'курс ', 'долар', 'інфляц', 'бюджет', 'банк',
        'нафт', 'енерг', 'ринок', 'акц', 'торгівл', 'інвест', 'податк',
        'тариф', 'ціна', 'дефолт', 'econom', 'inflation', 'market', 'stock',
        'gdp', 'tariff', 'trade', 'oil', 'energy', 'currency', 'central bank',
        'interest rate', 'ipo', 'bank', 'prices', 'eurozone', 'recession',
    ],
    'politics': [
        'парламент', 'рада', 'указ', 'санкц', 'вибор', 'президент', 'міністр',
        'закон', 'політич', 'дипломат', 'саміт', 'переговор', 'ратифікац',
        'омбудсмен', 'g7', 'g20', 'nato', 'євросоюз', 'оон', 'parliament',
        'election', 'sanction', 'president', 'minister', 'summit', 'talks',
        'diplomat', 'government', 'policy', 'senate', 'congress', 'referendum',
    ],
    'ukraine': [
        'україн', 'ukrain', 'київ', 'kyiv', 'зсу', 'збройні сили', 'генштаб',
        'харків', 'одес', 'дніпр', 'львів', 'запоріж', 'донец', 'луган',
        'крим', 'маріупол', 'бахмут', 'чернігів', 'сум', 'полтав', 'вінниц',
        'миколаїв', 'херсон', 'обстріл', 'пвід', 'повітряна тривога',
        'мобілізац', 'ракет', 'дрон', 'пвлрк', 'оборонн', 'deoccup', 'front line',
    ],
}

MONTHS_GEN = ['січня', 'лютого', 'березня', 'квітня', 'травня', 'червня',
              'липня', 'серпня', 'вересня', 'жовтня', 'листопада', 'грудня']
WEEKDAYS = ['понеділок', 'вівторок', 'середа', 'четвер', 'пʼятниця',
            'субота', 'неділя']


def fmt_date_uk(d):
    return f'{WEEKDAYS[d.weekday()].capitalize()}, {d.day} {MONTHS_GEN[d.month - 1]} {d.year} року'


def fmt_date_upper(d):
    return f'{WEEKDAYS[d.weekday()].upper()}, {d.day:02d} {MONTHS_GEN[d.month - 1].upper()} {d.year}'


# ---------------------------------------------------------------- текст
_PUNCT = re.compile(r'[«»„“”"\'()\[\]:;,.!?…\-–—/\\|]')
_TAIL_PHRASES = ('Читайте також', 'Дивіться також', 'Читайте ще', 'Дивись також',
                 'Read more', 'Continue reading', 'See also', 'Follow us',
                 'Subscribe', 'Смотрите также', 'Фото:', 'Video:', 'Смотрите:')


def esc(s):
    return html.escape(s or '', quote=False)


WEIRD_WS = re.compile('[\u00a0\u2000-\u200b\u202f\u205f\u3000\u2028\u2029\ufeff]')


def norm(s):
    """Нормалізація: прибрати нерозривні/приховані пробіли та soft hyphen,
    звести все до звичайних пробілів (інакше ReportLab зливає слова в
    нескінченні токени і верстка «роз'їжджається»)."""
    s = (s or '').replace('\xad', '')
    s = WEIRD_WS.sub(' ', s)
    return re.sub(r'\s+', ' ', s).strip()


def title_key(s):
    return re.sub(r'\s+', '', _PUNCT.sub('', (s or '').lower()))[:48]


def clean_text(raw):
    s = raw or ''
    s = re.sub(r'(?is)<(script|style)\b.*?</\1>', ' ', s)
    s = re.sub(r'(?s)<[^>]+>', ' ', s)
    s = html.unescape(s)
    for p in _TAIL_PHRASES:
        i = s.find(p)
        if i > 40:
            s = s[:i]
    s = norm(s)
    return s


def sentences(text):
    parts = re.split(r'(?<=[.!?…])\s+(?=[«"„А-ЯЄІЇA-Z0-9])', norm(text))
    return [p.strip() for p in parts if len(p.strip()) > 1]


def clean_title(t):
    t = norm(t)
    t = re.sub(r'\s*[—–|]\s*[A-ZА-ЯЄІЇ][\w\s.\-]{2,36}$', '', t)
    t = re.sub(r'\s*\((?:фото|відео|онлайн|update|оновлено)\).{0,60}$', '', t, flags=re.I)
    return t[:180].strip(' -–—:;|')


def first_sentence(text, maxlen=220):
    ss = sentences(text)
    if not ss:
        return ''
    s0 = ss[0]
    if len(s0) > maxlen:
        cut = s0[:maxlen].rsplit(' ', 1)[0]
        s0 = cut + '…'
    return s0


# ---------------------------------------------------------------- збір новин
IMG_EXT = re.compile(r'\.(jpe?g|png|webp)(\?|$)', re.I)
IMG_TAG = re.compile(r'<img[^>]+src=["\']?(https?://[^"\'> ]+)', re.I)


def entry_images(e):
    urls = []
    for m in (getattr(e, 'media_content', None) or []):
        u = m.get('url')
        if u:
            urls.append(u)
    for m in (getattr(e, 'media_thumbnail', None) or []):
        u = m.get('url')
        if u:
            urls.append(u)
    for enc in (getattr(e, 'enclosures', None) or []):
        u = enc.get('href') or enc.get('url')
        if u:
            urls.append(u)
    m = IMG_TAG.search((e.get('summary') or '') + ' ' + (e.get('description') or ''))
    if m:
        urls.append(m.group(1))
    out, seen = [], set()
    for u in urls:
        if u.startswith('//'):
            u = 'https:' + u
        low = u.lower()
        if u.startswith('http') and IMG_EXT.search(u) and \
                'logo' not in low and 'sprite' not in low and 'avatar' not in low and '.svg' not in low:
            if u not in seen:
                seen.add(u)
                out.append(u)
    return out


def fetch_feed(feed):
    try:
        r = requests.get(
            feed['url'], timeout=14,
            headers={'User-Agent': UA,
                     'Accept': 'application/rss+xml, application/xml;q=0.9, */*;q=0.8'})
        r.raise_for_status()
        return feed, feedparser.parse(r.content), None
    except Exception as e:
        return feed, None, str(e)[:140]


def parse_entries(feed, parsed):
    out = []
    for e in (parsed.entries or [])[:40]:
        title = clean_title(e.get('title'))
        if not title or len(title) < 12:
            continue
        published = None
        pt = e.get('published_parsed') or e.get('updated_parsed')
        if pt:
            try:
                published = datetime.fromtimestamp(time.mktime(pt), tz=timezone.utc)
            except Exception:
                published = None
        out.append(dict(
            title=title,
            link=e.get('link') or '',
            summary=clean_text(e.get('summary') or e.get('description') or ''),
            published=published,
            source=feed['name'], lang=feed['lang'], weight=feed.get('w', 1),
            force_cat=feed['cat'] if feed.get('force') else None,
            default_cat=feed.get('cat'),
            images=entry_images(e),
        ))
    return out


def classify(st):
    if st['force_cat']:
        return st['force_cat']
    text = (st['title'] + ' ' + st['summary'][:400]).lower()
    text = text.replace('’', '').replace("'", '').replace('ʼ', '')
    for cat in ('sport', 'tech', 'culture', 'economy', 'politics', 'ukraine'):
        for kw in KW[cat]:
            if kw in text:
                return cat
    if st['lang'] == 'uk':
        return 'ukraine'
    return st.get('default_cat') or 'world'


def score(st):
    s = 2 * st['weight']
    if st['images']:
        s += 3
    if st['published']:
        age = max(0.0, (datetime.now(timezone.utc) - st['published']).total_seconds() / 3600)
        s += max(0.0, 4 - age / 4)
    if 35 <= len(st['title']) <= 120:
        s += 2
    if len(st['summary']) > 140:
        s += 1
    return s


def collect_news(max_stories=90):
    feeds = FEEDS
    results = []
    with ThreadPoolExecutor(max_workers=12) as ex:
        for feed, parsed, err in ex.map(fetch_feed, feeds):
            if err or parsed is None:
                print(f'  [!] {feed["name"]}: {err or "порожня відповідь"}')
                continue
            n = len(parsed.entries or [])
            results.extend(parse_entries(feed, parsed))
            print(f'  [+] {feed["name"]}: {n} записів')
    if not results:
        return []
    seen_keys = set()
    for st in results:
        st['category'] = classify(st)
        st['score'] = score(st)
        st['id'] = abs(hash(title_key(st['title'])))  # заміниться нижче на стабільний
    for i, st in enumerate(results):
        st['id'] = f"{title_key(st['title'])[:40]}-{i}"
    pool = {}
    for st in results:
        k = title_key(st['title'])
        if not k:
            continue
        cur = pool.get(k)
        if cur is None or st['score'] > cur['score']:
            pool[k] = st
    uniq = sorted(pool.values(), key=lambda s: s['score'], reverse=True)
    return uniq[:max_stories]


# ---------------------------------------------------------------- зображення
def prep_image(url, ratio, max_w=1500):
    key = hashlib.md5(f'{url}|{ratio:.2f}'.encode()).hexdigest()[:16] + '.jpg'
    path = os.path.join(TMP, key)
    if os.path.exists(path) and os.path.getsize(path) > 0:
        return path
    try:
        r = requests.get(url, timeout=12, headers={'User-Agent': UA})
        r.raise_for_status()
        im = Image.open(io.BytesIO(r.content))
        im.load()
        im = im.convert('RGB')
        w, h = im.size
        if w < 300 or h < 180:
            return None
        cur = w / h
        if cur > ratio:
            nw = int(h * ratio)
            x0 = (w - nw) // 2
            im = im.crop((x0, 0, x0 + nw, h))
        else:
            nh = int(w / ratio)
            top = max(0, int((h - nh) * 0.30))
            im = im.crop((0, top, w, top + nh))
        if im.width > max_w:
            im = im.resize((max_w, max(1, int(max_w / ratio))), Image.LANCZOS)
        im = ImageEnhance.Color(im).enhance(0.82)      # легке знебарвлення під друк
        im = ImageEnhance.Contrast(im).enhance(1.06)
        im.save(path, 'JPEG', quality=84)
        return path
    except Exception:
        return None


# ---------------------------------------------------------------- верстка A3
from reportlab.lib.pagesizes import A3
from reportlab.lib.colors import HexColor
from reportlab.lib.enums import TA_JUSTIFY, TA_LEFT, TA_CENTER
from reportlab.lib.styles import ParagraphStyle
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.pdfmetrics import registerFontFamily, stringWidth
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen import canvas as pdfcanvas
from reportlab.platypus import Paragraph

PW, PH = A3          # 841.89 × 1190.55 — портретна A3
M = 42.0             # поля
GUT = 13.0           # міжколонник
CW = (PW - 2 * M - 4 * GUT) / 5.0   # колонка 5-колонкової сітки ≈ 141.2
OT = 50.0            # верх контенту (відступ від верху аркуша)
OB = 52.0            # низ контенту
INK = HexColor('#181511')
PAPER = HexColor('#f9f6ee')
GRAY = HexColor('#6f6a60')

HEAD_SIZES = {
    'lead': [46, 42, 38, 34, 30, 27, 24],
    'big': [30, 28, 26, 24, 22, 20],
    'mid': [20, 19, 18, 17, 16, 15],
    'small': [14.5, 14, 13, 12.5, 12],
}
HEAD_MAXH = {'lead': 132, 'big': 84, 'mid': 56, 'small': 42}

ST = {}


def colrect(i, span, x0=M):
    return x0 + i * (CW + GUT), span * CW + (span - 1) * GUT


def _find_font(*names):
    low = [n.lower() for n in names]
    for root in ('/usr/share/fonts/truetype', '/usr/share/fonts', os.path.expanduser('~/.fonts')):
        if not os.path.isdir(root):
            continue
        for dp, _, fs in os.walk(root):
            for f in fs:
                if f.lower() in low:
                    return os.path.join(dp, f)
    return None


def register_fonts():
    pairs = [
        ('Serif', ('liberationserif-regular.ttf', 'dejavuserif.ttf')),
        ('Serif-Bold', ('liberationserif-bold.ttf', 'dejavuserif-bold.ttf')),
        ('Serif-Italic', ('liberationserif-italic.ttf', 'dejavuserif-italic.ttf', 'dejavuserif-oblique.ttf')),
        ('Serif-BoldItalic', ('liberationserif-bolditalic.ttf', 'dejavuserif-bolditalic.ttf')),
        ('Sans', ('liberationsans-regular.ttf', 'dejavusans.ttf')),
        ('Sans-Bold', ('liberationsans-bold.ttf', 'dejavusans-bold.ttf')),
    ]
    for name, candidates in pairs:
        path = _find_font(*candidates)
        if not path:
            raise RuntimeError(f'Не знайдено шрифт для {name}: {candidates}')
        pdfmetrics.registerFont(TTFont(name, path))
    registerFontFamily('Serif', normal='Serif', bold='Serif-Bold',
                       italic='Serif-Italic', boldItalic='Serif-BoldItalic')


def make_styles():
    def st(name, fontName, fontSize, leading, alignment, textColor, hyph=None):
        s = ParagraphStyle(name, fontName=fontName, fontSize=fontSize,
                           leading=leading, alignment=alignment, textColor=textColor)
        if hyph:
            s.hyphenationLang = hyph   # працює, якщо встановлено pyphen
        return s

    ST['body_uk'] = st('body_uk', 'Serif', 9.6, 13.4, TA_JUSTIFY, INK, 'uk_UA')
    ST['body_en'] = st('body_en', 'Serif', 9.6, 13.4, TA_JUSTIFY, INK, 'en_US')
    ST['bodyBig_uk'] = st('bodyBig_uk', 'Serif', 10.3, 14.8, TA_JUSTIFY, INK, 'uk_UA')
    ST['bodyBig_en'] = st('bodyBig_en', 'Serif', 10.3, 14.8, TA_JUSTIFY, INK, 'en_US')
    ST['body'] = ST['body_en']
    ST['bodyBig'] = ST['bodyBig_en']
    ST['small'] = st('small', 'Serif', 8.7, 11.4, TA_JUSTIFY, INK, 'en_US')
    ST['small_l'] = st('small_l', 'Serif', 8.7, 11.4, TA_LEFT, INK)
    ST['brief_uk'] = st('brief_uk', 'Serif', 9.2, 12.4, TA_JUSTIFY, INK, 'uk_UA')
    ST['brief_en'] = st('brief_en', 'Serif', 9.2, 12.4, TA_JUSTIFY, INK, 'en_US')
    ST['brief'] = ST['brief_en']
    ST['caption'] = st('caption', 'Serif-Italic', 8.0, 10.6, TA_LEFT, GRAY)
    ST['digest'] = st('digest', 'Serif', 8.8, 11.6, TA_LEFT, INK)
    ST['quote'] = st('quote', 'Serif-Italic', 15.5, 21, TA_CENTER, INK)
    ST['numbig'] = st('numbig', 'Sans-Bold', 30, 33, TA_LEFT, INK)


def text_style(story, role='body'):
    base = 'bodyBig' if role == 'lead' else 'body'
    return ST.get(f'{base}_{story.get("lang", "en")}', ST[base])


# ---------------------------------------------------------- примітиви малювання
OVERFLOWS = []
DEBUG_ON = False


def _dbg(c, x, y, w, h):
    if DEBUG_ON and w > 2 and h > 2:
        c.saveState()
        c.setStrokeColor(HexColor('#ff00ff'))
        c.setLineWidth(0.5)
        c.rect(x, y - h, w, h)
        c.restoreState()


def make_par(text, style, w, max_h=5000):
    p = Paragraph(text, style)
    _, ph = p.wrap(w, max_h)
    if p.width > w + 1.0:
        OVERFLOWS.append((round(w, 1), round(p.width, 1), text[:70]))
    return p, ph


def draw_par(c, p, x, ytop):
    p.drawOn(c, x, ytop - p.height)


def trim(text, style, w, h):
    """Бінарний пошук найбільшого префікса тексту, що вміщується у висоту h."""
    words = (text or '').split()
    if not words or h < 8:
        return '', 0.0
    lo, hi, best, bh = 1, len(words), 0, 0.0
    while lo <= hi:
        mid = (lo + hi) // 2
        p, ph = make_par(' '.join(words[:mid]), style, w)
        if ph <= h - 1:
            best, bh = mid, ph
            lo = mid + 1
        else:
            hi = mid - 1
    if not best:
        return '', 0.0
    tail = ' …' if best < len(words) else ''
    return ' '.join(words[:best]) + tail, bh


def fit_rich(title_esc, body_plain, style, w, h):
    """Підбір <b>заголовок</b> + текст під висоту; повертає (html, height) або None."""
    words = (body_plain or '').split()
    lo, hi, best = 0, len(words), None
    while lo <= hi:
        mid = (lo + hi) // 2
        txt = f'<b>{title_esc}</b>' + (' ' + esc(' '.join(words[:mid])) if mid else '')
        p, ph = make_par(txt, style, w)
        if ph <= h - 1:
            best = (txt, ph)
            lo = mid + 1
        else:
            hi = mid - 1
    if best:
        return best
    tw = title_esc.split()
    lo, hi, best = 1, len(tw), None
    while lo <= hi:
        mid = (lo + hi) // 2
        txt = '<b>' + ' '.join(tw[:mid]) + '…</b>'
        p, ph = make_par(txt, style, w)
        if ph <= h - 1:
            best = (txt, ph)
            lo = mid + 1
        else:
            hi = mid - 1
    return best


def fit_headline(text, w, max_h, role):
    for sz in HEAD_SIZES[role]:
        stl = ParagraphStyle(f'h{sz}', fontName='Serif-Bold', fontSize=sz,
                             leading=sz * 1.05, textColor=INK)
        p, ph = make_par(esc(text), stl, w)
        if ph <= max_h:
            return p, ph
    sz = HEAD_SIZES[role][-1]
    stl = ParagraphStyle('hmin', fontName='Serif-Bold', fontSize=sz,
                         leading=sz * 1.05, textColor=INK)
    used, _ = trim(text, stl, w, max_h)
    if used:
        p, ph = make_par(used, stl, w)
        return p, ph
    p, ph = make_par(esc(text), stl, w)
    return p, ph


def _spaced(c, x, y, text, font, size, cs):
    """Текст з міжлітерним інтервалом. PDF-стан Tc «протікає» за межі
    BT/ET-блока, тому в кінці обовʼязково скидаємо charSpace в нуль."""
    t = c.beginText(x, y)
    t.setFont(font, size)
    if cs:
        t.setCharSpace(cs)
    t.textOut(text)
    if cs:
        t.setCharSpace(0)
    c.drawText(t)


def draw_kicker(c, text, x, y):
    c.setFillColor(INK)
    c.setStrokeColor(INK)
    c.setLineWidth(2.4)
    c.line(x, y - 6, x + 16, y - 6)
    _spaced(c, x + 22, y - 9.5, text, 'Sans-Bold', 7.6, 1.2)
    return 15


def draw_byline(c, st, x, y):
    hh = st['published'].astimezone(KYIV).strftime('%H:%M') if st['published'] else ''
    s = st['source'].upper() + (f' · {hh}' if hh else '')
    c.setFont('Sans', 7.2)
    c.setFillColor(GRAY)
    _spaced(c, x, y - 8, s, 'Sans', 7.2, 0.7)
    c.setFillColor(INK)
    return 12


def draw_img_block(c, st, x, y, w, h, ctx):
    """Фото з підписом; повертає зайняту висоту (0 — якщо фото немає)."""
    url = next((u for u in st['images'] if u not in ctx.used_urls), None)
    if not url or h < 56:
        return 0.0
    path = prep_image(url, w / h)
    if not path:
        return 0.0
    ctx.used_urls.add(url)
    c.drawImage(path, x, y - h, w, h)
    p, ph = make_par(esc(f'Фото: {st["source"]}'), ST['caption'], w)
    draw_par(c, p, x, y - h)
    return h + ph + 3


def section_label(c, text, x, y, w, size=15, compact=False):
    c.setStrokeColor(INK)
    c.setLineWidth(2.2 if not compact else 1.6)
    c.line(x, y - 2, x + w, y - 2)
    _spaced(c, x, y - 2 - 5 - size, text.upper(), 'Serif-Bold', size,
            1.6 if not compact else 1.0)
    return 9 + size + (6 if not compact else 3)


def draw_stamp(c, x, y, w, h):
    hh = min(h, 44)
    c.setStrokeColor(INK)
    c.setLineWidth(0.6)
    c.rect(x, y - hh, w, hh)
    c.setFillColor(GRAY)
    _spaced(c, x + 6, y - hh / 2 - 2.5, 'IBONARIUM PRESS · АВТОМАТИЧНЕ ВИДАННЯ', 'Sans', 6.8, 1.5)
    c.setFillColor(INK)
    return hh


def fill_more(c, x, y, w, h, ctx, max_items=3):
    """Хвіст слота: рубрика «також» з коротких новин."""
    used = 0.0
    c.setStrokeColor(INK)
    c.setLineWidth(0.5)
    c.line(x, y - 3, x + w, y - 3)
    used += 8
    _spaced(c, x, y - used - 6, 'ТАКОЖ:', 'Sans-Bold', 6.8, 1.2)
    used += 11
    for _ in range(max_items):
        if h - used < 20:
            break
        b = ctx.brief()
        if not b:
            break
        got = fit_rich('• ' + esc(clean_title(b['title'])), '', ST['small_l'], w, h - used)
        if not got:
            break
        txt, ph = got
        p, _ = make_par(txt, ST['small_l'], w)
        draw_par(c, p, x, y - used)
        used += ph + 5
    return used


def story_slot(c, st, x, y, w, h, role='mid', img='auto', ctx=None):
    """Матеріал у прямокутнику: кікер, заголовок, біллайн, фото, текст, «також»."""
    _dbg(c, x, y, w, h)
    if st is None:
        return briefs_block(c, None, x, y, w, h, ctx)
    used = 0.0
    if role in ('lead', 'big'):
        used += draw_kicker(c, CAT_LABEL[st['category']], x, y - used)
    hp, hph = fit_headline(st['title'], w, HEAD_MAXH[role], role)
    draw_par(c, hp, x, y - used)
    used += hph + 5
    used += draw_byline(c, st, x, y - used) + 3
    has_img = (img == 'top') or (img == 'auto' and role != 'small')
    if has_img and st['images']:
        frac = {'lead': 0.44, 'big': 0.46, 'mid': 0.42, 'small': 0.0}[role]
        ih = min(h * frac, w * 0.75)
        got = draw_img_block(c, st, x, y - used, w, ih, ctx)
        if got:
            used += got + 6
    if img == 'bottom' and st['images'] and h - used > 130:
        ih = min(h - used - 16, w * 0.55)
        got = draw_img_block(c, st, x, y - used, w, ih, ctx)
        if got:
            used += got + 6
    rem = h - used - 2
    if rem > 18:
        text = st['summary'] or st['title']
        style = text_style(st, role)
        used_t, _ = trim(text, style, w, rem)
        if used_t:
            p, ph = make_par(used_t, style, w)
            draw_par(c, p, x, y - used)
            used += ph + 2
    leftover = h - used
    if leftover > 40 and ctx:
        used += fill_more(c, x, y - used, w, leftover, ctx)
    return used


def briefs_block(c, label, x, y, w, h, ctx, items_cap=None):
    """Колонка коротких новин: заповнюємо всю висоту, ліміт залежить від h."""
    _dbg(c, x, y, w, h)
    if items_cap is None:
        items_cap = max(6, int(h / 24))
    used = 0.0
    if label:
        used += section_label(c, label, x, y, w, size=12.5, compact=True)
    n = 0
    while n < items_cap:
        rem = h - used
        if rem < 26:
            break
        b = ctx.brief() if ctx else None
        if not b:
            break
        bst = ST.get(f'brief_{b.get("lang", "en")}', ST['brief'])
        body = first_sentence(b['summary'], 170)
        got = fit_rich(esc(clean_title(b['title'])), body, bst, w, rem - 6)
        if not got:
            break
        txt, ph = got
        p, _ = make_par(txt, bst, w)
        draw_par(c, p, x, y - used)
        used += ph + 4
        n += 1
        if rem - ph > 16:
            c.setStrokeColor(INK)
            c.setLineWidth(0.4)
            c.line(x, y - used - 2, x + w, y - used - 2)
            used += 8
    if n == 0:
        used += draw_stamp(c, x, y, w, h)
    return used


def quote_block(c, x, y, w, h, ctx):
    _dbg(c, x, y, w, h)
    if not ctx.quote:
        return briefs_block(c, None, x, y, w, h, ctx)
    used_t, _ = trim(ctx.quote['text'], ST['quote'], w, h - 36)
    if not used_t:
        return briefs_block(c, None, x, y, w, h, ctx)
    c.setStrokeColor(INK)
    c.setLineWidth(1.6)
    c.line(x, y - 2, x + w, y - 2)
    p, ph = make_par('«' + esc(used_t) + '»', ST['quote'], w)
    draw_par(c, p, x, y - 16)
    c.setFont('Sans', 7.2)
    c.setFillColor(GRAY)
    c.drawRightString(x + w, y - 16 - ph - 13, '— ' + ctx.quote['source'].upper() + ' · IBONARIUM PRESS')
    c.setFillColor(INK)
    c.setLineWidth(0.8)
    c.line(x, y - h + 5, x + w, y - h + 5)
    return h


def number_block(c, x, y, w, h, ctx):
    _dbg(c, x, y, w, h)
    if not ctx.number:
        return briefs_block(c, None, x, y, w, h, ctx)
    used = draw_kicker(c, 'ЦИФРА ДНЯ', x, y)
    p, ph = make_par(esc(ctx.number['num']), ST['numbig'], w)
    draw_par(c, p, x, y - used)
    used += ph + 4
    lab = ctx.number['label'] + f'  ({ctx.number["source"]})'
    used_t, _ = trim(lab, ST['small'], w, h - used - 6)
    if used_t:
        p, ph = make_par(used_t, ST['small'], w)
        draw_par(c, p, x, y - used)
        used += ph
    if h - used > 4:
        c.setLineWidth(0.8)
        c.line(x, y - h + 4, x + w, y - h + 4)
    return used


def photo_card(c, st, x, y, w, h, ctx):
    """Велике фото з підписом-заголовком."""
    _dbg(c, x, y, w, h)
    if st is None:
        return briefs_block(c, None, x, y, w, h, ctx)
    img_h = h - 30
    got = draw_img_block(c, st, x, y, w, img_h, ctx)
    if not got:
        return story_slot(c, st, x, y, w, h, role='small', img='none', ctx=ctx)
    used = got
    rem = h - used
    if rem > 14:
        stl = ParagraphStyle('cpt', fontName='Serif-Bold', fontSize=9.4, leading=11.8, textColor=INK)
        used_t, _ = trim(st['title'], stl, w, rem)
        if used_t:
            p, ph = make_par(used_t, stl, w)
            draw_par(c, p, x, y - used)
            used += ph
    return used


def digest_block(c, x, y, w, h, ctx, cols=3):
    """Індекс випуску: усі матеріали номера за рубриками, колонки заповнюються
    повністю (розподіл збалансований, зайві записи просто не вміщаються)."""
    _dbg(c, x, y, w, h)
    segs = []
    for cat in CATS:
        if ctx.counts.get(cat):
            segs.append(('h', cat, CAT_LABEL[cat]))
            for s in ctx.queues[cat]:
                segs.append(('i', cat, s))
    col_w = (w - (cols - 1) * GUT) / cols
    positions = [(x + i * (col_w + GUT), col_w) for i in range(cols)]

    def entry_html(s, cat):
        hhmm = s['published'].astimezone(KYIV).strftime('%H:%M') if s['published'] else '--:--'
        pg = (f' <font color="#6f6a60">· Стор. {CURRENT_MAP.get(cat, "?")}</font>'
              if s['id'] in ctx.used_ids and cat in CURRENT_MAP else '')
        return (f'<font color="#6f6a60">{hhmm}</font>  <b>{esc(s["title"])}</b>'
                f' <font color="#6f6a60">· {esc(s["source"])}{pg}</font>')

    # попередній обмір: збалансувати колонки
    heights = []
    for kind, cat, val in segs:
        if kind == 'h':
            heights.append(24.0)
        else:
            p, ph = make_par(entry_html(val, cat), ST['digest'], col_w)
            heights.append(ph + 3.5)
    total = sum(heights)
    # ціль на колонку: баланс за обсягом, але не більший за фізичну висоту
    per_col = min(total / cols, h - 8)
    targets = [min(per_col * (i + 1), total) for i in range(cols)]
    ci = 0
    acc = 0.0
    cy = y
    for seg_idx, (kind, cat, val) in enumerate(segs):
        if ci >= cols:
            break
        hh = heights[seg_idx]
        if acc + hh > targets[ci] + 14 and ci < cols - 1 and acc > 0:
            ci += 1
            cy = y
        cx, cw = positions[ci]
        if cy - hh < y - h + 4:
            # колонка фізично заповнена — переходимо в наступну
            if ci >= cols - 1:
                continue
            ci += 1
            cy = y
            cx, cw = positions[ci]
            if cy - hh < y - h + 4:
                continue
        if kind == 'h':
            if cy - 92 < y - h + 4:
                if ci < cols - 1:
                    # рубрика не повинна висіти самотньо внизу колонки
                    ci += 1
                    cy = y
                    cx, cw = positions[ci]
                else:
                    # в останній колонці місця на рубрику + записи немає — пропустити
                    continue
            hh2 = section_label(c, val, cx, cy, cw, size=10.5, compact=True)
            cy -= hh2 + 5
        else:
            p, ph = make_par(entry_html(val, cat), ST['digest'], cw)
            draw_par(c, p, cx, cy)
            cy -= ph + 3.5
        acc += hh
    if acc == 0:
        draw_stamp(c, x, y, w, h)


def imprint_box(c, x, y, w, h, date_d, number, ctx):
    _dbg(c, x, y, w, h)
    c.setStrokeColor(INK)
    c.setLineWidth(0.8)
    c.rect(x, y - h, w, h)
    c.setFont('Serif-Bold', 10.5)
    c.drawString(x + 10, y - 18, 'ПРО ЦЕЙ ВИПУСК')
    srcs = ', '.join(ctx.sources_sample[:7])
    txt = (f'Випуск № {number:03d} згенеровано автоматично о 09:00 за київським часом '
           f'{fmt_date_uk(date_d)}. Матеріали зібрано з відкритих RSS-джерел: {srcs} '
           'та інших. Повні тексти — за посиланнями на першоджерела на сайті видання. '
           'IBONARIUM PRESS — щоденна газета, яку збирає і верстає машина.')
    stl = ParagraphStyle('im', fontName='Serif', fontSize=8.6, leading=11.6, textColor=INK)
    used_t, _ = trim(txt, stl, w - 20, h - 34)
    if used_t:
        p, _ = make_par(used_t, stl, w - 20)
        draw_par(c, p, x + 10, y - 26)


# ---------------------------------------------------------- щоденні колонки
def daily_box(c, x, y, w, h, title):
    """Скринька постійної колонки внизу стор. 4 (космічна погода, АПЛ)."""
    c.setStrokeColor(INK)
    c.setLineWidth(1.0)
    c.rect(x, y - h, w, h)
    c.setLineWidth(2.2)
    c.line(x, y - 2, x + w, y - 2)
    _spaced(c, x + 10, y - 21, title.upper(), 'Serif-Bold', 11, 1.1)
    c.setLineWidth(0.5)
    c.line(x + 10, y - 25.5, x + w - 10, y - 25.5)
    return 30


def _sw_lines(c, x, y, w, h, sw):
    """Рядки даних колонки «Космічна погода» (готові українські)."""
    stl = ParagraphStyle('swline', fontName='Serif', fontSize=9.0,
                         leading=12.4, textColor=INK)
    note = ParagraphStyle('swnote', fontName='Serif-Italic', fontSize=8.6,
                          leading=11.6, textColor=GRAY)
    yy = y
    for txt in (sw.get('lines') or []):
        p, ph = make_par(txt, stl, w)
        if yy - ph < y - h:
            break
        draw_par(c, p, x, yy)
        yy -= ph + 3.5
    concl = sw.get('conclusion') or ''
    if concl and yy - (y - h) > 14:
        used_t, _ = trim(concl, note, w, yy - (y - h))
        if used_t:
            p, ph = make_par(used_t, note, w)
            draw_par(c, p, x, yy)


def _epl_content(c, x, y, w, h, epl_data):
    """Міні-таблиця АПЛ (топ-6) + свіжі новини українською."""
    rows = (epl_data.get('table') or [])[:6]
    yy = y
    if rows:
        c.setFont('Sans', 6.8)
        c.setFillColor(GRAY)
        c.drawString(x + 12, yy - 7, 'КОМАНДА')
        c.drawRightString(x + w - 26, yy - 7, 'І')
        c.drawRightString(x + w, yy - 7, 'О')
        c.setFillColor(INK)
        yy -= 13
        c.setLineWidth(0.5)
        c.line(x, yy + 2, x + w, yy + 2)
        for r in rows:
            if yy - 13 < y - h:
                break
            c.setFont('Sans', 7.0)
            c.drawString(x + 2, yy - 10, str(r['rank']))
            name = r['team']
            while stringWidth(name, 'Serif', 9.4) > w - 52 and len(name) > 4:
                name = name[:-2].rstrip() + '…'
            c.setFont('Serif', 9.4)
            c.drawString(x + 12, yy - 11, name)
            c.drawRightString(x + w - 26, yy - 11, str(r['played']))
            c.setFont('Serif-Bold', 9.4)
            c.drawRightString(x + w, yy - 11, str(r['pts']))
            yy -= 14.5
            c.setLineWidth(0.3)
            c.setStrokeColor(HexColor('#b8b2a6'))
            c.line(x, yy, x + w, yy)
            c.setStrokeColor(INK)
    rem = yy - (y - h)
    news = epl_data.get('news') or []
    if news and rem > 30:
        yy -= 5
        _spaced(c, x, yy - 7, 'НОВИНИ АПЛ:', 'Sans-Bold', 6.8, 1.2)
        yy -= 15
        for n in news:
            if yy - (y - h) < 16:
                break
            got = fit_rich('• ' + esc(n['t']), '', ST['small_l'], w,
                           yy - (y - h))
            if not got:
                break
            txt, ph = got
            p, _ = make_par(txt, ST['small_l'], w)
            draw_par(c, p, x, yy)
            yy -= ph + 4


def daily_strip(c, x, y, w, h, sw, epl_data):
    """Нижня смуга стор. 4: «Космічна погода» + «АПЛ» (два бокси)."""
    sw_w = 2 * CW + GUT
    daily_box(c, x, y, sw_w, h, 'Космічна погода · NOAA SWPC')
    _sw_lines(c, x + 10, y - 32, sw_w - 20, h - 40, sw)
    ex = x + sw_w + GUT
    ew = w - sw_w - GUT
    daily_box(c, ex, y, ew, h, f'АПЛ · {epl_data.get("season", "")} · ESPN')
    _epl_content(c, ex + 10, y - 32, ew - 20, h - 40, epl_data)


# ---------------------------------------------------------- колонтитули, шапка
def letterspaced_center(c, text, font, size, y, cs):
    w = stringWidth(text, font, size) + cs * max(0, len(text) - 1)
    _spaced(c, (PW - w) / 2, y, text, font, size, cs)


def page_furniture(c, date_d, num_label, section, page_no):
    c.setFillColor(INK)
    c.setFont('Sans-Bold', 7.6)
    c.drawString(M, PH - 22, num_label)
    letterspaced_center(c, fmt_date_upper(date_d), 'Sans', 7.4, PH - 22.5, 1.3)
    c.setFont('Sans-Bold', 7.6)
    c.drawRightString(PW - M, PH - 22, f'{section}  |  {page_no}')
    c.setLineWidth(0.9)
    c.line(M, PH - 30, PW - M, PH - 30)
    c.setLineWidth(0.6)
    c.line(M, 40, PW - M, 40)
    c.setFont('Sans', 7.0)
    c.setFillColor(GRAY)
    c.drawString(M, 28, 'IBONARIUM PRESS · ЩОДЕННА АВТОМАТИЧНА ГАЗЕТА')
    c.drawRightString(PW - M, 28, f'{num_label} · СТОР. {page_no}/4')
    c.setFillColor(INK)


def draw_masthead(c):
    ytop = PH - OT
    c.setFillColor(INK)
    txt = 'IBONARIUM PRESS'
    cs = 3.0
    w = stringWidth(txt, 'Serif-Bold', 54) + cs * (len(txt) - 1)
    _spaced(c, (PW - w) / 2, ytop - 58, txt, 'Serif-Bold', 54, cs)
    sub = 'ЩОДЕННА ГАЗЕТА · АВТОМАТИЧНИЙ ВИПУСК'
    cs2 = 3.4
    w2 = stringWidth(sub, 'Serif', 9) + cs2 * (len(sub) - 1)
    _spaced(c, (PW - w2) / 2, ytop - 76, sub, 'Serif', 9, cs2)
    c.setLineWidth(2.2)
    c.line(M, ytop - 84, PW - M, ytop - 84)
    c.setLineWidth(0.6)
    c.line(M, ytop - 89, PW - M, ytop - 89)
    return 92


def section_title(c, text, ytop):
    c.setStrokeColor(INK)
    c.setLineWidth(2.6)
    c.line(M, ytop - 4, PW - M, ytop - 4)
    c.setFillColor(INK)
    _spaced(c, M, ytop - 30, text.upper(), 'Serif-Bold', 21, 2.2)
    c.setLineWidth(0.6)
    c.line(M, ytop - 44, PW - M, ytop - 44)
    return 56


def draw_index_strip(c, entries):
    top = 52 + 92 + 12
    c.setLineWidth(1.8)
    c.line(M, top, PW - M, top)
    c.setLineWidth(0.5)
    c.line(M, 52, PW - M, 52)
    n = len(entries)
    if not n:
        return
    cw = (PW - 2 * M - (n - 1) * GUT) / n
    stl = ParagraphStyle('idx', fontName='Serif', fontSize=8.4, leading=10.8, textColor=INK)
    for i, (label, blurb, page_no) in enumerate(entries):
        ex = M + i * (cw + GUT)
        if i:
            c.setLineWidth(0.5)
            c.line(ex - GUT / 2, 56, ex - GUT / 2, top - 8)
        c.setFont('Serif-Bold', 11.5)
        c.setFillColor(INK)
        c.drawString(ex, top - 16, label.upper())
        used_t, _ = trim(blurb, stl, cw, 34)
        if used_t:
            p, _ = make_par(used_t, stl, cw)
            draw_par(c, p, ex, top - 20 - 13)
        c.setFont('Serif-Italic', 8.2)
        c.setFillColor(GRAY)
        c.drawString(ex, 58, f'→ Стор. {page_no}')
        c.setFillColor(INK)


# ---------------------------------------------------------- контекст випуску
class Ctx:
    def __init__(self, pool, rng):
        self.pool = pool
        self.rng = rng
        self.queues = {cat: [s for s in pool if s['category'] == cat] for cat in CATS}
        self.counts = {cat: len(self.queues[cat]) for cat in CATS}
        self.rest = deque(pool)
        self.used_ids = set()
        self.used_urls = set()
        self.quote = None
        self.number = None
        self.sources_sample = sorted({s['source'] for s in pool})

    def _consume(self, st):
        self.used_ids.add(st['id'])
        try:
            self.rest.remove(st)
        except ValueError:
            pass
        return st

    def take(self, cat=None, require_img=False):
        order = ([cat] if cat else []) + [c for c in CATS if c != cat]
        for c in order:
            for st in self.queues[c]:
                if st['id'] in self.used_ids:
                    continue
                if require_img and not st['images']:
                    continue
                if st['images'] and all(u in self.used_urls for u in st['images']) and require_img:
                    continue
                return self._consume(st)
        return None

    def brief(self):
        while self.rest:
            st = self.rest.popleft()
            if st['id'] not in self.used_ids:
                self.used_ids.add(st['id'])
                return st
        return None


def prepare_extras(ctx):
    for st in ctx.pool[:12]:
        for s in sentences(st['summary']):
            if 70 <= len(s) <= 200 and not s.lower().startswith(('фото', 'https', 'див', 'читайте')):
                ctx.quote = dict(text=s, source=st['source'])
                break
        if ctx.quote:
            break
    numre = re.compile(r'(\d[\d\s.,]{0,11})\s?(млрд|млн|тис|%|\$|€|грн|billion|million)')
    for st in ctx.pool[:30]:
        m = numre.search(st['summary'])
        if m:
            ctx.number = dict(num=norm(m.group(0)), label=first_sentence(st['summary'], 110),
                              source=st['source'])
            break


def build_index_entries(ctx, mapping):
    entries = []
    ranked = sorted(CATS, key=lambda c: len([s for s in ctx.queues[c] if s['id'] not in ctx.used_ids]), reverse=True)
    for cat in ranked:
        nxt = next((s for s in ctx.queues[cat] if s['id'] not in ctx.used_ids), None)
        if nxt is None:
            continue
        entries.append((CAT_LABEL[cat].capitalize(), nxt['title'], mapping.get(cat, 2)))
        if len(entries) >= 4:
            break
    return entries


# ---------------------------------------------------------- сторінки
WB_FRONT = 52 + 92 + 12   # низ робочої зони передньої смуги (абс. y)


def draw_front(c, ctx, date_d, num_label, layout):
    page_furniture(c, date_d, num_label, 'ГОЛОВНЕ', 1)
    ytop = PH - OT
    mh = draw_masthead(c)
    wt = ytop - mh - 14
    H = wt - WB_FRONT
    W = PW - 2 * M
    if layout == 'F1':
        lead_w = 4 * CW + 3 * GUT
        lead_h = 520
        story_slot(c, ctx.take(), M, wt, lead_w, lead_h, 'lead', 'top', ctx)
        x5, w5 = colrect(4, 1)
        briefs_block(c, 'КОРОТКО', x5, wt, w5, H, ctx)
        row_y = wt - lead_h - 14
        row_h = wt - lead_h - 14 - WB_FRONT
        sw = (lead_w - GUT) / 2
        story_slot(c, ctx.take(), M, row_y, sw, row_h, 'big', 'top', ctx)
        story_slot(c, ctx.take(), M + sw + GUT, row_y, sw, row_h, 'big', 'top', ctx)
    elif layout == 'F2':
        lead_h = 470
        st = ctx.take() or ctx.take()
        used = draw_kicker(c, CAT_LABEL[st['category']], M, wt)
        hp, hph = fit_headline(st['title'], W, 66, 'lead')
        draw_par(c, hp, M, wt - used)
        used += hph + 5
        used += draw_byline(c, st, M, wt - used)
        rem = lead_h - used - 8
        style = text_style(st, 'lead')
        words = (st['summary'] or st['title']).split()
        if st['images']:
            ih = max(160, rem - 16)          # фото заповнює ліву частину повністю
            got = draw_img_block(c, st, M, wt - used, 380, ih, ctx)
        else:
            got = 0
        if got:
            bx1 = M + 380 + 18
            bw = (PW - M - bx1 - GUT) / 2
            bx2 = bx1 + bw + GUT
        else:
            bw = (W - GUT) / 2
            bx1, bx2 = M, M + bw + GUT
        t1, _ = trim(' '.join(words), style, bw, rem)
        k = len(t1.split()) - (1 if t1.endswith('…') else 0)
        t2, _ = trim(' '.join(words[k:]), style, bw, rem)
        ytxt = wt - used
        p1, ph1 = make_par(t1 or ' ', style, bw)
        draw_par(c, p1, bx1, ytxt)
        if t2:
            p2, ph2 = make_par(t2, style, bw)
            draw_par(c, p2, bx2, ytxt)
        # якщо анотація коротка — заповнюємо обидві колонки рубрикою «також»
        if rem - ph1 > 44:
            fill_more(c, bx1, ytxt - ph1, bw, rem - ph1, ctx, max_items=12)
        if t2:
            if rem - ph2 > 44:
                fill_more(c, bx2, ytxt - ph2, bw, rem - ph2, ctx, max_items=12)
        elif rem > 44:
            fill_more(c, bx2, ytxt, bw, rem, ctx, max_items=12)
        row_y = wt - lead_h - 14
        row_h = row_y - WB_FRONT
        sw = (W - 2 * GUT) / 3
        for i in range(3):
            story_slot(c, ctx.take(), M + i * (sw + GUT), row_y, sw, row_h, 'mid', 'top', ctx)
    else:  # F3
        left_h = 640
        story_slot(c, ctx.take(), M, wt, 2 * CW + GUT, left_h, 'lead', 'bottom', ctx)
        cx, cw3 = colrect(2, 3)
        ph_st = ctx.take(require_img=True)
        if ph_st:
            got = draw_img_block(c, ph_st, cx, wt, cw3, 300, ctx)
            if not got:
                briefs_block(c, 'У ФОКУСІ', cx, wt, cw3, left_h, ctx)
            else:
                sm_h = left_h - got - 12
                sw2 = (cw3 - GUT) / 2
                story_slot(c, ctx.take(), cx, wt - got - 12, sw2, sm_h, 'small', 'none', ctx)
                story_slot(c, ctx.take(), cx + sw2 + GUT, wt - got - 12, sw2, sm_h, 'small', 'none', ctx)
        else:
            briefs_block(c, 'У ФОКУСІ', cx, wt, cw3, left_h, ctx)
        x5, w5 = colrect(4, 1)
        briefs_block(c, 'КОРОТКО', x5, wt, w5, 446, ctx)
        number_block(c, x5, wt - 446 - 14, w5, 180, ctx)
        band_y = wt - left_h - 14
        band_h = band_y - WB_FRONT
        bw = (W - 2 * GUT) / 3
        for i, cat in enumerate(('economy', 'tech', 'sport')):
            bx = M + i * (bw + GUT)
            st = ctx.take(cat)
            if st:
                used = draw_kicker(c, CAT_LABEL[st['category']], bx, band_y)
                hp, hph = fit_headline(st['title'], bw, 40, 'small')
                draw_par(c, hp, bx, band_y - used)
                used += hph + 4
                used += draw_byline(c, st, bx, band_y - used)
                used_t, _ = trim(st['summary'], ST['small'], bw, band_h - used)
                if used_t:
                    p, _ = make_par(used_t, ST['small'], bw)
                    draw_par(c, p, bx, band_y - used)
            else:
                briefs_block(c, CAT_LABEL[cat], bx, band_y, bw, band_h, ctx)
    draw_index_strip(c, build_index_entries(ctx, CURRENT_MAP))
    c.showPage()


def page2(c, ctx, date_d, num_label, title, layout):
    page_furniture(c, date_d, num_label, title, 2)
    wt = PH - OT
    used_t = section_title(c, title, wt)
    wt -= used_t + 12
    H = wt - OB
    W = PW - 2 * M
    if layout == 'A':
        big_w = 3 * CW + 2 * GUT
        story_slot(c, ctx.take('ukraine') or ctx.take(), M, wt, big_w, 520, 'big', 'top', ctx)
        rx, rw = colrect(3, 2)
        story_slot(c, ctx.take('world') or ctx.take(), rx, wt, rw, 253, 'mid', 'top', ctx)
        story_slot(c, ctx.take('world') or ctx.take('politics'), rx, wt - 267, rw, 253, 'mid', 'top', ctx)
        row_y = wt - 520 - 14
        row_h = 330
        story_slot(c, ctx.take('politics') or ctx.take(), M, row_y, 2 * CW + GUT, row_h, 'mid', 'top', ctx)
        bx, bw = colrect(2, 2)
        briefs_block(c, 'ПОЛІТИКА ДНЯ', bx, row_y, bw, row_h, ctx)
        qx, qw = colrect(4, 1)
        briefs_block(c, 'КОРОТКО', qx, row_y, qw, row_h, ctx)
        py = row_y - row_h - 12
        ph2 = H - 520 - 14 - row_h - 12
        photo_card(c, ctx.take(require_img=True), M, py, big_w, ph2, ctx)
        photo_card(c, ctx.take(require_img=True), M + big_w + GUT, py, W - big_w - GUT, ph2, ctx)
    elif layout == 'B':
        x1, w1 = colrect(0, 1)
        briefs_block(c, 'УКРАЇНА', x1, wt, w1, H, ctx)
        cx, cw = colrect(1, 2)
        story_slot(c, ctx.take('world') or ctx.take(), cx, wt, cw, 460, 'big', 'top', ctx)
        story_slot(c, ctx.take('ukraine') or ctx.take(), cx, wt - 474, cw, 300, 'mid', 'top', ctx)
        briefs_block(c, 'СВІТ', cx, wt - 788, cw, H - 788, ctx)
        rx, rw = colrect(3, 2)
        story_slot(c, ctx.take('ukraine') or ctx.take('politics'), rx, wt, rw, 500, 'big', 'top', ctx)
        briefs_block(c, 'КОРОТКО', rx, wt - 514, rw, 300, ctx)
        quote_block(c, rx, wt - 828, rw, H - 828, ctx)
    else:  # C
        pw1 = 3 * CW + 2 * GUT
        photo_card(c, ctx.take(require_img=True), M, wt, pw1, 340, ctx)
        story_slot(c, ctx.take('politics') or ctx.take(), M + pw1 + GUT, wt, W - pw1 - GUT, 340, 'big', 'top', ctx)
        row2_y = wt - 340 - 14
        sw = (W - 2 * GUT) / 3
        for i in range(3):
            story_slot(c, ctx.take(), M + i * (sw + GUT), row2_y, sw, 300, 'mid', 'top', ctx)
        row3_y = row2_y - 300 - 12
        row3_h = H - 340 - 14 - 300 - 12
        for i, lab in enumerate(('УКРАЇНА', 'СВІТ', 'ПОЛІТИКА')):
            briefs_block(c, lab, M + i * (sw + GUT), row3_y, sw, row3_h, ctx)
    c.showPage()


def page3(c, ctx, date_d, num_label, title, layout):
    page_furniture(c, date_d, num_label, title, 3)
    wt = PH - OT
    used_t = section_title(c, title, wt)
    wt -= used_t + 12
    H = wt - OB
    W = PW - 2 * M
    if layout == 'A':
        big_w = 3 * CW + 2 * GUT
        story_slot(c, ctx.take('economy') or ctx.take(), M, wt, big_w, 500, 'big', 'top', ctx)
        x5, w5 = colrect(4, 1)
        briefs_block(c, 'РИНКИ', x5, wt, w5, 500, ctx)
        row2_y = wt - 500 - 14
        story_slot(c, ctx.take('tech') or ctx.take(), M, row2_y, 2 * CW + GUT, 330, 'mid', 'top', ctx)
        story_slot(c, ctx.take('culture') or ctx.take(), M + (2 * CW + GUT) + GUT, row2_y, 2 * CW + GUT, 330, 'mid', 'top', ctx)
        qx, qw = colrect(4, 1)
        briefs_block(c, 'КОРОТКО', qx, row2_y, qw, 330, ctx)
        row3_y = row2_y - 330 - 12
        row3_h = H - 500 - 14 - 330 - 12
        story_slot(c, ctx.take('sport') or ctx.take(), M, row3_y, 2 * CW + GUT, row3_h, 'mid', 'none', ctx)
        nx, nw = colrect(2, 2)
        number_block(c, nx, row3_y, nw, row3_h, ctx)
        qbx, qbw = colrect(4, 1)
        quote_block(c, qbx, row3_y, qbw, row3_h, ctx)
    elif layout == 'B':
        story_slot(c, ctx.take('tech') or ctx.take(), M, wt, 3 * CW + 2 * GUT, 520, 'big', 'top', ctx)
        rx, rw = colrect(3, 2)
        story_slot(c, ctx.take('economy') or ctx.take(), rx, wt, rw, 253, 'mid', 'top', ctx)
        story_slot(c, ctx.take('economy') or ctx.take('world'), rx, wt - 267, rw, 253, 'mid', 'top', ctx)
        row2_y = wt - 520 - 14
        story_slot(c, ctx.take('culture') or ctx.take(), M, row2_y, 2 * CW + GUT, 320, 'mid', 'top', ctx)
        story_slot(c, ctx.take('sport') or ctx.take(), M + (2 * CW + GUT) + GUT, row2_y, 2 * CW + GUT, 320, 'mid', 'top', ctx)
        qx, qw = colrect(4, 1)
        briefs_block(c, 'КОРОТКО', qx, row2_y, qw, 320, ctx)
        row3_y = row2_y - 320 - 12
        row3_h = H - 520 - 14 - 320 - 12
        photo_card(c, ctx.take(require_img=True), M, row3_y, 3 * CW + 2 * GUT, row3_h, ctx)
        briefs_block(c, 'РІЗНЕ', M + (3 * CW + 2 * GUT) + GUT, row3_y, W - (3 * CW + 2 * GUT) - GUT, row3_h, ctx)
    else:  # C
        big_w = 3 * CW + 2 * GUT
        story_slot(c, ctx.take('economy') or ctx.take(), M, wt, big_w, 440, 'big', 'top', ctx)
        rx, rw = colrect(3, 2)
        story_slot(c, ctx.take('culture') or ctx.take(), rx, wt, rw, 440, 'mid', 'top', ctx)
        row2_y = wt - 440 - 14
        story_slot(c, ctx.take('tech') or ctx.take(), M, row2_y, 2 * CW + GUT, 300, 'mid', 'top', ctx)
        story_slot(c, ctx.take('sport') or ctx.take(), M + (2 * CW + GUT) + GUT, row2_y, 2 * CW + GUT, 300, 'mid', 'top', ctx)
        qx, qw = colrect(4, 1)
        briefs_block(c, 'КОРОТКО', qx, row2_y, qw, 300, ctx)
        row3_y = row2_y - 300 - 12
        row3_h = H - 440 - 14 - 300 - 12
        photo_card(c, ctx.take(require_img=True), M, row3_y, big_w, row3_h, ctx)
        photo_card(c, ctx.take(require_img=True), M + big_w + GUT, row3_y, W - big_w - GUT, row3_h, ctx)
    c.showPage()


def page4(c, ctx, date_d, num_label, title, number, sw, epl_data):
    page_furniture(c, date_d, num_label, title, 4)
    wt = PH - OT
    used_t = section_title(c, title, wt)
    wt -= used_t + 12
    H = wt - OB
    W = PW - 2 * M
    key_h = 230
    sw_ = (W - 2 * GUT) / 3
    for i in range(3):
        story_slot(c, ctx.take(), M + i * (sw_ + GUT), wt, sw_, key_h, 'mid', 'top', ctx)
    dy = wt - key_h - 14
    d_h = 455
    digest_block(c, M, dy, W, d_h, ctx, cols=3)
    sy = dy - d_h - 12
    s_h = 190
    daily_strip(c, M, sy, W, s_h, sw, epl_data)
    by = sy - s_h - 12
    b_h = H - key_h - 14 - d_h - 12 - s_h - 12
    quote_block(c, M, by, 3 * CW + 2 * GUT, b_h, ctx)
    imprint_box(c, M + (3 * CW + 2 * GUT) + GUT, by, W - (3 * CW + 2 * GUT) - GUT, b_h, date_d, number, ctx)
    c.showPage()


# ---------------------------------------------------------- превʼю та дані сайту
def make_previews(pdf_path, date_str):
    out_dir = os.path.join(PREVIEWS, date_str)
    os.makedirs(out_dir, exist_ok=True)
    try:
        subprocess.run(['pdftoppm', '-r', '100', '-jpeg', '-jpegopt', 'quality=78',
                        pdf_path, os.path.join(TMP, 'pg')], check=True, timeout=300)
    except Exception as e:
        print(f"  [!] прев'ю пропущено (pdftoppm): {e}")
        return []
    pages = sorted(f for f in os.listdir(TMP) if f.startswith('pg') and f.endswith('.jpg'))
    spreads = []
    if len(pages) >= 4:
        # газетна логіка розворотів: зовнішній розворот — зліва стор. 4,
        # справа стор. 1 (обкладинка); внутрішній — стор. 2 | 3
        for pair, name in (((pages[3], pages[0]), 'spread-1.jpg'),
                           ((pages[1], pages[2]), 'spread-2.jpg')):
            ia = Image.open(os.path.join(TMP, pair[0]))
            ib = Image.open(os.path.join(TMP, pair[1]))
            gap = 26
            im = Image.new('RGB', (ia.width + ib.width + gap, max(ia.height, ib.height)), (249, 246, 238))
            im.paste(ia, (0, 0))
            im.paste(ib, (ia.width + gap, 0))
            out = os.path.join(out_dir, name)
            im.save(out, 'JPEG', quality=80)
            tw = 640
            th = int(im.height * tw / im.width)
            im.resize((tw, th), Image.LANCZOS).save(
                os.path.join(out_dir, name.replace('.jpg', '-small.jpg')), 'JPEG', quality=78)
            spreads.append(f'issues/previews/{date_str}/{name}')
    for f in os.listdir(TMP):
        if f.startswith('pg'):
            try:
                os.remove(os.path.join(TMP, f))
            except OSError:
                pass
    return spreads


def issue_number(date_str):
    n = 0
    for f in os.listdir(META_DIR):
        if f.endswith('.json') and f[:-5] != date_str:
            n += 1
    return n + 1


def write_site_data(current_meta):
    metas = []
    for f in os.listdir(META_DIR):
        if f.endswith('.json'):
            try:
                with open(os.path.join(META_DIR, f), encoding='utf-8') as fh:
                    metas.append(json.load(fh))
            except Exception:
                pass
    metas.sort(key=lambda m: m.get('date', ''), reverse=True)
    data = dict(generatedAt=current_meta['generatedAt'], latest=current_meta, issues=metas[:100])
    path = os.path.join(ISSUES, 'data.js')
    with open(path, 'w', encoding='utf-8') as fh:
        fh.write('window.IBONARIUM_DATA = ')
        fh.write(json.dumps(data, ensure_ascii=False, indent=1))
        fh.write(';\n')
    print(f"  [+] дані сайту: {path} (випусків в архіві: {len(metas)})")


# ---------------------------------------------------------- головне
COMBOS = [
    dict(p2='УКРАЇНА ТА СВІТ', p3='ЕКОНОМІКА', p4='СУСПІЛЬСТВО',
         map=dict(ukraine=2, world=2, politics=2, economy=3, tech=4, culture=4, sport=4)),
    dict(p2='УКРАЇНА', p3='СВІТ ТА ЕКОНОМІКА', p4='ТЕХНОЛОГІЇ · КУЛЬТУРА · СПОРТ',
         map=dict(ukraine=2, world=3, politics=2, economy=3, tech=4, culture=4, sport=4)),
    dict(p2='СВІТ', p3='УКРАЇНА ТА ЕКОНОМІКА', p4='ТЕМАТИЧНА СМУГА',
         map=dict(ukraine=3, world=2, politics=3, economy=3, tech=4, culture=4, sport=4)),
]
CURRENT_MAP = COMBOS[0]['map']


def main():
    global CURRENT_MAP, DEBUG_ON
    ap = argparse.ArgumentParser(description='IBONARIUM PRESS — генерація щоденного випуску')
    ap.add_argument('--date', default=None, help='дата випуску YYYY-MM-DD')
    ap.add_argument('--no-images', action='store_true', help='не завантажувати фотографії')
    ap.add_argument('--max-stories', type=int, default=120)
    ap.add_argument('--debug-frames', action='store_true', help='малювати рамки блоків (контроль верстки)')
    args = ap.parse_args()
    DEBUG_ON = args.debug_frames

    if args.date:
        date_d = datetime.strptime(args.date, '%Y-%m-%d').date()
    else:
        date_d = datetime.now(KYIV).date()
    date_str = date_d.isoformat()

    print(f'IBONARIUM PRESS — випуск за {fmt_date_uk(date_d)} ({date_str})')
    print('1/5 Збір новин…')
    pool = collect_news(args.max_stories)
    if not pool:
        print('Помилка: жодне джерело не відповіло — випуск не згенеровано.')
        sys.exit(1)
    if args.no_images:
        for st in pool:
            st['images'] = []
    print('2/5 Переклад українською…')
    try:
        import translate
        translate.localize_pool(pool)
    except Exception as e:
        print(f'  [!] переклад пропущено: {str(e)[:140]}')
    print(f'3/5 Зібрано {len(pool)} унікальних матеріалів. Категоризація:')
    for cat in CATS:
        n = sum(1 for s in pool if s['category'] == cat)
        print(f'    {CAT_LABEL[cat]}: {n}')
    print('4/5 Дані колонок: космічна погода, АПЛ…')
    sw = epl_data = None
    try:
        import space_weather
        sw = space_weather.build()
    except Exception as e:
        print(f'  [!] космічна погода: {str(e)[:140]}')
    try:
        import epl as epl_mod
        epl_data = epl_mod.build()
    except Exception as e:
        print(f'  [!] АПЛ: {str(e)[:140]}')
    sw = sw or dict(ok=False, lines=['<b>Дані NOAA SWPC</b> — тимчасово недоступні'],
                    conclusion='Свіжі дані: swpc.noaa.gov.')
    epl_data = epl_data or dict(ok=False, table=[], news=[], season='')

    rng = random.Random(f'ibonarium-{date_str}')
    ctx = Ctx(pool, rng)
    prepare_extras(ctx)

    number = issue_number(date_str)
    num_label = f'№ {number:03d}'
    combo = rng.choice(COMBOS)
    CURRENT_MAP = combo['map']
    lay_front = rng.choice(['F1', 'F2', 'F3'])
    lay2 = rng.choice(['A', 'B', 'C'])
    lay3 = rng.choice(['A', 'B', 'C'])

    print(f'5/5 Верстка (шаблони: F={lay_front}, P2={lay2}, P3={lay3}, рубрики: '
          f'{combo["p2"]} / {combo["p3"]} / {combo["p4"]})…')
    register_fonts()
    make_styles()
    pdf_path = os.path.join(ISSUES, f'{date_str}.pdf')
    c = pdfcanvas.Canvas(pdf_path, pagesize=A3)
    c.setTitle(f'IBONARIUM PRESS — випуск {fmt_date_uk(date_d)}')
    c.setAuthor('IBONARIUM PRESS (автоматична редакція)')
    c.setSubject('Щоденний випуск: Україна та світ, 2 розвороти A3')
    lead_holder = []

    orig_take = ctx.take

    def take_wrapped(cat=None, require_img=False):
        st = orig_take(cat, require_img)
        if st is not None and not lead_holder:
            lead_holder.append(st)
        return st

    ctx.take = take_wrapped
    draw_front(c, ctx, date_d, num_label, lay_front)
    ctx.take = orig_take
    page2(c, ctx, date_d, num_label, combo['p2'], lay2)
    page3(c, ctx, date_d, num_label, combo['p3'], lay3)
    page4(c, ctx, date_d, num_label, combo['p4'], number, sw, epl_data)
    c.save()
    print(f'    PDF: {pdf_path}')

    print("5/5 Превʼю та дані сайту…")
    spreads = make_previews(pdf_path, date_str)
    lead_st = lead_holder[0] if lead_holder else pool[0]
    meta = dict(
        date=date_str,
        number=number,
        dateHuman=fmt_date_uk(date_d),
        pdf=f'issues/{date_str}.pdf',
        spreads=spreads,
        lead=dict(title=lead_st['title'], category=CAT_LABEL[lead_st['category']],
                  source=lead_st['source']),
        headlines={cat: [dict(t=s['title'], s=s['source'], u=s['link'])
                         for s in ctx.queues[cat][:4]] for cat in CATS},
        counts=ctx.counts,
        total=len(pool),
        sources=ctx.sources_sample,
        layout=dict(front=lay_front, p2=lay2, p3=lay3),
        space=dict(updated=sw.get('updated'), source=sw.get('source'),
                   lines=(sw.get('lines') or [])[:8],
                   conclusion=sw.get('conclusion', '')),
        epl=dict(updated=epl_data.get('updated'), season=epl_data.get('season', ''),
                 table=epl_data.get('table', [])[:6], news=epl_data.get('news', [])),
        generatedAt=datetime.now(KYIV).isoformat(timespec='seconds'),
    )
    with open(os.path.join(META_DIR, f'{date_str}.json'), 'w', encoding='utf-8') as fh:
        json.dump(meta, fh, ensure_ascii=False, indent=1)
    write_site_data(meta)
    if OVERFLOWS:
        print(f'  [!] перевищень ширини колонок: {len(OVERFLOWS)}')
        for w_, pw_, t_ in OVERFLOWS[:8]:
            print(f'      {w_} -> {pw_}: {t_}')
    print('Готово: випуск сформовано.')


if __name__ == '__main__':
    main()
