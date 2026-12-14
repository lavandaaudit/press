#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
IBONARIUM PRESS — колонка «Космічна погода».

Живі дані NOAA SWPC (Space Weather Prediction Center):
  • індекс геомагнітної активності Kp (спостережуваний + максимум за добу);
  • швидкість сонячного вітру;
  • рентгенівські спалахи GOES за 6 годин (клас A/B/C/M/X);
  • потік радіовипромінювання F10.7;
  • активні попередження NOAA.

Результат — issues/space_weather.json з готовими українськими рядками
для верстки та для сайту. Джерела відкриті, без ключів; якщо якийсь
ендпоінт не відповів, рядок просто пропускається.

Запуск:  python3 scripts/space_weather.py
"""

import json
import os
import re
from datetime import datetime, timedelta, timezone

import requests

try:
    from zoneinfo import ZoneInfo
    KYIV = ZoneInfo('Europe/Kyiv')
except Exception:
    KYIV = timezone(timedelta(hours=2))

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(BASE, 'issues', 'space_weather.json')
SWPC = 'https://services.swpc.noaa.gov/'
UA = 'Mozilla/5.0 (X11; Linux x86_64) IBONARIUM/1.0 (space weather column)'


def _get(path):
    try:
        r = requests.get(SWPC + path, timeout=14, headers={'User-Agent': UA})
        r.raise_for_status()
        return r.json()
    except Exception as e:
        print(f'  [!] SWPC {path}: {str(e)[:120]}')
        return None


def _uk(x):
    """Десяткова кома замість крапки (українська типографіка)."""
    return str(x).replace('.', ',')


def kp_label(k):
    if k < 2:
        return 'дуже спокійно'
    if k < 3:
        return 'спокійно'
    if k < 4:
        return 'незначна активність'
    if k < 5:
        return 'підвищена активність'
    if k < 6:
        return 'мала буря (G1)'
    if k < 7:
        return 'помірна буря (G2)'
    if k < 8:
        return 'сильна буря (G3)'
    if k < 9:
        return 'дуже сильна буря (G4)'
    return 'екстремальна буря (G5)'


def flare_class(flux):
    for thr, name in ((1e-4, 'X'), (1e-5, 'M'), (1e-6, 'C'), (1e-7, 'B')):
        if flux >= thr:
            return f'{name}{_uk(f"{flux / thr:.1f}")}'
    return 'A'


def flare_phrase(flux):
    c = flare_class(flux)
    if c[0] in 'MX':
        return f'сильний спалах класу {c}'
    if c[0] == 'C':
        return f'помірний спалах класу {c}'
    if c[0] == 'B':
        return f'слабкий спалах класу {c}'
    return 'спалахів вище класу A не зафіксовано'


def alert_body(msg):
    """Короткий український опис попередження NOAA за його текстом."""
    m = (re.search(r'Geomagnetic K Index[^\d]*K?\s?(\d)', msg, re.I)
         or re.search(r'k-index of (\d)', msg, re.I)
         or re.search(r'K Index of (\d)', msg, re.I))
    if m:
        g = re.search(r'of (G\d)', msg, re.I)
        return ('геомагнітний індекс K' + m.group(1)
                + (f' ({g.group(1)})' if g else ''))
    m = re.search(r'X-ray Event exceeded (M|X)', msg)
    if m:
        return f'сильний рентгенівський спалах (клас {m.group(1)})'
    if 'Proton' in msg:
        return 'протонна подія — можливі збурення полярних трас зв’язку'
    if 'Radio Emission' in msg:
        return 'радіовипромінювання Сонця, що супроводжує спалах'
    if 'Electron' in msg:
        return 'сплеск електронів у радіаційних поясах'
    if 'STRATWARM' in msg:
        return 'стратосферне потепління'
    m = re.search(r'(?:ALERT|WARNING|WATCH|SUMMARY):\s*(.+)', msg)
    return (m.group(1) if m else msg.splitlines()[0])[:80].strip().lower()


def alert_kind(msg):
    m = re.search(r'^(ALERT|WARNING|WATCH|SUMMARY|EXTENDED WARNING|'
                  r'STATUTORY WARNING|CANCEL)\b', msg, re.M)
    kind = m.group(1) if m else 'WARNING'
    if 'CANCEL' in kind:
        return None
    if 'SUMMARY' in kind:
        return 'Підсумок'
    if 'WATCH' in kind:
        return 'Спостереження'
    return 'Попередження'


def collect():
    lines = []
    stats = []   # компактні пари для «данового пульта»: [показник, значення]
    now = datetime.now(timezone.utc)

    # --- Kp: поточний та максимум за 24 год ---
    cur_kp, max24 = None, None
    kp = _get('products/noaa-planetary-k-index.json')
    if isinstance(kp, list):
        vals = []
        for row in kp:
            try:
                t = datetime.strptime(row['time_tag'], '%Y-%m-%dT%H:%M:%S')
                t = t.replace(tzinfo=timezone.utc)
                v = row.get('Kp')
                if isinstance(v, (int, float)):
                    vals.append((t, float(v)))
            except Exception:
                continue
        if vals:
            cur_kp = vals[-1][1]
            fresh = [v for t, v in vals if now - t <= timedelta(hours=24)]
            max24 = max(fresh) if fresh else cur_kp
            lines.append(f'<b>Kp зараз</b> — {_uk(f"{cur_kp:.1f}")} · {kp_label(cur_kp)}')
            stats.append(('KP ЗАРАЗ', _uk(f'{cur_kp:.1f}')))
            if max24 is not None:
                stats.append(('KP MAX 24Г', _uk(f'{max24:.1f}')))
            if max24 != cur_kp:
                lines.append(f'<b>Kp максимум за добу</b> — {_uk(f"{max24:.1f}")} · '
                             f'{kp_label(max24)}')

    # --- сонячний вітер ---
    sp = _get('products/summary/solar-wind-speed.json')
    speed = None
    if isinstance(sp, list) and sp and isinstance(sp[0].get('proton_speed'), (int, float)):
        speed = int(sp[0]['proton_speed'])
        lab = ('повільний' if speed < 350 else
               'помірний' if speed <= 450 else 'швидкий — можливі збурення')
        lines.append(f'<b>Сонячний вітер</b> — {speed} км/с · {lab}')
        stats.append(('ВІТЕР', f'{speed} км/с'))

    # --- рентгенівські спалахи (GOES, вікно 6 годин) ---
    xr = _get('json/goes/primary/xrays-6-hour.json')
    if isinstance(xr, list):
        fluxes = [r.get('flux') for r in xr
                  if r.get('energy') == '0.1-0.8nm' and isinstance(r.get('flux'), (int, float))]
        if fluxes:
            mx = max(fluxes)
            lines.append(f'<b>Спалахи (GOES, 6 год)</b> — {flare_phrase(mx)}')
            stats.append(('СПАЛАХИ 6Г', flare_class(mx)))

    # --- потік F10.7 ---
    f10 = _get('products/summary/10cm-flux.json')
    if isinstance(f10, list) and f10 and isinstance(f10[0].get('flux'), (int, float)):
        f = int(f10[0]['flux'])
        lab = ('низька' if f < 80 else 'помірна' if f < 150 else
               'підвищена' if f < 200 else 'висока')
        lines.append(f'<b>Потік F10.7</b> — {f} sfu · {lab} сонячна активність')
        stats.append(('F10.7', f'{f} sfu'))

    # --- активні попередження NOAA (останні 72 год) ---
    al = _get('products/alerts.json')
    if isinstance(al, list):
        shown = 0
        active = 0
        for a in al:
            try:
                dt = datetime.strptime(a['issue_datetime'][:19], '%Y-%m-%d %H:%M:%S')
                if now - dt.replace(tzinfo=timezone.utc) > timedelta(hours=72):
                    continue
            except Exception:
                pass
            kind = alert_kind(a.get('message', ''))
            if not kind:
                continue
            active += 1
            if shown < 2:
                lines.append(f'<b>{kind} NOAA</b> — {alert_body(a.get("message", ""))}')
                shown += 1
        if active:
            stats.append(('NOAA', f'{active} поперед.'))
        else:
            stats.append(('NOAA', 'без попереджень'))

    # --- висновок ---
    if max24 and max24 >= 5:
        concl = ('За останню добу — геомагнітна буря: можливі збурення радіозв’язку '
                 'і полярні сяйва до середніх широт.')
    elif cur_kp and cur_kp >= 4:
        concl = ('Поле неспокійне: слабкі полярні сяйва можливі у високих широтах; '
                 'техніка — без серйозних ризиків.')
    else:
        concl = ('Геомагнітне поле спокійне: збурень зв’язку та GPS не очікується, '
                 'сяйва — лише у полярних широтах.')

    ok = bool(lines)
    return dict(
        ok=ok,
        updated=datetime.now(KYIV).strftime('%H:%M, %d.%m.%Y'),
        source='NOAA SWPC',
        lines=lines if ok else ['<b>Дані NOAA SWPC</b> — тимчасово недоступні'],
        stats=(stats if ok else []),
        conclusion=(concl if ok
                    else 'Свіжі дані завжди на swpc.noaa.gov.'),
    )


def build():
    data = collect()
    with open(OUT, 'w', encoding='utf-8') as fh:
        json.dump(data, fh, ensure_ascii=False, indent=1)
    print(f'  [+] космічна погода: {len(data["lines"])} рядків '
          f'→ {os.path.relpath(OUT, BASE)}')
    return data


if __name__ == '__main__':
    build()
    with open(OUT, encoding='utf-8') as fh:
        d = json.load(fh)
    for l in d['lines']:
        print('   •', l.replace('<b>', '').replace('</b>', ''))
    print('   →', d['conclusion'])
