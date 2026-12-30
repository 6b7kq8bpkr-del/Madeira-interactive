"""Publiczny skan WAW-SFO. Bez --state nie wolno pobierać cen."""
import argparse
from concurrent.futures import ThreadPoolExecutor
import datetime as dt
import importlib.util
import json
import os
from pathlib import Path
import re
import sys
from urllib.parse import urlencode

ROOT = Path(__file__).resolve().parent
spec = importlib.util.spec_from_file_location('engine', ROOT.parent / 'uco/tools/deal_finder.py')
e = importlib.util.module_from_spec(spec)
sys.modules[spec.name] = e
spec.loader.exec_module(e)


def read(path):
    return json.loads(path.read_text(encoding="utf-8"))


def plan(cfg):
    rows = []
    primary = cfg['priorytety'][0]
    days = cfg['wyloty'] + [d for d in cfg['dodatkowe'] if d['data']+'/'+d['powrot']==primary]
    for item in sorted(days, key=lambda d: cfg['priorytety'].index(d['data']+'/'+cfg['powrot'])):
        day = dict(data=item['data'], od=item['od'])
        date = day['data']
        search = f"Flights from Warsaw WAW to San Francisco SFO on {date} returning {cfg['powrot']} for 2 adults economy"
        rows.append(dict(id='sfo-' + date, scenariusz='sfo', trasa='WAW-SFO-WAW', nazwa='San Francisco ' + date,
                         google='https://www.google.com/travel/flights?' + urlencode(dict(q=search, curr='PLN', hl='pl')),
                         odcinki=[dict(z='WAW', do='SFO', **day), dict(z='SFO', do='WAW', data=cfg['powrot'])],
                         braki=[], wspolnaOferta=True))
    return rows


def rules(cfg):
    return dict(max_przesiadki=cfg['maxZmian'], max_podroz_h=cfg['maxGodzin'],
                max_przesiadka_h=cfg['maxPrzesiadka']/60, przesiadkaH=cfg['minPrzesiadka']/60,
                minMinuty=cfg['minPrzesiadka'], maxMinuty=cfg['maxPrzesiadka'],
                powrot=cfg['warszawaDo'], wylotAlternatywny=cfg['wyloty'][0]['data'],
                szukanie=dict(wylot4Od=cfg['wyloty'][0]['od']))


def feeds(now):
    sources = [(name, url) for name, url, kind in e.rss.FEEDS if kind != 'ar' and '·' not in name]
    sources += [('Fly4free.pl - San Francisco', 'https://www.fly4free.pl/tag/san-francisco/feed/'),
                ('Fly4free.pl - Kalifornia', 'https://www.fly4free.pl/tag/kalifornia/feed/')]
    def check(source):
        name, url = source
        try:
            rows = e.rss.parse(name, e.rss.fetch(url, tries=1))
        except Exception:
            return name, False, []
        out = []
        for row in rows:
            content = row['tytul']+' '+row['opis']
            if re.search(r'Baja California|Meksyk|Mexico|Doln\w* Kaliforni', content, re.I) and not re.search(r'San Francisco|\bSFO\b', content, re.I):
                continue
            if not re.search(r'San Francisco|\bSFO\b|Kaliforni|California', content, re.I):
                continue
            if not re.search(r'lot[yóu ]|przelot|flight|tani[eoa]|promoc|fare|fly |airline|bilet|kod |discount|zł|€|\$', content, re.I):
                continue
            link = e.public_url(row['url'])
            if link.startswith('https://') and row['data'] and 0 <= (now.date()-dt.date.fromisoformat(row['data'])).days <= 14:
                out.append(dict(zrodlo=name, tytul=row['tytul'][:180], url=link, data=row['data']))
        return name, bool(rows), out
    stats, leads = {}, {}
    with ThreadPoolExecutor(max_workers=6) as pool:
        for name, ok, rows in pool.map(check, sources):
            stats[name] = ok
            leads.update({r['url']:r for r in rows})
    return stats, list(leads.values())


def dublin(cfg, state, now, quota, key, path, factory):
    import calendar
    limits = cfg['serpapi']
    left = limits['limitMiesiac'] - quota.state['miesiacZapytania']
    future = calendar.monthrange(now.year, now.month)[1] - now.day
    previous = state.get('dublin', {})
    same_day = previous.get('sprawdzono','')[:10] == now.date().isoformat()
    if (not key or now.hour < limits['odGodziny'] or
            same_day or
            left < 2*future + 4 or limits['limitDzien'] - quota.state['dzienZapytania'] < 2 or
            limits['limitPrzebieg'] - quota.run < 2):
        return
    def save():
        e.atomic(path, dict(limity=quota.state, sprawdzono=now.isoformat()))
    client = factory(key, quota, save)
    result = state['dublin'] = dict(sprawdzono=now.isoformat(), trasy=[])
    result['rynek'] = 'ie'
    params = dict(engine='google_flights', hl='en', gl=result['rynek'], currency='PLN', adults=2,
                  travel_class=1, stops=1, bags=2, deep_search='true', sort_by=2,
                  type=1, departure_id='DUB', arrival_id='SFO',
                  outbound_date='2027-11-06', return_date='2027-11-13')
    try:
        for a,b,date in [('DUB','SFO',params['outbound_date']),('SFO','DUB',params['return_date'])]:
            reply = client.search(params.copy())
            echo = reply.get('search_parameters', {})
            if str(echo.get('adults')) != '2' or echo.get('currency') != 'PLN':
                break
            choice = next((x for x in e.choices(reply) if e.usable(x, dict(z=a,do=b,data=date),
                           dict(rules(cfg),max_przesiadki=0)) and not x['flights'][0].get('stops')), None)
            if not choice:
                break
            result['trasy'].append(e.route_from(choice)[0])
            result['cena'] = choice['price']
            if not choice.get('departure_token'):
                break
            params['departure_token'] = choice['departure_token']
    except e.ProviderError as err:
        result['blad'] = 'Brak wyników' if err.empty_results else 'Niepełny odczyt API'


def run(cfg, output, old, now, result, state_path=None, key=None, factory=e.SerpApi):
    limits = dict(cfg['serpapi'], progRozwinieciaPara=cfg['limit'])
    quota = e.Quota(old['limity'], limits, now)
    if state_path and state_path.exists():
        private = e.Quota(read(state_path)['limity'], limits, now)
        for field in ('dzienZapytania', 'miesiacZapytania'):
            quota.state[field] = max(private.state[field], quota.state[field])
    if old.get('profil') != cfg['id']:
        old = {}
    stats, leads = result
    for lead in old.get('tropy', []):
        if not stats.get(lead['zrodlo']) and 0 <= (now.date()-dt.date.fromisoformat(lead['data'])).days <= 14:
            leads.append(lead)
    state = dict(profil=cfg['id'], sprawdzono=now.isoformat(), limity=quota.state, plan=plan(cfg),
                 rss=stats, tropy=sorted({r['url']:r for r in leads}.values(), key=lambda r:r['data'], reverse=True)[:20],
                 ceny=old.get('ceny', {'opis':'Pierwszy odczyt API dla SFO jest jeszcze przed nami. Ceny u linii sprawdzamy osobno.'}),
                 sondy=old.get('sondy', {}), zapytania=old.get('zapytania', {}), wyceny=old.get('wyceny', []))
    if old.get("dublin"):
        state["dublin"] = old["dublin"]
    if not state_path or not limits['enabled'] or stopped(cfg, now):
        e.atomic(output, state)
        return state
    # Uzupełnij brakujący priorytet po zmianie planu bez powtarzania starych sond.
    today = quota.state['dzien']
    done = [p for p in state['sondy'].values() if p['sprawdzono'][:10] == today]
    dub = state.get('dublin', {})
    if dub.get('sprawdzono','')[:10] == today:
        state['inneZapytania'] = dub.get('zapytania', 1 if not dub['trasy'] else 2)
    if (len(done) == 2 and state['sondy'].get(state['plan'][0]['id'],{}).get('sprawdzono','')[:10] != today
            and limits['limitMiesiac'] - quota.state['miesiacZapytania'] > 2):
        limits['terminyDziennie'] = 3
    e.collect_mixed(state, dict(cfg, profilSkanu='sfo', serpapi=limits),
                           {'loty':{'monitoring':{'reguly':{}, 'sfo':rules(cfg)}}},
                           quota, key, now, output, state_path, factory)

    if state["sondy"]:
        before = quota.run
        dublin(cfg, state, now, quota, key, state_path, factory)
        if quota.run > before:
            state['dublin']['zapytania'] = quota.run - before
    e.atomic(output, state)
    return state

def stopped(cfg, now):
    return cfg.get('zakupiono') or now.date().isoformat() > cfg['koniec']


def validate(cfg, state):
    assert cfg['dorosli'] == 2 and 0 < cfg['wyjatkowa'] < cfg['cel'] < cfg['kup'] < cfg['limit'] < cfg['przecietna']
    assert state['profil'] == cfg['id'] and state['plan'] == plan(cfg)
    ids = {x['id'] for x in state['plan']}
    assert set(state['sondy']) <= ids and set(state['zapytania']) <= ids
    assert all(x['zapytanie'] in ids and not x['potwierdzonaULinii'] for x in state['wyceny'])
    assert not re.search(r'api_key|booking_token|departure_token|serpapi\.com|@', json.dumps(state), re.I)
    assert 0 <= state['limity']['miesiacZapytania'] <= cfg['serpapi']['limitMiesiac']


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    mode = parser.add_mutually_exclusive_group(required=True)
    mode.add_argument('--check', action='store_true')
    mode.add_argument('--no-prices', action='store_true')
    mode.add_argument('--state', type=Path)
    args = parser.parse_args()
    cfg = read(ROOT/'profil.json')
    output = ROOT/'skan.json'
    state = read(output)
    now = dt.datetime.now(e.WARSAW).replace(microsecond=0)
    if not args.check and not stopped(cfg, now):
        state = run(cfg, output, state, now, feeds(now), args.state,
                    os.environ.get('SERPAPI_API_KEY') if args.state else None)
    validate(cfg, state)
    print('SFO', state['sprawdzono'], state['limity'], state['rss'], len(state['tropy']))
