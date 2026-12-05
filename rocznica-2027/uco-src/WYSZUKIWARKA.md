# Wyszukiwarka okazji - tryb mieszany od 4.12.2026

Użytkownik ponownie zezwolił na API, z oszczędzaniem limitu. Zastępuje to zakaz z 26.11. Cel od 5.12.2026: **cała podróż z Mendozą do 4500 zł/os. (9000 zł za parę)**; API sprawdza składnik WAW-EZE-WAW, 2 dorosłych, podręczny, jeden chroniony bilet, którego cenę liczymy razem z krajowymi. Daty i bufory bez zmian według [MONITORING.md](MONITORING.md). Pełna podróż z Mendozą pozostaje porównaniem sprawdzanym u linii, bez API.

## Mały budżet API

`data/wyszukiwarka.json`: `enabled: true`, tryb `buenos-oszczedny`, maksymalnie **3 zapytania dziennie, 3 na przebieg, 60 miesięcznie**. Jeden skan w ciągu doby, naprzemiennie 5.11 i 4.11 po 20:00; powrót 13.11 od 18:00. Nie zwiększaj limitów, nie zeruj licznika i nie uruchamiaj testów na wcześniejsze daty.

Pierwsze zapytanie Google Flights typu „tam i z powrotem” pobiera listę wylotów, dla 2 dorosłych z 2 podręcznymi. Skaner filtruje przylot do Buenos 6.11 przed 12:00, do 2 przesiadek, 2-8 h na przesiadkę i 30 h/kierunek. Wstępna cena nie jest pełną potwierdzoną ofertą. Tylko przy wskazaniu do **6600 zł za parę** i zapasie dwóch zapytań wybiera powrót oraz wspólną ofertę bezpośredniej linii. 6600 zł to próg sprawdzania biletu do Buenos, a nie cel. Pierwszą odpowiedź wykorzystuje ponownie z pamięci. Droższy wynik kończy skan po jednym zapytaniu.

Test 4.12 zużył 1 zapytanie dla 5-13.11.2027, bez wyników. Bezpłatny kalendarz Google sprawdzony po teście kończył się 29.10.2027. Jednorazową sondę poza kalendarzem wyłączono (`sondaPozaKalendarzem: false`); kolejne API są blokowane do rzeczywistego potwierdzenia dostępności wszystkich dat. Heartbeat sprawdza bezpłatny kalendarz i aktualizuje `kalendarzPotwierdzonyDo` oraz `kalendarzSprawdzono` tylko na podstawie widocznych, wybieralnych dat. Nie przesuwaj granicy automatycznie według liczby dni. Nie włączaj ponownie sond poza kalendarzem. Po błędzie HTTP, błędzie połączenia lub pustej odpowiedzi pierwszego zapytania następuje **7 dni przerwy API**, bez automatycznych ponowień w tym samym dniu. Nie oznacza to braku lotów ani potwierdzenia zamkniętego kalendarza. Formularze linii i fora pozostają aktywne. Przy błędzie wymagającym naprawy konta zgłoś lukę.

Własny licznik zachowawczo liczy każdą próbę HTTP, także błędy i odpowiedzi z pamięci dostawcy. Nie jest rachunkiem konta SerpApi. Licznik jest rezerwowany przed połączeniem, przechowywany w cache GitHub i publicznym skanie; wznowienie nie cofa zużycia. Workflow jest serializowany, zawsze zachowuje prywatny licznik. Nie wywołuj dostawcy poza tym mechanizmem. Klucz tylko w sekrecie `SERPAPI_API_KEY`, bez publikacji surowych odpowiedzi, tokenów i prywatnych linków. Pamięć dostawcy pozostaje włączona.

## Harmonogram i publikacja

Istniejący workflow `uco-search.yml` budzi się co 6 h dla RSS; API ogranicza własny licznik i minimum 24 h przerwy. Wypchnięcie zmian skanera lub ręczne uruchomienie tego samego workflow służy też do testu - nie uruchamiaj osobnego płatnego testu i nie powielaj wywołania. Stan publiczny w gałęzi `uco-monitor-data/okazje.json`: `sondy` (wstępne wyniki), `wyceny` (obie strony + oferta linii przez API, nadal do potwierdzenia), `ceny` (stan, przerwa, ostatnia próba), `limity`. Po teście sprawdź terminalny status workflow i rzeczywisty wynik; odśwież kopię `uco/okazje.json` przy publikacji strony.

Jeden istniejący heartbeat: 9:00, 13:00, 18:00, 21:00 Europe/Warsaw. Czyta skan, kontroluje linie, promocje, fora i luki; nie uruchamia dodatkowych API w każdym przebiegu. Skan porównywarki nie potwierdza chronionego biletu, bagażu ani dostępności obu miejsc u linii. Nie przenoś sondy do `loty.json.buenos.oferty`, trendu lub `raport.calosc`. Obiecujące wyniki potwierdź w końcowym podsumowaniu przewoźnika, a krajowe i stopover oceń przed rekomendacją zakupu.

Odświeżenie strony pobiera zapisany skan, nie wywołuje API. Dashboard oddziela aktualną konfigurację, licznik i czas sondy od czasu potwierdzonej oferty. Przy awarii pokazuje oznaczoną kopię z wdrożenia. Źródła i komentarze nadal wymagają osobnego odczytu. Nie odnawiaj dat starych cen.

## Testy offline

```
python3 -I -B tests/test_deal_finder.py
python3 -I -B tests/test_promo_rss.py
node tests/flight-rules.test.cjs
node tests/finder.test.cjs
python3 -I build.py --check
```

Regresje używają atrap, sieć jest zablokowana. Sprawdzają rotację dat, zużycie 1/3 zapytań, ponowne użycie odpowiedzi, limit miesięczny, brak powtórki w tej samej dobie, przerwę po błędzie, godziny i rozdzielenie wyników od potwierdzonych cen.

Dokumentacja dostawcy: https://serpapi.com/google-flights-api oraz https://serpapi.com/google-flights-booking-options (odczyt 4.12.2026).

## Ręczne porównanie linii 26.11.2026 - bez API

Sprawdzono wcześniejsze terminy w oficjalnych formularzach KLM, Air France i Iberii. [Pełny zapis porównania](diagnostics/2026-11-26-airlines-no-api.json) zawiera godziny, lotniska, ceny i przyczyny odrzucenia. Zużycie API: 0. To testy na wcześniejsze daty, poza ofertami listopadowymi.

Najniższa pełna wycena z tej serii: **11 629,28 PLN dla dwóch dorosłych**, KLM, 9-18.03.2027. Trasa WAW-CDG-GRU-MDZ / MDZ-AEP / EZE-CDG-WAW, przesiadki 3 h 20 min, 4 h 55 min i 4 h 10 min, stopover 37 h 30 min. Podsumowanie pokazuje podręczny na wszystkich trzech częściach. To wspólna wycena multi-city z warunkami wykorzystania całego biletu; indywidualnego potwierdzenia wspólnej ochrony obejmującej odcinek LATAM nie uzyskano. Nie oznaczać rekordu jako w pełni potwierdzonej oferty na jednym chronionym bilecie.

Air France 2-11.03: pełna wycena 13 988,92 PLN. KLM 6/13/14.04: odrzucony za powrót o 00:20, stopover 12 h 50 min i przesiadkę w CDG 1 h 05 min; 15 i 16.04 powroty były droższe. Iberia 10/17/18.05 i 1/8/9.06: nieodpowiednie bufory lub trzy przesiadki. Historycznych 9490 PLN z Madrytu nie porównujemy jako kompletnej ceny z Warszawy.

## Archiwum wcześniejszych testów

Poniższy zapis dotyczy poprzednich wymagań i zgód. Nie upoważnia do ponownego użycia API. Start z Madrytu i przesiadka 2 h 50 min nie spełniają aktualnego profilu.

## Wynik testu integracji 26.11.2026

Workflow [45813379564](https://github.com/6b7kq8bpkr-del/Madeira-interactive/actions/runs/45813379564) zakończył się sukcesem. Po jawnej zgodzie na cztery zapytania pobrano trzy części i końcową wspólną ofertę Aerolíneas Argentinas za **9490 PLN dla dwóch dorosłych**. Licznik wzrósł z 11 do 15; zapytania listopadowe pozostały zablokowane. Zanonimizowany zapis diagnostyczny: [wynik JSON](diagnostics/2026-11-26-single-mad.json). To wynik testu na maj, nie oferta na listopad ani rekomendacja zakupu.

API wybrało MDZ-AEP 14.05 o 07:30-09:10 (wcześniejszy lot niż w ręcznym sprawdzeniu) i EZE-MAD 15.05 o 23:55. Stopover wynosi **38 h 45 min**. Pozostają ograniczenia: przesiadka w EZE 2 h 50 min, niepotwierdzony bagaż 23 kg oraz brak dolotów z Polski, noclegu buforowego i potwierdzenia terminowego powrotu do WAW. Odczyt `booking_options` potwierdza wspólną ofertę linii w Google Flights, nie wystawiony bilet.

Bezpłatne sprawdzenie formularza KLM dla WAW-MDZ 7.05, MDZ-AEP 14.05 i EZE-WAW 15.05 nie dało trasy spełniającej reguły. Po wybraniu WAW-CDG-GRU-MDZ (28 h 50 min, przesiadki 4 h 35 min i 6 h 05 min) w taryfie Standard oraz krajowego lotu AR formularz pokazał powrót EZE o 00:20 dnia 15.05, co skracało stopover do 15 h 10 min, z przesiadką w CDG 1 h 40 min. Po zmianie powrotu na 16.05 wyświetlił brak dostępnych lotów. Kwot cząstkowych nie traktujemy jako potwierdzonej ceny pełnej trasy. Nie zużyto na to API.
