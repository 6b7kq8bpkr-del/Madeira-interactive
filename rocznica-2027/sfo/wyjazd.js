'use strict';
// Ceny hoteli z wyszukiwania trivago 21.12.2026 za cały pobyt w pokoju dla pary.
// Przejazdy, posiłki i dodatkowe wydatki to szacunki, kwoty lokalne w USD.
const California = (() => {
  const hotel = {
    sf: ['San Francisco','U koleżanki',0,'Nocleg prywatny','Dwie noce. Po przylocie przejazd pod uzgodniony adres. Mapy wskazują tylko miasto. Samochód przyda się od niedzieli rano.',null,'San Francisco, CA'],
    last: ['San Francisco','U koleżanki',0,'Nocleg prywatny','Po powrocie z Carmel planujemy jeszcze jedną noc u koleżanki. Ustalcie godzinę przekazania auta w piątek i dojazd na SFO w sobotę.',null,'San Francisco, CA'],
    yo: ['El Portal','Yosemite View Lodge',1397,'Trip.com','Bez śniadania. Parking i aneks kuchenny pozwolą rano szybko ruszyć do doliny. Pokój nad rzeką wyłącznie po potwierdzeniu kategorii. Sprawdźcie warunki zwrotu u sprzedawcy. Bezpośrednio u hotelu nawet wczesne anulowanie kosztuje 15 USD.','https://yosemiteresorts.com/yosemite-view-lodge/','Yosemite View Lodge, El Portal, CA'],
    so: ['Sonoma','Inn at Sonoma',2070,'Booking.com','Oferta bez śniadania według sprzedawcy. Blisko Sonoma Plaza, na miejscu parking. Sprawdźcie, co obejmuje wybrana taryfa.','https://www.innatsonoma.com/experience','Inn at Sonoma, CA'],
    ca: ['Carmel-by-the-Sea','Coachman’s Inn',3480,'Booking.com','Śniadanie oraz popołudniowe wino i przekąski w cenie. Kameralny hotel w centrum, do restauracji i na plażę pójdziecie pieszo. Parking do wyczerpania miejsc. Poproście o cichy pokój z kominkiem i cenę ewentualnej dopłaty.','https://www.coachmansinn.com/experience/','Coachmans Inn, Carmel-by-the-Sea, CA'],
    air: ['Millbrae','The Millwood',806,'Trip.com','Śniadanie i parking. Ostatnia noc obok lotniska SFO daje zapas na zwrot auta i odprawę.','https://www.themillwoodsfo.com/overview','The Millwood, Millbrae, CA']
  };
  const nps='https://www.nps.gov/yose/planyourvisit/';
  const road='https://roads.dot.ca.gov/?roadnumber=1';
  const route=[
    {d:5, title:'Pierwszy wieczór u koleżanki',base:'sf',km:0,time:'Transfer 40-75 min',food:60,
      path:['San Francisco International Airport',hotel.sf[6]],
      steps:[['10:15','Przykładowy lot SAS z Warszawy. W Kopenhadze 2 godz. 20 min na przesiadkę. Bilety pozostają do kupienia.'],['17:10','Przylot na SFO. Po kontroli granicznej przejazd do koleżanki. Czas zależy od adresu i ruchu.'],['20:00','Lekka kolacja blisko domu. Jeśli będzie okazja, zapytajcie o jedną ciekawą wystawę lub galerię na sobotę. Po długim locie nie planujcie już dojazdów.']],
      tip:'Przy wylocie z Polski 4.11 i porannym przylocie 5.11 uzgodnijcie wcześniej pozostawienie bagaży u koleżanki. Dodatkowy czas wykorzystajcie na Ferry Building.'},
    {d:6,title:'Sztuka na nabrzeżu i Golden Gate',base:'sf',km:0,time:'Pieszo i komunikacją',food:180,walk:true,
      path:['Ferry Building, San Francisco','Exploratorium, Pier 15, San Francisco','Pier 39, San Francisco','Musée Mécanique, San Francisco','Washington Square, San Francisco'],
      steps:[['08:30','Śniadanie na sobotnim targu przy Ferry Building. Potem idźcie wzdłuż wody do Pier 15.'],
        ['09:15','Na nabrzeżu Exploratorium zobaczcie, jak plenerowe instalacje pokazują działanie wiatru i pływów. Zostańcie w bezpłatnej części plenerowej. Dalej spacer w stronę Pier 39 i lwów morskich.'],
        ['11:00','Na Pier 45 zajrzyjcie do Musée Mécanique. Wstęp jest bezpłatny, a za uruchomienie zabytkowych automatów płaci się monetami. Wybierzcie po jednym urządzeniu dla siebie nawzajem.'],
        ['12:00','Lunch w North Beach przy Washington Square. Do 15:15 zostawcie czas na spotkanie lub wizytę w poleconej galerii. Jeśli wolicie zostać we dwoje, wybierzcie kawiarnię i spacer po bocznych uliczkach.'],
        ['15:15','Przejazd do Presidio Tunnel Tops. Około 16:00 zejdźcie nad wodę do Crissy Field i idźcie w stronę Fort Point z widokiem na most. Zawróćcie, gdy będziecie mieli dość spaceru.'],
        ['18:30','Kolacja w Marina District lub blisko noclegu. Wieczorem ustalcie odbiór auta na rano.']],
      tip:'Przy deszczu po targu wybierzcie dostępne bez biletu przestrzenie SFMOMA zamiast spaceru po nabrzeżu. Godziny otwarcia sprawdźcie przed podróżą. W nocy z 6 na 7 listopada zegarki cofają się o godzinę.',
      refs:[['Targ sobotni','https://foodwise.org/markets/ferry-plaza-farmers-market/visitor-info/'],['Instalacje na Pier 15','https://www.exploratorium.edu/publicspaces/projects/piers-15-17'],['Musée Mécanique','https://museemecanique.com/visit'],['SFMOMA bez biletu','https://www.sfmoma.org/visit/free-to-see/'],['Muni','https://www.sfmta.com/fares/day-pass'],['Promenada w Presidio','https://presidio.gov/explore/attractions/golden-gate-promenade-bay-trail'],['Spacer przy Golden Gate','https://www.google.com/maps/dir/?api=1&origin=Presidio+Tunnel+Tops&destination=Fort+Point+National+Historic+Site&waypoints=Crissy+Field&travelmode=walking'],['Zmiana czasu','https://www.timeanddate.com/time/change/usa/san-francisco?year=2027']]},
    {d:7,title:'Wzdłuż rzeki Merced do El Portal',base:'yo',km:325,time:'4 godz. 30 min - 5 godz.',food:160,
      path:[hotel.sf[6],'Merced, California','Mariposa, California',hotel.yo[6]],
      steps:[['08:00','Umówcie odbiór auta w San Francisco. Sprawdźcie opony, wyposażenie zimowe i stan dróg. Wyjazd około 08:30.'],['11:45','W Merced kupcie prowiant na śniadania i piknik. Przez Mariposę po lunchu jedźcie drogą CA-140 wzdłuż rzeki.'],['15:00','Przyjazd do El Portal jeszcze za dnia. Krótki odpoczynek nad Merced i spokojny wieczór w hotelu.']],
      tip:'Nie planuję przejazdu przez Tioga Pass ani wjazdu na Glacier Point. CA-140 także może wymagać łańcuchów. W razie problemów wybierzcie wariant Sonoma przed terminem bezpłatnej anulacji.',
      refs:[['Warunki zimowe',nps+'winterfaq.htm'],['Dojazd do Yosemite',nps+'driving.htm'],['Stan CA-140','https://roads.dot.ca.gov/?roadnumber=140']]},
    {d:8,title:'Yosemite Valley bez pośpiechu',base:'yo',km:70,time:'1 godz. 30 min - 2 godz.',food:140,
      path:[hotel.yo[6],'Tunnel View, Yosemite','Yosemite Village Parking, CA','Valley View, Yosemite',hotel.yo[6]],
      steps:[['07:30','Przez Arch Rock do doliny. Jeśli jezdnia jest sucha i otwarta, zacznijcie od Tunnel View. Przy lodzie omińcie ten podjazd.'],['09:30','Zostawcie samochód przy Yosemite Village. Przejdźcie Cook’s Meadow Loop (1,6 km) i, jeśli szlak jest otwarty, do dolnego wodospadu. W listopadzie wody bywa mało.'],['12:30','Piknik, widok na El Capitan i postój przy Valley View w drodze na zachód. Około 15:00 ruszcie do hotelu, zanim zapadnie zmrok.']],
      tip:'Przed podróżą sprawdźcie zasady wjazdu w 2027 r. Przy śniegu lub ostrzeżeniach nie próbujcie realizować trasy za wszelką cenę.',
      refs:[['Komunikaty NPS',nps+'conditions.htm'],['Cook’s Meadow',nps+'cooksmeadowtrail.htm'],['Opłaty',nps+'fees.htm']]},
    {d:9,title:'Z gór prosto nad Pacyfik',base:'ca',km:315,time:'4 godz. 30 min - 5 godz.',food:140,
      path:[hotel.yo[6],'Merced, CA','Los Banos, CA','Gilroy, CA',hotel.ca[6]],
      steps:[['08:00','Wyjazd CA-140 przez Mariposę i Merced. Dalej przez Los Banos i przełęcz Pacheco drogą CA-152.'],['11:30','Przerwa na lunch po drodze. Wybierzcie miejsce, gdzie auto pozostanie w zasięgu wzroku.'],['15:00','Zameldowanie lub pozostawienie bagaży w Coachman’s Inn. Pieszo przez Ocean Avenue na plażę. Kolacja blisko hotelu.']],
      tip:'To ostatni długi przejazd przed rocznicą. Przy opóźnieniu spacer po Carmel zostawcie na jutro.'},
    {d:10,title:'20. rocznica w Carmel',base:'ca',km:20,time:'30-45 min',food:60,
      path:[hotel.ca[6],'Point Lobos State Natural Reserve',hotel.ca[6]],
      steps:[['08:00','Point Lobos na otwarcie. Od Sea Lion Point przejdźcie pętlę Cypress Grove (ok. 1,3 km). Przy wolnym parkingu zajrzyjcie jeszcze do zatoki Whalers Cove.'],['12:00','Powrót do hotelu, odstawienie auta do rana i lekki lunch. O 14:30 pieszo na degustację pinot noir i chardonnay w Albatross Ridge przy Dolores Street.'],['16:15','Spacer wzdłuż Scenic Road i zachód słońca na Carmel Beach. Na 18:30 zaplanujcie rocznicową kolację w Casanova. Poproście o spokojny stolik dla dwojga.']],
      tip:'Jeśli parking w Point Lobos jest pełny albo pogoda nie sprzyja, wybierzcie galerie Carmel Plaza i dłuższy lunch. Zamiast Casanovy sprawdzi się La Bicyclette.',
      refs:[['Point Lobos','https://parks.ca.gov/?page_id=571'],['Albatross Ridge','https://www.albatrossridge.com/tasting-rooms/'],['Casanova','https://www.casanovacarmel.com/'],['La Bicyclette','https://www.labicycletterestaurant.com/visit/']],},
    {d:11,title:'Klify Big Sur i sekwoje',base:'ca',km:100,time:'2-3 godz.',food:150,
      path:[hotel.ca[6],'Garrapata State Park','Bixby Creek Bridge','Pfeiffer Big Sur State Park',hotel.ca[6]],
      steps:[['08:00','Sprawdźcie CA-1. Jeżeli jest otwarta, jedźcie na południe. Zacznijcie od wybrzeża Garrapata. Przy moście Bixby korzystajcie tylko z legalnych miejsc postojowych.'],['11:00','Pfeiffer Big Sur State Park. Spacer wzdłuż rzeki szlakiem River Path do Redwood Deck, następnie piknik pod sekwojami.'],['14:00','Wracajcie tą samą drogą do Carmel. Zostawcie czas na punkty widokowe i powrót przed zmrokiem.']],
      tip:'Trasa kończy się w parku. Nie wymaga przejazdu całej Highway 1. Przy zamknięciu odcinka lub złej pogodzie wybierzcie Monterey w ustawieniach planu.',
      refs:[['Stan Highway 1',road],['Garrapata','https://www.parks.ca.gov/?page_id=579'],['Szlaki w Big Sur','https://www.parks.ca.gov/?page_id=29833']]},
    {d:12,title:'Santa Cruz i latarnia Pigeon Point',base:'air',km:185,time:'3 godz. 30 min - 4 godz.',food:150,
      path:[hotel.ca[6],'Natural Bridges State Beach','Pigeon Point Light Station State Historic Park','Half Moon Bay, CA',hotel.air[6]],
      steps:[['08:00','Wyjazd w kierunku Santa Cruz. Około 09:30 spacer po kładce w Natural Bridges. Listopad sprzyja obserwacji motyli monarchów, ale ich obecność nie jest pewna.'],['11:30','Zobaczcie z zewnątrz latarnię Pigeon Point. Lunch w Half Moon Bay. Przy złych warunkach pomińcie wybrzeże i jedźcie do Millbrae przez US-101.'],['15:30','Przez CA-92 do hotelu w Millbrae. Tankowanie, pakowanie i uzgodnienie miejsca oddania samochodu.']],
      tip:'Spakujcie bagaż do zamkniętego bagażnika przed wyjazdem. Dokumenty i elektronikę zabierajcie ze sobą na każdym postoju.',
      refs:[['Natural Bridges','https://parks.ca.gov/541'],['Pigeon Point','https://parks.ca.gov/?page_id=533'],['Stan Highway 1',road]]},
    {d:13,title:'Pożegnanie i lot do Polski',base:null,km:15,time:'20-40 min',food:90,
      path:[hotel.air[6],'Bayfront Park Millbrae','San Francisco International Airport'],
      steps:[['09:00','Śniadanie, krótki spacer w Bayfront Park i powrót do hotelu. Wymeldowanie zgodnie z regulaminem.'],['12:00','Lunch i przekazanie auta znajomej w Millbrae około 13:00, jeśli jej to odpowiada. Na lotnisko taksówką. Przy zwrocie w mieście wyjedźcie odpowiednio wcześniej.'],['14:30','Bądźcie w terminalu na lot SAS o 18:05. Powrót przez Kopenhagę, 4 godz. 10 min na przesiadkę. Noc w samolocie.']],
      tip:'Przy innym locie przesuńcie zwrot samochodu. Na SFO zaplanujcie minimum 3 godz. przed odlotem międzynarodowym. Dla KLM o 15:10 oznacza to 12:10.',
      refs:[['Wskazówki SFO','https://www.flysfo.com/passengers/travel-tips']]},
    {d:14,title:'Przylot do Warszawy',base:null,km:0,time:'Bez samochodu',food:0,
      steps:[['13:35','Planowe lądowanie SAS w Kopenhadze. Kontrola paszportowa i przejście do bramki na lot do Polski.'],['17:45','Wylot do Warszawy. Planowy przylot na Lotnisko Chopina o 19:05 czasu polskiego.']],
      tip:'Godziny oparto na sprawdzonym wariancie SAS z 5.11. Po zakupie biletów potwierdźcie rozkład.'}
  ];
  const sonoma=[
    {d:7,title:'Przez Golden Gate do Sonomy',base:'so',km:95,time:'1 godz. 30 min - 2 godz.',food:160,
      path:[hotel.sf[6],'Sausalito, CA',hotel.so[6]],
      steps:[['08:30','Odbierzcie samochód i przejedźcie przez Golden Gate na północ. Kawa i spacer w Sausalito.'],['12:00','Przejazd do Sonomy. Zostawcie bagaże w hotelu, lunch w okolicy Sonoma Plaza.'],['15:30','Spacer po historycznym centrum, lokalne sklepy i kolacja blisko hotelu.']],
      tip:'Ta zamiana obejmuje dwie noce. Termin rocznicy i wszystkie pozostałe noclegi zostają bez zmian.',refs:[['Sonoma Plaza','https://www.sonomavalley.com/things-to-do/attractions/sonoma-plaza/']]},
    {d:8,title:'Wino i zabytki Sonoma Plaza',base:'so',km:0,time:'Pieszo',walk:true,food:140,
      path:[hotel.so[6],'Sonoma State Historic Park','Sonoma Plaza','Three Sticks Wines Sonoma'],
      steps:[['10:00','Sonoma State Historic Park i dawna misja przy placu. Sprawdźcie, które budynki są dostępne.'],['12:00','Lunch przy Sonoma Plaza i czas na galerie.'],['14:30','Degustacja Taste of Three Sticks w zabytkowym Adobe, po wcześniejszej rezerwacji. Potem już tylko pieszo do hotelu i na kolację.']],
      tip:'Samochód zostaje na parkingu przez cały dzień. Do budżetu wliczam 85 USD od osoby za degustację i 20 USD rezerwy na zwiedzanie.',
      refs:[['Park historyczny','https://www.parks.ca.gov/?page_id=479'],['Three Sticks','https://threestickswines.com/experience/taste-of-three-sticks/']]},
    {...route[4],km:270,time:'3 godz. 45 min - 5 godz.',path:[hotel.so[6],'Oakland, CA','San Jose, CA',hotel.ca[6]],
      steps:[['08:30','Wyjazd z Sonomy w stronę Oakland. Dalej przez San Jose i US-101 w kierunku Carmel.'],['12:00','Lunch po drodze, zależnie od ruchu w Bay Area.'],route[4].steps[2]]}
  ];
  const aquarium={d:11,title:'Akwarium i zatoka Monterey',base:'ca',km:25,time:'40-60 min',food:150,
    path:[hotel.ca[6],'Monterey Bay Aquarium','Lovers Point Park',hotel.ca[6]],
    steps:[['09:00','Po śniadaniu pojedźcie na Cannery Row. Wejście do Monterey Bay Aquarium zaplanujcie według godzin na kupionym bilecie.'],['10:00','Około 3 godzin na wydry, podwodny las wodorostów i ekspozycję otwartego oceanu. Później lunch na Cannery Row.'],['14:00','Jeśli przestanie padać, spacer w Pacific Grove przy Lovers Point. Powrót do Carmel przed wieczorem.']],
    tip:'W kalkulacji przyjęto bieżącą cenę 65 USD od osoby. Potwierdźcie godziny i bilety, kiedy otworzy się sprzedaż na listopad 2027.',
    refs:[['Monterey Bay Aquarium','https://www.montereybayaquarium.org/visit/admission-tickets/']]};
  const lastNight=[
    {...route[7],title:'Z Santa Cruz przez Pigeon Point do San Francisco',base:'last',km:200,time:'4-5 godz.',
      path:[hotel.ca[6],'Natural Bridges State Beach','Pigeon Point Light Station State Historic Park','Half Moon Bay, CA',hotel.last[6]],
      steps:[route[7].steps[0],['11:30','Przystanek przy Pigeon Point i lunch w Half Moon Bay. Przy złej pogodzie omińcie wybrzeże i wróćcie do San Francisco drogą US-101.'],['16:00','Powrót do koleżanki. Zatankujcie i oddajcie auto o uzgodnionej godzinie. Ustalcie rozliczenie opłat drogowych i dojazd na lotnisko.'],['18:30','Zostawcie wieczór na spokojną kolację w okolicy. Jeżeli w sobotę zabrakło czasu na spotkanie, to dobry drugi termin. Bez sztywnej rezerwacji po przejeździe z Carmel.']]},
    {...route[8],km:0,time:'Transfer 45-90 min',food:115,path:[hotel.last[6],'San Francisco International Airport'],
      steps:[['09:00','Jeśli uda się zgrać plany, zjedzcie śniadanie z koleżanką. Potem krótki spacer w okolicy i pakowanie.'],['12:30','Po wczesnym lunchu zamówcie przejazd na SFO. Sprawdźcie przewidywany czas dojazdu z domu.'],route[8].steps[2]],
      tip:'Podane godziny dotyczą lotu SAS o 18:05. Przy wcześniejszym wylocie przesuńcie transfer tak, by mieć na SFO co najmniej 3 godziny przed odlotem.'}
  ];
  function calculate({wine=false,rain=false,friendLast=true,rate=4.2,esta=true,flight,rental=0}){
    const days=route.map(x=>friendLast&&[12,13].includes(x.d)?lastNight[x.d-12]:wine&&x.d>=7&&x.d<=9?sonoma[x.d-7]:rain&&x.d===11?aquarium:x);
    const bases=[...new Set(days.map(x=>x.base).filter(Boolean))].map(id=>{
      const dates=days.filter(x=>x.base===id).map(x=>x.d);
      const [city,name,price,seller,food,url]=hotel[id];
      return {id,city,name,price,seller,food,url,start:dates[0],end:dates.at(-1)+1,nights:dates.length};
    });
    const nights=bases.reduce((sum,b)=>sum+b.nights,0);
    const paidNights=bases.filter(b=>b.price>0).reduce((sum,b)=>sum+b.nights,0);
    const km=days.reduce((a,b)=>a+b.km,0);
    const costs=[
      ['Noclegi',bases.reduce((a,b)=>a+b.price,0),'PLN',(nights-paidNights)+' noce u koleżanki i '+paidNights+' płatnych.'],
      ['Wynajem samochodu',rental,'PLN','Zakładamy użyczenie przez znajomą.'],
      ['Paliwo',Math.ceil(km*0.09/3.785*5.5),'USD',km+' km, spalanie 9 l/100 km i 5,50 USD za galon.'],
      ['Parkingi i opłaty drogowe',85,'USD','Zapas na parkingi poza hotelami i opłaty naliczone właścicielce.'],
      ['Transfery i przejazdy po SF',friendLast?210:165,'USD',friendLast?'Dwa przejazdy między SFO a miastem i komunikacja w SF.':'Dojazd od SFO do koleżanki, komunikacja w SF i powrót na SFO z Millbrae.'],
      ['Posiłki na co dzień',days.reduce((a,b)=>a+b.food,0),'USD','Z podatkami, napiwkami i zapasem po 25 USD na parę za każde śniadanie w SF. Kolacja rocznicowa osobno.'],
      ['Rocznica w Carmel',320,'USD','Degustacja 80 USD i kolacja 240 USD łącznie dla dwojga.'],
      wine?['Sonoma',190,'USD','Degustacja 2 × 85 USD i 20 USD na park historyczny.']:['Yosemite',235,'USD','35 USD za auto i 2 × 100 USD dla osób spoza USA bez odpowiedniego karnetu.'],
      ['Wybrzeże',20+(rain?130:10),'USD','Point Lobos i Natural Bridges po 10 USD za auto. '+(rain?'Akwarium 2 × 65 USD.':'Pfeiffer Big Sur 10 USD za auto.')],
      ['ESTA',esta?81.24:0,'USD',esta?'Dwa nowe wnioski po 40,62 USD, jeśli potrzebne.':'Zakładamy ważne uprawnienia do podróży.'],
      ['Polisa turystyczna',550,'PLN','Szacunek dla pary. Ubezpieczenie pożyczonego auta sprawdźcie osobno.'],
      ['Internet i dojazd do WAW',400,'PLN','Orientacyjnie 100 zł na eSIM i 300 zł na transport w Polsce w obie strony.']
    ].map(([label,amount,unit,desc])=>({label,amount,unit,desc,pln:Math.round(amount*(unit==='USD'?rate:1))}));
    const ground=costs.reduce((sum,c)=>sum+c.pln,0);
    const reserve=Math.ceil(ground*.1);
    return {days,bases,nights,paidNights,km,costs,ground,reserve,total:ground+reserve+flight};
  }
  return {calculate,hotel};
})();
if(typeof module!=='undefined') module.exports=California;
