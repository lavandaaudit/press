#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
IBONARIUM PRESS — колонка «ШІ · Індустрія».

Живий моніторинг новин штучного інтелекту з відкритих RSS:
  • TechCrunch AI — розділ Artificial Intelligence;
  • VentureBeat AI — розділ AI;
  • заголовки перекладаються українською (scripts/translate.py, з кешем);
  • count24 — скільки новин індустрія дала за 24 год.

Результат — issues/ai.json. Без ключів; недоступний фід просто
пропускається.

Запуск:  python3 scripts/ai.py
"""

import json
import os
import re
from datetime import datetime, timedelta, timezone

import feedparser
import requests

try:
    from zoneinfo import ZoneInfo
    KYIV = ZoneInfo('Europe/Kyiv')
except Exception:
    KYIV = timezone(timedelta(hours=2))

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(BASE, 'issues', 'ai.json')
UA = 'Mozilla/5.0 (X11; Linux x86_64) IBONARIUM/1.0 (ai column)'

FEEDS = [
    ('https://techcrunch.com/category/artificial-intelligence/feed/', 'TechCrunch AI'),
    ('https://venturebeat.com/category/ai/feed/', 'VentureBeat AI'),
]

# моделі й компанії, які роблять заголовок «гарячим» (пріоритет сортування)
HOT_RX = re.compile(
    r'openai|chatgpt|gpt-\d|anthropic|claude|gemini|google deepmind|'
    r'deepseek|llama|mistral|midjourney|sora|copilot|grok|'
    r'foundation model|frontier model|superintelligen|agi|'
    r'artificial general', re.I)


def _entries():
    """Записи з усіх фідів + кількість публікацій за останні 24 години."""
    now = datetime.now(timezone.utc)
    out, count24 = [], 0
    for url, src in FEEDS:
        try:
            r = requests.get(url, timeout=14, headers={'User-Agent': UA})
            r.raise_for_status()
            parsed = feedparser.parse(r.content)
        except Exception as e:
            print(f'  [!] {src}: {str(e)[:120]}')
            continue
        n24 = 0
        for e in (parsed.entries or []):
            pub = None
            for k in ('published_parsed', 'updated_parsed'):
                if e.get(k):
                    pub = datetime(*e[k][:6], tzinfo=timezone.utc)
                    break
            if pub and now - pub <= timedelta(hours=24):
                n24 += 1
            t = (e.get('title') or '').strip()
            if len(t) >= 12:
                out.append(dict(title=t, src=src, link=e.get('link') or '',
                                pub=pub))
        count24 += n24
    return out, count24


def build():
    ok = False
    count24 = 0
    items = []
    try:
        entries, count24 = _entries()
        ok = bool(entries)
        fresh = [e for e in entries if e['pub']]
        fresh.sort(key=lambda e: e['pub'], reverse=True)
        ranked = (sorted(fresh, key=lambda e: bool(HOT_RX.search(e['title'])),
                         reverse=True) or entries)[:64]
        seen, cands = set(), []
        for e in ranked:
            k = re.sub(r'\W+', '', e['title'].lower())[:48]
            if not k or k in seen:
                continue
            seen.add(k)
            cands.append(e)
        if cands:
            from translate import translate
            for e in cands:
                uk = translate(e['title'])
                items.append(dict(t=uk or e['title'], s=e['src'], u=e['link']))
                if len(items) >= 3:
                    break
    except Exception as e:
        print(f'  [!] колонка «ШІ»: {str(e)[:140]}')
    data = dict(
        ok=ok,
        updated=datetime.now(KYIV).strftime('%H:%M, %d.%m.%Y'),
        count24=count24,
        items=items,
        note='Моніторинг TechCrunch AI · VentureBeat AI · без ключів.',
    )
    with open(OUT, 'w', encoding='utf-8') as fh:
        json.dump(data, fh, ensure_ascii=False, indent=1)
    print(f'  [+] ШІ: матеріалів {len(items)}, за 24 год: {count24} '
          f'→ {os.path.relpath(OUT, BASE)}')
    return data


if __name__ == '__main__':
    d = build()
    print('   за 24 год:', d['count24'])
    for it in d['items']:
        print('   •', it['t'], '—', it['s'])
