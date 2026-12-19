# Monitoring lotów: pełna podróż i Buenos Aires

## Tryb mieszany od 4.12.2026

Warszawa-Buenos-Warszawa. Jeden skan API dziennie od 6:00 czasu polskiego. Najpierw oba wyloty, potem szczegóły od najtańszego wyniku do 6600 zł za parę. Maksymalnie 2 zapytania podstawowe i 4 dodatkowe dziennie, łącznie 60 miesięcznie. Jeśli limit nie wystarczy na oba terminy przez cały miesiąc i weryfikację, zachowaj codzienny odczyt, rotację dat i rezerwę na okazje. Po pustym wyniku lub chwilowej awarii skaner wraca następnego dnia. Tylko odmowa dostępu lub limit dostawcy (HTTP 401, 403, 429) wstrzymuje API na 7 dni. Nie włączaj sond poza kalendarzem. Formularze linii, fora i promocje pozostają w codziennym skanie. Szczegóły i mechanizm licznika w [WYSZUKIWARKA.md](WYSZUKIWARKA.md). Nie wywołuj API poza istniejącym workflow, nie zwiększaj budżetu, nie zeruj zużycia. Nie uruchamiaj ponownie testu po już wykonanym automatycznym skanie.

## Cel od 5.12.2026: cała podróż do 4500 zł/os.

Limit wszystkich lotów to 9 000 zł za parę z podręcznym, podatkami i obowiązkowymi dodatkami. Buenos do 6 000 zł to sygnał do natychmiastowej weryfikacji krajowych. Bez zgodnej oferty do 31.08.2027 rezygnujemy z wyjazdu. Nie podnosimy limitu i nie kupujemy automatycznie. Porównaj chroniony bilet, Buenos z krajowymi i wariant z osobnym MDZ-BUE. Dla WAW-EZE-WAW obowiązuje profil rozszerzony. Wylot 4.11 od 16:00 lub 5.11, przylot 5.11 z noclegiem lub 6.11 przed 12:00. Do 2 przesiadek po 90-600 min, do 36 h w stronę. Powrót 13.11 od 16:00 po co najmniej 24 h w Buenos, WAW do 14.11. Plan idealny ma potwierdzony powrót, start 4.11 od 20:00 lub 5.11, wylot z EZE od 18:00, do 30 h i przesiadki 2-8 h. Jeden wyjątek lub brak weryfikacji powrotu to wariant akceptowalny. Nocleg lub kilka wyjątków oznacza kompromis. Kompromis nigdy nie skraca stopoveru. MDZ 6.11, MDZ-BUE 12.11 do 15:59. Bez samodzielnych przesiadek i zmian lotniska wewnątrz biletu głównego.

Konfiguracja nowego produktu: `program.json.loty.monitoring.buenos`. Aktualne wyceny i pełne migawki historyczne: `loty.json.buenos.oferty` i `.historia`, w osobnym profilu `waw-bue-return-podreczny-v1`. Pola ceny, bagażu, ochrony i obu kierunków ocenia `UcoFlights.assessBuenos`; `buenosDashboard` wybiera świeżą cenę, dolicza `loty.json.buenos.krajowePara` (aktualna cena krajowych dla pary, z `krajoweSprawdzono`) i liczy różnicę do celu 9000 zł; bez ceny krajowych nie porównuje z celem. Dane niepełne lub niezgodne godziny trafiają wyłącznie do `.kontrole`, z datą rzeczywistego odczytu. Dla kompletnego biletu w obcej walucie zachowaj `waluta`, `kwotaPara`, `kurs`, `kursData` i publiczne `kursZrodlo`; `cenaPara` to ich przeliczenie w PLN. Kurs nie starszy niż 8 dni od odczytu. Pulpit oznacza takie PLN jako orientacyjne i pokazuje oryginalną kwotę. Nie nazywaj przeliczenia potwierdzoną kwotą obciążenia karty. Trend tylko dla tego samego `porownanieId` (rejsy, daty, taryfa, 2 miejsca, bagaż); zachowaj pełną migawkę zastępowanej oferty, bez odświeżania jej daty.

Zapisuj jednocześnie cenę, czas z godziną i strefą ISO 8601 oraz szczegóły w `buenos.krajowe` zgodnie z bieżącym schematem. Brak nowej ceny pozostawia wszystkie poprzednie pola bez zmian. Wylot do MDZ 6.11 z tego samego lotniska po 6-10 h albo po noclegu przy przylocie 5.11 (minimum 6 h). Dodatkową noc pary wpisz osobno w buenos.noclegDodatkowy, poza dodatkiPara. Zachowaj daty, źródło i godzinę sprawdzenia. Bez potwierdzenia to szacunek. Dolicz dodatkowe przejazdy raz, do dodatkiPara. `dodatkiPara` to wyłącznie dodatkowy koszt rozbicia (null do potwierdzenia, zero tylko po sprawdzeniu). Hotel i zwykłe transfery do Palermo i z hotelu na EZE są w budżecie pobytu. `awaryjny` oraz `planBUE` wymagają potwierdzenia alternatywnego rejsu, hotelu, bagażu i transferów. Po 24 h każda cena wygasa niezależnie.

Nadal porównuj pełny chroniony WAW-MDZ / MDZ-BUE / BUE-WAW oraz rozbicia open-jaw. Pełne oferty zachowują `loty.json.oferty` i progi: 9000 zł limit, 8000 zł super okazja za parę. Nie wpisuj ceny samego Buenos (bez krajowych) do tych wskaźników ani `raport.calosc`. Tropy rozbić pozostają w `porownanieRozbic`. Komplet otwartego powrotu zapisz w `loty.json.openJaw[]` według schematu `oferty`, z osobnym biletem tylko na MDZ-BUE, `awaryjny: true` po weryfikacji i oddzielnym czasem `sprawdzono` przy każdym składniku kosztu. Ocenia go `projection` poza rankingiem jednego biletu.

## Codzienna kontrola od 17.12.2026

Jeden przebieg skilla loty-mendoza o 9:00 Europe/Warsaw, do 20 minut łącznie z zapisem i kontrolą publikacji. Najpierw oba dopuszczalne wyloty z Warszawy do Buenos i powrót, następnie krajowe oraz porównanie całej trasy. Korzystaj z przeglądarki, skanerów, regulaminów kodów i międzynarodowych forów. Zapisuj pominięte źródła i wracaj do nich w kolejnym skanie. Zgłaszaj też okazje na sam bilet główny.

Każdy przebieg sprawdza nowe promocje linii oraz publiczne wpisy i komentarze opisanych niżej portali i forów od ostatniego odczytu. Rano pełne pokrycie, później nowe treści; po przerwie uzupełnij pominięty okres. Sprawdź okres podróży i sprzedaży, dostępność kodu rabatowego dla użytkownika, bagaż i dwa miejsca. Ceny z API traktuj jako tropy; potwierdzaj je bezpośrednio u linii. Porównywarki tylko pomocniczo dla konkretnego tropu, bez obowiązku dwóch rodzin. Partnerzy sprzedający te same rejsy nie są niezależnymi potwierdzeniami.

Po każdym rzeczywistym przebiegu aktualizuj i publikuj dashboard zgodnie z RAPORT.md, zachowując historię i czasy nieodświeżonych źródeł. Przed zapisem porównaj aktualny main; nie nadpisuj nowszych wyników innych zadań. Nie twórz drugiego harmonogramu. Publiczny skaner RSS nadal działa osobno co 6 h. Ustawienie harmonogramu nie jest odczytem cen ani dowodem działania przeglądarki. CAPTCHA, błąd lub brak dostępu to luka; nie obchodź blokad. Zapisuj dokładnie sprawdzone daty, kombinacje i brakujące źródła. Nie odnawiaj ceny ani daty starego raportu dla samego zaliczenia testu.


## Wyniki wyszukiwarki okazji

Na początku odczytaj [bieżący skan](https://raw.githubusercontent.com/6b7kq8bpkr-del/Madeira-interactive/uco-monitor-data/okazje.json) i [zasady skanera](WYSZUKIWARKA.md). Sprawdź datę, awarie źródeł oraz kolejkę nieodczytanych tras. Przejrzyj nowe tropy od ostatniej kontroli i sprawdź obiecujące wyceny u linii. Punktacja tropów nie jest oceną pewności oferty, a `cenaWyniku` bez potwierdzonej jednostki nie jest ceną za osobę. Nie zmieniaj historii na podstawie daty skanu. Zachowaj osobne odczyty forów i komentarzy; skrzynka nie jest częścią stałego monitoringu.

Skaner nie zastępuje potwierdzenia ceny bezpośrednio u linii. Używaj go do szybszego znalezienia kandydatów i luk. Nie przepisuj do raportu tokenów, kluczy ani prywatnych linków.

## Co sprawdzać

Cała podróż do 9000 zł za parę: jeden bilet z Mendozą oraz bilet WAW-BUE-WAW z krajowymi, w pełnej kwocie. Schemat `oferty` i reguły super okazji 8000 zł odnoszą się do pełnego biletu.

Podręczny na każdym odcinku wystarczy. Potwierdź rodzaj, wymiary i masę; rejestrowany jest opcjonalny i nie podnosi automatycznie ceny o ryczałt. Najwyżej 2 przesiadki i 30 h w stronę, przesiadki 2-8 h, w BUE minimum 3 h. Reguły w `loty.monitoring.reguly` są nadrzędne wobec historycznych opisów.

### Super okazje z niewielkim kompromisem

Od 26.11.2026 użytkownik dopuszcza niewielkie odstępstwa przy pełnej cenie **do 8000 zł za parę** (4000 zł/os., `budzet.super_okazja`). Szukaj także takich wariantów; nie odrzucaj ich przed zapisaniem kompletu danych. Nie podnoś tego progu w zwykłym raporcie.

Dopuszczalne granice w `reguly.superOkazje`: przesiadka od 1 h 45 min, w BUE od 2 h 45 min, do 9 h; podróż do 32 h w stronę. Najwyżej dwa odstępstwa łącznie: każda przesiadka poza standardowym zakresem i każdy kierunek ponad 30 h liczą się osobno. Pozostałe reguły pozostają bez zmian: WAW, wszystkie odcinki na jednym chronionym bilecie, 2 dorosłych, podręczny, daty, najwyżej dwie przesiadki, stopover co najmniej 24 h i godziny pobytu BUE. Krótsza przesiadka musi należeć do potwierdzonej u linii chronionej trasy; nie składaj jej z osobnych biletów.

Zapisz kandydata w `loty.json.oferty`. `UcoFlights.rank` wyznacza `compromise` oraz konkretne `deviations`; nie wpisuj tych etykiet ręcznie i nie ustawiaj `ready`. Pokazuj cenę pary, każde odstępstwo i - tylko gdy istnieje porównywalna bieżąca pełna wycena - oszczędność. Wygodniejsza oferta w tej samej lub niższej cenie wyklucza kategorię super okazji z kompromisem. Przy braku ceny porównawczej nazwij tę lukę. Nie porównuj szacunków ani historycznych testów z aktualną ceną. Oferta z kompromisem jest do rozważenia; nie trafia do `raport.calosc` ani do automatycznego werdyktu „kupować”.

**API od 4.12.2026:** wyłącznie oszczędny skan Buenos zgodnie z WYSZUKIWARKA.md. Nie używaj limitu na Mendozę, inne daty lub testy historyczne. Regresje kodu wyłącznie offline.

Porównywarki są pomocnicze; Kayak/Momondo liczą się jako jedna rodzina. Obiecujące wyniki potwierdzaj bezpośrednio u linii. Brak dostępu lub wyceny zapisuj jako lukę. Na wcześniejsze daty można sprawdzać działanie formularza, lecz nie traktować ceny jako oferty na rocznicę.

## Portale, promocje, fora i alerty

- Uruchom `python3 -I ../uco/tools/promo_rss.py --days 3 --json /tmp/uco-rss.json`. Po przerwie dłuższej niż 3 dni rozszerz okno do ostatniego udanego przebiegu (maks. 90 dni). Zapisz **świeży częściowy wynik** wraz z awariami. Nie przedstawiaj starego RSS jako dzisiejszego. Nie traktuj HTML, błędu parsowania ani pustego wyniku jako pełnego pokrycia promocji.
- Osobno sprawdź nowe posty **i komentarze** Fly4free, Forum Fly4free, Pepper, Travel-Dealz, Secret Flying oraz oficjalne kampanie linii. RSS artykułów nie dowodzi przeczytania forów. Źródła i frazy w `loty.monitoring`; wyszukiwarka internetowa jest uzupełnieniem, nie dowodem pełnego odczytu forum.
- Kierunki: MDZ/Mendoza, EZE/AEP/BUE/Buenos Aires, Argentyna/Argentina, SCL/Santiago, GRU/São Paulo. Języki PL/EN/ES, frazy listopad/November/noviembre 2027, stopover, multidestino, open-jaw. Sprawdź również promocję bez nazwy Mendoza, jeśli da się dołączyć sensowny krajowy odcinek.
- Z każdego tropu zachowaj URL, datę publikacji i odczytu, kierunek podróży, daty podróży, termin sprzedaży, bagaż, 2 miejsca, warunki i wynik sprawdzenia u linii. Wyprzedaż z Argentyny do Europy ani historyczna promocja nie są naszą ofertą. Nie wyprowadzaj sezonu wyłącznie z tytułu wpisu.
- Stały monitoring korzysta z publicznych źródeł. Zgoda użytkownika z 26.11 obejmuje użycie Gmaila do zapisów KLM, Iberii, Air Europa i alertów Google Flights/KAYAK oraz odczyt ich potwierdzeń aktywacji, również w spamie. Nie rozszerza jej to na regularny odczyt całej poczty ani newsletterów. Nie publikuj adresu, treści prywatnej korespondencji, spersonalizowanych linków, kodów ani danych par. Rejestr stanu to `program.json -> loty.uslugi`; aktualizacja statusu wymaga potwierdzenia w danej usłudze.
- Przy każdej rodzinie źródeł zapisz w `loty.json.pokrycie` obiekt `id` (z katalogu), `sprawdzono` (ISO ze strefą), `status` (`sprawdzone`, `częściowe`, `błąd`, `wymaga logowania`, `poza kalendarzem`), `wynik` i publiczny `url`. Zapisuj ostatni odczyt, bez danych osobowych. Przy braku sprawdzenia nie odświeżaj daty.
- Dedupikuj URL bez parametrów śledzących; artykuł skopiowany w kilku portalach i kilka tagów tego samego portalu nie są niezależnym potwierdzeniem. Daty bez roku i brak daty wymagają kontroli.

## Uruchomione działania - 26.11.2026

Newsletter KLM aktywowany, zapisano Warszawę Chopina jako preferowane lotnisko. Air Europa aktywowana i potwierdzona linkiem z e-maila. Nie ponawiaj zapisów. Newslettera Iberii nie aktywowano: sprawdzone strony ofert nie udostępniły formularza; promocje Iberii nadal czytamy publicznie. Rezygnujemy z zadania zakładania Iberia Club dla każdej pary, ExpertFlyer Premium, płatnych abonamentów portali i masowych zapisów do newsletterów powielających publiczny radar.

Google Flights nie udostępniał naszych listopadowych dat; ponowna kontrola kalendarza w połowie grudnia należy do istniejącego monitoringu. KAYAK nie pokazał przełącznika śledzenia pełnej trasy multi-city. Nie deklaruj aktywnego alertu ani gwarantowanej daty uruchomienia; alert na WAW-BUE-WAW jest teraz zgodny z priorytetem, ale wymaga rzeczywistego potwierdzenia aktywacji. Nie dodawaj tych pozycji jako zaległych zadań użytkownika. Linki do wyszukiwania są już w panelu wyszukiwarki.

## Zabezpieczenie Buenos Aires

Plan jest stały: MDZ 6.11, MDZ-BUE 12.11, BUE-Europa 13.11, WAW do 14.11. Robocze kryterium komfortu: minimum 24 h między lotami w BUE, przylot 12.11 do 15:59, wylot 13.11 od 18:00. Policz z godzin i stref, nie z samej liczby nocy. Plan hotelu, dostępność pokoju, przechowalni i transferów sprawdź przed zakupem. Nie deklaruj rezerwacji, jeśli jej nie ma.

Dopuszczamy AEP przy przylocie i EZE przy wylocie **podczas noclegu**; nie dopuszczamy zmiany lotniska w krótkiej przesiadce. Godziny odpraw i transferów sprawdzaj przed zakupem. Hotele i transport BUE wspólne dla wariantów są już w budżecie pobytu - nie doliczaj ich drugi raz do biletów. Osobne pozycjonowanie do Madrytu jest poza profilem.

Jeden koszyk, kod rezerwacji ani multi-city nie dowodzą ochrony. Potwierdź wystawienie wspólnego biletu i zakres odpowiedzialności linii, regułę stopoveru oraz odbiór/nadanie bagażu. Osobne bilety krajowe są dopuszczone, lecz nie mają wzajemnej ochrony. Jeden PNR lub koszyk nie zastępuje potwierdzenia jednego biletu.

Oficjalne warunki Visit Buenos Aires odczytane 26.11.2026: benefity tylko dla pobytów do 30.04.2027, wymagają ponad 24 h i kwalifikującego biletu. **Listopad 2027 jest poza obecną edycją.** Nową edycję sprawdzaj w regulaminie: https://stopover.visitbue.app/bases-y-condiciones?lang=en. Planowanego pobytu nie uzależniaj od darmowego stopoveru ani benefitów.

Po zmianie rozkładu ponownie policz bufory, pobyt BUE i datę powrotu. Wskaż dostępny alternatywny rejs MDZ-BUE na 12.11 i warunki zmiany - nie gwarantuj przyszłego miejsca. Nie pomijaj odcinków biletu. Niczego nie rezerwuj bez decyzji użytkownika.

## Zapis ofert i uczciwe porównanie

`loty.json.oferty` jest listą **rzeczywistych** kandydatów. Pusta lista jest poprawna. Nie wstawiaj przykładowych ofert do pliku produkcyjnego. Schemat obiektu:

- `id`, `nazwa`, `dorosli: 2`, `sprawdzono` (ISO 8601 ze strefą, np. `+01:00`), `url` (publiczna strona linii bez identyfikatora sesji), `potwierdzonaULinii` (boolean).
- `koszty`: lista `{nazwa, plnPara, status, url}`. Kwoty **za parę** w PLN; status `potwierdzone` albo `szacunek`. Dla walut obcych zachowaj również `waluta`, `kwotaPara`, `kurs`, `kursData`. `kosztyKompletne` tylko po kontroli wszystkich biletów, bagażu, podatków, pozycjonowania, dodatkowego hotelu i transferów. Kwota zero dopuszczalna np. dla bagażu w taryfie, lecz musi mieć potwierdzenie. Nie mnoż ceny dla 1 osoby bez sprawdzenia 2 miejsc.
- `odcinki`: kolejne loty `{z, do, wylot, przylot, linia, rejs, bilet, bagazKg, kabinowy}`. Godziny ISO z prawidłowym offsetem. `bilet` to anonimowy identyfikator grupy odcinków (A/B/C), **nigdy numer biletu lub PNR**. `bagazKg` i `kabinowy` dotyczą każdej osoby. Pełna podróż od WAW do WAW na jednym bilecie, ten sam anonimowy identyfikator `bilet` dla wszystkich odcinków. `kabinowy: true` wymagane; `bagazKg` opcjonalne, gdy rejestrowany nie jest kupowany.
- `ochronaPotwierdzona`: potwierdzony zakres ochrony jednego biletu obejmującego wszystkie odcinki. `stopoverWTaryfie`: plan i warunki wszystkich biletów obejmują pobyt 12-13.11. `planBUE`: sprawdzono dostępność hotelu, przechowalni i transferów (to **nie** znaczy zarezerwowano).

Moduł `../uco/flight-rules.js` ocenia te dane wspólnie na stronie i w testach. Brak danych działa na niekorzyść kwalifikacji, nigdy jako automatyczne potwierdzenie. Ważność ceny: 24 h; przed zapłatą ponowna wycena. Osobne bilety nie mogą uzyskać statusu gotowego do zakupu. Ochrona i pełna cena są ważniejsze niż tani nagłówek.

`raport.profil` musi odpowiadać `loty.monitoring.reguly.profil` (`waw-jeden-podreczny-v1`). Nie oznaczaj starego raportu nowym profilem bez ponownej weryfikacji. Raporty sprzed zmiany są archiwalne.

`raport.calosc`: wyłącznie cena zakwalifikowanej oferty, zaokrąglona do 10 zł; inaczej `null`. `raport.ofertaId` wiąże ją z ofertą. `raport.szacunek`: oddzielnie orientacyjna suma z jawnie oznaczonymi ryczałtami. `raport.typCeny`: `potwierdzona` lub `szacunek`. Nigdy nie wydawaj werdyktu kupna z szacunku.

Historia `serie[].hist` zachowuje dawne ceny, daty i statusy. Nowy punkt: `data`, `cena`, `status` (`szacunek` lub `potwierdzona`), `ofertaId` dla potwierdzonego odczytu, `zrodlo`, `uwagi`. Dawny odczyt bez szczegółów nie staje się potwierdzony przez zmianę etykiety. Dla nowego minimum porównuj ten sam produkt: daty, 2 osoby, bagaż, trasy, postój, podział na bilety i poziom weryfikacji. Brak pełnych metadanych wyklucza alert „nowe minimum”; można opisać ruch orientacyjny.

## Weryfikacja

Po zmianie `data/`: `python3 -I build.py` i `python3 -I build.py --check`. Testy bez sieci: `python3 -I tests/test_promo_rss.py`, `node tests/flight-rules.test.cjs`, `node tests/check-offers.cjs`. Potem `node tests/smoke.mjs` według README. Codzienny `raport_fakty.py --check` nadal wymaga dzisiejszego raportu - nie zmieniaj jego daty wyłącznie po to, żeby zaliczyć test. Kalendarze sprzedaży pozostają prognozami, a ich zmianę uzasadnia dopiero dowód z formularza linii.

### Czytelny status i badania bez API

Pierwszy panel w Lotach pokazuje Buenos z `loty.json.buenos`. Niżej panel pełnej podróży bierze oferty z `loty.json.oferty`, przez `UcoFlights.rank`. RSS ani wycena z wcześniejszego terminu nie podnoszą statusu listopada. Błąd odczytu ofert ma status nieznany; błąd RSS nie blokuje ofert ani formularzy ręcznych. Kwoty w skrócie są dla dwóch osób.

Wyniki ręcznych testów u linii zapisujemy także w `data/badania-lotow.json`, z datą badania, terminem podróży, pełną ceną dla pary (lub null), wynikiem, brakami i następnym krokiem. Po zmianie uruchamiamy `build.py`. Dane techniczne pozostają w `diagnostics/`; publiczny rejestr nie zawiera identyfikatorów sesji, danych pasażerów ani sekretów. Testy są historyczne i nie są automatycznie odświeżanymi ofertami.

Priorytet badań: KLM/Air France przez GRU/SCL, Iberia przez MAD, próba pełnej wyceny WAW w Aerolíneas. Każdorazowo cała trasa i 2 dorosłych, oba dopuszczalne wyloty; dokładne godziny, ochrona wszystkich partnerów i podręczny. Nie powtarzać odrzuconej kombinacji bez zmiany daty/rejsu albo nowej przesłanki. Próbę zablokowanego formularza zapisywać jako lukę, nie brak lotów. Nowe źródło nie jest niezależnym potwierdzeniem, jeśli pokazuje tę samą taryfę partnerów. API tylko w opisanym wyżej oszczędnym skanie Buenos.

### Pulpit i historia pełnych cen

Ostatnie ręczne sprawdzenie listopada zapisuj w `loty.json.kontrolaListopada`: `sprawdzono` (ISO ze strefą), `profil`, `dorosli`, `wyloty`, `buenosOd`, `buenosDo`, `zakres`, `wynik`, `nastepny` i `linie[]` (`linia`, `termin`, `trasa`, `status`, `wynik`, publiczny `url`). To rejestr prób, także bez wyceny, nie lista ofert. Nie przenoś go do historycznych testów na inne daty w `badania-lotow.json`. Zachowuj czas ostatniego faktycznego sprawdzenia; odświeżenie RSS nie odświeża kontroli linii. Wskazuj osobno przyjęcie dat, brak wyniku i błąd techniczny. Zapis w tym rejestrze nie potwierdza ceny ani nie zasila trendu.

Kontrola 26.11.2026 po południu: KLM (4 kombinacje), Air France, Iberia i Aerolíneas nie zwróciły pełnej wyceny dla obu dni wylotu. Lufthansa: brak oferty dla 5.11; próba 4.11 pozostała bez odpowiedzi wynikowej. Air Europa nie udostępniła MDZ po wybraniu WAW. Formularz Aerolíneas działa i rozpoznaje WAW; wcześniejszy błąd dostępu nie jest jego obecnym stanem. KLM pozwalało wybrać daty do 20.11.2027. Nie uznano braku wyników za dowód zamkniętego kalendarza ani braku biletów. Kolejne próby aktualizują ten rejestr tylko po rzeczywistym odczycie.

`UcoFlights.dashboardData` liczy wskaźniki, różnicę do celu i trend. Wszystkie kwoty pulpitu dotyczą pary. Bieżąca cena pochodzi wyłącznie z `oferty` ocenionych przez wspólne reguły. Testy z `badania-lotow.json` pozostają jawnie historycznymi punktami odniesienia na inne terminy.

Przed zastąpieniem lub usunięciem rzeczywistej oferty zachowaj jej pełną migawkę w `loty.json.archiwumOfert` (ten sam schemat co `oferty`, z niezmienionym `sprawdzono`). Nie twórz duplikatów tego samego id i czasu; nie archiwizuj danych prywatnych. Wykres wybiera minimum na dzień odczytu w strefie Europe/Warsaw z ostatnich 30 dni. Każdą migawkę ocenia według aktualnego profilu, ale w chwili jej odczytu. Odrzuca niepełne koszty, inne terminy, kompromisy komfortu i przyszłe daty odczytu. Dopuszczalne dwie daty wylotu tworzą wspólny koszyk najtańszych ofert; to nie cena stałego rejsu.

Nie przepisuj dawnych `serie[].hist` ani szacunków do `archiwumOfert` bez pełnej dokumentacji oferty. Pusta historia jest poprawna. Różnica do celu i procent wymaganego spadku to działania arytmetyczne, nie prawdopodobieństwo promocji. Bez skalibrowanego modelu i odpowiednich danych panel pokazuje brak wiarygodnej prognozy.

### Uzupełnienie 26.11.2026, 20:26 - Lufthansa i odcinki z Mendozą

Pełna próba Lufthansy 4.11 / 12.11 / 13.11 (WAW-MDZ / MDZ-BUE / BUE-WAW, 2 dorosłych): brak oferty; luka techniczna zamknięta. Diagnostycznie WAW-MDZ 4.11 bez wyników, ale WAW-BUE 4.11 i BUE-WAW 13.11 mają propozycje. Wszystkie 8 wylotów WAW-BUE jest przed 20:00; wszystkie 15 powrotów startuje o 14:40 lub 17:45, przed wymaganym 18:00. Kontrola WAW-MDZ 4.03.2027: 9 propozycji z partnerami GOL/LATAM.

Aerolíneas: EZE-MDZ 6.11 i MDZ-BUE 12.11 bez lotów; kontrola MDZ-BUE 12.10 również bez wyniku, a 12.03.2027 z konkretnymi rejsami. Kalendarz w jedną stronę pozwalał wybrać 23.10.2027, następne dni października były zablokowane. Nie przenosić tej obserwacji na wszystkie formularze (wieloodcinkowy przyjmował listopad) ani nie przypisywać wszystkich braków samemu horyzontowi. Potwierdzona przeszkoda to brak wyceny połączeń z MDZ w sprawdzonych formularzach; nieudostępniona przyszła dostępność/taryfy partnerów to hipoteza. Nie ustalono terminu otwarcia. Próby pojedynczych odcinków służą wyłącznie diagnozie, nie są ofertą do zakupu ani historią pełnych cen. Zero API.

Przy częściowym odświeżeniu rejestru zachowuj `linie[].sprawdzono` dla pozostałych linii i podaj różne czasy w `zakres`. Wyniki czterech pozostałych przewoźników pozostają z 16:47.
