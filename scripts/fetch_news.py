#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
IBONARIUM PRESS — стрічка новин у реальному часі.

Оновлює issues/ticker.js — останні заголовки з RSS-джерел для бігучого
рядка та блоку «Стрічка» на сайті. Запускається щогодини через GitHub
Actions (workflows/ticker.yml); на статичному сайті це максимально
можлива «реальність» стрічки без окремого сервера.

Запуск:  python3 scripts/fetch_news.py
"""

import json
import os
import sys
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timedelta, timezone

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from generate_newspaper import (CATS, FEEDS, ISSUES, KYIV, classify,
                                fetch_feed, parse_entries, title_key)

TICKER_MAX = 30        # скільки заголовків у стрічці
HOURS_BACK = 30        # свіжість матеріалів


def main():
    print('IBONARIUM TICKER — оновлення стрічки новин…')
    items = []
    ok = 0
    with ThreadPoolExecutor(max_workers=12) as ex:
        for feed, parsed, err in ex.map(fetch_feed, FEEDS):
            if err or parsed is None:
                print(f'  [!] {feed["name"]}: {err}')
                continue
            ok += 1
            items.extend(parse_entries(feed, parsed))
    if not items:
        print('  [!] жодне джерело не відповіло — ticker.js не оновлено')
        sys.exit(1)

    cutoff = datetime.now(timezone.utc) - timedelta(hours=HOURS_BACK)
    fresh = [s for s in items if (not s['published'] or s['published'] >= cutoff)]

    seen = set()
    uniq = []
    for s in sorted(fresh, key=lambda x: x['published'] or datetime.now(timezone.utc),
                    reverse=True):
        k = title_key(s['title'])
        if not k or k in seen:
            continue
        seen.add(k)
        s['category'] = classify(s)
        uniq.append(s)

    top = uniq[:TICKER_MAX]

    # переклад заголовків українською (Google, з постійним кешем)
    try:
        import translate as _tr
        for s in top:
            if s.get('lang') == 'en':
                uk = _tr.translate(s['title'])
                if uk:
                    s['title_uk'] = uk
    except Exception as e:
        print(f'  [!] переклад стрічки пропущено: {str(e)[:140]}')

    now = datetime.now(timezone.utc)
    data = dict(
        updatedAt=datetime.now(KYIV).isoformat(timespec='seconds'),
        feedsOk=ok,
        feedsTotal=len(FEEDS),
        items=[dict(
            t=s.get('title_uk') or s['title'],
            c=s['category'] if s['category'] in CATS else 'world',
            s=s['source'],
            u=s['link'],
            ts=s['published'].astimezone(KYIV).strftime('%H:%M') if s['published']
            else (now.astimezone(KYIV).strftime('%H:%M')),
            age=(int((now - s['published']).total_seconds() // 60)
                 if s['published'] else None),
        ) for s in top],
    )
    path = os.path.join(ISSUES, 'ticker.js')
    with open(path, 'w', encoding='utf-8') as fh:
        fh.write('window.IBONARIUM_TICKER = ')
        fh.write(json.dumps(data, ensure_ascii=False, indent=1))
        fh.write(';\n')
    print(f'  [+] {path}: {len(top)} заголовків (фідів онлайн: {ok}/{len(FEEDS)})')


if __name__ == '__main__':
    main()
