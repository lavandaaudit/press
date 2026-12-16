#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
IBONARIUM PRESS — переклад іноземних матеріалів українською.

Використовує публічний ендпоінт Google Translate (clients5.google.com,
клієнт dict-chrome-ex) — той самий рушій Google-перекладача, але доступний
і з датацентрованих IP, і з GitHub Actions, без ключів і реєстрації.
Підтримувані мови джерел: англійська, німецька, французька (LANGS).

Переклади кешуються в issues/.translate_cache.json: щоденний запуск
перекладається лише нові заголовки та анотації, вже перекладені беруться
з кешу миттєво.

Запуск:  python3 scripts/translate.py "текст для перекладу"
"""

import json
import os
import re
import sys
import threading
import time
from concurrent.futures import ThreadPoolExecutor

import requests

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CACHE_PATH = os.path.join(BASE, 'issues', '.translate_cache.json')

API_URL = 'https://clients5.google.com/translate_a/t'
MAX_CONC = 6            # паралельних запитів
MAX_CHARS = 1100        # обрізка занадто довгих текстів
_UA = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36'

_lock = threading.Lock()
_cache = {}
_cache_loaded = False


def _load_cache():
    global _cache_loaded
    with _lock:
        if _cache_loaded:
            return
        try:
            with open(CACHE_PATH, encoding='utf-8') as fh:
                _cache.update(json.load(fh))
        except Exception:
            pass
        _cache_loaded = True


def _save_cache():
    try:
        tmp = CACHE_PATH + '.tmp'
        with open(tmp, 'w', encoding='utf-8') as fh:
            json.dump(_cache, fh, ensure_ascii=False)
        os.replace(tmp, CACHE_PATH)
    except Exception:
        pass


_CYR = re.compile('[а-щьюяїєі]')


def is_cyrillic(s):
    s = s or ''
    return len(_CYR.findall(s)) >= max(2, 0.10 * len(s))


def _extract(data):
    """Різні форми відповіді clients5: ["переклад"], [["переклад", ...]],
    [["сегмент", ...]], {"sentences": [{"trans": ...}]}."""
    if not data:
        return ''
    if isinstance(data, list):
        if data and isinstance(data[0], list):
            parts = []
            for seg in data[0]:
                if isinstance(seg, str):
                    parts.append(seg)
                elif isinstance(seg, list) and seg and isinstance(seg[0], str):
                    parts.append(seg[0])
            return ''.join(parts)
        if all(isinstance(x, str) for x in data):
            return ' '.join(x.strip() for x in data if x.strip())
    if isinstance(data, dict):
        sents = data.get('sentences')
        if isinstance(sents, list):
            return ''.join(x.get('trans', '') for x in sents if isinstance(x, dict))
    return ''


def _api(text, sl, tl):
    r = requests.get(
        API_URL,
        params={'client': 'dict-chrome-ex', 'sl': sl, 'tl': tl, 'q': text},
        timeout=15, headers={'User-Agent': _UA})
    r.raise_for_status()
    out = _extract(r.json()).strip()
    if not out:
        raise ValueError('порожня відповідь перекладача')
    return out


def translate(text, sl='en', tl='uk', retries=3):
    """Переклад одного тексту з кешем. Повертає '' , якщо переклад
    не потрібен (текст уже кириличний) або не вдався."""
    text = (text or '').strip()
    if not text or is_cyrillic(text):
        return ''
    _load_cache()
    key = f'{sl}>{tl}|{text}'
    with _lock:
        if key in _cache:
            return _cache[key]
    out = ''
    for i in range(retries):
        try:
            out = _api(text[:MAX_CHARS], sl, tl)
            break
        except Exception:
            if i < retries - 1:
                time.sleep(0.7 * (i + 1) + 0.15 * (i + 1) ** 2)
    if out:
        with _lock:
            _cache[key] = out
            _save_cache()
    return out


# ------------------------------------------------------------------ матеріали
# мови джерел, які перекладаються українською (мова фіду → sl перекладача)
LANGS = ('en', 'de', 'fr')


def localize_story(st):
    """Заміняє title/summary іноземного матеріалу на українські.
    Оригінали зберігаються у title_en/summary_en."""
    sl = st.get('lang')
    if sl not in LANGS:
        return False
    changed = False
    t = translate(st.get('title', ''), sl=sl)
    if t:
        st['title_en'] = st['title']
        st['title'] = t
        changed = True
    s = (st.get('summary') or '').strip()
    if s:
        ts = translate(s[:900], sl=sl)
        if ts:
            st['summary_en'] = s
            st['summary'] = ts
            changed = True
    if changed:
        st['lang'] = 'uk'
    return changed


def localize_pool(pool):
    """Переклад усього пула новин (паралельно, з кешем)."""
    foreign = [s for s in pool if s.get('lang') in LANGS]
    if not foreign:
        print('  [i] іноземних матеріалів немає — переклад не потрібен')
        return 0
    print(f'  [i] переклад українською: {len(foreign)} матеріалів…')
    _load_cache()
    n = 0
    with ThreadPoolExecutor(max_workers=MAX_CONC) as ex:
        for changed in ex.map(localize_story, foreign):
            n += 1 if changed else 0
    with _lock:
        _save_cache()
    print(f'  [+] перекладено українською: {n}/{len(foreign)} '
          f'(кеш: {len(_cache)} записів)')
    return n


if __name__ == '__main__':
    if len(sys.argv) > 1:
        print(translate(' '.join(sys.argv[1:])))
    else:
        # самоперевірка на трьох прикладах
        samples = [
            'Serbia’s Arms Industry Sold to Ukraine for Years, Audit Shows',
            'A Company Says It Has Turned Pigeons Into Drones. Scientists Are Crying Foul.',
            'Bondi Junction siege: police confirm two people dead',
        ]
        for s in samples:
            print('•', translate(s))
