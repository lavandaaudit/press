#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
IBONARIUM PRESS — колонка «Кібератаки».

Живий моніторинг кіберінцидентів з відкритих security-RSS:
  • BleepingComputer — інциденти безпеки, витоки даних, ransomware;
  • The Hacker News — атаки, вразливості, кампанії зловмисників;
  • заголовки перекладаються українською (scripts/translate.py, з кешем);
  • count24 — скільки матеріалів спеціалізовані джерела дали за 24 год.

Результат — issues/cyber.json. Без ключів; недоступний фід просто
пропускається, колонка виходить з того, що вдалося зібрати.

Запуск:  python3 scripts/cyber.py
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
OUT = os.path.join(BASE, 'issues', 'cyber.json')
UA = 'Mozilla/5.0 (X11; Linux x86_64) IBONARIUM/1.0 (cyber column)'

FEEDS = [
    ('https://www.bleepingcomputer.com/feed/', 'BleepingComputer'),
    ('https://feeds.feedburner.com/TheHackersNews', 'The Hacker News'),
]

# пріоритет заголовків про конкретні інциденти (атаки/витоки), а не огляди
INCIDENT_RX = re.compile(
    r'attack|breach|hack|ransom|malware|stolen|leak|phish|zero-day|'
    r'backdoor|cyber|spyware|ddos|botnet|steal|extort|wiper|exploit|'
    r'hijack|takeover|impersonat|scam|threat actor', re.I)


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
        ranked = (sorted(fresh, key=lambda e: bool(INCIDENT_RX.search(e['title'])),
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
        print(f'  [!] колонка «Кібератаки»: {str(e)[:140]}')
    data = dict(
        ok=ok,
        updated=datetime.now(KYIV).strftime('%H:%M, %d.%m.%Y'),
        count24=count24,
        items=items,
        note='Моніторинг BleepingComputer · The Hacker News · без ключів.',
    )
    with open(OUT, 'w', encoding='utf-8') as fh:
        json.dump(data, fh, ensure_ascii=False, indent=1)
    print(f'  [+] кібератаки: матеріалів {len(items)}, за 24 год: {count24} '
          f'→ {os.path.relpath(OUT, BASE)}')
    return data


if __name__ == '__main__':
    d = build()
    print('   за 24 год:', d['count24'])
    for it in d['items']:
        print('   •', it['t'], '—', it['s'])
