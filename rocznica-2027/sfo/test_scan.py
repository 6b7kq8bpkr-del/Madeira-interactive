"""Bez sieci. Testy ścieżki obu kierunków, limitów i aktualnego raportu."""
import datetime as dt
import importlib.util
from pathlib import Path
import tempfile
import unittest
from zoneinfo import ZoneInfo
from unittest.mock import patch

root = Path(__file__).resolve().parent
spec = importlib.util.spec_from_file_location('scan', root/'scan.py')
s = importlib.util.module_from_spec(spec)
spec.loader.exec_module(s)
cfg = s.read(root/'profil.json')
now = dt.datetime(2026,12,21,9,tzinfo=s.e.WARSAW)


def route(a,b,start,end):
    return dict(price=4099,total_duration=900,flights=[dict(airline='Test',
        departure_airport=dict(id=a,time=start),arrival_airport=dict(id=b,time=end))])


class Fake:
    requests = []
    def __init__(self, key, quota, checkpoint):
        self.quota, self.save = quota, checkpoint

    def search(self, p):
        self.quota.charge()
        self.save()
        self.requests.append(p.copy())
        going = route('WAW','SFO',p['outbound_date']+' 16:00',p['outbound_date']+' 23:00')
        back = route('SFO','WAW','2027-11-13 18:00','2027-11-14 17:00')
        reply = dict(search_parameters=p)
        if 'booking_token' in p:
            reply.update(selected_flights=[going,back], booking_options=[dict(together=dict(
                airline=True,book_with='Test',price=4199))])
        elif 'departure_token' in p:
            reply.update(best_flights=[dict(back, booking_token='unused')])
        else:
            reply.update(best_flights=[dict(going, departure_token='unused')])
        return reply


class Tests(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.path = Path(tmp.name)
        Fake.requests = []

    def scan(self, old, day=now):
        with patch('urllib.request.urlopen', side_effect=AssertionError('network')):
            state = s.run(cfg,self.path/'out',old,day,({},[]),self.path/'private', 'fake', Fake)
        s.validate(cfg,state)
        return state

    def test_roundtrip(self):
        state = self.scan(dict(limity={}))
        self.assertEqual(len(state['wyceny']),2, state['sondy'])
        self.assertEqual(state['wyceny'][0]['cenaWyniku'],4199)
        self.assertEqual(len(Fake.requests),6)
        for i,p in enumerate(Fake.requests[:2]):
            self.assertEqual((p['departure_id'],p['arrival_id'],p['return_date'],p['adults'],p['bags'],p['type']),
                             ('WAW','SFO','2027-11-13',2,2,1))
            self.assertEqual(p['outbound_date'], '2027-11-06' if i == 0 else '2027-11-05')
        self.scan(state)
        self.assertEqual(len(Fake.requests),6)

    def test_migration(self):
        old = dict(profil='archive',limity=dict(miesiac='2026-12',dzien='2026-12-21',dzienZapytania=2,miesiacZapytania=7),
                   sondy={'old':1},wyceny=[{}])
        state = self.scan(old)
        self.assertFalse(state['sondy'] or state['wyceny'] or Fake.requests)
        self.assertEqual(state['limity']['miesiacZapytania'],7)
        self.scan(state,now+dt.timedelta(days=1))
        self.assertTrue(Fake.requests)

    def test_dublin(self):
        class Direct(Fake):
            def search(self, p):
                reply = super().search(p)
                item = reply["best_flights"][0]
                flight = item["flights"][0]
                flight["arrival_airport" if "departure_token" in p else "departure_airport"]["id"] = "DUB"
                return reply
        state = {}
        quota = s.e.Quota({},cfg["serpapi"],now)
        for _ in range(2):
            s.dublin(cfg,state,now,quota,"fake",self.path/"private",Direct)
        self.assertEqual(len(state["dublin"]["trasy"]),2)
        self.assertEqual(quota.run,2)
        self.assertTrue(all(x["bags"]==2 and x["stops"]==1 for x in Fake.requests))
        self.assertNotIn("token",str(state))

    def test_priority_after_morning_run(self):
        old = dict(profil=cfg['id'],limity=dict(miesiac='2026-12',dzien='2026-12-21',
                   dzienZapytania=3,miesiacZapytania=10),dublin=dict(sprawdzono=now.isoformat(),trasy=[]),
                   sondy={'sfo-2027-11-0'+day:dict(sprawdzono=now.isoformat(),zapytania=1,
                          status='sonda',opis='test') for day in '45'})
        state = self.scan(old)
        self.scan(state)
        self.assertEqual([x['outbound_date'] for x in Fake.requests if 'departure_token' not in x and 'booking_token' not in x],['2027-11-06'])

    def test_filter(self):
        leg = s.plan(cfg)[-1]['odcinki'][0]
        row = route('WAW','SFO','2027-11-04 15:59','2027-11-04 23:20')
        self.assertFalse(s.e.usable(row,leg,s.rules(cfg)))
        row['flights'][0]['departure_airport']['time']='2027-11-04 16:00'
        self.assertTrue(s.e.usable(row,leg,s.rules(cfg)))
        self.assertFalse(s.e.usable(dict(row,separate_tickets=True),leg,s.rules(cfg)))

    def test_report(self):
        report=s.read(root/'raport.json')
        self.assertEqual(report['profil'],cfg['id'])
        stamp=dt.datetime.fromisoformat(report['sprawdzono'])
        self.assertIsNotNone(stamp.tzinfo)
        days={(d['data'],d.get('powrot',cfg['powrot'])):d for d in cfg['wyloty']+cfg['wczesniej']+cfg['dodatkowe']}
        self.assertCountEqual(['/'.join(key) for key in days],cfg['priorytety'])
        waw,sfo=ZoneInfo('Europe/Warsaw'), ZoneInfo('America/Los_Angeles')
        for row in report['oferty']:
            self.assertTrue(row['jedenBilet'] is True and row['podreczny'] is True and row['kabina'] and row['cena']>0)
            self.assertEqual((row['dorosli'],row['waluta']),(2,'PLN'))
            self.assertTrue(dt.timedelta() <= stamp-dt.datetime.fromisoformat(row['sprawdzono']) < dt.timedelta(hours=24))
            self.assertGreaterEqual(int(row['wylot'][0][11:13]),days[row['wylot'][0][:10],row['powrot'][0][:10]]['od'])
            pair=days[row['wylot'][0][:10],row['powrot'][0][:10]]
            self.assertEqual(row['powrot'][0][:10],pair.get('powrot',cfg['powrot']))
            self.assertLessEqual(row['powrot'][1][:10],pair.get('warszawaDo',cfg['warszawaDo']))
            for k,origin,dest in [('wylot',waw,sfo),('powrot',sfo,waw)]:
                a,b,stops=row[k]
                duration=dt.datetime.fromisoformat(b).replace(tzinfo=dest)-dt.datetime.fromisoformat(a).replace(tzinfo=origin)
                self.assertTrue(dt.timedelta() < duration <= dt.timedelta(hours=cfg['maxGodzin']))
                self.assertLessEqual(len(stops),cfg['maxZmian'])
                for hub,minutes in stops:
                    self.assertTrue(cfg['minPrzesiadka']<=minutes<=cfg['maxPrzesiadka'])
        for row in report['oferty']+report['kontrole']:
            self.assertEqual(s.e.public_url(row['url']),row['url'])
            self.assertTrue(row['url'].startswith('https://'))
        if report['oferty']:
            self.assertEqual(report['historia'][-1],dict(data=stamp.date().isoformat(),cena=min(x['cena'] for x in report['oferty'])))


if __name__ == '__main__':
    unittest.main()
