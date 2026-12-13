#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
IBONARIUM PRESS — колонка «АПЛ» (англійська Прем'єр-ліга).

  • Таблиця чемпіонату — відкритий API ESPN (site.api.espn.com, без ключів);
  • свіжі новини — RSS Sky Sports (розділ Premier League) та BBC Sport
    (football, з фільтром за клубами АПЛ);
  • заголовки новин перекладаються українською (scripts/translate.py).

Результат — issues/epl.json з українськими назвами клубів і заголовками.

Запуск:  python3 scripts/epl.py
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
OUT = os.path.join(BASE, 'issues', 'epl.json')
UA = 'Mozilla/5.0 (X11; Linux x86_64) IBONARIUM/1.0 (epl column)'

STANDINGS_URL = ('https://site.api.espn.com/apis/v2/sports/soccer/'
                 'eng.1/standings')
NEWS_FEEDS = [
    ('https://www.skysports.com/rss/12040', 'Sky Sports'),      # Premier League
    ('https://feeds.bbci.co.uk/sport/football/rss.xml', 'BBC Sport'),
]

# українські назви клубів (для решти — латиниця)
TEAMS_UK = {
    'Arsenal': 'Арсенал',
    'Aston Villa': 'Астон Вілла',
    'AFC Bournemouth': 'Борнмут',
    'Brentford': 'Брентфорд',
    'Brighton & Hove Albion': 'Брайтон',
    'Brighton and Hove Albion': 'Брайтон',
    'Burnley': 'Бернлі',
    'Chelsea': 'Челсі',
    'Crystal Palace': 'Крістал Пелас',
    'Everton': 'Евертон',
    'Fulham': 'Фулхем',
    'Leeds United': 'Лідс',
    'Leicester City': 'Лестер',
    'Liverpool': 'Ліверпуль',
    'Luton Town': 'Лутон',
    'Manchester City': 'Манчестер Сіті',
    'Manchester United': 'Манчестер Юнайтед',
    'Newcastle United': 'Ньюкасл',
    'Nottingham Forest': 'Ноттінгем Форест',
    'Ipswich Town': 'Іпсвіч',
    'Sheffield United': 'Шеффілд Юнайтед',
    'Southampton': 'Саутгемптон',
    'Sunderland': 'Сандерленд',
    'Tottenham Hotspur': 'Тоттенхем',
    'West Ham United': 'Вест Гем',
    'Wolverhampton Wanderers': 'Вулверхемптон',
    'Watford': 'Вотфорд',
    'Norwich City': 'Норвіч',
    'Swansea City': 'Свонсі',
    'Coventry City': 'Ковентрі',
    'Middlesbrough': 'Мідлсбро',
    'Stoke City': 'Сток Сіті',
    'West Bromwich Albion': 'Вест Бромвіч',
    'Hull City': 'Гулл Сіті',
    'Derby County': 'Дербі Каунті',
    'Birmingham City': 'Бірмінгем',
    'QPR': 'КПР',
    'Blackburn Rovers': 'Блекберн',
    'Preston North End': 'Престон',
    'Bristol City': 'Бристоль Сіті',
    'Cardiff City': 'Кардіфф',
    'Millwall': 'Міллволл',
    'Reading': 'Редінг',
    'Portsmouth': 'Портсмут',
    'Charlton Athletic': 'Чарльтон',
    'Oxford United': 'Оксфорд Юнайтед',
    'Wrexham': 'Рексем',
}

# для фільтру загальних футбольних фідів — лише матеріали про АПЛ
PL_KW = [
    'premier league', 'arsenal', 'aston villa', 'bournemouth', 'brentford',
    'brighton', 'burnley', 'chelsea', 'crystal palace', 'everton', 'fulham',
    'leeds', 'leicester', 'liverpool', 'luton', 'man city', 'manchester city',
    'man utd', 'manchester united', 'newcastle', 'nottingham forest',
    'ipswich', 'sheffield united', 'southampton', 'sunderland', 'tottenham',
    'spurs', 'west ham', 'wolves', 'wolverhampton', 'epl', 'gonzalo',
]


def _standings(top=6):
    r = requests.get(STANDINGS_URL, timeout=15, headers={'User-Agent': UA})
    r.raise_for_status()
    entries = r.json()['children'][0]['standings']['entries']
    rows = []
    for e in entries:
        st = {s.get('name'): s.get('value') for s in e['stats']}
        try:
            rows.append(dict(
                rank=int(st.get('rank') or 0),
                team=TEAMS_UK.get(e['team']['displayName'],
                                  e['team']['displayName']),
                played=int(st.get('gamesPlayed') or 0),
                pts=int(st.get('points') or 0),
            ))
        except Exception:
            continue
    rows = sorted((r for r in rows if r['rank']), key=lambda r: r['rank'])
    return rows[:top]


# скорочення, які Google перекладає погано — розгортаємо перед перекладом
ABBREV = [
    ('Man Utd', 'Manchester United'), ('Man City', 'Manchester City'),
    ('Man Utd’s', 'Manchester United’s'),
    ('Spurs', 'Tottenham'), ('PL', 'Premier League'),
    ('EPL', 'English Premier League'),
]


def _expand(t):
    for a, b in ABBREV:
        t = re.sub(r'\b' + re.escape(a) + r'\b', b, t)
    return t


def _news(limit=3):
    from translate import translate  # переклад з кешем
    cands = []
    for url, src in NEWS_FEEDS:
        try:
            r = requests.get(url, timeout=14, headers={'User-Agent': UA})
            r.raise_for_status()
            parsed = feedparser.parse(r.content)
        except Exception as e:
            print(f'  [!] {src}: {str(e)[:120]}')
            continue
        for e in (parsed.entries or [])[:25]:
            t = (e.get('title') or '').strip()
            if len(t) >= 12:
                cands.append(dict(title=t, src=src, link=e.get('link') or ''))
    seen, out = set(), []
    for c in cands:
        k = re.sub(r'\W+', '', c['title'].lower())[:48]
        if not k or k in seen:
            continue
        if c['src'] == 'BBC Sport' and not any(
                kw in c['title'].lower() for kw in PL_KW):
            continue
        seen.add(k)
        uk = translate(_expand(c['title']))
        out.append(dict(t=uk or c['title'], s=c['src'], u=c['link']))
        if len(out) >= limit:
            break
    return out


def build():
    table, news, ok = [], [], False
    try:
        table = _standings(6)
        ok = bool(table)
    except Exception as e:
        print(f'  [!] таблиця АПЛ: {str(e)[:120]}')
    try:
        news = _news(3)
    except Exception as e:
        print(f'  [!] новини АПЛ: {str(e)[:120]}')
    data = dict(
        ok=ok,
        updated=datetime.now(KYIV).strftime('%H:%M, %d.%m.%Y'),
        season='2026/27',
        table=table,
        news=news,
    )
    with open(OUT, 'w', encoding='utf-8') as fh:
        json.dump(data, fh, ensure_ascii=False, indent=1)
    print(f'  [+] АПЛ: таблиця {"+" if ok else "-"}, новин: {len(news)} '
          f'→ {os.path.relpath(OUT, BASE)}')
    return data


if __name__ == '__main__':
    d = build()
    for r in d['table']:
        print(f'   {r["rank"]:>2}. {r["team"]:<22} {r["played"]:>2} ігр · {r["pts"]:>2} очок')
    for n in d['news']:
        print('   •', n['t'], '—', n['s'])
