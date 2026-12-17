# Valle de Uco 2027 – źródła strony

Strona `../uco/` (https://6b7kq8bpkr-del.github.io/Madeira-interactive/rocznica-2027/uco/) jest budowana z tego katalogu.
Pliki `../uco/data.js`, `../uco/index.html` i `../uco/plan.ics` są generowane – zmiany wprowadzaj tutaj.

| Plik | Zawartość |
|---|---|
| `template.html` | szablon strony: HTML, CSS i JS (kopiowany do `../uco/index.html`) |
| `data/program.json` | program dnia po dniu, warianty hoteli, budżet, upgrade’y, loty, Buenos Aires, przygotowania; `budzet` – sufit na parę, limit lotów (`okazja`, 4 500 zł/os.), spójny z `cel` i `prog` w `loty.json`; `loty.skala` – skala cen z decyzjami na stronie; `decyzje` – otwarte i zamknięte decyzje (opcje, rekomendacja, termin) w sekcji „Decyzje i terminy”; `rezerwacje[].od/do/k` i `loty.zadania[].do` zasilają oś czasu; `uwagi[].kat` grupuje notatki; `days[].noc` to nocleg w „Planie w pigułce”; `decyzje[].opcje[][3]` to wartość wyboru na karcie (dla `pary` i `hotele` zsynchronizowana z przełącznikami budżetu), `decyzje[].wybor: false` wyłącza wybór; `platnosci` – pozycje „Kiedy płacimy” liczone z budżetu; `budzet.kursy` – kursy EUR/USD dla kalkulatora, cen-wyzwalaczy i całego budżetu (sekcja „Kurs dolara” niżej); `loty.wyzwalacze` – scenariusze z dodatkami, z których strona liczy cenę w wyszukiwarce odpowiadającą celowi i progowi; `loty.okna` – liczba dni, na ile naprzód sprzedaje każda linia, z czego strona liczy daty otwarcia wylotu i powrotu |
| `data/extra.json` | rytm dnia, „wow”, etykiety dojazdu |
| `data/hotele.json` | karty hoteli z badania (ceny, oceny, linki, współrzędne) |
| `data/zdjecia.json` | zdjęcia z wolnymi licencjami: podpis, autor, licencja, źródło i nazwa gotowych plików w `../uco/img/` |
| `build.py` | składa `data.js`, `index.html` i `plan.ics`, aktualizuje wersje skryptów w `skrot.html` |
| `tests/smoke.mjs` | testy w przeglądarce (Playwright) |

`../uco/loty.json` i `../uco/promocje.json` nie są generowane - aktualizują je monitoring publicznych źródeł i skaner RSS. Newslettery trafiają do użytkownika; harmonogram nie czyta prywatnej skrzynki. Potwierdzone usługi są zapisane w `loty.uslugi` w `data/program.json` i widoczne w zakładce „Działania”.
Codzienny raport lotów (`raport` w `loty.json`) powstaje według [RAPORT.md](RAPORT.md); fakty dnia liczy `../uco/tools/raport_fakty.py`.

## Pulpit na komputerze

Od 1000 px szerokości `../uco/desktop.js` i `desktop.css` pokazują skrót podróży. Wejście przez `../index.html` bez fragmentu na komputerze otwiera `uco/`. Archiwum kierunków jest pod `../index.html#/`. Nowe widoki to `#start`, `#przeloty`, `#podroz`, `#dzien-10` (analogicznie dla innych dni), `#koszty` i `#grupa`. Linki do szczegółów otwierają dotychczasowe sekcje pełnego planu (`#pelny-plan`). Przy druku i na węższym ekranie pozostaje pełny plan.

Pulpit używa tych samych funkcji budżetu i zapamiętanych ustawień. Ceny pochodzą z `UcoFlights.projection`, a wykres z serii porównywalnych lotów przygotowanej przez `buenosDashboard`. Po zmianie danych finder przekazuje odczyt przez `uco-prices`. Przycisk odświeżenia i powrót do pulpitu po 30 minutach pobierają zapisane wyniki, bez nowego skanu cen. Pliki pulpitu są wersjonowane przez build tak jak finder.

W widoku Przegląd symulator liczy koszt wyłącznie w pamięci, używając `calc`. Obowiązuje mniejsza z kwot dostępnych na loty po odjęciu kosztów pobytu od budżetu i stałego limitu lotów. Przycisk zapisu decyzji oraz oznaczenie wykonania rezerwacji używają tych samych pól co pełny plan. Zakładki boczne otwierają też samodzielne sekcje mapy, hoteli, Buenos Aires, przygotowań i galerii.

## Budowanie

```sh
python3 -I build.py           # zapisuje ../uco/
python3 -I build.py --check   # nic nie zapisuje; błąd, gdy ../uco/ nie zgadza się ze źródłami
```

Wystarczy sam Python 3. `build.py` kończy się błędem, gdy nie znajdzie zdjęcia dla dnia, pasa, mozaiki albo zdjęcia głównego (dobierane po fragmencie podpisu). Nowe zdjęcie: oryginał do `zdjecia/` (poza gitem), wpis w `data/zdjecia.json` – wtedy `build.py` potrzebuje ImageMagicka (`convert`), żeby zrobić wersje 720 i 1800 px.

### Kurs dolara – jedno źródło

Budżet liczy się z `budzet.kursy.USD` w `data/program.json` (kurs średni NBP; `data` i `zrodlo` pokazują się na stronie). Żeby przeliczyć budżet po nowym kursie, wystarczy zmienić `USD` (i `EUR` dla lotów), `data`, `zrodlo` i uruchomić `build.py`:

- noclegi i bus są w danych w USD (`hotels[].model`, `grupa.transport_usd`) – strona mnoży je przez kurs;
- koszty na miejscu zapisane w zł (`days[].cost`, `hotels[].budget.jedzenie` i `wycieczki_bilety`, `upgrade.opcje[].zl`) są po kursie `budzet.kursy.baza_kosztow` – `build.py` skaluje je do aktualnego kursu (zaokrąglenie do 10 zł); tych kwot **nie** zmieniaj przy zmianie kursu;
- kwoty w opisach to znaczniki liczone przez `build.py` tym samym wzorem co tabela budżetu, np. `{suma:0}` (suma wariantu 0 przy trzech parach i lotach w progu, do 10 zł), `{suma:0:4500}` (przy lotach po 4 500 zł/os.), `{razem:0}` (dokładnie), `{nocleg:0}`, `{bilans:0}` („zapas ok. … zł” albo „ok. … zł ponad sufit”), `{zapas:0}`, `{maxlot:0}` (najwyższa cena lotu na osobę mieszcząca się w obu limitach; `{maxlot:2:-180}` – przy noclegu tańszym o 180 USD), `{bus:3}`, `{busdiff:2:3}`, `{up:pi}`, `{upsum:pi:st}`, `{poup:0:4800:pi:st}`, `{diff:2:0}`, `{usd:660}`, `{koszty}`, `{jedzenie}`, `{wycieczki}`, `{poza}`, `{kurs}`, `{kurs_data}`. Nieznany znacznik zatrzymuje build.

Przy budowaniu wszystkie teksty dostają twarde spacje po jednoliterowych słowach (w, z, i, a, o, u) oraz między liczbą a tysiącami i jednostką. To samo robi `nb()` w szablonie dla tekstów składanych w przeglądarce.

## Testy

```sh
cd tests
npm ci
npx playwright install chromium
node smoke.mjs
```

Sprawdzają `loty.json`, `promocje.json` i `plan.ics`, a w Chromium na szerokościach 320–1920 px w jasnym i ciemnym motywie:
błędy JS, brakujące pliki, poziome przewijanie (każda zakładka pulpitu lotów), powtórzone id, martwe kotwice, zdjęcia bez alt,
tekst mniejszy niż 11 px, kontrast poniżej WCAG AA, sierotki, linki głębokie (`#budzet`, `#kalendarz`…), przeliczanie budżetu z upgrade’ami,
kalkulator (polski zapis liczb, reguła osobnych biletów), odporność na dane od agentów (historia nie po kolei, brakujące pola, wstrzyknięty HTML),
pola do kliknięcia ≥ 44 px na ekranie dotykowym i wymiary zdjęć.
Testy przeglądarkowe dopuszczają tylko serwer lokalny; zewnętrzne fonty, CDN Leaflet, kafelki map i API są blokowane przed nawigacją we wszystkich scenariuszach. Sprawdzają stronę z fontami zastępczymi i mapą schematyczną, bez zależności od dostępności usług zewnętrznych. Atrapy odpowiedzi w poszczególnych testach mają pierwszeństwo.
Przy błędzie zrzuty ekranu trafiają do `tests/out/`.

GitHub Actions (`.github/workflows/uco-tests.yml`) uruchamia `build.py --check` i testy przy każdym PR i każdym commicie na `main`, który dotyka strony.

## Reguły podróży i własne wyceny

`loty.monitoring.reguly` jest źródłem profilu jednego biletu WAW-MDZ-BUE-WAW, bagażu i buforów. Build generuje `zasady_podrozy.profil/przesiadki/bagaz` oraz etykiety cen z wartości liczbowych. Pozostałe `zasady_podrozy` opisują pobyt i transfery. W opisach używaj `{regula:noclegi}`, `{regula:przesiadki}` i `{regula:lotniska}`.

Własne wyceny noclegów i transportu zastępują całe pozycje budżetu; dodatkowe koszty są doliczane. Kwoty w PLN zapisują się lokalnie osobno dla wariantu hotelowego i liczby par; puste pole przywraca szacunek. Jedna funkcja `calc()` zasila budżet, kalkulator lotów i harmonogram płatności. Kwoty własne w PLN są wyłączone z wrażliwości na USD.

Testy obejmują też własne wyceny, zapis ustawień, ręczną cenę porównawczą, galerię sterowaną klawiaturą, brak JavaScript, brak danych strony i awarię monitora. Publikacja GitHub Pages zależy od pomyślnego wykonania tego samego workflow testów.

## Monitoring kombinacji i źródeł

Obowiązujące reguły, schemat `oferty`/`pokrycie`, rozdzielenie `calosc` i `szacunek`: [MONITORING.md](MONITORING.md). Czysty moduł `../uco/flight-rules.js` jest wspólny dla strony i testów; nie jest generowany. Daty i bufory znajdują się w `loty.monitoring.reguly`, progi cenowe w `budzet`. Strona nie odpytuje portali w tle - pokazuje dane zapisane przez monitor; link nie oznacza aktywowanego alertu.

Testy bez sieci (również w CI):

```sh
python3 -I tests/test_promo_rss.py
node tests/flight-rules.test.cjs
node tests/check-offers.cjs
```

Regresje: szacunek i stary odczyt nie zasilają oferty do zakupu, 2 miejsca, bagaż, czas, daty, noc w BUE, bufory i odrzucenie osobnych biletów niezależnie od oszczędności. RSS: błędny XML/HTML to awaria, deduplikacja URL, przestrzenie nazw Atom/RSS, aktualność i częściowe pokrycie. Ceny testowe z `tests/flight-fixture.cjs` nie są danymi produkcyjnymi.

## Wyszukiwarka okazji

Opis działania, bezpieczne podłączenie SerpApi, ograniczenia bezpłatnego limitu i utrzymanie: [WYSZUKIWARKA.md](WYSZUKIWARKA.md). Skaner publikuje publiczne dane do osobnej gałęzi `uco-monitor-data`, bez zmiany codziennego raportu. Moduły `finder.js` i `finder.css` nie są generowane; build wersjonuje ich adresy.

## Ankieta i aktualność raportu

Ankieta zapisuje prywatny plik każdej pary pod skrótem jej nazwy. Dawny plik wspólny jest tylko odczytywany; nowe rekordy nadpisują jego wartości przy odczycie. Wycofanie zapisuje znacznik, więc dawna odpowiedź nie wraca. Równoczesne zapisy różnych par nie nadpisują się. Kod jest wyłącznie w nagłówku żądania i w bieżącym polu hasła; stary zapis localStorage jest usuwany. Ograniczanie błędnych prób w funkcji działa na instancję, nie jest globalnym limitem WAF. Metody Vercel Blob: https://vercel.com/docs/vercel-blob/using-blob-sdk oraz https://vercel.com/changelog/vercel-blob-now-supports-consistent-reads-on-private-storage.

`node tests/ankieta.test.cjs` używa wyłącznie atrap Blob. Nie testować zapisem danych fikcyjnych w produkcyjnej ankiecie. Skrót i pełny plan używają `UcoFlights.reportState`; stare lub niezgodne z profilem raporty nie wydają decyzji zakupu. Ocena wygasa także w otwartej karcie.
