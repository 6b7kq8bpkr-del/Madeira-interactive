# Wyszukiwarka okazji - tryb mieszany od 4.12.2026

Użytkownik ponownie zezwolił na API, z oszczędzaniem limitu. Zastępuje to zakaz z 26.11. Cel od 5.12.2026: **cała podróż z Mendozą do 4500 zł/os. (9000 zł za parę)**; API sprawdza składnik WAW-EZE-WAW, 2 dorosłych, podręczny, jeden chroniony bilet, którego cenę liczymy razem z krajowymi. Daty i bufory bez zmian według [MONITORING.md](MONITORING.md). Pełna podróż z Mendozą pozostaje porównaniem sprawdzanym u linii, bez API.

## Mały budżet API

`data/wyszukiwarka.json`: `enabled: true`, tryb `buenos-oszczedny`, maksymalnie **6 zapytań dziennie, 6 na przebieg, 60 miesięcznie**. Dla WAW-EZE-WAW obowiązuje profil rozszerzony. Wylot 4.11 od 16:00 lub 5.11, przylot 5.11 z noclegiem lub 6.11 przed 12:00. Do 2 przesiadek po 90-600 min, do 36 h w stronę. Powrót 13.11 od 16:00 po co najmniej 24 h w Buenos, WAW do 14.11. Plan idealny ma potwierdzony powrót, start 4.11 od 20:00 lub 5.11, wylot z EZE od 18:00, do 30 h i przesiadki 2-8 h. Jeden wyjątek lub brak weryfikacji powrotu to wariant akceptowalny. Nocleg lub kilka wyjątków oznacza kompromis. Kompromis nigdy nie skraca stopoveru. Najpierw oba wyloty, potem szczegóły od najtańszego wyniku do 6600 zł za parę. Maksymalnie 2 zapytania podstawowe i 4 dodatkowe dziennie, łącznie 60 miesięcznie. Jeśli limit nie wystarczy na oba terminy przez cały miesiąc i weryfikację, zachowaj codzienny odczyt, rotację dat i rezerwę na okazje. Nie zwiększaj limitów, nie zeruj licznika i nie uruchamiaj testów na wcześniejsze daty.

Dla każdego terminu zapytanie Google Flights typu „tam i z powrotem” pobiera listę wylotów, dla 2 dorosłych z 2 podręcznymi. Dla 4.11 oceniaj dzień i godzinę przylotu lokalnie, bez ograniczenia do porannych lądowań 5.11. Aktualne parametry są w loty.monitoring.buenos.szukanie. Wstępna cena nie jest pełną potwierdzoną ofertą. Tylko przy wskazaniu do **6600 zł za parę** i zapasie dwóch zapytań ponad rezerwę na pozostałe dni miesiąca wybiera powrót oraz wspólną ofertę bezpośredniej linii. 6600 zł to próg sprawdzania biletu do Buenos, a nie cel. Pierwszą odpowiedź wykorzystuje ponownie z pamięci. Droższy wynik kończy sprawdzanie tylko tego terminu. W grudniu 2026 limit pokrywa oba wyloty do końca miesiąca. W miesiącu o mniejszym zapasie skaner planuje co najmniej jedną kontrolę dziennie i w miarę możliwości zachowuje dwa zapytania na każdy rozpoczęty tydzień pozostały do końca miesiąca. Przy rotacji pierwszeństwo ma dawniej sprawdzana data.

19.12.2026 potwierdzono wybór dat do 13.11.2027 w Google Flights. Zmieniaj granicę tylko po sprawdzeniu dostępności w formularzu. Zostaw wyłączone sondy poza kalendarzem. Po pustym wyniku lub chwilowej awarii skaner wraca następnego dnia. Tylko odmowa dostępu lub limit dostawcy (HTTP 401, 403, 429) wstrzymuje API na 7 dni. Pusty wynik dotyczy konkretnego filtra. Sprawdzaj też formularze linii i fora. Zgłoś problemy z dostępem do konta.

Własny licznik zachowawczo liczy każdą próbę HTTP, także błędy i odpowiedzi z pamięci dostawcy. Nie jest rachunkiem konta SerpApi. Licznik jest rezerwowany przed połączeniem, przechowywany w cache GitHub i publicznym skanie; wznowienie nie cofa zużycia. Workflow jest serializowany, zawsze zachowuje prywatny licznik. Nie wywołuj dostawcy poza tym mechanizmem. Klucz tylko w sekrecie `SERPAPI_API_KEY`, bez publikacji surowych odpowiedzi, tokenów i prywatnych linków. Pamięć dostawcy pozostaje włączona.

## Harmonogram i publikacja

Istniejący workflow `uco-search.yml` budzi się co 6 h dla RSS. Pierwsze uruchomienie od godz. 6:00 w Polsce sprawdza ceny. Licznik i znaczniki czasu blokują ponowne sprawdzenie tego samego terminu w danym dniu. Wypchnięcie zmian skanera lub ręczne uruchomienie tego samego workflow służy też do testu - nie uruchamiaj osobnego płatnego testu i nie powielaj wywołania. Stan publiczny w gałęzi `uco-monitor-data/okazje.json`: `sondy` (wstępne wyniki), `wyceny` (obie strony + oferta linii przez API, nadal do potwierdzenia), `ceny` (stan, przerwa, ostatnia próba), `limity`. Po teście sprawdź terminalny status workflow i rzeczywisty wynik; odśwież kopię `uco/okazje.json` przy publikacji strony.

Skill loty-mendoza uruchamia się raz dziennie o 9:00 Europe/Warsaw. Czyta skan, kontroluje linie, promocje, fora i luki; nie uruchamia dodatkowych API w każdym przebiegu. Skan porównywarki nie potwierdza chronionego biletu, bagażu ani dostępności obu miejsc u linii. Nie przenoś sondy do `loty.json.buenos.oferty`, trendu lub `raport.calosc`. Obiecujące wyniki potwierdź w końcowym podsumowaniu przewoźnika, a krajowe i stopover oceń przed rekomendacją zakupu.

Odświeżenie strony pobiera zapisany skan, nie wywołuje API. Dashboard oddziela aktualną konfigurację, licznik i czas sondy od czasu potwierdzonej oferty. Przy awarii pokazuje oznaczoną kopię z wdrożenia. Źródła i komentarze nadal wymagają osobnego odczytu. Nie odnawiaj dat starych cen.

## Testy offline

```
python3 -I -B tests/test_deal_finder.py
python3 -I -B tests/test_promo_rss.py
node tests/flight-rules.test.cjs
node tests/finder.test.cjs
python3 -I build.py --check
```

Regresje używają atrap, sieć jest zablokowana. Sprawdzają oba terminy, rotację dat, zużycie od 1 do 6 zapytań, ponowne użycie odpowiedzi, limit miesięczny, rezerwę na przyszłe dni, brak powtórki tego samego dnia, powrót po pustym wyniku i przerwę po odmowie dostępu, godziny i rozdzielenie wyników od potwierdzonych cen.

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
